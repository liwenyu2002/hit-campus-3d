// Cells contain indices into the original instance buffers, never copies of
// the mesh. Use conservative bounds so a branch over a cell edge survives.
import * as T from 'three'

export function instanceCells(bounds){
 const n=bounds.length/4
 if(n<32)return null
 const groups=new Map()
 for(let j=0;j<n;j++){
  const k=j*4,x=bounds[k],y=bounds[k+1],z=bounds[k+2],r=bounds[k+3]+.65
  const key=Math.floor(x/48)+65536*Math.floor(z/48)
  let c=groups.get(key)
  if(!c)groups.set(key,c={rows:[],lo:x,hi:x,bottom:y,top:y,left:z,right:z})
  c.rows.push(j)
  c.lo=Math.min(c.lo,x-r);c.hi=Math.max(c.hi,x+r)
  c.bottom=Math.min(c.bottom,y-r);c.top=Math.max(c.top,y+r)
  c.left=Math.min(c.left,z-r);c.right=Math.max(c.right,z+r)
 }
 if(groups.size===1)return null
 const cells=[]
 for(const c of groups.values()){
  const x=(c.lo+c.hi)/2,y=(c.bottom+c.top)/2,z=(c.left+c.right)/2
  cells.push({rows:Int32Array.from(c.rows),x,y,z,w:c.hi-x,h:c.top-y,d:c.right-z})
 }
 return cells
}

// -1 outside, 0 fully inside. Test individual rows against crossing planes only.
export function planeMask(planes,x,y,z,w,h,d){
 let mask=0
 for(let i=0;i<6;i++){
  const p=planes[i],a=p.normal
  const radius=Math.abs(a.x)*w+Math.abs(a.y)*h+Math.abs(a.z)*d
  const distance=x*a.x+y*a.y+z*a.z+p.constant
  if(distance< -radius)return -1
  if(distance<radius)mask|=1<<i
 }
 return mask
}

// Pavement, rooflines and kerbs are already spatially ordered. Cache contiguous
// packets of triangles to retain that exact order even along coplanar seams.
// The original attributes are shared, including normals, UVs and class IDs.
const packets=new WeakMap()
const stride=384,batch=16

// Keep each parent in index order. Enclose the padded children, adding 1 mm
// for rounding at grazing angles, so a rejected range cannot cut a seam.
function enclose(children,start,end){
 let x=Infinity,y=x,z=x,X=-x,Y=X,Z=X
 for(let j=start;j<end;j++){
  const b=children[j]
  x=Math.min(x,b.x-b.w);X=Math.max(X,b.x+b.w)
  y=Math.min(y,b.y-b.h);Y=Math.max(Y,b.y+b.h)
  z=Math.min(z,b.z-b.d);Z=Math.max(Z,b.z+b.d)
 }
 return {x:(X+x)*.5,y:(Y+y)*.5,z:(Z+z)*.5,w:(X-x)*.5+.001,
  h:(Y-y)*.5+.001,d:(Z-z)*.5+.001}
}

// Only the planes that cross the parent can reject a child.
function outside(planes,mask,b,tx,ty,tz){
 // Visit the lowest set bit, then clear it. Most pages cross one plane.
 for(;mask;mask&=mask-1){
  const p=planes[31-Math.clz32(mask&-mask)],a=p.normal
  const distance=(b.x+tx)*a.x+(b.y+ty)*a.y+(b.z+tz)*a.z+p.constant
  const radius=Math.abs(a.x)*b.w+Math.abs(a.y)*b.h+Math.abs(a.z)*b.d
  if(distance< -radius)return true
 }
 return false
}

export function preparePackets(g,owner){
 if(packets.has(owner)||!g.index||g.index.count<18000||g.groups.length||
    g.drawRange.start||g.drawRange.count<g.index.count||g.morphAttributes.position)return
 const p=g.attributes.position
 if(!p||p.itemSize!==3||p.isInterleavedBufferAttribute||p.normalized)return
 if(!g.boundingBox)g.computeBoundingBox()
 const a=g.boundingBox.min,b=g.boundingBox.max
 if(b.x-a.x<92&&b.z-a.z<92)return
 const src=g.index.array,v=p.array,blocks=[]
 for(let start=0;start<src.length;start+=stride){
  const end=Math.min(start+stride,src.length)
  let X=-Infinity,Y=X,Z=X,x=Infinity,y=x,z=x
  for(let i=start;i<end;i++){
   const j=src[i]*3
   x=Math.min(x,v[j]);X=Math.max(X,v[j])
   y=Math.min(y,v[j+1]);Y=Math.max(Y,v[j+1])
   z=Math.min(z,v[j+2]);Z=Math.max(Z,v[j+2])
  }
  blocks.push({x:(X+x)*.5,y:(Y+y)*.5,z:(Z+z)*.5,w:(X-x)*.5+.1,
   h:(Y-y)*.5+20,d:(Z-z)*.5+.1,end})
 }
 const pages=[]
 for(let i=0;i<blocks.length;i+=batch){
  pages.push(enclose(blocks,i,Math.min(i+batch,blocks.length)))
 }
 const bounds=enclose(pages,0,pages.length)
 // Reuse the resident index buffer. Re-uploading indices mid-flight can
 // serialize GPU and CPU work, especially on integrated GPUs.
 const alt=new T.BufferGeometry()
 alt.attributes=g.attributes;alt.boundingSphere=g.boundingSphere;alt.boundingBox=g.boundingBox
 alt.setIndex(g.index)
 packets.set(owner,{blocks,pages,bounds,alt,g,materials:[owner.material]})
 g.addEventListener('dispose',()=>{alt.dispose();packets.delete(owner)})
}
export function visiblePackets(g,planes,matrix,owner){
 const rec=packets.get(owner)
 if(rec?.g!==g||rec.materials[0]!==owner.material)return null
 const m=matrix.elements
 if(m[0]!==1||m[5]!==1||m[10]!==1||m[1]||m[2]||m[4]||m[6]||m[8]||m[9])return null
 const {blocks,pages,bounds:b,alt}=rec,tx=m[12],ty=m[13],tz=m[14]
 const mask=planeMask(planes,b.x+tx,b.y+ty,b.z+tz,b.w,b.h,b.d)
 alt.groups.length=0
 if(!mask)return null
 if(mask===-1)return rec
 let start=-1,end=0
 for(let i=0;i<pages.length;i++){
  const q=pages[i],cross=planeMask(planes,q.x+tx,q.y+ty,q.z+tz,q.w,q.h,q.d)
  if(cross===-1)continue
  // A fully visible page contributes one contiguous range.
  const limit=Math.min((i+1)*batch,blocks.length),step=cross?1:batch
  for(let j=i*batch;j<limit;j+=step){
   if(cross&&outside(planes,cross,blocks[j],tx,ty,tz))continue
   const prev=j*stride
   // Merge short gaps to keep draw submission cheaper than the saved work.
   if(start<0)start=prev
   else if(prev-end>=12288&&alt.groups.length<5){
    alt.addGroup(start,end-start,0);start=prev
   }
   end=blocks[cross?j:limit-1].end
  }
 }
 if(start===0&&end===g.index.count&&!alt.groups.length)return null
 if(start>=0)alt.addGroup(start,end-start,0)
 return rec
}
