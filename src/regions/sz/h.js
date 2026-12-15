// H 栋。局部 +Z 指向主楼前草坪，地坪为相对高度零点。
const sides = [-1, 1]
const ivory = '#eeeae1', white = '#f9f8f2', ash = '#ced1cf', reveal = '#929b9d'
const glass = '#476575', transom = '#7896a4', aluminium = '#b7c1c3'
const rail = '#58616a', champagne = '#ba9059', soffit = '#bca58b'

function local(k, X, Z, yaw, Y) {
  const c = Math.cos(yaw), s = Math.sin(yaw)
  const pos = (x,y,z) => [X+c*x+s*z, Y+y, Z+c*z-s*x]
  function block(x,z,w,d,b,t,a=0) {
    const [u,,v] = pos(x,0,z)
    k.block(u,v,w,d,Y+b,Y+t,yaw+a)
  }
  function box(x,y,z,w,h,d,col,a=0) {
    k.box(...pos(x,y,z),w,h,d,col,yaw+a)
  }
  return {
    pos, box, block,
    solid(x,y,z,w,h,d,col,a=0) {
      box(x,y,z,w,h,d,col,a)
      block(x,z,w,d,y-h/2,y+h/2,a)
    },
    floor(x,z,w,d,y) {
      const [u,,v] = pos(x,0,z)
      k.floor(u,v,w,d,y+Y,yaw)
    },
    line(a,b,r,col,n=6) { k.beam(pos(...a),pos(...b),r,col,n) },
    cyl(x,y,z,r,R,h,col,n=12) { k.cyl(...pos(x,y,z),r,R,h,col,n) },
    ball(x,y,z,rx,ry,rz,col) { k.ball(...pos(x,y,z),rx,ry,rz,col) },
    sign(t,x,y,z,w,h,a,col,bg) { k.sign(t,...pos(x,y,z),w,h,yaw+a,col,bg) }
  }
}

// 校方公布的 29.5 m 学术权杖。三段八棱杖身、八瓣托座和齿轮钢球独立成形。
function mace({cyl,line,ball,box,block}, z) {
  const warm = '#d5d1bd', light = '#f9eed1', bronze = '#997d55'
  const band = (b,t,r,R,col=warm) => cyl(0,(b+t)/2,z,r,R,t-b,col,8)
  band(86.5,87.3,1.96,2.1,bronze)
  band(87.3,87.65,1.8,2.05,light)
  band(87.65,90.75,.71,1.55)
  band(90.75,91.5,.6,.77,light)
  for(let i=0;i<8;i++) {
    const th = Math.PI*i/4, c = Math.cos(th), s = Math.sin(th)
    line([1.41*c,87.55,z+1.41*s],[.74*c,90.8,z+.74*s],.075,light)
    line([.41*c,91.23,z+.41*s],[.88*c,91.86,z+.88*s],.154,warm)
  }
  for(let i=0;i<3;i++) {
    const b = 91.5+22*i/3
    band(b,b+22/3,.395-.065*i,.465-.065*i)
    band(b,b+.18,.63-i*.06,.63-i*.06,light)
    band(b+.24,b+.31,.55-i*.06,.55-i*.06,bronze)
  }
  band(112.92,113.32,.62,.35,light)
  band(113.32,113.68,.46,.58,bronze)
  ball(0,114.8,z,.8,.8,.8,warm)
  const p = (a,r) => [r*Math.cos(a),114.8+r*Math.sin(a),z]
  for(let i=0;i<24;i++) {
    const a = i*Math.PI/12
    line(p(a,1),p(a+Math.PI/12,1),.093,light)
    line(p(a,1),p(a,1.135),.065,bronze)
  }
  for(const s of sides) {
    for(let i=-2; i<=2; i++){
      const h = [.64,.42,.29][Math.abs(i)]
      box(.163*i,114.49+h/2,z+s*.787,.133,h,.05,bronze)
    }
    for (const q of sides) {
      line([0,113.73,z+s*.42],[.98*q,114.08,z+s*.42],.105,light)
      line([0,113.57,z+s*.42],[.85*q,113.84,z+s*.42],.055,bronze)
    }
  }
  block(0,z,2.65,2.65,86.5,91.5)
  block(0,z,1.08,1.08,91.5,116)
}

