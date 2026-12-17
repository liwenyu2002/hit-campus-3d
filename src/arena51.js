// HIT 风雨操场. Photos a4–a13 at https://cco.hit.edu.cn/info/1056/1507.htm
// Three wood courts and three four-mat halls per the opening report. The
// relative layout, stairs and levels are reconstructed, not surveyed.
const B=-9.5,M=-4.5,doors=[502,524,546],rows=[-420,-376]
let current
export function arenaView51(x,y,z,street){
 if(!current)return
 const near=y<11&&Math.abs(x-478.5)<32&&Math.abs(z+438)<64
 const below=y<.1&&Math.abs(x-494)<77&&Math.abs(z+399)<58
 // The atmospheric backdrop uses a separate 14 km plane at -8.25 m.
 // Lower it only for this interior camera. The transform of the original
 // plane is unchanged, including when switching cameras between districts.
 if(!current.backdrop&&(near||below)){
  const o=street??current.root.parent?.parent?.children.find(m=>m.geometry?.parameters?.width===14000&&m.position.y===-8.25)
  if(o&&!o.material.userData.arena51){
   o.material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      if(cameraPosition.y<11. && abs(cameraPosition.x-494.)<77. && abs(cameraPosition.z+399.)<58.)transformed.z-=24.;
    `)
   }
   o.material.userData.arena51=true;o.material.needsUpdate=true
  }
  current.backdrop=!!o
 }
 current.entry.visible=near||below
 current.inside.visible=below||near&&Math.abs(x-478.5)<9&&z< -415&&z> -460
 // The stair head and side walls occlude all rooms except the lobby
 // until the eye drops below grade. Skip those batches at street level.
 if(current.below!==below){
  current.below=below
  for(const o of current.rooms)o.visible=below
 }
}
const rect=(x,X,z,Z)=>[[x,z],[X,z],[X,Z],[x,Z]]
export function arenaRoute51(levels){
 const add=(name,x,X,z,Z,holes=[],y=B,link={})=>levels[0].push({
  name:'风雨操场 · '+name,outer:rect(x,X,z,Z),holes,y,arena51:true,...link})
 function stair(z,Z,y,endY){
  add('地下入口',477.14,479.86,z,Z,[],y,{from:[478.5,z],to:[478.5,Z],endY})
 }
 stair(-438.61,-429.8,.34,M)
 stair(-429.8,-428,M,M)
 stair(-428,-419.2,M,B)
 add('地下入口',477.14,479.86,-419.27,-418.73)
 const pillars=[469,488].flatMap(x=>[-415,-405].map(z=>rect(x-.78,x+.78,z-.78,z+.78)))
 add('地下大厅',466.48,490.57,-418.86,-392.38,[
  rect(472,475.2,-414.06,-412.37),rect(480.38,482.26,-414.59,-413.12),
  rect(479.94,485.02,-416.97,-414.23),rect(466.36,467.26,-411.32,-400.72),
  ...[-1,1].flatMap(s=>[
   rect(478.5+s*1.241-.325,478.5+s*1.241+.325,-418.96,-417.06),
   rect(490.23,490.99,-398+s*2.72-.35,-398+s*2.72+.35),
   rect(466.02,466.79,-398+s*1.09-.35,-398+s*1.09+.35)]),...pillars])
 // The transverse stair has two walkable heights where it crosses the
 // north entry. The ground cut-out stops where head clearance reaches 2.4 m.
 add('夹层楼梯',476.1,485.1,-416.47,-414.73,[],B,{from:[485.1,-415.6],to:[476.1,-415.6],endY:M})
 add('夹层平台',469.06,476.11,-416.47,-414.73,pillars,M)
 for(const x of [468.1,488.9])add('夹层回廊',x-1.43,x+1.43,-418.63,-393.1,pillars,M)
 add('夹层回廊',467.7,489.3,-394.98,-392.44,[],M)
 add('球馆走廊',490.4,557.4,-400.46,-395.54,[
  rect(490.38,491.1,-400.48,-400.37),rect(490.38,491.1,-395.63,-395.52)])
 for(let i=0;i<3;i++)for(let j=0;j<2;j++){
  const x=doors[i],z=rows[j],holes=[]
  for(const s of [-1,1]){
   if(j)holes.push(rect(x-.98,x+.98,z+s*16.2-1.19,z+s*16.2+1.19))
   else for(const t of [-1,1]){
    const a=x+t*4.18,b=z+s*8.8
    holes.push(rect(a-3.46,a+3.46,b-.33,b+.33))
   }
  }
  const n=j?3-i:6-i,kind=(j?'篮球馆 ':'羽毛球馆 ')+n
  for(const s of [-1,1])for(const q of [-1,1]){
   const a=x+10*s,b=z+6*q
   holes.push(rect(a-.54,a+.54,b-1.27,b+1.27))
  }
  const d=j?-394.5:-401.5
  for(const t of [-1,1]){
   const u=x+6.8+t*1.17,v=d+(j?1:-1)*.71
   holes.push(rect(u-.264,u+.264,v-.8,v+.8))
  }
  add(kind,x-9.96,x+9.96,z-18.02,z+18.02,holes)
  add(kind,x+5.92,x+7.65,d-1.16,d+1.16)
 }
 add('冰上运动馆',429.44,459.56,-427.55,-368.45,[
  ...[-1,1].flatMap(s=>[-1,1].map(t=>[
   [444.5+15.6*s,-398+30.1*t],
   ...Array.from({length:9},(_,j)=>{
    const a=Math.PI*j/16
    return [444.5+s*(9.5+5.53*Math.cos(a)),-398+t*(24+5.53*Math.sin(a))]
   })]))])
 add('冰上运动馆',459.3,465.57,-399.08,-396.92)
 add('冰上运动馆',465.33,466.81,-398.72,-397.28)
 add('更衣室',462.18,463.82,-397.02,-395.91)
 add('更衣室',460.86,465.14,-396.13,-378.65,[
  rect(464.63,465.33,-395.86,-386.72),rect(460.75,461.64,-395.35,-387.13),
  rect(460.65,462.4,-385.94,-378.38),rect(464.5,465.36,-385.72,-381.34)])
 add('健身区',476.2,480.8,-392.6,-355.5)
 for(const [x,z,l,n] of training){
  const holes=[]
  if(n!==2)for(const j of machineRows)for(const s of [-1,1])
    holes.push(rect(x+s*2-.95,x+s*2+.95,z+j-1.46,z+j+1.46))
  else for(let s of [-1,1])holes.push(rect(x+s*2-.61,x+s*2+.61,z+4.39,z+5.61))
  add(names[n],x-4.2,x+4.2,z-l/2+.45,z+l/2-.45,holes)
  const t=x<478?-1:1
  add(names[n],477.35+t*2.77,479.65+t*2.77,z-1,z+1)
 }
}
const machineRows=[-5.8,-2.17,2.17,5.8]
const training=[[471,-383,17,0],[471,-366,16.9,1],[486,-375,20,2]]
const names=['综合器械馆','力量器械馆','瑜伽跆拳道室']

// Retain every attribute on the cut triangles, including the packed campus
// plan UVs. Only triangles that overlap the opening acquire new vertices.
function opening(T,g,x,X,z,Z){
 const attr=Object.entries(g.attributes),p=g.attributes.position
 const added=attr.map(()=>[]),indices=[],idx=g.index?.array
 const coord=(i,k)=>i<p.count?p.array[3*i+k]:added[0][3*(i-p.count)+k]
 const cut=(u,v,t)=>{
  const k=p.count+added[0].length/3
  attr.forEach(([,a],i)=>{
   const get=(p,j)=>p<a.count?a.array[p*a.itemSize+j]:added[i][(p-a.count)*a.itemSize+j]
   for(let j=0;j<a.itemSize;j++)added[i].push(get(u,j)*(1-t)+get(v,j)*t)
  })
  return k
 }
 for(let k=0;k<(idx?.length??p.count);k+=3){
  const a=idx?idx[k]:k,b=idx?idx[k+1]:k+1,c=idx?idx[k+2]:k+2
  if(Math.max(p.getX(a),p.getX(b),p.getX(c))<=x||Math.min(p.getX(a),p.getX(b),p.getX(c))>=X||
     Math.max(p.getZ(a),p.getZ(b),p.getZ(c))<=z||Math.min(p.getZ(a),p.getZ(b),p.getZ(c))>=Z){
    indices.push(a,b,c);continue
  }
  let poly=[a,b,c]
  for(const [axis,q,s] of [[0,x,1],[0,X,-1],[2,z,1],[2,Z,-1]]){
   const inside=[],outside=[]
   let u=poly.at(-1)
   for(const v of poly){
    const A=(coord(u,axis)-q)*s,C=(coord(v,axis)-q)*s
    if(A*C<0){const t=cut(u,v,A/(A-C));inside.push(t);outside.push(t)}
    if(C<=0)outside.push(v)
    if(C>=0)inside.push(v)
    u=v
   }
   for(let j=2;j<outside.length;j++)indices.push(outside[0],outside[j-1],outside[j])
   poly=inside;if(poly.length<3)break
  }
 }
 attr.forEach(([key,a],j)=>{
  const buffer=new a.array.constructor(a.array.length+added[j].length)
  buffer.set(a.array);buffer.set(added[j],a.array.length)
  g.setAttribute(key,new T.BufferAttribute(buffer,a.itemSize,a.normalized))
 })
 g.setIndex(indices)
}
export function arena51(T,root,i){
 if(i)return
 const hall=root.getObjectByName('风雨操场 · 场馆')
 if(!hall||hall.getObjectByName('负一层'))return
 const entry=new T.Group(),inside=new T.Group()
 entry.name='风雨操场 · 北门楼梯';inside.name='负一层'
 hall.add(entry,inside);current={root,entry,inside,rooms:[]}
 entry.visible=inside.visible=false
 const cut=g=>opening(T,g,476.77,480.23,-438.63,-419.05)
 cut(hall.getObjectByName('风雨操场 · 分区面层').geometry)
 const base=root.children.find(q=>q.userData?.label==='场地基座')
 base?.traverse(o=>{
  if(!o.isMesh)return
  if(o.material.name==='校园地面')cut(o.geometry)
  else if(o.material.name==='建筑与景观')opening(T,o.geometry,423,560,-441,-352)
 })
 const paper=0xf4f0e8,steel=0x5f717b,night=0x202631,white=0xffffff,
       wood=0xbf8b49,amber=0xffcf16,blue=0x143982,seat=0x189080,gray=0xc6c6be
 const P=[],I=[],C=[],uv=[],rgb=new T.Color()
 let group=entry
 // Indoor lighting is independent of the exterior sun. Project each row
 // of ceiling lights into the polished floor from the moving eye point.
 function lighting(shader){
  shader.vertexShader='varying vec3 room51;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nroom51=position;')
  shader.fragmentShader='varying vec3 room51;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 p=room51.xz;
   float h=room51.y+9.5;
   bool corridor=p.x>491. && abs(p.y+398.)<3.54;
   bool lobby=p.x>466. && p.x<=491. && p.y< -391.7 && p.y> -419.31;
   bool gym=p.x>466. && p.x<491. && p.y>= -391.7;
   bool changing=p.x>460. && p.x<466.;
   bool court=p.x>=491. && !corridor;
   vec2 tileAA=max(fwidth(p),vec2(.001));
    if(h>=-.001 && h<.025){
    vec2 ray=(p-cameraPosition.xz)/max(.45,cameraPosition.y+9.5);
    if(corridor||lobby||changing){
     vec2 edge=abs(fract(p/1.2)-.5)*1.2;
     vec2 seam=clamp((.004+.5*tileAA-edge)/tileAA,vec2(0.),min(vec2(1.),.008/tileAA));
     diffuseColor.rgb*=.93-.22*max(seam.x,seam.y);
     if(corridor){
      vec2 r=p+3.2*ray;
      float x=abs(mod(r.x-492.+1.38,2.76)-1.38),z=abs(abs(r.y+398.)-1.73);
      float g=smoothstep(490.,493.,r.x)*(1.-smoothstep(554.,558.,r.x));
      float side=abs(p.y+398.);
      float bay=mod(p.x-491.,22.);
      float chair=length(max(vec2(abs(bay-6.)-1.1,abs(side-2.99)-.28),0.));
      diffuseColor.rgb*=.69+.24*smoothstep(.0,1.2,3.5-side)-.29*exp(-4.5*chair);
      // Diffuse colour bounce beneath the yellow recesses and teal chairs.
      float bounce=smoothstep(.2,3.25,side);
      diffuseColor.rgb+=bounce*vec3(.089,.035,.0)*(1.-smoothstep(2.5,5.,abs(bay-17.)));
      diffuseColor.rgb+=bounce*vec3(.0,.041,.035)*exp(-1.3*chair);
      diffuseColor.rgb+=g*vec3(.39,.416,.47)*(1.-smoothstep(.39,.95,x))*(1.-smoothstep(.082,.32,z));
     }else if(changing){
      vec2 r=p+3.39*ray;
      float x=abs(r.x-463.),z=abs(mod(r.y+394.46+1.43,2.86)-1.43);
      diffuseColor.rgb*=.88-.27*smoothstep(1.25,2.66,abs(p.x-463.));
      diffuseColor.rgb+=vec3(.13,.15,.18)*(1.-smoothstep(.22,.62,x))*(1.-smoothstep(.48,.91,z));
     }else{
      vec2 r=p+7.95*ray;
      vec2 strip=abs(mod(r-vec2(471.25,-417.6)+vec2(1.45,1.51),vec2(2.9,3.02))-vec2(1.45,1.51));
      float dist=max(abs(r.x-478.5)-8.6,abs(r.y+405.5)-13.);
      float occ=max(abs(p.x-478.5)-8.,abs(p.y+405.5)-10.);
      vec2 pier=abs(vec2(abs(p.x-478.5)-9.5,abs(p.y+410.)-5.));
      float shadow=length(max(pier-.49,vec2(0.)));
      float stair=length(max(abs(p-vec2(481.9,-415.6))-vec2(3.1,1.2),vec2(0.)));
      float desk=length(max(abs(p-vec2(473.6,-413.22))-vec2(1.33,.54),vec2(0.)));
      diffuseColor.rgb*=.88-.29*smoothstep(-1.2,4.,occ)-.21*exp(-stair)-.31*exp(-3.5*min(desk,shadow));
      diffuseColor.rgb+=.21*(1.-smoothstep(-.7,1.,dist))*(1.-smoothstep(1.,1.57,max(strip.x,strip.y)));
     }
    }else if(court){
     vec2 r=p+6.7*ray;
     vec2 mid=vec2(502.+22.*floor((p.x-491.)/22.),p.y< -398.?-420.:-376.);
     float u=abs(abs(r.x-mid.x)-9.62);
     float v=abs(mod(r.y-mid.y+1.62,3.24)-1.62);
     float shine=p.y> -398.?1.:.32;
     vec2 local=abs(p-mid);
     float end=1.-smoothstep(15.8,18.5,local.y);
     diffuseColor.rgb*=.71+.27*end+.057*cos((local.x+local.y)*.38);
     diffuseColor.rgb+=vec3(.89,.81,.77)*shine*exp(-4.8*u-1.58*v)*(1.-smoothstep(15.,19.,abs(r.y-mid.y)));
    }else if(gym){
     float cx=p.x<475.8?471.:486.;
     float cz=cx==486.?-375.:(p.y< -374.5?-383.:-366.);
     float edge=abs(abs(p.x-478.5)-2.7),bank=abs(p.x-cx);
     vec2 r=p+3.4*ray;
     diffuseColor.rgb*=.68+.27*smoothstep(.02,1.48,edge);
     if(abs(p.x-478.5)>2.7){
      float row=abs(p.y-cz),lamp=abs(mod(r.y-cz+1.18,2.36)-1.18);
      if(cx<478.){
       float foot=length(max(vec2(abs(bank-2.)-.51,min(abs(row-2.17),abs(row-5.8))-1.03),0.));
       diffuseColor.rgb*=1.-.48*exp(-3.2*foot);
      }
      diffuseColor.rgb+=vec3(.069,.11,.11)*exp(-2.6*abs(abs(r.x-cx)-2.)-1.9*lamp);
     }
    }else if(p.x<=460.){
     vec2 r=p+6.47*ray;
     vec2 local=abs(p-vec2(444.5,-398.));
     float wall=6.-length(max(local-vec2(9.5,24.),vec2(0.)));
     float lamp=abs(abs(r.x-444.5)-7.)+abs(mod(r.y+400.5,5.)-2.5);
     diffuseColor.rgb*=.77+.091*smoothstep(.07,2.83,wall)+.023*cos(.9*local.x+.17*local.y);
     diffuseColor.rgb+=.29*exp(-1.18*lamp)*(1.-smoothstep(25.,29.,abs(r.y+398.)));
    }
   }else if(h>.025&&h<3.41){
    diffuseColor.rgb*=.72+.28*smoothstep(.0,.67,h);
    if(corridor){
     float bay=abs(mod(p.x-492.+1.38,2.76)-1.38);
     diffuseColor.rgb*=1.01+.18*smoothstep(1.2,3.1,h)*(1.-smoothstep(.45,1.28,bay));
    }
    if((lobby||court)&&diffuseColor.r>diffuseColor.b*1.58){
     float along=p.x+p.y;
     float panel=abs(fract(along*.8)-.5);
     float aa=max(tileAA.x,tileAA.y);
     float seam=clamp((.005+.5*aa-panel)/aa,0.,min(1.,.01/aa));
     float grain=(.027*cos(73.*along+.7*cos(h*2.))+.015*sin(162.*along))*(1.-smoothstep(.018,.073,aa));
     diffuseColor.rgb*=1.-.16*seam+grain;
    }
   }else if(court&&p.y> -398.&&h>=3.41){
    diffuseColor.rgb*=vec3(1.125,1.027,.87);
   }
   // A single analytic bounce in the training mirrors. Only the floor,
   // mats, far wall, doorway and lights are visible in this approximation.
   if(abs(p.x-490.61)<.0003&&abs(p.y+375.)<9.83&&h>.212&&h<2.752){
    vec3 ray=room51-cameraPosition;
    ray.x=-max(.001,abs(ray.x));
    vec3 origin=vec3(p.x,h,p.y+375.);
    float end=(481.37-origin.x)/ray.x;
    float wall=(9.92-origin.z*sign(ray.z))/max(.001,abs(ray.z));
    float level=ray.y<0.?-h/ray.y:(3.48-h)/max(.001,ray.y);
    float t=min(min(wall,end),level);
    vec3 pt=origin+ray*t;
    vec3 tint=vec3(.77,.82,.83);
    if(t==level&&ray.y<0.){
     tint=vec3(.023,.384,.332);
     float mat=abs(pt.x-486.);
     if(abs(pt.z)<.933&&mat<3.06&&abs(mod(mat+.68,1.36)-.68)<.34)
       tint=mat<.68?vec3(.73,.38,.38):(mat<2.04?vec3(.48,.31,.54):vec3(.27,.41,.57));
    }else if(t==level){
     tint=vec3(.58,.61,.64);
     if(abs(abs(pt.x-486.)-2.)<.344&&abs(pt.z)<7.67&&abs(mod(pt.z+1.18,2.36)-1.18)<.57)tint=vec3(1.15);
    }else if(t==end&&abs(pt.z)<1.2&&pt.y<2.54){
     tint=vec3(.51,.53,.54);
    }else if(pt.y<.16)tint=vec3(.14,.18,.21);
    diffuseColor.rgb=mix(tint*.85,vec3(.53,.69,.72),.14);
   }
  `)
 }
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 mat.onBeforeCompile=lighting
 const glass=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.23,depthWrite:false,forceSinglePass:true})
 function face(a,b,c,d,col,f=1,top=f,u=0,v=0,U=1,V=1){
  const j=P.length/3
  P.push(...a,...b,...c,...d);I.push(j,j+1,j+2,j,j+2,j+3)
  uv.push(u,v,U,v,U,V,u,V)
  rgb.setHex(col)
  for(const k of [f,f,top,top])C.push(rgb.r*k,rgb.g*k,rgb.b*k)
 }
 // All heights relative to the lower floor, except in the stair enclosure.
 function box(x,z,w,l,y,h,col,dx=0,dz=0){
  const a=x-w/2,b=x+w/2,c=z-l/2,d=z+l/2
  const A=[a,y,c],D=[a,y,d],E=[b,y,c],F=[b,y,d]
  const H=[a+dx,y+h,c+dz],K=[a+dx,y+h,d+dz],L=[b+dx,y+h,c+dz],J=[b+dx,y+h,d+dz]
  face(A,E,L,H,col,.68,.98);face(E,F,J,L,col,.57,.86)
  face(F,D,K,J,col,.72,1);face(D,A,H,K,col,.59,.81)
  face(H,K,J,L,col,1.03);face(A,E,F,D,col,col===white?1.59:.67)
 }
 function flush(name,m=mat){
  const g=new T.BufferGeometry()
  for(const [key,a,n] of [['position',P,3],['color',C,3],['uv',uv,2]]){
   if(key!=='uv'||m.map)g.setAttribute(key,new T.Float32BufferAttribute(a,n))
   a.length=0
  }
  g.setIndex(I.slice());I.length=0
  const o=new T.Mesh(g,m);o.name=name;group.add(o)
 }
 const glassPanes=[]
 const pane=(...a)=>glassPanes.push(a)
 const canvas=(w,h)=>{
  const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')
 }
 function texture(ctx){
  const map=new T.CanvasTexture(ctx.canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide})
 }
 // Pack short room numbers and single characters tightly. A square
 // atlas halves the sign texture footprint for the first entrance view.
 const text=canvas(1024,1024),labels=new Map(),signs=[]
 let penX=0,penY=0
 function label(x,z,w,y,h,txt,bg='#143982',fg='#fff',s=1,side=false){
  const id=txt+bg+fg+Math.round(10*w/h)
  if(!labels.has(id)){
   const W=32*Math.ceil(Math.min(16,Math.max(2,w/h*2)))
   if(penX+W>1024){penX=0;penY+=64}
   const a=penX,b=penY;penX+=W
   labels.set(id,[a,b,W]);text.fillStyle=bg;text.fillRect(a,b,W,64)
   text.fillStyle=fg;text.textAlign='center';text.textBaseline='middle'
   text.font='bold 48px CampusSans,CampusSong,"PingFang SC",sans-serif'
   text.save();text.translate(a+W/2,b+33)
   text.scale(Math.min((W-12)/text.measureText(txt).width,W*h/(64*w)),1)
   text.fillText(txt,0,0);text.restore()
  }
  const [a,b,W]=labels.get(id)
  const point=(q,Y)=>side?[x,Y,z-s*q*w]:[x+s*q*w,Y,z]
  signs.push([point(-.5,y),point(.5,y),point(.5,y+h),point(-.5,y+h),white,1,1,(a+2)/1024,1-(b+62)/1024,(a+W-2)/1024,1-(b+2)/1024])
 }
 const rail=(x,z,Z,y,Y)=>{
  pane([x,y,z],[x,Y,Z],[x,Y+1,Z],[x,y+1,z],0x96dcec)
  for(const q of [0,.96])for(const t of [-1,1]){
   const v=x+t*.032
   face([v,y+q,z],[v,Y+q,Z],[v,Y+q+.07,Z],[v,y+q+.07,z],steel)
   face([v,y+q+.07,z],[v,Y+q+.07,Z],[x,Y+q+.07,Z],[x,y+q+.07,z],gray)
  }
  const posts=Math.ceil((Z-z)/1.53)
  for(let i=0;i<=posts;i++)box(x,z+(Z-z)*i/posts,.046,.043,y+(Y-y)*i/posts,1,steel)
 }
 // North threshold, sawn opening and two flights.
 box(478.5,-440.75,23.9,4.3,.13,.213,gray)
 box(478.5,-418.66,23.9,.81,.13,.213,gray)
 for(const s of [-1,1]){
  box(478.5+s*6.82,-428.83,10.22,19.57,.134,.21,gray)
  box(478.5+s*1.79,-428.83,.164,19.57,B,9.84,paper)
  box(478.5+s*7,-430.4,.75,21.7,.34,5.78,wood)
  rail(478.5+s*1.716,-438.6,-419.1,.34,.34)
  rail(478.5+s*1.58,-429.8,-428,M,M)
  for(let j=0;j<8;j++)box(478.5+s*4.1,-440.46+j*2.84,4.84,.092,5.94,.106,steel)
  for(let j=0;j<7;j++)box(478.5+s*4,-440+j*3,1,.37,5.895,.117,white)
 }
 for(const [a,b,y,h] of [[-438.6,-429.8,.34,M],[-428,-419.2,M,B]]){
  for(let j=0;j<29;j++){
   const z=a+(b-a)*(j+.5)/29,Y=y+(h-y)*(j+.5)/29
   box(478.5,z,3.38,(b-a)/29,Y-.32,.32,j%2?0xe4ded2:0xd8d4ca)
   box(478.5,z+.106,3.38,.042,Y,.012,0x878783)
  }
  for(const s of [-1,1]){
   rail(478.5+s*1.58,a,b,y,h)
   for(let k=1;k<6;k++)box(478.5+s*1.697,a+(b-a)*k/6,.05,.53,y+(h-y)*k/6+1.68,.088,white)
  }
 }
 box(478.5,-428.9,3.4,1.8,M-.3,.3,paper)
 box(478.5,-419.48,3.49,.082,.338,.984,gray)
 box(478.5,-418.89,23.33,.11,.33,5.76,0xb1c4c4)
 for(let j=-8;j<=8;j++)box(478.5+j*1.41,-419,.075,.14,.34,5.79,steel)
 for(let y of [1.13,3.34,5.81])box(478.5,-419,23.44,.15,y,.085,steel)
 box(478.5,-430.35,13.04,23.24,6.01,.103,paper)
 box(478.5,-438.68,3.5,.12,B,9.83,gray)
 box(478.5,-419,3.6,.3,B+5.03,4.6,paper)
 box(478.5,-419,3.5,.37,B+4.6,.5,blue)
 label(478.5,-418.79,3.36,B+4.62,.45,'出口   ↑')
 box(478.5,-442.1,3.61,.29,3.32,.5,blue)
 label(478.5,-441.94,3.45,3.342,.45,'出口   ↑')
 // Sign on the open central pair.
 box(478.5,-443.1,3.54,.16,3.31,.49,blue)
 label(478.5,-443.195,3.43,3.325,.454,'风雨操场   B1','#143982','#fff',-1)
 flush('北入口 · 楼梯与平台')
 group=inside
 const bar=(x,z,w,d,y,h,c,dx,dz)=>box(x,z,w,d,B+y,h,c,dx,dz)
 const ceiling=(x,z,w,d,y,c)=>bar(x,z,w,d,y,.09,c)
 function wall(x,z,w,d,h,c,open=[],axis=false){
  let a=(axis?z:x)-w/2
  const end=a+w
  const fill=(lo,hi,y,H,color)=>{
   if(hi-lo<.001||H<.001)return
   if(axis)bar(x,(lo+hi)/2,d,hi-lo,y,H,color)
   else bar((lo+hi)/2,z,hi-lo,d,y,H,color)
  }
  for(const [center,width,H] of [...open,[end,0,h]]){
   const b=center-width/2
   fill(a,b,0,h,c);fill(b,b+width,H,h-H,c)
   a=b+width
  }
 }
 function bench(x,z,t=1,axis=false){
  const seatPart=(u,v,w,d,y,h,c)=>axis?bar(x+t*v,z+u,d,w,y,h,c):bar(x+u,z+t*v,w,d,y,h,c)
  for(let s of [-1,1]){
   seatPart(.83*s,0,.073,.076,0,.386,steel)
   seatPart(.83*s,0,.095,.57,0,.065,steel)
   seatPart(1.029*s,.17,.044,.074,.33,.359,steel)
   seatPart(1.029*s,0,.044,.4,.68,.049,steel)
  }
  seatPart(0,0,2.1,.12,.33,.074,steel)
  for(let j=-1;j<=1;j++){
   seatPart(j*.68,0,.62,.5,.41,.074,seat)
   seatPart(j*.68,.218,.62,.077,.48,.49,seat)
   seatPart(j*.68,.218,.633,.088,.97,.023,gray)
  }
 }
 const exitLamp=(x,z,t,axis=false,reverse=false)=>{
  if(axis)bar(x,z,.06,.58,.42,.228,steel)
  else bar(x,z,.58,.06,.42,.228,steel)
  label(x+(axis?t*.034:0),z+(axis?0:t*.034),.544,B+.437,.192,(t<0)!==reverse?'出口 →':'← 出口','#078755','#eaffee',t,axis)
 }
 const gate=(x,z,t)=>{
  bar(x,z,.195,1.07,0,.955,0xa9b4ba)
  bar(x,z,.214,1.09,.956,.071,steel)
  bar(x,z+t*.41,.052,.064,1,.21,steel)
  bar(x,z+t*.41,.168,.109,1.19,.227,night)
  bar(x,z+t*.47,.118,.025,1.24,.115,0x42989f)
  bar(x,z-t*.364,.13,.12,1.025,.013,0x43e699)
 }
 const crossRail=(x,X,z,y,Y)=>{
  pane([x,B+y,z],[X,B+Y,z],[X,B+Y+1,z],[x,B+y+1,z],0x9ad2e4)
  for(const a of [0,.965])bar((x+X)/2,z,Math.abs(X-x),.068,y+a,.072,steel)
  const count=Math.ceil(Math.abs(X-x)/1.44)
  for(let j=0;j<=count;j++)bar(x+(X-x)*j/count,z,.046,.046,y,1,steel)
 }
 bar(478.5,-405.43,25,27.57,-.14,.14,0xe5ded0)
 ceiling(478.5,-405.4,25.2,27.6,8.38,paper)
 for(let s of [-1,1]){
  const x=478.5+s*12.5
  wall(x,-405.4,27.8,.32,8.42,wood,[[-398,s>0?6.75:2.84,3.36]],true)
  bar(x-s*1.85,-405.5,3.84,27.8,4.16,.84,paper)
  const r=x-s*3.76
  if(s<0){
   rail(r,-418.9,-416.78,M,M)
   rail(r,-414.42,-395.34,M,M)
  }else rail(r,-418.9,-395.34,M,M)
  bar(x-s*3.73,-405.4,.12,27.2,4.71,.084,blue)
  for(let z of [-415,-405]){
   const cx=s===1?488:469
   bar(cx,z,1.01,1,0,8.41,wood)
   bar(cx,z,1.044,1.034,0,.095,night)
   exitLamp(cx-s*.54,z,-s,true,true)
  }
  wall(x-s*.19,-405.4,27.5,.064,.1,night,[[-398,s>0?6.75:2.84,.1]],true)
  bar(x-s*3.765,-405.4,.16,27.1,7.94,.127,blue)
  for(let a of [-1,1]){
   const d=-398+a*(s>0?2.72:1.09)
   bar(x-s*.289,d,.36,.19,0,.939,steel)
   bar(x-s*.289,d,.42,.216,.94,.1,night)
   bar(x-s*.289,d,.099,.17,1.04,.23,steel)
   bar(x-s*.46,d,.121,.199,1.16,.23,night)
  }
  for(let j=0;j<13;j++)bar(x-s*1.72,-418+j*2,.24,.24,4.04,.12,white)
 }
 // The far balcony links the two side galleries. Visitors can return by
 // the same stair. Protect the exposed edges on either side of the landing.
 bar(478.5,-393.58,17.46,3.61,4.16,.84,paper)
 bar(478.5,-395.4,17.36,.08,4.71,.084,blue)
 crossRail(469.76,487.24,-395.34,5,5)
 bar(472.935,-415.6,6.33,2.36,4.681,.319,paper)
 for(let j=0;j<30;j++){
  const X=476.1+(j+.5)*.3,Y=5*(1-(j+.5)/30)
  bar(X,-415.6,.3,2.36,Y-.317,.317,paper)
  bar(X+.106,-415.6,.038,2.36,Y,.012,gray)
 }
 for(let t of [-1,1]){
  const z=-415.6+t*1.18
  crossRail(469.84,476.1,z,5,5)
  pane([485.1,B,z],[476.1,M,z],[476.1,M+1,z],[485.1,B+1,z],0x98d8ed)
  for(let [u,v,c] of [[-.37,-.003,paper],[0,.053,steel],[.96,1.021,steel]]){
   face([485.1,B+u,z],[476.1,M+u,z],[476.1,M+v,z],[485.1,B+v,z],c)
  }
  for(let j=0;j<=7;j++)bar(485.1-j*9/7,z,.045,.06,j*5/7,1,steel)
 }
 label(472.96,-414.409,1.55,B+4.699,.27,'夹层 ↑','#143982','#fff',1)
 for(let t of [-1,1])gate(478.5+t*1.241,-417.85,-1)
 for(let j=0;j<3;j++)bench(466.72,-402-j*4,-1,true)
 wall(478.5,-419.36,24.98,.31,8.42,wood,[[478.5,3.38,4.64]])
 wall(478.5,-391.75,25,.35,8.42,wood,[[478.5,5.23,3.38]])
 bar(478.5,-405.5,17.39,27.4,8.09,.15,0xc7c6bf)
 for(let k=0;k<6;k++)for(let j=0;j<9;j++)bar(471.25+k*2.9,-417.6+j*3.02,2.71,2.83,7.99,.109,white)
 bar(481.39,-413.82,1.34,.92,0,8.17,0xd99c45)
 bar(481.17,-413.341,.88,.063,0,8.12,paper)
 bar(481.39,-413.82,1.395,1.082,0,.1,night)
 for(const [j,c] of [...'哈尔滨工业大学'].entries())label(481.17,-413.302,.741,B+5.52-j*.68,.679,c,'#f4f0e8','#143982')
 bar(473.6,-413.22,2.61,.98,0,1.16,gray)
 bar(473.6,-413.22,2.73,1.052,1.16,.073,paper)
 bar(473.6,-413.22,2.63,1,0,.084,steel)
 label(473.6,-412.718,2.26,B+.4,.54,'服务台','#eeece0','#143982')
 for(let j=-1;j<=1;j++)for(let k=0;k<7;k++)bar(478.5+j*5.7,-418.881+.084*k,1.02,.049,7.911,.115,steel)
 label(490.74,-398,4.2,B+3.51,.51,'篮球馆    羽毛球馆','#143982','#fff',-1,true)
 label(466.22,-398,2.78,B+3.49,.51,'冰上运动馆','#143982','#fff',1,true)
 label(478.5,-391.98,3.3,B+3.46,.52,'健身区','#ffca19','#163473',-1)
 bar(524.5,-398,67,7.2,-.13,.13,0xbdbdbe)
 bar(524.5,-398,67,3.9,0,.011,0xe2d7bf)
 ceiling(524.5,-398,67.4,7.3,3.46,0x8c9295)
 bar(558,-398,.36,7.2,0,3.51,paper)
 for(let t of [-1,1]){
  bar(557.77,-398+t*.59,.082,1.165,0,2.542,gray)
  bar(557.7,-398+t*.121,.116,.04,.934,.561,steel)
 }
 label(557.8,-398,.74,B+2.621,.247,'出口','#078755','#eaffee',-1,true)
 bar(494,-398,.36,6.94,2.72,.63,steel)
 label(493.81,-398,2.1,B+2.76,.45,'篮球馆   羽毛球馆','#143982','#fff',-1,true)
 for(let t of [-1,1])bar(493.793,-398+t*1.17,.038,.24,2.77,.43,0xf35217)
 for(let j=0;j<229;j++)bar(491+j*.293,-398,.106,6.99,3.24,.23,paper)
 for(const s of [-1,1])for(let j=0;j<24;j++)bar(492+j*2.76,-398+s*1.73,1.27,.28,3.184,.08,white)
 flush('地下大厅与球馆走廊')
 // Standard hall, long axis north/south. Painted steel lattice and timber wainscot.
 function truss(x,z,w,y){
  bar(x,z,w,.132,y,.18,paper)
  bar(x,z,w,.15,y+.92,.14,gray)
  for(let j=0;j<16;j++)bar(x-w/2+w*(j+(j%2))/16,z,.155,.094,y+.14,.81,paper,(j%2?-1:1)*w/16)
 }
 function hoop(x,z,t){
  const ring=z-t*.346
  bar(x,z+t*3.28,1.42,1.72,0,.72,blue)
  bar(x,z+t*3.1,.62,.54,.66,3,blue,0,-t*.65)
  bar(x,z+t*1.26,.28,2.5,3.44,.23,blue)
  bar(x,z+t*2.61,.17,.14,1.93,1.61,steel,0,-t*2.42)
  pane([x-.9,B+2.92,z],[x+.9,B+2.92,z],[x+.9,B+4,z],[x-.9,B+4,z],0x9ee3e4)
  for(const [w,y,h] of [[1.8,2.92,1.08],[.6,3.055,.46]]){
   for(let s of [-1,1])bar(x+s*w/2,z,.05,.065,y,h,white)
   for(let a of [y,y+h])bar(x,z,w,.065,a,.05,white)
  }
  for(let j=0;j<16;j++){
   const point=(q,r,y)=>[x+r*Math.cos(q*Math.PI/8),B+y,ring+r*Math.sin(q*Math.PI/8)]
   face(point(j,.24,3.02),point(j+1,.24,3.02),point(j+1,.24,3.065),point(j,.24,3.065),0xef561e)
   face(point(j,.226,3),point(j+.11,.226,3),point(j+1.11,.14,2.66),point(j+1,.14,2.66),white)
  }
 }
 const nets=[]
 for(let i=0;i<3;i++)for(let j=0;j<2;j++){
  const x=doors[i],z=rows[j],s=j?1:-1,d=-398+s*3.5,n=j?3-i:6-i
  wall(x,d,22,.28,8.9,paper,[[x+6.8,2.34,2.54]])
  wall(x+6,d-s*.163,7.66,.095,3.23,amber,[[x+6.8,2.34,2.55]])
  wall(x,d-s*.219,22,.036,.09,night,[[x+6.8,2.34,.09]])
  label(x+6.8,d-s*.235,1.78,B+2.671,.426,j?'篮球':'羽毛球','#ffce18','#123578',-s)
  if(!j)label(x+7.59,d-s*.235,.63,B+2.552,.164,['9–12','5–8','1–4'][i],'#ffce18','#123578',-s)
  label(x+4.45,d-s*.235,1.12,B+1.208,1.396,String(n),'#ffce18','#fff',-s)
  exitLamp(x-8.7,d-s*.202,-s)
  exitLamp(x+2.88,d-s*.251,-s)
  bar(x+.923,d-s*.292,1.542,.299,0,1.873,gray)
  for(let a=0;a<=4;a++)bar(x+.191+.366*a,d-s*.488,.04,.158,0,1.888,paper)
  for(let a=0;a<=5;a++)bar(x+.923,d-s*.488,1.5,.158,.37*a,.036,paper)
  for(let t of [-1,1]){
   const u=x+6.8+t*1.17
   bar(u+t*.027,d,.094,.514,0,2.54,gray)
   bar(u,d+s*.73,.078,1.098,0,.883,paper)
   bar(u,d+s*.73,.078,1.098,1.919,.62,paper)
   for(let q of [-1,1])bar(u,d+s*.73+q*.34,.078,.418,.883,1.036,paper)
   bar(u-t*.049,d+s*1.12,.054,.081,.862,.536,steel)
  }
  bar(x+3.76,d-s*.6,.132,.71,2.33,.69,blue)
  bar(x+3.76,d-s*.26,.063,.28,2.634,.075,blue)
  label(x+3.683,d-s*.6,.66,B+2.36,.63,String(n),'#143982','#fff',-1,true)
  label(x+3.837,d-s*.6,.66,B+2.36,.63,String(n),'#143982','#fff',1,true)
  bench(x-5,d-s*.51,s)
  ceiling(x,z,21.96,37.2,8.91,j?0x82766d:0x464c4d)
  bar(x,z+s*18.5,21.96,.28,0,8.94,paper)
  bar(x,z+s*18.31,21.7,.128,0,3.39,wood)
  bar(x,z+s*18.23,4.56,.11,4.11,2.61,night)
  for(let t of [-1,1]){
   bar(x+t*3.37,z+s*18.16,1.24,.114,0,2.43,0xddd7c8)
   bar(x+t*3.02,z+s*18.082,.063,.075,.95,.213,steel)
   bar(x+t*3.37,z+s*18.17,.52,.091,2.54,.19,0x288f75)
  }
  wall(x,d+s*.199,21.47,.12,3.39,wood,[[x+6.8,2.34,2.54]])
  bar(x,d+s*.28,4.56,.11,4.11,2.61,night)
  for(let q of [-1,1]){
   bar(x+q*9.8,z,.23,36.2,8.37,.27,steel)
   bar(x+q*4.2,z,.099,36.4,7.556,.12,paper)
   bar(x+q*3.98,z,.074,36.4,7.556,.097,gray)
   bar(x+q*6.84,z,1.178,36.4,8.697,.208,night)
   bar(x+q*1.2,z,.122,36.36,8.652,.173,gray)
  }
  for(const t of [-1,1]){
   bar(x+10.85*t,z,.26,36.94,0,8.94,paper)
   bar(x+10.66*t,z,.17,36.97,0,3.45,j?0xdda159:wood)
   bar(x+10.54*t,z,.101,36.66,3.45,.053,steel)
   bar(x+10.56*t,z,.062,36.68,0,.123,0xd69f6f)
   bar(x+10.44*t,z,.34,36.9,6.49,.32,gray)
   bar(x+9.63*t,z,.14,36.8,6.91,.115,steel)
   for(let k=0;k<11;k++){
    bar(x+9.62*t,z-16.2+3.24*k,.51,.44,6.71,.22,white)
    const Z=z-16.2+3.24*k
    if(k%2===0){
     bar(x+10.51*t,Z,.15,.54,.28,.46,gray)
     for(let q=0;q<5;q++)bar(x+10.424*t,Z,.028,.444,.325+.078*q,.036,steel)
     bar(x+9.89*t,Z+.69,.39,.56,6.085,.438,night,-t*.162)
    }else exitLamp(x+10.525*t,Z,-t,true,!!j)
   }
   for(let k of [-1,1])bench(x+10*t,z+6*k,t,true)
   if(j){
    hoop(x,z+t*12.8,t)
    for(let q of [-1,1]){
     const X=x+10.45*t,Z=z+q*7.51
     for(let r of [-1,1]){
      bar(X,Z+r*.52,.13,.11,3.25,1.01,0x24784c)
      bar(X,Z+r*.52,.09,.086,3.19,.89,0x24784c,-t*1.34)
      bar(X-.66*t,Z+r*.52,1.33,.093,3.18,.115,0x24784c)
      bar(X-1.34*t,Z+r*.9,.06,.07,2.93,1.07,paper)
     }
     for(let y of [2.93,4.0])bar(X-1.34*t,Z,.061,1.85,y,.07,paper)
     pane([X-1.34*t,B+2.93,Z-.9],[X-1.34*t,B+2.93,Z+.9],[X-1.34*t,B+4,Z+.9],[X-1.34*t,B+4,Z-.9],0xc8eeed)
     const rim=(i,y)=>[X-1.67*t+.231*Math.cos(i*Math.PI/6),B+y,Z+.231*Math.sin(i*Math.PI/6)]
     for(let k=0;k<12;k++)face(rim(k,3.024),rim(k+1,3.024),rim(k+1,3.069),rim(k,3.069),0xe25923)
    }
   }
   else for(let u of [-1,1]){
    const X=x+t*4.18,Z=z+u*8.8
    for(let side of [-1,1]){
     bar(X+side*3.12,Z,.083,.082,0,1.564,0x386bbb)
     bar(X+side*3.19,Z,.36,.51,0,.139,0x4561a7)
    }
    // The tape dips about three centimetres in the middle.
    for(let q of [-1,1]){
     const edge=(y,offset=0)=>[[X,B+y-.026,Z+offset],[X+3.12*q,B+y,Z+offset]]
     const sheet=(a,b,o=0)=>[...edge(a,o),...edge(b,o).reverse()]
     face(...sheet(1.486,1.55),white)
     face(...sheet(.771,.79),night)
     nets.push([...sheet(.79,1.486),0x283337])
    }
   }
  }
  for(let k=0;k<11;k++)truss(x,z-16.5+3.3*k,21.68,7.62)
 }
 flush('六间球馆 · 桁架、球架、照明与座席')
 const cord=canvas(128,128)
 cord.fillStyle='#a1b2b7';cord.fillRect(0,0,128,8);cord.fillRect(0,0,8,128)
 const netmat=texture(cord)
 netmat.map.wrapS=netmat.map.wrapT=T.RepeatWrapping
 netmat.transparent=true;netmat.depthWrite=false;netmat.forceSinglePass=true
 for(const a of nets)face(...a,1,1,0,0,159,36)
 flush('羽网',netmat)
 // Court lines and timber on a single surface. Avoid a layer of thin decals.
 function floor(x,z,w,d){face([x-w/2,B,z+d/2],[x+w/2,B,z+d/2],[x+w/2,B,z-d/2],[x-w/2,B,z-d/2],white)}
 function paintCourt(j){
  const ctx=canvas(768,1344)
  ctx.setTransform(768/22,0,0,1344/37,384,672)
  let seed=57
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  ctx.fillStyle='#d3a36d';ctx.fillRect(-11,-18.5,22,37)
  for(let k=-60;k<60;k++)for(let z=-20+rand();z<19;z+=1.8){
   ctx.fillStyle='hsl('+(32+rand()*4)+' 68% '+(68+rand()*9)+'%)'
   ctx.fillRect(k*.192,z,.188,1.79)
   ctx.fillStyle='rgba(124,82,38,.13)'
   ctx.fillRect(k*.192+.019+rand()*.143,z+.153,.023,.85+rand()*.71)
  }
  const line=(x,y,u,v)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()}
  const circle=(x,y,r,a=0,b=2*Math.PI)=>{ctx.beginPath();ctx.arc(x,y,r,a,b);ctx.stroke()}
  ctx.lineWidth=.049;ctx.strokeStyle='white'
  for(let t of [-1,1])for(let s of [-1,1]){
   const a=t*4.18,b=s*8.8
   if(!j){ctx.fillStyle='#42c9b0';ctx.fillRect(a-3.69,b-7.75,7.38,15.5)}
   ctx.strokeStyle=j?'#5577b3':'#fff';ctx.strokeRect(a-3.05,b-6.7,6.1,13.4)
   ctx.strokeRect(a-2.59,b-6.7,5.18,13.4)
   for(let q of [-1,1]){
    for(let h of [1.98,5.94])line(a-3.05,b+q*h,a+3.05,b+q*h)
    line(a,b+q*1.98,a,b+q*6.7)
   }
  }
  if(j){
   ctx.strokeStyle='#cc4e3a';ctx.strokeRect(-4.5,-9,9,18)
   for(let z of [-3,0,3])line(-4.5,z,4.5,z)
   ctx.strokeStyle='#fff';ctx.lineWidth=.073
   ctx.strokeRect(-7.5,-14,15,28);circle(0,0,1.8);line(-7.5,0,7.5,0)
   for(let s of [-1,1]){
    ctx.strokeRect(-2.45,8.2*s,4.9,5.8*s)
    circle(0,8.2*s,1.8)
    circle(0,12.425*s,1.25,s>0?Math.PI:0,s>0?2*Math.PI:Math.PI)
    const turn=Math.acos(6.6/6.75)
    circle(0,12.425*s,6.75,(s>0?Math.PI:0)+turn,(s>0?2*Math.PI:Math.PI)-turn)
    for(let t of [-1,1]){
     line(6.6*t,10.425*s,6.6*t,14*s)
     for(let h of [8.7,9.61,10.51,11.09])line(2.45*t,h*s,2.59*t,h*s)
    }
   }
  }
  for(let s of [-1,1]){
   let shade=ctx.createLinearGradient(11*s,0,8.4*s,0);shade.addColorStop(0,'#472a1688');shade.addColorStop(1,'#44200000')
   ctx.fillStyle=shade;ctx.fillRect(-11,-18.5,22,37)
  }
  for(let x of doors)floor(x,rows[j],22,37)
  const varnish=texture(ctx);varnish.onBeforeCompile=lighting
  flush(j?'篮球、排球与羽毛球复合划线':'十二片羽毛球场',varnish)
 }
 paintCourt(0);paintCourt(1)
 // 60 × 31 m ice sheet per 2025 school report. The straight boards and
 // corner sections share endpoints, including the kick plate and glazing.
 bar(463,-398,6,3,-.1,.1,gray)
 bar(463.17,-399.49,6.3,.16,0,3.47,paper)
 wall(463.17,-396.51,6.3,.16,3.47,paper,[[463,2.22,2.54]])
 label(463,-396.61,1.69,B+2.641,.44,'更衣室','#143982','#fff',-1)
 ceiling(463.17,-398,6.3,3,3.39,gray)
 for(let x of [461,464.5])bar(x,-398,.941,.392,3.27,.13,white)
 ceiling(444.5,-398,34,62.5,8.85,0x4c525b)
 for(const s of [-1,1]){
  const x=444.5+s*15.5,z=-398+s*30
  const gate=s>0?[[-398,2.86,3.46]]:[]
  wall(x+s*.322,-398,61.1,.18,8.89,0x687986,gate,true)
  bar(x+s*.21,-398,.12,60.7,3.66,5.17,0xe5e4df)
  bar(444.5,z+s*.375,31.9,.24,0,8.86,gray)
  bar(444.5,z+s*.218,31.7,.121,0,3.66,0x5e747d)
  bar(444.5,z+.031*s,5,.131,4.26,2.69,night)
  for(let t of [-1,1]){
   bar(444.5+t*3.07,z,.42,.38,5,.64,night)
   bar(444.5+t*8.98,-398,1.06,60.56,8.57,.211,night)
   bar(444.5+t*3.44,-398,.186,60.56,8.53,.275,steel)
  }
  for(let k=-5;k<=5;k++){
   const Z=-398+k*5
   if(k!==0)bar(x+s*.051,Z,.305,.458,3.51,3.606,paper)
   bar(x+s*.051,Z,.305,.45,6.2,1.43,paper,0,-1.27)
   bar(x+s*.051,Z,.305,.45,6.2,1.43,paper,0,1.27)
  }
 }
 function board(x,z,X,Z,c=paper,post=true){
  const edge=(a,b)=>[[x,B+a,z],[X,B+a,Z],[X,B+b,Z],[x,B+b,z]]
  face(...edge(0,.161),0xeeb748)
  face(...edge(.161,1.16),c,.63,.95)
  face(...edge(1.16,1.198),steel)
  pane(...edge(1.198,3.56),0x86bdc9)
  face(...edge(3.56,3.624),steel)
  if(post)bar(x,z,.061,.061,1.16,2.449,paper)
 }
 for(let t of [-1,1]){
  const x=444.5+t*15.5,z=-398+t*30
  for(let k=0;k<10;k++)board(435+k*1.9,z,436.9+k*1.9,z)
  for(let q of [-1,1]){
   const start=t>0?1.43:0
   for(let k=0;k<12;k++){
    const a=-398+q*(start+k*(24-start)/12),b=-398+q*(start+(k+1)*(24-start)/12)
    board(x,a,x,b,paper,k!==0||q>0||t>0)
   }
   for(let k=0;k<10;k++){
    const arc=j=>[444.5+t*(9.5+6*Math.cos(j*Math.PI/20)),-398+q*(24+6*Math.sin(j*Math.PI/20))]
    board(...arc(k),...arc(k+1),paper,k%2===0)
   }
  }
  bar(454,z,.064,.064,1.16,2.45,paper)
  for(let d of [-8.5,0,8.5])if(t<0||d)bar(x-t*.028,-398+d,.052,.285,.16,1,d?blue:0xc8383f)
 }
 for(let j=0;j<11;j++){
  truss(444.5,-423+j*5,31.4,7.45)
  for(let s of [-1,1]){
   bar(444.5+s*7,-423+j*5,.06,.083,6.54,1,night)
   bar(444.5+s*7,-423+j*5,.63,.44,6.47,.121,white)
   bar(444.5+s*7,-423+j*5,.74,.53,6.579,.147,night)
  }
 }
 flush('冰上运动馆 · 场边护板')
 const ice=canvas(744,1440)
 ice.setTransform(24,0,0,24,372,720)
 ice.fillStyle='#edeff0';ice.fillRect(-16,-32,32,64)
 const red='#be4142',navy='#3b518c'
 for(let j=0;j<1700;j++){
  const x=16*Math.sin(j*2.4),z=32*Math.cos(j*.1327)
  ice.strokeStyle='#8f969f28';ice.lineWidth=.025;ice.beginPath()
  ice.arc(x,z,6,j,j+.76);ice.stroke()
 }
 ice.fillStyle=red;ice.fillRect(-16,-.12,32,.24)
 ice.strokeStyle=navy;ice.lineWidth=.063
 ice.beginPath();ice.arc(0,0,4.5,0,7);ice.stroke()
 ice.fillStyle=navy;ice.textAlign='center';ice.font='bold .81px CampusSans,CampusSong,sans-serif';ice.fillText('H I T   1920',0,2.08)
 ice.lineWidth=.075
 ice.strokeRect(-3.28,-.41,6.56,1.36)
 ice.strokeRect(-.81,-1.62,1.62,1.22)
 ice.strokeRect(-.48,-2.09,.96,.49)
 for(let j=-10;j<=10;j++)ice.fillRect(j*.29-.046,-.33,.092,1.18)
 for(let s of [-1,1]){
  ice.beginPath();ice.arc(0,0,3.65,s>0?.77:3.91,s>0?2.37:5.51);ice.stroke()
 }
 for(let s of [-1,1]){
  ice.fillStyle=navy;ice.fillRect(-16,s*8.5-.15,32,.3)
  ice.strokeStyle=red;ice.lineWidth=.052
  for(let t of [-1,1]){
   const X=7.05*t,Z=20.47*s
   ice.beginPath();ice.arc(X,Z,4.5,0,Math.PI*2);ice.stroke()
   ice.fillStyle=red
   ice.fillRect(X-2.27,10.9*s,4.54,.09)
   for(let d of [-1,1]){
    ice.fillRect(X+d*.34-.039,Z-.99,.078,1.98)
    ice.fillRect(X-.76,Z+d*.297,1.52,.065)
    ice.fillRect(X+4.45*t,(20.47+d*.54)*s,.63*t,.059)
   }
   for(let center of [Z,s*7]){
    ice.beginPath();ice.arc(X,center,.298,0,Math.PI*2);ice.fill()
   }
  }
  for(let t of [-1,1])for(let [r,color] of [[1.82,navy],[1.22,'white'],[.61,red],[.18,'white']]){
   ice.fillStyle=color;ice.beginPath();ice.arc(7.15*t,17.37*s,r,0,7);ice.fill()
  }
 }
 floor(444.5,-398,31,60)
 const frost=texture(ice);frost.onBeforeCompile=lighting
 flush('冰上运动馆 · 冰面',frost)
 // Profiles for barbell plates, punching bags and round machine pivots.
 function drum(x,z,y,r,h,c,horizontal=false){
  const pt=(i,H,R=r)=>horizontal?[x+H,B+y+R*Math.cos(i),z+R*Math.sin(i)]:[x+R*Math.cos(i),B+y+H,z+R*Math.sin(i)]
  for(let j=0;j<12;j++){
   const a=j*Math.PI/6,b=a+Math.PI/6
   face(pt(a,0),pt(b,0),pt(b,h),pt(a,h),c,.63+.23*Math.cos(a),.74+.24*Math.cos(a))
   if(j<6)for(let d of [0,h])face(pt(a,d),pt(b,d),pt(-b,d),pt(-a,d),c,d?.94:.79)
  }
 }
 // Ceiling access grid and recessed cassette lights in the training wing.
 function suspended(x,z,w,l,y){
  ceiling(x,z,w,l,y+.043,0xd9dce0)
  for(let t=-w*.5+.61;t<w*.5;t+=.61)bar(x+t,z,.013,l,y,.048,gray)
  for(let t=-l*.5+.61;t<l*.5;t+=.61)bar(x,z+t,w,.013,y,.048,gray)
 }
 // Glazed storage and shower wing beside the ice hall.
 bar(463,-387.3025,5.42,18.395,-.146,.146,0xdad4c5)
 suspended(463,-387.28,5.42,18.35,3.44)
 for(let t of [-1,1])bar(463+t*2.68,-387.28,.133,18.35,0,3.52,paper)
 bar(463,-378.14,5.49,.136,0,3.52,paper)
 for(let j=0;j<6;j++)bar(463,-394.46+j*2.86,.619,1.174,3.392,.063,white)
 bar(465.28,-391.29,.555,8.59,0,2.18,gray)
 for(let k=0;k<16;k++){
  const z=-395.275+k*.53
  for(let j=0;j<5;j++){
   const y=.09+j*.412
   bar(464.963,z,.084,.503,y,.384,0x69aee1)
   bar(464.91,z-.175,.034,.08,y+.235,.052,steel)
  }
 }
 for(let j=0;j<3;j++)bench(460.98,-394+2.76*j,-1,true)
 label(464.969,-391.3,2.81,B+2.19,.36,'储物柜','#e6ebed','#234d86',-1,true)
 for(let j=0;j<4;j++){
  const z=-385.63+j*1.75
  bar(461.31,z,1.89,.059,0,2.25,paper)
  bar(462.22,z+.32,.061,.583,.12,2.087,paper)
  bar(460.83,z+.837,.055,.064,.78,1.309,steel)
  bar(460.63,z+.837,.44,.071,2.031,.057,steel)
  bar(460.908,z+.837,.244,.26,2,.054,steel)
  bar(460.879,z+.837,.125,.298,.915,.085,steel)
  bar(460.793,z+.837,.18,1.632,.007,.025,steel)
 }
 bar(461.31,-378.63,1.89,.059,0,2.25,paper)
 bar(465.135,-383.5,.773,4.016,.19,.739,night)
 bar(465.495,-383.5,.028,4.016,1.02,1.309,0xabc0cd)
 for(let z of [-384.7,-383.5,-382.3]){
  drum(465.128,z,.919,.266,.045,white)
  bar(465.407,z,.044,.07,.924,.256,steel)
  bar(465.323,z,.193,.074,1.149,.051,steel)
 }
 label(462.97,-396.406,1.6,B+2.615,.41,'冰上运动馆','#143982','#fff')
 flush('冰场休息区 · 更衣与淋浴')
 // Gym and mat room. Keep the circulation strip between the machine banks.
 bar(478.5,-373.2975,5.4,36.695,-.11,.11,gray)
 suspended(478.5,-373.4,5.7,36.9,3.44)
 bar(478.5,-355,5.77,.14,0,3.51,paper)
 for(let j=0;j<14;j++)bar(478.5,-390.5+j*2.595,1.84,.36,3.386,.081,white)
 for(let s of [-1,1]){
  const holes=training.filter(([x])=>s*(x-478)>0).map(([,z])=>[z,2.4,2.54])
  wall(478.5+s*2.76,-373.46,36.88,.2,3.47,paper,holes,true)
  wall(478.5+s*2.636,-373.46,36.88,.048,.11,night,holes,true)
 }
 for(const [x,z,l,n] of training){
  const t=x<478?-1:1,w=478.5+t*2.596
  bar(x,z,9.6,l,-.12,.12,0x29afa5)
  suspended(x,z,9.6,l,3.48)
  bar(x+t*4.72,z,.16,l,0,3.5,paper)
  wall(w,z,6.38,.096,3.38,amber,[[z,2.4,2.54]],true)
  for(let s of [-1,1]){
   bar(w,z+s*1.215,.274,.055,0,2.56,gray)
   bar(x,z+s*l*.5,9.6,.16,0,3.49,paper)
   bar(x,z+s*(l*.5-.106),9.6,.079,.025,.119,steel)
   for(let j=-3;j<=3;j++)bar(x+s*2,z+j*2.36,.69,1.15,3.418,.087,white)
   for(let j=-1;j<=1;j++){
    const Z=z+j*5.52
    bar(x+s*3.561,Z,.923,.923,3.345,.158,paper)
    for(let q of [-1,1])bar(x+s*3.561+q*.312,Z,.082,.644,3.323,.028,steel)
   }
  }
  label(w-t*.059,z,3.21,B+2.67,.45,names[n],'#ffce18','#143982',-t,true)
  if(n===2){
   for(let k=-2;k<3;k++)bar(x+k*1.36,z,.68,1.87,0,.032,[0xe1aba7,0xbb9fc2,0x8bafcd][Math.abs(k)])
   for(let s of [-1,1]){
    drum(x+s*2,z+5,0,.353,.254,night)
    drum(x+s*2,z+5,.243,.123,.357,night)
    drum(x+s*2,z+5,.559,.219,1.231,0xd33737)
    drum(x+s*2,z+5,.533,.23,.111,night)
   }
   // Silver panels use the same one-pass material as the rest of the room.
   const X=x+4.61
   bar(X,z,.084,l-.31,.1,.127,steel)
   bar(X,z,.084,l-.31,2.77,.076,gray)
   for(let j=-5;j<=5;j++)bar(X,z+j*1.93,.079,.026,.18,2.59,steel)
   for(let j=-5;j<=5;j++){
    const Z=z+j*1.93
    face([X,B+.214,Z-.951],[X,B+.214,Z+.951],[X,B+2.751,Z+.951],[X,B+2.751,Z-.951],0xd2e3e8,.57,1.03)
   }
  }else for(const k of machineRows)for(let s of [-1,1]){
   const X=x+s*2,Z=z+k
   if(n||k>0){
    for(let u of [-1,1]){
     bar(X+u*.438,Z,.109,2.12,0,.122,night)
     bar(X+u*.438,Z-.81,.113,.148,.088,1.997,steel)
    }
    bar(X,Z,.879,.113,0,.133,steel)
    bar(X,Z,.114,.137,.093,.374,gray)
    bar(X,Z,.406,1.13,.417,.145,night)
    if(n&&k<0){
     bar(X,Z-.736,1.72,.065,1.517,.062,gray)
     for(let u of [-1,1]){
      drum(X+u*.648-.077,Z-.736,1.546,.228,.153,night,true)
      drum(X+u*.648-.112,Z-.736,1.546,.081,.224,steel,true)
      bar(X+u*.44,Z-.78,.077,.241,1.463,.061,gray)
     }
    }else{
     bar(X,Z-.79,.927,.402,.097,1.899,0x343e42)
     bar(X,Z-.986,.696,.052,.19,1.655,0x9aacae)
     bar(X,Z-.554,.367,.064,.277,1.446,steel)
     for(let j=0;j<9;j++)bar(X,Z-.505,.31,.038,.332+j*.09,.069,night)
     bar(X,Z-.355,.426,.168,.551,.813,night)
     bar(X,Z-.313,1.13,1.39,1.969,.141,steel)
     for(let u of [-1,1]){
      bar(X+u*.534,Z+.38,.106,.105,1.085,.952,steel,0,-.324)
      bar(X+u*.534,Z+.427,.082,.45,1.076,.087,night)
      drum(X+u*.534-.081,Z+.083,1.999,.128,.162,night,true)
     }
    }
   }else{
    bar(X,Z,1.094,2.18,.031,.144,night)
    bar(X,Z,.785,1.904,.177,.044,0x394047)
    for(const q of [-1,1]){
     bar(X+.487*q,Z,.131,2.19,.164,.067,steel)
     bar(X+.487*q,Z-.839,.097,.108,.199,1.12,gray,0,.219)
     bar(X+q*.48,Z-.19,.083,.89,1.16,.096,steel)
     bar(X+q*.48,Z+.16,.092,.29,1.155,.112,night)
    }
    bar(X,Z-.66,1.014,.38,1.2,.3,night)
    bar(X,Z-.46,.652,.027,1.26,.18,0x396b81)
    bar(X,Z-.439,.123,.021,1.214,.025,0xb53e24)
   }
  }
 }
 flush('健身区 · 训练器械与瑜伽垫')
 current.rooms=inside.children.slice(1)
 for(let a of glassPanes)face(...a)
 flush('楼梯玻璃与球板',glass)
 const lettering=texture(text)
 for(const a of signs.slice(3))face(...a)
 flush('地下导向标识',lettering)
 group=entry
 for(const a of signs.slice(0,3))face(...a)
 flush('北入口导向标识',lettering)
}
