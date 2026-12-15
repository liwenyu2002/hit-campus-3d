import * as T from 'three'
import {shoreX} from './terrain.js'

// Distances are local to the campus plan. Sources and assumptions in docs/威海校区.md.
const pi=Math.PI, sides=[-1,1]
const plaster=['#ecdfca','#ede8da','#e1d3bb','#eee3d7','#d6d5ca']
const tile=['#995345','#855043','#7f5047','#a55a43','#636876']

// A 4 by 4 repeat of window reveals, net curtains, fanlight and sill.
// Keep distant apartment walls to one quad per plane, including their end walls.
function windowMap(){
  const n=256, px=new Uint8Array(n*n*4)
  function rect(x,y,w,h,tint){
    for(let i=y;i<y+h;i++)for(let j=x;j<x+w;j++){
      const p=4*(n*i+j)
      px[p]=tint>>16; px[p+1]=tint>>8; px[p+2]=tint; px[p+3]=255
    }
  }
  rect(0,0,n,n,0xfafafa)
  for(let i=0;i<16;i++){
    const x=(i%4)*64, y=(i>>2)*64
    const paint=(u,v,w,h,c)=>rect(x+u,y+v,w,h,c)
    const light=[0x65819a,0x597487,0x567487,0x8c9da6,0x476483][(7*i)%5]
    paint(0,0,64,1,0xdedede)
    paint(0,1,64,1,0xfefefe)
    paint(10,11,45,5,0xc0bfbd)
    paint(12,15,41,37,0x6a7074)
    paint(13,16,39,34,0xe7eae9)
    paint(14,17,37,32,light)
    paint(14,17,37,6,0x485c71)
    const width=3+i%5
    if(i%3!==0) for(let j=0;j<width;j++){
      const c=j%3===0?0x9ea5a8:0xbfc4c7
      paint(14+j,18,1,22,c)
      paint(50-j,18,1,22,c)
    }
    if(i%5===1)paint(14,32,37,9,0xcac9be)
    paint(14,47,37,2,0x3e5365)
    paint(25,17,1,32,0xdae2e4)
    paint(39,17,1,32,0xdae2e4)
    paint(14,41,37,1,0xdae2e4)
    paint(10,13,44,2,0xf6f7f8)
    if(i%4===2||i===7) {
      paint(49,4,14,9,0x9da1a3)
      paint(49,5,14,9,0xe5e5e3)
      for(let j=0;j<4;j++)paint(50,6+2*j,8,1,0x89969f)
    }
  }
  const map=new T.DataTexture(px,n,n)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipMapLinearFilter
  map.generateMipmaps=true
  map.anisotropy=4
  map.colorSpace=T.SRGBColorSpace
  map.needsUpdate=true
  return map
}

function surfaces(k,name,map=null){
  const pos=[],rgb=[],uv=[],index=[],color=new T.Color()
  function panel(a,b,c,d,paint,u=1,v=1){
    const n=pos.length/3
    color.set(paint)
    pos.push(...a,...b,...c)
    uv.push(0,0,u,0,u,v)
    index.push(n,n+1,n+2)
    if(d){
      pos.push(...d)
      uv.push(0,v)
      index.push(n,n+2,n+3)
    }
    for(let i=0;i<(d?4:3);i++)rgb.push(color.r,color.g,color.b)
  }
  function finish(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    if(map)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(index)
    g.computeVertexNormals()
    const mat=new T.MeshLambertMaterial({vertexColors:true,map})
    if(map) mat.addEventListener('dispose',()=>map.dispose())
    const m=new T.Mesh(g,mat)
    m.name=name
    m.castShadow=m.receiveShadow=true
    k.mesh(m)
  }
  return {panel,finish}
}

function local(k,x,z,yaw){
  const c=Math.cos(yaw),s=Math.sin(yaw),y=k.h(x,z)
  const p=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
  const at=(u,h,v)=>[x+c*u+s*v,y+h,z-s*u+c*v]
  const box=(u,h,v,w,t,d,color)=>k.box(...at(u,h,v),w,t,d,color,yaw)
  const block=(u,v,w,d,lo,hi)=>k.block(...p(u,v),w,d,y+lo,y+hi,yaw)
  return {p,at,box,block,y}
}

