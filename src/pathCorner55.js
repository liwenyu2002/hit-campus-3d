import {timberMargin55} from './boardwalk53.js'

// Work in the same rotated metre grid as the park's paving and lawn.
const c=.9764845,s=.2155876
const xz=(u,v)=>[8+c*u+s*v,-111-s*u+c*v]
function openCorner(T,root){
 const curb=root.getObjectByName('路缘石')?.geometry
 if(curb?.index){
  const p=curb.attributes.position,idx=curb.index.array
  // The survey stores each stone as four walls and a top, two
  // triangles each. Remove whole blocks so no detached end faces
  // survive in the deck, at the road crossings or in the paved turnout.
  const margin=timberMargin55(T,2.7)
  const distance=j=>margin(p.getX(j),p.getZ(j),2)
  let end=0
  for(let k=0;k<idx.length;k+=30){
   // Each wall starts at a different corner. Pair the corners of the
   // short faces to keep each end of a dropped kerb level across its width.
   const a=idx[k],b=idx[k+6]
   const left=Math.min(distance(a),distance(idx[k+18]))
   const right=Math.min(distance(b),distance(idx[k+12]))
   // The small paved turnout and rounded entrance on the east run
   // need a wider opening to avoid isolated stones in the corners.
   if(Math.min(left,right)<(p.getX(a)>74?.45:.12))continue
   if(Math.min(left,right)<1.8){
    const x=p.getX(a),z=p.getZ(a),dx=p.getX(b)-x,dz=p.getZ(b)-z
    const half=(dx*dx+dz*dz)*.5
    const rise=d=>T.MathUtils.smoothstep(d,.64,1.8)
    for(let j=a;j<a+20;j++){
     const near=(p.getX(j)-x)*dx+(p.getZ(j)-z)*dz<half
     const y=p.getY(j)
     p.setY(j,y<.01?-.014:.011+(y-.011)*rise(near?left:right))
    }
   }
   if(end!==k)idx.copyWithin(end,k,k+30)
   end+=30
  }
  p.needsUpdate=true
  if(end<idx.length)curb.setIndex(new T.BufferAttribute(idx.slice(0,end),1))
 }
 // Round the turf distance field before the existing ground shader assigns
 // material IDs. This keeps the original walk's joints, shade and snow.
 const ground=root.getObjectByName('场地基座')
 ground?.traverse(o=>{
  const m=o.material
  if(m?.name!=='校园地面')return
  const compile=m.onBeforeCompile,key=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>key+'-corner55'
  m.onBeforeCompile=(shader,renderer)=>{
   compile.call(m,shader,renderer)
   shader.fragmentShader=shader.fragmentShader.replace('float rd30=',`
    if(place.x>85.&&place.x<94.&&place.z>-67.&&place.z<-57.){
     vec2 q55=mat2(.9764845,.2155876,-.2155876,.9764845)*(place.xz-vec2(8.,-111.))-vec2(67.1,63.11);
     float patch55=smoothstep(-1.06,0.,min(q55.x,q55.y));
     float edge55=3.95-length(max(q55,vec2(0.)));
     float paving55=patch55*smoothstep(-.05,.05,-edge55)*smoothstep(-.5,.15,signed30.y);
     signed30.y=mix(signed30.y,edge55,patch55);
     base=mix(base,vec3(.365,.349,.32),paving55);
     diffuseColor.rgb=base;
    }
    float rd30=`)
  }
 })
}
export function pathCorner55(T,root,nav,winter={value:0}){
 if(root.userData.pathCorner55)return
 openCorner(T,root)
 const pos=[],rgb=[],index=[],color=new T.Color()
 function face(a,b,d,e,tone){
  const j=pos.length/3
  color.setHex(tone)
  for(const [u,h,v] of e?[a,b,d,e]:[a,b,d]){
   const [x,z]=xz(u,v)
   pos.push(x,h,z);rgb.push(color.r,color.g,color.b)
  }
  index.push(j,j+1,j+2)
  if(e)index.push(j,j+2,j+3)
 }
 // End sections of a short stone or grate bar. The narrow bevel catches
 // grazing light along the outer edges without a separate highlight strip.
 function block(a,b,w,h,H,tone,bevel=.007,base=-.012){
  const cut=(point,y)=>[point(-w,base),point(-w,y-bevel),point(-w+bevel,y),
   point(w-bevel,y),point(w,y-bevel),point(w,base)]
  const l=cut(a,h),r=cut(b,H)
  for(let j=0;j<5;j++)face(l[j],l[j+1],r[j+1],r[j],tone)
  face(l[0],l[5],l[4],l[1],tone);face(r[0],r[1],r[4],r[5],tone)
  face(l[1],l[4],l[3],l[2],tone);face(r[1],r[2],r[3],r[4],tone)
 }
 const kerb=t=>(w,h)=>{
  if(t<0)return [67.1+t,h,63.11+3.95+w]
  return [67.1+(3.95+w)*Math.sin(t/3.95),h,63.11+(3.95+w)*Math.cos(t/3.95)]
 }
 const height=t=>.036+.093*(1-T.MathUtils.smoothstep(t,-1.02,.52))
 // Leave the full width of the deck open between the two runs.
 for(const [a,b,n] of [[-1.014,1.43,6],[3.58,3.95*Math.PI/2,7]]){
  const step=(b-a)/n
  for(let j=0;j<n;j++){
   const l=a+j*step+.004,r=l+step-.008
   block(kerb(l),kerb(r),.087,height(l),height(r),[0xbab9b2,0xb4b3ad,0xbcbab6][j%3])
  }
 }
 // Cast-iron frame and transverse ribs over a dark recessed channel.
 const bar=(u,v,length,width,y,tone,base=-.008)=>{
  const at=t=>(w,h)=>[72.26+u+w,h,67.82+v-t]
  block(at(-length/2),at(length/2),width/2,y,y,tone,.002,base)
 }
 bar(0,0,1.48,.314,.011,0x101212)
 for(const side of [-1,1]){
  bar(.143*side,0,1.48,.028,.022,0x393a38,.011)
  bar(0,.726*side,.028,.258,.022,0x393a38,.011)
 }
 for(let j=-15;j<=15;j++)bar(0,j*.046,.016,.258,.019,0x373a38,.011)
 // Rolled rim, recessed liner, dark steel barrel and inset foot.
 const u=67.91,v=67.54
 const profile=[[.199,-.014],[.199,.045],[.185,.06],[.185,.094],[.213,.109],
  [.213,.718],[.218,.732],[.218,.751],[.231,.758],[.231,.787],
  [.221,.797],[.149,.797],[.142,.786],[.142,.686],[.176,.65],[.176,.47],[0,.47]]
 const around=(j,r,y)=>[u+r*Math.cos(j*Math.PI/16),y,v+r*Math.sin(j*Math.PI/16)]
 for(let j=0;j<32;j++){
  const at=(k,i)=>around(k,...profile[i])
  for(let i=1;i<profile.length;i++){
   const tone=i>12?0x101112:i>8?0x474947:i===5?(j%2?0x2d302f:0x282b2a):0x1e2221
   if(i===profile.length-1)face(at(j,i-1),at(j,i),at(j+1,i-1),null,tone)
   else face(at(j,i-1),at(j,i),at(j+1,i),at(j+1,i-1),tone)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(index);g.computeVertexNormals()
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.72})
 m.customProgramCacheKey=()=>'park-corner55'
 m.onBeforeCompile=shader=>{
  shader.uniforms.snowCorner55=winter
  shader.vertexShader='uniform float snowCorner55;\n'+shader.vertexShader.replace('#include <color_vertex>',`
   #include <color_vertex>
   vColor.rgb=mix(vColor.rgb,vec3(.64,.69,.74),snowCorner55*smoothstep(.35,1.,normal.y)*(.24+.54*step(.14,color.r)));
  `)
 }
 const mesh=new T.Mesh(g,m)
 mesh.name='科学园 · 林径弧形路缘、排水篦子与果皮箱'
 mesh.castShadow=mesh.receiveShadow=true
 root.add(mesh);root.userData.pathCorner55=true
 const [x,z]=xz(u,v),level=nav?.level,air=nav?.obstacle
 const bin=(a,b)=>(a-x)**2+(b-z)**2<.36**2
 if(level)nav.level=(a,b)=>bin(a,b)?0:level(a,b)
 if(air)nav.obstacle=(a,b)=>bin(a,b)?Math.max(.8,air(a,b)):air(a,b)
}
