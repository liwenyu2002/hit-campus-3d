// Original graduate campus. Local +Z points out of the south face of Teaching I.
// Locations and orientation follow the campus plan. Dimensions are approximations.
const stone = '#7a8080', stucco = '#d2d2c8', reveal = '#4d595b'
const chalk = '#f1eee3', metal = '#a1aaa8', bronze = '#96725d', blue = '#244669'
const pi = Math.PI
function site(k, px, pz, yaw, origin=0) {
  const x = px * 1.84, z = pz * 1.84, y = k.h(x,z) + .12
  const c = Math.cos(yaw), s = Math.sin(yaw)
  const point = (a,b,t) => [x+(a-origin)*c+t*s, y+b, z+t*c-(a-origin)*s]
  const box = (a,b,t,w,h,d,color,r=0) => k.box(...point(a,b,t),w,h,d,color,yaw+r)
  const hit = (a,t,w,d,b,h) => {
    const [u,,v] = point(a,b,t)
    k.block(u,v,w,d,y+b,y+h,yaw)
  }
  const wall = (a,b,t,w,h,d,color) => {
    box(a,b,t,w,h,d,color)
    hit(a,t,w,d,b-h/2,b+h/2)
  }
  const floor = (a,t,w,d,b=0,color='#c4c0b5') => {
    const [u,v,q] = point(a,b,t)
    box(a,b-.12,t,w,.24,d,color)
    k.floor(u,q,w,d,v,yaw)
  }
  const sign = (txt,a,b,t,w,h,r=0,fg=chalk,bg=blue) =>
    k.sign(txt,...point(a,b,t),w,h,yaw+r,fg,bg)
  const windows = (a,b,t,w,h,n,m,r=0) =>
    k.windows(...point(a,b,t),w,h,n,m,yaw+r,'#415b65',.57,.54)
  return {k,box,hit,wall,floor,point,sign,windows}
}

// Twelve terraces with 5 + 7 + 5 seats each. The two aisles and perimeter
// circulation share one continuous stepped surface, accessible from the vestibule.
function lectureHall({k,box,wall,hit,floor,point,sign}) {
  const x = -32.5
  wall(x,2.4,-9.6,19,4.8,.26,'#d7cdbb')
  wall(x,2.4,9.6,19,4.8,.26,'#d7cdbb')
  wall(-42.12,2.4,0,.24,4.8,19.5,'#ebe2cc')
  wall(-23,2.4,2.2,.26,4.8,14.8,'#ebe2cc')
  wall(-23,2.4,-8.7,.26,4.8,1.8,'#ebe2cc')
  box(-23,3.8,-6.5,.26,2,2.6,'#ebe2cc')
  for (const z of [-7.8,-5.2]) box(-23,1.4,z,.38,2.8,.14,bronze)
  sign('A103  阶梯教室',-22.82,3.09,-6.5,2.3,.44,pi/2)
  for (const a of [-41.96,-23.16]) {
    box(a,.53,1.5,.06,1.06,15.8,'#bc946a')
    for (let i=0;i<8;i++) box(a,3.14,-4.1+i*1.78,.06,2.55,1.72,i%2?'#ded2ba':'#d7cbb2')
  }
  floor(x,-8.04,13.3,2.8,.15,'#b49575')
  box(x,2.17,-9.34,9.84,2.74,.17,metal)
  for (const a of [-2.43,2.43]) for (const b of [1.525,2.815])
    box(x+a,b,-9.23,4.81,1.25,.12,'#21453d')
  box(x,.84,-9.08,9.8,.07,.29,chalk)
  box(x,3.75,-9.02,6.8,.18,.26,'#faf8ed')
  for (const a of [-5.8,5.8]) box(x+a,3.4,-9.14,.42,.76,.32,'#333b40')
  wall(x-3.1,.68,-7.51,1.62,1.06,.7,'#97694a')
  box(x-3.1,1.25,-7.51,1.83,.08,.91,'#ead2a4')
  box(x-3.32,1.5,-7.62,.65,.41,.13,'#273236')
  box(x-3.32,1.5,-7.54,.59,.35,.025,'#658090')
  box(x,4.24,-1.7,.08,.84,.08,metal)
  box(x,3.81,-1.7,.54,.2,.4,chalk)
  box(x+.13,3.81,-1.92,.17,.13,.06,reveal)
  box(x,4.7,0,18.86,.19,19.1,'#e1e2d9')
  for (const a of [-6,-2,2,6]) for (const t of [-6.5,-2.5,1.5,5.5])
    box(x+a,4.55,t,2.65,.12,.34,'#fff7dd')
  for (let i=0;i<12;i++) {
    const z=-4.88+i*1.04, h=i*.133
    if(i) floor(x,i===11?7.755:z,18.72,i===11?3.43:1.04,h,'#b6ad98')
    box(x,h+.006,z-.48,18.6,.01,.055,'#967d5f')
    for (const [offset,n] of [[-5.31,5],[0,7],[5.31,5]]) {
      const w=n*.65, a=x+offset
      box(a,h+.374,z-.33,w-.025,.746,.087,'#536675')
      for (const end of [-1,1]) box(a+end*(w/2-.15),h+.222,z,.07,.45,.66,'#536675')
      hit(a,z,w,.87,h,h+1.05)
      box(a,h+.774,z-.281,w,.07,.42,'#e1ba86')
      box(a,h+.494,z+.215,w,.086,.37,'#bc8962')
      for(let j=0;j<n;j++)
        box(a+(j-(n-1)*.5)*.65,h+.812,z+.399,.61,.501,.077,'#ae7757')
    }
  }
  // The landing behind the final row is wide enough to cross both aisles.
  for(let i=-2;i<=2;i++) box(x+i*3.1,3.47,9.43,2.7,1.38,.11,'#627982')
  k.stop('A103 阶梯教室',point(x+3.19,3.13,8.15),point(x,1.85,-8.45),
    '教务部资料记载这里使用固定桌椅和四块田字黑板。按同组教室公布的容量范围排入 204 席，排布与室内色彩为估算。')
}

