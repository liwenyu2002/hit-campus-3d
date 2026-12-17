// Ground panoramas on map.hit.edu.cn. Work in metres in the original survey
// frames so that the entrance stairs, overhead walkways and paving stay fixed.
import {groundSigns} from './relief.js'
import {lettering} from './regions/facade.js'

const iron='#30383b',aluminium='#a6adb0',cream='#ece8de',tire='#22292c',both=[-1,1]
const half=Math.PI/2

export function furniture(T,root,nav) {
  const batches=new Map(),labels=[],blocks=[]
  const up=new T.Vector3(0,1,0),m=new T.Matrix4(),q=new T.Quaternion(),s=new T.Vector3(),p=new T.Vector3()
  const shapes={
    box:()=>new T.BoxGeometry(1,1,1),
    post:()=>new T.CylinderGeometry(1,1,1,10),
    planter:()=>new T.CylinderGeometry(1,.58,1,16),
    cone:()=>new T.CylinderGeometry(.18,1,1,12),
    leaf:()=>new T.IcosahedronGeometry(1,1),
    wheel:()=>new T.TorusGeometry(1,.089,6,32),
    rim:()=>new T.TorusGeometry(1,.038,4,32)
  }
  function put(kind,P,w,h,d,tone,rotation){
    if(!batches.has(kind))batches.set(kind,[])
    if(typeof rotation==='number')q.setFromAxisAngle(up,rotation)
    m.compose(p.fromArray(P),q,s.set(w,h,d))
    batches.get(kind).push([m.clone(),tone])
  }
  function frame(x,z,yaw=0,y=.02) {
    const c=Math.cos(yaw),sn=Math.sin(yaw)
    const point=(a,b,d)=>[x+c*a+sn*d,y+b,z+c*d-sn*a]
    const object=(kind,a,b,d,w,h,l,tone,angle=0)=>put(kind,point(a,b,d),w,h,l,tone,yaw+angle)
    const box=(...args)=>object('box',...args)
    const pole=(a,b,d,r,h,col,kind='post')=>object(kind,a,b,d,r,h,r,col)
    function rod(start,end,r,tone=aluminium) {
      const A=point(...start),B=point(...end)
      const dir=new T.Vector3().fromArray(B).sub(p.fromArray(A)),h=dir.length()
      q.setFromUnitVectors(up,dir.normalize())
      put('post',A.map((v,i)=>(v+B[i])/2),r,h,r,tone,q)
    }
    function block(a,d,w,l,height){
      const [X,,Z]=point(a,0,d)
      blocks.push({X,Z,c,sn,w:w*.5+.09,l:l*.5+.09,top:y+height})
    }
    const sign=(text,a,b,d,w,h,ink)=>labels.push([text,...point(a,b,d),w,h,yaw,ink])
    const shift=(a,d,angle=0,b=0)=>{
      const [X,Y,Z]=point(a,b,d)
      return frame(X,Z,yaw+angle,Y)
    }
    return {box,pole,rod,object,block,sign,shift}
  }
  function finish(){
    const group=new T.Group()
    group.name='校园街景 · 路侧设施'
    root.add(group)
    const material=new T.MeshStandardMaterial({roughness:.71,metalness:.085})
    const color=new T.Color()
    for(const [kind,items] of batches){
      const mesh=new T.InstancedMesh(shapes[kind](),material,items.length)
      items.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.set(c))})
      mesh.castShadow=mesh.receiveShadow=true
      group.add(mesh)
    }
    if(labels.length){lettering(group,labels);groundSigns(group)}
    // Reuse the original samplers after a mobile unload/reload. An obstacle
    // affects its small footprint only, including the collision height in flight.
    if(!nav||nav.streetLevel)return material
    const level=nav.level,obstacle=nav.obstacle
    function objectAt(x,z){
      for(const o of blocks){
        const a=x-o.X,b=z-o.Z
        if(Math.abs(a)>4||Math.abs(b)>4)continue
        if(Math.abs(a*o.c-b*o.sn)<o.w&&Math.abs(b*o.c+a*o.sn)<o.l)return o.top
      }
      return 0
    }
    nav.streetLevel=true
    nav.level=(x,z)=>objectAt(x,z)?0:level(x,z)
    nav.obstacle=(x,z)=>Math.max(objectAt(x,z),obstacle(x,z))
  }
  return {frame,finish}
}

