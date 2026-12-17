import {separateFinishes} from './joints.js'
import {architecture,classify} from './materials.js'
import * as T from 'three'
import {landscape} from './terrain.js'
import {enclose} from '../perimeter.js'
import {plant} from './grove.js'
import {facade} from './facade.js'

// Geometry is batched in local cells. Only the visible cells go through the
// renderer, and the walk solver queries the smaller collision grid below.
export function spatial(){
 const cells=new Map(),key=(x,z)=>Math.floor(x/16)+Math.floor(z/16)*65536
 function add(x,z,w,d,lo,hi,a,level,wall=false){
  const c=Math.cos(a),s=Math.sin(a),b={x,z,w:Math.abs(w)*.5,d:Math.abs(d)*.5,lo,hi,c,s,level,wall}
  const rx=Math.abs(c)*b.w+Math.abs(s)*b.d+.5,rz=Math.abs(s)*b.w+Math.abs(c)*b.d+.5
  for(let i=Math.floor((x-rx)/16);i<=Math.floor((x+rx)/16);i++)
   for(let j=Math.floor((z-rz)/16);j<=Math.floor((z+rz)/16);j++){
    const id=i+65536*j
    if(!cells.has(id))cells.set(id,[])
    cells.get(id).push(b)
   }
 }
 const empty=[]
 function contains(b,x,z,r){
  const u=x-b.x,v=z-b.z
  return Math.abs(u*b.c-v*b.s)<b.w+r&&Math.abs(v*b.c+u*b.s)<b.d+r
 }
 function floor(x,z,ref,h){
  for(const b of cells.get(key(x,z))||empty){
   if(b.level&&b.hi>h&&b.hi<=ref+.47&&contains(b,x,z,.025))h=b.hi
  }
  return h
 }
 function blocked(x,y,z,r=.22){
  for(const b of cells.get(key(x,z))||empty){
   if(!b.level&&y+.16>b.lo&&y-1.42<b.hi&&contains(b,x,z,r))return b
  }
  return null
 }
 return {add,floor,blocked}
}

