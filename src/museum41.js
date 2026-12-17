// Museum forecourt, near the entrance. The exhibit is visible through the curtain wall.
// Reference view https://dimg04.c-ctrip.com/images/1mh1l12000gdw06b7FB16_W_640_10000.jpg
export function museum41(T,root,i){
 if(i!==2 || root.getObjectByName('航天馆 · 玻璃展柜'))return
 const hall=root.children.find(o=>o.name==='航天馆'||o.userData.label==='航天馆')
 if(!hall)return
 const rad=77*Math.PI/180,C=Math.cos(rad),S=Math.sin(rad)
 let removed=0
 hall.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh)return
  const g=o.geometry,p=g.attributes.position,I=g.index?.array||Uint32Array.from({length:p.count},(_,k)=>k)
  const hit=new Uint8Array(p.count)
  for(let k=0;k<p.count;k++){
   const x=p.getX(k)-278,z=p.getZ(k)+109,u=x*C+z*S,v=z*C-x*S,y=p.getY(k)
   if(u>13.37&&u<17.245&&v>25.296&&v<28.37&&y>.827&&y<30.43)hit[k]=1
  }
  const kept=[]
  for(let k=0;k<I.length;k+=3){
   const a=I[k],b=I[k+1],c=I[k+2]
   if(hit[a]&&hit[b]&&hit[c] && Math.min(p.getY(a),p.getY(b),p.getY(c))<30.32)continue
   kept.push(a,b,c)
  }
  if(kept.length<I.length){
   removed+=(I.length-kept.length)/3
   g.setIndex(kept)
   if(!kept.length)o.visible=false
  }
 })
 if(!removed)return
 const display=new T.Group()
 display.name='航天馆 · 玻璃展柜';display.userData.removed=removed
 display.position.set(278+15.309*C-26.81*S,0,-109+15.309*S+26.81*C);display.rotation.y=-rad;root.add(display)
 const paint=(color,metalness=.08,roughness=.5)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const nickel=paint(0xb0bfc7,.45,.34),rubber=paint(0x314954),back=paint(0x54738a),base=paint(0x7a8992)
 function add(g,m,x=0,y=0,z=0){
  const o=new T.Mesh(g,m)
  o.position.set(x,y,z);o.castShadow=!m.transparent;o.receiveShadow=true;display.add(o);return o
 }
 const boxes=new Map()
 function box(m,...v){if(!boxes.has(m))boxes.set(m,[]);boxes.get(m).push(v)}
 box(back,0,15.62,-1.494,3.63,29.5,.126)
 for(let k=0;k<8;k++)box(base,-1.52+k*.435,15.62,-1.418,.017,29.5,.035)
 box(rubber,0,1.12,0,3.53,.17,2.72)
 box(nickel,0,1.235,0,3.37,.09,2.48)
 box(base,0,1.455,0,3.10,.36,2.21)
 box(nickel,0,1.68,0,3.15,.089,2.28)
 for(const x of [-1.825,1.825]){
  for(const z of [-1.337,1.371]){
   box(nickel,x,15.66,z,.113,29.43,.132)
   box(rubber,x-.025,15.66,z+.073,.019,29.42,.024)
  }
 }
 for(const y of [1.015,5.113,9.267,13.427,17.608,21.795,25.991,28.605,30.334]){
  box(nickel,0,y,1.38,3.756,.068,.129)
  box(rubber,0,y-.038,1.41,3.75,.023,.082)
  for(const x of [-1.825,1.825])box(nickel,x,y,.018,.104,.077,2.758)
 }
 const make=(w,h)=>{
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
  const b=canvas.getContext('2d'),m=new T.CanvasTexture(canvas)
  m.colorSpace=T.SRGBColorSpace;m.anisotropy=4
  return [b,m]
 }
 const [b,map]=make(768,3072)
 const H=3072
 function line(y,h,color){b.fillStyle=color;b.fillRect(0,H-y*100,768,h)}
 b.fillStyle='#f3f2ed';b.fillRect(0,0,768,H)
 for(const h of [2.7,4.02,6.7,9.7,12.7,16.2,19.9,21.35,23.7,24.5,25.5]){
  line(h,.87,'#8c9297');line(h-.022,1.6,'#fff')
 }
 for(const h of [2.4,12.59,19.7,21.24,25.1]){
  line(h,h>18?15:20,h===12.59?'#9b9d93':'#2061a1')
 }
 {
  b.save();b.translate(384,H)
  b.fillStyle='#154c86';b.textAlign='center';b.textBaseline='middle'
  b.font='bold 66px CampusSans,CampusSong,"PingFang SC","Microsoft YaHei",sans-serif'
  for(const [k,ch] of [...'中国航天'].entries()) b.fillText(ch,0,-17.1*100+k*107)
  b.font='bold 68px Arial,sans-serif'
  for(const [k,ch] of [...'CZ-2F'].entries())b.fillText(ch,0,-1080+k*87)
  b.strokeStyle='#235592';b.lineWidth=5;b.beginPath();b.arc(0,-1827,34,0,2*Math.PI);b.stroke()
  b.beginPath();b.moveTo(0,-1860);b.lineTo(-22,-1809);b.lineTo(0,-1831);b.lineTo(22,-1809);b.fill()
  b.fillStyle='#a37d33';b.font='bold 53px serif';b.fillText('神',0,-2060);b.fillText('舟',0,-2000)
  b.fillStyle='#bf2433';b.fillRect(-55,-2340,110,67);b.fillStyle='#ffdd72';b.font='29px CampusSong,serif';b.fillText('★',-33,-2321)
  for(let j=0;j<4;j++)b.fillRect(-18+6*Math.sin(j*1.08),-2337+j*9,4,4)
  b.strokeStyle='#6a747d';b.lineWidth=2
  for(let j=-1;j<=1;j++)b.strokeRect(j*98-21,-2480,42,44)
  b.restore()
 }
 // Painted scale model of the crewed-spaceflight exhibit.
 const white=new T.MeshStandardMaterial({map,roughness:.42,emissive:0xc3e6ff,emissiveIntensity:.23,emissiveMap:map})
 function form(profile,mat,offset=0,dz=0,n=40){
  const p=[],uv=[],tri=[]
  for(let j=0;j<profile.length;j++)for(let k=0;k<=n;k++){
   const [h,r]=profile[j],a=Math.PI*(2*k/n-1),i=p.length/3
   p.push(Math.sin(a)*r,h,Math.cos(a)*r)
   uv.push(k/n,h*100/H)
   if(j&&k)tri.push(i-n-2,i-n-1,i,i-n-2,i,i-1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(tri)
  g.computeVertexNormals();add(g,mat,offset,0,dz);return g
 }
 form([[1.72,.845],[2.55,.862],[2.77,.834],[19.81,.831],[20.02,.867],[21.08,.872],[21.5,1.015],[24.65,1.015],[25.33,.945],[25.78,.586],[25.89,.24],[26.62,.191],[26.74,.139],[28.61,.054],[28.93,0]],white)
 const [brush,trim]=make(384,1024)
 brush.fillStyle='#e6e6e1';brush.fillRect(0,0,384,1024)
 for(let j=0;j<14;j++){
  brush.fillStyle=(j%2?'#f4f1df':'#ab2737');brush.fillRect(168,395+j*38,48,38)
  brush.fillStyle=(j%2?'#ab2737':'#f4f1df');brush.fillRect(216,395+j*38,48,38)
 }
 const sides=new T.MeshStandardMaterial({map:trim,roughness:.57,emissive:0x879aaf,emissiveIntensity:.11})
 for(const x of [-1.16,1.16]){
  const panel=form([[1.72,.339],[2.06,.388],[9.94,.388],[10.42,.31],[11.11,.125],[11.37,0]],sides,x,-.035,22)
  const t=panel.attributes.uv
  for(let j=0;j<t.count;j++)t.setY(j,t.getY(j)*2.55)
 }
 // Thin, partly reflective glass. Only the near face is drawn.
 const glass=new T.MeshStandardMaterial({color:0x6cafcb,transparent:true,opacity:.19,roughness:.17,metalness:.22,depthWrite:false})
 const [sky,reflection]=make(256,1024)
 sky.fillStyle='rgba(111,176,217,.21)';sky.fillRect(0,0,256,1024)
 for(const [x,w] of [[0,10],[18,4],[216,19],[242,14]]){
  sky.fillStyle='rgba(214,244,255,.16)';sky.fillRect(x,0,w,1024)
 }
 sky.beginPath();sky.moveTo(0,518);sky.lineTo(256,401);sky.lineTo(256,432);sky.lineTo(0,547);sky.fillStyle='rgba(195,229,245,.15)';sky.fill()
 const front=new T.MeshStandardMaterial({map:reflection,transparent:true,opacity:.94,roughness:.13,depthWrite:false})
 add(new T.PlaneGeometry(3.61,29.28),front,0,15.68,1.368)
 for(const s of [-1,1])add(new T.PlaneGeometry(2.684,29.28),glass,1.805*s,15.68,.02).rotation.y=s*Math.PI*.5
 const unit=new T.BoxGeometry(),obj=new T.Object3D()
 for(const [material,rows] of boxes){
  const mesh=new T.InstancedMesh(unit,material,rows.length)
  rows.forEach(([x,y,z,w,h,d],j)=>{obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.updateMatrix();mesh.setMatrixAt(j,obj.matrix)})
  mesh.castShadow=mesh.receiveShadow=true;display.add(mesh)
 }
}
