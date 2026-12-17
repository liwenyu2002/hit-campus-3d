// 思民楼一层。馆方导览的校训墙、两侧内折墙、木色环廊和咖啡窗
// https://vrar.bookan.com.cn/?id=52324&gid=110
// https://lib.hit.edu.cn/2022/0601/c14768a276264/page.htm
// Keep the two working doors in the south vestibule. The original hall floor
// goes all the way to the stairs, although its walk raster ended at the gates.
const axis=215.35

function lobby(x,z){
 if(z> -79.85||z< -104.6||x<205.28||x>225.42)return null
 const dx=x-axis,a=Math.abs(dx)
 if(z> -90.04){
  // Splayed walls, the desk on the right, and the low map kiosk.
  if(a>Math.min(7.36,4.77+Math.max(0,-z-83.79)))return 0
  if(a<2.45&&z< -86.38&&z> -89.92)return 0
  if(z< -87.25&&Math.abs(a-3.188)>.536)return 0
  return 109
 }
 // The two white supports, coffee counter, exhibition panels and stairs all
 // stand on the original terrazzo slab. No change to the roof/flight mask.
 if(a>9.52||a>109.17+z)return 0
 if((a-5.249)**2+(z+93.434)**2<.90**2)return 0
 if((a-9.12)**2+(z+92.85)**2<.89**2)return 0
 if(dx>8.67&&z> -97.81&&z< -91.65)return 0
 if(dx< -8.74&&z< -93.41&&z> -99.51)return 0
 if(a>2.95&&a<6&&z< -96.37)return 0
 if(a<=2.95&&z< -99.69)return 0
 return 109
}

// Fold the two inner lanes on each side into one open bay. Remove the old
// blades, sill and centre pedestal by survey position before terrain splitting.
function openBays(T,geo){
 const a=geo.index.array,p=geo.attributes.position.array
 let n=0
 for(let j=0;j<a.length;j+=3){
  const k=a[j]*3,u=a[j+1]*3,v=a[j+2]*3
  if(p[k+2]>-89.37&&p[k+2]<-87.22&&p[k+1]>.1615&&p[k+1]<1.765){
   const x=Math.abs((p[k]+p[u]+p[v])/3-axis)
   if(x>2.37&&x<4.003)continue
   if(x>2.22&&x<4.15&&Math.abs(p[k+1]-1.111)<.002&&Math.abs(p[u+1]-.226)<.002)continue
   if(x>2.22&&x<4.15&&p[k+1]>.462&&p[k+1]<.51&&p[u+1]>.462&&p[u+1]<.51&&p[v+1]>.462&&p[v+1]<.51)continue
  }
  if(n!==j){a[n]=a[j];a[n+1]=a[j+1];a[n+2]=a[j+2]}
  n+=3
 }
 geo.setIndex(new T.BufferAttribute(a.subarray(0,n),1))
}

