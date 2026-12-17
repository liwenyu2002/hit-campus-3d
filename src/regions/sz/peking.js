import {S,frame,wing,link,avenue,monument,chalk,zinc,glass,iron,red} from './precinct.js'
import {field} from './sport.js'

// Teaching wings on either side of the folded east-west spine. The open
// courts, passages beneath the links and double-height doors stay traversable.
function yard(k,name,x,z,deg,w,d,court){
  const f=frame(k,x,z,deg)
  const span=w*S,deep=d*S,thick=deep*.26
  for(const s of [-1,1])wing(f,0,s*(deep-thick)*.5,span,thick,5,'court',s===1?name:'')
  const core=court?(11-span)*.5:0
  f.part(core,10,0,11,20,deep-2*thick-.11,'#ccbaa3',4)
  for(const s of [-1,1])f.pane(core+5.61*s,10,0,deep-2*thick-1,18.3,6,5,s*Math.PI/2,.83,.68)
  f.pave(0,0,span+1,deep+1,'#c9bfb0')
  for(const s of [-1,1]){
    if(court&&s<0)continue
    for(const j of [-1,1])f.tree(s*.31*span,j*4,7.1)
    f.part(s*.31*span,.37,0,2.4,.51,10.8,'#968f80',4)
    f.box(s*.31*span,.65,0,1.96,.21,10.48,'#64814b',5)
  }
}

function law(k){
  // The open southern side faces the river. Slatted warm screens shelter
  // galleries along the inner edges of the two splayed wings.
  const f=frame(k,714,246,-9)
  f.pave(0,0,86,32)
  wing(f,0,-12.1,83,14.4,5,'court','北京大学国际法学院')
  for(const s of [-1,1]){
    const g=frame(k,714+18.63*s,249-2.95*s,-9+s*5)
    wing(g,0,0,15,27,5,'court')
    for(let i=0;i<16;i++){
      const x=(i-7.5)*.88
      g.box(x,11.8,14.3,.19,15.77,.82,i%3?'#ae7952':'#c4926e',0,.29)
    }
    for(let i=1;i<=5;i++)g.box(0,i*3.92,14.1,16.3,.16,2.1,zinc)
    f.part(s*19,.4,7.8,3.8,.58,13,'#c1ab92',4)
    f.tree(s*19,7.8,8.2)
  }
  for(const i of [1,3]){
    f.box(0,3.92*i,11,58,.38,3.7,chalk)
    for(const s of [-1,1]){
      f.box(0,3.92*i+.92,11+s*1.72,57,.89,.075,'#799cab',10)
      f.box(0,3.92*i+1.4,11+s*1.72,57,.082,.101,iron,9)
    }
  }
  for(const x of [-25,-12,12,25])f.post(x,11,11.62,.21,iron)
  f.sign('P E K I N G   U N I V E R S I T Y    /    S C H O O L   O F   T R A N S N A T I O N A L   L A W',0,3.96,12.95,21.2,.34,iron)
}

