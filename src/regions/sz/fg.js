// The west end of the graduate campus. Dimensions within each frame are metres.
const unit = 1.84, half = Math.PI / 2, both = [-1, 1]
const stone = '#7a8080', plaster = '#d2d2c8', trim = '#e6e5db'
const metal = '#46565b', glass = '#446473', tile = '#b8b9af', wood = '#975a3e'
function frame(k, px, pz, yaw = 0) {
  const x = px * unit, z = pz * unit, y = k.h(x, z)
  const c = Math.cos(yaw), s = Math.sin(yaw)
  const pt = (u, h, v) => [x + c*u + s*v, y+h, z - s*u + c*v]
  function barrier(u,v,w,d,lo,hi) {
    const [X,,Z] = pt(u,0,v)
    k.block(X,Z,w,d,y+lo,y+hi,yaw)
  }
  function box(u,h,v,w,t,d,color,solid=false) {
    k.box(...pt(u,h,v),w,t,d,color,yaw)
    if (solid) barrier(u,v,w,d,h-t/2,h+t/2)
  }
  function floor(u,h,v,w,d,color=tile,t=.18) {
    const [X,Y,Z] = pt(u,h,v)
    box(u,h-t/2,v,w,t,d,color)
    k.floor(X,Z,w,d,Y,yaw)
  }
  const sign = (name,u,h,v,w,t,dir=0,ink='#ffffff',bg='transparent') =>
    k.sign(name,...pt(u,h,v),w,t,yaw+dir,ink,bg)
  function windows(u,h,v,w,t,cols,rows,dir=0) {
    k.windows(...pt(u,h,v),w,t,cols,rows,yaw+dir,glass,.67,.59)
  }
  return {pt,box,floor,barrier,sign,windows}
}

// A raised platform, level cross aisle, and two banks of rising seats.
// The central aisle is continuous all the way to the rear landing.
function auditorium(k,f) {
  const {box,floor,barrier,sign,pt} = f
  const centre = 11.96
  // Wall facing the public east-west gallery, with the entrance at x=-8.
  for (const [a,b] of [[-15,-9.6],[-6.4,15]]) {
    box((a+b)/2,4.27,2.77,b-a,8.3,.34,stone,true)
  }
  box(-8,5.75,2.77,3.2,5.34,.34,stone,true)
  sign('国际报告厅',-8,3.65,2.57,5.1,.78,Math.PI,'#f8edd6','#3c4d55')
  for(const s of both) {
    box(-8+s*1.63,1.6,2.76,.14,3,.52,wood,true)
    box(s*15.18,4.27,centre,.36,8.3,18.3,wood,true)
    box(14.86,4.28,centre+s*4.44,.26,.56,8.88,'#af805e')
  }
  box(0,4.28,20.87,30,8.32,.26,stone,true)
  for (const z of [3.01,20.68]) {
    for(let i=0;i<15;i++) {
      const overDoor = z < 4 && i >= 2 && i <= 4
      box(i*2-14,overDoor?5.68:4.19,z,1.945,overDoor?5.02:8,.12,i%3 ? '#c28e68' : '#cda07a')
    }
    for(const y of [3.27,5.42,7.77]) box(0,y,z===3.01?3.09:20.60,30,.08,.08,'#7f503c')
  }
  // Soffit over the stage and suspended acoustic ceiling rafts.
  for(let i=0;i<8;i++){
    const u=-13.1+i*3.75, h=7.65+.07*i
    box(u,h,centre,3.53,.24,17.4,'#e5d9c4')
    for(const dz of [-5,0,5]) box(u,h-.14,centre+dz,.26,.07,3.26,'#fff6d8')
  }
  floor(-12.55,.72,centre,4.88,17.62,'#9b6648',.61)
  // Keep the drop opaque to walkers approaching beside the central steps.
  for(const s of both) barrier(-12.55,centre+s*6.2,4.88,5.2,.12,.72)
  for(let i=0;i<3;i++) floor(-9.24-.35*i,.27+.15*i,centre,.35,7.2,'#b67e59',.15*(i+1))
  box(-14.72,4.1,centre,.43,6.6,16.9,'#744331')
  box(-14.39,4.05,centre,.28,5.56,11.55,'#252d33')
  box(-14.19,4.05,centre,.15,5.18,11.18,'#d7e4e6')
  sign('哈尔滨工业大学（深圳）',-14.08,4.42,centre,8,.84,half,'#234463')
  sign('国际报告厅',-14.07,3.34,centre,3.2,.53,half,'#547189')
  for(const s of both){
    for(let j=0;j<5;j++) box(-14.11,4,centre+s*(6.08+.36*j),.38+j%2*.16,6.45,.32,j%2?'#7a3335':'#963e40')
    box(-13.65,5.22,centre+s*7.9,.55,1.45,.58,'#303335')
  }
  box(-11.98,1.22,centre+4.9,.62,1,.96,wood,true)
  box(-11.98,1.77,centre+4.9,.78,.12,1.14,'#713e2e')
  k.beam(pt(-12,1.83,centre+4.84),pt(-12.24,2.2,centre+4.9),.022,metal)
  const pitch=1.19
  for(let r=0;r<14;r++) {
    const x=-5.85+r*pitch, h=.12+r*.128
    if(r) floor(x,h,centre,pitch,17.72,'#876057',r*.128)
    else box(x,h+.007,centre,pitch,.014,17.72,'#876057')
    for(const s of both){
      const z=centre+s*4.25
      box(x+.03,h+.23,z,.23,.46,6.48,'#493733')
      box(x-.06,h+.45,z,.49,.14,6.53,'#98464a')
      for(let j=-5;j<=5;j++)
        box(x+.204,h+.76,z+.6*j,.148,.69,.553,(r+j)%3?'#a84848':'#9a4045')
      barrier(x+.02,z,.63,6.57,h,h+1.11)
      for(const dz of [-3.3,3.3]) box(x+.028,h+.56,z+dz,.46,.32,.073,'#6e4634')
    }
    if (r) box(x-pitch/2+.028,h+.008,centre,.05,.016,1.87,'#ead2a3')
  }
  const end = -5.85+13.5*pitch
  floor((15+end)/2,1.784,centre,15-end,17.72,'#876057',1.664)
  k.stop('F栋 · 国际报告厅',pt(10.8,3.48,centre),pt(-14,3.5,centre),
    '这里曾举办学术讲座和学生代表大会。沿中间过道可走到讲台，座席排布与室内装饰为估算。')
}

