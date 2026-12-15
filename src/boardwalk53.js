// Registered against the bend of the river, the red roof of 知源楼 and
// the small bridge. Alignment beneath the canopy remains approximate.
export function boardwalkCurve53(T){
 const points=[[19.4,-108.8],[28.6,-102.1],[42.7,-90.8],[64.4,-79.1],
  [80.1,-68.6],[94.8,-58.63],[97.9,-56.5],[99.25,-56.35],[101,-56.8]]
 return new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)))
}

export function boardwalk53(T,root,i,winter={value:0},nav,night={value:0},amber={value:0}){
 if(i!==2||root.userData.boardwalk53)return
 const curve=boardwalkCurve53(T),n=Math.round(curve.getLength()/.154)
 const vertices=[],uv=[],faces=[],samples=[]
 // Shared edges avoid both cracks and overlapping wedges in the tight bends.
 // The terrain shader displaces this mesh together with the survey surface.
 for(let k=0;k<=n;k++){
  const p=curve.getPointAt(k/n),t=curve.getTangentAt(k/n)
  const dx=t.z,dz=-t.x
  const height=.14-.125*(1-T.MathUtils.smoothstep(Math.min(k,n-k),0,13))
  const l=[p.x+dx,p.z+dz],r=[p.x-dx,p.z-dz]
  if(k%3===0||k===n)samples.push([p.x,p.z,101+Math.round(50*height)])
  const j=vertices.length/3
  for(const [a,h,u] of [[l,height,-1],[r,height,1],[l,height,-1],[l,-.045,-1],[r,height,1],[r,-.045,1]]){
   vertices.push(a[0],h,a[1]);uv.push(u,k)
  }
  if(k<n)faces.push(j,j+1,j+6,j+1,j+7,j+6,
   j+2,j+8,j+3,j+3,j+8,j+9,j+4,j+5,j+10,j+5,j+11,j+10)
 }
 for(const k of [0,n]){
  const j=vertices.length/3
  for(const id of [2,3,4,5]){
   const offset=6*k+id
   vertices.push(...vertices.slice(3*offset,3*offset+3))
   uv.push(...uv.slice(2*offset,2*offset+2))
  }
  if(k===0)faces.push(j,j+1,j+2,j+2,j+1,j+3)
  else faces.push(j,j+2,j+1,j+2,j+3,j+1)
 }
 const deck=new T.BufferGeometry()
 deck.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 deck.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 deck.setIndex(faces);deck.computeVertexNormals()
 const timber=new T.MeshStandardMaterial({color:0x978779,roughness:.88,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 timber.customProgramCacheKey=()=>'park-timber-53'
 timber.onBeforeCompile=s=>{
  s.uniforms.snow53=winter
  s.vertexShader='varying vec3 plank53; varying float crossing53;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nplank53=vec3(uv,normal.y); crossing53=dot(position.xz-vec2(100.,-86.),vec2(.23162,.97281));')
  s.fragmentShader='varying vec3 plank53; varying float crossing53; uniform float snow53;\n'+s.fragmentShader.replace('#include <color_fragment>',`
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
   // The transverse service lane uses inlaid stone, with two narrow
   // granite thresholds. Keep the same continuous, slightly raised bed.
   float across53=abs(crossing53);
   float ease53=max(.006,.55*fwidth(crossing53));
   float edge53=1.-smoothstep(4.24-ease53,4.24+ease53,across53);
   vec2 joint53=vec2(2.5*x53,crossing53*2.5);
   joint53.x+=.5*mod(floor(joint53.y),2.);
   vec2 gapStone53=abs(fract(joint53+.5)-.5);
   float seam53=1.-smoothstep(.006,.014+ease53*2.5,min(gapStone53.x,gapStone53.y));
   float chip53=fract(sin(dot(floor(joint53),vec2(25.3,17.1)))*745.19);
   vec3 slab53=mix(vec3(.161,.168,.17),vec3(.39,.363,.321),smoothstep(3.83,3.87,across53));
   slab53*=1.+near53*(.132*(chip53-.5)-.27*seam53);
   diffuseColor.rgb=mix(diffuseColor.rgb,slab53,edge53*max(0.,plank53.z));
   float rim53=smoothstep(.57,.98,abs(x53)+.057*sin(.257*v53)+.08*sin(.124*v53));
   float dust53=.14+.67*rim53+.062*sin(v53*.12+4.*x53);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.625,.694,.761),snow53*plank53.z*dust53*(1.-.38*near53*gap53));
  `)
 }
 const path=new T.Mesh(deck,timber)
 path.name='科学园 · 落叶松林木栈道';path.receiveShadow=true
 root.add(path)
 addDetails53(T,root,night,amber)
 if(nav?.level){
  const level=nav.level
  nav.level=(x,z)=>{
   const prior=level(x,z)
   if(x<18||x>103||z< -110||z> -53)return prior
   if((x-102)**2+(z+55)**2<.34**2)return 0
   // Resolve the nearest sample, not the first one, at the tapered ends.
   let best=1.04,code=prior
   for(const [a,b,h] of samples){
    if(Math.abs(x-a)>1.02)continue
    const dist=(x-a)**2+(z-b)**2
    if(dist<best){best=dist;code=h}
   }
   return code
  }
 }
 root.userData.boardwalk53=true
}

function addDetails53(T,root,night,amber){
 // A single turned profile includes the foot, shaft, diffuser and cap.
 const profile=[[.146,0],[.146,.092],[.102,.106],[.079,.32],[.052,.37],
  [.036,2.526],[.089,2.59],[.092,2.633],[.264,2.928],[.298,2.935],
  [.294,2.974],[.058,3.068],[.028,3.119],[0,3.119]]
 const shape=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),16)
 const colors=[],bright=new T.Color(0xf3ecd7),dark=new T.Color(0x282b2a)
 for(let k=0;k<shape.attributes.position.count;k++){
  const j=k%profile.length
  colors.push(...(j===7||j===8?bright:dark).toArray())
 }
 shape.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const lamp=new T.Mesh(shape,new T.MeshStandardMaterial({vertexColors:true,roughness:.51,metalness:.12}))
 lamp.name='科学园 · 桥头灯';lamp.position.set(102,0,-55)
 lamp.material.customProgramCacheKey=()=>'bridge-lantern53'
 lamp.material.onBeforeCompile=shader=>{
  shader.uniforms.night53=night;shader.uniforms.dusk53=amber
  shader.fragmentShader='uniform float night53, dusk53;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   totalEmissiveRadiance+=vec3(1.,.72,.38)*smoothstep(.15,.83,vColor.r)*(.12+1.25*dusk53+4.7*night53);
  `)
 }
 lamp.castShadow=lamp.receiveShadow=true;root.add(lamp)
}