export function peking(k){
  for(const spec of [['A',703,181,-23,27,27,true],['B',736,166,-23,26,27,true],['C',767,154,-23,26,27,true],
    ['E',836,156,22,31,31],['F',873,174,22,28,34],['G',908,186,22,24,31],['H',637,232,-17,32,36,true]])yard(k,...spec)
  for(const [name,x,z,w,d,a,n] of [
    ['D',798,163,10,17,5,5],['J',754,246,15,16,-14,4],
    ['A',711,215,26,11,-22,4],['B',744,203,26,15,-22,4],['公共教室',775,190,28,12,-21,4],
    ['舞蹈房',801,189,15,14,0,3],['E',825,194,30,12,21,4],['F',854,206,21,13,21,4],
    ['学生活动中心',900,280,42,10,-13,4],['燕园餐厅',937,249,14,36,18,3]
  ])wing(frame(k,x,z,a),0,0,w*S,d*S,n,'court',name)
  for(const args of [[716,179,724,173],[749,163,756,159],[848,163,863,167],[885,182,896,184],[744,211,748,233]])link(k,...args)
  law(k)
  for(const [i,x,z,w,a] of [[1,961,246,22,0],[2,955,271,20,4],[3,930,295,23,33],[4,902,301,20,61],[5,868,280,22,-68],[0,961,311,23,-47]]){
    wing(frame(k,x,z,a),0,0,w*S,i?16.2:23,7,'home',i?'燕园 '+i:'留学生公寓',0,3.32)
  }
  // Fitness centre at the head of the lake, carried on pilotis at the water.
  const gym=frame(k,890,224,22)
  wing(gym,0,0,42,37,3,'blue','健身中心',3.65,4.32)
  gym.box(0,3.57,0,42.66,.47,37.66,'#858983',4)
  gym.part(0,1.11,-5.7,30,4.52,18,'#616762',4)
  gym.part(-1,-.612,9.43,36,2.18,12.4,'#615d53',4)
  gym.pave(-1,9.46,36.4,12.71,'#a8a195',.55)
  for(const s of [-1,1]){
    gym.part(18.9*s,.112,5.4,3.8,1.23,18.3,'#838079',4)
    for(let i=0;i<5;i++)gym.box(19.2*s,1.15,-3.3+3.1*i,2.75,.91,2.82,'#425536',5)
  }
  for(const s of [-1,1]){
    gym.box(0,3.11,16*s,41.57,.61,1.25,'#868983',4)
    for(let i=-2;i<=2;i++){
      gym.post(i*9,16*s,5.2,.46,'#c9cac4',-2.16)
      gym.part(i*9,-.72,16*s,1.46,2.8,1.46,'#606860',4)
      gym.box(i*9,.74,16*s,1.55,.18,1.55,'#93958f',4)
      gym.box(i*9,2.72,16*s,1.24,.43,1.31,'#aaa9a1',4)
    }
  }
  field(k,1019,259,1069,277,'北京大学',red)
  for(const path of [
    [[644,185],[674,174],[800,120],[976,192],[977,329],[936,329],[853,298],[769,268],[671,267]],
    [[670,265],[661,229],[651,199],[677,187],[790,141],[797,138],[954,202],[975,217]],
    [[930,175],[933,195],[924,235],[917,275],[944,299],[977,287]],
    [[975,217],[989,208],[1046,207],[1081,248],[1082,315],[977,315]]
  ])avenue(k,path,6.5)
  for(const path of [
    [[667,243],[690,214],[747,191],[791,175],[806,177],[911,217],[973,229]],
    [[670,253],[684,235],[789,200],[810,205],[854,224],[864,250],[853,297]],
    [[731,267],[782,233],[834,223],[861,235]],[[853,298],[810,252],[786,213],[794,176]],
    [[764,264],[795,244],[828,242],[862,255],[895,272],[929,259]],
    [[770,269],[773,211],[776,196]],[[939,325],[910,291],[886,286],[853,298]]
  ])avenue(k,path,3.9,true)
  monument(frame(k,684,261),'北京大学深圳研究生院','PEKING UNIVERSITY SHENZHEN GRADUATE SCHOOL',red)
}

