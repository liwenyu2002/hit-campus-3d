import {twoG52} from './twoG52.js'

// A21 is one parcel with three mutually exclusive states. Keep the two
// historic meshes in survey coordinates, below grade while dormant.
let target='today',shown='today',amount=0
const parcels=new WeakMap()
const c=.976484515,s=.215587553
const titles={today:'现状平地',tent:'施工气膜',old:'原 2G 栋'}
const floorOffset={today:0,tent:43,old:21}
const names={today:'A21 公寓建设区',tent:'A21 · 气膜时期',old:'2G 栋 · 拆前复原'}
const description={
 today:'原 2G 地块，位于 A20 与南苑餐厅之间。按近期现场反馈移除气膜，地面材质和边界为估绘。2E 保留在后方。',
 tent:'依据校方 2026 年 6 月和 9 月施工记录复原临时气膜。白色索网、围挡和通道展示施工时期的样貌。',
 old:'旧 2G 栋按校图全景和俯拍资料估绘，圆形楼梯间、入口雨篷和窗列可绕楼查看。'
}
export function attachPlot52(T,root){
 const tent=root.children.find(o=>o.userData.label===names.today||o.name===names.today)
 if(!tent)throw Error('未找到 A21 场地')
 const old=twoG52(T)
 root.add(old)
 for(const o of [tent,old]){
  o.traverse(m=>{m.userData.archive47=true})
  o.userData.base52=o.position.y
 }
 const plot={tent,old}
 parcels.set(root,plot)
 sync(plot)
}
const ease=t=>t*t*t*(10+t*(6*t-15))
function sync(plot){
 for(const key of ['tent','old']){
  const o=plot[key]
  o.visible=shown===key&&amount>0
  o.position.y=o.userData.base52-floorOffset[key]*(1-(o.visible?ease(amount):0))
  o.updateMatrixWorld(true)
 }
}
export function frame52(root,dt){
 const plot=parcels.get(root)
 if(!plot||shown===target&&(shown==='today'||amount===1))return 0
 if(shown!==target&&amount>0)amount=Math.max(0,amount-dt/1.26)
 if(!amount)shown=target
 if(shown===target&&target!=='today')amount=Math.min(1,amount+dt/1.88)
 sync(plot)
 return shown===target&&(shown==='today'||amount===1)?2:1
}
function inside(x,z){
 const u=Math.max(0,Math.abs(c*x-s*(z+215)-4.625)-52.35)
 const v=s*x+c*(z+215)-4.35
 return u*u+v*v
}
export function plotHeight52(x,z){
 if(x< -73||x>84||z< -250||z> -173)return null
 const d=inside(x,z)
 if(d>686.44)return null
 if(shown==='today'||!amount)return 0
 if(shown==='tent')return d<617.53?Math.max(.5,42.1-43*(1-ease(amount))):0
 const u=c*(x-28)-s*(z+220),v=s*(x-28)+c*(z+220)
 const body=Math.abs(u)<30.8&&v> -10.47&&v<9.31||u> -20.3&&u< -4.22&&v>9&&v<12.97||
   (u+24.206)**2+(v-8.047)**2<32.5||u> -19&&u< -10&&v>9&&v<14.38
 return body?Math.max(.5,20.404-21*(1-ease(amount))):0
}
function colorGround(ctx,ink){
 ctx.strokeStyle=ink;ctx.lineWidth=49.75;ctx.lineCap='round'
 ctx.beginPath();ctx.moveTo(-45.665,-200.463);ctx.lineTo(56.573,-223.035);ctx.stroke()
}
export function removeOldShade52(field,air){
 const {width:w,height:h}=field.image
 const cv=document.createElement('canvas');cv.width=w;cv.height=h
 const g=cv.getContext('2d')
 g.drawImage(field.image,0,0)
 const a=w/(air.w*air.p),b=h/(air.h*air.p)
 g.setTransform(a,0,0,b,-air.x*a,-air.z*b)
 g.lineJoin='round'
 colorGround(g,'#000')
 // The mask extends slightly beyond the temporary enclosure.
 g.lineWidth=52;g.stroke()
 field.image=cv
}
export function plan52(image,x,z,w,h){
 const cv=document.createElement('canvas');cv.width=image.width;cv.height=image.height
 const g=cv.getContext('2d');g.drawImage(image,0,0)
 const a=cv.width/w,b=cv.height/h
 g.setTransform(a,0,0,b,-x*a,-z*b)
 if(target!=='tent')colorGround(g,'#baa991')
 if(target==='old'){
  g.translate(28,-220);g.rotate(-.217294)
  g.fillStyle='#827b72';g.fillRect(-30.5,-10.1,61,19.1);g.fillRect(-20,8,15.46,4.41)
  g.beginPath();g.arc(-24.2,8,5.4,0,2*Math.PI);g.fill()
 }
 return cv
}
export function panel52(site,root,redraw){
 const box=document.getElementById('plot52')
 box.hidden=site!==names.today
 if(box.hidden)return
 function refresh(){
  box.closest('aside').querySelector('h2').textContent=names[target]
  box.closest('aside').querySelector('p').textContent=description[target]
  for(const button of box.children)button.setAttribute('aria-pressed',String(button.dataset.scene===target))
 }
 box.replaceChildren()
 for(const key of ['today','tent','old']){
  const b=document.createElement('button')
  b.textContent=titles[key];b.dataset.scene=key
  b.onclick=()=>{
   if(target===key)return
   target=key
   if(matchMedia('(prefers-reduced-motion:reduce)').matches){
    shown=target;amount=target==='today'?0:1;sync(parcels.get(root))
   }
   refresh();redraw()
  }
  box.append(b)
 }
 refresh()
}