function academic(k) {
  const f = frame(k,301,445)
  const {box,pt,sign,floor,windows} = f
  floor(0,.12,0,46,42)
  // Lower floor with an open, covered passage from the D building.
  box(0,4.16,-11.8,46,8.52,18.4,stone,true)
  box(0,6.46,0,46,3.92,5.2,stone,true)
  box(19.2,4.25,11.8,7.6,8.5,18.4,stone,true)
  box(-19.2,6.46,11.8,7.6,3.92,18.4,stone,true)
  box(-22.8,2.28,11.8,.4,4.56,18.4,stone,true)
  box(0,12.58,0,46,8.36,42,plaster,true)
  for(const h of [8.51,12.63,16.78]) box(0,h,0,46.6,.27,42.6,trim)
  // Use only perimeter bands at 4.24 m to leave the double-height hall clear.
  for(const s of both) {
    box(0,4.24,s*21.1,46.6,.27,.4,'#9ca29f')
    box(s*23.1,4.24,0,.4,.27,41.8,'#9ca29f')
    windows(0,12.7,s*21.06,43,7.94,12,2,s<0?Math.PI:0)
    windows(s*23.06,12.7,0,39.4,7.94,11,2,s*half)
    windows(s*23.06,4.28,-11.9,15.2,8.08,4,2,s*half)
    box(s*22.82,17.21,0,.36,.78,42,trim)
    box(0,17.21,s*20.8,45.3,.78,.4,trim)
    for(let j=-2;j<=2;j++)
      box(j*9,12.6,s*21.26,.33,8.12,.52,'#bdbeb5')
  }
  windows(0,4.26,-21.06,42,8,12,2,Math.PI)
  windows(19.3,4.32,21.06,6.6,8,2,2)
  box(0,17.02,0,44.86,.19,40.86,'#a8aca5')
  box(13,18.2,-12,10.5,2.15,8.4,stone)
  box(13,19.36,-12,11,.22,9,trim)
  for(let j=0;j<5;j++) box(13,17.72+j*.25,-7.72,7.5,.13,.19,metal)
  // Southern lobby opens to the west end of the covered passage.
  for(let i=0;i<9;i++){
    const x=-20+i*5
    box(x,4.41,0,1.78,.09,.39,'#fff9df')
    box(x,1.96,-2.53,4.72,3.08,.12,glass)
    box(x,2.11,-2.45,.07,3.38,.1,trim)
    box(x,.128,0,.03,.016,4.94,stone)
  }
  for(const z of [-2.32,2.33]) box(0,.132,z,46,.024,.145,metal)
  sign('F    学术楼',-19.2,6.44,21.13,5.93,1.66)
  box(-19.2,4.1,22.69,8.4,.36,3.9,trim)
  for(const s of both) box(-19.2+s*3.15,2.02,23.72,.44,4.04,.44,stone,true)
  for(let i=0;i<7;i++) box(-22.55,2.05,4+i*2.52,.11,3.67,2.39,glass)
  for(let i=-7;i<=7;i++) box(i*1.9,4.19,21.12,.4,7.63,.43,'#a0a5a1')
  sign('国际报告厅  →',-19.2,2.43,-2.34,4.12,.75,0,trim,'#304950')
  auditorium(k,f)
  const [tx,,tz]=pt(-11,0,31.28)
  k.tree(tx,tz,9.4,'leaf')
  k.block(tx,tz,.9,.9,0,3)
  box(-11,.5,32.66,1.96,1,.26,stone,true)
  sign('硕果树',-11,.65,32.82,1.45,.4,0,'#f4d18c')
  sign('2020 · 首届本科毕业生',-11,.3,32.82,1.64,.2)
}

