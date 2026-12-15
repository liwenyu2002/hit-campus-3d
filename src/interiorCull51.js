import {planeMask} from './chunks48.js'

// Only static, opaque room meshes with the standard position transform.
// Keep the original buffers and order. The room, windows and door openings
// remain visible for as long as any of their triangles can be in view.
const rooms=new WeakMap()
const target=/^(主楼 · 校训厅|土木楼 · 入口|明德楼 · 中厅|博物馆 · 木门斗|体育馆 · 折顶|二校区图书馆 · 风斗|序厅、环廊|地下大厅与球馆|六间球馆|冰上运动馆 · 场边|健身区 · 训练)/
const step=3*128

// Enclose the bilinear surface over a rectangle, including every cell edge.
function terrainRange(i,b,relief){
 const {min:a,max:c}=b,offset=i===2?10:0
 const next=x=>offset+20*(1+Math.floor((x-offset)/20))
 let lo=Infinity,hi=-Infinity
 for(let x=a.x;;x=Math.min(c.x,next(x))){
  for(let z=a.z;;z=Math.min(c.z,next(z))){
   const y=relief(i,x,z)
   lo=Math.min(lo,y);hi=Math.max(hi,y)
   if(z>=c.z)break
  }
  if(x>=c.x)break
 }
 b.min.y+=lo;b.max.y+=hi
 b.expandByScalar(.1)
}

export function interiorCull51(T,root,i,relief){
 if(rooms.has(root))return
 const list=[]
 rooms.set(root,list)
 root.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||o.children.length||o.castShadow||!target.test(o.name))return
  const g=o.geometry,mat=o.material,idx=g.index?.array,p=g.attributes.position
  if(!mat.isMeshBasicMaterial||mat.transparent||!idx||idx.length<18000||g.groups.length||
     g.drawRange.start||g.drawRange.count<idx.length||!p||p.isInterleavedBufferAttribute||p.normalized||p.itemSize!==3)return
  o.updateWorldMatrix(true,false)
  const matrix=o.matrixWorld.clone(),blocks=[],total=new T.Box3(),v=p.array
  for(let start=0;start<idx.length;start+=step){
   let x=Infinity,y=x,z=x,X=-x,Y=X,Z=X
   const end=Math.min(start+step,idx.length)
   for(let j=start;j<end;j++){
    const k=3*idx[j]
    x=Math.min(x,v[k]);X=Math.max(X,v[k])
    y=Math.min(y,v[k+1]);Y=Math.max(Y,v[k+1])
    z=Math.min(z,v[k+2]);Z=Math.max(Z,v[k+2])
   }
   const box=new T.Box3(new T.Vector3(x,y,z),new T.Vector3(X,Y,Z)).applyMatrix4(matrix)
   terrainRange(i,box,relief)
   blocks.push(box);total.union(box)
  }
  const alt=new T.BufferGeometry()
  alt.attributes=g.attributes;alt.boundingSphere=g.boundingSphere;alt.boundingBox=g.boundingBox
  alt.setIndex(g.index)
  const rec={o,geometry:g,material48:mat}
  list.push({o,matrix,blocks,total,n:idx.length,g,rec,alt,material:[mat]})
  g.addEventListener('dispose',()=>alt.dispose())
 })
}

function outside(planes,mask,base,b){
 const lo=b.min,hi=b.max
 for(;mask;mask&=mask-1){
  const p=planes[31-Math.clz32(mask&-mask)],a=p.normal
  if(a.x*(a.x>0?hi.x:lo.x)+a.y*((a.y>0?hi.y:lo.y)-base)+a.z*(a.z>0?hi.z:lo.z)+p.constant<0)return true
 }
 return false
}

// Called after the normal LOD traversal, only for the active survey.
// The ordinary viewer restore pass reinstates the original mesh and material.
export function clipInteriors51(root,planes,base,restore){
 const list=rooms.get(root)
 if(!list)return
 outer:for(const {o,matrix,blocks,total,n,g,rec,alt,material} of list){
  if(o.geometry!==g||o.material!==material[0]||!matrix.equals(o.matrixWorld)||g.drawRange.start||g.drawRange.count<n)continue
  for(let p=o;p;p=p.parent)if(!p.visible)continue outer
  const a=total.min,b=total.max
  const mask=planeMask(planes,(a.x+b.x)*.5,(a.y+b.y)*.5-base,(a.z+b.z)*.5,
   (b.x-a.x)*.5,(b.y-a.y)*.5,(b.z-a.z)*.5)
  if(!mask)continue
  if(mask===-1){
   o.visible=false;restore.push(rec);continue
  }
  let start=-1,end=0
  alt.groups.length=0
  for(let j=0;j<blocks.length;j++){
   if(outside(planes,mask,base,blocks[j]))continue
   const from=j*step
   if(start<0)start=from
   // Leave small gaps in the draw. At most two extra submissions per room.
   else if(from-end>=12288&&alt.groups.length<2){
    alt.addGroup(start,end-start,0);start=from
   }
   end=Math.min(n,from+step)
  }
  if(start===0&&end===n&&!alt.groups.length)continue
  restore.push(rec)
  if(start<0){o.visible=false;continue}
  alt.addGroup(start,end-start,0)
  o.geometry=alt;o.material=material
 }
}