// 两层退进廊柱，四层外遮阳横带，薄出檐和压顶。
function ribbon(m,x,w,d,n) {
  const {box,solid,block,floor} = m
  const dep=d-7.6
  box(x,-.1,0,w,.44,d,ash)
  floor(x,0,w,d,.12)
  solid(x,4.7,0,w-1,9.4,dep,'#604c41')
  solid(x,19.1,0,w,19.4,d,glass)
  for(const s of sides) {
    for(let i=0;i<n;i++) {
      const px=x-w*.5+w*(i+.5)/n
      box(px,4.9,s*(dep/2+.04),w/n-.65,8.48,.13,'#3f505a')
      solid(px,4.8,s*(d/2-1.09),.78,9.35,1.1,'#e1dbcf')
      box(px,4.73,s*(d/2-.49),.8,.18,.1,soffit)
      box(px,18.95,s*(d/2+.24),.32,19.05,.5,white)
      box(px-w/n*.5,19,s*(d/2+.092),.14,18.9,.2,aluminium)
    }
    for(const y of [.53,4.77,8.86]) box(x,y,s*(dep/2+.19),w-.9,.41,.42,'#95765b')
    box(x,9.45,s*(d/2-.8),w,.49,3.8,soffit)
  }
  for(let i=0;i<=4;i++) {
    const y=9.6+i*4.8
    box(x,y,0,w+.72,1.27,d+1,ivory)
    box(x,y+.66,0,w+1.6,.19,d+1.86,white)
    if(i===4) break
    box(x,y+3.84,0,w+1.29,.21,d+1.53,white)
    box(x,y+3.27,0,w+1.18,.14,d+1.52,ash)
  }
  for(const s of sides) {
    for(let i=-2;i<=2;i++) box(x+s*(w/2+.13),19,i*d/5,.32,19,.4,white)
    box(x+s*(w/2-.44),30.08,0,.41,1.1,d-.7,ash)
    box(x,30.08,s*(d/2-.27),w,1.1,.42,white)
    box(x+s*w/4,30.12,-.32,w*.22,1.15,d*.23,ash)
    box(x+s*w/4,30.79,-.32,w*.23,.23,d*.24,ivory)
  }
  block(x,0,w,d,28.8,29.53)
}

// 主塔每一级以深色窗墙衬托连续竖向白陶板，角部加宽。
function stage({box,solid},b,t,w,d,n,r,floors) {
  const h=t-b, y=b+h/2
  solid(0,y,0,w,h,d,glass)
  for(const s of sides) {
    for(let i=0;i<=n;i++) {
      const x=(i/n-.5)*w
      box(x,y,s*(d/2+.36),(i===0||i===n) ? .95 : .63,h,.84,ivory)
      if(i<n) box(x+w/(2*n),y,s*(d/2+.07),.106,h,.15,aluminium)
    }
    for(let i=0;i<=r;i++) box(s*(w/2+.3),y,(i/r-.5)*d,.71,h,.66,ivory)
  }
  for(let i=0;i<floors;i++){
    box(0,b+(i+.1)*h/floors,0,w+.26,.91,d+.23,transom)
    box(0,b+(i+.8)*h/floors,0,w+.3,.16,d+.29,aluminium)
  }
  box(0,t-.86,0,w+1.25,1.26,d+1.72,ivory)
  box(0,t-.37,0,w+2.85,.44,d+2.94,ash)
  box(0,t,0,w+3.5,.4,d+3.62,white)
  box(0,t+.21,0,w+2.8,.16,d+2.77,reveal)
}

function tower(m){
  const {box,cyl,solid,block} = m
  stage(m,9.55,43.2,32,31,7,7,7)
  stage(m,43.46,54,24,23,5,5,2)
  stage(m,54.26,65,16,15,3,3,2)
  solid(0,72.55,0,9.6,14.6,9.6,ivory)
  for(const s of sides) {
    for(let i=-1;i<=1;i++) {
      box(i*2.7,72.27,s*4.95,.49,13.75,.4,white)
      box(s*4.95,72.27,i*2.7,.4,13.75,.49,white)
    }
  }
  box(0,79.7,0,10.43,.88,10.43,ash)
  box(0,80.34,0,11.44,.47,11.44,white)
  cyl(0,81.28,0,4.84,4.84,1.52,ivory,16)
  cyl(0,83.17,0,3.72,4.82,2.38,white,16)
  cyl(0,85.38,0,1.19,3.72,2.27,ivory,16)
  block(0,0,8.2,8.2,79.8,86.5)
  mace(m,0)
}

