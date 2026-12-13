// A20 only. The T, upper stories and paired window modules share the existing survey
// frame. References: A20_4/5, a20sina_3 and mapa20. Roof fittings are inferred.
export function dressA20(T,root){
 if(root.userData.a20Detail39)return
 const high=99.896,low=5.481+(98.18-5.481)*18/31+1.716
 const frame=new T.Matrix4().makeRotationY(12.45*Math.PI/180).setPosition(133.5,0,-270.6)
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
 const geo=new T.BoxGeometry(1,1,1)
 const mat=new T.MeshStandardMaterial({roughness:.817,metalness:.053})
 const shape=new T.InstancedMesh(geo,mat,rows.length)
 shape.name='A20 · 金属檐口与双窗收边'
 rows.forEach(([m,col],j)=>{shape.setMatrixAt(j,m);shape.setColorAt(j,col)})
 shape.instanceMatrix.needsUpdate=true;shape.instanceColor.needsUpdate=true
 shape.castShadow=false;shape.receiveShadow=true;shape.computeBoundingSphere()
 root.add(shape);root.userData.a20Detail39={roofCount,bays,elements:rows.length}
}
