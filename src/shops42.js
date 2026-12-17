// Ground plan and tenants from map.hit.edu.cn, POIs 10000900/901, 10605,
// 10431 and panorama Y44. Heights, kiosk order and parapets are estimates.
const PX=419.34,PZ=-487.26
const atPost=(x,z)=>z-PZ-.016*(x-PX)
export function shopsHeight42(x,z){
 if(x>398.40&&x<416.72&&z> -442.83&&z< -436.92)return 7.89
 if(x>400.48&&x<438.27&&z> -501.29&&z< -481){
  const d=atPost(x,z)
  if(d<=.3)return 11.21
  if(d<5.16)return 3.86
 }
 return 0
}
export function shopsLevel42(x,z){
 if(x>398.67&&x<416.55&&z< -437.0&&z> -451.65){
  const d=-437.278+.0227*(x-407.56)-z
  if(d<1.06||d>3.5&&d<4.29&&[399.47,403.27,411.85,415.65].some(u=>Math.abs(x-u)<.53))return 0
  if(d<6.47)return 101+Math.round(Math.min(7,Math.ceil((6.47-d)/.35))*7.5)
  return 109
 }
 if(shopsHeight42(x,z))return 0
 if(x>400.4&&x<438.28&&z< -468.34&&z> -483){
  if(x<407.76&&z< -478.95&&z> -483)return 0
  return 108
 }
 if(x>363.34&&x<387.86&&z> -447.68&&z< -433.6){
  if(z> -443.86&&z< -438.74&&Math.abs(x-375.5)>6)return 0
  return 110
 }
 if(x>185.3&&x<242.4&&z< -345.45&&z> -347.5&&z> -347.28+.0148*(x-213.86))return 0
 return null
}
export function shops42(T,root,i){
 if(i||root.getObjectByName('781 · 美食长廊'))return
 const mail=root.children.find(q=>q.name==='快递服务中心'||q.userData?.label==='快递服务中心')
 if(mail)root.remove(mail)
 // Retain the other fronts of the shared building. Move only trees planted
 // in the new loading hall and in the two pedestrian approaches.
 const transform=new T.Matrix4()
 for(const q of root.children){
  if(!q.isInstancedMesh)continue
  const school=q.name.startsWith('教学楼·窗格')
  const tree=q.name.startsWith('乔木'),windows=/^窗框·宿舍|^公寓外机/.test(q.name)
  if(!tree&&!windows&&!school)continue
  let used=0,dirty=false
  for(let k=0;k<q.count;k++){
   q.getMatrixAt(k,transform)
   const a=transform.elements,x=a[12],y=a[13],z=a[14]
   if(school&&x>399&&x<416&&z> -438&&z< -437&&y<7){dirty=true;continue}
   if(windows&&((x>400&&x<439&&z< -486&&z> -502)||
      (x>186&&x<242&&y<3.98&&Math.abs(z+346.13-(x-213.86)*.01478)<.28))){
    dirty=true;continue
   }
   if(tree){
    if(x>401&&x<438&&z> -484&&z< -473){
     if(z< -480||Math.abs(x-PX)<3){dirty=true;continue}
     a[14]=-471.33
     dirty=true
    }else if(x>369&&x<382&&z< -451&&z> -454){
     a[12]=x<375?366.4:384.4;a[14]=-449.2;dirty=true
    }
   }
   if(dirty)q.setMatrixAt(used,transform)
   used++
  }
  if(dirty){q.count=used;q.instanceMatrix.needsUpdate=true;q.boundingBox=null;q.computeBoundingSphere()}
 }
 const c=document.createElement('canvas')
 c.width=2048;c.height=1024
 const ctx=c.getContext('2d')
 const atlas=new T.CanvasTexture(c)
 atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4
 const labels=new T.MeshStandardMaterial({map:atlas,emissiveMap:atlas,emissive:0xffffff,emissiveIntensity:.27,roughness:.53})
 const structure=root.children.find(q=>q.name==='A09_公寓')?.material||
    new T.MeshStandardMaterial({vertexColors:true,roughness:.73})
 const col=new T.Color()
 let group,part,print
 const buffer=()=>({p:[],n:[],c:[],uv:[],id:[]})
 const section=(name,x,z,angle)=>{
  group=new T.Group();group.name=name;group.position.set(x,0,z);group.rotation.y=angle
  root.add(group);part=buffer();print=buffer()
 }
 function finish(){
  for(const a of [part,print]){
   if(!a.id.length)continue
   const g=new T.BufferGeometry()
   for(const [key,v,size] of [['position',a.p,3],['normal',a.n,3],['color',a.c,3],['uv',a.uv,2]])
    if(v.length)g.setAttribute(key,new T.Float32BufferAttribute(v,size))
   g.setIndex(a.id);g.computeBoundingSphere()
   const obj=new T.Mesh(g,a===part?structure:labels)
   obj.name=group.name+(a===part?' · 门窗与铺装':' · 门楣')
   obj.receiveShadow=true;obj.castShadow=a===part;group.add(obj)
  }
 }
 const box=(x,y,z,w,h,d,tint,all=true)=>{
  let l=x-w/2,r=x+w/2,b=y-h/2,a=y+h/2,f=z+d/2,k=z-d/2
  const A=[l,b,f],B=[r,b,f],C=[r,a,f],D=[l,a,f],E=[l,b,k],F=[r,b,k],G=[r,a,k],H=[l,a,k]
  function face(u,v,q,s,n,m){
   let j=part.p.length/3
   part.p.push(...u,...v,...q,...s)
   col.setHex(tint).multiplyScalar(m)
   for(let i=0;i<4;i++){part.n.push(...n);part.c.push(col.r,col.g,col.b)}
   part.id.push(j,j+1,j+2,j,j+2,j+3)
  }
  face(A,B,C,D,[0,0,1],1)
  face(D,C,G,H,[0,1,0],1.04)
  face(E,A,D,H,[-1,0,0],.87);face(B,F,G,C,[1,0,0],.95)
  if(all){face(F,E,H,G,[0,0,-1],.87);face(A,E,F,B,[0,-1,0],.6)}
 }
 let cx=0,cy=0
 function graphic(x,y,z,w,h,pixels,bg,paint){
  if(cx+pixels>c.width){cx=0;cy+=128}
  ctx.save();ctx.translate(cx,cy);ctx.fillStyle=bg;ctx.fillRect(0,0,pixels,128)
  ctx.beginPath();ctx.rect(3,3,pixels-6,122);ctx.clip()
  paint(pixels);ctx.restore()
  const u=(cx+3)/2048,v=1-(cy+125)/1024,r=(cx+pixels-3)/2048,t=1-(cy+3)/1024,j=print.p.length/3
  print.p.push(x-w/2,y-h/2,z,x+w/2,y-h/2,z,x+w/2,y+h/2,z,x-w/2,y+h/2,z)
  print.uv.push(u,v,r,v,r,t,u,t)
  for(let k=0;k<4;k++)print.n.push(0,0,1)
  print.id.push(j,j+1,j+2,j,j+2,j+3);cx+=pixels
 }
 function word(text,x,y,size,color='#fff5dc',max=1800,font='sans-serif'){
  ctx.fillStyle=color;ctx.font='bold '+size+'px CampusSans,CampusSong,'+font;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,x,y,max)
 }
 const frame=0x444846,black=0x1e2425,chrome=0xcecbc0
 function pane(x,z,w,h,y,door=false,tone=0x384958){
  box(x,y+h*.5,z,w,h,.048,tone,false)
  for(const s of [-1,1]){
   box(x+s*(w/2-.027),y+h*.5,z+.027,.044,h,.062,frame,false)
   box(x,y+h*(s>0?1:0),z+.041,w,.046,.058,frame,false)
  }
  box(x,y+h*.823,z+.042,w,.044,.059,frame,false)
  if(door){
   box(x,y+.151,z+.035,w-.058,.226,.077,chrome)
   for(const s of [-1,1])box(x+s*(w*.5-.143),y+1.22,z+.124,.041,.761,.068,chrome)
   box(x,y+h*.41,z+.068,w,.053,.06,0xd7d2b2)
  }
 }
 section('781 · 美食长廊',213.86,-346.098,Math.PI-.01478)
 // A continuous plinth below the occupied residential floors. Offset the
 // curtain wall inside each stall, with projecting transoms and corner returns.
 box(0,1.874,.132,56.84,3.75,.434,0x52433b)
 box(0,3.758,.574,56.97,.164,1.324,0x57504b)
 box(0,3.867,.589,57.01,.069,1.387,0xc4bcad)
 box(0,.086,.775,56.90,.172,1.683,0x867d70)
 box(0,.185,.79,57.01,.042,1.7,0xaba498)
 const stores=[[-28.25,-12.35,'麦当劳',0x272525],[-12.35,-6.48,'三只熊烘焙',0x724333],[-6.48,-1.03,'CREVO',0xc15c2f],
  [-1.03,9.85,'尚饮小食集',0x343d34],[9.85,16.02,'川小调',0x9d3429],[16.02,21.68,'铁板先生',0x292c2d],[21.68,28.25,'重庆小面',0x853628]]
 for(const [j,[a,b,name,color]] of stores.entries()){
  const w=b-a,x=(a+b)*.5,m=j===0?10:j===3?8:4
  box(x,3.212,.771,w-.043,.86,.765,color)
  box(x,2.752,.72,w-.061,.074,1.16,black)
  box(x,2.702,1.234,w-.37,.024,.058,0xffdea2)
  for(const r of [a+.079,b-.079])box(r,1.47,.695,.152,2.58,.658,0x625346)
  for(let k=0;k<m;k++){
   const u=a+.18+(k+.5)*(w-.36)/m,isDoor=k===m/2||k===m/2-1
   pane(u,.516,(w-.36)/m,2.493,.21,isDoor,[0x394e59,0x435863,0x40505e,0x213642][(k+2*j)%4])
   if(!isDoor){
    box(u,.484,.62,(w-.36)/m-.035,.514,.146,j?0x776456:0x463930)
    box(u,.793,.769,(w-.36)/m+.005,.078,.494,0x8e806a)
    if(k%2===0){
     box(u,1.565,.591,.75,1.092,.063,0x252321)
     graphic(u,1.564,.628,.695,1.021,96,['#aa3424','#e2a74e','#f2e2ba'][(j+k)%3],W=>{
      ctx.fillStyle='#f8e7be';ctx.beginPath();ctx.arc(W/2,70,31,0,Math.PI*2);ctx.fill()
      for(let h=0;h<8;h++){
       ctx.fillStyle=['#9b3325','#db8b38','#6f8045','#bb6329'][h%4]
       ctx.beginPath();ctx.ellipse(W/2,64+h*2,25-h,7,h*.6,0,Math.PI*2);ctx.fill()
      }
      word(name,W/2,22,15,'#fff6d5',79)
     })
    }
   }
  }
  for(let k=0;k<m;k++){
   const u=a+.18+(k+.5)*(w-.36)/m
   box(u,2.605,.621,.19,.067,.084,0xf5dca2)
   box(u,2.661,.605,.259,.063,.15,0x484239)
   if(k===m/2||k===m/2-1)continue
   for(let h=-2;h<=2;h++)box(u+h*.205,.469,.705,.042,.456,.047,j?0xac7950:0x724e35)
  }
  if(j===0){
   graphic(x,3.212,1.163,w-.12,.81,1664,'#272525',W=>{
    for(const t of [104,W-104]){
     ctx.lineWidth=11;ctx.strokeStyle='#ffbf10';ctx.lineCap='butt'
     ctx.beginPath();ctx.moveTo(t-47,110);ctx.bezierCurveTo(t-46,-9,t-1,-6,t,96)
     ctx.bezierCurveTo(t+1,-6,t+46,-9,t+47,110);ctx.stroke()
    }
    word('麦当劳',W*.346,68,95);word('McDonald’s',W*.631,68,86)
   })
  }else graphic(x,3.217,1.159,w-.11,.79,j===3?1024:640,'#'+color.toString(16),W=>{
   word(name,W*.5,67,j===3?93:85,'#fff3cf',W*.84)
   ctx.fillStyle='#f5ce8c';ctx.fillRect(19,110,W-38,2)
  })
 }
 for(let k=0;k<16;k++){
  const x=(k-7.5)*3.534
  for(let j=0;j<5;j++)box(x,3.987+j*3.132,.148,1.96,.066,.26,0xb9a88f,false)
 }
 // Awnings stop short of the vehicle lane.
 for(let k=0;k<7;k++){
  const x=-27.68+8.063*k
  box(x,.64,1.533,.055,.97,.065,frame)
  box(x,.993,1.544,.472,.616,.059,0x383939)
  graphic(x,.985,1.581,.403,.532,96,'#403830',W=>{
   for(const [j,name] of ['营业中','—','欢迎光临'].entries())word(name,W*.5,34+31*j,18)
  })
 }
 finish()
 // Low glazed pick-up arcade in front of a three-storey, flat-roofed block.
 section('乐收 · 繁荣街快递服务中心',PX,PZ,-.016)
 group.userData.label='快递服务中心'
 box(0,5.431,-5.81,37.32,10.862,11.62,0xc9c6bc)
 box(-7.34,5.43,-12.565,22.62,10.86,2.18,0xc9c6bc)
 box(0,10.926,-5.823,37.54,.196,11.93,0xe6e0d8)
 box(-7.34,10.921,-12.697,22.78,.167,2.034,0xdbd8cb)
 box(0,11.033,-5.822,37.17,.044,11.622,0x9c9992)
 for(let k=0;k<16;k++){
  const x=(k-7.5)*2.302
  for(let row=0;row<2;row++){
   const y=4.287+row*3.14
   box(x,y+.94,.026,1.49,2.092,.106,0xa8a397)
   pane(x,.124,1.352,1.89,y,false,[0x4b5c69,0x43565e,0x566065,0x34424f][(k+row)%4])
   box(x,y+.94,.178,.053,1.874,.076,0xcfcfc9)
   box(x,y-.067,.18,1.55,.114,.25,0xe2e0d7)
  }
  if(k>0&&k<15){
   box(x-1.151,7.019,.144,.255,6.614,.292,0xe0ddd7)
   box(x-1.151,7.104,.298,.203,6.312,.031,0xa29d94)
  }
 }
 for(const s of [-1,1]){
  box(s*18.565,5.28,-5.916,.486,10.519,.161,0xaca79d)
  box(s*18.484,1.771,2.19,.277,3.512,4.55,0xccc9c0)
  for(let k=0;k<6;k++)box(s*18.711,5.869,-.5-2*k,.121,9.935,.022,0x989286)
 }
 box(0,1.68,2.043,36.99,3.236,4.184,0x303a41)
 box(0,3.526,2.423,37.492,.281,4.942,0xaba9a4)
 box(0,3.712,2.417,37.67,.116,5.032,0xd9d8cc)
 for(let k=0;k<24;k++){
  const u=(k-11.5)*1.522
  const door=[3,4,11,12,19,20].includes(k)
  pane(u,4.201,1.531,2.356,.193,door,[0x314353,0x394652,0x4b585f,0x37424f][k%4])
  if(!door){
   box(u,.41,4.279,1.45,.356,.093,0x626b6d)
   for(let r=0;r<3;r++){
    const y=.754+.403*r
    box(u,y,4.224,1.34,.061,.036,0x838575)
    for(let x=0;x<3;x++){
     const h=.178+.044*((k+r+x)%4)
     box(u+(x-1)*.426,y+h/2+.024,4.24,.388,h,.028,[0x83654b,0x675146,0x70695e,0x675749][(r+x+k)%4])
    }
   }
  }
 }
 box(0,3.004,4.298,37.175,.881,.39,0x343f48)
 graphic(0,3.008,4.514,13.47,.787,1472,'#343f48',W=>{
  word('乐 收 快 递 服 务 中 心',W*.5,69,96,'#ffeddb')
 })
 for(let s of [-1,1]){
  graphic(s*12.50,3.008,4.51,7.947,.78,864,'#343f48',W=>{
   word(s<0?'取 件 入 口':'寄 件 服 务',W*.5,67,70,'#f4e4cd')
  })
 }
 // Recessed dark apron, two bollard rows and the paved approach to the street.
 box(0,.03,11.658,37.11,.178,14.81,0x978f88)
 // Continuous tiled apron, with slab joints rather than coplanar stripes.
 for(let k=0;k<24;k++)for(let j=0;j<10;j++){
  const shade=[0xb7b1a5,0xbab4ab,0xb7b3ad,0xafa99f,0xb5afa9][(31*j+k*k+j*k)%5]
  box((k-11.5)*1.545,.122,4.998+j*1.48,1.533,.032,1.467,shade,false)
 }
 for(const s of [-1,1]){
  box(s*18.55,.16,11.547,.127,.158,14.559,0xc5b8a8)
  for(let k=0;k<8;k++){
   const x=s*(4.1+1.89*k)
   box(x,.53,14.388,.137,.834,.141,0x73777a)
   for(let j=0;j<2;j++)box(x,.693+.137*j,14.388,.144,.064,.148,0xcebd88)
  }
  for(let k=0;k<9;k++)box(s*13.664,.156,5.745+.224*k,4.774,.012,.113,0xdcd0a8,false)
 }
 // Earlier campus panorama also shows the dark SF fascia and orange return.
 box(-15.13,.915,8.318,6.62,1.671,.172,0xb35d3d)
 box(-18.48,.916,6.428,.208,1.675,3.913,0xb85b37)
 graphic(-15.13,.972,8.428,6.645,1.482,576,'#252931',W=>{
  word('SF',89,67,75,'#eff1f3');word('EXPRESS',350,42,49);word('顺 丰 速 运',349,91,38)
 })
 finish()
 // Building 22. The original group holds the high windows and photograph-
 // derived plaque. Fill the hardscape between this entrance and 综合楼.
 section('网信办 · 繁荣街院落',375.5,-433.15,Math.PI)
 const paving=0xb4927d
 box(0,.052,16.395,24.77,.195,3.776,paving)
 const bricks=root.getObjectByName('入口 · 红色砖坪')
 if(bricks){
  const g=new T.PlaneGeometry(24.718,3.758,1,1).rotateX(-Math.PI/2)
  const uv=g.attributes.uv
  for(let k=0;k<uv.count;k++)uv.setY(k,uv.getY(k)*.259)
  const o=new T.Mesh(g,bricks.material)
  o.name='网信办 · 砖坪收口';o.position.set(0,.166,16.39);o.receiveShadow=true
  group.add(o)
 }
 for(const side of [-1,1]){
  // Parking bays open on the centreline. Preserve both door sight-lines.
  for(let k=0;k<9;k++){
   const z=1.144+1.865*k
   box(side*12.492,.10,z,.179,.268,1.836,0xa89481)
  }
 }
 for(const s of [-1,1]){
  for(let j=0;j<4;j++){
   const x=s*(4.23+2.637*j)
   box(x,.191,8.01,.091,.01,5.19,0xe4ddc7,false)
   box(x-s*1.305,.201,5.84,1.763,.022,.139,0x656763)
  }
  for(let j=0;j<4;j++){
   const x=s*(4.145+2.446*j)
   box(x,.434,14.535,.137,.689,.15,chrome)
   box(x,.662,14.535,.141,.08,.152,0xaa3d34)
  }
 }
 box(0,.142,14.502,5.25,.12,.423,0xb5a494)

 finish()
 // The neighbouring high portico and shared brick court seen from Y44.
 section('综合楼 · 繁荣街门厅',407.56,-437.278,Math.PI-.0227)
 box(0,3.759,.329,17.63,7.51,.906,0xd1cabb)
 box(0,6.821,2.79,17.73,1.383,4.76,0xd8d4c9)
 box(0,7.611,2.69,18.04,.219,5.28,0xe6e2da)
 box(0,7.791,2.67,17.89,.15,5.127,0xc9c5b7)
 for(const x of [-8.09,-4.29,4.29,8.09]){
  box(x,3.542,3.908,.613,5.171,.736,0xddd9cf)
  box(x,1.253,3.906,.686,.395,.807,0xa6a29b)
 }
 for(let k=0;k<7;k++)box(0,.075*(7-k),2.146+.175*k,17.594,.15*(7-k),4.44+.35*k,0xb7afa0)
 for(let j=0;j<6;j++)pane((j-2.5)*1.132,.868,1.119,4.442,1.085,true)
 for(const a of [-1,1]){
  box(a*6.42,3.051,.825,2.274,3.319,.113,0x57514d)
  for(let j=0;j<7;j++)box(a*6.42,3.786-.189*j,.909,1.27+(j%3)*.236,.046,.039,0xb1a896)
 }
 graphic(0,6.823,5.184,17.69,1.335,1216,'#aaa89f',W=>word('计算机科学与技术学院',W*.5,69,68,'#5a452a'))
 box(0,.061,10.723,17.839,.156,8.17,0x917d73)
 if(bricks){
  const g=new T.PlaneGeometry(17.817,8.127).rotateX(-Math.PI/2)
  const uv=g.attributes.uv
  for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*.72,uv.getY(k)*.56)
  const o=new T.Mesh(g,bricks.material)
  o.name='综合楼 · 入口铺地';o.position.set(0,.16,10.72);o.receiveShadow=true
  group.add(o)
 }
 finish()
 atlas.needsUpdate=true
 // Reuse the campus car batches. This pass runs before originalFleet27.
 for(let k=0;k<4;k++){
  const cars=new T.InstancedMesh(new T.BoxGeometry(),structure,k<2?2:1)
  cars.name='小车'+k;cars.userData.parked42=true
  for(let j=0;j<cars.count;j++){
   const slot=k+j*4,x=375.5+[-10.86,-8.18,-5.57,5.57,8.18,10.86][slot]
   cars.setMatrixAt(j,new T.Matrix4().makeRotationY((slot%2?1:-1)*Math.PI/2).setPosition(x,.189,-441.226))
  }
  root.add(cars)
 }
}
