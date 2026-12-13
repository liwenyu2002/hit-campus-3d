// The second outdoor exhibit in the museum garden is a fixed painted silhouette.
// The view from the end of the terrace establishes the two parallel rows.
// https://dimg04.c-ctrip.com/images/1mh5i12000gdwmo9p90B7_W_640_10000.jpg
export function court41(T,root,i){
 if(i!==2||root.getObjectByName('卧震苍穹 · 后排展台'))return
 const stage=new T.Group()
 stage.name='卧震苍穹 · 后排展台'
 stage.position.set(328,0,-221);stage.rotation.y=.94;root.add(stage)
 const paint=(color,m=.06,r=.57)=>new T.MeshStandardMaterial({color,metalness:m,roughness:r})
 const granite=paint(0xafa99d),aluminium=paint(0x8e9399,.38,.4),edge=paint(0x646564),plaster=paint(0xe0dfd6)
 const boxes=new Map()
 function box(m,...v){if(!boxes.has(m))boxes.set(m,[]);boxes.get(m).push(v)}
 box(granite,0,1.02,-3.93,37,2.04,2.5)
 box(edge,0,2.05,-3.93,37,.036,2.5)
 box(granite,0,2.109,-3.946,37.06,.082,2.52)
 for(let j=-18;j<=18;j+=2)box(edge,j,1.025,-5.187,.018,1.956,.018)
 for(let j=0;j<122;j++)box(aluminium,-18.45+j*.3048,2.612,-5.067,.036,.944,.036)
 for(const y of [2.26,3.09])box(aluminium,0,y,-5.067,36.96,.051,.051)
 for(const x of [-18.43,18.43]){
  box(aluminium,x,3.09,-3.748,.049,.051,2.7)
  box(aluminium,x,3.09,1.45,.049,.051,2.46)
  for(let j=0;j<25;j++)if(j<9||j>16)box(aluminium,x,2.61,-4.83+j*.302,.036,.956,.036)
 }
 for(const x of [-10,-.6,9.2]){
  box(granite,x,2.515,-2.99,1.19,.75,1.99)
  box(edge,x,2.919,-2.99,1.3,.067,2.02)
 }
 // One continuous closed surface with painted colour fields, no interior.
 const outline=[[-16.7,0],[-16.64,.67],[-16.52,1.02],[-15.7,1.06],[-12.2,1.055],[3.45,1.028],[6.66,.957],[8.69,.863],[10.55,.677],[13.65,.168],[13.94,0]]
 const vertices=[],colors=[],index=[],n=36
 for(let j=0;j<outline.length;j++)for(let k=0;k<=n;k++){
  const [u,r]=outline[j],theta=k*Math.PI*2/n,id=vertices.length/3
  vertices.push(u,3.868+r*Math.sin(theta),-3.017+r*Math.cos(theta))
  const col=new T.Color(j<2?0x45484c:j<8?0xdddcd3:0xcbc8bd)
  colors.push(col.r,col.g,col.b)
  if(j&&k)index.push(id-n-2,id-1,id,id-n-2,id,id-n-1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(index);geo.computeVertexNormals()
 plaster.vertexColors=true;plaster.color.setHex(0xffffff)
 const o=new T.Mesh(geo,plaster)
 o.castShadow=o.receiveShadow=true;stage.add(o)
 // Paved edges, stair flight and green return on the short end of the terrace.
 const stone=paint(0xb4b0a5),grass=paint(0x617841),trim=paint(0xc1c1b5)
 for(const sign of [-1,1]){
  for(let k=0;k<12;k++){
   const height=(12-k)*2.15/12
   box(stone,sign*(18.64+k*.337),height*.5,-1.1,.338,height,2.4)
   box(trim,sign*(18.72+k*.337),height-.026,-1.1,.148,.044,2.45)
   for(const z of [.128,-2.33])box(aluminium,sign*(18.65+k*.337),height+.4,z,.036,.87,.036)
  }
  const slope=Math.atan2(2.15,4.044)
  for(const z of [.128,-2.33]){
   const rail=new T.Mesh(new T.BoxGeometry(4.625,.062,.062),aluminium)
   rail.position.set(sign*20.52,1.98,z);rail.rotation.z=-sign*slope;stage.add(rail)
  }
  for(const [z,w] of [[-3.764,2.74],[1.427,2.52]]){
   const bank=new T.Mesh(new T.BoxGeometry(4.55,.09,w),grass)
   bank.position.set(sign*20.49,1.05,z);bank.rotation.z=-sign*slope;bank.receiveShadow=true;stage.add(bank)
   const end=new T.BufferGeometry(),v=[]
   for(const side of [-1,1]){
    const a=z+side*w/2
    v.push(18.48*sign,.02,a,18.48*sign,2.12,a,22.5*sign,.02,a)
   }
   end.setAttribute('position',new T.Float32BufferAttribute(v,3));end.computeVertexNormals()
   const sideMat=stone.clone();sideMat.side=T.DoubleSide
   const fill=new T.Mesh(end,sideMat);fill.receiveShadow=true;stage.add(fill)
  }
 }
 const unit=new T.BoxGeometry(),m=new T.Object3D()
 for(const [mat,rows] of boxes){
  const inst=new T.InstancedMesh(unit,mat,rows.length)
  rows.forEach(([x,y,z,w,h,d],j)=>{m.position.set(x,y,z);m.scale.set(w,h,d);m.updateMatrix();inst.setMatrixAt(j,m.matrix)})
  inst.receiveShadow=inst.castShadow=true;stage.add(inst)
 }
}

// The existing ground raster ends at the front terrace. Match the new short stair flights.
export function courtLevel41(x,z){
 if(Math.abs(x-328)>19||Math.abs(z+221)>23)return null
 const c=Math.cos(.94),s=Math.sin(.94)
 const u=Math.abs((x-328)*c-(z+221)*s),v=(x-328)*s+(z+221)*c
 if(v< -5.24||v>2.68||u>22.544)return null
 if(u>=17.74&&v> -2.06&&v< -.11){
  const step=Math.max(0,Math.min(12,Math.floor((u-18.47)/.337)))
  return 101+Math.round((12-step)*2.15*50/12)
 }
 return (v< -2.38||u>=18.26)?0:null
}
