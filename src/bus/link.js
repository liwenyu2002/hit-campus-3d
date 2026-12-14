import {riparian,laneFinish49} from '../riverside.js'
import * as T from 'three'
const raw=[[827,-838.7],[831.5,-841.9],[841.32,-843.96],[872.638,-850.149],[881.309,-854.654],[888.762,-858.9],[893.332,-865.26],[897.605,-873.337],[900,-883.33],[908.805,-920.068],[911.235,-926.624],[914.172,-931.29],[918.681,-935.685],[931.865,-945.05]]
// OSM 674131964, XZ in district 0. A shared verge covers both scene transitions.
const done=new WeakMap()
let path=raw
for(let k=0;k<3;k++){
 const a=[path[0]]
 for(let j=1;j<path.length;j++){
  const p=path[j-1],q=path[j]
  for(const t of [.25,.75])a.push([p[0]*(1-t)+q[0]*t,p[1]*(1-t)+q[1]*t])
 }
 a.push(path.at(-1));path=a
}
let total=0
const seg=path.slice(1).map(([X,Z],j)=>{
 const [x,z]=path[j],L=Math.hypot(X-x,Z-z),s=total
 total+=L
 return {x,z,s,L,c:(X-x)/L,t:(Z-z)/L}
})
function at(s){
 let q=seg.find(p=>p.s+p.L>=s)||seg.at(-1),r=s-q.s
 let a=Math.atan2(q.t,q.c)
 for(let j=0;j<seg.length-1;j++){
  let p=seg[j],n=seg[j+1]
  if(s<p.s||s>n.s+n.L)continue
  let k=(s-n.s)/Math.min(p.L,n.L)
  if(Math.abs(k)<=.5){a=Math.atan2((.5-k)*p.t+(.5+k)*n.t,(.5-k)*p.c+(.5+k)*n.c);break}
 }
 return {x:q.x+r*q.c,z:q.z+r*q.t,c:Math.cos(a),t:Math.sin(a)}
}
export function linkProbe(i,x,z){
 if(i!==0&&i!==2)return null
 const X=x+(i?1350:0),Z=z-(i?1070:0)
 if(X<818||X>941||Z< -954||Z> -829)return null
 let best=Infinity,s=0,d=0
 for(const p of seg){
  const u=X-p.x,v=Z-p.z,r=u*p.c+v*p.t,k=Math.max(0,Math.min(p.L,r))
  const b=(u-p.c*k)**2+(v-p.t*k)**2
  if(b<best){best=b;s=p.s+k;d=v*p.c-u*p.t}
 }
 if(best>81||s<=.01||s>=total-.01)return null
 const r=Math.abs(d),edge=(X-900)*.23299-(Z+883.33)*.97251
 const change=i===0?edge>1.6:edge< -1.6,area=change?2-i:i
 return {s,d,y:r<3.66?.012:d< -5.57?.14:.13,walk:d> -7.29&&d<5.29,area,x:X-(area?1350:0),z:Z+(area?1070:0),change}
}
// The two district meshes share the same mip chain and GPU upload.
let surface
function paving(rng){
 if(surface)return surface
 // Linear grayscale detail.  Six staggered courses on each sidewalk,
 // asphalt aggregate and paired tyre wear. Mipmaps suppress distant shimmer.
 const W=1024,H=256,pixels=new Uint8Array(W*H*4)
 for(let j=0;j<W;j++){
  const d=Math.abs((j+.5)*18/W-9)
  const row=Math.floor((d-3.855)*6/1.715)
  const joint=((d-3.855)*6/1.715-row)<.054
  const track=Math.abs(Math.abs(d-1.73)-.81)
  const wear=1-.16*Math.max(0,1-track/.36)-.19*Math.max(0,1-(3.46-d)/.52)
  for(let k=0;k<H;k++){
   const n=rng()-.5,b=(k+16*(row&1))%256
   let f=.82+.19*n
   if(d<3.46)f=.758*wear+.285*n+.149*(rng()-.5)
   else if(d>=3.855&&d<5.57){
    const slab=(((row+11)*113+Math.floor(b/32)*79)%37)/37
    f=(.737+.152*slab+.135*n)*(joint||b%32===0?.65:1)
   }else if(d>5.57)f=.834+.26*n
   else if(d>=3.66&&k%64===0)f=.49
   const o=(k*W+j)*4
   pixels[o]=pixels[o+1]=pixels[o+2]=Math.min(255,Math.round(f*255))
   pixels[o+3]=255
  }
 }
 const map=new T.DataTexture(pixels,W,H)
 map.wrapT=T.RepeatWrapping;map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.anisotropy=4;map.needsUpdate=true
 surface=map
 return map
}
export function addLink(root,i){
 if(i!==0&&i!==2)return
 if(done.has(root))return done.get(root)
 const group=new T.Group()
 group.name='工大嘉园至科学园 · 衔接道路'
 // The previous edge of the district still carries a transverse curb.
 if(!i)root.traverse(o=>{
  if(!o.name?.includes('路缘石')||!o.geometry?.attributes?.position)return
  const g=o.geometry,p=g.attributes.position,ix=g.index?.array,keep=[]
  const tests=new Set()
  for(let j=0;j<p.count;j++){
   const x=p.getX(j),z=p.getZ(j)
   if(x<823||x>844||z< -852||z> -831)continue
   const q=linkProbe(0,x,z)
   if(q&&Math.abs(q.d)<5.62)tests.add(j)
  }
  if(!tests.size)return
  for(let j=0;j<(ix?ix.length:p.count);j+=3){
   const a=ix?ix[j]:j,b=ix?ix[j+1]:j+1,c=ix?ix[j+2]:j+2
   if(!tests.has(a)&&!tests.has(b)&&!tests.has(c))keep.push(a,b,c)
  }
  g.setIndex(keep)
 })
 const pos=[],col=[],uv=[],C=new T.Color()
 const point=(p,d,y)=>[p.x-p.t*d-(i?1350:0),y,p.z+p.c*d+(i?1070:0)]
 function tri(a,b,c,t,k=1){
  pos.push(...a,...b,...c);C.setHex(t).multiplyScalar(k)
  for(let j=0;j<3;j++)col.push(C.r,C.g,C.b)
 }
 let seed=42096
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function strip(a,b,r,y,R,Y,t,k=1){
  const p=point(a,r,y),q=point(b,r,y),u=point(a,R,Y),v=point(b,R,Y)
  // A single continuous texture unwrap follows the road around the bend.
  const x=.5+r/18,X=.5+R/18,z=a.s/4.896,Z=b.s/4.896
  if(R<r){
   tri(p,q,u,t,k);tri(q,v,u,t,k)
   uv.push(x,z,x,Z,X,z,x,Z,X,Z,X,z)
  }else{
   tri(p,u,q,t,k);tri(q,u,v,t,k)
   uv.push(x,z,X,z,x,Z,x,Z,X,z,X,Z)
  }
 }
 // Road, concrete drainage, narrow kerb, paired pavement and grass shoulders.
 let a={...at(0),s:0}
 for(let j=1;j<=Math.ceil(total*3);j++){
  const s=Math.min(total,j/3),p={...at(s),s}
  const rim=Math.min(...bridges34.map(b=>Math.abs((p.x-b.x)*b.t-(p.z-b.z)*b.c)-b.w))
  const ambient=1-.17*Math.min(1,Math.max(0,(2-rim)/4))
  strip(a,p,-3.46,.012,3.46,.012,0x636569,1.29*ambient)
  if(s>3&&s<total-2&&j%20<9)rng() // preserve the seeded pavement pattern
  for(const h of [-1,1]){
   strip(a,p,h*3.46,.012,h*3.66,.012,0x454749)
   strip(a,p,h*3.66,.012,h*3.66,.126,0x867f77)
   strip(a,p,h*3.66,.126,h*3.855,.132,0xb4afa4,j%3===0?.9:1)
   strip(a,p,h*3.855,.132,h*5.57,.13,0xa7a397,1.18)
   if(h<0)continue
   strip(a,p,h*5.57,.13,h*5.57,.038,0x887969)
   strip(a,p,h*5.57,.038,h*8.04,.022,0x74834d,1.16)
   strip(a,p,h*8.04,.022,h*8.89,-.18,0x6e794f)
  }
  a=p
 }
 detail34(group,i,root)
 const map=paving(rng)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.computeVertexNormals();g.computeBoundingSphere()
 const m=new T.Mesh(g,new T.MeshStandardMaterial({map,vertexColors:true,roughness:.87,side:T.DoubleSide}))
 m.name='衔接道路 · 行车道与步道'
 laneFinish49(m.material,total)
 m.receiveShadow=true;group.add(m)

 // Reuse each bark/crown pair once per species. Both sides of the campus
 // boundary generate the same world transforms, even on different devices.
 const species=new Map()
 for(const part of root.children){
  const id=part.userData.treeStyle
  if(!part.isInstancedMesh||(id!==1&&id!==2))continue
  if(!species.has(id))species.set(id,{parts:new Map(),poses:[]})
  species.get(id).parts.set(part.geometry.uuid,part)
 }
 seed=31579
 for(let s=11;s<total-11;s+=6.83)for(const h of [-1,1]){
  const p=at(s+rng()*2.18),d=h*(6.66+rng()*.55)
  const kind=species.get(rng()<.57?1:2)||species.get(1)||species.get(2)
  const w=.79+.227*rng(),angle=6.283*rng()
  const mat=new T.Matrix4().makeRotationY(angle)
  mat.scale(new T.Vector3(w,w*1.052,w))
  mat.setPosition(...point(p,d,.022))
  if(h<0)continue
  const [x,,z]=point(p,d,.022)
  if([-2.01,0,2.01].some(dx=>linkClearance(i,x+dx,z)))continue
  if(kind)kind.poses.push(mat)
 }
 // The bank photographed beside the railway is thick with deciduous trees.
 // Keep the crowns clear of the three elevated structures.
 for(const [x,z] of [[853,-870],[858,-872],[862,-875],[867,-877],[870,-884],
   [873,-894],[876,-903],[877,-910],[881,-918],[884,-927],[888,-933],
   [894,-945],[900,-950],[911,-961],[915,-965]]){
  const kind=species.get(rng()<.51?1:2)||species.get(1)||species.get(2)
  if(!kind)continue
  const w=.719+rng()*.39
  const mat=new T.Matrix4().makeRotationY(rng()*6.283)
  mat.scale(new T.Vector3(w,w*(.93+.23*rng()),w))
  mat.setPosition(x-(i?1350:0),-.157,z+(i?1070:0))
  kind.poses.push(mat)
 }
 for(const {parts,poses} of species.values())if(poses.length)for(const part of parts.values()){
  const tree=new T.InstancedMesh(part.geometry,part.material,poses.length)
  poses.forEach((mat,k)=>tree.setMatrixAt(k,mat))
  tree.name='衔接道路 · 行道树'
  tree.userData.roadTrees=true
  tree.receiveShadow=true;tree.castShadow=part.castShadow
  tree.computeBoundingSphere()
  group.add(tree)
 }
 root.add(group);done.set(root,group)
 return group
}