function teaching(k) {
  const a = site(k,355.5,494,-Math.atan2(22,43))
  const {box,hit,wall,point,floor,sign,windows} = a
  const top = 21.3, wing = 28.45
  const west = site(k,334,483,0,-30.225)
  const east = site(k,377,505,Math.PI/5.65,30.225)
  floor(0,0,65,21.3,-.022)
  west.floor(-30.225,0,29.3,26.8)
  east.floor(30.225,0,29.3,26.8)
  // Outer lecture blocks turn independently to follow the two adjoining roads.
  for (const s of [-1,1]) {
    const x = s*25.55
    wall(x,13.07,0,19.1,16.54,20,'#bdbeb5')
    if(s>0) wall(x,2.4,0,19.1,4.8,20,stone)
    else {
      for(const z of [-9.55,9.55]) {
        wall(-20.62,2.4,z,9.25,4.8,.73,stone)
        wall(-27.22,2.4,z,.66,4.8,.66,stone)
      }
    }
    for (const z of [-1,1]) {
      windows(x,13.03,z*10.08,17,15.9,5,4,z>0?0:pi)
      box(x,8.94,z*10.14,19.1,.34,.33,reveal)
      box(x,17.29,z*10.17,19.1,.23,.39,bronze)
      box(x,21.61,z*10.04,19.1,.75,.22,stucco)
    }
    box(x,21.42,0,19.1,.18,20.72,chalk)
  }
  // 32 m opening beneath the two upper floors. No continuous blocking box
  // across the portal, the west foyer, or the lecture hall.
  wall(0,17.2,0,32,8.2,20,stucco)
  east.wall(30.225,4.5,0,wing,9,26,stone)
  for (const side of [-1,1]) {
    const u = side*30.225
    {
      const {box,wall,windows} = side<0?west:east
      if(side<0) wall(u,6.9,0,wing,4.2,26,stone)
      wall(u,15.15,0,wing,12.3,26,stucco)
      box(u,top+.05,0,wing+.76,.26,26.8,chalk)
      box(u,top+.26,0,wing-.4,.2,25.6,'#969d98')
      box(u+side*7.3,top+1.35,1,6.2,2.26,8.3,stone)
      box(u+side*7.3,top+2.55,1,6.65,.2,8.8,chalk)
      for (const s of [-1,1]) {
        windows(u,10.8,s*13.065,26.35,20.8,7,5,s>0?0:pi)
        box(u,8.94,s*13.11,wing,.34,.33,reveal)
        box(u,9.24,s*13.24,wing,.26,.56,chalk)
        for (let j=0;j<=7;j++) {
          const col=u+(j-3.5)*26.35/7
          box(col,10.5,s*13.14,.23,21,.29,j%2?'#b9b8ae':'#9d9f99')
          box(col,8.95,s*13.35,.48,.48,.35,bronze)
        }
        for(const b of [4.67,13.22,17.31,20.8])
          box(u,b,s*13.19,wing,.14,.4,b<5?reveal:'#ecebdb')
        box(u,.31,s*13.13,wing,.58,.23,reveal)
        box(u,top+.62,s*12.9,wing,.7,.21,stucco)
        box(side*44.5,10.73,s*11.3,.36,21.46,2.6,stucco)
      }
      windows(side*44.52,10.8,0,19.5,20.8,5,5,side*pi/2)
      box(side*44.62,8.94,0,.38,.34,26,reveal)
      box(side*44.51,top+.57,0,.28,.7,26,stucco)
    }
    windows(0,17.2,side*10.08,29.3,8.2,9,2,side>0?0:pi)
    box(0,13.17,side*10.18,32,.62,.44,reveal)
    box(0,17.29,side*10.17,32,.23,.39,bronze)
    box(0,21.61,side*10.04,32,.75,.22,stucco)
    for (const z of [-7.4,7.4]) {
      k.cyl(...point(side*8,6.45,z),.94,.97,12.9,'#adafa8',16)
      k.cyl(...point(side*8,.31,z),1.04,1.04,.62,reveal,16)
      hit(side*8,z,1.8,1.8,0,13.1)
      box(side*8,12.48,z,2.48,.5,2.48,bronze)
    }
    box(side*8,12.84,0,1.97,.56,20.08,stucco)
    box(0,12.92,side*7.4,32,.39,2.01,stucco)
    box(side*16.1,12.91,0,.47,.42,26,reveal)
    for (const z of [-9,-3,3,9]) box(side*15.94,8.65,z,.24,8.45,.29,'#aaa99d')
    for (const z of [-11,11]) box(side*15.95,6.5,z,.24,13,.4,'#aaa99d')
    for (const z of [-8,8]) box(0,.01,z,32,.02,.21,'#8e918c')
    box(side*8,.011,0,.23,.022,26.8,'#8e918c')
  }
  box(0,21.36,0,32,.24,20.88,chalk)
  box(0,21.52,0,31.9,.13,19.74,'#969d98')
  sign('哈尔滨工业大学（深圳）',0,13.21,-10.51,17,.99,pi,chalk,reveal)
  box(-16,4.36,0,.26,.88,18.5,reveal)
  sign('A  教学楼 Ⅰ',-15.8,4.36,-2,4.72,.81,pi/2)
  sign('A103  ←',-15.8,4.36,3.8,2.8,.66,pi/2)
  {
    const {box,wall,sign} = west
    sign('A103  →',-15.8,1.8,-2.12,1.64,.52,pi/2)

    for(const z of [-11.31,11.31]) wall(-32.8,2.4,z,23.3,4.8,3.38,stone)
    wall(-43.32,2.4,0,2.27,4.8,19.25,stone)
    for(const s of [-1,1]) {
      wall(-18.62,2.4,s*12.72,5.24,4.8,.56,stone)
      wall(-16.16,2.4,s*10.6,.32,4.8,4.24,stone)
      box(-18.61,2.39,s*12.34,4.44,2.62,.08,'#516a75')
      for (let i=0;i<3;i++) box(-18.61+1.48*(i-1),2.39,s*12.23,.09,2.7,.14,metal)
      wall(-16.16,1.5,s*1.56,.32,3,3.12,'#4d6771')
      box(-16.16,3.89,s*4.25,.32,1.78,8.5,stone)
      for (const z of [3.12,8.46]) box(-16.15,1.5,s*z,.41,3,.12,metal)
      box(-19.42,4.63,s*5.4,.51,.16,3,'#fff8dc')
    }
    box(-19.42,4.63,0,.51,.16,3,'#fff8dc')
    for(let i=-5;i<=5;i++) box(-19.5,.006,i*2,6.51,.012,.026,'#918f84')
    wall(-22.46,.21,3.4,.71,.42,4.24,bronze)
    box(-22.46,.44,3.4,.72,.07,4.26,'#c79863')
    box(-22.77,1.93,3.4,.14,1.52,3.88,blue)
    for(let i=0;i<5;i++) box(-22.685,1.89,2+i*.68,.04,1.02,.58,i===1?'#e1b976':chalk)
  }
  k.stop('教学楼Ⅰ · 三层门洞',point(2,1.64,-9.6),point(-3,4,19),
    'A 栋中央门洞宽约 32 米，高约三层。穿过柱廊可望向荔枝园，西侧门厅通往 A103，柱位和尺度细节为推算。')
  lectureHall(west)
}

