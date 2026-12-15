import {pinecone55} from './pinecone55.js'
// Registered against the bend of the river, the red roof of 知源楼 and
// the small bridge. Alignment beneath the canopy remains approximate.
export function groveGuide53(T){
 const points=[[19.4,-108.8],[28.6,-102.1],[42.7,-90.8],[64.4,-79.1],
  [80.1,-68.6],[94.8,-58.63],[97.9,-56.5],[99.25,-56.35],[101,-56.8]]
 return new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)))
}

// The woodland occupies the wedge between the two pre-existing paths.
// The boards terminate at its rounded corner, leaving the junction open.
export const lantern55=[102.807802,-52.981434]
export function boardwalkCurve53(T){
 const points=[[19.4,-108.8],[23.6,-106.5],[28.6,-102.1],[34.8,-96.8],
  [42.7,-90.8],[49.9,-87.7],[57.5,-83.3],[64.4,-79.1],[72.6,-74.7],
  [80.1,-68.6],[85,-65.8],[87,-64],[91.25,-60.25]]
 return new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)))
}

// The dynamic grass layer uses a survey mask which predates the boardwalk.
// Bucket its centreline once by metre, outside the per-blade loop.
export function timberMargin55(T,reach=1.4){
 const line=boardwalkCurve53(T).getSpacedPoints(256),bins=new Map()
 for(let j=1;j<line.length;j++){
  const a=line[j-1],b=line[j],dx=b.x-a.x,dz=b.z-a.z
  const seg={x:a.x,z:a.z,dx,dz,inv:1/(dx*dx+dz*dz)}
  for(let key=Math.floor(Math.min(a.x,b.x)-reach);key<=Math.floor(Math.max(a.x,b.x)+reach);key++){
   if(!bins.has(key))bins.set(key,[])
   bins.get(key).push(seg)
  }
 }
 return (x,z,margin)=>{
  const local=bins.get(Math.floor(x))
  if(!local)return margin
  let best=reach*reach
  for(const s of local){
   const u=x-s.x,v=z-s.z
   if(Math.abs(v)>reach+.4)continue
   const t=Math.max(0,Math.min(1,(u*s.dx+v*s.dz)*s.inv))
   best=Math.min(best,(u-t*s.dx)**2+(v-t*s.dz)**2)
  }
  // 83 cm half-width, 6 cm for the overhang, then fade the outer tufts.
  return best<reach*reach?Math.min(margin,Math.sqrt(best)-.89):margin
 }
}

