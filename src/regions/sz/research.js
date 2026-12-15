// The campus guide fixes the two centres. In L's frame +z faces Chunhua Rd.
// Relative wing widths and the 20/3 storey split follow OSM way 722675385
// and its building parts (© OpenStreetMap contributors, ODbL).
const warm = '#c9baa5', ivory = '#ece7d9', stone = '#88796a', panel = '#635c55'
const glass = '#456473', shade = '#2c4657', metal = '#bfc6c3', teak = '#ab774d'
const sides = [-1,1]
function frame(k, px, pz, yaw) {
  const x = px * 1.84, z = pz * 1.84, y = k.h(x,z)
  const c = Math.cos(yaw), s = Math.sin(yaw)
  const p = (a,b,d) => [x+c*a+s*d, y+b, z+c*d-s*a]
  function block(a,d,w,l,b,t) {
    const [X,,Z] = p(a,0,d)
    k.block(X,Z,w,l,y+b,y+t,yaw)
  }
  function box(a,b,d,w,h,l,col,solid=false) {
    k.box(...p(a,b,d),w,h,l,col,yaw)
    if(solid) block(a,d,w,l,b-h/2,b+h/2)
  }
  function slab(a,b,d,w,l,h,col) {
    box(a,b-h/2,d,w,h,l,col)
    const [X,Y,Z] = p(a,b,d)
    k.floor(X,Z,w,l,Y,yaw)
  }
  const sign = (t,a,b,d,w,h,ang=0,ink=ivory,bg='transparent') =>
    k.sign(t,...p(a,b,d),w,h,yaw+ang,ink,bg)
  return {box,slab,block,p,sign}
}

