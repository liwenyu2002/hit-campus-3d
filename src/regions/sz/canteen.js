// 荔园生活区。朝向以餐厅主门为局部正 Z；校图定位，轮廓比例参考 OpenStreetMap contributors。
const pi = Math.PI
const pale = '#eeeae1', stone = '#b3b5af', seam = '#788182', frame = '#384955'
const glass = '#587888', oak = '#ba8657', light = '#fff6db', steel = '#8f9b9f'
const directions = [-1, 1]

function site(k, px, pz, yaw) {
  const x = px * 1.84, z = pz * 1.84, y = k.h(x,z) + .12
  const c = Math.cos(yaw), s = Math.sin(yaw)
  const pos = (u,h,v) => [x+c*u+s*v, y+h, z-s*u+c*v]
  function box(u,h,v,w,t,d,color,a=0) { k.box(...pos(u,h,v),w,t,d,color,yaw+a) }
  function block(u,v,w,d,b,t,a=0) {
    const [X,,Z] = pos(u,0,v)
    k.block(X,Z,w,d,b+y,t+y,yaw+a)
  }
  function deck(u,v,w,d) {
    const [X,,Z] = pos(u,0,v)
    box(u,-.19,v,w,.38,d,'#d9d4c8')
    k.floor(X,Z,w,d,y,yaw)
  }
  const label = (name,u,h,v,w,t,a=0,fg=light,bg='transparent') =>
    k.sign(name,...pos(u,h,v),w,t,yaw+a,fg,bg)
  function pane(u,h,v,w,t,a,n,m=1) {
    k.windows(...pos(u,h,v),w,t,n,m,yaw+a,glass,.92,.72)
  }
  return { k, pos, box, block, deck, pane, label }
}

// 屋面挑檐、金属包边、屋顶机房和通风格栅。
function roof({box}, w,d,h,accent) {
  box(0,h,0,w+.85,.32,d+.85,pale)
  box(0,h+.23,0,w+.46,.17,d+.46,accent)
  box(0,h+.34,0,w-.42,.08,d-.42,'#a8b1af')
  box(-w*.24,h+1.33,-d*.22,7,1.9,5,stone)
  box(-w*.24,h+2.35,-d*.22,7.36,.18,5.36,pale)
  for(let i=0;i<5;i++) box(-w*.24,h+.84+i*.22,-d*.22+2.53,5.8,.12,.12,frame)
  for(const a of directions) {
    box(w*.24+a*1.35,h+.94,-d*.21,2.24,1.12,3,steel)
    box(w*.24+a*1.35,h+1.54,-d*.21,1.94,.085,2.64,frame)
  }
}

// 门前留出六米净宽。立柱在分格线上，侧门与室内横向通道对齐。
function frontage({box,block,pane,label}, title, len, radius, angle, accent, open) {
  const c = Math.cos(angle), s = Math.sin(angle)
  const x = (u,v) => c*u+s*(radius+v)
  const z = (u,v) => c*(radius+v)-s*u
  const part = (u,h,v,w,t,d,col) => box(x(u,v),h,z(u,v),w,t,d,col,angle)
  const clear = open ? 6 : 0
  for(const sign of directions) {
    const span = (len-clear)/2, u = sign*(len+clear)/4
    part(u,2.22,0,span,4.44,.27,'#bac5c5')
    part(u,.36,0,span,.72,.44,stone)
    part(u,3.98,0,span,.82,.39,pale)
    pane(x(u,.19),2.13,z(u,.19),span-.12,3.92,angle,Math.ceil(span/2.5))
    const n = Math.ceil(span/4.7)
    for(let i=0;i<=n;i++) part(sign*(clear*.5+i*span/n),2.18,0,.18,4.36,.48,frame)
    block(x(u,0),z(u,0),span,.45,-.3,4.5,angle)
  }
  if(!open) return
  part(0,3.9,0,6.12,1.2,.35,frame)
  part(0,3.36,.87,10,.16,2.84,pale)
  part(0,3.98,2.2,10,1.09,.24,accent)
  label(title,x(0,2.37),3.98,z(0,2.37),7.6,.88,angle)
  for(const a of directions) {
    part(3.2*a,1.61,.12,.31,3.22,.5,steel)
    part(3.2*a,1.03,.41,.09,.63,.1,light)
    part(0,3.255,.87+a*.32,7,.035,.16,light)
  }
}

