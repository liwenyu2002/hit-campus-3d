// Local metres. Centreline from way 674131979, banks from 1083748461
// (© OpenStreetMap contributors). The section and ironwork are estimated
// from the 2019 street view. Both steps run along the bridge, not across it.
const X=98.564,Z=-56.416,L=Math.hypot(137.258-X,-64.038-Z)
const c=(137.258-X)/L,s=(-64.038-Z)/L
const start=2.965,first=3.98,last=L-6.1,top=.82
const road=2.92,edge=4.46,kerb=.128,plinth=.14,rail=4.286
const bays=13,bay=(last-first)/bays
const green=0x1d5346,white=0xf4f3e8
const stations=[...Array.from({length:bays},(_,j)=>first+j*bay),
 ...Array.from({length:25},(_,j)=>last+6.1*j/25)]
const smooth=t=>t*t*(3-2*t)
// At the lamp the newel stands on the low landing just beyond the
// intersection. Climb in five straight rail bays, level over the water.
const height=u=>{
 if(u>=last)return .012+(top-.012)*smooth((L-u)/6.1)
 const t=Math.min(5,Math.max(0,(u-first)/bay))
 const j=Math.floor(t),a=smooth(j/5),b=smooth((j+1)/5)
 return .012+(top-.012)*(a+(b-a)*(t-j))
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

// Match the flat carriageway, raised walks and masonry ends independently.
// A short strip outside each approach also prevents stepping through its
// retaining wall, while the landings at both ends remain open on all sides.
function crossing(nav){
 if(!nav?.level)return
 const base=nav.level,air=nav.obstacle
 const onBridge=(x,z,sky)=>{
  const u=(x-X)*c+(z-Z)*s,r=Math.abs((z-Z)*c-(x-X)*s)
  if(u<start||u>L||r>edge+.32)return null
  const head=u>first-1.33&&u<last+1.33
  const pier=head&&(u<first+.36||u>last-.36)
  if(head&&r>(pier?3.62:3.85))return sky?(pier?height(u<first+.36?first:last)+1.2:height(u)+1.19):0
  if(u>start+1.64&&u<L-1.64&&r>edge-.23)return sky?height(u)+kerb:0
  if(r>edge)return null
  const y=height(u)+(r>=road?kerb:0)
  return sky?y:101+Math.round(50*y)
 }
 nav.level=(x,z)=>{
  if(x<80||x>167||z< -101||z> -50)return base(x,z)
  const n=onBridge(x,z,false)
  if(n!==null)return n
  const a=(x-85)*oldC+(z+74)*oldS,b=(z+74)*oldC-(x-85)*oldS
  if(a< -3.2||a>83.05||Math.abs(b)>3.76)return base(x,z)
  // The river crosses the former deck at an acute angle. These are the
  // three surveyed near-bank segments and the opposite straight bank,
  // with a small setback to cover the raster's partial cells.
  const bank=b< -2.78?35.22-2.372*b:b<2.24?36.98-1.744*b:34.85-.788*b
  return a>bank-.45&&a<70.26-2.06*b?0:101
 }
 if(air)nav.obstacle=(x,z)=>{
  const h=air(x,z)
  if(x<79||x>168||z< -102||z> -50)return h
  const y=onBridge(x,z,true)
  if(y!==null)return Math.max(h,y)
  const a=(x-85)*oldC+(z+74)*oldS,b=(z+74)*oldC-(x-85)*oldS
  return a> -3.6&&a<83.5&&Math.abs(b)<4.22&&h<=2.5?0:h
 }
}

// Keep the pavement and masonry in a single draw. Rail panels use local
// coordinates so the same cut steel shapes can be instanced on both sides.
function builder(T){
 const pos=[],rgb=[],faces=[],finish=[],color=new T.Color()
 function vertex(p,type){
  pos.push(...p);rgb.push(color.r,color.g,color.b);finish.push(type)
 }
 function face(a,b,d,e,type=0){
  const k=pos.length/3
  vertex(a,type);vertex(b,type);vertex(d,type);faces.push(k,k+1,k+2)
  if(e){vertex(e,type);faces.push(k,k+2,k+3)}
 }
 // base is either a constant elevation or the measured approach profile.
 function beam(a,b,v,w,lo,hi,tone,type=0,base=0){
  color.setHex(tone)
  const flat=typeof base==='number'
  const cut=u=>{
   const y=flat?base:base(u),h=lo===null?-.05:y+lo
   return [[u,h,v-w/2],[u,y+hi,v-w/2],[u,y+hi,v+w/2],[u,h,v+w/2]]
  }
  let prev=cut(a)
  face(prev[3],prev[2],prev[1],prev[0],type)
  const splits=flat?[]:stations.filter(u=>a<u&&u<b)
  for(const u of [...splits,b]){
   const next=cut(u)
   for(let k=0;k<4;k++){
    const m=(k+1)%4
    face(prev[k],prev[m],next[m],next[k],type)
   }
   prev=next
  }
  face(...prev,type)
 }
 // Circular steel sections in the railing plane.
 function pipe(x,y,X,Y,r,n=8){
  color.setHex(green)
  const L=Math.hypot(X-x,Y-y),a=(X-x)/L,b=(Y-y)/L
  function section(j,u,h){
   const t=j*2*Math.PI/n,p=r*Math.cos(t)
   return [u-b*p,h+a*p,r*Math.sin(t)]
  }
  for(let j=0;j<n;j++)
   face(section(j,x,y),section(j+1,x,y),section(j+1,X,Y),section(j,X,Y))
 }
 // A pierced plate has two faces and a cut edge. Preserve the openings in
 // the colour pass and in the shadows, even at grazing incidence.
 function plate(rings,tone,thickness=.016){
  color.setHex(tone)
  const paths=rings.map((row,i)=>{
   const p=row.map(([u,h])=>new T.Vector2(u,h))
   if(T.ShapeUtils.isClockWise(p)!==(i>0))p.reverse()
   return p
  })
  const triangles=T.ShapeUtils.triangulateShape(paths[0],paths.slice(1))
  const points=paths.flat(),at=(p,side)=>[p.x,p.y,side*thickness/2]
  for(const [a,b,c] of triangles){
   face(at(points[a],1),at(points[b],1),at(points[c],1))
   face(at(points[c],-1),at(points[b],-1),at(points[a],-1))
  }
  for(const path of paths){
   let a=path.at(-1)
   for(const b of path){
    face(at(a,-1),at(b,-1),at(b,1),at(a,1));a=b
   }
  }
 }
 function geometry(){
  const g=new T.BufferGeometry()
  for(const [key,data,size] of [['position',pos,3],['color',rgb,3],['finish53',finish,1]])
   g.setAttribute(key,new T.Float32BufferAttribute(data,size))
  g.setIndex(faces);g.computeVertexNormals();g.computeBoundingSphere()
  return g
 }
 return {beam,pipe,plate,geometry}
}

// The nearest medallion shows two long-legged birds reaching down to
// broken ground. The distant white panels suggest a bird in flight. Its
// outline, the alternation and the reverse side are interpretive.
function railing(T,flight){
 const {beam,pipe,plate,geometry}=builder(T)
 const w=bay/2
 pipe(-w,.868,w,.868,.044,12)
 pipe(-w,.716,w,.716,.025)
 pipe(-w,.096,w,.096,.024)
 for(const k of [-1,1]){
  const x=k*(w-.036)
  pipe(x,.01,x,.869,.031)
  beam(x-.033,x+.033,0,.106,-.009,.047,0x21493f)
  pipe(x,.821,x,.852,.046)
 }
 const frame=(a,h,d)=>[[-a+d,.405+h],[a-d,.405+h],[a,.405+h-d],[a,.405-h+d],
  [a-d,.405-h],[-a+d,.405-h],[-a,.405-h+d],[-a,.405+h-d]]
 const inner=frame(.469,.22,.11)
 plate([frame(.496,.247,.126),inner],green,.037)
 for(let j=-10;j<=10;j++){
  const x=(w-.047)*j/11
  if(Math.abs(x)>.5)pipe(x,.095,x,.716,.011,6)
  else{
   const half=.241-Math.max(0,Math.abs(x)-.37)
   pipe(x,.095,x,.405-half,.011,6)
   pipe(x,.405+half,x,.716,.011,6)
  }
 }
 if(flight){
  const wing=[[-.396,.541],[-.293,.502],[-.219,.473],[-.098,.394],[-.054,.411],[-.035,.469],
   [.005,.488],[.084,.461],[.024,.451],[.006,.415],[.029,.401],[.142,.497],[.257,.542],
   [.385,.565],[.287,.496],[.338,.502],[.232,.451],[.277,.453],[.171,.406],[.081,.341],
   [.015,.315],[-.095,.256],[-.049,.327],[-.165,.374],[-.269,.429],[-.22,.427],[-.327,.486],
   [-.279,.472]]
  plate([frame(.474,.226,.113),wing],white)
 }else{
  const crane=[[-.421,.496],[-.368,.473],[-.302,.512],[-.255,.538],[-.178,.55],[-.123,.54],
   [-.088,.513],[-.065,.47],[-.063,.421],[-.082,.36],[-.082,.325],[-.062,.302],
   [-.05,.311],[-.022,.298],[-.007,.242],[-.037,.277],[-.063,.275],[-.098,.292],
   [-.113,.333],[-.106,.394],[-.1,.443],[-.115,.474],[-.144,.49],[-.175,.464],
   [-.193,.425],[-.231,.391],[-.251,.385],[-.266,.327],[-.256,.246],[-.235,.231],
   [-.275,.234],[-.287,.326],[-.276,.387],[-.305,.396],[-.331,.325],[-.354,.243],
   [-.333,.231],[-.372,.23],[-.349,.33],[-.331,.418],[-.376,.443]]
  const ground=[[-.403,.251],[-.32,.224],[-.185,.235],[-.153,.209],[0,.246],
   [.174,.224],[.293,.239],[.405,.246],[.359,.179],[-.36,.179]]
  plate([ground],white)
  for(const k of [-1,1])plate([crane.map(([x,y])=>[k*x,y])],white)
 }
 return geometry()
}

// In local coordinates the joints follow the deck even when the two
// districts share one world frame. Project square tiles onto all pier faces.
function surface(T,winter){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.79,metalness:.024})
 mat.customProgramCacheKey=()=>'majia-section55'
 mat.onBeforeCompile=shader=>{
  shader.uniforms.bridgeSnow53=winter
  const vars='varying vec4 span53; varying vec2 tile53;\n'
  shader.vertexShader=vars+'attribute float finish53;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   span53=vec4(position.xz,normal.y,finish53);
   tile53=abs(normal.y)>.68?position.xz:(abs(normal.x)>.68?position.zy:position.xy);
  `)
  shader.fragmentShader=vars+'uniform float bridgeSnow53;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float kind53=span53.w;
   float x53=span53.x,v53=abs(span53.y);
   float edge53=smoothstep(1.86,3.54,v53+.094*sin(x53*2.7));
   float width53=max(.0004,length(fwidth(tile53)));
   vec3 grains53=fract(floor(tile53*69.7).xyx*.1031);
   grains53+=dot(grains53,grains53.yzx+33.33);
   float stone53=fract((grains53.x+grains53.y)*grains53.z)-.5;
   float grit53=stone53*(1.-smoothstep(.007,.03,width53));
   float snow53=bridgeSnow53*max(span53.z,0.)*(.25+.58*edge53);
   if(kind53>.5&&kind53<1.5){
    float drain53=1.-smoothstep(2.74,2.935,v53);
    float tyre53=1.-smoothstep(.04,.376,abs(abs(v53-1.42)-.784));
    float patch53=.042*sin(x53*1.72+sin(v53*1.21))+.031*cos(v53*3.1+x53*.55);
    diffuseColor.rgb*=.79+.21*drain53-.07*tyre53+patch53+.47*grit53;
    snow53*=1.-.52*tyre53;
   }else if(kind53>1.5){
    vec2 grid53=kind53<2.5?vec2(x53-3.98,v53-3.068)/vec2(.459,.543):tile53/.096;
    vec2 cell53=floor(grid53);
    vec2 half53=abs(fract(grid53+.5)-.5);
    float line53=min(half53.x,half53.y)*(kind53<2.5?.47:.096);
    float joint53=1.-smoothstep(.0012,.0038+width53*.62,line53);
    float tint53=fract(sin(dot(cell53,vec2(57.34,6.53)))*1763.15);
    float shadows53=(kind53<2.5?.33:.47)*joint53*min(1.,.005/width53);
    float variation53=.14*(tint53-.5)*(1.-smoothstep(.012,.091,width53));
    float side53=kind53<2.5?1.-.26*smoothstep(3.84,4.21,v53):1.;
    diffuseColor.rgb*=side53*(1.+variation53-shadows53+.183*grit53);
    snow53*=1.-shadows53;
   }
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.694,.761),snow53);
  `)
 }
 return mat
}