function district(k){
  const windows=surfaces(k,'街坊 · 窗棂与檐下',windowMap())
  const roofs=surfaces(k,'街坊 · 四坡瓦顶')
  let count=0
  function house(x,z,w,d,n,yaw=0,kind='flat'){
    const {p,at,box,block,y}=local(k,x,z,yaw)
    const staff=kind==='staff', shops=kind==='shops', high=n>=10
    const wall=plaster[staff?0:count++%plaster.length]
    const bottom=shops?4.1:.58, h=n*3.06, top=bottom+h
    // Recess the footing into the lowest corner of each sloping site.
    const corners=[[-w/2,d/2],[w/2,d/2],[w/2,-d/2],[-w/2,-d/2]]
    const lo=Math.min(0,...corners.map(([u,v])=>k.h(...p(u,v))-y))-1.4
    const projection=high?1.3:0
    box(0,(lo+bottom)/2,projection/2,w,bottom-lo,d+projection,shops?'#74665c':'#a39585')
    block(0,projection/2,w,d+projection,lo,top+.3)
    for(let i=0;i<4;i++){
      const [u,v]=corners[i],[r,t]=corners[(i+1)%4]
      const cols=Math.round((i%2?d:w)/(i%2?5:3.64))
      const face=staff&&i===0?roofs:windows
      face.panel(at(u,bottom,v),at(r,bottom,t),at(r,top,t),at(u,top,v),wall,cols/4,n/4)
    }
    box(0,top+.1,projection/2,w+1,.32,d+1+projection,high?'#aaa296':'#dfd4c3')
    if(high){
      // Projecting bays are glazed on the front and return planes.
      for(const s of sides){
        const u=s*w*.275, a=u-w*.105,b=u+w*.105,l=d/2,f=l+1.3
        windows.panel(at(a,bottom,f),at(b,bottom,f),at(b,top,f),at(a,top,f),'#dad5c9',1,n/4)
        for(const [u1,v1,v2] of [[a,l,f],[b,f,l]])
          roofs.panel(at(u1,bottom,v1),at(u1,bottom,v2),at(u1,top,v2),at(u1,top,v1),'#ad9c84')
      }
      box(0,top+1.36,-d*.19,w*.34,2.38,d*.54,'#cac5b4')
      box(0,top+2.6,-d*.19,w*.36,.22,d*.58,'#958f84')
    }else{
      const a=w/2+.5,b=d/2+.5,r=a-.7*b,t=top+.26
      const color=tile[staff?0:count%tile.length]
      const ridge=s=>at(s*r,t+b*.41,0)
      for(const s of sides){
        roofs.panel(at(-s*a,t,s*b),at(s*a,t,s*b),ridge(s),ridge(-s),color)
        roofs.panel(at(s*a,t,s*b),at(s*a,t,-s*b),ridge(s),null,color)
      }
      if(staff)box(0,t+b*.41,0,2*r,.2,.3,'#804438')
    }
    return {p,at,box,block,y,top,h}
  }

  function staffRow(){
    for(const [x,z,run] of [[-449,106,41],[-420,76,45],[-391,46,49],[-367,23,54],[-334,-16,56]]){
      const yaw=-.65,w=44
      const {p,at,box,block,top,h}=house(x,z,w,13,6,yaw,'staff')
      for(const [u,span,columns] of [[-18.2,6.75,2],[0,14.4,4],[18.2,6.75,2]])
        k.windows(...at(u,.64+h/2,6.56),span,h,columns,6,yaw,'#4c687a')
      for(const side of sides){
        const a=side*11
        box(a,top/2-.8,-7.82,3.8,top+3.75,2.74,'#9b9e9c')
        box(a,top+1.14,-7.82,4.2,.23,3.18,'#706e68')
        box(a,1.29,-9.24,2.14,2.58,.15,'#3f5054')
        box(a,2.77,-9.91,3.98,.2,1.82,'#cec3b1')
        k.windows(...at(a,top/2+1.61,-9.26),3.12,top-2.85,1,5,yaw+pi,'#39616e',.9,.94)
        block(a,-7.9,3.8,2.95,-1.5,top+1.3)
        box(a,top*.5-.85,6.97,6.8,top+1.66,1.02,'#dbc5a3')
        k.windows(...at(a,h/2+.68,7.53),6.66,h,2,6,yaw,'#516979',.94,.76)
        block(a,6.96,6.8,1.04,-1.6,top)
        k.tree(...p(side*17,13),6.7)
      }
      k.road([p(-run,-12),p(24,-12)],3.3,'#c6baaa')
      k.lamp(...p(-5,-14.5),4.3)
    }
  }
  const boards=['#a84832','#38645c','#485c79','#805452','#be883f']
  function shops(x,z,w,yaw,n,labels=[]){
    const {p,at,box,y}=house(x,z,w,13,n,yaw,'shops')
    const bays=Math.round(w/8),span=w/bays
    k.road([p(-w/2,9.3),p(w/2,9.3)],5.7,'#c6bdb0',.035)
    for(let i=0;i<bays;i++){
      const u=(i+.5)*span-w/2
      const ground=k.h(...p(u,6.5))-y, ht=2.93-ground
      const color=boards[(count+i)%boards.length]
      k.windows(...at(u,ground+ht/2,6.58),span-.56,ht,1,1,yaw,'#284854',.97,.97)
      box(u,3.52,6.62,span-.13,1.04,.3,color)
      box(u,2.97,7.1,span-.18,.13,1.27,i%3?color:'#d2aa70')
      box(u,2.83,7.67,span-.16,.19,.12,color)
      if(labels[i])k.sign(labels[i],...at(u,3.57,6.8),span*.69,.75,yaw,'#fff8df')
    }
  }

  return {house,staffRow,shops,finish(){windows.finish();roofs.finish()}}
}

