// Historic Science Park 2G. The campus panorama kxy57 and the aerial
// 20240629173322 are documented in work/v18/sci. Dimensions are estimates.
export function twoG52(T){
 const root=new T.Group()
 root.name='2G 栋'
 const angle=-12.45*Math.PI/180
 const world=new T.Matrix4().makeRotationY(-angle).setPosition(28,0,-220)
 const matrix=new T.Matrix4(),scale=new T.Vector3(),color=new T.Color()
 const shell=[],glass=[],metal=[],posts=[]
 const tile=0xc9c8c6,trim=0xe0dfda,frame=0xbec9c8,steel=0x8e999b
 function add(rows,x,y,z,w,h,d,c,a=0){
  matrix.makeRotationY(-a).scale(scale.set(w,h,d)).setPosition(x,y+h/2,z).premultiply(world)
  rows.push(...matrix.elements,...color.setHex(c).toArray())
 }
 // x and z are in the facade frame, y is measured up from grade.
 const b=(x,z,w,d,y,h,c,a=0)=>add(shell,x,y,z,w,h,d,c,a)
 const bar=(x,z,w,d,y,h,c=frame,a=0)=>add(metal,x,y,z,w,h,d,c,a)
 function rod(x,y,z,X,Y,Z,r,c){
  const dir=new T.Vector3(X-x,Y-y,Z-z),len=dir.length()
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
  matrix.makeRotationFromQuaternion(q).scale(scale.set(r,len,r))
   .setPosition((X+x)/2,(Y+y)/2,(Z+z)/2).premultiply(world)
  posts.push(...matrix.elements,...color.setHex(c).toArray())
 }
 function batch(name,rows,geo,mat,shadow){
  const mesh=new T.InstancedMesh(geo,mat,rows.length/19)
  for(let k=0;k<mesh.count;k++){
   mesh.setMatrixAt(k,matrix.fromArray(rows,k*19))
   mesh.setColorAt(k,color.fromArray(rows,19*k+16))
  }
  mesh.name='2G 栋 · '+name
  mesh.castShadow=shadow
  mesh.receiveShadow=true
  mesh.computeBoundingSphere()
  root.add(mesh)
 }
 function grille(x,z,w,y,h,cols,rows,c,a=0){
  const cs=Math.cos(a),sn=Math.sin(a)
  function piece(u,v,W,D,Y,H,t,bin=metal){
   add(bin,x+cs*u-sn*v,Y,z+sn*u+cs*v,W,H,D,t,a)
  }
  const pitch=w/cols
  for(let i=0;i<cols;i++){
   piece((i+.5-cols/2)*pitch,0,pitch,.102,y,h,c,glass)
   if(cols>=3&&(i+rows)%4===1)
    piece((i+.5-cols/2)*pitch,.058,pitch-.067,.019,y+.032,h/rows-.064,0x354f60,glass)
  }
  for(let i=0;i<=cols;i++)piece((i-cols/2)*pitch,.073,.064,.139,y,h,frame)
  for(let j=0;j<=rows;j++)piece(0,.084,w+.064,.148,y+h*j/rows-.033,.066,frame)
 }
 // Walls use metre-scaled running bond. Only the outside walls get this
 // texture, leaving window frames and the concrete coping independent.
 const p=[],uv=[],ix=[]
 function wall(x,z,X,Z,y,h){
  const w=Math.hypot(X-x,Z-z),i=p.length/3
  p.push(x,y,z,X,y,Z,X,y+h,Z,x,y+h,z)
  uv.push(0,y,w,y,w,y+h,0,y+h)
  ix.push(i,i+1,i+2,i,i+2,i+3)
 }
 function rim(points,y,h,c,depth){
  for(let k=0;k<points.length;k++){
   const [x,z]=points[k],[X,Z]=points[(k+1)%points.length]
   b((x+X)/2,(z+Z)/2,Math.hypot(X-x,Z-z)+depth,depth,y,h,c,Math.atan2(Z-z,X-x))
  }
 }
 const plan=[[-30.5,9.014],[-20,9.014],[-20,10.21],[-10.374,10.21],[-10.374,12.32],
  [-4.534,12.32],[-4.534,9.014],[30.5,9.014],[30.5,-10.143],[-30.5,-10.143]]
 const pent=[[-10.374,12.32],[-4.534,12.32],[-4.534,6.982],[-.49,6.982],[-.49,2.391],[-10.374,2.391]]
 for(const [outline,base,top] of [[plan,.528,16.091],[pent,16.325,19.868]]){
  outline.forEach(([x,z],k)=>wall(x,z,...outline[(k+1)%outline.length],base,top-base))
  const lip=outline===plan?.716:.412
  rim(outline,top,.237,0xb7b8b5,.164)
  rim(outline,top+.237,lip-.237,0xcdcecb,.226)
  rim(outline,top+lip,.124,trim,.295)
 }
 for(const [x,z,X,Z] of [[-30.5,-10.143,30.5,9.014],[-20,9.014,-10.374,10.21],[-10.374,9.014,-4.534,12.32]]){
  b((x+X)/2,(z+Z)/2,X-x,Z-z,-.135,.663,0x918f8b)
  b((x+X)/2,(z+Z)/2,X-x,Z-z,16.09,.237,0xaaa9a5)
 }
 b(-5.432,4.6865,9.884,4.591,19.861,.212,0xaba9a4)
 b(-7.454,9.651,5.84,5.338,19.861,.212,0xaba9a4)
 for(const y of [4.842,8.751,12.638])rim(plan,y,.194,trim,.092)
 const pixels=new Uint8Array(256*256*4)
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  const u=(x+32*(y>>4))%64,v=y%16
  const shade=u===0||v===0?161:(v===15?209:199)+5*Math.sin((x-u)*.13+(y-v)*.489)
  pixels.set([shade+2,shade+1,shade-1,255],(256*y+x)*4)
 }
 const map=new T.DataTexture(pixels,256,256)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true
 map.magFilter=T.LinearFilter
 map.minFilter=T.LinearMipmapLinearFilter
 map.colorSpace=T.SRGBColorSpace
 map.needsUpdate=true
 const walls=new T.BufferGeometry()
 walls.setAttribute('position',new T.Float32BufferAttribute(p,3))
 walls.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 walls.setIndex(ix)
 walls.applyMatrix4(world)
 walls.computeVertexNormals()
 const masonry=new T.Mesh(walls,new T.MeshStandardMaterial({map,roughness:.89,side:T.DoubleSide}))
 masonry.name='2G 栋 · 浅灰条砖'
 masonry.castShadow=masonry.receiveShadow=true
 root.add(masonry)
 // Reverse and end elevations. Window counts here are estimated.
 for(const [x,z,a,n] of [[0,-10.222,Math.PI,15],[-30.579,-.565,Math.PI/2,4],[30.579,-.565,-Math.PI/2,4]]){
  const C=Math.cos(a),S=Math.sin(a)
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){
   const u=(i+.5-n/2)*(n===15?61:17.81)/n
   const X=x+C*u,Z=z+S*u,y=1.259+3.831*j,t=(i+2*j)%3
   grille(X,Z,2.312,y,2.218,2,1,[0x41606a,0x4b6471,0x49626b][t],a)
   bar(X-S*.09,Z+C*.09,2.32,.161,y+1.609,.067,frame,a)
   bar(X-S*.133,Z+C*.133,2.482,.421,y-.097,.106,0xcac9be,a)
   if(t===1)add(glass,X-.559*C-.07*S,y+.062,Z-.559*S+.07*C,.973,1.49,.062,0x334a54,a)
   if(t===2)for(let k=0;k<5;k++)bar(X+.56*C-.075*S,Z+.56*S+.075*C,.969,.061,y+.14+.202*k,.046,steel,a)
  }
 }
 // Round end, segmented curtain wall and open roof ring on ten supports.
 const cx=-24.206,cz=8.047,R=5.284
 const circle=(r,a)=>[cx+r*Math.cos(a),cz+r*Math.sin(a)]
 function arc(rows,r,d,y,h,c,start=0,end=2*Math.PI,n=48){
  const step=(end-start)/n
  for(let i=0;i<n;i++){
   const a=start+step*(i+.5),[x,z]=circle(r*Math.cos(step/2),a)
   add(rows,x,y,z,2*(r+d/2)*Math.sin(step/2)+.007,h,d,c,a+Math.PI/2)
  }
 }
 const tower=new T.Mesh(new T.CylinderGeometry(R,R,16.864,48),new T.MeshStandardMaterial({color:0xbfc1c1,roughness:.85}))
 tower.position.set(cx,8.296,cz).applyMatrix4(world)
 tower.name='2G 栋 · 圆筒楼梯间'
 tower.castShadow=tower.receiveShadow=true
 root.add(tower)
 for(const [y,h] of [[.742,3.737],[6.021,3.882],[10.953,3.963]]){
  arc(glass,R+.067,.153,y,h,0x3e6878,.242,2.899,13)
  for(let i=0;i<=13;i++){
   const [x,z]=circle(R+.153,.242+2.657*i/13)
   rod(x,y-.13,z,x,y+h+.13,z,.068,frame)
  }
  for(let j=0;j<4;j++)arc(metal,R+.15,.133,y+h*j/3-.033,.066,frame,.242,2.899,13)
  arc(metal,R+.084,.161,y+h+.216,.114,trim,.19,2.952,19)
 }
 for(let i=0;i<10;i++){
  const [x,z]=circle(R-.305,i*Math.PI/5)
  rod(x,16.69,z,x,17.704,z,.119,trim)
 }
 arc(shell,R-.165,.422,17.656,.516,0xd4d5d0)
 arc(shell,R-.165,.486,18.172,.124,trim)
 // Entrance landing, four risers, six leaves and pull handles.
 const door=-14.821
 b(-14.6245,11.4195,8.107,2.419,-.105,.775,0xbeb7ac)
 for(let i=0;i<4;i++){
  const h=(4-i)*.1675,z=12.629+.363*(i+.5)
  b(door,z,7.79,.363,-.075,h+.075,0xb5b0a7)
  bar(door,z+.156,7.795,.064,h-.027,.033,0x8b8881)
 }
 for(let j=0;j<6;j++){
  const x=door+(j-2.5)*.948,s=j%2===0?1:-1
  add(glass,x,.67,10.28,.94,2.512,.132,0x324855)
  bar(x-.467,10.368,.069,.131,.669,2.513,steel)
  bar(x,10.368,.944,.15,.707,.483,0xa7a7a3)
  bar(x,10.378,.948,.126,1.216,.079)
  const hand=x+.368*s
  rod(hand,1.453,10.512,hand,2.28,10.512,.032,trim)
  for(const y of [1.51,2.225])bar(hand,10.429,.04,.17,y,.044,steel)
 }
 bar(door+2.847,10.368,.069,.131,.669,2.513,steel)
 grille(door,10.291,5.783,3.187,2.225,3,2,0x365455)
 grille(door,10.282,5.89,6.227,7.886,3,6,0x396476)
 grille(door,10.285,5.448,14.689,1.138,4,1,0x344d55)
 for(const x of [-11.274,-18.45]){
  b(x,10.339,1.117,.148,3.218,.743,trim)
  bar(x,10.431,1.084,.044,3.718,.206,0x364b68)
  for(let j=0;j<3;j++)bar(x,10.432,.792-.082*j,.042,3.344+.11*j,.028,0x616b71)
 }
 // Small wayfinding mark. Only the building identifier is reproduced.
 for(let j=0;j<2;j++){
  const x=-11.274+(j-.5)*.167,y=3.82
  for(const [k,[dx,dy,w,h]] of [
    [0,.071,.105,.017],[-.052,.035,.017,.072],[.052,.035,.017,.072],
    [j?.026:0,0,j?.064:.105,.017],[-.052,-.035,.017,.072],[.052,-.035,.017,.072],[0,-.071,.105,.017]
  ].entries()){
   if((j===0?'1011101':'1101111')[k]==='1')bar(x+dx,10.459,w,.009,y+dy-h/2,h,trim)
  }
 }
 // The curved part of the canopy meets the rectangular one at its left beam.
 const bronze=0x918473
 for(let i=0;i<7;i++){
  const x=-19.824+1.398*i
  bar(x,12.322,.11,4.204,5.669,.168,bronze)
  rod(x,5.344,10.467,x,5.73,14.374,.055,bronze)
  if(i<6)b(x+.699,12.322,1.353,4.122,5.799,.04,0xa6b8b9)
 }
 for(let j=0;j<6;j++)bar(-15.63,10.407+j*.799,8.51,.059,5.757,.075,bronze)
 // Each concentric edge ends at the same seam. Using a common start
 // angle would leave a triangular gap next to the straight canopy.
 const end=3.034,roof=[],roofIndex=[]
 const edge=(r,j)=>{
  const a=Math.acos((-19.824-cx)/r)
  return circle(r,a+(end-a)*j/17)
 }
 for(let j=0;j<=17;j++){
  const [x,z]=edge(R-.04,j),[X,Z]=edge(R+2.579,j)
  roof.push(x,5.833,z,X,5.833,Z)
  bar((x+X)/2,(z+Z)/2,Math.hypot(X-x,Z-z),.106,5.664,.17,bronze,Math.atan2(Z-z,X-x))
  const i=2*j
  if(j<17)roofIndex.push(i,i+2,i+1,i+1,i+2,i+3)
 }
 const canopy=new T.BufferGeometry()
 canopy.setAttribute('position',new T.Float32BufferAttribute(roof,3))
 canopy.setIndex(roofIndex)
 canopy.applyMatrix4(world)
 canopy.computeVertexNormals()
 const hood=new T.Mesh(canopy,new T.MeshStandardMaterial({color:0xa7b7b6,roughness:.36,side:T.DoubleSide}))
 hood.name='2G 栋 · 弧形雨篷'
 hood.castShadow=hood.receiveShadow=true
 root.add(hood)
 for(const r of [.77,1.69,2.579])arc(metal,R+r,.109,5.681,.157,bronze,Math.acos((-19.824-cx)/(R+r)),end,17)
 // Stair slit, projecting bays and the two long upper ribbons.
 grille(-7.43,12.394,2.052,1.367,14.761,1,12,0x395e68)
 bar(-7.066,12.475,.068,.152,1.374,14.756)
 b(-7.43,12.408,.636,.231,16.226,3.779,0x806759)
 for(let i=0;i<4;i++)bar(-7.43,12.556,1.711,.107,16.977+.371*i,.098,0x614e46)
 for(let k=0;k<4;k++){
  const y=1.08+3.838*k
  grille(28.318,9.14,1.432,y,2.541,2,2,0x45616b)
  for(const x of [-2.915,25.161]){
   grille(x,9.13,2.016,y,2.541,2,2,0x43606b)
   b(x,9.583,2.207,1.248,y-.243,.152,0xa7aaa4)
   for(const h of [.236,.564])bar(x,10.199,2.183,.076,y+h,.089,0x35536a)
   for(const d of [-1.017,1.017])bar(x+d,10.192,.067,.069,y-.093,.831)
  }
 }
 for(let j=0;j<3;j++)grille(3.112+j*7.823,9.136,6.972,1.07,3.264,4,3,0x3f6569)
 for(let k=0;k<2;k++){
  const y=6.17+5.113*k
  b(11.021,9.82,24.097,2.249,y-1.497,1.518,tile)
  b(11.021,9.82,24.096,2.239,y+3.391,.304,0xd0d0cb)
  grille(11.021,10.918,23.668,y,3.419,16,3,0x3a5c6a)
  for(let j=0;j<12;j++)bar(.28+j*1.947,9.84,.15,2.27,y-1.608,.202,0xb7b7b0)
  for(const s of [-1,1])b(11.021+11.998*s,9.997,.254,1.982,y-.064,3.622,0xd0d1cc)
 }
 for(let i=0;i<14;i++){
  const x=-1.36+i*1.867
  rod(x,16.104,9.011,x,15.287,11.502,.093,frame)
  for(const d of [-.864,.864])rod(x+d,15.28,9.011,x,15.287,11.502,.053,steel)
 }
 for(const z of [10.079,11.51])bar(10.768,z,25.081,.111,15.231,.189,frame)
 const box=new T.BoxGeometry()
 batch('基座与檐口',shell,box,new T.MeshStandardMaterial({roughness:.85}),true)
 batch('窗框与雨篷',metal,box,new T.MeshStandardMaterial({roughness:.57,metalness:.14}),false)
 batch('玻璃窗',glass,box,new T.MeshStandardMaterial({roughness:.26,metalness:.18}),false)
 batch('支承与桁架',posts,new T.CylinderGeometry(1,1,1,8),new T.MeshStandardMaterial({roughness:.62,metalness:.11}),false)
 return root
}
