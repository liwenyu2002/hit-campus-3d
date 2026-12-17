import {plots,lanes,walks} from './plan.js'
import {supports} from './ground.js'
import {sedan} from '../traffic.js'

const asphalt='#676b6c',stone='#c3bdb3',edge='#e1ddd2', paver='#bc9181'
function paving(k,x,z,w,d,tone=stone,level=.038){
  k.road([[x-w/2,z],[x+w/2,z]],d,tone,level)
}

function parking(k,x,z,n,dir) {
  const pitch=2.78, span=n*pitch
  paving(k,x,z,span+.36,6.45,'#9b9e9c')
  for(let i=0;i<=n;i++) paving(k,x+i*pitch-span/2,z,.085,5.75,edge,.055)
  paving(k,x,z-dir*2.85,span,.09,edge,.055)
  const swatches=['#d8dbd4','#59616a','#324359','#d2d6d6','#868f96','#a54e49']
  for(let i=0;i<n;i++) {
    const a=x+(i+.5)*pitch-span/2
    k.box(a,.117,z-1.86*dir,1.66,.15,.15,'#737677')
    if((i*3+n)%7<4) sedan(k,(s,d)=>[a+d,z+s],0,dir,0,swatches[(i*5+n)%6])
  }
}

function wayfinding(k,x,z,upper,lower,yaw=0) {
  const y=k.h(x,z),front=(d)=>[x+Math.sin(yaw)*d,z+Math.cos(yaw)*d]
  k.box(x,y+.13,z,2.4,.28,.54,'#b3aca0',yaw)
  k.box(x,y+1.12,z,2.18,1.83,.21,'#234765',yaw)
  k.box(x,y+2.036,z,2.21,.07,.217,'#b6d2d7',yaw)
  const [a,b]=front(.119)
  k.sign(upper,a,y+1.54,b,1.93,.31,yaw,'#f3f5ef')
  k.sign(lower,a,y+.96,b,1.93,.31,yaw,'#e0eae8')
  k.box(a,y+1.235,b,1.89,.02,.025,'#91afb4',yaw)
  k.block(x,z,2.4,.54,y,y+2.08,yaw)
}

function northCourt(k) {
  // The press aerial shows a salmon-coloured promenade around rectangular
  // islands on the set-back side of the main building.
  const path=[[6,-322],[6,-254]]
  k.road(path,22,edge,.03)
  k.road(path,21,paver,.035)
  paving(k,6,-266,118,12,paver,.038)
  paving(k,6,-267.5,118,.35,stone,.042)
  for(const z of [-285,-314]) {
    const d=z===-285?20:9
    k.box(6,.066,z,13,.15,d,edge)
    k.box(6,.142,z,12.42,.09,d-.6,'#839c50')
    for(const i of [-1,1]) for(let j=0;j<7;j++){
      k.ball(6+i*5.45,.31,z+(j-3)*(d-1.8)/6,.47,.33,.62,'#6a8449')
    }
    for(const i of [-1,1]) k.lamp(6+i*11.83,z,5.6)
  }
  for(const i of [-1,1]) {
    const x=6+i*43
    k.road([[x,-269],[x,-291],[x-3*i,-295],[6+10*i,-295]],5.8,edge,.032)
    k.road([[x,-269],[x,-291],[x-3*i,-295],[6+10*i,-295]],5.2,asphalt,.047)
    for(let n=0;n<4;n++){
      k.tree(6+i*(15+n*6.4),-277,4.7+n*.34)
      k.tree(6+i*(19+n*6.4),-310,6.8+n*.27,'pine')
    }
  }
  siteBand(k)
  k.stop('北庭 · 玻璃连廊',[10,1.73,-299],[5,11,-260],
    '赭色铺装环绕草坪，综合楼背面的格栅与横向窗带在这里看得最清楚。')
}

