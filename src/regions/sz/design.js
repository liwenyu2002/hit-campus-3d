// Courtyard group on the Liuxian Avenue side, in local axes along the studios.
// The steep dormitory plot uses a separate grid, rotated to follow the road.
const pi = Math.PI
const porcelain = '#f2eee3', plaster = '#ccc6b8', metal = '#707f80', glass = '#415e69'
const clay = ['#dcb88f','#e3c9a9','#c18a65','#b27151','#a5664e','#bd8568','#dbc2a2','#dfd1bd']

function site(k,px,pz,angle) {
  const x = px*1.84, z = pz*1.84, y = k.h(x,z)+.12
  const r = -angle*pi/180, c = Math.cos(r), s = Math.sin(r)
  const p = (a,b,t) => [x+c*a+s*t,y+b,z-s*a+c*t]
  const box = (a,b,t,w,h,d,m,yaw=0) => k.box(...p(a,b,t),w,h,d,m,r+yaw)
  const wall = (a,b,t,w,h,d,m) => {
    const [u,,v] = p(a,b,t)
    box(a,b,t,w,h,d,m)
    k.block(u,v,w,d,y+b-h/2,y+b+h/2,r)
  }
  const floor = (a,t,w,d) => {
    const [u,b,v] = p(a,0,t)
    box(a,-.135,t,w,.27,d,'#ccc6b8')
    k.floor(u,v,w,d,b,r)
  }
  const label = (name,a,b,t,w,h,yaw=0) => k.sign(name,...p(a,b,t),w,h,r+yaw,porcelain,'#394d51')
  const glassWall = (a,b,t,w,h,m,n,yaw=0,ratio=.95) =>
    k.windows(...p(a,b,t),w,h,m,Math.ceil(n/2),r+yaw,glass,ratio,.89)

  function wing(a,t,w,d,base,levels,pitch,faces,screen=false) {
    const h=levels*pitch, b=base+h*.5, roof=base+h
    wall(a,b,t,w,h,d,plaster)
    box(a,roof+.01,t,w+.7,.35,d+.7,porcelain)
    box(a,roof+.23,t,w-.9,.2,d-.9,'#929994')
    for (const face of faces) {
      const along = face===0 || face===2, side = face===0 || face===1 ? 1 : -1
      const length = along ? w : d, width=length-1
      const u = a+(along ? 0 : side*(w/2+.065)), v = t+(along ? side*(d/2+.065) : 0)
      const yaw = face*pi/2
      glassWall(u,b,v,width,h,Math.ceil(width/9.6),levels,yaw)
      if (screen) {
        const count=Math.floor(width/2.42)
        const tone=(i)=>clay[Math.floor(7.99*(.5+.49*Math.sin(i*.27+face*.76)))]
        for (let i=0;i<=count;i++) {
          const off=width*(i/count-.5)
          box(u+(along?off:side*.41),b,v+(along?side*.41:off),.26,h,.62,tone(i),yaw+.35)
        }
      }
      for(let j=0;j<=levels;j+=screen?2:1)
        box(u,base+j*pitch,v,length,.24,screen?1.31:.87,porcelain,yaw)
    }
  }
  return {p,box,wall,floor,label,wing,glassWall}
}