const paving='#c6bdb0',asphalt='#63686b',paint='#efece0'
function street(k,path,width,walk){
  if(walk)k.road(path,width+2*walk,paving,.032)
  k.road(path,width,asphalt,.044)
}

function crossing(k,x,z,yaw,half){
  const {p}=local(k,x,z,yaw)
  for(let i=-half;i<=half;i++)
    k.road([p(i*.94,-2.16),p(i*.94,2.16)],.43,paint,.067)
}

function platform(k,x,z,yaw,name){
  const {at,box,block}=local(k,x,z,yaw)
  const frame='#46606a',rail='#8f8271'
  for(const a of [-4.6,-1.55,1.55,4.6]){
    box(a,1.56,-.52,.13,3.32,.16,frame)
    box(a,2.89,.23,.12,.15,2.17,frame)
  }
  box(0,3.05,.27,10.05,.16,2.33,'#c7c9c8')
  box(0,3.05,1.46,10.08,.22,.11,frame)
  box(0,2.45,-.58,9.25,.7,.14,'#287285')
  k.sign(name,...at(0,2.45,-.485),5.66,.48,yaw)
  box(0,1.39,-.61,9.2,1.37,.1,'#93a9ac')
  block(0,-.55,9.32,.21,-.3,2.9)
  for(const s of sides){
    const a=3.08*s
    box(a,1.38,-.54,2.68,1.19,.06,'#e5e3d8')
    for(let i=0;i<4;i++) box(a,1.76-i*.24,-.498,2.25,.052,.04,i===0?'#377584':'#95957f')
    box(a,.46,.05,2.76,.11,.44,rail)
    for(const b of [-1,1])box(a+b,.2,.05,.1,.49,.35,frame)
    block(a,.05,2.77,.44,-.24,.52)
  }
}

// A stationary local service beside the Huaiyun stop on Fushan Road.
function bus(k){
  const x=281.1,z=18,y=k.h(x,z)
  const {at,box,block}=local(k,x,z,0)
  const shell='#f1f0df',window='#273e49',skirt='#289da5'
  box(0,.84,0,2.47,1.03,10.8,shell)
  box(0,.64,0,2.49,.53,10.83,skirt)
  box(0,.94,0,2.5,.09,10.84,'#69c196')
  box(0,2.04,0,2.46,1.45,10.81,window)
  box(0,2.82,0,2.44,.15,10.75,shell)
  box(0,2.98,.96,1.83,.21,4.76,'#abc0bb')
  box(0,2.58,-5.42,2.22,.37,.075,'#202826')
  k.sign('S10  槐云村',...at(0,2.58,-5.47),1.68,.23,pi,'#ffb32e')
  box(0,1.71,-5.42,2.28,1.27,.05,'#466272')
  box(0,.68,-5.45,.49,.16,.03,'#8baa51')
  for(const s of sides){
    for(let i=0;i<8;i++)box(s*1.235,2.02,-4.64+i*1.32,.03,1.1,1.22,'#425f6d')
    for(const a of [-3.23,3.18]){
      const axle=(u)=>[x+s*u,y+.525,z+a]
      k.beam(axle(.91),axle(1.285),.495,'#2c3033',16)
      k.beam(axle(1.28),axle(1.306),.31,'#b3b4ad',12)
      k.beam(axle(1.30),axle(1.32),.14,'#616869',12)
    }
    box(.85*s,.91,-5.44,.49,.24,.055,'#fff5cd')
    box(1.1*s,1.12,5.44,.15,.64,.06,'#a43931')
    box(1.29*s,2.3,-5.11,.24,.12,.15,'#2b3639')
    box(1.42*s,2.24,-5.11,.14,.31,.22,'#2b3639')
  }
  for(const zDoor of [-4.56,.54]){
    box(1.254,1.46,zDoor,.04,2.27,1.33,'#202d31')
    for(const s of sides)box(1.28,1.51,zDoor+s*.31,.02,1.83,.54,'#465f68')
  }
  block(0,0,2.57,10.91,0,3.1)
}