function siteBand(k) {
  for(const [x,z,n,d] of [[-132,-226,17,-1],[-28,-129,12,1],[50,-129,14,1],[-42,232,9,1]]) {
    parking(k,x,z,n,d)
  }
  for (const [x,z] of [[-144,-213],[-132,-213],[-120,-213],[-108,-213]]) k.tree(x,z,6.2)
  // Bands in the forecourt match the long grid on the cladding above.
  paving(k,6,-141.2,153,9.7,stone,.037)
  paving(k,6,-143,37,5.7,'#c7c7c1',.04)
  for(const i of [-1,1]) for(let n=0;n<8;n++){
    paving(k,6+i*(3.25+1.88*n),-141.35,.065,4.7,'#8e9495',.043)
  }
  for(const x of [-59,-48,-32,-20,32,43,60,72]){
    k.tree(x,-141.6,4.9+Math.cos(x))
    supports(k,x,-141.6)
    k.box(x,.035,-141.6,1.69,.06,1.69,'#7c7568')
    for(const i of [-1,1]) {
      k.box(x+i*.82,.072,-141.6,.089,.092,1.72,edge)
      k.box(x,.072,-141.6+i*.82,1.57,.092,.089,edge)
    }
  }
  for(const [x,z,d,w] of [[-130,-156,15,4],[147.5,-144,11,4],[126,-202,11,5],[-63,232,16,19],[122,.5,13,16]]) {
    paving(k,x,z,w,d,stone,.042)
  }
  paving(k,-98,-257,34,8,stone,.042)
  paving(k,129,-51,12,12,stone,.042)
  paving(k,-63,234,69,9,stone,.039)
}

export function publicRealm(k) {
  for (const p of Object.values(plots)) {
    const [w,d]=Math.abs(Math.sin(p.yaw))>.5?[p.d,p.w]:[p.w,p.d]
    paving(k,p.x,p.z,w+6.6,d+6.6,'#b9b1a6',.026)
    paving(k,p.x,p.z,w+6,d+6,'#cbc5b9',.029)
  }
  for(const [w,path] of lanes) {
    k.road(path,w+3.45,paver,.033)
    k.road(path,w+.41,edge,.039)
    k.road(path,w,asphalt,.048)
  }
  for(const [w,path] of walks) {
    k.road(path,w+.22,'#938b7f',.034)
    k.road(path,w,'#c7bfad',.042)
  }
  for(const [a,b] of [[-192,-91],[-71,85],[106,168]]) {
    for(let x=a;x<b-3;x+=9.6) paving(k,x+1.71,-120,3.39,.14,'#dbc585',.06)
    for (const d of [-1,1]) paving(k,(a+b)/2,-120+d*5.1,b-a,.115,edge,.061)
  }
  for(const x of [-96,6,109,168]) for(let i=-5;i<=5;i++)
    paving(k,x,-120+i*.94,4.5,.48,edge,.064)
  for(const x of [-163,-127,-106,-69,-38,-9,21,56,78,118,157]) {
    for(const z of [-127.65,-112.35]) k.lamp(x,z,6.1)
  }
  for(const z of [-285,-255,-223,-190,-161,-83,-48,-11,25,66,100,141,182,214]) {
    k.lamp(-86.8,z,5.3)
    if(z<0) k.lamp(101.6,z,5.3)
  }
  for(const x of [-154,-105,-57,-26,44,74]) k.lamp(x,-298,5.7)
  for(const [x,z] of [[75,63],[107,63],[139,63],[171,63],[174,29],[174,-18],[174,-68],[174,-172],[174,-220]]) k.lamp(x,z,5.3)
  // The crossing remains open on the north-south approach to the gallery.
  for(const [x,side,paint] of [[-117,1,'#476479'],[-42,-1,'#eee8dc'],[49,1,'#374653'],[138,-1,'#9b6157']]){
    sedan(k,(x,q)=>[x,-120+q],x,side,2.7,paint)
  }
  for(const x of [-157,-111,-51,-20,32,63,131]){
    const z=-130.22
    k.box(x,.25,z,6.1,.48,1.3,'#a9a69d')
    for(let i=0;i<5;i++){
      k.ball(x-2.27+i*1.14,.72,z,.81,.41+.054*(i%2),.61,i%2?'#657e36':'#567341')
    }
    k.block(x,z,6.14,1.3,0,1.04)
  }
  northCourt(k)
  wayfinding(k,16,-131,'↑ 空间科普展厅','← 访客大厅')
  wayfinding(k,-73,-105,'访客大厅 ↑','丁香花径 ←',Math.PI)
  wayfinding(k,81,-108,'空间科普展厅 →','← 东侧庭院',Math.PI)
  wayfinding(k,-75,232,'← 访客大厅','南园草坪 ↓',Math.PI)
}
