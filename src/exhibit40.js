// One horizontal exhibit, with the narrow dark band visible in the campus guide.
// https://hlj.cnr.cn/hljyw/20210424/t20210424_525470440.shtml
// https://finance.sina.com.cn/wm/2024-01-03/doc-inaafpka4486554.shtml
// The rail hides parts of the low green stands. Their spacing is approximate.
export function displayStands40(T,group,xs,z,axis,radius){
 const top=2.166,width=radius*.69
 const profile=new T.Shape()
 profile.moveTo(-width,0);profile.lineTo(width,0)
 for(let i=0;i<=24;i++){
  const u=width*(1-i/12)
  profile.lineTo(u,radius+.015-Math.sqrt(radius*radius-u*u))
 }
 profile.closePath()
 const cast=(geometry,color,poses)=>{
  const mesh=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({color,roughness:.65}),poses.length)
  const transform=new T.Object3D()
  poses.forEach(([x,y,d,w,h,b],j)=>{
   transform.position.set(x,y,d);transform.scale.set(w,h,b)
   transform.updateMatrix();mesh.setMatrixAt(j,transform.matrix)
  })
  mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
 }
 const panels=new T.ExtrudeGeometry(profile,{depth:.56,bevelEnabled:false})
 panels.translate(0,0,-.28).rotateY(Math.PI/2)
 const feet=[],plinth=[]
 for(const [x,adjustment=0] of xs){
  const base=axis-radius+adjustment
  plinth.push([x,top+.044,z,1.02,.1,width*2+.44])
  feet.push([x,top+.102,z,.86,.056,width*2+.25],
   [x,(base+top+.10)/2,z,.49,base-top-.10,width*1.72],
   [x,base-.034,z,.67,.074,width*2+.032])
 }
 const block=new T.BoxGeometry()
 cast(block,0x848582,plinth)
 cast(block,0x294638,feet)
 cast(panels,0x3e5845,xs.map(([x,adjustment=0])=>[x,axis-radius+adjustment,z,1,1,1]))
}

