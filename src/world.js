import * as T from 'three'

// District surveys use different local origins, the same metre scale, and the
// same axes. Keep both surveys in one fixed frame, including their scenery.
// Shift only the common parent when the navigation chart changes. This keeps
// the precision of the existing local collision grids and depth buffers.
export const east=1350, north=1070
export const dx=(i,j)=>(i-j)*east/2, dz=(i,j)=>(j-i)*north/2
export const basis=[0,1,2].map(()=>({value:new T.Vector3()}))
export const joined=new T.Group()
joined.name='一校区与科学园'
export const contains=(n,x,z)=>n&&x>=n.x&&x<n.x+n.w&&z>=n.z&&z<n.z+n.h
export function positionDistrict(obj,i){
 if(i===1)return
 obj.userData.survey=i
 obj.position.set(dx(i,0),0,dz(i,0))
 if(obj.parent!==joined)joined.add(obj)
}
export function orient(i){
 joined.position.set(dx(0,i),0,dz(0,i))
 for(const j of [0,2])basis[j].value.set(dx(j,i),0,dz(j,i))
 joined.updateMatrixWorld(true)
}
// Collision checks outside either survey cover only the airspace over the
// intervening street blocks. Use the same building outlines as the renderer.
const key=(x,z)=>Math.floor(x/32)+256*Math.floor(z/32)
const boundary=[new Map(),null,new Map()]
export function cityHeights(i,blocks){
 const cells=boundary[i]
 if(!cells)return
 cells.clear()
 for(const [h,,, , ,ring] of blocks){
  const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1])
  const a=Math.floor((Math.min(...xs)-1)/32),b=Math.floor((Math.max(...xs)+1)/32)
  const c=Math.floor((Math.min(...zs)-1)/32),d=Math.floor((Math.max(...zs)+1)/32)
  for(let u=a;u<=b;u++)for(let v=c;v<=d;v++){
   const cell=u+256*v
   if(!cells.has(cell))cells.set(cell,[])
   cells.get(cell).push([h,ring])
  }
 }
}
export function passageFloor(i,x,z,town){
 const X=x+dx(i,0),Z=z+dz(i,0)
 if(X< -905||X>1963||Z< -1605||Z>139||
    Z< -865-Math.max(0,X+230)*.72||Z>139-Math.max(X-590,0)*.54)return Infinity
 let h=12
 if(town)for(const j of [0,2]){
  const u=X-dx(j,0),v=Z-dz(j,0),blocks=boundary[j].get(key(u,v))
  if(!blocks)continue
  for(const [height,ring] of blocks){
   if(height+2<h)continue
   let inside=false
   for(let k=0,l=ring.length-1;k<ring.length;l=k++){
    const [a,b]=ring[l],[c,d]=ring[k]
    if((v<b)!==(v<d)&&u<(c-a)*(v-b)/(d-b)+a)inside=!inside
    const s=c-a,t=d-b,q=T.MathUtils.clamp(((u-a)*s+(v-b)*t)/(s*s+t*t||1),0,1)
    if((u-a-q*s)**2+(v-b-q*t)**2<1){inside=true;break}
   }
   if(inside)h=height+2
  }
 }
 return h
}

// Cache the distant instance variants once. Near meshes always retain their
// source buffers. Give the two campuses a single frustum and shadow pass.
const records=new WeakMap()
export function distant(root,far,choose){
 if(!root)return
 let state=records.get(root)
 if(!state&&!far)return
 if(!state){
  const edits=[]
  root.traverse(o=>{
   if(o.userData.clusters||o.userData.bays||o.userData.mobileCar||/散热器|空调|花盆|窗台植株|道路 · 铸铁|落叶|小花丛/.test(o.name)){
    edits.push([o,null]);return
   }
   const g=o.geometry
   if(!o.isInstancedMesh||!g.index||g.index.count<48)return
   const kind=o.material.name.startsWith('枝叶')?'leaf':o.userData.treeStyle!==undefined||o.userData.roadTrees?'trunk':/窗|弧玻/.test(o.name)?'window':'part'
   const alt=choose(g,kind,3)
   if(alt!==g)edits.push([o,g,alt])
  })
  state={far:false,edits};records.set(root,state)
 }
 if(state.far===far)return
 state.far=far
 for(const [o,original,low] of state.edits){
  if(original)o.geometry=far?low:original
  else o.visible=!far
 }
}