function informationTower(k) {
  const {box,slab,p,sign} = frame(k,531,489,.253)
  const base = 5.4, rise = 4.2, roof = base+19*rise
  // Stepped returns. Keep the 1F hall and the shade under the northern wing open.
  slab(0,.12,10,62,23,.4,'#dbd6ca')
  slab(0,.12,27,69.4,11,.4,'#c7c1b6')
  slab(0,.12,-17,49,31,.4,'#d0ccc2')
  box(0,(roof+base)/2,10,62,roof-base,23,glass,true)
  box(0,(roof+base)/2,27,69.4,roof-base,11,glass,true)
  box(0,9.6,-17,49,8.4,31,glass,true)
  // Elevations: thick projecting fins on dark recessed spandrels,
  // fine silver mullions, shadowed floor plates and wider corner pilasters.
  for(const s of sides) {
    const z = s>0 ? 32.5 : -1.5
    const width = s>0 ? 69.4 : 62
    const bottom = s>0 ? base : 13.8
    for(let i=s>0?0:2;i<19;i++) {
      const by=base+rise*i
      box(0,by+.55,z+s*.055,width,1.1,.15,i%4===0?'#344d5c':shade)
      box(0,by+.93,z+s*.19,width,.18,.4,metal)
      box(0,by+3.45,z+s*.105,width,.1,.21,'#78929d')
    }
    const bays = s>0 ? 24 : 22
    for(let i=0;i<=bays;i++) {
      const x = (i/bays-.5)*width
      const end = i===0 || i===bays
      const cap = i%4===0
      box(x,(bottom+roof)/2,z+s*.44,end?.86:cap?.58:.34,roof-bottom,1.04,cap?warm:ivory)
      if(i<bays) box(x+width/bays/2,(bottom+roof)/2,z+s*.09,.095,roof-bottom,.19,metal)
    }
    // Side curtain walls and tall fluted jambs on the returns.
    for(const [x,mid,depth] of [[31,10,23],[34.7,27,11]]) {
      for(let i=0;i<19;i++) {
        const by=base+rise*i
        box(s*(x+.07),by+.61,mid,.22,1.25,depth,panel)
        box(s*(x+.16),by+1.14,mid,.38,.16,depth,warm)
      }
      const n = depth===23 ? 8 : 4
      for(let j=0;j<=n;j++)
        box(s*(x+.32),(base+roof)/2,mid+depth*(j/n-.5),.72,roof-base,j%4 ? .33 : .84,ivory)
    }
    box(s*32.85,(base+roof)/2,21.36,3.7,roof-base,.31,warm)
    box(s*24.55,9.65,-17,.26,8.4,31,shade)
    for(let j=0;j<=10;j++) box(s*24.78,9.6,-32.5+j*3.1,.72,8.4,.4,ivory)
    for(const h of [5.8,9.8,13.4]) box(s*24.96,h,-17,1.05,.86,31.2,warm)
  }
  for(let i=-8;i<=8;i++) box(3*i,9.6,-32.8,.4,8.4,.7,ivory)
  for(const h of [5.8,9.8,13.4]) box(0,h,-32.95,49.8,.86,1.04,warm)
  for(const [w,z,d,b,t] of [[62,10,23,base,roof],[69.4,27,11,base,roof],[49,-17,31,base,13.8]]) {
    box(0,b-.21,z,w+.96,.42,d+.75,'#b7b0a5')
    box(0,t+.17,z,w+1.4,.34,d+1.15,ivory)
    box(0,t+.39,z,w-.5,.16,d-.7,'#888f8c')
    for(const s of sides) box(s*(w/2-.08),t+.71,z,.28,.98,d,warm)
  }
  for(const z of [-1.4,32.4]) box(0,roof+.71,z,z<0?62:69.4,.98,.28,warm)
  box(0,14.51,-32.4,49,.98,.28,warm)
  box(0,87.6,13,19,4.6,10,'#b8b5ae')
  box(0,90,13,20,.36,11,ivory)
  for(const s of sides) {
    for(let j=0;j<4;j++) {
      box(s*(14+4*j),86.65,7,3.6,2.1,5,metal)
      k.cyl(...p(s*(14+4*j),87.8,7),1.3,1.3,.24,panel,12)
    }
    for(let j=0;j<5;j++) box(s*9.58,86.1+.65*j,13,.18,.23,8.6,panel)
    for(let j=0;j<7;j++) box(s*16,14.52,-10-j*2.7,11,.45,1.9,'#516873')
  }
  // Silver gear medallion. The skyline and two rings are modelled in relief.
  {
    const z=33.78
    const at = (u,r) => p(Math.sin(u)*r,77+Math.cos(u)*r,z)
    for(let i=0;i<24;i++) {
      const a=i*Math.PI/12
      k.beam(at(a,4.6),at(a+Math.PI/12,4.6),.26,ivory,6)
      k.beam(at(a,4.55),at(a,5.08),.24,metal,6)
    }
    for(let i=-3;i<=3;i++) {
      const h=[3.35,2.24,1.39,1.08][Math.abs(i)]
      box(.87*i,75.87+h/2,z,.67,h,.43,ivory)
    }
    box(0,75.65,z,6.1,.27,.39,ivory)
    sign('1920',0,74.55,z+.12,3,.99)
    box(0,79.85,z,.13,1.5,.2,ivory)
    for(const x of [-3,0,3]) box(x,77,33.48,.21,1,.62,metal)
  }
  // Recessed pier line under the three wings, with generous crossing aisles.
  for(const s of sides) {
    for(const [x,z] of [[32,29],[23,29],[14,29],[5,29],[28,18],[28,1],[22,-6],[22,-18],[22,-29],[10,-29]]) {
      box(x*s,2.63,z,1.13,5.1,1.13,warm,true)
      box(x*s,.39,z,1.28,.54,1.28,panel)
      box(x*s,4.82,z,1.5,.35,1.5,stone)
    }
    box(s*19.7,2.57,9.9,12.6,5.08,19.4,stone,true)
    box(s*19.7,2.74,19.68,12.3,4.42,.19,glass)
    for(let j=0;j<7;j++) box(s*(13.7+2*j),2.74,19.8,.09,4.47,.15,metal)
    // Side lift banks face the central public foyer.
    for(const z of [4,9,14]) {
      box(s*13.31,1.77,z,.2,3.28,2.5,panel)
      box(s*13.16,1.66,z,.12,3.04,2.14,metal)
      box(s*13.08,1.66,z,.07,3,.035,panel)
      box(s*13.13,3.66,z,.14,.27,.74,shade)
    }
    box(s*13.4,2.6,-17.1,10.8,5.12,18.3,warm,true)
    box(s*13.4,2.4,-7.88,10.5,3.65,.18,shade)
    for(const j of [-3,-1,1,3]) box(s*13.4+j,2.4,-7.72,.1,3.65,.19,metal)
    box(5.5*s,2.5,21.6,.26,4.87,.45,metal,true)
    box(5.5*s,1.8,21.62,4.9,3.3,.18,glass,true)
    box(s*3,1.8,21.6,.14,3.3,.27,metal)
    box(s*7.95,1.8,21.6,.14,3.3,.27,metal)
    box(s*3.26,1.4,21.78,.09,1,.06,ivory)
    for(let i=0;i<4;i++) box(s*(1.9+3*i),4.94,10,.16,.13,19,'#fff5cd')
  }
  box(0,4.13,21.6,16.2,1.47,.4,panel)
  sign('L   信息楼',0,4.13,21.85,8.5,1.18)
  box(0,4.87,31.8,21,.27,6.8,metal)
  box(0,4.51,35.14,21,.64,.26,panel)
  sign('哈尔滨工业大学（深圳）    信息楼',0,4.5,35.31,15.2,.53)
  for(let j=-4;j<=4;j++) box(j*2.3,4.62,32,.16,.25,6.15,ivory)
  for(let j=-9;j<=9;j++) box(j*1.35,.124,10,.022,.008,22,'#acaca4')
  for(let j=-7;j<=7;j++) box(0,.125,10+j*1.5,25,.009,.023,'#b7b5af')
  // An interpretation of the March 2024 on-campus career fair in the 1F hall.
  const trades = ['软件开发','数据科学','智能交通','数字通信','视觉计算','智能制造']
  for(let i=0;i<6;i++) {
    const s=i<3?-1:1, z=3.3+(i%3)*6.15
    box(s*9.8,1.47,z,.17,2.7,4.3,i%2?'#17667c':'#224273',true)
    sign(trades[i],s*9.68,2.23,z,3.1,.63,-s*Math.PI/2)
    for(let j=-1;j<2;j++) box(s*9.67,1.67+j*.17,z,.1,.04,2.55+j*.36,metal)
    box(s*7.1,.49,z,1,.73,3.85,panel,true)
    box(s*7.1,.89,z,1.14,.11,4,teak)
    box(s*7.15,1.24,z+.76,.08,.56,.81,shade)
    box(s*7.04,.96,z+.76,.43,.045,.84,metal)
    box(s*6.99,.984,z-.94,.51,.078,.57,ivory)
    box(s*8.46,.4,z,.66,.55,.72,glass,true)
    box(s*8.72,.89,z,.14,.55,.72,shade)
  }
  for(const s of sides) {
    box(s*6,4.83,-1,.055,.52,.055,panel)
    box(s*7.95,4.89,31.8,.12,.44,4.1,panel)
    box(s*8.15,1.48,24.5,.9,2.77,.67,stone,true)
    box(s*8.15,1.23,24.88,.8,1.57,.14,shade)
    sign('L',s*8.15,2.43,24.86,.55,.63)
  }
  box(0,4.03,-1,15,1.31,.24,'#23517d')
  sign('2024 届毕业生春季专场双选会',0,4.02,-.83,13.4,.91)
  k.stop('信息楼与春华路',p(-56,35,102),p(0,39,13),'从春华路望向 L 栋，南侧高楼与北侧三层裙楼的体量参考公开地图，幕墙及校徽按照片近似。')
  k.stop('L 栋 · 春季双选会',p(.6,1.81,19.1),p(-2.2,1.93,6),'2024 年 3 月，计算机学院在信息楼一楼举行毕业生双选会。这里可以走进会场，展位和门厅布局为推演。')
}

