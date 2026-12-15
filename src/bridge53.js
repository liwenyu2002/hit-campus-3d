// Science Park, local metres. Centreline from way 674131979, banks from
// 1083748461 (© OpenStreetMap contributors). Width, rise and finishes are
// estimates. Keep the warm handrail colour of the other pedestrian bridge.
const X=98.564,Z=-56.416,L=Math.hypot(137.258-X,-64.038-Z)
const c=(137.258-X)/L,s=(-64.038-Z)/L
const start=8.5,first=10.6,last=37.42
const height=u=>{
 const t=(u-start)/(L-start)
 return .011+3.38*t*(1-t)
}

// Only the third span and its two 2.4 m stair flights. The first and fourth
// crossings have already been replaced by bus/bridge.js at this point.
const oldC=77/Math.hypot(77,21),oldS=-21/Math.hypot(77,21)
function removeSpan(mesh){
 const geo=mesh.geometry,idx=geo.index?.array,p=geo.attributes.position
 if(!idx||!p)return
 const keep=[]
 for(let k=0;k<idx.length;k+=3){
  const x=p.getX(idx[k])-85,z=p.getZ(idx[k])+74
  const u=x*oldC+z*oldS,v=z*oldC-x*oldS
  if(u< -2.6||u>82.4||Math.abs(v)>3.1)keep.push(idx[k],idx[k+1],idx[k+2])
 }
 if(keep.length<idx.length)geo.setIndex(keep)
}

function crossing(nav){
 if(!nav?.level)return
 const base=nav.level,air=nav.obstacle
 nav.level=(x,z)=>{
  if(x<80||x>167||z< -101||z> -51)return base(x,z)
  const u=(x-X)*c+(z-Z)*s,r=Math.abs((z-Z)*c-(x-X)*s)
  if(u>=start&&u<=L&&r<3.19){
   if(u>first-.42&&u<last+.42&&r>2.26)return 0
   if(r<2.9)return 101+Math.round(50*height(u))
  }
  const a=(x-85)*oldC+(z+74)*oldS,b=(z+74)*oldC-(x-85)*oldS
  if(a< -3.2||a>83.05||Math.abs(b)>3.76)return base(x,z)
  // The river crosses the former deck at an acute angle. These are the
  // three surveyed near-bank segments and the opposite straight bank,
  // with a small setback to cover the raster's partial cells.
  const edge=b< -2.78?35.22-2.372*b:b<2.24?36.98-1.744*b:34.85-.788*b
  return a>edge-.45&&a<70.26-2.06*b?0:101
 }
 if(air)nav.obstacle=(x,z)=>{
  const h=air(x,z)
  if(x<79||x>168||z< -102||z> -51)return h
  const u=(x-X)*c+(z-Z)*s,r=Math.abs((z-Z)*c-(x-X)*s)
  if(u>=start&&u<=L&&r<3.15){
   const rail=u>first-.35&&u<last+.35&&r>2.25
   return Math.max(h,height(u)+(rail?1.19:0))
  }
  const a=(x-85)*oldC+(z+74)*oldS,b=(z+74)*oldC-(x-85)*oldS
  return a> -3.6&&a<83.5&&Math.abs(b)<4.22&&h<=2.5?0:h
 }
}

