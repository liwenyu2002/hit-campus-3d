// Science Park only. Measured from the current local mesh and public map
// axes. Approach profiles and finishes are estimates, not a survey.
import * as T from 'three'
const jobs=new WeakSet()
function axis(x,z,X,Z,low,high,run,ra,rb){
 const L=Math.hypot(X-x,Z-z),c=(X-x)/L,s=(Z-z)/L
 return {x,z,c,s,L,low,high,run,ra,rb,
  u:(a,b)=>(a-x)*c+(b-z)*s,
  v:(a,b)=>(b-z)*c-(a-x)*s,
  xyz:(u,v,h)=>[x+c*u-s*v,h,z+s*u+c*v]}
}
const first=axis(-236.25,72.03,-225.75,27.55,4.85,42.6,13.8,10.1,35.8)
const last=axis(250,-235.68,298.74,-158.85,11.3,74.4,21.3,31.5,55.4)
const oldFirst=axis(-238,70,-228,3),oldLast=axis(258,-241,292,-188)
const jobs31=[first,last],lift=1.12
const smooth=t=>t*t*(3-2*t)
function surface(g,u){
 if(u<0||u>g.L)return 0
 const t=Math.min(1,Math.max(0,Math.min(u-g.low,g.high-u)/g.run))
 // An 11 mm wear course avoids coplanarity with the original flat ground.
 return .011+(lift-.011)*smooth(t)
}
export function bridgeY(x,z){
 const g=x<0?first:last
 if(Math.abs(g.v(x,z))>3.76)return 0
 return surface(g,g.u(x,z))
}
function sourceAt(x,z){
 const g=x<0?oldFirst:oldLast
 const u=g.u(x,z)
 return u>=-2.96&&u<=g.L+2.96&&Math.abs(g.v(x,z))<3.82
}
// The two older footbridges are independent components of one indexed mesh.
// Keep all attributes and the two untouched bridges; replace only the index.
function trimOld(o){
 const g=o.geometry,idx=g.index?.array,a=g.attributes.position
 if(!idx||!a)return
 const out=[]
 for(let j=0;j<idx.length;j+=3){
  const k=idx[j]
  if(!sourceAt(a.getX(k),a.getZ(k)))out.push(k,idx[j+1],idx[j+2])
 }
 if(out.length&&out.length<idx.length)g.setIndex(out)
}
// Keep column pairs on either side of the bus swept path at both changes
// in direction. Their shallow seat extensions stay under the steel girder.
const moves=[]
for(const k of [-1,1]){
 moves.push([1.217*k,1.609*k,.84*k,2.55*k])
 moves.push([last.L,2.018*k,last.L-.16*k,2.395*k])
}
function shiftSupports(o){
 const a=o.geometry.attributes.position
 let n=0
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),z=a.getZ(i),y=a.getY(i)
  if(y>5.31&&Math.abs(y-5.422)>.002)continue
  const u=last.u(x,z),v=last.v(x,z)
  for(const [a0,b0,a1,b1] of moves){
   if(Math.abs(u-a0)>.61||Math.abs(v-b0)>.61)continue
   const p=last.xyz(u+a1-a0,v+b1-b0,y)
   a.setXYZ(i,p[0],p[1],p[2]);n++;break
  }
 }
 if(n){a.needsUpdate=true;o.geometry.computeBoundingSphere();o.geometry.computeBoundingBox()}
 return n
}
function updateNav(nav,posts){
 if(!nav||typeof nav.level!=='function')return
 const level=nav.level.bind(nav),sky=nav.obstacle?.bind(nav)
 const firstWet=(x,z)=>z>41.34+.149*(x+233.72)&&z<56.10+.149*(x+235.93)
 const oldWet=(x,z)=>{const u=oldLast.u(x,z),v=oldLast.v(x,z);return u>37.64+.046*v&&u<47.1+.132*v}
 const affected=(x,z)=>(x>=-247&&x<=-218&&z>=-4&&z<=79)||(x>=240&&x<=307&&z>=-247&&z<=-148)
 nav.level=function(x,z){
  const n=level(x,z)
  if(!affected(x,z))return n
  const g=x<0?first:last,u=g.u(x,z),v=g.v(x,z),r=Math.abs(v)
  const along=u>=0&&u<=g.L
  if(g===last){
   if(posts){
    for(const [a0,b0,a1,b1] of moves){
     if(Math.abs(u-a1)<.91&&Math.abs(v-b1)<.91)return 0
     if(Math.abs(u-a0)<1.04&&Math.abs(v-b0)<1.04)return 101
    }
   }
   for(const at of [11.64,23.28,62.88,76.93]){
    if(Math.abs(u-at)<.82&&Math.abs(r-2.018)<.79)return 0
   }
  }
  if(along&&u>=g.ra-.22&&u<=g.rb+.22&&r>3.14&&r<4.08)return 0
  if(along&&r<3.6)return 101+Math.round(50*surface(g,u))
  // In particular, do not leave a walkable strip suspended above the river
  // where the obsolete handrails and the long footbridge used to be.
  if(sourceAt(x,z)){
   if(g===first?firstWet(x,z):oldWet(x,z))return 0
   if(n===0&&sky&&sky(x,z)>2.75)return 0
   return 101
  }
  return n
 }
 if(sky)nav.obstacle=function(x,z){
  const h=sky(x,z)
  if(!affected(x,z))return h
  const g=x<0?first:last,u=g.u(x,z),r=Math.abs(g.v(x,z))
  const deck=u>=0&&u<=g.L&&r<3.85
  const rail=deck&&r>3.16&&u>g.ra-.28&&u<g.rb+.28
  return Math.max(sourceAt(x,z)&&h<=2.75?0:h,deck?surface(g,u)+(rail?1.2:0):0)
 }
}
// Textured asphalt, pale edge paint, granite gutter, continuous steel handrail.
// One draw per crossing. Ramp stations include the exact abutment breakpoints.
function bridgeMesh(g,posts){
 const pos=[],clr=[],uv=[],idx=[],p=g.xyz
 const tones=new Map()
 function q(a,b,c,d,col){
  let value=tones.get(col)
  if(!value){value=new T.Color(col);tones.set(col,value)}
  const i=pos.length/3
  for(const r of [a,b,c,d]){
   pos.push(...r);clr.push(value.r,value.g,value.b)
   uv.push((r[0]+r[1]*.45)/4.1,(r[2]+r[1]*.73)/4.1)
  }
  idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 function beam(a,b,l,r,h,H,col,flat=false,caps=false){
  const ya=flat?0:surface(g,a),yb=flat?0:surface(g,b)
  const A=p(a,l,h+ya),B=p(a,r,h+ya),C=p(b,r,h+yb),D=p(b,l,h+yb)
  const E=p(a,l,H+ya),F=p(a,r,H+ya),G=p(b,r,H+yb),K=p(b,l,H+yb)
  q(E,F,G,K,col);q(A,E,K,D,col);q(B,C,G,F,col)
  if(caps){q(A,D,C,B,col);q(A,B,F,E,col);q(C,D,K,G,col)}
 }
 const splits=[0,g.L,g.low,g.high,g.ra,g.rb]
 for(let t=0;t<g.L;t+=.5)splits.push(t)
 for(let t of [g.ra,g.rb])splits.push(t-.04,t+.04)
 const marks=[...new Set(splits)].sort((a,b)=>a-b)
 for(let j=1;j<marks.length;j++){
  const a=marks[j-1],b=marks[j],t=(a+b)/2
  const ya=surface(g,a),yb=surface(g,b)
  function lane(l,r,h,c){q(p(a,l,h+ya),p(a,r,h+ya),p(b,r,h+yb),p(b,l,h+yb),c)}
  const cut=Math.min(Math.abs(t-g.ra),Math.abs(t-g.rb))<.04
  lane(-3.71,3.71,0,cut?0x34383c:0x575b60)
  for(let sign of [-1,1]){
   const k=sign
   lane(k*3.24,k*3.705,.003,0x65696b)
   if(t>4.7&&t<g.L-3.8)lane(k*3.11,k*3.204,.006,0xdddcd2)
  }
  if(g===first&&t>5&&t<g.L-4&&t%5.5<2.5)lane(-.058,.058,.007,0xe6bc61)
  if(t<g.low||t>g.high)continue
  const rail=t>=g.ra&&t<g.rb
  for(const k of [-1,1]){
   q(p(a,3.7*k,ya),p(b,3.7*k,yb),p(b,3.7*k,-.032),p(a,3.7*k,-.032),0x858889)
   if(!rail)continue
   beam(a,b,3.26*k,3.72*k,0,.158,0xadafae)
   beam(a,b,3.694*k,3.759*k,-.249,.088,0xc6c6bf)
   beam(a,b,3.54*k,3.597*k,.308,.356,0x65727b)
   beam(a,b,3.54*k,3.597*k,.766,.816,0x6a747a)
   beam(a,b,3.514*k,3.621*k,1.016,1.102,0xc2c9c9)
  }
 }
 const N=Math.ceil((g.rb-g.ra)/1.92)
 for(let j=0;j<=N;j++){
  const t=g.ra+(g.rb-g.ra)*j/N
  for(const k of [-1,1]){
   beam(t-.114,t+.114,3.466*k,3.666*k,.157,.207,0x525b61,false,true)
   beam(t-.054,t+.054,3.52*k,3.617*k,.208,1.035,0x82909a,false,true)
   if(j===0||j===N)beam(t-.175,t+.175,3.338*k,3.697*k,.006,1.145,0xb6b8b5,false,true)
   if(j===N)continue
   for(let m=1;m<=7;m++){
    const u=t+(g.rb-g.ra)*m/(8*N)
    beam(u-.014,u+.014,3.552*k,3.583*k,.343,.779,0x67717a,false,true)
   }
  }
 }
 if(g===last&&posts)for(const [a,b,c,d] of moves){
  beam(Math.min(a,c)-.342,Math.max(a,c)+.342,Math.min(b,d)-.343,Math.max(b,d)+.343,5.272,5.49,0x394952,true,true)
 }
 const geom=new T.BufferGeometry()
 for(const [key,arr,k] of [['position',pos,3],['color',clr,3],['uv',uv,2]])
  geom.setAttribute(key,new T.Float32BufferAttribute(arr,k))
 geom.setIndex(idx);geom.computeVertexNormals();geom.computeBoundingSphere()
 let seed=281
 const data=new Uint8Array(256*256*4)
 for(let j=0;j<data.length;j+=4){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const c=165+(seed>>>26)+(seed>>>11&63)*.4
  data[j]=data[j+1]=data[j+2]=c;data[j+3]=255
 }
 const map=new T.DataTexture(data,256,256,T.RGBAFormat)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipMapLinearFilter;map.needsUpdate=true
 const mat=new T.MeshStandardMaterial({map,roughness:.835,metalness:.018,vertexColors:true,side:T.DoubleSide})
 const o=new T.Mesh(geom,mat)
 o.receiveShadow=o.castShadow=true;o.name=g===first?'科学园一号桥 · 车行坡':'科学园四号桥 · 车行坡'
 return o
}
function clearVerge(o){
 const m=o.material,old=m.onBeforeCompile
 m.onBeforeCompile=function(s,r){
  old.call(this,s,r)
  const guards=jobs31.map(g=>'if(abs(dot(site-vec2('+g.x.toFixed(4)+','+g.z.toFixed(4)+'),vec2('+(-g.s).toFixed(8)+','+g.c.toFixed(8)+')))<3.84&&abs(dot(site-vec2('+(g.x+g.c*g.L/2).toFixed(4)+','+(g.z+g.s*g.L/2).toFixed(4)+'),vec2('+g.c.toFixed(8)+','+g.s.toFixed(8)+')))<'+(g.L/2+.16).toFixed(3)+')alive=0.;').join('\n')
  s.vertexShader=s.vertexShader.replace('float rise27=.0;',guards+'\nfloat rise27=.0;')
 }
}
export function addBridgeRamps(root,nav){
 if(!root||jobs.has(root))return
 let posts=0
 root.traverse(o=>{
  if(!o.isMesh)return
  if(o.userData.clusters){clearVerge(o);return}
  const tag=o.userData.label||o.name
  if(tag==='跨河桥')trimOld(o)
  if(tag==='科学园暖廊'&&!o.isInstancedMesh)posts+=shiftSupports(o)
 })
 root.add(bridgeMesh(first,posts),bridgeMesh(last,posts))
 updateNav(nav,posts);jobs.add(root)
}
