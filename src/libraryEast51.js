// 二校区图书馆。局部 x 向东，d 从南侧抹灰墙向馆内，y 从门廊平台起算。
// https://lib.hit.edu.cn/2022/0601/c14768a276256/page.htm
// https://www.meipian.cn/syp3lq6
// https://lib.hit.edu.cn/2021/0430/c14792a274928/page.htm
const front=-176.687, axis=-4, grade=.64

// Keep the UVs and baked lighting on the large south wall. Subdivide just its
// lower panel into left/right returns and lintel, behind the glazed vestibule.
function entrance(T,wall,doors){
 const p=wall.attributes.position,idx=Array.from(wall.index.array)
 let j=0
 for(;j<idx.length;j+=6){
  const a=idx[j],c=idx[j+2]
  if(Math.abs(p.getZ(a)-front)<.001&&Math.abs(p.getZ(c)-front)<.001&&
     p.getX(a)<-44&&p.getX(c)>36&&p.getY(a)<.6&&p.getY(c)>8)break
 }
 if(j===idx.length)return false
 const [a,b,c,,,d]=idx.slice(j,j+6), n=p.count
 const u=3.54/(p.getX(b)-p.getX(a)),v=(4.09-p.getY(a))/(p.getY(d)-p.getY(a))
 const extra=[]
 for(const t of [.5-u,.5+u])for(const h of [0,v,1])extra.push([(1-t)*(1-h),t*(1-h),t*h,(1-t)*h])
 for(const [name,attr] of Object.entries(wall.attributes)){
  const s=attr.itemSize,src=attr.array,out=new src.constructor(src.length+s*6)
  out.set(src)
  extra.forEach(([A,B,C,D],k)=>{
   for(let m=0;m<s;m++)out[(n+k)*s+m]=A*src[a*s+m]+B*src[b*s+m]+C*src[c*s+m]+D*src[d*s+m]
  })
  wall.setAttribute(name,new T.BufferAttribute(out,s,attr.normalized))
 }
 idx.splice(j,6,a,n,n+2,a,n+2,d, n+1,n+4,n+5,n+1,n+5,n+2, n+3,b,c,n+3,c,n+5)
 wall.setIndex(idx)
 // The original five door leaves, blue strips, handles and backing formed a
 // solid plug. Keep the flanking doors, columns, bronze letters and steps.
 const q=doors.attributes.position.array,ids=doors.index.array
 function glass(k){
  return q[k*3+2]>-174.19&&q[k*3+2]<-173.669&&Math.abs(q[k*3]-axis)<5.7&&q[k*3+1]>.645&&q[k*3+1]<8.035
 }
 let k=0
 for(let b=0;b<ids.length;b+=3){
  if(glass(ids[b])&&glass(ids[b+1])&&glass(ids[b+2]))continue
  ids[k++]=ids[b];ids[k++]=ids[b+1];ids[k++]=ids[b+2]
 }
 doors.setIndex(new T.BufferAttribute(ids.subarray(0,k),1))
 return true
}

