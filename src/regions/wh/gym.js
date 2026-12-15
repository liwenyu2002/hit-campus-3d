import * as T from 'three'

const pi = Math.PI, sides = [-1, 1]
const brick = '#a14d40', lightBrick = '#b55e4d', darkBrick = '#773936'
const stone = '#e3ded2', grey = '#aeb7b8', metal = '#505e64', glass = '#3e6371'
const white = '#fff9e7', timber = '#a16b4b', blue = '#254867'

// Local x points along the facade and +z out of the entrance. Markings,
// nets and surface finishes share one vertex-coloured mesh per venue.
function site(k, px, pz, yaw = 0) {
  const x0 = (px-652)*1.5, z0 = (pz-887)*1.5, h = k.h(x0,z0)
  const c = Math.cos(yaw), s = Math.sin(yaw)
  const at = (x,z) => [x0 + c*x + s*z, z0 + c*z - s*x]
  function point(x,y,z) {
    const [X,Z] = at(x,z)
    return [X,h+y,Z]
  }
  function box(x,y,z,w,t,d,color,a=0) { k.box(...point(x,y,z), w,t,d,color,yaw+a) }
  function block(x,z,w,d,top,base=-1,a=0) { k.block(...at(x,z),w,d,h+base,h+top,yaw+a) }
  function solid(x,y,z,w,t,d,color,a=0) {
    box(x,y,z,w,t,d,color,a)
    block(x,z,w,d,y+t*.5,y-t*.5,a)
  }
  function floor(x,z,w,d,y) { k.floor(...at(x,z),w,d,h+y,yaw) }
  function beam(a,b,r,color,n=6) { k.beam(point(...a),point(...b),r,color,n) }
  function sign(str,x,y,z,w,t,a=0,ink=white,bg='transparent') {
    k.sign(str,...point(x,y,z),w,t,yaw+a,ink,bg)
  }
  function windows(x,y,z,w,t,n,m,a=0,fill=.84,rise=.77) {
    k.windows(...point(x,y,z),w,t,n,m,yaw+a,glass,fill,rise)
  }
  const pos = [], colors = [], indices = []
  const tint = new T.Color()
  function quad(a,b,c,d,color) {
    const i = pos.length/3
    tint.set(color)
    for (const p of [a,b,c,d]) {
      pos.push(...point(...p))
      colors.push(tint.r,tint.g,tint.b)
    }
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  function rect(x,y,z,w,d,color) {
    const l=x-w*.5, r=x+w*.5, n=z-d*.5, f=z+d*.5
    quad([l,y,n],[l,y,f],[r,y,f],[r,y,n],color)
  }
  function ring(x,y,z,r,w,color,start=0,end=2*pi,n=48) {
    const p = (a,v) => [x+v*Math.cos(a),y,z+v*Math.sin(a)]
    for(let i=0;i<n;i++) {
      const a=start+i*(end-start)/n, b=start+(i+1)*(end-start)/n
      quad(p(a,r+w*.5),p(a,r-w*.5),p(b,r-w*.5),p(b,r+w*.5),color)
    }
  }
  function finish(name) {
    const g = new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.setIndex(indices)
    g.computeVertexNormals()
    const mesh = new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
    mesh.name = name
    mesh.receiveShadow = true
    k.mesh(mesh)
  }
  return { point,box,block,solid,floor,beam,sign,windows,quad,rect,ring,finish }
}

// Both foyers have a flush centre aisle. Door leaves and the portico posts
// are solid, with open space between them all the way to the main hall.
function entrance(v,front,title,trim) {
  const { box,solid,floor,sign,windows } = v
  box(0,.01,front+2.55,25,.42,5.2,'#bfc1bf')
  floor(0,front+2.55,25,5.2,.22)
  box(0,-.045,front+5.52,25.6,.31,.74,'#b0b4b3')
  floor(0,front+5.52,25.6,.74,.11)
  for(const s of sides) {
    solid(s*6,2.1,front,6,3.8,.46,metal)
    windows(s*6,2,front+.28,5.94,3.52,4,1,0,.91,.98)
    windows(s*6,2,front-.28,5.94,3.52,4,1,pi,.91,.98)
    solid(s*2.96,2.08,front,.18,3.8,.74,grey)
    solid(s*8.15,2.13,front+3.45,.54,3.9,.54,metal)
    box(s*8.15,.62,front+3.45,.72,.8,.72,grey)
    for(let i=0;i<4;i++) box(s*(1.1+i*2.2),4,front+1.93,1.3,.085,.38,white)
  }
  box(0,4.23,front+1.94,20,.42,4.75,metal)
  box(0,4.55,front+1.94,20.28,.25,4.88,trim)
  box(0,5.62,front+.18,17.92,1.96,.58,trim)
  sign(title,0,5.64,front+.52,11.4,1.27)
}

function basketball(v) {
  const {box,solid,rect,ring,quad,beam,sign,block} = v
  const x=-17.5, z=-3
  // Each board has a separate cut length and tone. The court is 28 by 15 m.
  const boards=['#d9b281','#d4a976','#d8af7c','#dbb888','#deb580']
  for(let i=0;i<108;i++) {
    let a=-18
    for(let j=0;a<18;j++) {
      const b=Math.min(18,a+(j===0 ? 1+i*7%5 : 4+(13*i+7*j)%4))
      rect(x-13.375+i*.25,.23,z+(a+b)*.5,.249,b-a-.006,boards[(9*i+3*j)%5])
      a=b
    }
  }
  rect(x,.236,z,15.2,28.2,white)
  rect(x,.24,z,15,28,'#ddb37d')
  for(let i=0;i<60;i++) {
    const u=x-7.375+i*.25
    const a=1+i*3%4
    for(let j=-14-a;j<14;j+=6) {
      const n=Math.max(-14,j), f=Math.min(14,j+6)
      rect(u,.243,z+(n+f)*.5,.247,f-n-.008,boards[(i*7+j+21)%5])
    }
  }
  rect(x,.258,z,15,.07,white)
  ring(x,.259,z,1.8,.075,white)
  for(const s of sides) {
    const base=z+s*14, hoop=base-s*1.575
    rect(x,.247,base-s*2.9,4.94,5.8,white)
    rect(x,.251,base-s*2.86,4.8,5.72,'#b65b42')
    ring(x,.258,base-s*5.8,1.8,.074,white)
    const phi=Math.acos(6.6/6.75)
    ring(x,.26,hoop,6.75,.072,white,-s*phi,-s*(pi-phi),40)
    for(const t of sides) rect(x+t*6.6,.26,base-s*1.49,.072,2.99,white)
    // An additional set of muted blue markings delineates the volleyball court.
    rect(x+s*4.5,.264,z,.056,18,'#3f7c88')
    for(const u of [3,9]) rect(x,.264,z+s*u,9,.056,'#3f7c88')
    solid(x,.83,base+s*2.1,1.32,1.2,2.1,blue)
    box(x,1.45,base+s*2.1,1.32,.09,2.1,'#5992a8')
    beam([x,1.4,base+s*2.08],[x,3.37,base+s*.76],.19,blue)
    beam([x,3.37,base+s*.76],[x,3.37,base-s*1.16],.14,grey)
    block(x,base+s*1.38,.67,1.7,3.4)
    const face=base-s*1.22
    box(x,3.7,face,1.82,1.09,.088,'#b4d0d2')
    for(const t of sides) {
      box(x+t*.89,3.7,face,.052,1.12,.112,white)
      box(x,3.7+t*.54,face,1.82,.05,.112,white)
      box(x+t*.297,3.5,face-s*.052,.04,.47,.02,white)
      box(x,3.5+t*.217,face-s*.052,.61,.038,.02,white)
    }
    ring(x,3.28,hoop,.23,.04,'#e14826',0,2*pi,20)
    for(let i=0;i<14;i++) {
      const a=i*pi/7, dx=Math.cos(a), dz=Math.sin(a)
      quad([x+.24*dx,3.29,hoop+.24*dz],[x+.22*dx,3.29,hoop+.22*dz],
        [x+.13*dx,2.89,hoop+.13*dz],[x+.15*dx,2.89,hoop+.15*dz],white)
    }
    ring(x,2.89,hoop,.14,.012,white,0,2*pi,20)
    for(const t of sides) solid(x+11,.49,z+s*6+t*2.25,.78,.5,4.2,timber)
  }
  box(x,6.8,-23.28,10.5,3.6,.32,metal)
  sign('66   64',x,6.5,-23.09,7.8,2.05,0,'#ffb34e','#1f2631')
  sign('驻威高校篮球邀请赛',x,8,-23.08,8.7,.74)
}

function practice(v) {
  const {box,solid,rect,quad,block} = v
  for(const x of [6.8,17.5,28.2]) {
    const z=-12.3
    rect(x,.235,z,9.95,19.5,'#37877d')
    for(const s of sides) {
      for(const d of [2.59,3.05]) rect(x+s*d,.243,z,.054,13.4,white)
      for(const d of [1.98,5.94,6.7]) rect(x,.243,z+s*d,6.1,.053,white)
      rect(x,.244,z+s*4.34,.052,4.72,white)
      box(x+s*3.1,1,z,.061,1.56,.061,metal)
      box(x+s*3.1,.32,z,.32,.18,.38,blue)
    }
    block(x,z,6.42,.34,1.81)
    box(x,1.77,z,6.24,.058,.053,white)
    for(let i=0;i<=40;i++) {
      const u=x-3.1+.155*i
      quad([u,1,z],[u+.015,1,z],[u+.015,1.74,z],[u,1.74,z],metal)
    }
    for(let i=0;i<8;i++) {
      const y=1+.09*i
      quad([x-3.1,y,z],[x+3.1,y,z],[x+3.1,y+.014,z],[x-3.1,y+.014,z],metal)
    }
  }
  // Table tennis and studio bays on the other side of a broad cross-aisle.
  rect(18,.23,5.6,32,12.4,'#caa275')
  for(const x of [5,11.25,17.5,23.75,30]) {
    const z=5.5
    box(x,.95,z,1.525,.08,2.74,'#276193')
    block(x,z,1.6,2.8,1.18)
    for(const s of sides) {
      rect(x+s*.747,.997,z,.023,2.72,white)
      rect(x,.997,z+s*1.35,1.52,.022,white)
      for(const t of sides) box(x+s*.57,.57,z+t*.95,.072,.67,.072,metal)
      box(x,.52,z+s*.95,1.22,.072,.072,metal)
    }
    rect(x,.997,z,.015,2.74,white)
    box(x,1.07,z,1.82,.15,.025,blue)
    box(x,1.15,z,1.82,.016,.026,white)
  }
  rect(22,.232,19.3,24.5,8.25,'#d7b186')
  for(let i=0;i<8;i++) for(const z of [17.6,21]) {
    rect(12.5+2.68*i,.25,z,.77,1.89,i%2 ? '#749aa5' : '#9d7d91')
  }
  box(34.36,1.85,19.3,.08,2.98,8,'#92b6b9')
}

function gym(k) {
  const v=site(k,607,514,.428)
  const {box,solid,block,beam,windows,sign,floor,point} = v
  box(0,-.32,0,70.6,1.08,48.6,'#adaca7')
  floor(0,0,70.6,48.6,.22)
  solid(0,7,-23.72,70,14,.56,brick)
  solid(0,8.85,23.72,18,9.9,.56,darkBrick)
  for(const s of sides) {
    solid(22*s,6.95,23.72,26,13.9,.56,brick)
    solid(s*34.72,7,0,.56,14,47.5,lightBrick)
    windows(22*s,9.42,24.06,22.5,5.6,7,2)
    windows(22*s,2.6,24.06,22.5,3.72,7,1)
    windows(s*35.06,9.1,0,43.2,6.5,12,2,s*pi/2)
    windows(s*35.06,2.5,0,43.2,3.4,12,1,s*pi/2)
    windows(s*34.37,9.1,0,43.2,6.5,12,2,-s*pi/2)
    windows(22*s,9.42,23.37,22.5,5.6,7,2,pi)
    for(let i=-3;i<=3;i++) box(s*35.09,7.19,i*7.2,.4,13.4,.72,darkBrick)
    for(let i=0;i<=7;i++) {
      box(s*(10.75+22.5*i/7),7.21,24.1,.41,13.35,.49,lightBrick)
    }
    box(s*22,5.1,24.25,25.96,.22,.69,stone)
    box(s*22,12.65,24.23,25.96,.16,.66,stone)
    box(s*35.27,5.1,0,.58,.22,48,stone)
    box(s*35.27,12.65,0,.58,.16,48,stone)
    box(s*9.31,7.55,24.32,1.06,14.67,1.45,darkBrick)
  }
  windows(0,8.74,-24.06,66,6.9,14,2,pi)
  windows(0,10,24.06,16,6.1,9,3,0,.95,.96)
  windows(0,10,23.36,16,6.1,9,3,pi,.95,.96)
  entrance(v,24,'综合球类馆',darkBrick)
  // Inner lining, impact padding and the two free-span roof trusses.
  for(const s of sides) {
    box(s*34.38,3,0,.12,5.58,46.84,timber)
    box(s*34.29,1.19,-5,.08,1.91,36.4,blue)
    box(s*20,2.62,23.4,28.7,4.8,.09,timber)
  }
  box(0,2.96,-23.38,68.8,5.5,.12,timber)
  box(0,1.22,-23.27,68.8,2,.14,blue)
  solid(0,6.94,-4.5,.42,13.8,37.8,stone)
  box(0,9.35,18.95,.42,9.3,9.1,stone)
  sign('篮排球馆',-.26,3.35,9.5,4.8,.85,-pi/2,blue,stone)
  box(0,14.13,0,71.6,.58,49.5,grey)
  box(0,14.53,0,71.95,.23,49.85,stone)
  box(0,14.76,0,70.93,.32,48.97,'#8b989d')
  box(0,14.62,23.65,20.08,.78,3.6,darkBrick)
  for(let i=-10;i<=10;i++) box(i*3.31,14.96,0,.095,.082,48.89,grey)
  for(const x of [-17.5,17.5]) {
    for(let j=-2;j<=2;j++) {
      const z=9*j
      box(x,12.35,z,34.8,.21,.23,stone)
      for(let i=0;i<8;i++) {
        const a=x-17.35+4.3375*i
        beam([a,i%2 ? 12.35:13.88,z],[a+4.3375,i%2 ? 13.88:12.35,z],.085,stone)
      }
      for(const dx of [-11,0,11]) {
        box(x+dx,12.1,z,3.45,.3,.56,metal)
        box(x+dx,11.92,z,3.16,.11,.52,white)
      }
    }
  }
  block(0,0,71.95,49.85,14.96,13.8)
  basketball(v)
  practice(v)
  v.finish('综合球类馆 · 木地板与球场')
  k.stop('综合球类馆',point(-6.3,2.6,13.2),point(-19,3.1,-13),
    '校区体育教学部记载，球类馆于2017年建成。记分牌取自2025年驻威高校邀请赛决赛，场地分区与设备位置为推测。')
}

function activities(k) {
  const v=site(k,526,534)
  const {box,solid,block,beam,windows,sign,floor,point,quad,rect} = v
  box(0,-.32,0,78.6,1.08,50.6,'#a8a39c')
  floor(0,0,78.6,50.6,.22)
  // Two stepped wings frame the glazed centre. The side rooms end at the
  // auditorium walls, leaving both the foyer and the side aisles open.
  for(const s of sides) {
    solid(s*27.5,8.48,-1.5,23,17,45,brick)
    solid(s*18,9.36,23,4,18.3,4,darkBrick)
    solid(s*12.5,8.47,24.7,7,17,.6,lightBrick)
    solid(s*29.5,7.63,21.64,19,15.2,1.28,lightBrick)
    windows(s*29.5,7.78,22.34,17,14.4,6,4,0,.7,.62)
    windows(s*39.06,8.32,-1.5,41,15.7,11,4,s*pi/2,.67,.67)
    windows(s*27.5,8.32,-24.06,20.8,15.7,6,4,pi,.69,.66)
    windows(s*12.5,9.37,25.06,5.63,12.4,3,4,0,.78,.85)
    windows(s*18,10.36,25.06,2.38,14.5,1,5,0,.97,.94)
    windows(s*12.5,9.37,24.34,5.63,12.4,3,4,pi,.78,.85)
    for(let i=0;i<5;i++) box(s*29.5,.72+i*3.6,22.32,19.1,.19,.54,stone)
    for(let i=0;i<6;i++) box(s*39.14,8.43,-20.4+i*7.55,.65,16.9,.78,darkBrick)
    box(s*27.5,17.22,-1.5,23.9,.5,46.2,stone)
    box(s*27.5,17.63,-1.5,22.6,.39,44.7,'#828689')
    box(s*18,18.7,23,4.65,.5,4.74,stone)
    box(s*26.2,18.18,-10.65,7,1.34,8,grey)
    for(let j=0;j<3;j++) box(s*26.2,17.99+.25*j,-6.61,6.6,.12,.17,metal)
    // Acoustic wall battens, low timber rail, and side aisle doors.
    for(let i=0;i<11;i++) box(s*15.86,5.9,-19.5+i*3.53,.32,11.44,.37,timber)
    box(s*15.92,1.5,0,.15,2.56,47.6,'#754940')
    box(s*15.89,2.88,0,.18,.18,47.6,'#dcb889')
    for(const z of [-10.68,10.48]) {
      box(s*15.73,1.7,z,.14,3,2.35,'#402d2f')
      box(s*15.64,3.54,z,.15,.23,1.08,'#548c71')
    }
    solid(s*10.4,6.78,14.4,11.2,13.2,.46,timber)
    solid(s*10.6,1.46,21.3,3.2,2.5,.89,'#744837')
    box(s*10.6,1.54,21.79,2.97,2.06,.08,'#d6bd90')
    for(let i=-1;i<=1;i++) box(s*10.6+.93*i,1.55,21.84,.74,1.2,.038,i ? blue:stone)
  }
  solid(0,8.5,-24.68,32,17,.64,brick)
  solid(0,10.46,24.7,18,13.1,.6,darkBrick)
  windows(0,11.48,25.06,17.4,9.35,9,3,0,.95,.97)
  windows(0,11.48,24.34,17.4,9.35,9,3,pi,.95,.97)
  box(0,17.28,0,33,.6,50.94,stone)
  box(0,17.67,0,32.13,.37,50.12,metal)
  box(0,19.06,-16.2,27,3,14.5,brick)
  box(0,20.62,-16.2,27.75,.41,15.23,stone)
  block(0,0,32.8,51,17.96,16.95)
  block(0,-16.2,27.2,14.8,20.82,17.68)
  entrance(v,25,'大学生活动中心',brick)
  box(0,8.36,14.4,9.6,8.92,.46,timber)
  sign('多功能厅',0,4.93,14.67,6,1.1)
  box(0,13.02,0,31.89,.38,48.88,'#ddd1b9')
  for(let i=-3;i<=3;i++) {
    box(0,12.64,i*5.7,31.78,.53,.45,timber)
    for(let j=-2;j<=2;j++) box(j*6,12.33,i*5.7,2.8,.12,.37,white)
  }
  // Timber stage, three full-width risers and gathered side curtains.
  rect(0,.229,1.02,31.38,26.24,'#7c3c39')
  for(let i=0;i<4;i++) {
    const d=10.4-i*.38,y=.44+i*.22
    box(0,y-.11,-24+d*.5,29,.22,d,timber)
    floor(0,-24+d*.5,29,d,y)
  }
  block(0,-19.43,29,9.17,1.06)
  box(0,6.34,-22.5,28.8,10.56,1.1,'#6b252f')
  box(0,6.64,-21.76,16.6,8.9,.48,'#292a30')
  box(0,6.64,-21.49,16,8.39,.14,'#efe7d9')
  for(const s of sides) {
    for(let i=0;i<9;i++) box(s*(8.85+i*.64),6.37,-18.54+(i%2)*.22,.68,10.64,.52,i%2 ? '#752334':'#a1363f')
    block(s*11.3,-18.46,5.8,1,11.75)
    solid(s*13.8,2,-15.58,.81,1.82,.81,'#323334')
  }
  block(0,-22.01,28.8,1.27,11.66)
  box(0,11.54,-18.4,28.8,1.69,.99,'#8e2c36')
  solid(-7.3,1.69,-16.34,1.1,1.2,.68,'#744637')
  beam([-7.3,2.3,-16.15],[-7.3,2.58,-16.54],.024,metal)
  // Linked chairs use three faces each. Gaps between seating banks remain
  // wide enough to cross the auditorium from either side of the lobby.
  for(const u of [-8.9,0,8.9]) for(let j=0;j<13;j++) {
    const z=-9.2+1.57*j
    block(u,z,6.96,.79,1.31)
    for(let i=-5;i<=5;i++) {
      const x=u+.63*i,a=x-.296,b=x+.296
      const velvet=(i+j)%3 ? '#9a3946':'#a44449'
      rect(x,.69,z,.59,.56,velvet)
      quad([a,.57,z+.24],[b,.57,z+.24],[b,1.27,z+.36],[a,1.27,z+.36],velvet)
      quad([a+.083,.22,z+.035],[b-.083,.22,z+.035],[b-.083,.69,z+.035],[a+.083,.69,z+.035],metal)
      quad([a,.69,z-.28],[b,.69,z-.28],[b,.57,z-.28],[a,.57,z-.28],'#732739')
    }
  }
  v.finish('大学生活动中心 · 多功能厅座席')
  k.stop('大学生活动中心',point(4.4,2.04,10.85),point(-1.3,4.45,-17),
    '大学生活动中心位于图书馆南侧，校区曾在此招募多功能厅管理员。门厅、观众席和舞台按公开用途示意。')
}

function football(k) {
  const v=site(k,639,565.5,.26)
  const {box,solid,block,beam,rect,ring,quad,floor}=v
  box(0,-.078,0,70,.36,46,'#48794f')
  floor(0,0,70,46,.102)
  for(let i=0;i<14;i++) rect(-32.5+i*5,.112,0,5,45.8,i%2 ? '#579663':'#619d64')
  rect(0,.132,0,.12,42,white)
  ring(0,.133,0,7,.124,white)
  ring(0,.134,0,.13,.26,white,0,2*pi,16)
  for(const s of sides) {
    rect(0,.136,s*21,66,.13,white)
    rect(s*33,.136,0,.13,42.1,white)
    for(const [w,d] of [[11,25],[4,12]]) {
      rect((33-w)*s,.137,0,.12,d,white)
      for(const t of sides) rect((33-w*.5)*s,.137,t*d*.5,w,.12,white)
    }
    ring(24*s,.134,0,.12,.24,white,0,2*pi,16)
    const a=Math.acos(2/7)
    ring(24*s,.136,0,7,.12,white,(s>0?pi:0)-a,(s>0?pi:0)+a,22)
    for(const t of sides) {
      solid(s*33,1.19,t*3,.11,2.2,.11,white)
      beam([s*33,2.27,t*3],[s*34.54,.12,t*3],.043,white)
      block(33.8*s,3*t,1.53,.1,2.25)
      box(s*34.23,5.63,t*22.38,.2,11.3,.2,metal)
      block(s*34.23,t*22.38,.2,.2,11.3)
      box(s*34.23,11.36,t*22.38,1.6,.68,.28,metal)
      box(s*34.23,11.36,t*22.22,1.48,.56,.06,white)
    }
    box(s*33,2.27,0,.112,.112,6.11,white)
    block(s*33.8,0,1.49,6,2.28)
    for(let i=0;i<31;i++) {
      const z=-3+i*.2
      quad([s*33,2.27,z],[s*34.54,.12,z],[s*34.54,.12,z+.018],[s*33,2.27,z+.018],stone)
    }
    for(let i=0;i<11;i++) {
      const x=s*(33+i*.14),y=2.27-i*.195
      quad([x,y,-3],[x,y,3],[x,y+.018,3],[x,y+.018,-3],stone)
    }
  }
  v.finish('九人足球场 · 草皮与门网')
}

function course(k) {
  // The footpath along the south of the site connects to the east road.
  const v=site(k,721,510)
  const {box,solid,block,beam,rect,quad,floor,sign}=v
  box(0,-.068,0,74,.32,56,'#b4a577')
  floor(0,0,74,56,.092)
  rect(0,.106,0,72,54,'#829960')
  rect(-5,.119,-8,53,22,'#bea47a')
  rect(0,.119,14.4,64,16,'#c4b598')
  const red='#b95739', yellow='#e5bb52', cable='#404c55'
  for(const x of [-25,-11,3,17]) {
    for(const z of [-11,-5]) {
      solid(x,6,z,.41,12,.41,red)
      box(x,.49,z,.87,.82,.87,grey)
      box(x,11.82,z,.63,.39,.63,yellow)
    }
    box(x,11.35,-8,.42,.4,6.5,yellow)
    box(x,7.44,-8,2.15,.28,6.74,blue)
    block(x,-8,2.15,6.74,7.58,7.3)
  }
  for(const z of [-11,-5]) {
    box(-4,11.34,z,42,.14,.12,cable)
    for(let i=0;i<3;i++) beam([-25+14*i,7.6,z],[-11+14*i,7.6,z],.05,cable)
  }
  // Individually suspended treads between the high platforms.
  for(let i=0;i<14;i++) {
    const x=-23.6+i*.86, y=7.6-.61*Math.sin(pi*i/13)
    box(x,y,-5,.56,.14,1.38,timber)
    for(const t of sides) beam([x,y,-5+t*.64],[x,11.34,-5],.024,cable)
  }
  block(-18,-5,12.5,1.45,7.73,6.85)
  for(let i=0;i<12;i++) box(4.39+i*1.03,7.4,-5,.74,.3,.74,yellow)
  block(10,-5,12.25,.78,7.6,7.21)
  solid(-25,4.14,-8,1,8.15,5.97,blue)
  for(let i=0;i<12;i++) box(-24.44,.68+i*.59,-8+1.6*Math.sin(i*2.7),.23,.18,.38,i%2 ? yellow:red)
  for(let j=0;j<3;j++) {
    const z=9.4+5.1*j
    for(let i=0;i<6;i++) {
      const x=-28+3.45*i
      solid(x,.4,z,1.24,.61,1.24,i%2 ? timber:yellow)
    }
    solid(3,.51,z,15,.3,.5,timber)
    for(const t of sides) box(3+t*6,.23,z,.86,.37,.84,metal)
    for(let i=0;i<4;i++) solid(16+4.05*i,.69,z,.28,1.2,2.9,timber)
  }
  solid(0,1.26,26,8.46,2.24,.4,blue)
  sign('拓展训练场',0,1.29,26.24,6.6,1.08)
  // Low safety lines form open, permeable sides to the training grounds.
  for(const s of sides) {
    box(36*s,1.02,0,.09,.11,54,stone)
    block(36*s,0,.14,54,1.1)
    for(let i=0;i<7;i++) box(36*s,.65,-27+i*9,.19,1.13,.19,metal)
  }
  // Vertical cargo net at the end of the run.
  for(let i=0;i<=12;i++) {
    const z=-11+i*.5
    quad([17,.1,z],[17,7.3,z],[17,7.3,z+.045],[17,.1,z+.045],cable)
  }
  for(let i=0;i<14;i++) {
    const y=.42+i*.5
    quad([17,y,-11],[17,y+.05,-11],[17,y+.05,-5],[17,y,-5],cable)
  }
  block(17,-8,.19,6,7.3)
  v.finish('拓展训练场 · 高低空项目')
}

function track(k) {
  const v=site(k,645,601)
  const {box,solid,block,beam,rect,ring,floor,sign,point}=v
  box(0,-.087,0,68,.4,38,'#767972')
  floor(0,0,68,38,.113)
  rect(0,.128,0,67.1,37.14,'#555b5e')
  rect(0,.137,0,36,16.9,'#888e84')
  for(const s of sides) {
    ring(18*s,.137,0,4.225,8.45,'#888e84',(s-1)*pi/2-pi/2,(s-1)*pi/2+pi/2,36)
    for(const d of [8.52,14.8]) {
      rect(0,.148,d*s,36,.146,white)
      ring(18*s,.148,0,d,.146,white,(s-1)*pi/2-pi/2,(s-1)*pi/2+pi/2,36)
    }
    for(let i=0;i<22;i++) {
      const a=(s-1)*pi/2-pi/2+i*pi/22
      ring(18*s,.16,0,8.1,.71,i%2 ? brick:white,a,a+pi/22,3)
    }
    for(let i=0;i<16;i++) {
      const x=-30+i*4
      if(s>0 && Math.abs(x)<4) continue
      solid(x,.43,17.74*s,3.8,.61,.57,i%2 ? white:brick)
    }
  }
  for(let i=0;i<13;i++) for(let j=0;j<2;j++)
    rect(5+j*.46,.163,8.8+i*.46,.46,.46,(i+j)%2 ? white:'#252627')
  // Slalom cones and a static open-wheel student race car.
  for(let i=0;i<9;i++) {
    const x=-16+4*i,z=-11.63+1.63*(i%2-.5)
    k.cyl(...point(x,.47,z),.055,.23,.7,'#e57436',8)
    k.cyl(...point(x,.5,z),.105,.157,.18,white,8)
    block(x,z,.46,.46,.83)
  }
  block(-5,11.5,3.2,1.58,1.15)
  box(-5,.46,11.5,2.16,.33,.74,blue)
  box(-4.06,.5,11.5,1.32,.22,.33,white)
  box(-3.56,.31,11.5,.33,.08,1.38,blue)
  box(-5.4,.69,11.5,.53,.26,.56,'#20272d')
  box(-6.34,1.03,11.5,.39,.095,1.42,blue)
  for(const s of sides) {
    box(-6.34,.73,11.5+.61*s,.31,.64,.063,white)
    for(const x of [-5.91,-4.18]) {
      beam([x,.42,11.5],[x,.42,11.5+s*.65],.063,grey)
      beam([x,.42,11.5+s*.52],[x,.42,11.5+s*.78],.285,'#292d31',12)
      beam([x,.42,11.5+s*.78],[x,.42,11.5+s*.79],.132,grey,10)
    }
  }
  solid(0,.91,0,8.4,1.57,.52,blue)
  sign('赛车训练场',0,.93,.29,6.21,.93)
  v.finish('赛车训练场 · 弯道及路缘')
}

export function build(k) {
  activities(k)
  gym(k)
  football(k)
  course(k)
  track(k)
}