function bench({box,block,rod}){
  for(const side of both){
    const a=.72*side
    box(a,.209,0,.103,.422,.43,iron)
    box(a,.045,0,.16,.09,.52,'#616562')
    rod([a,.33,-.17],[a,.878,-.279],.033,iron)
    rod([a,.584,-.196],[a,.584,.208],.027,iron)
    rod([a,.584,.208],[a,.361,.208],.024,iron)
  }
  for(let j=0;j<5;j++){
    const wood=['#a16338','#ad6c42','#8d542e'][j%3]
    box(0,.437,.11*j-.22,1.888,.07,.092,wood)
    if(j>0)box(0,.448+.097*j,-.149-j*.022,1.888,.082,.047,wood)
  }
  block(0,0,1.88,.546,.893)
}

function bins({box,pole,block,sign}){
  box(0,.061,0,1.15,.122,.51,iron)
  for(const a of [-.532,0,.532])pole(a,.56,-.041,.039,1.058,aluminium)
  box(0,1.077,0,1.198,.083,.589,'#a3a598')
  box(0,1.026,.009,1.122,.046,.494,iron)
  for(const i of both){
    const a=i*.266
    box(a,.448,0,.452,.692,.439,'#a6ada8')
    box(a,.859,-.059,.439,.154,.273,'#252b2c')
    box(a,.789,.007,.464,.037,.447,'#7e8582')
    box(a,.52,.226,.342,.173,.026,i<0?'#256281':'#535c5a')
    sign(i<0?'可回收物':'其他垃圾',a,.521,.242,.314,.094,cream)
  }
  block(0,0,1.16,.54,1.12)
}

// Steel lattice cradles carrying the seasonal red and purple flower baskets.
function flowers({pole,box,object,rod,block},phase){
  box(0,.112,0,.938,.245,.938,'#807b75')
  pole(0,.285,0,.395,.175,'#75463c')
  pole(0,1.179,0,.104,1.69,'#583735')
  for(let n=0;n<3;n++){
    const y=1.03+.646*n,r=.475+.112*n
    pole(0,y,0,r,.579,'#61342c','planter')
    pole(0,y+.29,0,r+.013,.071,'#a87942')
    for(let j=0;j<19;j++){
      const theta=phase+j*2.4,h=y+.27+.215*Math.sin(j*4.49)
      const x=Math.cos(theta)*r*.93,z=Math.sin(theta)*r*.93
      object('leaf',x,h,z,.173,.208,.19,j%2?'#537031':'#476332')
      object('leaf',1.101*x,h+.094,1.101*z,.132,.12,.139,
        ['#b3263e','#bd3166','#a02652','#e36a82','#932466'][(j+3*n)%5],theta)
    }
    if(n===2)for(let j=0;j<7;j++)object('leaf',.31*Math.cos(j),y+.496,.28*Math.sin(j),.29,.258,.32,j%2?'#a82348':'#ae315d')
  }
  for(const a of both)rod([a*.39,.23,0],[a*.18,.831,0],.024,'#614f3c')
  block(0,0,1.04,1.04,3.04)
}

