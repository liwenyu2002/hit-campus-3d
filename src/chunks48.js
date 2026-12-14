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
export function preparePackets(g,owner){
 if(packets.has(owner)||!g.index||g.index.count<18000||g.groups.length||
    g.drawRange.start||g.drawRange.count<g.index.count||g.morphAttributes.position)return
 const p=g.attributes.position
 if(!p||p.itemSize!==3||p.isInterleavedBufferAttribute||p.normalized)return
 if(!g.boundingBox)g.computeBoundingBox()
 const a=g.boundingBox.min,b=g.boundingBox.max
 if(b.x-a.x<92&&b.z-a.z<92)return
 const src=g.index.array,v=p.array,blocks=[]
 for(let start=0;start<src.length;start+=384){
  const end=Math.min(start+384,src.length)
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
 // Reuse the resident index buffer. Re-uploading indices mid-flight can
 // serialize GPU and CPU work, especially on integrated GPUs.
 const alt=new T.BufferGeometry()
 alt.attributes=g.attributes;alt.boundingSphere=g.boundingSphere;alt.boundingBox=g.boundingBox
 alt.setIndex(g.index)
 packets.set(owner,{blocks,alt,g,materials:[owner.material]})
 g.addEventListener('dispose',()=>{alt.dispose();packets.delete(owner)})
}
export function visiblePackets(g,planes,matrix,owner){
 const rec=packets.get(owner)
 if(rec?.g!==g||rec.materials[0]!==owner.material)return null
 const m=matrix.elements
 if(m[0]!==1||m[5]!==1||m[10]!==1||m[1]||m[2]||m[4]||m[6]||m[8]||m[9])return null
 const {blocks,alt}=rec
 let start=-1,end=0,prev=0
 alt.clearGroups()
 for(const b of blocks){
  if(planeMask(planes,b.x+m[12],b.y+m[13],b.z+m[14],b.w,b.h,b.d)!==-1){
   // Merge short gaps to keep draw submission cheaper than the saved work.
   if(start<0)start=prev
   else if(prev-end>=12288&&alt.groups.length<5){
    alt.addGroup(start,end-start,0);start=prev
   }
   end=b.end
  }
  prev=b.end
 }
 if(start===0&&end===prev&&!alt.groups.length)return null
 if(start>=0)alt.addGroup(start,end-start,0)
 return rec
}