// The campus lane follows the right bank. The road and the railway cross
// above it. Measured axes from 937503657, 239854752, 101682541 / 438416198.
// The spans and piers are visual estimates, not surveyed engineering data.
const bridges34=[
 {x:830.66,z:-841.596,c:.0773,w:4.65,min:-149,max:111,flat0:-32,flat1:18,H:7.48,
  piers:[-103,-76,-49,-25,13,39,65],name:'文景头道街 · 马家沟桥'},
 {x:847.37,z:-845.157,c:.07536,w:2.94,min:-96,max:96,flat0:-27,flat1:15,H:6.89,
  piers:[-56,-39,-23,12,31,50],name:'滨绥铁路 · 马家沟桥',rail:true},
 {x:935.88,z:-947.853,c:.0192,w:9.65,min:-110,max:112,flat0:-35,flat1:23,H:7.88,
  piers:[-67,-38,20,47,71],name:'一匡街 · 一匡桥',twin:true}
]
for(const r of bridges34){
 r.t=Math.sqrt(1-r.c*r.c)
 r.pt=(u,v,y)=>[r.x+r.c*u+r.t*v,y,r.z+r.t*u-r.c*v]
}
let cover34
// The visible deck and its clearance use the very same sloping intervals.
// This avoids hiding an entire variable-height viaduct behind one prism.
function bridgesPlan34(add){
 let bins=new Map()
 const key=(x,z)=>x*1024+z
 function clearance(r,u,U,l,R,b,B,t,T){
  const x=r.pt(u,l,0),z=r.pt(U,R,0),w=r.pt(u,R,0),v=r.pt(U,l,0)
  const item={r,u,U,l,R,b,B,t,T}
  let x0=Math.floor(x[0]/5),x1=Math.floor(z[0]/5)
  let z0=Math.floor(w[2]/5),z1=Math.floor(v[2]/5)
  for(let a=x0;a<=x1;a++)for(let j=z0;j<=z1;j++){
   const h=key(a,j)
   if(!bins.has(h))bins.set(h,[])
   bins.get(h).push(item)
  }
 }
 for(const r of bridges34){
  const {w,H,min,max,flat0,flat1,twin,rail}=r
  const height=u=>{
   const q=Math.min(1,(u-min)/(flat0-min),(max-u)/(max-flat1))
   return .017+(H-.017)*q*(1.29-.29*q)
  }
  const pt=r.pt
  let emit=add?add(r):null
  const prism=(s,S,a,b,y,Y,h,k,tint,collide=false)=>{
   if(collide)clearance(r,s,S,a,b,y,Y,h,k)
   if(emit)emit(pt(s,a,y),pt(s,b,y),pt(S,a,Y),pt(S,b,Y),
                pt(s,a,h),pt(s,b,h),pt(S,a,k),pt(S,b,k),tint)
  }
  function part(s,S,a,b,low,top,tint,collide=false){
   prism(s,S,a,b,low,low,top,top,tint,collide)
  }
  // Flat centre spans, shallow curved approach profiles, dark steel
  // under the railway and concrete box girders below the streets.
  const cuts=[min,max,flat0,flat1,...r.piers]
  for(let j=min+4;j<max;j+=4)cuts.push(j)
  const steps=Array.from(new Set(cuts)).sort((a,b)=>a-b)
  for(let j=1;j<steps.length;j++){
   const s=steps[j-1],S=steps[j],a=height(s),b=height(S)
   const slab=(l,R,bottom,top,tint,block=false)=>prism(s,S,l,R,a+bottom,b+bottom,a+top,b+top,tint,block)
   const skin=rail?0x787979:0xb2afa7
   slab(-w,w,-.545,-.118,skin,true)
   slab(-w+.11,w-.11,-.118,0,rail?0x62615e:0x56585c,true)
   // A closed fill carries each low end down into the surrounding surface.
   if(S<=r.piers[0]||s>=r.piers.at(-1)){
    prism(s,S,-w+.32,w-.32,-.22,-.22,Math.max(-.12,a-.545),Math.max(-.12,b-.545),0x99968b,true)
   }else{
    for(const k of twin?[-1,1]:[0]){
     const v=k*4.75,half=rail?2.14:3.48
     if(rail){
      for(const h of [-1,1]){
       slab(h*1.68-.13,h*1.68+.13,-1.76,-.545,0x4d5958,true)
       slab(h*1.68-.272,h*1.68+.272,-1.84,-1.76,0x687373,true)
      }
     }else{
      slab(v-half,v+half,-1.406,-.545,0x908e84,true)
      slab(v-half+.38,v+half-.38,-1.65,-1.406,0x858681,true)
     }
    }
   }
   if(twin)slab(-.19,.19,0,.68,0xafa89b,true)
   for(const h of [-1,1]){
    const edge=(m,d,b,t,tint,solid=false)=>slab(m*h-d*.5,m*h+d*.5,b,t,tint,solid)
    edge(w-.143,.283,-.116,rail?.167:.533,rail?0x7b7770:0xb5b0a7,true)
    edge(w-.145,.288,-.318,-.266,rail?0x49514e:0x726f69)
    edge(w-.132,.139,rail?.944:.806,rail?1.018:.888,rail?0x637571:0x818584,true)
    edge(w-.132,.057,rail?.524:.654,rail?.575:.692,0x757e7d)
    if(!rail)edge(w-.495,.111,.003,.011,0xe5e2d7,true)
    if(rail){
     edge(.751,.099,.075,.233,0x604b3d,true)
     edge(.751,.132,.225,.258,0x8a8980,true)
    }
   }
   if(!rail&&!twin)slab(-.057,.057,.001,.009,0xd9b04d,true)
  }
  // Railing uprights, lane dashes and sleepers follow the same grade
  // as the individual deck panels, even around changes of gradient.
  for(let j=1;j<steps.length;j++){
   const s=steps[j-1],S=steps[j],a=height(s),b=height(S)
   const Y=x=>a+(x-s)/(S-s)*(b-a)
   const fill=(u,U,l,h,y,t,c,hit=false)=>prism(u,U,l,h,Y(u)+y,Y(U)+y,Y(u)+t,Y(U)+t,c,hit)
   const pitch=rail?1.7:2.36
   for(let u=Math.ceil(s/pitch)*pitch;u<S;u+=pitch)for(const h of [-1,1]){
    const d=h*(w-.139)
    fill(u-.05,u+.05,d-.044,d+.044,rail?.163:.526,rail?.994:.831,0x6e7776,true)
   }
   if(twin)for(let u=8*Math.floor(s/8);u<S;u+=8)if(u+3>s)
    for(const v of [-6.2,-3.15,3.15,6.2])
     fill(Math.max(u,s),Math.min(u+3,S),v-.055,v+.055,.001,.011,0xe5e2d5,true)
   if(rail)for(let u=.709*Math.ceil(s/.709);u<S;u+=.709){
    fill(u-.108,u+.108,-1.256,1.256,.003,.091,0x99978d,true)
   }
  }
  for(const s of r.piers){
   const y=height(s)-(rail?1.84:1.65)
   for(const side of twin?[-1,1]:[0]){
    const v=side*4.75,l=rail?2.14:3.53
    const col=rail?0x98968d:0xaba99f
    part(s-1.08,s+1.08,v-l,v+l,y-.932,y-.166,col,true)
    for(const k of [-1,1]){
     const d=v+k*(rail?1.68:2.12)
     part(s-.471,s+.471,d-.442,d+.442,y-.166,y-.043,0x545759,true)
     part(s-.553,s+.553,d-.477,d+.477,y-.043,y,0x8c8a81,true)
    }
    const e=rail?1.74:.961
    part(s-.823,s+.823,v-e,v+e,-.18,y-1.159,col,true)
    part(s-.917,s+.917,v-e-.198,v+e+.198,-.186,.293,0x817f75,true)
    part(s-.897,s+.897,v-e-.31,v+e+.31,y-1.159,y-.932,0xa4a39b,true)
   }
  }
  if(!rail)for(const s of r.piers){
   const y=height(s)
   // Short inset strips cover each bearing joint across the two kerbs.
   const k=(height(s+.11)-height(s-.11))/.22
   for(const u of [-.086,.027]){
    const e=u+.054
    prism(s+u,s+e,-w+.292,w-.292,y+u*k+.003,y+e*k+.003,y+u*k+.015,y+e*k+.015,0x393a36,true)
   }
  }
  if(rail)for(let s=-19.5;s<10;s+=3.51){
   part(s-.088,s+.088,-1.683,1.683,H-1.49,H-.666,0x535f61,true)
  }
 }
 cover34=bins
}
export function linkClearance(i,x,z){
 if(i!==0&&i!==2)return null
 if(i===2){x+=1350;z-=1070}
 if(x<808||x>952||z< -1061||z> -727)return null
 if(!cover34)bridgesPlan34()
 const candidates=cover34.get(Math.floor(x/5)*1024+Math.floor(z/5))
 if(!candidates)return null
 let bottom=Infinity,top=-Infinity
 for(const q of candidates){
  const {r,u,U,l,R,b,B,t,T}=q
  const X=x-r.x,Z=z-r.z,S=X*r.c+Z*r.t,D=X*r.t-Z*r.c
  if(S<u||S>U||D<l||D>R)continue
  const w=(S-u)/(U-u)
  bottom=Math.min(bottom,b+(B-b)*w)
  top=Math.max(top,t+(T-t)*w)
 }
 return top>0?{bottom:Math.max(bottom,0),top}:null
}