// 服务窗、挡板、餐盘和灯箱，后场为封闭体量。
function counter({box,block,label}, width, depth, names, industrial) {
  const front = -depth/2 + 5.2
  const accent = industrial ? '#994c36' : '#40736f'
  box(0,2.19,front-2.68,width-.32,4.38,4.98,stone)
  box(0,.44,front+.31,width-.38,.88,1.08,industrial ? frame : oak)
  box(0,.92,front+.33,width-.36,.09,1.22,steel)
  box(0,3.5,front+.24,width-.37,1.8,1.18,frame)
  block(0,front-2.1,width,6.24,-.3,4.41)
  const bay = (width-2)/names.length
  names.forEach((name,i)=>{
    const x = (i+.5-names.length/2)*bay
    box(x,1.77,front-.16,bay-.27,1.59,.15,'#566265')
    box(x,2.45,front+.54,bay-.4,.09,.14,light)
    box(x,3.14,front+.865,bay-.21,.99,.1,i%2 ? accent : frame)
    label(name,x,3.16,front+.94,Math.min(3.46,bay-.52),.69)
    for(const a of directions) {
      box(x+a*bay*.39,1.7,front+.58,.055,1.52,.055,steel)
      box(x+a*.54,1.025,front+.33,.85,.11,.5,'#dee1d5')
      box(x+a*.54,1.095,front+.33,.73,.05,.41,a>0 ? '#99b35a' : '#d48943')
    }
    box(x,1.53,front+.58,bay*.79,.063,.37,steel)
    box(x,1.49,front+.59,bay*.75,.021,.16,light)
    for(let j=0;j<6;j++)box(x+bay*.279,1+j*.033,front+.47,.38,.024,.352,'#faf5e4')
    box(x-bay*.29,1.11,front+.49,.254,.29,.16,'#29383e')
    box(x-bay*.29,1.14,front+.582,.206,.123,.026,'#71a9aa')
    box(x,.892,front+.963,bay-.11,.071,.075,'#535962')
  })
}

// 双面餐桌带固定长凳，保留主入口中轴和通往花园的横向通道。
function seating({box,block}, w,d,industrial) {
  const seat = industrial ? '#ae633c' : '#407d7b'
  for(const a of directions) {
    for(let col=0;col<3;col++) {
      const x = a*(4.55+col*(w/2-8)*.5)
      const rows = [-d*.5+10,-4.05,4.2,d*.5-7.9,d*.5-4]
      for(let j=0;j<rows.length;j++) {
        const z=rows[j]
        box(x,.751,z,2.92,.078,.86,'#e1bb8f')
        for(const b of directions) {
          box(x+b*1.07,.38,z,.07,.696,.09,frame)
          box(x+b*1.07,.06,z,.077,.081,1.776,frame)
          for(const q of directions)box(x+b*1.07,.232,z+q*.79,.081,.342,.076,frame)
          box(x,.388,z+b*.79,2.732,.065,.08,frame)
          for(const q of [-1,0,1])box(x+.953*q,.449,z+b*.79,.897,.088,.39,(j+col)%2 ? seat : oak)
          box(x,.705,z+b*.335,2.81,.076,.046,frame)
        }
        if((j+col+a)%3===0){
          box(x-.71,.81,z,.515,.035,.354,'#7d8789')
          box(x-.76,.835,z,.346,.032,.296,'#f9f5ee')
          box(x+.32,.877,z,.196,.167,.136,industrial?'#813833':'#36706c')
          box(x+.32,.979,z,.136,.045,.023,'#faf8ec')
          for(const b of directions)box(x+.56,.887,z+b*.05,.081,.189,.082,b>0?'#a66936':'#c7bb9e')
        }
        block(x,z,2.94,1.98,0,.8)
      }
    }
    for(const z of [-5.98,6.14,12.24]) {
      const x = a*(w/2-5.62)
      box(x,2.19,z,.5,4.38,.5,industrial ? steel : pale)
      box(x,.59,z,.58,1.18,.58,seat)
      block(x,z,.58,.58,0,4.4)
    }
  }
  for(let i=-3;i<=3;i++) {
    const x=i*(w-5)/7
    box(x,4.12,2,.28,.46,d-5,industrial ? frame : pale)
    for(const z of [-8,0,8]) {
      box(x,3.84,z,.48,.12,5.5,frame)
      box(x,3.77,z,.34,.05,5.32,light)
    }
  }
  for(const z of [-6.03,6.14,12.24]) {
    box(0,4.04,z,w-.3,.63,.55,industrial ? frame : pale)
    if(industrial) {
      box(0,3.62,z+.71,w-.4,.3,.43,steel)
      box(0,3.55,z+.26,w-.4,.12,.11,'#aa4b34')
    }
  }
  for(const a of directions) {
    box(a*2.08,.007,0,.032,.014,d-.4,seat)
    box(0,.009,a*1.61,w-.4,.012,.031,seat)
  }
}

