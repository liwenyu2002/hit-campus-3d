// Science Park reach, downstream of the bridge at the space museum.
// The treatment report names the plants, not individual beds. These short
// shore segments follow the park's terrain30 water mask in district 0 metres.
// Each runs with water on its right in plan. Depth is measured INTO the cove.
// https://www.hlj.gov.cn/hljapp/c116062/202607/c00_31956147.shtml
const shore=[
 // x, z, X, Z, depth of lotus bed (0 for reed fringe only), relative height
 [1263,-993.6,1271,-992,0,.84],
 [1297,-973.2,1290,-974.8,0,.62],
 [1331,-980,1338,-979,0,.91],
 [1369,-965.6,1361,-962.9,0,.76],
 [1370,-980.7,1378,-984,0,1.03],
 [1395,-978.4,1388,-973.9,0,.64],
 [1404,-1005.3,1411,-1012,0,.8],
 [1435,-1015,1426,-1006,0,.68],
 // Inside the two lobes of the broad pool. Leave the crossing and outfall open.
 [1423.4,-1033.4,1418,-1038.4,3.8,.73],
 [1414.6,-1043,1413.4,-1048,4.8,.94],
 [1414.6,-1052.6,1417.5,-1058,3.9,1.06],
 [1422.8,-1061.6,1431.5,-1065.5,5.3,.81],
 [1443.2,-1073,1444.8,-1079,3.4,.89],
 [1448,-1083.6,1455.5,-1087.5,4.6,1.03],
 [1462,-1087.6,1467.8,-1089,0,.69],
 [1493.8,-1082.5,1494.5,-1076,0,.76],
 [1489.5,-1068.5,1485.2,-1063,0,.88],
 [1473.2,-1042,1469,-1036.8,3.5,.72],
 [1462,-1032.5,1456,-1030.6,3.9,.88]
]

