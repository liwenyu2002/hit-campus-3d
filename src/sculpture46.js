// Local refinements, measured as proportions in the HIT photos in docs/雕塑参考.md.
// Keep the original garden/forecourt, replace just the sculpture triangles.
// Each finish is one indexed draw, even for the 120 individual tubular braces.
export function sculpture46(T,root,i){
 if(i>1)return
 const label=i?'花园雕塑':'哈工大星'
 const old=root.children.find(o=>o.userData?.label===label||o.name===label)
 if(!old?.isMesh||!old.geometry.index||old.userData.rebuilt46)return
 const g=old.geometry,p=g.attributes.position,idx=g.index.array
 const x0=i?-4:151,z0=i?-116:-80
 function replace(j){
  const x=Math.abs(p.getX(j)-x0),y=p.getY(j),z=p.getZ(j)-z0
  // Retain both the top stone surface (1.235) and bright rim (1.24).
  if(!i)return y>1.241||(y>1.217&&Math.abs(y-1.235)>.0001&&x<1&&Math.abs(z)<1.5)
  return (x<4.85&&Math.abs(z)<4.85)||(x<.62&&Math.abs(z-11.46)<.5)
 }
 let end=0
 for(let k=0;k<idx.length;k+=3){
  const a=idx[k],b=idx[k+1],c=idx[k+2]
  if(i?(replace(a)&&replace(b)&&replace(c)):(replace(a)||replace(b)||replace(c)))continue
  idx[end++]=a;idx[end++]=b;idx[end++]=c
 }
 g.setIndex(new T.BufferAttribute(idx.slice(0,end),1))
 old.userData.rebuilt46=true
 const V=T.Vector3,Y=new V(0,1,0),color=new T.Color()
 const paint={p:[],n:[],c:[],f:[]},stone={p:[],n:[],c:[],f:[]}
 const local=new T.Group()
 local.name=label+' · 细部'
 local.position.set(x0,0,z0)
 old.add(local)
 function append(mesh,tint,pack=paint){
  const start=pack.p.length/3,pt=mesh.attributes.position,n=mesh.attributes.normal
  color.setHex(tint)
  for(let j=0;j<pt.count;j++){
   pack.p.push(pt.getX(j),pt.getY(j),pt.getZ(j))
   pack.n.push(n.getX(j),n.getY(j),n.getZ(j))
   pack.c.push(color.r,color.g,color.b)
  }
  if(mesh.index)for(const j of mesh.index.array)pack.f.push(start+j)
  else for(let j=0;j<pt.count;j++)pack.f.push(start+j)
 }
 const box=(x,y,z,w,h,d,c,pack=stone)=>append(new T.BoxGeometry(w,h,d).translate(x,y,z),c,pack)
 if(i){
  // A frequency-two icosahedron. Face vertices are shared by position so
  // each five-/six-way junction and each tubular edge is emitted only once.
  const points=[],lookup=new Map(),edges=new Set()
  const pos=new T.IcosahedronGeometry(4.57,1).rotateX(Math.atan(2/(1+Math.sqrt(5)))).translate(0,5.039,0).attributes.position
  const key=j=>{
   const v=new V().fromBufferAttribute(pos,j),id=v.toArray().map(k=>Math.round(k*1000)).join()
   if(!lookup.has(id)){lookup.set(id,points.length);points.push(v)}
   return lookup.get(id)
  }
  for(let j=0;j<pos.count;j++){
   const a=key(j),b=key(j%3===2?j-2:j+1)
   edges.add(64*Math.min(a,b)+Math.max(a,b))
  }
  const tube=new T.CylinderGeometry(.09,.09,1,12,1,true)
  const cone=new T.CylinderGeometry(.09,.061,.165,12,1,true)
  const joint=new T.SphereGeometry(.121,12,8)
  const q=new T.Quaternion(),d=new V(),m=new V()
  for(const e of edges){
   const a=points[e>>6],b=points[e%64]
   d.subVectors(b,a)
   const len=d.length()
   d.normalize();m.lerpVectors(a,b,.5)
   q.setFromUnitVectors(Y,d)
   append(tube.clone().scale(1,len-.53,1).applyQuaternion(q).translate(m.x,m.y,m.z),0xc92320)
   for(const v of [a,b]){
    if(v===b)q.setFromUnitVectors(Y,d.negate())
    m.copy(v).addScaledVector(d,.185)
    append(cone.clone().applyQuaternion(q).translate(m.x,m.y,m.z),0xb62220)
   }
  }
  for(const v of points){
   append(joint.clone().translate(v.x,v.y,v.z),0xc82020)
   if(v.y<1.3){
    const h=v.y-.355
    append(new T.CylinderGeometry(.084,.091,h,12).translate(v.x,.355+h/2,v.z),0xb71c1c)
    box(v.x,.377,v.z,.32,.035,.32,0x702728,paint)
   }
  }
  // Single square polished granite course, dark reveal and slab joints.
  box(0,.146,0,5.10,.292,5.10,0x504c4a)
  box(0,.307,0,5.02,.03,5.02,0x292729)
  for(let a=-3;a<4;a++)for(let b=-3;b<4;b++)
   box(.74*a,.34,.74*b,.735,.038,.735,[0x66625f,0x595757,0x615e5b][(a+b+6)%3])
  // The published image resolves the outline of the inclined plate, not
  // every character. Represent rows at distance without inventing a text.
  const z=11.46,signStart=stone.p.length
  box(0,.487,z,.998,.974,.756,0xc9c6bd)
  const angle=Math.atan2(.354,.756)
  const profile=new T.Shape()
  profile.moveTo(-.378,0);profile.lineTo(.378,0);profile.lineTo(.378,.354);profile.closePath()
  append(new T.ExtrudeGeometry(profile,{depth:.998,bevelEnabled:false}).translate(0,0,-.499).rotateY(Math.PI/2).translate(0,.974,z),0xc9c6bd,stone)
  const plate=(x,h,d,w,t,l,c)=>append(new T.BoxGeometry(w,t,l).translate(x,h,d).rotateX(angle).translate(0,1.151,z),c,stone)
  plate(0,.033,0,.916,.072,.768,0x282933)
  const mark=new T.PlaneGeometry(.024,.019).rotateX(-Math.PI/2)
  for(let row=0;row<10;row++){
   const n=[18,21,21,21,17,20,21,14,20,12][row]
   for(let j=0;j<n;j++){
    const glyph=mark.clone().translate(-.386+j*.038,.071,-.319+row*.061+(row>4?.029:0)).rotateX(angle).translate(0,1.151,z)
    append(glyph,0xaaa7a0,stone)
   }
  }
  // Preserve the slope and keep a pedestrian sight-line to the feet.
  for(let j=signStart;j<stone.p.length;j+=3){
   stone.p[j]*=.78;stone.p[j+1]*=.78;stone.p[j+2]=z+.78*(stone.p[j+2]-z)
  }
 }else{
  // The ring is set back from the centre of the circular plinth. Four
  // sloping bands join off-centre circles; the hollow is low on the disc.
  const N=128,tau=2*Math.PI,z0=-1.83
  function strip(r,h,z,R,H,Z,tint){
   const s=paint.p.length/3
   color.setHex(tint)
   for(let j=0;j<=N;j++){
    const a=j*tau/N,sn=Math.sin(a),cs=Math.cos(a)
    const n=new V((z-Z)*sn,(z-Z)*cs,R-r+(H-h)*cs).normalize()
    paint.p.push(r*sn,h+r*cs,z+z0,R*sn,H+R*cs,Z+z0)
    paint.n.push(n.x,n.y,n.z,n.x,n.y,n.z)
    for(let k=0;k<2;k++)paint.c.push(color.r,color.g,color.b)
    if(j<N){const b=s+2*j;paint.f.push(b,b+2,b+1,b+1,b+2,b+3)}
   }
  }
  const section=[
   [3.59,4.99,-.43],[3.59,4.99,.43],[3.68,5.06,.43],[3.70,5.08,.34],
   [4.40,5.77,.17],[4.44,5.8,.24],[4.51,5.86,.24],
   [4.94,6.26,.135],[5.07,6.38,.24],[5.40,6.68,.14],[5.47,6.71,.22],
   [5.47,6.71,-.33],[5.38,6.66,-.37],[3.59,4.99,-.43]]
  const tones=[0x455f73,0x63809a,0xacc1cf,0xc4cbd4,0x84919c,0xeae8dc,0xbac7d3,0xf8f7f2,0xcbd6dc,0x617e90,0x6587a0,0x668091,0xa6b4bf]
  for(let j=0;j<tones.length;j++)strip(...section[j],...section[j+1],tones[j])
  // Recessed bent accents follow the upper-left arc and taper at the side.
  for(let j=0;j<20;j++){
   const a=.035-.084*j
   const at=(t,f)=>{
    const r=3.7+.70*f,h=5.08+.69*f
    return new V(Math.sin(t)*r,Math.cos(t)*r+h,z0+.36-.17*f)
   }
   const pts=[at(a,.84),at(a-.032,.53),at(a,.19)]
   for(let j=0;j<2;j++){
    const p=pts[j],q=pts[j+1],mid=new V().lerpVectors(p,q,.5),d=new V().subVectors(q,p)
    append(new T.BoxGeometry(.087,d.length()+.028,.04).applyQuaternion(new T.Quaternion().setFromUnitVectors(Y,d.normalize())).translate(mid.x,mid.y,mid.z),0x3a4851)
   }
  }
  // Small metal saddle where the thin lower band contacts the plinth.
  box(0,1.267,z0,1.56,.08,.78,0x87929a,paint)
  append(new T.SphereGeometry(.976,48,28).translate(.04,2.208,2.14),0xbfc6ce)
 }
 for(const data of [paint,stone]){
  if(!data.f.length)continue
  const geo=new T.BufferGeometry()
  for(const [a,b] of [['position','p'],['normal','n'],['color','c']])geo.setAttribute(a,new T.Float32BufferAttribute(data[b],3))
  geo.setIndex(data.f);geo.computeBoundingSphere()
  const hard=data===paint
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:hard?.255:.53,metalness:hard?.23:.06}))
  mesh.name=label+(hard?' · 金属构件':' · 石座与铭牌')
  mesh.castShadow=mesh.receiveShadow=true
  local.add(mesh)
 }
}