function link(k,a,b,w,base) {
  const dx=(b[0]-a[0])*1.84,dz=(b[1]-a[1])*1.84
  const len=Math.hypot(dx,dz), yaw=Math.atan2(-dz,dx)
  const {box,solid}=local(k,(a[0]+b[0])*.92,(a[1]+b[1])*.92,yaw,base)
  for(const s of sides) {
    for(let i=1;i<=3;i++) solid((i/4-.5)*len,4.8,s*(w/2-1),.68,9.6,.68,ivory)
    box(0,5.27,s*(w/2-.11),len,1.08,.22,transom)
    box(0,5.84,s*(w/2-.11),len,.11,.29,white)
  }
  for(const y of [4.6,9.4]) solid(0,y,0,len,.49,w,white)
}

export function build(k) {
  const X=566.5*1.84, Z=623*1.84, Y=k.h(X,Z)
  const m=local(k,X,Z,Math.atan2(60,43),Y)
  for(const s of sides) ribbon(m,42*s,52,24.5,7)
  tower(m)
  lobby(m)
  const t2=local(k,620.5*1.84,626.5*1.84,-Math.atan2(29,39),Y)
  ribbon(t2,0,89.4,21.2,12)
  t2.sign('T2   教学楼 Ⅱ',0,4.78,7.11,4.3,.8,0,white,'#344e5f')
  link(k,[583.8,602.4],[601.6,615],9.2,Y)
  link(k,[535,672],[545,653],8.4,Y)
  k.stop('H 栋 · 学术权杖',m.pos(2.85,116.8,6.35),m.pos(0,113.62,0),'主楼高 116 米。权杖的三段八棱柱寓意一校三区，顶端齿轮环抱钢球。')
  k.stop('H 栋 · 主楼大厅',m.pos(1.7,1.78,12.6),m.pos(0,3,-4.7),'主楼阶梯呼应哈尔滨校务楼。可走上回廊，楼梯尺度与陈设依据公开资料估绘。')
}