function mainRoads(k){
  // Leave the opening for the divided approach and the island at its foot.
  const west=shoreX(765)+73
  street(k,[[west,765],[1098,765]],24,5.5)
  const fushan=[[366,1198],[366,390],[275,82],[275,-25],[222,-174],
    [234,-250],[250,-354],[270,-487],[292,-588],[365,-652],[525,-659],[641,-709],[682,-818],[697,-1328],[697,-1647]]
  street(k,fushan,15.6,4.7)
  const mark=(path,w=.23,color='#d6ac57')=>k.road(path,w,color,.056)
  for(const [a,b] of [[west+16,-845],[-823,-494],[-470,-31],[31,348],[384,649],[681,1096]]){
    mark([[a,765],[b,765]],.36)
    for(const s of sides){
      const curb=765+s*11.54
      mark([[a,curb],[b,curb]],.14,paint)
      for(let x=Math.max(a,-144);x<Math.min(b-4,442);x+=11)
        for(const lane of [3.91,7.77])mark([[x,765+s*lane],[x+3.8,765+s*lane]],.145,paint)
    }
  }
  for(const x of [-27,27,350,382])crossing(k,x,765,pi/2,12)
  mark([[366,1198],[366,782]])
  mark([[366,747],[366,562]])
  mark([[366,534],[366,390],[275,82],[275,69]])
  mark([[275,36],...fushan.slice(3)])
  crossing(k,275,37,0,7)
  crossing(k,275,68,0,7)
  for(const s of sides){
    for(let i=0;i<55;i++){
      const x=-809+33*i
      if([0,366,665].some(j=>Math.abs(x-j)<32)||Math.abs(x-58)<12||Math.abs(x+482)<13)continue
      k.tree(x,765+s*16.52,7.9+1.6*Math.cos(i*23+s))
      if(i%3===0)k.lamp(x+5,765+s*12.69,7)
    }
    for(let i=0;i<=7;i++){
      const x=275+s*11.32, z=-14+i*11
      if(z>6&&z<60)continue
      k.tree(x,z,7.9)
    }
  }
  for(const [x,z,yaw,label] of [[264.6,29,pi/2,'福山路'],[-29,749.8,pi,'文化西路']]){
    const {at,box,block}=local(k,x,z,yaw)
    box(0,1.42,0,.098,2.95,.098,'#828d8c')
    box(0,2.69,0,2.72,.76,.14,'#e1e2d9')
    k.sign(label,...at(0,2.69,.084),2.64,.685,yaw,'#fffefa','#205682')
    block(0,0,.12,.12,-.1,2.9)
  }
  platform(k,285.9,18,-pi/2,'槐云村')
  platform(k,58,749.8,0,'哈工大威海校区')
  bus(k)
}