export function buildKit(root,region,build){
 const mapBlocks=[],groundBlocks=[]
 const batches=new Map(),geometry=new Map(),collisions=spatial(),windows=[],signs=[],roads=[],trees=[],lamps=[],stops=[]
 const m=new T.Matrix4(),v=new T.Vector3(),u=new T.Vector3(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),tint=new T.Color()
 const poly={p:[],i:[],c:[]}
 let bounds,color
 function submit(kind,x,y,z,w,h,d,c,rotation=0,finish){
  if(!w||!h||!d)return
  if(!Number.isFinite(x+y+z+w+h+d))throw new Error('区域坐标异常 '+kind+' '+[x,y,z])
  const id=kind==='box'?kind+':'+Math.floor(x/184)+':'+Math.floor(z/184):kind
  let batch=batches.get(id)
  if(!batch){batch={kind,matrices:[],colors:[],finishes:[]};batches.set(id,batch)}
  const spin=typeof rotation==='number'?q.setFromAxisAngle(up,rotation):rotation
  m.compose(v.set(x,y,z),spin,u.set(Math.abs(w),Math.abs(h),Math.abs(d)))
  batch.matrices.push(...m.elements)
  tint.set(c??'#b4b1a9').toArray(batch.colors,batch.colors.length)
  batch.finishes.push(finish??classify(kind,tint,Math.abs(w),Math.abs(h),Math.abs(d)))
 }
 function cylinder(top,bot,n){
  n=Math.min(96,Math.max(3,Math.round(n)))
  const scale=Math.max(top,bot,.00001),t=top/scale,b=bot/scale
  const key='tube/'+n+'/'+Math.round(t*100)+'/'+Math.round(b*100)
  if(!geometry.has(key))geometry.set(key,new T.CylinderGeometry(t,b,1,n))
  return key
 }
 geometry.set('box',new T.BoxGeometry(1,1,1))
 geometry.set('orb',new T.SphereGeometry(1,12,8))
 const k={
  terrain(fn,extent,shade){k.h=fn;bounds=extent;color=shade},
  h:()=>0,
  box(x,y,z,w,h,d,c,a=0,finish){submit('box',x,y,z,w,h,d,c,a,finish)},
  cyl(x,y,z,t,b,h,c,n=16){const r=Math.max(t,b);submit(cylinder(t,b,n),x,y,z,r,h,r,c)},
  ball(x,y,z,w,h,d,c){submit('orb',x,y,z,w,h,d,c)},
  beam(a,b,r,c,n=8){
   v.fromArray(b).sub(u.fromArray(a))
   const len=v.length()
   if(len<.00001)return
   q.setFromUnitVectors(up,v.normalize())
   submit(cylinder(1,1,n),(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,len,r,c,q)
  },
  mesh(obj){root.add(obj);return obj},
  poly(points,y,c){
   if(points.length<3)return
   const outline=points.map(([x,z])=>new T.Vector2(x,z)),base=poly.p.length/3
   const faces=T.ShapeUtils.triangulateShape(outline,[])
   tint.set(c)
   for(const p of outline){poly.p.push(p.x,y,p.y);poly.c.push(tint.r,tint.g,tint.b)}
   for(const [a,b,d] of faces)poly.i.push(base+a,base+d,base+b)
  },
  road(p,w,c,offset=.045){if(p.length>1&&w>0)roads.push([p,w,c,offset])},
  tree(x,z,h=8,type='leaf'){trees.push([x,z,h,type])},
  lamp(x,z,h=5){lamps.push([x,z,h])},
  sign(...a){signs.push(a)},windows(...a){windows.push(a)},
  block(x,z,w,d,lo,hi,a=0){if(w*d>25&&hi-lo>2.8){
    mapBlocks.push([x,z,w,d,a])
    if(lo<k.h(x,z)+3.6)groundBlocks.push([x,z,w,d,a])
   }
   collisions.add(x,z,w,d,Math.min(lo,hi),Math.max(lo,hi),a,false)},
  floor(x,z,w,d,h,a=0){collisions.add(x,z,w,d,h,h,a,true)},
  stop(name,eye,target,note=''){stops.push({name,eye,target,note})}
 }
 build(k)
 if(!bounds||!stops.length)throw Error('缺少场地或起始机位')
 const surface=root.userData.surface=landscape(k,root,bounds,color,roads,region,groundBlocks,trees)
 enclose(T,root,region,surface,collisions)
 // Keep stems off the coping. Check the actual sloped terrain, not sea level.
 for(let j=trees.length-1;j>=0;j--){
  const [x,z]=trees[j],hit=collisions.blocked(x,surface(x,z)+1.2,z,.29)
  if(hit?.wall)trees.splice(j,1)
 }
 for(const [x,z,height] of trees){const w=Math.min(.42,height*.025);k.block(x,z,w,w,surface(x,z),surface(x,z)+height*.48)}
 const [name,x,z,a,b]={
  wh:['南门西侧 · 威海围墙',-54,384,-9,376.5],
  sz:['平山二路 · 深圳围墙',857,1297,885,1290],
  sim:['智谷大街 · 松北围墙',226.51,-32.16,222.08,-63.2]
 }[region]
 k.stop(name,[x,surface(x,z)+1.73,z],[a,surface(a,b)+(region==='wh'?3.4:2.1),b],
  '沿临街一侧可步行至校门。墙线参考公开地图，未拍到的墙段、材质和柱距为估计。')
 plant(k,root,trees,lamps,region)
 facade(k,root,windows,signs,region)
 separateFinishes(batches)
 const material=architecture()
 for(const {kind,matrices,colors,finishes} of batches.values()){
  const geo=geometry.get(kind).clone()
  geo.setAttribute('surfaceType',new T.InstancedBufferAttribute(new Uint8Array(finishes),1))
  const mesh=new T.InstancedMesh(geo,material,matrices.length/16)
  mesh.instanceMatrix.array.set(matrices)
  mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(colors),3)
  mesh.castShadow=mesh.receiveShadow=true
  root.add(mesh)
 }
 if(poly.i.length){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(poly.p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(poly.c,3))
  g.setIndex(poly.i);g.computeVertexNormals()
  const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-.42,polygonOffsetUnits:-1}))
  m.receiveShadow=true;root.add(m)
 }
 const floor=(x,z,ref=Infinity)=>collisions.floor(x,z,ref,surface(x,z)+.045)
 return {stops,mapBlocks,roads,bounds,floor,blocked:collisions.blocked,surface,counts:{trees:trees.length,roads:roads.length,windows:windows.length,signs:signs.length}}
}