function cycle(f,tone,cargo=false) {
  const {object,box,rod,block}=f
  const wheel=(x,z,r)=>{
    const a=r*1.089
    object('wheel',x,a,z,r,r,r,tire)
    object('rim',x,a,z,r*.905,r*.905,r*.905,aluminium)
    rod([x,a,z-.061],[x,a,z+.061],.042,iron)
    for(let j=0;j<8;j++){
      const t=j*Math.PI/8,dx=.903*r*Math.cos(t),dy=.903*r*Math.sin(t)
      rod([x-dx,a-dy,z],[x+dx,a+dy,z],.0058,'#969f9e')
    }
  }
  const r=cargo?.249:.296,front=cargo?1.01:.544
  wheel(front,0,r)
  if(cargo) {
    for(const i of both)wheel(-.59,i*.438,r)
    box(-.51,.55,0,1.237,.121,.933,tone)
    box(-.51,1.078,0,1.168,.94,.846,'#efede4')
    box(-.51,1.55,0,1.214,.062,.89,'#d5dbd6')
    for(const i of both){
      box(-.502,.741,i*.428,1.14,.086,.018,'#38887c')
      box(-.503,.826,i*.428,1.14,.021,.018,'#d5ae49')
      for(const a of [-1.081,.064])box(a,1.079,i*.425,.033,.942,.038,aluminium)
      box(-1.14,.54,i*.367,.045,.077,.126,'#b2392c')
      box(.525,.253,i*.151,.61,.076,.164,iron)
      box(-1.101,.901,i*.077,.047,.148,.026,iron)
    }
    box(.196,.492,0,.301,.388,.457,tone)
    box(.259,.718,0,.341,.09,.45,tire)
    box(.196,.852,0,.126,.232,.436,'#323939')
    rod([.046,.405,0],[.821,.285,0],.076,tone)
    rod([.716,.296,0],[.861,.997,0],.069,tone)
    rod([.786,1.006,0],[.981,1.006,0],.084,iron)
    rod([.978,1.006,0],[.995,1.006,0],.069,'#fff0c5')
    block(-.086,0,2.366,1.02,1.588)
  } else {
    wheel(-.521,0,r)
    for(const [a,b] of [[[-.521,.32],[-.136,.741]],[[-.521,.32],[0,.308]],
     [[0,.308],[-.149,.814]],[[0,.308],[.394,.74]],[[-.123,.706],[.402,.761]]])
      rod([...a,0],[...b,0],.023,tone)
    rod([-.149,.792,0],[-.164,.903,0],.024)
    box(-.164,.914,0,.225,.062,.137,tire)
    rod([0,.314,-.082],[0,.314,.102],.102,'#676c6c')
    rod([0,.3,.116],[.096,.226,.116],.012)
    box(.096,.217,.139,.084,.02,.096,iron)
    rod([-.525,.295,.071],[-.053,.211,.071],.009,iron)
    rod([-.52,.34,.071],[-.022,.417,.071],.009,iron)
    for(const j of [-1,1]){
      rod([.457,.666,.117*j],[.457,.89,.15*j],.011,iron)
      rod([.692,.666,.117*j],[.719,.89,.15*j],.011,iron)
      for(const h of [.676,.789,.889])rod([.453,h,.14*j],[.718,h,.14*j],.009,iron)
    }
    for(const h of [.676,.775,.889])rod([.713,h,-.14],[.713,h,.14],.009,iron)
    rod([-.124,.35,0],[-.282,0,.17],.013,iron)
    block(0,0,1.642,.414,1.032)
  }
  const steer=front-.172
  for(const i of both){
    rod([front,r*1.09,.057*i],[steer,.748,.044*i],.022,tone)
    rod([steer,1.031,.163*i],[steer,1.031,.284*i],.024,tire)
  }
  rod([steer,.721,0],[steer,1.036,0],.019,iron)
  rod([steer,1.031,-.184],[steer,1.031,.184],.019,aluminium)
}

function cone({pole,box}){
  box(0,.042,0,.394,.11,.394,iron)
  pole(0,.389,0,.175,.602,'#cc4125','cone')
  for(const j of [0,1])pole(0,.35+j*.179,0,.127-j*.043,.079,cream)
}