// The old wind engineering hall beside the dorms. Only its exterior is public here.
function windHall(k) {
  const {box,sign,slab} = frame(k,419,659,0)
  slab(0,.12,0,73,36,.38,'#a9aca6')
  box(-9,6.43,-2,53,12.86,27,'#c3c6c2',true)
  box(26,7.17,.5,17,14.34,32,'#ddd8ca',true)
  box(-9,12.99,-2,54.1,.4,28.25,'#889598')
  box(26,14.55,.5,18.25,.42,33,'#c5c6bf')
  for(const s of sides) {
    const z=-2+s*13.59
    box(-9,10,z,52.4,2.38,.22,glass)
    box(-9,8.72,z+s*.26,53.35,.25,.81,metal)
    box(-9,1.07,z,52.9,1.93,.19,'#827c71')
    for(let j=0;j<14;j++) box(-35+j*4,6.6,z+s*.17,.32,12.6,.53,ivory)
    for(const y of [2.67,7.37,12.07]) {
      box(26,y,.5+s*16.1,15.8,2.62,.23,glass)
      box(26,y-1.27,.5+s*16.32,16.2,.21,.53,metal)
    }
    for(let j=0;j<=6;j++) box(18.14+j*2.62,7.3,.5+s*16.3,.26,14.35,.6,ivory)
  }
  for(let j=0;j<25;j++) box(-35.25+j*2.2,13.23,-2,.12,.16,27.7,metal)
  for(const y of [2.67,7.37,12.07]) box(34.56,y,.5,.21,2.5,30,glass)
  for(let j=-7;j<=7;j++) box(34.84,7.24,.5+2.1*j,.62,14,.32,ivory)
  for(let j=-3;j<=3;j++) box(-35.57,6.36,-2+3.85*j,.21,12.32,.42,metal)
  box(-22,3.77,11.76,8.3,7.4,.59,panel,true)
  for(let j=0;j<16;j++) box(-22,.5+.42*j,12.1,7.82,.38,.12,'#8e9b9e')
  box(-22,7.63,12.43,9.7,.32,2.49,metal)
  box(26,2,16.9,6.32,3.8,.99,shade,true)
  box(26,4.4,16.98,9.8,.34,3.8,metal)
  for(const j of [-2,-1,0,1,2]) box(26+j*1.25,1.9,17.42,.11,3.68,.17,metal)
  box(-1,5.61,11.93,22,2.51,.44,'#4e585c')
  sign('风洞实验室',-1,5.68,12.22,14.6,1.76)
}

export function build(k) {
  informationTower(k)
  windHall(k)
}