function socialSciences(k) {
  const {box,wall,floor,sign,windows} = site(k,407,478,pi/6)
  floor(0,0,36.8,62.1)
  // A pair of stone wings frame a recessed west-facing entrance.
  for (const s of [-1,1]) {
    wall(0,4.25,s*19.15,35.6,8.5,23.1,stone)
    wall(0,12.5,s*19.15,35.6,8,23.1,stucco)
    windows(0,8.41,s*30.77,32,16.12,8,4,s>0?0:pi)
    box(0,8.5,s*30.84,35.8,.44,.47,reveal)
    box(0,16.89,s*30.62,35.6,.8,.24,stucco)
    for (const t of [-1,1]) {
      windows(t*17.86,8.4,s*19.16,21,16.12,6,4,t*pi/2)
      box(t*17.95,8.5,s*19.15,.42,.44,23.1,reveal)
      for(let j=0;j<=6;j++)
        box(t*17.91,8.25,s*(8.66+j*3.5),.31,16.5,.28,'#bcbdb3')
      for(const h of [4.45,12.52,16.08])
        box(t*17.96,h,s*19.15,.43,.14,23.1,h<5?reveal:chalk)
    }
    box(s*17.72,16.88,0,.28,.82,61.32,stucco)
    wall(-16.34,2.2,5.88*s,.61,4.4,.61,'#bdbbb2')
    wall(-14.65,1.54,4.83*s,.22,3.08,5.54,'#43626c')
    box(-14.65,3.74,4.83*s,.22,1.32,5.54,'#6d8791')
    box(-14.86,1.54,2.11*s,.14,3.08,.14,metal)
    box(-9.39,4.21,s*4.6,4.8,.11,.44,'#fff8dc')
    box(-10.22,1.78,s*7.49,4.38,1.37,.11,'#f3eddb')
  }
  wall(6.52,2.2,0,22.56,4.4,15.2,stone)
  wall(1.37,10.45,0,32.86,12.1,15.2,'#41606f')
  for(let j=-4;j<=4;j++) box(-15.13,10.4,j*1.71,.19,12.1,.12,metal)
  for(const h of [4.56,8.49,12.53,16.2]) box(-15.15,h,0,.34,.31,15.2,chalk)
  for(let j=-3;j<=3;j++) box(17.91,8.22,j*2.2,.22,16.43,.2,metal)
  box(-16.36,4.34,0,4.24,.32,15.2,reveal)
  box(-14.65,3.74,0,.22,1.32,4.16,'#6d8791')
  sign('B  社科楼',-18.52,4.3,0,5.5,.94,-pi/2)
  box(-4.84,2.18,0,.14,3.68,8.7,'#dedacf')
  sign('哈尔滨工业大学（深圳）',-4.95,2.36,0,6.1,.73,-pi/2,blue,'transparent')
  wall(-7.12,.46,0,.91,.92,4.3,bronze)
  box(-7.12,.96,0,1.08,.09,4.48,chalk)
  box(0,16.48,0,36.42,.26,61.9,chalk)
  box(.1,16.66,0,34.9,.14,60.8,'#959e9b')
  box(10.13,17.87,-6,7.8,2.28,12.44,stone)
  box(10.13,19.06,-6,8.2,.18,12.8,chalk)
}

export function build(k) {
  teaching(k)
  socialSciences(k)
}