function dining(site, modern) {
  const {box,block,pane,deck,k,pos} = site
  const w = modern ? 45 : 38, d = modern ? 38 : 36
  const floors = modern ? 4 : 2, h = 4.5+(floors-1)*4.16
  const name = modern ? '荔园四食堂' : '荔园一食堂'
  const color = modern ? '#364d60' : '#276e71'
  deck(0,0,w+.8,d+.8)
  for(const a of directions) {
    frontage(site,name,w,d/2,a===1 ? 0 : pi,color,a===1)
    frontage(site,name,d,w/2,a*pi/2,color,a===(modern ? -1 : 1))
  }
  box(0,(h+4.4)*.5,0,w,h-4.4,d,pale)
  block(0,0,w,d,4.4,h+.38)
  for(let i=1;i<floors;i++) {
    const y=4.5+(i-1)*4.16
    box(0,y+.04,0,w+.76,.29,d+.76,modern ? stone : pale)
    for(const a of directions) {
      pane(0,y+2.12,a*(d/2+.065),w-.9,3.94,a===1 ? 0 : pi,Math.floor(w/2.85))
      pane(a*(w/2+.065),y+2.12,0,d-.9,3.94,a*pi/2,Math.floor(d/2.85))
    }
  }
  if(modern) {
    for(const a of directions) for(let j=-7;j<=7;j++) {
      box(j*3,h/2+2.2,a*(d/2+.35),.2,h-4.4,.74,pale)
      box(a*(w/2+.35),h/2+2.2,j*2.53,.74,h-4.4,.2,pale)
    }
  }
  roof(site,w,d,h,color)
  counter(site,w,d,modern
    ? ['兰州拉面','风味小炒','北京烤鸭','自选快餐','汤粉','茶饮']
    : ['广式肠粉','烧腊','小锅炒菜','自选快餐','粉面','麻辣烫'],modern)
  seating(site,w,d,modern)
  if(modern) {
    k.stop('荔园四食堂 · 餐厅',pos(.42,1.731,5.3),pos(-6.47,1.49,-11.5),
      '荔园四食堂扩建后共四层，沿首层中廊可走到东侧花园。档口与座位按公开资料推演。')
  }
}