// 正厅中央石梯和上层回廊。每一踏步的通行面独立计算，底层侧向绕行。
function lobby({box,cyl,ball,line,solid,block,floor,sign}) {
  const marble='#d3b797', dark='#755844', tile='#a19889', carpet='#c5bdb0'
  const column = (x,z,r,col) => {
    cyl(x,4.76,z,r,r,9.34,col,16)
    cyl(x,.3,z,r+.045,r+.045,.37,dark)
    cyl(x,9.26,z,r+.16,r,.55,ivory)
    block(x,z,2*r,2*r,0,9.6)
  }
  box(0,-.09,0,32,.42,32,tile)
  floor(0,0,32,32,.12)
  box(0,-.077,16.46,43,.37,8.4,'#c7c3b9')
  floor(0,16.46,43,8.4,.108)
  for(const z of [18.8,19.1,19.4]) box(0,.114,z,42.4,.009,.061,dark)
  for(let i=-6;i<=6;i++){
    box(i*2.35,.124,0,.03,.008,31.7,rail)
    box(0,.125,i*2.35,31.7,.008,.03,rail)
  }
  box(0,9.23,0,32,.75,31,ivory)
  solid(0,4.58,-15.58,32,9.23,.42,marble)
  box(0,4.58,-15.86,31.78,9,.21,glass)
  for(let i=-5;i<=5;i++) box(2.95*i,4.59,-16.03,.22,9.12,.28,aluminium)
  for(const y of [.44,4.72,8.63]) box(0,y,-16.13,32,.66,.42,ivory)
  const gold = '#c79e4f'
  box(0,6.52,-15.25,6.35,4.29,.24,dark)
  box(0,6.53,-15.05,6.13,4.1,.19,gold)
  for(let i=-6;i<=6;i++){
    const h=[2.19,1.56,1.42,.97,1.11,1.03,1.16][Math.abs(i)]
    box(i*.42,5.77+h/2,-14.9,.36,h,.2,'#e4be73')
    box(i*.42,5.84+h,-14.87,.42,.09,.18,'#f8db95')
  }
  sign('规 格 严 格    功 夫 到 家',0,5.41,-14.93,4.92,.49,0,'#fff0cc','transparent')
  solid(0,6.57,10.48,31.52,4.83,.41,glass)
  for(let i=-6;i<=6;i++) box(i*2.34,6.6,10.74,.117,4.68,.17,aluminium)
  box(0,4.09,10.53,32,.22,.59,rail)
  box(0,6.28,10.72,31,.135,.26,aluminium)
  box(0,9.27,14.23,43,.73,8.52,white)
  box(0,8.86,14.32,42.84,.12,8.25,soffit)
  box(0,9.44,18.55,43.35,.49,.35,ivory)
  for(const s of sides) {
    solid(9.58*s,2.1,10.52,12.58,4.02,.36,transom)
    for(let i=0;i<6;i++) box(s*(3.28+2.42*i),2.1,10.52,.118,4.02,.5,aluminium)
    box(s*9.58,1.18,10.52,12.58,.075,.49,aluminium)
    for(let i=0;i<4;i++) column(s*(2.94+5.24*i),16.7,.54,white)
    for(const z of [-10.8,-1.7,7.2]) column(s*10.83,z,.66,marble)
    solid(s*15.78,4.59,-2.36,.44,9.19,26.24,marble)
    for(const z of [-7,-2,3]){
      box(s*15.48,1.6,z,.22,3.04,2.58,dark)
      box(s*15.3,1.53,z,.18,2.83,2.18,'#605e58')
      box(s*15.2,1.53,z,.031,2.83,.03,rail)
    }
    sign('H',s*15.95,2.85,10.89,.8,.99,0,white,'#344e5f')
  }
  // 上层 U 形回廊，后墙留出一处拍照停步的平台。
  const deck = (x,z,w,d) => {
    box(x,4.54,z,w,.52,d,marble)
    floor(x,z,w,d,4.8)
    block(x,z,w,d,4.28,4.36)
  }
  const railLine=(x,z,w,d) => {
    solid(x,5.27,z,w,.94,d,ivory)
    box(x,5.8,z,w+.035,.12,d+.035,white)
  }
  deck(0,-10.97,31.2,8.9)
  for(const s of sides) {
    deck(s*12.61,1.88,5.98,16.8)
    railLine(6.51*s,-6.59,6.04,.16)
    railLine(9.69*s,1.88,.16,16.8)
  }
  // 26 级，每级高 18 cm、进深 36 cm。
  const top = -6.52, run=.36, start=top+26*run
  for(let i=0;i<26;i++) {
    const z=start-(i+.5)*run, h=(i+1)*.18
    box(0,.12+h/2,z,7,h,run,carpet)
    box(0,.12+h-.029,z+.162,7.01,.058,.044,ivory)
    floor(0,z,7,run+.012,.12+h)
    if(i>2) block(0,z,7,run,.1,.12+h-.45)
    for(const s of sides) {
      if(i%2===0) {
        const x=s*2.77
        cyl(x,.244+h,z,.151,.116,.24,white,8)
        ball(x,.413+h,z,.2,.13,.18,'#516938')
        ball(x,.515+h,z,.18,.112,.139,'#b82232')
      }
      if(i%3===0) box(3.3*s,.65+h,z,.076,.99,.076,dark)
    }
  }
  for(const s of sides) {
    line([3.3*s,1.28,start],[3.3*s,5.87,top],.075,dark)
    line([3.3*s,.71,start],[3.3*s,5.30,top],.039,champagne)
    block(3.33*s,-1.84,.29,9.36,.12,5.83)
    block(2.78*s,-1.84,.39,9.36,.12,5.36)
  }
  // 顶棚双圈跑道形灯带与斜向拼板。
  for(const r of [5.1,5.53]) {
    const bulb='#fff9de'
    for(const s of sides) {
      box(s*r,8.79,-2,.12,.128,11,bulb)
      const point = i => [r*Math.cos(i*Math.PI/12),8.79,-2+s*(5.5+r*Math.sin(i*Math.PI/12))]
      for(let i=0;i<12;i++) line(point(i),point(i+1),.072,bulb)
    }
  }
  for(let i=-4;i<=4;i++) {
    for(const s of sides) box(0,8.84,-2+1.6*i,6.87,.05,.083,soffit,s*.63)
  }
}