function campus(k) {
  const {p,box,wall,floor,wing,label,glassWall} = site(k,668,653,36)
  floor(65,65,132,132)
  floor(153,26,38,10)
  floor(143,120,25,20)
  for(const a of [136,148]) wall(a,2.1,121,.92,4.2,.92,porcelain)
  // Two taller studio bars next to a lower group. Open cuts at grade allow
  // a complete traverse from the north court to the south forecourt.
  wing(16,65,26,123,0,9,4.35,[1,3],true)
  wing(84,23,24,42,0,8,4.35,[1,3],true)
  wing(84,87.5,24,61,0,8,4.35,[1,3],true)
  wing(84,50.5,24,13,5.6,7,4.16,[1,3])
  wing(120,76,20,78,0,4,4.5,[1,3])
  wing(50.5,15,43,22,4.6,4,4.3,[0,2],true)
  wing(50.5,113,43,26,0,4,4.3,[0,2])
  wing(116,14,40,23,0,4,4.4,[0,2])
  wing(124,121,56,12,4.2,3,4.4,[0,2])
  // A glazed elevated library links the studio bars.
  wing(50.5,65,43,16.8,13.3,2,4.36,[0,2])
  box(50.5,13.16,65,43,.36,18.3,metal)
  for(const z of [56.2,73.8]) {
    for(let i=0; i<10; i++) {
      const a=29+i*4.3, high=i%2?13.38:21.95, low=i%2?21.95:13.38
      k.beam(p(a,high,z),p(a+4.3,low,z),.14,porcelain,6)
    }
  }
  for(const x of [36,65]) for (const z of [8,22,60,70])
    wall(x,z<30?2.3:6.65,z,.7,z<30?4.6:13.3,.7,porcelain)
  for (const [x,z,height,width] of [[16,65,39.15,26],[84,60,34.8,24]]) {
    for (const end of [-1,1]) {
      const side = x===16 ? 61.5 : 58
      glassWall(x,height*.5,z+end*(side+.06),width-2,height-1,4,8,end>0?0:pi,.78)
    }
    box(x,height+1.6,z-22,10,2.7,12,metal)
    box(x,height+3.06,z-22,10.6,.24,12.6,porcelain)
    for (let j=-2;j<=2;j++) {
      box(x+j*3,height+.69,z+16,2.91,.73,25,'#8a9585')
      box(x+j*3,height+1.17,z+16,2.88,.45,24.5,'#728958')
    }
  }
  for (const z of [41,86]) {
    for(const a of [39,62]) {
      wall(a,.26,z,8,.52,8,'#928475')
      box(a,.55,z,8.4,.13,8.4,porcelain)
      box(a,.645,z,7.3,.12,7.3,'#637b49')
      const [u,,v]=p(a,0,z)
      k.tree(u,v,8,'palm')
    }
  }
  for (const a of [101.4,105.5])
    box(a,.012,70,.19,.023,107,metal)
  box(50.5,4.93,3.55,43,.94,.61,metal)
  label('深圳国际设计学院',50.5,4.93,3.16,12.8,1.08,pi)
  label('未来设计学院',50.5,4.64,126.58,10,1.02)
}

function residence(k) {
  const {box,wall,wing,floor,label,glassWall}=site(k,371,610,27)
  floor(0,0,71,29)
  // The western end overhangs the transition between the two site levels.
  wall(-23,-1.7,0,24.96,3.02,28.96,'#857d70')
  for (const end of [-1,1]) {
    const x=end*19.5,z=end*2,levels=end<0?16:18,h=levels*3.2
    wing(x,z,29.5,22,4.6,levels,3.2,[0,2])
    wall(x,2.3,z,25,4.6,16,metal)
    for(const s of [-1,1]){
      for (let i=-3;i<=3;i++)
        box(x+i*4.6,4.6+h/2,z+s*11.52,.25,h,1.03,i===0?'#b68b69':porcelain)
      for(const off of [-12,0,12])
        wall(x+off,2.3,z+s*10.4,.64,4.6,.64,porcelain)
      glassWall(x+s*14.83,4.6+h/2,z,12,h,2,levels,s*pi/2,.61)
    }
    box(x,6.12+h,z,9,2.8,12,plaster)
    box(x,7.59+h,z,9.42,.25,12.4,porcelain)
  }
  for (const base of [4.6,27.0]) wing(0,0,9,10,base,2,3.2,[0,2])
  label('国际设计学院学生公寓',0,5.02,5.68,8.7,.87)
}

export function build(k) {
  campus(k)
  residence(k)
}