export function libraryEast51(T,root,i,nav,winter){
 if(i!==1)return
 const hall=root.children.find(n=>n.userData.label==='图书馆')
 if(!hall||hall.userData.libraryEast51)return
 const geo=name=>hall.children.find(n=>n.material?.name===name)?.geometry
 const wall=geo('二校区白抹面'),doors=geo('建筑与景观')
 if(!wall?.index||!doors?.index||!entrance(T,wall,doors))return
 hall.userData.libraryEast51=true

 const pos=[],colors=[],index=[],uv=[],rgb=new T.Color(),blocks=[]
 function face(a,b,c,d,color,light=1,rect){
  const k=pos.length/3
  rgb.setHex(color)
  let j=0
  for(const [x,y,z] of [a,b,c,d]){
   pos.push(axis+x,grade+y,front-z)
   const t=Array.isArray(light)?light[j++]:light
   colors.push(rgb.r*t,rgb.g*t,rgb.b*t)
  }
  index.push(k,k+1,k+2,k,k+2,k+3)
  if(rect){
   const [l,t,w,h]=rect,u=l/1024,v=1-(t+h)/768,r=(l+w)/1024,s=1-t/768
   uv.push(u,v,r,v,r,s,u,s)
  }else for(let j=0;j<4;j++)uv.push(.96,.04)
 }
 // Boxes are bottom-referenced. Heights and blocked footprints both use the
 // raised landing as datum, with the original roof map remaining in effect.
 function box(x,d,y,w,l,h,col,cap=col){
  const L=x-w/2,R=x+w/2,F=d-l/2,B=d+l/2
  const p=[[L,y,F],[R,y,F],[R,y,B],[L,y,B]],q=p.map(([a,b,c])=>[a,b+h,c])
  for(let j=0;j<4;j++){
   const m=(j+1)%4,r=[1,.81,.93,.72][j]
   face(p[j],p[m],q[m],q[j],col,[r*(y<.1?.72:.9),r*(y<.1?.72:.9),r,r])
  }
  face(...q,cap,1.09)
  if(y>.03)face(...p.reverse(),col,.77)
 }
 function block(x,d,w,l){blocks.push([x,d,w/2+.275,l/2+.275])}
 const metal=0x778489,chrome=0xb8bebd,glass=0x304c56,coal=0x242e33,brass=0xc5ac7e
 const ivory=0xedeae0,oak=0xd29a5a,dark=0x75482a,light=0xfff0cd
 // Portal aligned with both faces. The sliding centre pair is parked by the
 // sidelights. The original canopy and its five shallow steps stay intact.
 const door=-2.62
 box(0,door,3.45,11.31,.135,3.93,glass)
 for(let j=-5;j<=5;j++)box(j*1.126,door,3.451,.058,.198,3.926,metal)
 for(const h of [3.49,5.02,7.29])box(0,door,h,11.31,.215,.062,metal)
 box(0,door-.146,3.62,6.49,.121,.67,0x48292b)
 for(const s of [-1,1]){
  box(5.566,-1.31,.007,.15,2.66,7.38,glass)
  for(const d of [door,0]){
   const r=d===door?5.648:3.54
   const w=r-1.24
   box(s*(1.24+w/2),d,.007,w,.095,3.44,glass)
   box(s*1.239,d,.006,.101,.238,3.433,chrome)
   box(s*1.87,d-.08,.009,1.182,.056,2.62,metal)
   box(s*1.87,d-.121,.156,1.067,.035,2.366,0x34505d)
   box(s*1.87,d-.146,1.344,1.036,.024,.164,0x6883a0)
   box(s*1.365,d-.191,.786,.035,.039,.788,brass)
   for(const y of [.823,1.53])box(s*1.365,d-.165,y,.031,.069,.032,chrome)
   for(let k=1;k<=(d===door?4:2);k++)box(s*(1.24+k*1.094),d,.006,.063,.143,3.436,metal)
  }
 }
 for(const d of [door,0]){
  box(0,d,2.652,2.48,.106,.798,glass)
  box(0,d,2.6,d===door?11.31:7.08,.195,.097,chrome)
 }
 box(0,-1.31,3.456,11.12,2.64,.083,chrome)
 box(0,-1.31,3.431,4.6,.21,.04,light)
 box(0,-1.31,.004,2.424,2.558,.017,0x535853)
 for(let k=-6;k<=6;k++)box(0,-1.31+k*.182,.021,2.388,.023,.007,0x747871)
 // Inner hall, two side galleries and the book wall behind the desk.
 const half=8.42,depth=12.8
 for(const s of [-1,1]){
  box(s*half,6.4,0,.2,12.85,7.27,ivory)
  box(s*8.288,6.4,0,.091,12.81,.166,0x645b51)
  box(s*5.96,.14,0,4.84,.24,7.28,ivory)
  box(s*2.7,.135,3.449,5.403,.202,3.916,ivory)
  box(s*6.267,6.47,3.266,4.171,12.579,.412,ivory)
  box(s*4.202,6.48,3.37,.17,12.58,.63,oak)
  box(s*4.202,6.48,3.905,.18,12.58,.042,dark)
  box(s*4.23,6.48,4.59,.066,12.53,.06,coal)
  for(let k=0;k<=26;k++)box(s*4.23,.25+.476*k,3.992,.029,.03,.601,coal)
  box(s*4.429,6.47,3.237,.177,12.345,.036,light)
  for(let k=0;k<6;k++){
   const d=1.5+1.93*k
   box(s*6.09,d,3.221,1.377,.108,.055,light)
   box(s*8.268,d,3.745,.106,1.86,2.77,0x956039)
   for(let j=0;j<5;j++)box(s*8.18,d,4.031+j*.479,.14,1.856,.027,oak)
  }
  for(const d of [3.58,8.79]){
   const x=s*4.43
   box(x,d,0,.72,.72,7.279,ivory)
   box(x,d,0,.749,.748,.209,0x88867f)
   box(x,d,3.211,.741,.74,.042,chrome)
   block(x,d,.75,.75)
  }
  // Individually recessed wood bays along the flanks, with book spines
  // drawn as a single face apiece to limit cost on phones.
  for(let j=0;j<5;j++){
   const z=5.34+j*1.243
   box(8.13*s,z,0,.328,1.228,2.868,dark)
   for(let k=0;k<7;k++){
    const y=.212+k*.365
    box(s*7.962,z,y,.232,1.234,.043,oak)
    for(let b=0;b<8;b++){
     const n=j*141+k*31+b*11+(s+1)*4
     if(n%7===1)continue
     const x=s*7.923,d=z-.565+b*.143,h=.263+.043*Math.sin(n)
     face([x,y+.043,d],[x,y+.043,d+.129],[x,y+h,d+.129],[x,y+h,d],
       [0xa65a3f,0x506873,0xc0ad8e,0x978465,0xe3d3b8,0x47535d,0xc6814d,0x707b59][n%8])
    }
   }
   box(s*7.95,z-.599,.104,.238,.042,2.741,oak)
  }
 }
 box(0,depth,0,16.79,.205,7.32,ivory)
 box(0,6.363,7.25,16.6,12.658,.11,ivory)
 for(let j=0;j<7;j++){
  box(0,1.192+j*1.713,7.131,8.94,.131,.126,0xcfc8b6)
  box(0,1.192+j*1.713,7.108,7.7,.082,.038,light)
 }
 // Stone slabs. Tile-level shading hints at the gallery overhang and the
 // pools of light on the aisle without a reflection pass or point lights.
 for(let j=0;j<16;j++)for(let k=-10;k<10;k++){
  const d=.8*j,x=.832*k,u=x+.832,v=d+.8
  const shade=(a,b)=>.75+.17*Math.cos(a*.55)+.07*Math.cos(b*3.67)+.035*Math.sin((k+4)*31+j)
  face([x,.008,d],[u,.008,d],[u,.008,v],[x,.008,v],0xbdb6a9,[shade(x,d),shade(u,d),shade(u,v),shade(x,v)])
 }
 for(const s of [-1,1])for(const x of [3.313,3.549,7.464]){
  box(s*x,6.42,.012,x===3.313?.156:.046,12.59,.008,0x6a645f)
 }
 for(let j=1;j<16;j++)box(0,.8*j,.009,16.599,.011,.002,0x8e887e)
 for(let k=-9;k<=9;k++)box(k*.832,6.43,.008,.009,12.585,.003,0x8e887e)
 // Seven passages between silver pedestals. Widen the centre lane so that
 // the original x = -4 approach remains usable in both directions.
 const lanes=[-3.57,-2.61,-1.65,-.82,.82,1.65,2.61,3.57]
 for(const x of lanes){
  box(x,2.73,0,.196,1.219,.906,chrome)
  box(x,2.73,.899,.206,1.233,.053,metal)
  box(x,2.265,.954,.151,.233,.026,coal)
  box(x,2.101,.766,.101,.037,.048,0x6de9ba)
  box(x,2.718,.24,.247,.502,.503,0x3179b4)
  block(x,2.73,.247,1.233)
 }
 // Warm panelled centre wall, brushed steel emblem and grey-blue desk.
 box(0,10.48,.006,6.52,4.502,7.3,0xba7c41)
 for(let j=-8;j<=8;j++)box(j*.38,8.195,.021,.371,.095,7.17,j%3?oak:0xcb9153)
 box(0,8.092,6.98,6.49,.18,.116,0x83532f)
 box(0,8.053,6.942,6.21,.106,.045,light)
 box(0,6.828,.006,5.938,.972,1.014,0x4f6979)
 box(0,6.831,1.017,6.114,1.09,.095,ivory)
 box(0,6.309,.047,5.89,.081,.099,chrome)
 for(const x of [-1.319,1.319]){
  box(x,6.956,1.109,.091,.143,.299,metal)
  box(x,6.961,1.321,.624,.067,.357,coal)
  box(x,6.912,1.356,.546,.034,.262,0x40525c)
 }
 function plant(x,d,y,size){
  const w=size
  box(x,d,y,w*.55,w*.55,w*.526,0x946043,0x49382a)
  box(x,d,y+w*.403,w*.588,w*.588,w*.088,0xb87751)
  for(let j=0;j<17;j++){
   const t=2.4*j,u=Math.cos(t)*w,v=Math.sin(t)*w,r=.39+.146*Math.sin(j),a=y+w*(1.042+.219*Math.cos(3*j))
   face([x,y+w*.451,d],[x+.292*u+.087*v,a,d+.292*v-.087*u],[x+r*u,a-.107*w,d+r*v],[x+.292*u-.087*v,a,d+.292*v+.087*u],j%2?0x537448:0x788f4c)
  }
 }
 for(const x of [-2.57,-.59,.59,2.57])plant(x,6.546,1.112,.319)
 for(const s of [-1,1]){
  plant(s*3.623,6.823,.007,1.01)
  plant(s*7.3,11.882,.007,1.243)
  block(s*3.623,6.823,1.064,1.064)
  block(s*7.3,11.882,1.337,1.337)
  // Recesses flanking the stair core.
  box(s*5.32,12.498,.021,3.288,.216,2.772,metal)
  for(const b of [-1,1]){
   const x=s*5.32+b*.755
   box(x,12.356,.021,1.47,.085,2.612,0x455860)
   box(x-b*.621,12.288,.832,.032,.07,.513,chrome)
  }
 }
 // West wall digital book display. The kiosk opposite represents the
 // on-site reservation terminal documented by the library.
 box(-6.43,.66,.01,2.564,.497,.706,ivory)
 box(-6.43,.67,.712,2.684,.408,1.51,coal)
 box(-6.43,.923,.152,.27,.058,.269,coal)
 for(const s of [-1,1]){
  box(-6.43+1.306*s,.889,.727,.044,.052,1.442,metal)
  box(-6.43,.888,1.464+s*.71,2.643,.053,.04,metal)
  box(-6.43+s*.952,.922,.048,.131,.062,.556,metal)
 }
 for(let n=0;n<7;n++)box(-6.43+(n-3)*.172,.925,.24,.123,.036,.011,metal)
 block(-6.43,.647,2.689,.61)
 for(const x of [5.65,6.905]){
  box(x,1,.021,.763,.648,.069,coal)
  box(x,1,.083,.583,.536,1.159,ivory)
  box(x,1.03,1.192,.601,.441,.454,metal)
  box(x,1.305,.966,.338,.095,.044,coal)
  block(x,1,.78,.76)
 }
 const prev=nav.level
 nav.level=(x,z)=>{
  if(z> -173.366||z< -190||x<axis-8.6||x>axis+8.6)return prev(x,z)
  const d=front-z,u=x-axis,w=Math.abs(u)
  if(d<.58){
   if(w>5.99&&d<-.602)return prev(x,z)
   return w<=.875?133:0
  }
  if(w>7.512||d>11.963||w<3.564&&d>5.953)return 0
  for(const [a,b,c,e] of blocks)if(Math.abs(u-a)<c&&Math.abs(d-b)<e)return 0
  return 133
 }
 let map=null
 if(typeof document!=='undefined'){
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=768
  const ctx=canvas.getContext('2d')
  const rect=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)}
  const word=(text,x,y,size,col)=>{
   ctx.fillStyle=col;ctx.font='600 '+size+'px CampusSans,CampusSong,"PingFang SC","Microsoft YaHei",sans-serif'
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,x,y)
  }
  const label=(x,d,y,w,h,area,back=false)=>{
   const u=(back?-1:1)*w/2
   face([x-u,y,d],[x+u,y,d],[x+u,y+h,d],[x-u,y+h,d],0xffffff,1,area)
  }
  const white='#ffffff',gold='#f5dfad'
  rect(0,0,1024,768,white)
  rect(0,0,1024,150,'#4f6979')
  word('总 服 务 台',512,50,64,white)
  word('I N F O R M A T I O N',512,112,28,white)
  label(0,6.33,.281,3.195,.481,[4,5,1016,140])
  rect(0,151,632,364,'#204466')
  word('云 屏 数 字 借 阅',316,191,33,gold)
  for(let j=0;j<18;j++){
   const x=20+(j%9)*66,y=j<9?229:360
   rect(x,y,48,77,['#e7dfbe','#4094ae','#4a7b62','#813e32','#bc853c'][j%5])
   const ink=j%5===0?'#253d59':white
   rect(x+3,y,2,77,'#314463')
   word(['航天','工程','建筑','机械','力学','设计','数学','光学','物理','材料','计算','能源','化学','文学','历史','地理','艺术','通信'][j],x+26,y+13,13,ink)
   ctx.strokeStyle=ink;ctx.lineWidth=1.4
   for(let t=0;t<3;t++){
    ctx.beginPath()
    ctx.ellipse(x+26,y+45,15,5,t*1.047+j*.51,0,2*Math.PI)
    ctx.stroke()
   }
   rect(x+12,y+67,27,1,ink)
   rect(x-3,y+88,56,2,white)
  }
  label(-6.43,.887,.791,2.515,1.351,[4,156,620,348],true)
  rect(640,151,384,271,'#2a5376')
  word('座位预约',832,222,43,white)
  for(let j=0;j<16;j++)rect(675+j%8*40,279+Math.floor(j/8)*39,31,28,j%3?'#54bdac':gold)
  for(const x of [5.65,6.905])label(x,1.265,1.231,.555,.377,[646,156,371,258],true)
  // A shallow, round medallion. The timber remains visible to its edge.
  rect(287,517,300,251,'#6a645d')
  ctx.strokeStyle='#e8e5d9';ctx.lineWidth=5
  for(const r of [102,78]){ctx.beginPath();ctx.arc(443,646,r,0,Math.PI*2);ctx.stroke()}
  word('HIT',443,638,61,'#e8e5d9')
  word('1920',443,684,20,'#e8e5d9')
  const disk=pos.length/3
  for(let j=-1;j<48;j++){
   const t=j*2*Math.PI/48,u=j<0?0:Math.cos(t),v=j<0?0:Math.sin(t)
   pos.push(axis+u*.824,grade+4.1+v*.824,front-8.097)
   colors.push(1,1,1)
   uv.push((443+109*u)/1024,1-(646-109*v)/768)
   if(j>=0)index.push(disk,disk+j+1,disk+(j+1)%48+1)
  }
  for(let j=0;j<48;j++){
   const point=(k,d,r)=>[Math.cos(k*Math.PI/24)*r,4.1+Math.sin(k*Math.PI/24)*r,d]
   face(point(j,8.095,.817),point(j,8.118,.872),point(j+1,8.118,.872),point(j+1,8.095,.817),chrome,1+.4*Math.sin(j*Math.PI/24))
   face(point(j,8.118,.872),point(j,8.202,.872),point(j+1,8.202,.872),point(j+1,8.118,.872),metal)
  }
  map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index)
 const m=new T.Mesh(g,new T.MeshBasicMaterial({map,side:T.DoubleSide,vertexColors:true}))
 m.name='二校区图书馆 · 风斗与首层大厅'
 hall.add(m)
}
