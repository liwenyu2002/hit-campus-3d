// A20 only. The T, upper stories and paired window modules share the existing survey
// frame. References: A20_4/5, a20sina_3 and mapa20. Roof fittings are inferred.
export function dressA20(T,root){
 if(root.userData.a20Detail39)return
 const high=99.896,low=5.481+(98.18-5.481)*18/31+1.716
 const frame=new T.Matrix4().makeRotationY(angle).setPosition(133.5,0,-270.6)
 const c=new T.Color(),M=new T.Matrix4(),A=new T.Matrix4(),rows=[]
 const add=(x,y,z,w,h,d,color,f=1,parent=frame)=>{
  M.makeScale(w,h,d).setPosition(x,y,z).premultiply(parent)
  c.setHex(color).multiplyScalar(f)
  rows.push([M.clone(),c.clone()])
 }
 const edge=(u,v,x,z,y,rail=true)=>{
  const a=.5*(u+x),b=.5*(v+z),l=Math.hypot(x-u,z-v)
  const run=(height,w,h,col,off=0)=>{
   const along=u!==x
   add(a+(along?0:off),y+height,b+(along?off:0),along?l:w,h,along?w:l,col)
  }
  // Continuous coping casting a narrow drip line over the parapet.
  run(-.354,.36,.109,0x797f82)
  run(.029,.416,.117,0xe2e5e2)
  run(.205,.189,.292,0xc7ccc9)
  run(.379,.244,.093,0xe8ebe7)
  if(!rail)return
  const n=Math.ceil(l/3.51)
  run(.745,.067,.075,0x747e82)
  for(let k=0;k<n;k++){
   const t=(k+.16)/n
   add(u+(x-u)*t,y+.566,v+(z-v)*t,.072,.401,.072,0x889293)
  }
 }
 const walk=(p,y,rail=true)=>p.slice(1).forEach((q,j)=>edge(...p[j],...q,y,rail))
 walk([[-39.139,3.081],[-39.139,-32.83],[-51.744,-32.83],[-51.744,32.346],[-39.139,32.346],[-39.139,21.5],[21.87,21.5],[21.87,3.081],[-39.139,3.081]],high)
 walk([[22.18,4.439],[54,4.439],[54,21.46],[22.18,21.46]],low)
 // Shallow service-step profiles and caps on the existing lift overruns.
 for(const [x,z,w,d,y] of [[-46.364,-24.955,4.17,6.19,high],[-45.165,-6.827,5.869,11.909,high],[-39,10,14.057,4.496,high],[-37.341,16.375,10.736,7.603,high],[29.128,13.354,5.776,9.162,low],[28.39,6.955,7.253,3.689,low],[23.669,7.654,2.584,5.088,low]]){
  add(x,y+.125,z,w+.444,.248,d+.448,0x777f7e)
  add(x,y+3.134,z,w+.237,.149,d+.235,0xc4cacb)
  for(let j=0;j<2;j++){
   const L=x+w*.5+.057,s=z+(j-.5)*1.1
   add(L,y+1.618,s,.089,1.18,.927,0x637075)
   for(let r=0;r<5;r++)add(L+.079,y+1.156+r*.232,s,.129,.094,.935,0xaab3b3)
  }
 }
 for(const [x,z,y] of [[-49,-30,high],[-47,30,high],[20,19,high],[52,6,low]]){
  add(x,y+.19,z,.723,.361,.728,0x828d8e)
  add(x,y+1.128,z,.084,1.853,.084,0x778385)
 }
 // Roof-side core visible in the school's GIS view. Keep the top below the
 // existing lift overruns. No extra story or equipment billboard.
 add(16.88,high+1.041,7.143,5.28,2.075,5.843,0xc1c6c3)
 add(16.88,high+2.122,7.143,5.529,.164,6.105,0xd8dcd9)
 add(14.032,high+.708,6.224,2.62,1.402,2.646,0xc9cfcd)
 add(14.032,high+1.433,6.224,2.773,.154,2.786,0xe0e2dc)
 for(let j=0;j<4;j++)add(15.639+j*.862,high+1.013,10.094,.479,1.297,.119,0x828e92)
 // Joint strips flank the two narrow vertical stair bays.
 for(const [u,v,s] of [[-11.836,21.5,1],[-6.459,21.5,1],[21.96,21.46,1],[53.772,21.46,1],[-11.836,3.081,-1],[-6.459,3.081,-1]]){
  const y=u>21.85?low:high
  add(u,(y+4.86)*.5,v+.132*s,.162,y-6.14,.251,0xbcc1be)
  add(u+.098,(y+4.86)*.5,v+.107*s,.055,y-6.141,.064,0x929996)
 }
 const roofCount=rows.length
 // Place the details in the actual local coordinate system of each double
 // window, even across the stepped wing and the recessed ground passage.
 let bays=0
 for(const o of root.children){
  if(!o.isInstancedMesh||!o.name.includes('公寓双窗'))continue
  for(let j=0;j<o.count;j++){
   o.getMatrixAt(j,A)
   const e=A.elements
   if(e[12]<63||e[12]>203||e[14]<-315||e[14]>-209||e[13]<5)continue
   bays++
   const shade=.954+.066*(.5+.5*Math.sin(e[12]*7.31+e[13]*13.06+e[14]*2.316))
   const b=(x,y,z,w,h,d,col,k=1)=>add(x,y,z,w,h,d,col,k*shade,A)
   // Recess at the head, separate outer sill fascia, mullion returns.
   b(0,.734,.975,4.037,.109,.077,0x6b7980)
   b(0,.888,1.025,4.143,.156,.128,0xd1d6d4)
   b(0,.966,.929,4.085,.047,.182,0xe2e4df)
   b(0,.499,1.014,.078,.626,.088,0x849094)
   for(const s of [-1,1]){
    b(s*1.129,2.434,.234,1.077,.093,.072,0x455057)
    b(s*1.129,1.002,.308,1.167,.096,.288,0xa8b2b6)
    b(s*1.688,1.712,.182,.096,1.526,.198,0xb8c0be)
    b(s*.572,1.712,.174,.084,1.52,.136,0xa7b2b1)
   }
   // The alternating opaque fins are visible in the ground-level west view.
   if(!o.name.endsWith('2')&&o.name.endsWith('0')){
    b(2.026,1.671,.475,.107,1.47,.818,0xd5d9d5)
   }
  }
 }
 stairFrame(T,root,frame,add)
 const geo=new T.BoxGeometry(1,1,1)
 const mat=new T.MeshStandardMaterial({roughness:.817,metalness:.053})
 const shape=new T.InstancedMesh(geo,mat,rows.length)
 shape.name='A20 · 金属檐口与双窗收边'
 rows.forEach(([m,col],j)=>{shape.setMatrixAt(j,m);shape.setColorAt(j,col)})
 shape.instanceMatrix.needsUpdate=true;shape.instanceColor.needsUpdate=true
 shape.castShadow=false;shape.receiveShadow=true;shape.computeBoundingSphere()
 root.add(shape);root.userData.a20Detail39={roofCount,bays,elements:rows.length}
}