const tau=2*Math.PI
// All four botanical models are drawn in centimetres. Each object is
// instanced with its own rotation, height, width and colour variation.
function plant(T,kind){
 const position=[],color=[],index=[],tone=new T.Color()
 const pt=(x,y,z,c,k=1)=>{
  tone.setHex(c).multiplyScalar(k)
  position.push(x,y,z)
  color.push(tone.r,tone.g,tone.b)
  return position.length/3-1
 }
 const polar=(a,r,y,c,k)=>pt(Math.cos(a)*r,y,Math.sin(a)*r,c,k)
 function stem(x,z,X,Z,height,r){
  const n=position.length/3
  for(let j=0;j<3;j++){
   const a=j*tau/3,u=r*Math.cos(a),v=r*Math.sin(a)
   pt(x+u,-7,z+v,0x32491e)
   pt(X+.74*u,height,Z+.74*v,0x98ad52)
   const p=n+2*j,q=n+2*((j+1)%3)
   index.push(p,p+1,q,q,p+1,q+1)
  }
 }
 if(kind==='leaf'){
  // A peltate leaf with radial folds, a dimple at the petiole, and an
  // asymmetric curled rim. Raised and floating leaves use the same topology.
  stem(-3,1,0,0,22.1,.71)
  const centre=pt(0,22,0,0xb9c979),n=18
  for(let j=0;j<n;j++){
   const a=tau*j/n,light=(j&1)?.87:1.11
   const fold=Math.sin(a*3+.21)*1.85+Math.cos(a*5)*1.2
   const tilt=Math.cos(a+.61)*4.6
   polar(a,13,24+.36*(fold+tilt),0x508454,light)
   polar(a,26+Math.sin(a*5)+1.42*Math.cos(a*2),27+tilt+fold+.92*(j%2),0x6e9956,light)
   const p=centre+1+j*2,q=centre+1+(j+1)%n*2
   index.push(centre,q,p,p,q,q+1,p,q+1,p+1)
  }
 }else if(kind==='reed'){
  // Slender jointed culms, splayed lanceolate leaves and a loose panicle.
  for(let j=0;j<3;j++){
   const a=j*2.4,h=[114,88,68][j],u=Math.cos(a),v=Math.sin(a)
   const x=7*u,z=7*v,X=16*u+3,Z=15*v
   stem(x,z,X,Z,h,.89)
   for(let k=0;k<5;k++){
    const t=.13+k*.158,b=a+2.78*k,l=41-3*k
    const cx=x+(X-x)*t,cz=z+(Z-z)*t
    const p=(r,w,y,c)=>pt(cx+Math.cos(b)*r-Math.sin(b)*w,t*h+y,cz+Math.sin(b)*r+Math.cos(b)*w,c)
    const base=p(-1,0,0,0x465f22)
    const left=p(.48*l,-2.1,15,0x77943a),right=p(.43*l,2.1,17,0xa0b43f)
    const knee=p(.76*l,.45,18,0x8da63d),tip=p(l,-1.8,5+2*k,0xacc452)
    index.push(base,right,left,left,right,knee,left,knee,tip)
   }
   if(!j){
    for(let k=0;k<5;k++){
     const angle=k*2.4,dx=Math.cos(angle),dz=Math.sin(angle)
     const low=pt(X,h-6,Z,0x937446)
     const left=pt(X+4*dx+1.6*dz,h+6,Z+4*dz-1.6*dx,0xb49160)
     const right=pt(X+3*dx-1.4*dz,h+5,Z+3*dz+1.4*dx,0xd3bd80)
     const tip=pt(X+4*dx+6,h+23-k*2,Z+4*dz,0xe2d099)
     index.push(low,left,right,left,tip,right)
    }
   }
  }
 }else{
  const open=kind==='flower'
  stem(-4,0,0,0,60.5,.79)
  // Two whorls of concave petals around the yellow receptacle.
  for(let ring=0;ring<(open?2:1);ring++){
   const n=ring?6:8
   for(let k=0;k<n;k++){
    const a=k*tau/n+ring*.36,r=open?(ring?7.1:11.7):3.9,h=(open?(ring?11:7):12)+.68*Math.sin(3.2*k)
    const p=(s,w,y,c)=>pt(r*s*Math.cos(a)-w*Math.sin(a),60+y*h,r*s*Math.sin(a)+w*Math.cos(a),c)
    const base=p(.06,0,0,open?0xf4d796:0x81963b),w=r*.42
    const l=p(.56,-w,.44,0xf4a1b3),m=p(.63,0,.23,0xffe8e0),b=p(.56,w,.44,0xfca5bd)
    const tip=open?.87:.53
    const a1=p(tip,-w*.68,.81,0xff8cb7),a2=p(tip,w*.68,.81,0xff8cb7)
    const top=p(open?1:.17,0,1,0xe84881)
    index.push(base,l,m,base,m,b,l,a1,m,m,a2,b,a1,top,m,m,top,a2)
   }
  }
  if(open){
   const cap=pt(0,66,0,0xffdb63)
   for(let k=0;k<8;k++){
    const a=tau*k/8
    const p=polar(a,2.8,65,0xffbe24),q=polar(a,1.7,60,0xe79819)
    const m=cap+1+2*((k+1)%8)
    index.push(cap,m,p,p,m,q,m,m+1,q)
   }
  }
 }
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(position,3))
 shape.setAttribute('color',new T.Float32BufferAttribute(color,3))
 if(kind==='leaf'){
  const uv=[]
  for(let i=0;i<position.length;i+=3)uv.push(.5+position[i]/60,.5+position[i+2]/60)
  shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 }
 shape.setIndex(index)
 shape.computeVertexNormals()
 shape.computeBoundingSphere()
 return shape
}

// Tapered veins in the leaf's local frame. A small mip chain lets the spokes
// disappear into the blade colour without shimmering in oblique views.
function veins(T){
 const n=128,bytes=new Uint8Array(n*n*4)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=i+.5-n/2,z=j+.5-n/2,r=Math.hypot(x,z)
  const a=Math.atan2(z,x)*18/tau+.028*Math.sin(.31*r)
  const line=Math.abs(a-Math.round(a))*r
  const light=1-Math.min(1,line/(2.6-.022*r))
  const glint=Math.min(255,196+48*light+6*Math.sin(2.1*r+a)+9*Math.sin(x*1.71+z*3.6))
  const k=4*(i+j*n)
  bytes[k]=glint+Math.min(18*light,255-glint)
  bytes[k+1]=bytes[k+2]=glint
  bytes[k+3]=255
 }
 const t=new T.DataTexture(bytes,n,n)
 t.minFilter=T.LinearMipmapLinearFilter
 t.magFilter=T.LinearFilter
 t.generateMipmaps=t.needsUpdate=true
 return t
}

