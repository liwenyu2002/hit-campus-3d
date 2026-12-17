// 神舟揽月广场。沿用实景蓝色轨道铺地、题石与原展台的占地。
// 梯架在左后方，环台中空，铭文直接画到弧面上，避免独立字片闪烁。
export function moon58(T,root,i,nav){
 const name='神舟揽月广场'
 if(i!==0||root.userData.moon58)return
 const site=root.children.find(o=>o.userData.label===name||o.name===name)
 const old=site?.children.find(o=>o.material?.name==='建筑与景观')
 if(!old)return
 const g=old.geometry,p=g.attributes.position,k=g.index?.array
 if(!k)return
 const keep=[]
 for(let j=0;j<k.length;j+=3){
  const a=k[j],b=k[j+1],c=k[j+2]
  if(Math.max(p.getY(a),p.getY(b),p.getY(c))>1.34&&
     Math.abs(p.getX(a)-265)<2.3&&Math.abs(p.getZ(a)+364)<6)continue
  keep.push(a,b,c)
 }
 if(keep.length===k.length)return
 g.setIndex(keep)
 for(const o of site.children)if(o.material?.name.startsWith('题字'))o.visible=false
 root.userData.moon58=true
 const group=new T.Group()
 group.position.set(265,0,-364);group.name='神舟揽月 · 科普展台';site.add(group)
 const mount=(geometry,opts)=>{
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial(opts))
  mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
 }
 const pi=Math.PI,white=0xf8f9f7,navy=0x304052,rail=0x647786
 const pos=[],norm=[],colors=[],faces=[]
 const box=new T.BoxGeometry(),up=new T.Vector3(0,1,0)
 const stamp=(shape,col,x,y,z,w=1,h=1,d=1,rotation)=>{
  const off=pos.length/3,t=new T.Color(col),v=new T.Vector3()
  const {position:q,normal:n}=shape.attributes
  for(let a=0;a<q.count;a++){
   v.fromBufferAttribute(q,a).multiply(new T.Vector3(w,h,d))
   if(rotation)v.applyQuaternion(rotation)
   pos.push(x+v.x,y+v.y,z+v.z)
   v.fromBufferAttribute(n,a)
   if(rotation)v.applyQuaternion(rotation)
   norm.push(v.x,v.y,v.z);colors.push(t.r,t.g,t.b)
  }
  for(const u of shape.index.array)faces.push(u+off)
 }
 const slab=(...q)=>stamp(box,...q)
 function bar(a,b,w=.08,col=navy){
  const line=new T.Vector3(...b).sub(new T.Vector3(...a))
  slab(col,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,
   w,line.length(),w,new T.Quaternion().setFromUnitVectors(up,line.normalize()))
 }
 const disc=(x,z,a,b,r,R,col)=>stamp(new T.CylinderGeometry(R,r,b-a,40),col,x,(a+b)/2,z)
 // Folded steel access frame on a stone base, open on the photo side.
 slab(0xc3c3be,-2.02,.78,-.42,1.18,1.09,2.07)
 slab(navy,0,1.49,0,3.36,.29,3.39)
 for(const x of [-2.43,-1.62])for(const z of [-1.29,.44]){
  slab(navy,x,7.01,z,.139,11.43,.139)
  slab(rail,x,1.36,z,.26,.08,.26)
 }
 for(let j=0;j<6;j++){
  const lo=1.53+1.83*j,hi=lo+1.83
  for(const x of [-2.43,-1.62]){
   slab(navy,x,lo,-.425,.104,.105,1.73)
   bar([x,lo,j%2?.44:-1.29],[x,hi,j%2?-1.29:.44],.107)
  }
  for(const z of [-1.29,.44]){
   slab(navy,-2.025,lo,z,.81,.099,.103)
   bar([j%2?-2.43:-1.62,lo,z],[j%2?-1.62:-2.43,hi,z],.086)
  }
  for(let a=0;a<7;a++)slab(rail,-2.02,lo+a*.261,-1.318,.57,.042,.045)
 }
 for(const sx of [-1,1]){
  slab(navy,sx*1.31,12.49,0,.64,.145,2.04)
  slab(navy,0,12.49,sx*1.32,3.26,.145,.60)
  slab(navy,sx*1.62,12.49,sx*1.62,.125,1.81,.125)
  for(let j=0;j<8;j++)slab(rail,sx*1.33,.88,-4.8+j*.77,.049,1.73,.05)
  bar([sx*1.33,2.12,-4.8],[sx*1.33,2.12,1.65],.052,rail)
  bar([sx*1.33,2.12,1.65],[sx*1.33,1.05,4.21],.052,rail)
  for(let j=0;j<=4;j++)slab(rail,sx*1.33,1.72-j*.244,1.65+j*.64,.05,.8,.05)
 }
 for(let n=0;n<4;n++){
  const edge=(x,y)=>[[x,y,1.62],[1.62,y,-x],[-x,y,-1.62],[-1.62,y,x]][n]
  for(const h of [12.61,13.41])bar(edge(-1.62,h),edge(1.62,h),.081,rail)
  for(let j=0;j<4;j++){
   const a=-1.62+j*.81
   bar(edge(a,12.62),edge(a,13.39),.052,rail)
   bar(edge(a,j%2?12.64:13.38),edge(a+.81,j%2?13.38:12.64),.064,rail)
  }
 }
 slab(navy,-2.04,12.495,-.45,.86,.132,2.11)
 disc(0,0,1.61,3.05,.88,.923,0x673e36)
 disc(0,0,14.81,15.97,.933,.66,white)
 disc(0,0,15.97,16.82,.66,.048,white)
 for(const x of [-.986,.986])for(const z of [-.986,.986]){
  disc(x,z,1.64,1.84,.485,.51,navy)
  disc(x,z,1.84,7.27,.513,.513,white)
  disc(x,z,7.27,7.36,.52,.521,0xa6b4c1)
  disc(x,z,7.36,7.56,.518,.498,white)
  disc(x,z,7.56,8.58,.498,.058,white)
  for(let j=0;j<24;j++){
   const t=(j%2?.095:-.095)+Math.sign(x)*.51
   stamp(box,0xad1a37,x+.511*Math.sin(t),2.23+j*.194,z+.511*Math.cos(t),.106,.167,.022,
    new T.Quaternion().setFromAxisAngle(up,t))
  }
 }
 const metal=new T.BufferGeometry()
 for(const [a,b] of [['position',pos],['normal',norm],['color',colors]])metal.setAttribute(a,new T.Float32BufferAttribute(b,3))
 metal.setIndex(faces);mount(metal,{vertexColors:true,roughness:.58,metalness:.12})
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=2048
 const b=canvas.getContext('2d')
 b.fillStyle='#f6f7f5';b.fillRect(0,0,1024,2048)
 for(const y of [22,71,445,849,1199,1524,1854,2032]){
  b.fillStyle='#bcc6cc';b.fillRect(0,y,1024,2)
 }
 b.textAlign='center';b.textBaseline='middle'
 b.fillStyle='#252b39';b.font='bold 84px CampusSong,CampusSans,"Songti SC","SimSun",serif'
 Array.from('中国航天').forEach((c,j)=>b.fillText(c,512,496+j*90))
 b.font='bold 28px Arial';b.fillText('CHINA',512,218)
 b.fillStyle='#d51226';b.fillRect(405,80,214,116)
 for(const [x,y,r] of [[439,113,18],[469,92,6],[481,104,6],[481,121,6],[469,135,6]]){
  b.beginPath();b.fillStyle='#ffda47'
  for(let j=0;j<10;j++){
   const a=-pi/2+j*pi/5,l=j%2?r*.38:r
   b.lineTo(x+l*Math.cos(a),y+l*Math.sin(a))
  }
  b.fill()
 }
 b.fillStyle='#bd1431';b.beginPath();b.arc(512,1037,94,0,2*pi);b.fill()
 b.fillStyle='#fff';b.font='italic 900 196px Arial';b.fillText('5',516,1049)
 for(let j=0;j<3;j++)b.fillRect(547,987+j*18,72,6)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const body=new T.CylinderGeometry(.933,.933,11.76,64,1,true)
 body.rotateY(pi).translate(0,8.93,0)
 mount(body,{map,roughness:.54})
}