// G wraps an open court in four connected wings. The gap below the long
// north wing gives a sheltered entrance to the court.
function science(k) {
  const path = [[413,516],[432,506],[448,514],[440,525],[419,535]]
  for(let i=0;i<4;i++) {
    const [ax,az]=path[i], [bx,bz]=path[i+1]
    const len=Math.hypot(bx-ax,bz-az)*unit
    const yaw=Math.atan2(az-bz,bx-ax)
    const {box,windows,sign,floor,pt}=frame(k,(ax+bx)/2,(az+bz)/2,yaw)
    const w=len+(i===0||i===3?2.8:6.4), d=14.7
    const stories=i===1||i===2?11:5, roof=4.5+(stories-1)*3.95
    floor(0,.12,0,w,d)
    if(!i) {
      for(const s of both) {
        const l=(w-9.6)/2
        box(s*(4.8+l/2),2.16,0,l,4.68,d,stone,true)
        for(const z of [-6.4,6.4]) box(s*3.85,2.22,z,.62,4.44,.62,plaster,true)
      }
      sign('G   理学楼',0,6.23,-7.79,7.4,1.58,Math.PI,trim,'#334d58')
      box(0,4.21,-8.58,12,.37,4.03,trim)
      for(const z of [-4,0,4]) box(0,4.4,z,3.2,.12,.43,'#f9f0d7')
      k.stop('G栋 · 理学楼内院',pt(0,1.8,-11.7),pt(1,4,14),
        '穿过架空层进入折线形内院。楼形参照校图，层高与庭院通道按比例估算。')
    } else box(0,2.14,0,w,4.72,d,stone,true)
    box(0,(roof+4.5)/2,0,w,roof-4.5,d,plaster,true)
    for(const s of both) {
      const long=s<0, span=long?len-2:len-11.5
      for(let r=0;r<stories;r++){
        if(!r&&!i) continue
        const h=r===0?2.28:4.5+(r-.5)*3.95
        box(0,h,s*7.42,span,2.34,.17,r%3===0?'#456273':'#4c6875')
        box(0,h-1.23,s*7.58,span+.4,.19,.53,trim)
      }
      const bays=Math.round(span/2.57)
      for(let j=0;j<=bays;j++) box((j/bays-.5)*span,roof/2+2.25,s*7.56,j%3===0?.34:.105,roof-4.5,.34,j%3===0?trim:metal)
      box(0,roof+.37,s*7.24,w,.82,.22,trim)
    }
    box(0,roof,0,w+.55,.27,d+.55,trim)
    box(0,roof+.16,0,w-.48,.16,d-.53,'#a6ada8')
    if(i===1){
      box(0,roof+1.85,0,13,3.55,8.2,stone)
      box(0,roof+3.68,0,13.55,.24,8.77,trim)
      sign('G',-len*.4,roof-4.02,-7.84,3.9,4.15,Math.PI,'#f2eee2','#374f5d')
    }
    if(i===0||i===3) windows((i===0?-1:1)*(w/2+.06),10.15,0,11.5,18.95,3,5,(i===0?-1:1)*half)
  }
}

function management(k) {
  const {box,windows,floor,sign}=frame(k,171,445,half)
  floor(0,.12,0,57,29.3)
  for(const s of both){
    box(s*16.8,2.38,0,23.4,4.94,28.6,stone,true)
    for(const z of [-12.5,12.5]) box(s*4.06,2.44,z,.65,4.88,.65,stone,true)
    windows(s*16.8,2.45,14.38,21.7,4.32,6,1)
  }
  box(0,26.85,0,55.8,44,26.8,plaster,true)
  for(const s of both) {
    for(let i=0;i<11;i++){
      const y=6.85+i*4
      box(0,y,s*13.47,54.1,2.54,.18,i%4===0?'#527786':'#435f70')
      box(0,y-1.37,s*13.76,55.75,.28,.8,trim)
    }
    for(let j=-12;j<=12;j++)
      box(j*2.25,26.85,s*13.66,j%4===0?.49:.11,44,.68,j%4===0?plaster:metal)
    box(s*27.84,26.85,0,.78,44,9.86,stone)
    for(const z of [-9,9]) windows(s*27.98,26.85,z,7.28,43.77,2,11,s*half)
    box(s*27.74,49.46,0,.32,1.18,26.9,plaster)
    box(0,49.46,s*13.32,55.78,1.18,.32,plaster)
    box(s*5.09,2.18,0,.09,3.73,27,glass)
  }
  box(0,48.88,0,57,.38,28.4,trim)
  box(0,49.16,0,54,.32,25.9,'#a4a8a0')
  box(-3,50.9,0,17,3.52,12.65,stone)
  box(-3,52.8,0,17.72,.36,13.3,trim)
  for(let n=0;n<6;n++) box(-3,50.34+n*.27,6.36,14,.12,.13,metal)
  box(0,4.51,15.37,14,.44,4.9,metal)
  sign('M   经管楼',0,5.55,14.28,8.4,1.53,0,'#f2f0db','#42545a')
  for(let i=-2;i<=2;i++) box(0,4.72,i*5.5,2.15,.12,.37,'#fffae5')
}
export function build(k) {
  academic(k)
  science(k)
  management(k)
}