export function bank51(T,root,i,nav,winter={value:0}){
 if(i!==0)return
 const link=root.getObjectByName('工大嘉园至科学园 · 衔接道路')
 if(!link||link.userData.bank51)return
 link.userData.bank51=true
 let seed=38061
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const rows={reed:[],leaf:[],flower:[],bud:[]}
 const cx=1401,cz=-1020
 for(const [x,z,X,Z,depth,height] of shore){
  const length=Math.hypot(X-x,Z-z),u=(X-x)/length,v=(Z-z)/length
  function add(kind,s,d,w,h,tint,gain){
   const matrix=new T.Matrix4().makeRotationY(tau*rnd())
   matrix.scale(new T.Vector3(.01*w,.01*h,.01*w))
   matrix.setPosition(x+u*s-v*d-cx,.007,z+v*s+u*d-cz)
   rows[kind].push([matrix,new T.Color(tint).multiplyScalar(gain)])
  }
  const phase=tau*rnd()
  for(let s=.2;s<length;s+=.23+rnd()*.3){
   const body=Math.sin(Math.PI*s/length)
   const dense=body*(.63+.37*Math.sin(s*2+phase))
   if(rnd()>.52+dense)continue
   const width=.77+.31*rnd(),h=height*(.56+.26*body+.35*rnd())
   add('reed',s,.69+.36*rnd(),width,h,0xe8ffe5,.76+.43*rnd())
   if(dense>.49)add('reed',s-.11,1.15+.25*rnd(),width*.74,h*.68,0xfffabb,.8+.24*rnd())
  }
  if(!depth)continue
  // Keep a free lane between the riparian reeds and the floating leaves.
  // Minimum centre spacing also keeps a raised leaf stem out of its neighbours.
  const taken=[]
  for(let j=0;j<length*depth*6;j++){
   const s=length*rnd(),d=1.8+depth*rnd()
   const edge=.23+.77*Math.sin(Math.PI*s/length)+.19*Math.sin(2.12*s+phase)
   if(d>1.8+edge*depth)continue
   const bloom=rnd()<.084,r=bloom?.153:.182+.143*rnd()
   if(taken.some(([a,b,R])=>(a-s)**2+(b-d)**2<(R+r)**2))continue
   taken.push([s,d,r])
   if(bloom){
    add(rnd()<.72?'flower':'bud',s,d,.87+.36*rnd(),.88+.47*rnd(),0xfff8f8,.9+.21*rnd())
   }else{
    const rise=rnd()<.36?.22+.2*rnd():.76+1.18*rnd()
    add('leaf',s,d,r/.284,rise,rnd()<.54?0xd7eadf:0xffecb6,.76+.5*rnd())
   }
  }
 }
 const lush=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.73})
 const blade=lush.clone()
 blade.map=veins(T)
 const grass=lush.clone()
 grass.customProgramCacheKey=()=> 'bank51.reeds'
 grass.onBeforeCompile=s=>{
  s.uniforms.snow51=winter
  s.vertexShader='uniform float snow51;\n'+s.vertexShader.replace('#include <color_vertex>',`
   #include <color_vertex>
   float value51=dot(vColor.rgb,vec3(.28,.64,.08));
   vColor.rgb=mix(vColor.rgb,value51*vec3(1.51,1.11,.63),snow51);
  `)
 }
 // season34 already updates riverFoliage for both joined districts. Keeping
 // two LOD nodes here also culls all four instanced draws from the city view.
 for(const summer of [true,false]){
  const lod=new T.LOD(),bed=new T.Group()
  lod.position.set(cx,0,cz)
  lod.name=summer?'马家沟河 · 荷花池':'马家沟河 · 岸边芦苇'
  lod.userData.riverFoliage=summer
  lod.visible=!summer||!winter.value
  for(const kind of summer?['leaf','flower','bud']:['reed']){
   const list=rows[kind]
   if(!list.length)continue
   const mesh=new T.InstancedMesh(plant(T,kind),kind==='leaf'?blade:summer?lush:grass,list.length)
   mesh.name=lod.name+' · '+({leaf:'荷叶',flower:'荷花',bud:'花苞',reed:'芦穗'})[kind]
   list.forEach(([matrix,tint],j)=>{mesh.setMatrixAt(j,matrix);mesh.setColorAt(j,tint)})
   mesh.receiveShadow=mesh.castShadow=true
   mesh.computeBoundingSphere()
   bed.add(mesh)
  }
  lod.addLevel(bed,0)
  lod.addLevel(new T.Group(),390,.1)
  link.add(lod)
 }
}