function grate({box}){
  box(0,.019,0,.796,.047,.396,'#545956')
  box(0,.047,0,.724,.018,.328,'#292f32')
  for(let j=-6;j<=6;j++)box(.055*j,.058,0,.025,.019,.343,'#6a6a61')
  box(0,.07,0,.731,.019,.02,'#827e70')
}

function lamp({pole,rod,block}){
  pole(0,.26,0,.158,.55,iron)
  pole(0,2.662,0,.073,5.201,iron)
  for(const i of both){
    rod([0,4.58,0],[i*.594,5.154,0],.052,iron)
    rod([i*.59,5.154,0],[i*1.11,5.152,0],.046,iron)
    pole(i*1.106,5.061,0,.057,.224,iron)
    pole(i*1.106,4.883,0,.232,.219,iron,'cone')
    pole(i*1.106,4.772,0,.199,.066,'#ede6ce')
  }
  block(0,0,.252,.252,5.31)
}

export function streetDetails(T,root,i,nav){
  const {frame,finish}=furniture(T,root,nav)
  if(i===0){
    // Y42 and Y39. Keep clear of the engraved face, the rings and crossings.
    bench(frame(186.27,-51.28,.12))
    bins(frame(187.986,-51.479,.09))
    bench(frame(200.067,-51.264,-.12))
    for(const [j,z] of [-44.72,-41.54,-24.93,-22.13,-19.34].entries())flowers(frame(169.43,z),j*3.3)
  }else if(i===1){
    // Y18, ex10 and ex47. The red windbreak, gold plaques, paired bins
    // and five carved bollards are already part of the entrance meshes.
    for(const [j,color] of ['#49788c','#444748','#b28551'].entries())
      cycle(frame(-133.192+j*1.274,-273.705,1.092+j*.117),color)
    const post=frame(-128.55,-274.39)
    post.pole(0,.828,0,.044,1.733,aluminium)
    post.box(0,1.754,0,1.226,.441,.074,'#265080')
    post.sign('清泽楼',0,1.754,.043,1.062,.287,cream)
    post.block(0,0,.22,.22,1.99)
    const frontage=frame(-116.295,-332.75,half)
    for(const u of [-6.33,-3.201,3.654,6.856])grate(frontage.shift(u,5.78))
    for(const side of both){
      const paint=frontage.shift(side*4.037,8.157,half)
      for(const t of both){
        paint.box(t*.24,.014,-.47,.099,.012,1.085,'#dfdfce',t*.466)
        paint.box(t*.24,.014,.47,.099,.012,1.085,'#dfdfce',-t*.466)
      }
    }
    const cold=frame(177.1,-110.736,half)
    for(const u of [-6.23,-4.742,4.83])cone(cold.shift(u,3.014))
    cycle(cold.shift(7.364,2.296,-.582),'#416c77')
    cycle(cold.shift(8.131,3.312,-.714),'#b1b5ae')
    grate(cold.shift(3.02,4.48))
    const reel=cold.shift(-7.647,1.242)
    reel.pole(0,.333,0,.285,.558,'#514233')
    for(const y of [.08,.619])reel.pole(0,y,0,.39,.086,'#a68157')
    reel.block(0,0,.76,.76,.67)
  }else{
    // kxy25. Keep the wheels below the bottom riser (9.57 m), off the
    // accessible ramp running along the right balustrade at x=7.87.
    const food=frame(-76.631,-238,13.4*Math.PI/180)
    cycle(food.shift(5.529,10.48,.06),'#299582',true)
    // kxy27. Existing bicycle rows flank the ramp. Add the double curved
    // streetlight, bins and steel parking hoops between the tree pits.
    const life=frame(0,-215,12.45*Math.PI/180)
    lamp(life.shift(11.883,-36.45))
    bins(life.shift(-.927,-37.461))
    for(const side of both)for(let n=0;n<6;n++){
      const x=6.3+side*(13.972+n*.87)
      const rack=life.shift(x,-38.325,1.133)
      for(const d of both)rack.pole(.04,.324,d*.18,.023,.639,aluminium)
      rack.rod([.04,.633,-.18],[.04,.633,.18],.025)
    }
  }
  finish()
}