// PHBS has seven storeys around a daylit atrium. The entrance aligns with the
// centre aisle. Wall, label, interior gallery and collider use the same frame.
export function business(k){
  const f=frame(k,529,425,-20),{box,part,pane,sign}=f
  const story=4.26,height=story*7
  f.pave(0,0,80,74,'#c6c6bf')
  f.pave(0,0,38,47,'#e1dcd0',.156)
  for(const s of [-1,1]){
    const x=s*28.5,z=s*-4.2
    wing(f,x,z,18,62,7,'blue','',0,story)
    // The small glazed meeting rooms project independently into the court.
    for(let j=1;j<7;j++){
      const y=j*story
      box(s*17.6,y-.12,0,4.3,.32,44.3,chalk,4)
      box(s*15.51,y+.62,0,.056,1.06,44,'#88a4aa',10)
      box(s*15.51,y+1.18,0,.087,.07,44.04,iron,9)
      const v=-13.6+((j*7+(s+1)*2)%5)*6.8
      box(s*14.14,y+1.63,v,6.78,3.28,5.45,'#3f728a',10)
      pane(10.68*s,y+1.65,v,5.41,3.08,3,1,-s*Math.PI/2,.977,.994)
      for(const h of [y,y+3.3])box(s*14.1,h,v,7.13,.185,5.72,'#e0e6df',4)
      for(const t of [-1,1])pane(14.1*s,y+1.63,v+t*2.83,6.4,3.03,4,1,t>0?0:Math.PI,.97,.94)
    }
    part(0,(height+5.45)/2,s*25.4,39,height-5.45,9.3,'#47667a',10)
    pane(0,17.64,s*30.18,38.94,24,16,6,s===1?0:Math.PI,.98,.962,'#2e5d7e')
    pane(0,17.64,s*20.64,38.85,23.98,15,6,s===1?Math.PI:0,.94,.87,'#4e747c')
    for(let j=1;j<=7;j++){
      const y=j*story+1
      box(0,y,s*20.31,38.7,.34,.95,chalk,9)
      box(0,y,s*30.28,39.27,.33,.68,zinc,9)
    }
    for(let i=-3;i<=3;i++)if(i)f.post(i*5.69,s*25.4,5.9,.37,zinc)
    for(const t of [-1,1]){
      part(11.25*t,2.7,s*28.04,16.34,5.4,.22,glass,10)
      pane(11.25*t,2.75,s*28.25,16.15,5.17,8,1,s===1?0:Math.PI,.98,.98)
      pane(11.25*t,2.75,s*27.86,16.15,5.17,8,1,s===1?Math.PI:0,.98,.98)
    }
    for(const v of [-10.2,0,10.2]){
      part(s*8.74,.397,v,4.27,.54,1.89,'#a29686',4)
      box(s*8.74,.702,v,4.4,.12,2.08,'#a07249',0)
      for(let j=-1;j<=1;j++)k.ball(...f.at(8.74*s+j*.95,1.08,v),.74,.61,.59,j?'#426a3c':'#628444')
    }
    for(const z of [-17,-9,-1,7,15])f.post(15.85*s,z,29.8,.31,chalk)
  }
  // Leave strips of clear skylight between the translucent roof panels.
  for(let i=-7;i<=7;i++){
    const u=i*2.58
    box(u,30.77,0,.16,.51,42.5,zinc,9)
    if(i%2===0)box(u,30.98,0,2.4,.095,40.5,'#9bafb4',10)
  }
  for(let i=-4;i<=4;i++)box(0,30.46,i*4.9,39.3,.33,.19,zinc,9)
  box(0,5.2,31.72,24,.34,7.61,iron,9)
  sign('北京大学汇丰商学院',0,7.93,30.73,19.37,1.77,chalk)
  sign('PEKING UNIVERSITY HSBC BUSINESS SCHOOL',0,6.43,30.74,17,.47,chalk)
  sign('北大汇丰商学院',0,7.68,-20.47,13.2,1.34,chalk)
  sign('PHBS',0,5.97,-20.46,4.12,.8,chalk)
  f.stop('北大 · 汇丰商学院',[-37,9.65,74],[0,12,7],'面向七层蓝色幕墙，正中雨篷下的入口通往中庭。')
  f.stop('北大汇丰 · 思考盒中庭',[.2,1.86,17.85],[-3.4,12.4,-5.7],'仰望伸出回廊的玻璃讨论室。中庭参考校方照片，首层动线、采光顶与室内陈设为估绘。')
}