export function boardwalk53(T,root,i,winter={value:0},nav,night={value:0},amber={value:0}){
 if(i!==2||root.userData.boardwalk53)return
 const curve=boardwalkCurve53(T),n=Math.round(curve.getLength()/.154)
 const vertices=[],uv=[],faces=[],samples=[]
 // The asphalt extends about 3.3 m from this road axis. Finish both
 // runs on the paved footways, just inside the original turf boundary.
 const shoulder=4.65
 const cross=(x,z)=>.23162*(x-100)+.97281*(z+86)
 const height=(x,z,k)=>{
  const top=.035+.017*T.MathUtils.smoothstep(Math.min(k,n-k),2,17)
  return .008+(top-.008)*T.MathUtils.smoothstep(Math.abs(cross(x,z)),shoulder,shoulder+1.15)
 }
 // Keep the entire walking line, including the stretch over bare asphalt.
 for(let k=0;k<=n;k++){
  if(k%2&&k!==n)continue
  const p=curve.getPointAt(k/n)
  samples.push([p.x,p.z,k])
 }
 const edge=(k,side)=>{
  const p=curve.getPointAt(k/n),t=curve.getTangentAt(k/n)
  return [p.x+side*.83*t.z,p.z-side*.83*t.x,k]
 }
 // Cut each rail independently at the oblique crossing. Ease the mesh
 // rows into the cut, keeping the original plank spacing in UV space.
 const cut=(side,target)=>{
  let a=0,b=n
  for(let j=0;j<24;j++){
   const k=(a+b)*.5
   if(cross(...edge(k,side))<target)a=k
   else b=k
  }
  return (a+b)*.5
 }
 function run(west){
  const target=west?-shoulder:shoulder
  const left=cut(1,target),right=cut(-1,target),end=Math.round((left+right)*.5)
  const first=west?0:end,last=west?end:n
  const start=vertices.length/3
  for(let k=first;k<=last;k++){
   const ease=1-T.MathUtils.smoothstep(Math.abs(k-end),0,18)
   const l=edge(k+(left-end)*ease,1),r=edge(k+(right-end)*ease,-1)
   const lh=height(...l),rh=height(...r),j=vertices.length/3
   for(const [a,h,u] of [[l,lh,-1],[r,rh,1],[l,lh,-1],[l,-.045,-1],[r,rh,1],[r,-.045,1]]){
    vertices.push(a[0],h,a[1]);uv.push(u,a[2])
   }
   if(k<last)faces.push(j,j+1,j+6,j+1,j+7,j+6,
    j+2,j+8,j+3,j+3,j+8,j+9,j+4,j+5,j+10,j+5,j+11,j+10)
  }
  return [start,vertices.length/3-6]
 }
 const runs=[run(true),run(false)]
 for(const [first,last] of runs)for(const row of [first,last]){
  const j=vertices.length/3
  for(const id of [2,3,4,5]){
   const offset=row+id
   vertices.push(...vertices.slice(3*offset,3*offset+3))
   uv.push(...uv.slice(2*offset,2*offset+2))
  }
  if(row===first)faces.push(j,j+1,j+2,j+2,j+1,j+3)
  else faces.push(j,j+2,j+1,j+2,j+3,j+1)
 }
 const deck=new T.BufferGeometry()
 deck.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 deck.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 deck.setIndex(faces);deck.computeVertexNormals()
 const timber=new T.MeshStandardMaterial({color:0x79716c,roughness:.77,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 timber.customProgramCacheKey=()=>'park-timber-55'
 timber.onBeforeCompile=s=>{
  s.uniforms.snow53=winter;s.uniforms.walkNight55=night;s.uniforms.walkGold55=amber
  s.vertexShader='varying vec3 plank53; varying float crossing53;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nplank53=vec3(uv,normal.y); crossing53=dot(position.xz-vec2(100.,-86.),vec2(.23162,.97281));')
  s.fragmentShader='varying vec3 plank53; varying float crossing53; uniform float snow53, walkNight55, walkGold55;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float x53=plank53.x,v53=plank53.y;
   float aa53=max(.001,.52*fwidth(v53));
   float near53=1.-smoothstep(.09,.47,aa53);
   float row53=floor(v53),dy53=fract(v53)-.5;
   float seed53=fract(sin(row53*52.357)*1783.42);
   float gap53=1.-smoothstep(.016-aa53,.022+aa53,.5-abs(dy53));
   float grain53=dy53*18.+seed53*31.+.35*sin(x53*5.+row53)+.14*sin(x53*12.+seed53);
   float wood53=.89+.22*seed53+.028*sin(grain53*1.7)+.031*sin(grain53*4.8);
   float pin53=length(vec2(abs(x53)-.883,(abs(dy53)-.265)*.154));
   float stud53=1.-smoothstep(.004,.008+aa53*.03,pin53);
   diffuseColor.rgb*=mix(.96,wood53*(1.-gap53*.69)*(1.-.53*stud53),near53)*(.54+.46*plank53.z);
   // The boards meet the paving directly. End the lighting just
   // inside the diagonal cut without laying a strip over the pavement.
   float trim53=smoothstep(.035,.085,abs(crossing53)-${shoulder});
   float rim53=smoothstep(.57,.98,abs(x53)+.057*sin(.257*v53)+.08*sin(.124*v53));
   // Short fallen needles lie across independent joints. The seed belongs to
   // a cell in deck space, so camera motion never changes the pattern.
   vec2 bed55=vec2(.83*x53,.154*v53);
   vec2 grid55=bed55*19.;
   vec3 jitter55=fract(floor(grid55).xyx*vec3(.1031,.103,.0973));
   jitter55+=dot(jitter55,jitter55.yxz+33.33);
   vec3 rnd55=fract((jitter55.xxy+jitter55.yzz)*jitter55.zyx);
   vec2 f55=fract(grid55)-.5-(rnd55.xy-.5)*.24;
   vec2 dir55=vec2(cos(6.283*rnd55.z),sin(6.283*rnd55.z));
   float width55=max(.005,length(fwidth(bed55))*11.);
   float twig55=length(f55-dir55*clamp(dot(dir55,f55),-.29,.29));
   float needle55=1.-smoothstep(.012,.036+width55,twig55);
   needle55*=.031/(.031+.46*width55)*smoothstep(.61-.37*rim53,1.,rnd55.y);
   float fall55=max(walkGold55,snow53*.6);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.75,.49,.162),needle55*(.31+1.6*fall55));
   diffuseColor.rgb+=vec3(.052,.031,.006)*rim53*fall55*near53;
   // Recessed twin channels and frosted covers are coplanar with the planks.
   float led55=abs(abs(x53)-.934),aa55=max(.0006,.55*fwidth(x53));
   float channel55=(1.-smoothstep(.026-aa55,.027+aa55,led55))*near53;
   float strip55=(1.-smoothstep(.013-aa55,.014+aa55,led55))*min(1.,.017/aa55);
   float top55=max(0.,plank53.z)*trim53;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.048,.043,.039),channel55*top55);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.37,.354,.31),strip55*top55);
   float dust53=.14+.67*rim53+.062*sin(v53*.12+4.*x53);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.625,.694,.761),snow53*plank53.z*dust53*(1.-.38*near53*gap53));
  `).replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   float glow55=exp(-19.*led55)*min(1.,.061/aa55);
   float lit55=walkNight55*(1.-.65*snow53);
   totalEmissiveRadiance+=vec3(1.,.684,.335)*(2.52*strip55+.196*glow55)*top55*lit55;
  `)
 }
 const path=new T.Mesh(deck,timber)
 path.name='科学园 · 落叶松林木栈道';path.receiveShadow=true
 root.add(path)
 const lamp=pinecone55(T,root,night,amber)
 const [lx,lz]=lantern55
 lamp.position.set(lx,1.207-1.067,lz)
 if(nav?.obstacle){
  const air=nav.obstacle
  nav.obstacle=(x,z)=>(x-lx)**2+(z-lz)**2<.69**2?Math.max(4.06,air(x,z)):air(x,z)
 }
 if(nav?.level){
  const level=nav.level
  nav.level=(x,z)=>{
   const prior=level(x,z)
   if((x-lx)**2+(z-lz)**2<.53**2)return 0
   if(x<18||x>93||z< -110||z> -59)return prior
   // Resolve the nearest sample, not the first one, at the tapered ends.
   // The curve runs west to east. Search just the local span and
   // evaluate the curb at the actual foot position, including both edges.
   let lo=0,hi=samples.length,best=.747,step=-1
   while(lo<hi){
    const mid=(lo+hi)>>1
    if(samples[mid][0]<x-1.02)lo=mid+1
    else hi=mid
   }
   for(let j=lo;j<samples.length;j++){
    const [a,b,k]=samples[j]
    if(a>x+1.02)break
    const dist=(x-a)**2+(z-b)**2
    if(dist<best){best=dist;step=k}
   }
   return step<0?prior:101+Math.max(0,Math.round(50*height(x,z,step)))
  }
 }
 root.userData.boardwalk53=true
}