function buildSpan(T,winter){
 const pos=[],rgb=[],uv=[],faces=[],paving=[],color=new T.Color()
 let deck=1
 const point=(u,v,h)=>[X+c*u-s*v,height(u)+h,Z+s*u+c*v,u,v]
 function face(a,b,d,e){
  const j=pos.length/3
  for(const p of [a,b,d,e]){
   pos.push(p[0],p[1],p[2]);uv.push(p[3],p[4])
   paving.push(deck)
   rgb.push(color.r,color.g,color.b)
  }
  faces.push(j,j+1,j+2,j,j+2,j+3)
 }
 // Sweep a closed section along the same crown used for walking. A negative
 // absolute footing embeds the abutments around the original bank kerbs.
 function beam(a,b,v,w,lo,hi,tone,foot=false){
  color.setHex(tone)
  const cut=u=>{
   const bottom=foot?-.04-height(u):lo
   return [point(u,v-w/2,bottom),point(u,v-w/2,hi),point(u,v+w/2,hi),point(u,v+w/2,bottom)]
  }
  let prev=cut(a)
  face(prev[3],prev[2],prev[1],prev[0])
  const n=Math.ceil((b-a)/.68)
  for(let j=1;j<=n;j++){
   const next=cut(a+(b-a)*j/n)
   for(let k=0;k<4;k++){
    const m=(k+1)%4
    face(prev[k],prev[m],next[m],next[k])
   }
   prev=next
  }
  face(...prev)
 }
 beam(start,L,0,5.8,-.211,0,0x737475)
 deck=0
 // Start inside the buried deck so every section has positive depth.
 for(const [a,b] of [[start+1.6,16.01],[33.38,L-1.6]])beam(a,b,0,5.74,0,-.196,0xa39e94,true)
 const bays=14,step=(last-first)/bays
 for(const side of [-1,1]){
  const run=(a,b,v,...args)=>beam(a,b,side*v,...args)
  const rail=(...args)=>run(first,last,2.658,...args)
  run(15.96,33.42,2.32,.236,-.532,-.2,0x4e5658)
  run(15.96,33.42,2.32,.328,-.558,-.52,0x686966)
  run(first,last,2.858,.113,-.193,-.014,0xbab5a8)
  rail(.052,.302,.35,0x63473e)
  rail(.052,.862,.914,0x63473e)
  rail(.097,1.012,1.061,0x583a33)
  rail(.139,1.06,1.107,0x9c5e40)
  for(let j=0;j<=bays;j++){
   const u=first+step*j
   const post=(w,d,lo,hi,tone)=>run(u-w/2,u+w/2,2.658,d,lo,hi,tone)
   if(j===0||j===bays){
    post(.387,.385,-.009,1.083,0xbcb7aa)
    post(.405,.41,1.082,1.108,0x665d54)
    post(.429,.429,1.107,1.183,0xd1c9b9)
   }else{
    post(.198,.19,.132,.197,0x4f4940)
    post(.111,.111,.191,1.029,0x87523c)
    post(.149,.141,.954,1.013,0xb4875d)
   }
   if(j===bays)continue
   for(let k=0;k<2;k++){
    const a=u+step*k/2
    run(a+.005,a+step/2-.005,2.701,.394,-.004,.145,k?0xb7b2a7:0xbcb6aa)
   }
   for(let k=1;k<=10;k++){
    if((!j&&k===1)||(j===bays-1&&k===10))continue
    const t=u+step*k/11
    run(t-.014,t+.014,2.658,.035,.347,.865,0x704638)
   }
  }
 }
 const geometry=new T.BufferGeometry()
 for(const [key,data,size] of [['position',pos,3],['color',rgb,3],['uv',uv,2],['paving53',paving,1]])
  geometry.setAttribute(key,new T.Float32BufferAttribute(data,size))
 geometry.setIndex(faces);geometry.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:.035})
 mat.customProgramCacheKey=()=>'majia-crossing53'
 mat.onBeforeCompile=shader=>{
  shader.uniforms.bridgeSnow53=winter
  const vars='varying vec4 span53;\n'
  shader.vertexShader=vars+'attribute float paving53;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nspan53=vec4(uv,normal.y,paving53);')
  shader.fragmentShader=vars+'uniform float bridgeSnow53;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 grit53=span53.xy*vec2(71.1,69.2);
   float show53=1.-smoothstep(.42,1.7,length(fwidth(grit53)));
   vec3 hash53=fract(floor(grit53).xyx*.1031);
   hash53+=dot(hash53,hash53.yzx+33.33);
   float stone53=fract((hash53.x+hash53.y)*hash53.z)-.5;
   float edge53=smoothstep(1.69,2.51,abs(span53.y)+.11*sin(span53.x*2.7));
   float at53=min(abs(span53.x-16.01),abs(span53.x-33.38));
   float joint53=1.-smoothstep(.012,.024+fwidth(at53),at53);
   float band53=1.-smoothstep(.085,.096+fwidth(at53),at53);
   float reveal53=1.-smoothstep(.013,.113,abs(abs(span53.y)-2.46));
   float showJoint53=min(1.,.026/max(fwidth(at53),.001));
   diffuseColor.rgb*=1.+span53.w*((.115*band53-.71*joint53)*showJoint53-.224*reveal53);
   float dust53=bridgeSnow53*max(span53.z,0.)*(.28+.58*edge53);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.694,.761),dust53);
   diffuseColor.rgb*=1.+.29*show53*stone53;
  `)
 }
 const mesh=new T.Mesh(geometry,mat)
 mesh.name='科学园 · 马家沟河三号桥'
 mesh.castShadow=mesh.receiveShadow=true
 return mesh
}

export function bridge53(T,root,i,nav,winter={value:0}){
 if(i!==2||root.userData.bridge53)return
 root.traverse(o=>{
  if(o.isMesh&&(o.userData.label||o.name)==='跨河桥')removeSpan(o)
 })
 root.add(buildSpan(T,winter))
 crossing(nav)
 root.userData.bridge53=true
}