// Preserve the actual raised lettering, including its edge returns. Give the
// forward caps their own finish so they catch skylight in a shaded portico.
// Transfer triangles out of the wall mesh so each face is drawn once.
export function inscriptionFinish(T,root,i){
  if(i!==1&&i!==2)return
  if(i===1)capFinish(T,root,'锦绣楼',90,5.192)
  else{
    capFinish(T,root,'2E 栋',12.45,4.633)
    capFinish(T,root,'南苑餐厅',13.4,7.31)
  }
}
function capFinish(T,root,name,angle,center){
  const building=root.children.find(o=>(o.userData.label||o.name)===name)
  const c=Math.cos(angle*Math.PI/180),s=Math.sin(angle*Math.PI/180)
  const caps=[]
  building?.traverse(o=>{
    if(!o.isMesh||o.isInstancedMesh||o.material.name!=='建筑与景观'||!o.geometry.index)return
    const g=o.geometry,p=g.attributes.position,ix=g.index.array
    const layer=new Uint8Array(p.count)
    for(let j=0;j<p.count;j++){
      const y=p.getY(j)
      if(Math.abs(y-center)>(name==='南苑餐厅'?.98:.62))continue
      const x=p.getX(j),z=p.getZ(j)
      if(name==='南苑餐厅'){
        const v=(x+76.631)*s+(z+238)*c
        if(Math.abs(v-7.503)<.002)layer[j]=1
        else if(Math.abs(v-7.475)<.002)layer[j]=2
      }else if(name==='锦绣楼'){
        if(Math.abs(z+332.75)>2.31)continue
        if(Math.abs(x+113.463)<.0028)layer[j]=1
        else if(Math.abs(x+113.472)<.0028)layer[j]=2
      }else if(Math.abs(x*c-(z+215)*s-6.3)<1.82&&Math.abs(x*s+(z+215)*c+56-13.525)<.003)layer[j]=3
    }
    let keep=0
    const pos=[],colors=[],tint=new T.Color()
    for(let j=0;j<ix.length;j+=3){
      const a=ix[j],b=ix[j+1],d=ix[j+2],l=layer[a]
      if(!l||l!==layer[b]||l!==layer[d]){
        ix[keep++]=a;ix[keep++]=b;ix[keep++]=d
        continue
      }
      // The pale panel inside 餐 carries three narrow utensils. Give
      // their red enamel extra contrast against the ivory backing.
      const u=(p.getX(a)+76.631)*c-(p.getZ(a)+238)*s
      const utensils=name==='南苑餐厅'&&p.getY(a)>7.383&&u>2.67&&u<3.21
      tint.set(l===1?(utensils?'#9b1320':'#cc1f2b'):l===2?'#ecdfcc':'#ffcf66')
      for(const k of [a,b,d]){
        // Set the enamel return back from the face to keep the two
        // planes distinct, even at grazing angles on mobile depth buffers.
        pos.push(p.getX(k)-(l===2&&name==='锦绣楼'?.018:0),p.getY(k),p.getZ(k))
        colors.push(tint.r,tint.g,tint.b)
      }
    }
    if(!pos.length)return
    g.setIndex(new T.BufferAttribute(ix.slice(0,keep),1))
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geo.computeVertexNormals()
    const gold=name==='2E 栋'
    const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:gold?.36:.47,metalness:gold?.51:.08})
    mat.name=name+' · 烤漆与金属字面'
    mat.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * (.38 - .285*smoothstep(.39,.63,diffuseColor.b));')
    }
    const face=new T.Mesh(geo,mat)
    face.name=name+' · 入口题字'
    face.receiveShadow=true
    caps.push([o,face])
  })
  for(const [o,face] of caps)o.add(face)
}