function neighbourhoods(k,{house,shops}){
  // Fushan Road, the east gate and the apartment courts further inland.
  street(k,[[229.5,52.5],[665,52.5]],9.4,3.1)
  street(k,[[665,-489],[665,1138]],10,2.8)
  street(k,[[366,548],[996,548]],8.1,2.6)
  street(k,[[665,-257],[484,-257],[469,-148],[459,52.5]],5.8)
  for(const [x,z,n] of [[345,16,8],[423,11,7],[513,0,12],[603,-3,11],
    [350,95,6],[438,102,8],[537,109,15],[612,109,15],[369,156,6],[455,155,8],
    [538,184,16],[612,184,16],[395,226,6],[470,227,8],[540,257,17],[614,257,17],
    [425,305,7],[509,329,11],[603,342,11],[438,425,6],[517,431,6],[613,442,8],
    [418,489,6],[501,491,6],[602,502,6],[543,-119,10],[621,-119,8],[542,-173,10],[617,-182,11],
    [531,-320,8],[618,-332,9],[533,-398,7],[620,-410,7]]){
    house(x,z,n<10?58:49,15.5,n,.095)
  }
  street(k,[[495,52.5],[495,160],[506,211],[506,255],[470,288],[477,444],[461,468],[461,548]],5.6)
  for(const z of [141,211,288,389]){
    const x=275+.295*(z-82)
    street(k,[[x,z],[665,z]],4.8)
    for(const u of [412,489,617])k.tree(u,z+4.4,8)
  }
  shops(304,4,40,-pi/2,3,['家常菜'])
  shops(310,104,38,-pi/2+.24,3)
  for(const x of [739,853,967])for(let i=0;i<6;i++)
    house(x+i*5,-207+116*i,68,17,7+(i*3+x)%8,.15)
  for(const z of [612,685,847,940])for(const x of [438,554,766,882])
    house(x,z,74,16,(x+z)%7+7,.04)

  // Stagger the street-facing retail, keeping breaks opposite the crossings.
  for(const s of sides){
    for(const [i,z] of [440,511,597,665].entries()){
      const labels=s===-1&&i===0?['海鲜面']:[]
      shops(s*31.5,z,54,-s*pi/2,i%2?4:5,labels)
    }
    k.road([[s*21.5,399],[s*21.5,722]],7,paving,.034)
    street(k,[[17*s,548],[s===1?366:-482,548]],7.4,2.3)
    street(k,[[17*s,698],[s===1?366:-482,698]],5.8)
    street(k,[[142*s,398],[142*s,742]],4.8)
    for(const z of [423,469,512,590,643]){
      k.tree(136*s,z,8.2)
      k.tree(147*s,z+9,7,'pine')
      house(s*95,z,68,14,6,0)
      house(s*188,z+4,68,14,6,0)
      house(s*286,z,69,14,z%2?11:7,0)
    }
    for(const x of [91,201,304])house(s*x,726,75,14.7,6,0)
    for(const x of [114,211,301])for(const z of [842,938,1026])
      house(s*x,z,74,17,9+(x+z)%6,.11)
  }

  // The alley opposite the southwest gate continues the oblique campus lane.
  const angle=Math.atan2(328.5,257),{p}=local(k,-513,121.5,angle)
  street(k,[p(0,0),p(-417,0),[-770,548]],7.2,2.8)
  for(const s of sides){
    for(const [i,u] of [-53,-114,-177].entries()){
      const labels=i===0&&s===-1?['面馆']:[]
      shops(...p(u,s*15.3),49,s>0?angle+pi:angle,2,labels)
      k.lamp(...p(u-20,s*4.74),5.4)
      k.tree(...p(u+15,s*5.31),6.2)
    }
  }
  street(k,[[-482,148],[-482,1115]],10.4,3)
  street(k,[[-834,45],[-834,1092]],11,2.5)
  street(k,[[shoreX(304)+73,304],[-482,304]],7,2.1)
  street(k,[[shoreX(548)+73,548],[-482,548]],7.4,2.3)
  street(k,[[shoreX(-80)+73,-80],[-620,-80],[-593,-48],[-550,-48]],6.5)
  street(k,[[-624,-204],[-624,107],[-569,150]],5.7)
  street(k,[[-482,148],[-524,135.5]],5.7)
  for(let i=0;i<17;i++){
    const z=71+i*39
    if(Math.abs(z-304)<12||Math.abs(z-548)<12)continue
    for(const s of sides)k.tree(-834+10*s,z,7.6+1.6*Math.cos(i*21+s),i%4?'leaf':'pine')
  }
  for(const [x,z,n] of [[-538,-248,6],[-536,-194,6],[-552,-125,5],[-563,-6,5],
    [-549,27,5],[-699,-100,4],[-709,-32,4],[-716,32,5],[-711,100,5],
    [-788,72,5],[-784,143,6],[-703,174,6],[-700,235,6],[-781,238,5],
    [-786,350,5],[-628,365,7],[-536,364,6],[-551,442,7],[-652,463,8],
    [-553,499,6],[-663,504,6],[-925,181,4],[-912,240,4],[-926,373,4],
    [-912,442,4],[-913,489,5],[-998,430,4],[-998,489,5]]){
    if(x-36>shoreX(z-15)+161)house(x,z,60,14,n,.18)
  }
  for(const x of [-1004,-907,-754,-642,-547])for(const z of [611,685,831,903])
    house(x,z,71,16,x<-850?5:6+Math.abs(x+z)%6,.075)
  for(const z of [433,501,641,719,827,907])house(-397,z,60,14,7,.04)
}

export function build(k){
  const city=district(k)
  mainRoads(k)
  city.staffRow()
  neighbourhoods(k,city)
  city.finish()
  k.stop('福山路与东门',[322,k.h(322,41)+4.2,41],[214.5,k.h(214.5,52.5)+2.3,52.5],
    '东门外的福山路毗邻槐云村公交首末站。候车亭、车辆和沿街住宅为示意，路口尺度按校图估算。')
}