// 一食堂西北圆弧翼下设柱廊，东南侧为附楼。
function rotunda({box,block,pane,k,pos}) {
  const cx=17, cz=16, r=10.95
  k.cyl(...pos(cx,6.47,cz),r,r,4.17,glass,40)
  for(const y of [4.52,5.04,8.17,8.7]) {
    k.cyl(...pos(cx,y,cz),r+.38,r+.38,.35,pale,40)
  }
  for(let i=-6;i<=15;i++) {
    const angle=i*pi/15
    const x=cx+r*Math.sin(angle), z=cz+r*Math.cos(angle)
    box(x,6.53,z,.18,3.77,.38,pale,angle)
    if(i%3===0 && (x>20 || z>20)) {
      k.cyl(...pos(x,2.15,z),.25,.25,4.6,stone,10)
      block(x,z,.51,.51,-.22,4.48)
    }
  }
  box(-30.5,4.1,-5.5,23,8.54,17,stone)
  box(-30.5,8.49,-5.5,23.5,.28,17.74,pale)
  block(-30.5,-5.5,23,17,-.22,8.64)
  for(const a of directions) pane(-30.5,4.5,-5.5+8.57*a,22,7.8,a===1 ? 0 : pi,8,2)
  pane(-42.06,4.5,-5.5,16,7.8,-pi/2,6,2)
  k.stop('荔园一食堂 · 圆廊',pos(-2,1.65,33),pos(8,3.43,17),
    '一食堂的圆弧转角连着西侧生活区，门前可走进首层餐厅。建筑轮廓参考公开地图，柱廊及内装为推测。')
}

function annex(site) {
  const {box,block,pane,label} = site
  const w=37, d=21
  box(0,4.13,0,w,8.66,d,'#e1d8c8')
  block(0,0,w,d,-.4,8.84)
  roof(site,w,d,8.46,'#87694c')
  for(const a of directions) {
    pane(a*18.57,4.35,0,20,8.26,a*pi/2,7,2)
    pane(0,6.5,a*10.56,36,3.95,a===1 ? 0 : pi,12)
    pane(a*11.3,2.01,10.56,13.3,3.7,0,5)
    box(a*2.24,1.55,10.64,4.38,3.1,.23,glass)
    box(a*4.52,1.67,10.77,.32,3.34,.66,stone)
  }
  pane(0,2,-10.56,36,3.74,pi,12)
  box(0,3.32,11.44,11.4,.22,2.9,pale)
  box(0,3.89,12.77,11.4,.97,.29,'#644734')
  label('荔园二食堂',0,3.88,12.955,7.02,.81)
}

// 七、八号公寓之间的小食堂，留出贯穿南北的走廊。
function link(site) {
  const {box,block,deck,pane} = site
  deck(0,0,27.56,15.55)
  box(0,6.43,0,27.52,4.08,15.42,pale)
  block(0,0,27.52,15.42,4.39,8.55)
  for(const a of directions) {
    box(a*13.61,2.2,0,.25,4.4,15.46,stone)
    block(a*13.61,0,.25,15.46,-.2,4.4)
    const angle = a===1 ? 0 : pi
    pane(0,6.47,a*7.78,26.8,3.87,angle,10)
    frontage(site,'荔园三食堂',27.52,7.6,angle,'#963f2e',true)
    box(a*11.96,2.2,0,3.1,4.4,15,stone)
    box(a*10.13,1.69,0,.58,1.7,13.4,frame)
    box(a*9.79,.49,0,1.25,.98,13.38,oak)
    box(a*9.78,.99,0,1.34,.08,13.42,steel)
    box(a*9.94,2.92,0,1.35,.76,13.42,'#963f2e')
    block(a*11.43,0,4.67,15,-.2,4.4)
    for(const z of [-4,0,4]) {
      box(a*5,.44,z,.38,.84,2.58,frame)
      box(a*5,.77,z,.94,.085,2.8,oak)
      for(const b of directions) box(a*5+b*.79,.37,z,.36,.25,2.7,'#945e46')
      block(a*5,z,1.98,2.83,0,.81)
      box(a*5,4.1,z,.25,.24,2.84,light)
    }
  }
  box(0,8.48,0,27.71,.19,16.05,stone)
}

export function build(k) {
  const first = site(k,308,595,pi*154/180)
  dining(first,false)
  rotunda(first)
  annex(site(k,245,579,pi*64/180))
  link(site(k,385.05,687.75,pi))
  dining(site(k,457,659,pi),true)
}