export function exhibit40(T,root){
 const name='卧震苍穹 · 展陈'
 if(root.getObjectByName(name))return
 const q=root.children.find(o=>o.userData?.label==='卧震苍穹广场'||o.name==='卧震苍穹广场')
 if(!q)return
 const c=Math.cos(.94),s=Math.sin(.94),pi=Math.PI
 let removed=0
 q.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh)return
  const g=o.geometry,p=g.attributes.position,idx=g.index?.array||Uint32Array.from({length:p.count},(_,j)=>j)
  const hit=new Uint8Array(p.count)
  for(let j=0;j<p.count;j++){
   const X=p.getX(j)-328,Z=p.getZ(j)+221
   if(Math.abs(X*c-Z*s)<17.9&&Math.abs(X*s+Z*c)<1.95&&p.getY(j)>2.12)hit[j]=1
  }
  let n=0
  for(let j=0;j<idx.length;j+=3){
   const a=idx[j],b=idx[j+1],d=idx[j+2]
   if(hit[a]&&hit[b]&&hit[d]&&p.getY(a)+p.getY(b)+p.getY(d)>6.55)continue
   idx[n++]=a;idx[n++]=b;idx[n++]=d
  }
  if(n===idx.length)return
  removed+=(idx.length-n)/3
  g.setIndex(new T.BufferAttribute(idx.slice(0,n),1))
  if(!n)o.visible=false
 })
 if(!removed)return
 const group=new T.Group()
 group.name=name;group.userData.removed40=removed;group.position.set(328,0,-221);group.rotation.y=.94;root.add(group)
 const add=(g,m,x=0,y=4.14,z=0)=>{
  const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;group.add(o);return o
 }
 const W=4096,H=1024,canvas=document.createElement('canvas');canvas.width=W;canvas.height=H
 const b=canvas.getContext('2d'),u=x=>(x+18)*W/36
 let seed=192007
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const tint=b.createLinearGradient(0,0,0,H)
 ;['#e0ded6','#fffef7','#ebeae6','#b5b1a7','#e0ded6'].forEach((color,i)=>tint.addColorStop(i/4,color))
 b.fillStyle=tint;b.fillRect(0,0,W,H)
 const rect=(x,w,col,y=0,h=H)=>{b.fillStyle=col;b.fillRect(u(x),y,w*W/36,h)}
 // Small red end face seen above the stair rail in the visitor's side view.
 rect(-17.40,.44,'#cf2024')
 for(const x of [-16.33,-14.81,-10.54,-8.4,-7.3,-5.22,-3.68,-1.75,1.88,4.38,5.1,7.05,9.96,12.49,13.26,14.74,16.23]){
  rect(x-.07,.14,'#65625c17');rect(x,.013,'#686866ac');rect(x+.013,.019,'#ffffffad')
  b.fillStyle='#4c494772'
  for(let y=2;y<H;y+=9)for(const dx of [-5,6])b.fillRect(u(x)+dx,y,1.55,1.55)
 }
 for(const x of [-10.82,-3.41,-2.43,5.02,13.35])rect(x,x===-10.82?.27:.186,'#191e31')
 for(let j=0;j<2;j++){
  b.save()
  if(j){b.translate(W,0);b.rotate(pi)}
  const X=x=>j?W-u(x):u(x)
  const first=Math.min(X(-10.42),X(-5.3))
  b.fillStyle='#9da4ac';b.fillRect(first,486,Math.abs(X(-10.42)-X(-5.3)),8)
  b.fillStyle='#fffef9';b.fillRect(first,493,Math.abs(X(-10.42)-X(-5.3)),3)
  b.fillStyle='#191b2a';b.beginPath();b.roundRect(Math.min(X(5.82),X(13.4)),491,Math.abs(X(13.4)-X(5.82)),29,11);b.fill()
  // The flag and lettering share a vertical reading direction when upright.
  b.save();b.translate(X(-13),505);b.rotate(-pi/2)
  b.scale(5.24,5.63)
  b.fillStyle='#d42029';b.fillRect(-15,-10,30,20)
  b.fillStyle='#ffdc55'
  for(const [x,y,r] of [[-10,-5,3],[-5,-8,1],[-3,-6,1],[-3,-3,1],[-5,-1,1]]){
   const start=r===3?-pi/2:Math.atan2(-5-y,-10-x)
   b.beginPath()
   for(let j=0;j<10;j++){
    const a=start+pi*.2*j,length=r*(j%2?.382:1)
    b.lineTo(x+Math.cos(a)*length,y+Math.sin(a)*length)
   }
   b.closePath();b.fill()
  }
  b.restore()
  b.fillStyle='#151a25';b.textAlign='center';b.textBaseline='middle'
  const lettering=(x,str,font)=>{
   b.save();b.translate(X(x),504);b.rotate(-pi/2);b.font=font;b.fillText(str,0,0);b.restore()
  }
  Array.from('中国航天').forEach((ch,i)=>lettering(-.88+i*.91,ch,'bold 76px CampusSong,CampusSans,"Songti SC","SimSun",serif'))
  lettering(3.70,'CZ-1','bold 63px Arial,sans-serif')
  b.strokeStyle='#1c3151';b.lineWidth=5;b.beginPath();b.arc(X(-4.96),510,32,0,2*pi);b.stroke()
  b.beginPath();b.moveTo(X(-4.96)-19,487);b.lineTo(X(-4.96)+15,510);b.lineTo(X(-4.96)-19,533);b.lineTo(X(-4.96)-6,510);b.fill()
  b.restore()
 }
 for(let j=0;j<6200;j++){
  b.fillStyle='rgba(90,74,49,'+(.012+random()*.035)+')'
  b.fillRect(random()*W,random()*H,.7+random()*4,2+70*random())
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mat=color=>new T.MeshStandardMaterial({color,roughness:.64})
 const enamel=new T.MeshStandardMaterial({map,roughness:.53}),silver=mat(0xd0d0cc),ivory=mat(0xf4f3e8)
 function panel(profile,material){
  const p=[],uv=[],index=[],n=64
  for(let j=0;j<profile.length;j++)for(let k=0;k<=n;k++){
   const [x,r]=profile[j],a=pi*(2*k/n-1),i=p.length/3
   p.push(x,Math.sin(a)*r,Math.cos(a)*r);uv.push((x+18)/36,k/n)
   if(j&&k)index.push(i-n-2,i-1,i,i-n-2,i,i-n-1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index)
  g.computeVertexNormals();add(g,material)
 }
 panel([[-17.37,0],[-17.36,.24],[-17.22,.44],[-16.97,.55],[-14.9,1.31],[-14.51,1.4],[-13.15,1.45],[-10.76,1.54],[-10.65,1.56],[-3.36,1.56],[-3.32,1.51],[-3.32,0]],enamel)
 panel([[-2.44,0],[-2.44,1.5],[-2.39,1.56],[13.27,1.56],[13.37,1.54],[16.55,1.46],[16.64,1.4]],enamel)
 // The end seen from the lower court is white with four dark round marks.
 // Paint them on the single closing face so there is no coplanar overlay.
 const end=document.createElement('canvas')
 end.width=end.height=512
 const brush=end.getContext('2d')
 brush.fillStyle='#fafaf6';brush.fillRect(0,0,512,512)
 const spot=(x,y,r,color)=>{
  brush.fillStyle=color;brush.beginPath();brush.arc(x,y,r,0,2*pi);brush.fill()
 }
 spot(256,256,256,'#c4c7c8')
 spot(256,256,251,'#fcfcf8')
 for(const x of [153,359])for(const y of [153,359]){
  spot(x,y,75,'#d8d8d3')
  spot(x,y,71,'#656a79')
  const paint=brush.createLinearGradient(x,y-70,x,y+70)
  paint.addColorStop(0,'#080c1c');paint.addColorStop(.8,'#21243b');paint.addColorStop(1,'#383b52')
  spot(x,y,68,paint)
 }
 const endMap=new T.CanvasTexture(end)
 endMap.colorSpace=T.SRGBColorSpace;endMap.anisotropy=4
 add(new T.CircleGeometry(1.4,64).rotateY(pi/2),new T.MeshStandardMaterial({map:endMap,roughness:.61}),16.64)
 panel([[-3.34,1.17],[-3.01,1.15],[-2.46,1.16],[-2.42,1.16]],mat(0x762928))
 for(const x of [-14.51,-10.83,-3.43,-2.27,4.99,13.32,16.47])panel([[x-.03,1.39],[x,Math.abs(x)>14?1.466:1.59],[x+.047,Math.abs(x)>14?1.466:1.59],[x+.067,1.39]],silver)
 const braces=new T.InstancedMesh(new T.CylinderGeometry(.046,.046,1,7),ivory,18),o=new T.Object3D()
 for(let i=0;i<18;i++){
  const point=k=>new T.Vector3(k%2?-3.37:-2.37,4.14+1.48*Math.sin(k*pi/9),1.48*Math.cos(k*pi/9))
  const a=point(i),d=point(i+1)
  o.position.lerpVectors(a,d,.5);o.scale.y=a.distanceTo(d);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.sub(a).normalize());o.updateMatrix();braces.setMatrixAt(i,o.matrix)
 }
 group.add(braces);braces.castShadow=braces.receiveShadow=true
 const shape=new T.Shape();shape.moveTo(13.79,1.36);shape.lineTo(15.18,2.04);shape.lineTo(16.93,2.04);shape.lineTo(16.56,1.35);shape.closePath()
 const silhouette=new T.ExtrudeGeometry(shape,{depth:.086,bevelThickness:.009,bevelSize:.009,bevelSegments:1}).translate(0,0,-.043)
 const edging=new T.InstancedMesh(silhouette,ivory,4)
 for(let j=0;j<4;j++){
  edging.setMatrixAt(j,new T.Matrix4().makeRotationX(pi*(.25+.5*j)).setPosition(0,4.14,0))
  edging.setColorAt(j,new T.Color(j===0||j===3?0xffffff:0x242a49))
 }
 edging.castShadow=edging.receiveShadow=true;group.add(edging)
 add(new T.BoxGeometry(7.61,.11,.24),mat(0x202636),9.61,5.735)
 displayStands40(T,group,[[-11.55,.05],[-4.34],[-.64],[4.51],[9.24],[14.12,.055]],0,4.14,1.56)
}