function buildSpan(T,winter){
 const {beam,geometry}=builder(T)
 // The original kerbs run across both approaches. Carry the abutments
 // down to grade on these banks and let the apron meet each road flush.
 beam(start,L,0,edge*2,-.214,0,0x646363,1,height)
 for(const [a,b] of [[first+3.35,16.01],[33.38,L-1.83]])
  beam(a,b,0,2*edge-.055,null,-.181,0x99978f,0,height)
 for(const side of [-1,1]){
  const run=(a,b,v,...args)=>beam(a,b,side*v,...args)
  run(15.96,33.42,3.54,.236,-.532,-.2,0x505959,0,height)
  run(15.96,33.42,3.54,.328,-.558,-.52,0x686966,0,height)
  // Two rectangular flagstones across each walk, inside a granite kerb.
  run(start,L,(edge+road)/2,edge-road,-.009,kerb,0xb7b6b0,2,height)
  run(start,L,road+.072,.152,-.006,kerb+.003,0xa9a8a2,0,height)
  run(first,last,rail,.264,kerb-.002,kerb+plinth,0xaaa9a4,3,height)
  for(const u of [first-.48,last+.48]){
   const paving=kerb+height(u<first?first:last)
   const pier=(l,w,lo,hi,tone,type=0)=>run(u-l/2,u+l/2,4.19,w,paving+lo,paving+hi,tone,type)
   pier(1.058,.53,-.093,.055,0x888882)
   pier(1.018,.49,.055,.134,0xbebdb8)
   pier(.961,.433,.134,.958,0xb1b1ad,3)
   pier(.979,.451,.958,.988,0x817e78)
   pier(1.045,.517,.988,1.067,0xcac9c4)
  }
 }
 const mesh=new T.Mesh(geometry(),surface(T,winter))
 mesh.rotation.y=-Math.atan2(s,c);mesh.position.set(X,0,Z)
 mesh.name='科学园 · 马家沟河三号桥'
 mesh.castShadow=mesh.receiveShadow=true
 const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.15})
 for(let kind=0;kind<2;kind++){
  const panels=new T.InstancedMesh(railing(T,kind),metal,bays)
  // Shear the slope into the panel, leaving every post vertical.
  // Looking back towards the grove, the crane pair is on the right.
  for(let j=0;j<bays;j++){
   const sign=(j+kind)%2?1:-1,u=first+j*bay
   const a=height(u),b=height(u+bay)
   const m=new T.Matrix4().makeTranslation(u+bay/2,kerb+plinth+(a+b)/2,sign*rail)
   m.elements[1]=(b-a)/bay
   panels.setMatrixAt(j,m)
  }
  panels.name=kind?'三号桥 · 展翼镂花':'三号桥 · 双水鸟镂花'
  panels.castShadow=panels.receiveShadow=true
  panels.computeBoundingSphere()
  mesh.add(panels)
 }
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