// Same rotated coordinates used by the facade and by the walking surface.
// Local z starts at the south wall and increases towards the first bend.
const angle=12.45*Math.PI/180,cos=Math.cos(angle),sin=Math.sin(angle)
const rampStart=1,rampRun=3.6,rampGap=.9,base=.24,rise=(6.29-base)/2
const upper=rampStart+2*rampRun+rampGap
function local20(x,z){
 if(x<180||x>192||z< -262||z> -248)return null
 const dx=x-133.5,dz=z+270.6
 const u=cos*dx-sin*dz-48,v=sin*dx+cos*dz-21.46
 return [u,v]
}
export function stairSite20(x,z){
 const point=local20(x,z)
 return point&&Math.abs(point[0])<4.31&&point[1]>-.3&&point[1]<9.95
}
export function stair20(x,z){
 const point=local20(x,z)
 if(!point)return null
 const [u,v]=point
 if(Math.abs(u)>2.9||v<-.3||v>upper+.05)return null
 const flight=start=>Math.max(0,Math.min(1,(v-start)/rampRun))
 return {x:u,z:v,h:base+rise*(flight(rampStart)+flight(rampStart+rampRun+rampGap))}
}
function stairFrame(T,root,frame,add){
 const bridge=root.children.find(o=>o.userData.label==='科学园暖廊')
 if(!bridge)return
 // The former flat span runs to the wall, including some triangles that
 // span the entire bay. Keep the downstream bend and its own support.
 bridge.traverse(o=>{
  const g=o.geometry,p=g?.attributes.position
  if(!p)return
  const hits=new Uint8Array(p.count)
  for(let i=0;i<p.count;i++)hits[i]=stair20(p.getX(i),p.getZ(i))?1:0
  if(!hits.includes(1))return
  const ix=g.index?.array,keep=[]
  for(let i=0;i<(ix?.length??p.count);i+=3){
   const a=ix?ix[i]:i,b=ix?ix[i+1]:i+1,c=ix?ix[i+2]:i+2
   if(!hits[a]&&!hits[b]&&!hits[c])keep.push(a,b,c)
  }
  g.setIndex(keep)
 })
 const local=frame.clone().multiply(new T.Matrix4().makeTranslation(48,0,21.46))
 const box=(x,y,z,w,h,d,c,r=0)=>{
  const m=local.clone().multiply(new T.Matrix4().makeTranslation(x,y,z))
  if(r)m.multiply(new T.Matrix4().makeRotationX(-r))
  add(0,0,0,w,h,d,c,1,m)
 }
 const steel=0x4e5e68,web=0x364650,cap=0x81909a,deck=0x74818b
 const length=Math.hypot(rise,rampRun),slope=Math.atan2(rise,rampRun)
 // Two flights share a mid-landing. Keep the second bay visually open.
 for(const z of [.46,5.05,9.45]){
  for(const x of [-2.46,2.46]){
   box(x,.26,z,.68,.49,.68,0xa3a39d)
   box(x,.54,z,.5,.084,.5,web)
   box(x,4.97,z,.27,8.84,.27,steel)
  }
  box(0,9.44,z,5.23,.285,.23,steel)
  box(0,z<1?.16:z<6?2.98:5.98,z,4.78,.27,.19,web)
 }
 for(const s of [-1,1]){
  box(s*2.46,9.44,4.96,.198,.27,9.26,steel)
  box(s*2.46,3.02,4.96,.169,.235,9.22,steel)
  box(s*1.02,9.42,4.96,.095,.177,9.0,cap)
  box(s*2.46,6.05,7.24,.174,.207,4.27,web)
 }
 box(0,base/2,.5,2.48,base,1,0x989897)
 box(0,base+rise-.084,5.05,2.24,.168,.90,deck)
 for(let j=0;j<2;j++){
  const z=rampStart+j*(rampRun+rampGap),y=base+j*rise,n=16
  for(let k=1;k<=n;k++){
   const v=z+(k-.5)*rampRun/n,h=y+k*rise/n
   box(0,h-.04,v,2.14,.08,rampRun/n,deck)
   box(0,h-.022,v-.111,2.155,.044,.022,0xa5afb3)
  }
  for(const s of [-1,1]){
   box(s*1.084,y+rise/2,z+rampRun/2,.102,.204,length+.13,steel,slope)
   box(s*1.046,y+rise/2+.95,z+rampRun/2,.052,.055,length+.05,cap,slope)
   for(let k=0;k<=4;k++)box(s*1.046,y+rise*k/4+.47,z+rampRun*k/4,.045,1.02,.045,cap)
   if(!j)box(s*1.046,y+rise+.95,5.05,.052,.055,rampGap,cap)
  }
 }
 // Blue construction panels bound the work bay. Keep the stair visible
 // from either side above the fence and clear of the walkway to the west.
 for(const s of [-1,1]){
  for(let k=0;k<5;k++){
   box(s*4.12,1.02,.98+k*1.96,.064,1.78,1.954,k%2?0x4b97bb:0x559ec1)
   box(s*4.12,1.02,1.954+k*1.96,.134,1.84,.066,0x96b6c6)
  }
  box(s*4.12,1.93,4.9,.118,.07,9.8,0xbfc4c0)
  box(s*4.12,.15,4.9,.17,.21,9.8,0x85878a)
 }
 for(const z of [2.2,4.9])box(-3.31,.21,z,1.05,.16,.14,0x927a5e)
 for(let i=0;i<3;i++){
  const x=-3.68+i*.33,z=3.8+i*.13
  box(x,.44,z,.07,.282,5.09,web)
  for(const y of [.31,.59])box(x,y,z,.243,.037,5.09,steel)
 }
 // Match the oblique end of the retained deck with crosswise strips.
 for(let k=0;k<32;k++){
  const w=5.14/32,x=(k-15.5)*w,d=11.84-.56*x-upper+.065
  box(x,6.16,upper+d/2,w,.26,d,deck)
 }
 for(const s of [-1,1]){
  const d=11.84-.56*s*2.47-9.45
  for(const y of [6.01,9.44])box(2.47*s,y,9.45+d/2,.21,.28,d+.05,steel)
 }
}