// Baked vertex colours plus a single repeating neutral texture keep the
// bridge stock and the railing in a small number of draw calls.
let grain34
function finish34(){
 if(grain34)return grain34
 const W=256,p=new Uint8Array(W*W*4)
 let seed=437280
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const wave=Array.from({length:W*W},()=>rand()-.5)
 for(let z=0;z<W;z++)for(let x=0;x<W;x++){
  const i=(z*W+x)*4
  const n=wave[i>>2]
  let v=224+32*n
  for(const a of [5,17,33]){
   const t=2*Math.PI/W
   v+=4.41*Math.sin(z*t*a+Math.cos(x*t*3)*2.1)+2*Math.sin(x*t*a)
  }
  p[i]=p[i+1]=p[i+2]=Math.min(255,v)
  p[i+3]=255
 }
 const t=new T.DataTexture(p,W,W)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true
 return grain34=t
}
function detail34(group,i,root){
 const ox=i?1350:0,oz=i?-1070:0
 const pos=[],uv=[],col=[],C=new T.Color()
 const quad=(a,b,c,d,t,k=1)=>{
  const alt=Array.isArray(t)
  if(!alt)C.setHex(t).multiplyScalar(k)
  for(const p of [a,b,c,a,c,d]){
   if(alt)C.setHex(p===b||p===c?t[1]:t[0]).multiplyScalar(k)
   pos.push(p[0]-ox,p[1],p[2]-oz)
   uv.push((p[0]+p[2]*.41)*.38,(p[1]+p[2]*.43)*.53)
   col.push(C.r,C.g,C.b)
  }
 }
 const box=(a,b,c,d,A,B,C,D,t)=>{
  quad(a,c,d,b,t,.71);quad(A,B,D,C,t)
  quad(a,A,C,c,t,.94);quad(b,d,D,B,t,.94)
  quad(a,b,B,A,t,.91);quad(c,C,D,d,t,.91)
 }
 let previous
 function flush(name,wet=false){
  if(pos.length===0)return
  const g=new T.BufferGeometry()
  for(const [key,array,n] of [['position',pos,3],['uv',uv,2],['color',col,3]]){
   g.setAttribute(key,new T.Float32BufferAttribute(array,n))
   array.length=0
  }
  g.computeVertexNormals();g.computeBoundingSphere()
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0xffffff,map:finish34(),vertexColors:true,
   roughness:wet?.31:.82,metalness:wet?.14:.018,side:T.DoubleSide}))
  m.name=name;m.receiveShadow=true;m.castShadow=!wet;group.add(m)
 }
 bridgesPlan34(r=>{
  if(previous)flush(previous)
  previous=r.name
  return box
 })
 flush(previous)
 const P=(s,d,y)=>{const a=at(s);return [a.x-a.t*d,y,a.z+a.c*d]}
 const beam=(s,S,a,b,h,H,t)=>box(P(s,a,h),P(s,b,h),P(S,a,h),P(S,b,h),P(s,a,H),P(s,b,H),P(S,a,H),P(S,b,H),t)
 // The public boardwalk is separated from the bus lane. The far bank
 // follows the Majiagou centreline (337969539), not the road's curvature.
 const far=[[0,825,-860.4],[10,833,-862.45],[30,853,-866.20],[41,863.1,-868.27],
  [52,869,-871.33],[64,873.1,-874.92],[73,875.5,-880.2],[91,879.32,-890.14],
  [120,885.94,-920.6],[133,890.3,-933.1],[143,896.82,-944.2],[154,906.56,-951.23],
  [total,920.34,-962.25]]
 if(!i)riparian(root,group,far,at,total,linkClearance)
 const bank=s=>{
  const j=far.findIndex(p=>p[0]>=s)
  if(!j)return [far[0][1],.007,far[0][2]]
  const [a,x,z]=far[j-1],[b,X,Z]=far[j],k=(s-a)/(b-a)
  return [x+k*(X-x),.007,z+k*(Z-z)]
 }
 const near=s=>P(s,-7.83,.007)
 const banks=[]
 for(let n=0;n<=Math.ceil(total);n++){
  const s=Math.min(n,total)
  banks.push([near(s),bank(s)])
 }
 // Blend into the measured water-mask endpoints at both campus boundaries.
 banks.unshift([[823,.007,-845.9],[821.2,.007,-859.7]])
 banks.push([[938.91,.007,-957.18],[932.14,.007,-969.46]],[[949.72,.007,-964.58],[940,.007,-975.19]],
   [[955.63,.007,-971.01],[950.87,.007,-981.11]],[[962.1,.007,-980.24],[953.49,.007,-984.66]])
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,.007,a[2]+(b[2]-a[2])*t]
 for(let n=1;n<banks.length;n++){
  let [a,b]=banks[n-1],[A,B]=banks[n]
  // Quiet darker water near walls, with a blue-green centre.
  const f=[0,.127,.313,.66,.863,1]
  const hues=[0x2d4b49,0x38635e,0x427076,0x467c84,0x3b615e,0x264442]
  for(let k=0;k<5;k++){
   const t=f[k],u=f[k+1]
   quad(mix(a,b,t),mix(a,b,u),mix(A,B,u),mix(A,B,t),[hues[k],hues[k+1]],1.08)
  }
 }
 flush('马家沟河 · 文景头道街至一匡桥',true)
 // Stone revetment on the opposite bank. Smooth offsets keep the verge
 // continuous through the bend and leave the original district shore visible.
 let prior
 for(let j=0;j<=Math.ceil(total);j++){
  const s=Math.min(j,total),[x,,z]=bank(s)
  const u=bank(Math.max(0,s-1.6)),v=bank(Math.min(total,s+1.6))
  const d=Math.hypot(v[0]-u[0],v[2]-u[2])
  const farPt=(r,y)=>[x+r*(v[2]-u[2])/d,y,z-r*(v[0]-u[0])/d]
  const taper=Math.min(1,s/6.8,(total-s)/7.2)
  const row=[farPt(0,-.161),farPt(.131,.442*taper+.047),farPt(.431,.461*taper+.047),
    farPt(1.94,.597*taper+.052),farPt(3.86,.291*taper+.041),farPt(5.456,-.16)]
  if(prior)for(let k=0;k<5;k++){
   const shade=[0x777265,0xb1aba1,0x63733f,0x5e723c,0x74804d][k]
   quad(prior[k],prior[k+1],row[k+1],row[k],shade,1+.049*Math.sin(2.759*j))
  }
  prior=row
 }
 // Brown handrail, dark standards and light horizontal cables. Set all
 // posts back from the walkable strip, parallel with the water.
 const n=Math.ceil(total/1.954)
 for(let j=0;j<n;j++){
  const s=j*total/n,S=(j+1)*total/n
  for(const [a,b] of [[s,(s+S)/2],[(s+S)/2,S]]){
   beam(a,b,-7.838,-5.57,-.16,.133,0x605a50)
   // Transverse timber planks.  A narrow recess exposes the darker web beneath.
   const tread=(b-a)/6
   for(let j=0;j<6;j++){
    const start=a+j*tread+.005,end=a+(j+1)*tread-.004
    quad(P(start,-7.77,.14),P(start,-5.702,.14),P(end,-5.702,.14),P(end,-7.77,.14),0x986c51,.87+.084*Math.sin(17.672*start)+.028*Math.cos(87*start))
   }
   for(const y of [.423,.722,.973])beam(a,b,-7.68,-7.653,y,y+.022,0xaab3b1)
   beam(a,b,-7.743,-7.592,1.185,1.266,0x7e5942)
  }
  beam(s,s+.088,-7.701,-7.632,.134,1.186,0x364641)
  beam(s,s+.136,-7.744,-7.578,.142,.229,0x47514d)

 }
 // Visible service joints and metal grilles on the low side of the road.
 for(const h of [-1,1])for(let s=5+h*2;s<total-3;s+=24.5){
  const d=h*3.545
  beam(s,s+.612,d-.109,d+.109,.014,.021,0x3e4242)
  for(let j=0;j<10;j++)beam(s+.062*j,s+.062*j+.017,d-.091,d+.091,.021,.028,0x747571)
 }
 flush('马家沟河 · 栈道与护栏')
}

export {path as linkPlan}