export function library51(T,root,i,nav){
 if(i!==0)return
 const hall=root.children.find(m=>m.userData.label==='图书馆')
 const shell=hall?.children.find(m=>m.material?.name==='建筑与景观')
 if(!shell?.geometry.index||hall.userData.library51)return
 hall.userData.library51=true
 openBays(T,shell.geometry)
 const old=nav.level
 nav.level=(x,z)=>lobby(x,z)??old(x,z)

 const vertices=[],colors=[],indices=[],uv=[],rgb=new T.Color()
 function quad(a,b,c,d,color,light=1){
  const k=vertices.length/3
  rgb.setHex(color).multiplyScalar(light)
  for(const p of [a,b,c,d]){vertices.push(p[0]+axis,p[1],p[2]);colors.push(rgb.r,rgb.g,rgb.b)}
  indices.push(k,k+1,k+2,k,k+2,k+3)
 }
 function box(x,y,z,w,h,d,col,top=col){
  const l=x-w/2,r=x+w/2,a=z+d/2,b=z-d/2,t=y+h
  const p=[[l,y,a],[r,y,a],[r,y,b],[l,y,b]],q=p.map(([u,,v])=>[u,t,v])
  for(let j=0;j<4;j++){
   const k=(j+1)%4
   quad(p[j],p[k],q[k],q[j],col,j%2?.87:1)
  }
  quad(...q,top,1.08)
  if(y>.18)quad(...p.reverse(),col,.61)
 }
 function finish(name,mat){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  if(uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices.slice())
  g.computeVertexNormals()
  g.computeBoundingSphere()
  const m=new T.Mesh(g,mat)
  m.name=name
  hall.add(m)
  vertices.length=colors.length=indices.length=uv.length=0
 }

 const ivory=0xedece4,iron=0x4c5152,rail=0xabaeab,oak=0xb0865c
 for(const s of [-1,1]){
  for(const [u,z,q] of [[2.237,-88.401,1],[4.139,-88.605,-1]]){
   box(s*(u+q*.139),.364,z+.133,.039,.677,.765,0x23282b)
   box(s*(u+q*.139),1.041,z+.133,.044,.02,.77,iron)
  }
  // Blue floor arrows are part of the virtual walk, one at each approach.
  for(const d of [-1,1]){
   const x=s*3.188,z=-88.503+d*1.25
   box(x,.162,z,.65,.006,.417,0x365b79)
   for(const t of [-1,1]){
    const v=t*.185
    quad([x,.171,z-.147*d],[x+v,.171,z+.023*d],[x+v,.171,z+.12*d],[x,.171,z-.05*d],ivory)
   }
  }
  // Recessed double doors on the rear returns, shallow reveal and push bars.
  const start=vertices.length
  box(0,.162,0,1.918,2.617,.147,0x787975)
  for(const t of [-1,1]){
   const u=t*.452
   box(u,.172,.085,.896,2.274,.043,0xdfd8c9)
   box(u,.191,.109,.89,.143,.013,rail)
   box(t*.109,1.018,.141,.025,.304,.038,iron)
   for(const y of [1.04,1.28])box(t*.109,y,.119,.025,.025,.03,iron)
  }
  box(0,2.475,.094,1.793,.25,.048,0x8b928e)
  box(0,2.518,.127,.385,.136,.035,0x4e9e73)
  for(let k=start;k<vertices.length;k+=3){
   const u=vertices[k]-axis,v=vertices[k+2]
   vertices[k]=axis+7.61*s+(u-s*v)*Math.SQRT1_2
   vertices[k+2]=-102.109+(s*u+v)*Math.SQRT1_2
  }
  // Anti-slip strips and oak-capped stainless rails following the model's risers.
  for(let j=0;j<13;j++){
   box(4.5*s,.164+.154*(j+1),-96.793-.315*j,2.19,.009,.038,0x767975)
  }
  for(const h of [.4,.8]){
   for(const t of [-1,1]){
    const u=4.5*s+t*1.088,z=-96.804,b=.307+h
    quad([u,b,z],[u,b+1.951,z-3.914],[u,b+1.976,z-3.914],[u,b+.025,z],rail)
   }
  }
 }
 // Infills below the stair returns and a low plinth against the central pier.
 box(0,.162,-101.559,6.73,1.851,1.866,0xc6c3bc)
 box(0,2.006,-101.563,.158,1.904,1.846,0xa39d91)
 box(0,.165,-100.594,6.718,.143,.061,0x77766f)
 box(0,.165,-100.405,5.57,.298,.422,0xada898,0xd8d4cc)
 box(0,.161,-89.635,4.153,.121,.175,0x706e69)
 box(0,.802,-89.621,2.066,1.756,.124,iron)
 // The large red panel on the left sits over a low, wheeled white partition.
 box(-9.852,.75,-96.281,.12,2.17,5.494,0x772b34)
 for(let j=0;j<3;j++){
  const z=-98.083+j*1.802
  box(-9.49,.256,z,.139,.771,1.785,0xdededa)
  for(const t of [-1,1]){
   box(-9.49,.206,z+t*.702,.547,.058,.069,iron)
   for(const u of [-1,1])box(-9.49+u*.19,.164,z+t*.702,.061,.042,.064,0x2d3034)
  }
 }
 // Coffee counter in the east wall. Fit the low wooden stools and the service
 // ledge to the six existing bays, leaving the original glass and fascia visible.
 for(let j=0;j<6;j++){
  const z=-96.902+j*.865
  if(j===5)continue // existing potted palm
  box(9.171,.661,z,.364,.059,.578,0x825d3b,oak)
  box(9.058,.431,z,.04,.042,.614,iron)
  for(const s of [-1,1]){
   box(9.058,.163,z+s*.269,.042,.498,.043,iron)
   box(9.005,.721,z+s*.231,.029,.298,.032,iron)
  }
  box(9.005,.967,z,.04,.118,.509,oak)
  box(9.558,2.77,z,.442,.053,.764,iron)
  box(9.548,2.743,z,.234,.025,.466,0xffedc3)
 }
 // Continuous oak ledge and brushed metal espresso station. Keep the
 // counter and service equipment behind the existing stool collision row.
 box(9.67,1.073,-95.215,.632,.081,4.477,0x764f32,0xc79b6a)
 box(9.363,1.106,-95.215,.017,.027,4.433,0xc6ae86)
 box(9.706,1.156,-94.608,.493,.068,.819,iron)
 box(9.855,1.224,-94.608,.179,.355,.77,rail)
 box(9.693,1.518,-94.608,.482,.167,.814,0x354047,rail)
 for(const s of [-1,1]){
  const z=-94.608+s*.197
  box(9.602,1.452,z,.111,.071,.152,rail)
  box(9.492,1.451,z,.154,.039,.036,iron)
  box(9.437,1.56,z,.047,.056,.128,0x87aaa6)
  box(9.601,1.227,z,.106,.093,.11,ivory)
  box(9.601,1.251,z+s*.067,.031,.046,.032,ivory)
 }
 for(let j=0;j<4;j++){
  const z=-96.94+j*.162
  for(let k=0;k<3-(j%2);k++)box(9.531,1.156+k*.058,z,.103,.093,.108,ivory)
 }
 box(9.539,1.155,-93.834,.186,.193,.218,0x946c4a)
 for(let j=0;j<7;j++)box(9.543+j*.008,1.305,-93.907+.021*j,.009,.126+j*.009,.009,iron)
 for(const z of [-96.5,-95.58]){
  box(9.802,1.589,z,.103,.869,.764,iron)
 }
 // Exhibition recess in the stair return. Leave the upper circulation closed.
 box(0,.658,-100.578,5.587,1.665,.114,oak)
 box(0,2.323,-100.475,5.652,.051,.316,iron)
 for(let j=-2;j<=2;j++)box(j*1.091,2.302,-100.391,.746,.021,.071,0xffedc3)
 // Mixed foliage with individual arched leaf blades in the low stone planter.
 box(0,.461,-100.413,5.398,.012,.303,0x554335)
 for(let i=0;i<19;i++)for(let j=0;j<8;j++){
  const a=j*2.4+i,b=.195+.055*Math.sin(2.1*i+j),x=(i-9)*.27
  const y=.712+.113*Math.sin(a*1.43),z=-100.418
  const u=b*Math.cos(a),v=.18*Math.sin(a),l=-.052*Math.sin(a),r=.052*Math.cos(a)
  const tip=[x+u,y-.047,z+v],mid=[x+u*.65,y,z+v*.65],stem=[x,.468,z]
  for(const s of [-1,1]){
   quad(stem,[mid[0]+s*l,y-.04,mid[2]+s*r],tip,mid,s===1?0x54805a:0x356041)
  }
 }
 // Narrow light coves, set below the existing gallery's oak front.
 for(const s of [-1,1]){
  box(9.853*s,3.107,-94.119,.202,.11,11.39,ivory)
  box(9.828*s,3.084,-94.119,.065,.025,11.36,0xffedd3)
 }
 finish('思民楼 · 一层中庭',shell.material)

 // One atlas for all the replaceable displays. The content is illustrative.
 // Collection names follow https://lib.hit.edu.cn/14765/list.htm
 if(typeof document==='undefined')return
 const atlas=document.createElement('canvas')
 atlas.width=1024
 atlas.height=864
 const c=atlas.getContext('2d')
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const label=(text,x,y,size,col)=>{
  c.fillStyle=col;c.font='600 '+size+'px CampusSans,CampusSong,"PingFang SC","Microsoft YaHei",sans-serif'
  c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y)
 }
 function panel(x,y,z,w,h,dir,left,top,width,height){
  const u=Math.cos(dir)*w/2,v=Math.sin(dir)*w/2
  quad([x-u,y,z-v],[x+u,y,z+v],[x+u,y+h,z+v],[x-u,y+h,z-v],0xffffff)
  const a=(left+3)/1024,b=(left+width-3)/1024,l=1-(top+3)/864,r=1-(top+height-3)/864
  uv.push(a,r,b,r,b,l,a,l)
 }
 const white='#f7f0dc',gold='#efca83',blue='#23425a'
 rect(0,0,1024,286,blue)
 // Stepped skyline and the paired portico of the main building.
 for(const s of [-1,1])for(let j=0;j<7;j++){
  const n=212+30*s*(j+1)
  rect(n-13,134+10*j,28,122-10*j,'#6b8a99')
  for(let k=0;k<3;k++)rect(n-8,145+10*j+k*15,15,7,'#243d55')
 }
 rect(156,101,112,155,'#d8c7ad')
 for(let j=0;j<5;j++)rect(166+20*j,137,10,118,blue)
 rect(146,122,132,6,white)
 rect(161,94,102,6,white)
 rect(204,41,3,54,white)
 rect(207,41,38,24,'#bc4143')
 rect(0,254,464,5,gold)
 label('哈尔滨工业大学图书馆',736,109,45,white)
 rect(535,161,400,2,gold)
 label('H A R B I N    I N S T I T U T E    O F    T E C H N O L O G Y',736,191,14,gold)
 panel(0,.692,-100.509,5.495,1.594,0,0,0,1024,286)
 rect(0,286,1024,305,'#ad2336')
 for(let j=0;j<6;j++)rect(45,315+j*2,930,1,'#c38365')
 label('哈 工 大 精 神',512,371,45,gold)
 for(const [j,line] of ['铭记责任　竭诚奉献','求真务实　崇尚科学','海纳百川　协作攻关','自强不息　开拓创新'].entries()){
  label(line,283+458*(j%2),444+64*Math.floor(j/2),34,white)
 }
 rect(45,557,930,2,gold)
 panel(-9.782,1.09,-96.281,5.416,1.793,-Math.PI/2,0,286,1024,305)
 rect(0,591,373,273,blue)
 label('馆 藏 布 局',186,628,26,white)
 for(const [j,line] of ['3F　科技图书借阅区','2F　总服务台　　　','1F　入馆大厅　　　'].entries()){
  rect(24,657+62*j,324,1,'#648da4')
  label(line,184,688+62*j,23,white)
 }
 panel(0,.831,-89.692,1.988,1.691,Math.PI,0,591,373,273)
 for(let j=0;j<2;j++){
  const x=373+j*245
  rect(x,591,245,273,['#44372d','#314743'][j])
  if(j){
   label('咖 啡 吧',x+122,627,28,gold)
   rect(x+23,653,199,2,gold)
   for(const [k,text] of ['美式  AMERICANO','拿铁  LATTE','摩卡  MOCHA','热茶  TEA'].entries())
    label(text,x+122,680+46*k,18,white)
   panel(9.738,1.625,-96.5+j*.92,.701,.79,Math.PI/2,x,591,245,273)
   continue
  }
  label('LIBRARY',x+122,632,28,white)
  label('COFFEE',x+122,674,33,gold)
  c.strokeStyle=white;c.lineWidth=6
  c.beginPath();c.arc(x+167,769,19,-Math.PI/2,Math.PI/2);c.stroke()
  rect(x+77,747,92,49,white)
  rect(x+62,806,123,4,gold)
  for(let k=0;k<3;k++)rect(x+103+k*18,714,4,20,gold)
  panel(9.738,1.625,-96.5+j*.92,.701,.79,Math.PI/2,x,591,245,273)
 }
 const texture=new T.CanvasTexture(atlas)
 texture.colorSpace=T.SRGBColorSpace
 texture.anisotropy=4
 finish('思民楼 · 馆藏导览与展板',new T.MeshBasicMaterial({map:texture}))
}
