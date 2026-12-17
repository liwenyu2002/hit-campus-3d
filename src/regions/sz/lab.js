import * as T from 'three'

// K and J. Centrelines follow the campus visitor map. All dimensions below
// the map conversion are in metres, including the rotated K–H connection.
const unit = 1.84, half = Math.PI / 2
const white = '#e6e5df', silver = '#b7c1c4', stone = '#b7a593', glass = '#45677a'
const blue = '#16466b', steel = '#424f57', bronze = '#786052', brass = '#cfaa74'

function frame(k, ox, y0, oz, yaw = 0) {
  const c = Math.cos(yaw), s = Math.sin(yaw)
  const p = (x,y,z) => [ox+c*x+s*z,y0+y,oz-s*x+c*z]
  function box(x,y,z,w,h,d,m,a=0) {
    k.box(...p(x,y,z),w,h,d,m,yaw+a)
  }
  function solid(x,y,z,w,h,d,m,a=0) {
    box(x,y,z,w,h,d,m,a)
    const [u,v,t] = p(x,y,z)
    k.block(u,t,w,d,v-h/2,v+h/2,yaw+a)
  }
  function slab(w,d) {
    box(0,-.08,0,w,.4,d,'#ccc9c1')
    k.floor(ox,oz,w,d,y0+.12,yaw)
  }
  function sign(str,x,y,z,w,h,a=0,ink=white,bg=blue) {
    k.sign(str,...p(x,y,z),w,h,yaw+a,ink,bg)
  }
  function panes(x,y,z,w,h,n,r,a=0,b=.61) {
    k.windows(...p(x,y,z),w,h,n,r,yaw+a,glass,.92,b)
  }
  return { p, box, solid, slab, panes, sign }
}

function laboratory(k, y) {
  const X = 547*unit, Z = 557*unit
  const {p,box,solid,slab,panes,sign} = frame(k,X,y,Z)
  const w = 39*unit, d = 40*unit, hx = w/2, hz = d/2
  // Two long bars, with short closed links preserving the open slot
  // through the centre. The southern and northern doors share one axis.
  const slot = 4*unit, gap = 24*unit, top = 38.3, base = 5.1
  const depth = hz-slot/2, row = hz-depth/2
  slab(w,d)
  const bay = (w-20)/2
  for (const t of [-1,1]) {
    const face = t>0 ? 0 : Math.PI
    solid(0,(top+base)/2,t*row,w,top-base,depth,white)
    panes(0,21.7,t*(hz+.065),w-2,33.2,12,8,face)
    panes(0,21.7,t*(slot/2-.065),gap-.5,33.2,4,8,face+Math.PI)
    for (let i=0;i<8;i++) {
      const skirt = base+4.15*i
      box(0,skirt+.19,t*(hz+.12),w+.18,.41,.69,white)
      box(0,skirt+.48,t*(hz+.21),w-.3,.115,.45,silver)
    }
    // Ground floor colonnade, interrupted glazing at doors.
    for (const q of [-1,1]) {
      const xx = q*(10+bay/2)
      solid(xx,2.6,t*(row-1.6),bay,5,depth-5.2,bronze)
      panes(xx,2.48,t*(hz-4.13),bay-1,4,5,1,face,.86)
      panes(q*(10-.07),2.48,t*(row-1.6),depth-6.1,4,6,1,-q*half,.8)
      for (let i=0;i<=2;i++) {
        const col = q*(10+11.8*i)
        solid(col,2.6,t*(hz-1.5),.78,5,.82,stone)
        box(col,.43,t*(hz-1.5),.9,.61,.94,steel)
      }
      solid(q*6.5,2.57,t*(hz-4.3),7,4.9,.17,glass)
      for (let i=0;i<=4;i++) box(q*(3+1.75*i),2.58,t*(hz-4.3),.11,4.95,.26,silver)
      box(q*6.5,1.28,t*(hz-4.3),7,.055,.23,'#d7e2e4')
      box(q*6.5,3.54,t*(hz-4.3),7,.09,.28,silver)
    }
    box(0,4.15,t*(hz-4.3),6,1.76,.18,glass)
    box(0,3.29,t*(hz-4.3),6,.18,.27,silver)
    box(0,4.62,t*hz,21,.29,3.2,white)
    sign('K   实训楼',0,4.01,t*(hz+.01),6.2,1.04,face)
    box(0,4.01,t*(hz-.22),6.3,1.12,.34,steel)
    // West and east faces have a recessed central stair light and
    // extruded fins. A continuous coping outlines the four roof edges.
    const link=(w-gap)/2
    solid(t*(hx-link/2),21.7,0,link,33.2,slot,white)
    panes(t*(hx+.07),21.7,0,d-1.7,33.2,9,8,t*half)
    for (let i=-9;i<=9;i++) {
      box(t*(hx+.32),21.7,i*3.86,.8,33.2,i%3===0?.34:.17,white)
    }
    box(t*hx,top+.59,0,.38,1.18,d+.4,white)
    box(0,top+.59,t*hz,w-.4,1.18,.38,white)
    box(0,top+.41,t*slot/2,gap,.82,.22,stone)
    box(t*gap/2,top+.41,0,.22,.82,slot,stone)
    box(0,top+.05,t*row,w-.4,.1,depth-.2,'#acb0af')
    box(0,top+.53,t*(hz-3.1),w-4,1.05,3,steel)
    for(let i=0;i<8;i++) box(0,top+.59,t*(hz-4.4+i*.37),w-4.1,1.2,.12,silver)
    for(let q=-1;q<=1;q++) {
      box(q*21,top+1.2,t*row,8,2.35,6,silver)
      box(q*21,top+2.42,t*row,8.48,.21,6.45,white)
      box(q*21,top+1.25,t*(row+3.03),6.62,1.51,.1,steel)
    }
    for(const j of [9,10]) k.beam(p(-27,top+.62,t*j),p(27,top+.62,t*j),.137,'#a75244')
    // Terrazzo lobby, exhibition plinths and route display.
    for (const x of [-9,-3,3,9]) box(x,4.98,t*row,.32,.11,depth-3,'#fff4d8')
    for(let u=0;u<8;u++) box(0,.128,t*(4+4*u),20,.014,.025,'#9b9990')
    box(t*3,.13,0,.09,.012,d-.2,bronze)
    solid(t*7,.52,16,2.3,.8,4,white)
    box(t*7,.95,16,2.44,.08,4.12,steel)
    for(let i=0;i<5;i++){
      const radius = .43+i*.09
      k.beam(p(t*7-radius,1.0,15+i*.51),p(t*7,1.58+i*.12,15+i*.51),.056,brass)
      k.beam(p(t*7+radius,1.0,15+i*.51),p(t*7,1.58+i*.12,15+i*.51),.056,brass)
    }
    solid(t*7,.48,-12,1.2,.74,5,bronze)
    box(t*7,.89,-12,1.32,.08,5.1,white)
    solid(t*8.6,1.69,7,2.22,3.16,.22,blue)
    sign(t===1?'工程训练':'创新实践',t*8.6,2.7,7.15,1.9,.46)
    for(let i=0;i<6;i++) box(t*8.6,2.16-i*.21,7.13,1.62-.11*(i%3),.055,.03,silver)
  }
  for(const z of [-4.6,4.6]) for(const x of [-31,-23,23,31]) solid(x,2.6,z,.82,5,.82,stone)
  box(0,4.36,5,13.4,1.06,.22,blue)
  sign('实验与创新实践教育中心',0,4.36,5.15,11.8,.87)
  for(const x of [-6.4,6.4]) box(x,4.8,5,.07,.63,.07,steel)
  k.stop('K栋 · 实训楼大厅',p(-1.6,1.82,27),p(1,2.6,4),
    '开放日从一楼大厅集合。沿中庭可穿过实训楼，展台与采光井按校图和公开活动资料推演。')
}

function link(k,y) {
  const start = [574*unit,571*unit], end = [588*unit,593*unit]
  const len = Math.hypot(end[0]-start[0],end[1]-start[1])
  const yaw = Math.atan2(end[0]-start[0],end[1]-start[1])
  const a = frame(k,570*unit,y,571*unit)
  a.solid(0,17.15,0,8.5*unit,24.1,11*unit,white)
  for (const t of [-1,1]) {
    a.panes(-1,17.1,t*(5.5*unit+.07),13,24,3,6,t===1?0:Math.PI)
    a.solid(-3,2.56,t*7.9,.82,5,.82,stone)
  }
  a.box(0,29.34,0,8.52*unit,.28,11*unit,silver)
  const wing=frame(k,start[0],y,start[1],yaw)
  const wz=len/2-2, length=len+4
  wing.solid(0,17.25,wz,20,24.5,length,white)
  wing.box(0,29.57,wz,20.86,.22,length,'#a8b1b5')
  for(const t of [-1,1]){
    wing.panes(t*10.08,17.26,len/2+4,len-9,24,5,6,t*half)
    wing.box(t*10.1,30.05,wz,.36,1.06,length,white)
    for(let i=0;i<6;i++) wing.box(t*10.16,5.19+i*4.05,len/2+4,.72,.44,len-8,white)
    for(let i=0;i<5;i++) wing.solid(t*8.1,2.5,len-5-i*8,.94,5,.94,stone)
    wing.box(t*6.8,4.91,wz,.24,.14,length-.15,'#fff6e3')
  }
}

// A stepped steel exhibition volume above the two-storey assembly hall.
// The faceted, shallow metal shell is built from superelliptical rings.
function shell(k, p) {
  const count=40
  const coord=t=>Math.sign(t)*Math.pow(Math.abs(t),.67)
  const rings=[
    [10.8,18.1,20.8],[11.3,20,22],[13.2,23.3,25.9],
    [13.66,23.6,26.1],[16.51,23.6,26.1],[16.85,24.05,26.45],
    [17.36,24.05,26.45],[20.15,19.5,21.8],[22.52,10.8,11.4],[23.25,4.5,5.2]
  ].map(([y,rx,rz])=>Array.from({length:count},(_,i)=>{
    const a=2*Math.PI*i/count
    return p(rx*coord(Math.cos(a)),y,rz*coord(Math.sin(a)))
  }))
  const colors=['#847c72','#c4bcb0','#dfded3','#3c5a6d','#71818b','#e2e1da','#bcc5c8','#c5ccce','#d3d9d8']
  const positions=[], shades=[]
  function tri(a,b,c,m) {
    positions.push(...a,...b,...c)
    const rgb = new T.Color(m).toArray()
    shades.push(...rgb,...rgb,...rgb)
  }
  for(let i=0;i<count;i++){
    const j=(i+1)%count
    for(let n=0;n<rings.length-1;n++){
      const lo=rings[n], hi=rings[n+1]
      tri(lo[i],hi[i],hi[j],colors[n])
      tri(lo[i],hi[j],lo[j],colors[n])
    }
    tri(rings[9][i],p(0,23.7,0),rings[9][j],silver)
    k.beam(rings[3][i],rings[4][i],.105,white,5)
    k.beam(rings[3][i],rings[4][j],.068,silver,5)
    if(i%2===0) for(let n=6;n<9;n++) k.beam(rings[n][i],rings[n+1][i],.073,'#909fa6',5)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(shades,3))
  geo.computeVertexNormals()
  k.mesh(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.29})))
}

function assemblyHall(k,y) {
  const {p,box,solid,panes,slab,sign}=frame(k,539*unit,y,607*unit,55*Math.PI/180)
  slab(29*unit,31*unit)
  shell(k,p)
  // Two rows of side galleries, a full-height clear span over the stage
  // and a walk-through entrance at the rear of the seating.
  solid(0,10.46,0,43.8,.92,47.2,white)
  solid(0,5.05,-22.3,43.8,9.98,2.18,stone)
  box(0,10,0,35,.18,42,'#62574a')
  panes(0,6.9,-23.48,41,4.8,10,1,Math.PI)
  for(const side of [-1,1]){
    solid(side*19.25,5.05,1,5.22,9.99,44.7,stone)
    panes(side*21.94,5.3,1,43,9.3,11,2,side*half,.77)
    box(side*22.2,5.42,1,1.08,.56,45.4,white)
    box(side*15.28,5.44,2,2.84,.49,34.8,white)
    box(side*13.93,6.12,2,.14,.96,34.76,glass)
    box(side*13.93,6.65,2,.21,.11,34.86,brass)
    for(let i=0;i<11;i++) {
      box(side*16.58,2.5,-18+i*3.73,.12,4.8,2.58,bronze)
      box(side*16.5,3.67,-18+i*3.73,.11,1.1,.16,'#ffe5b1')
      box(side*16.57,8.1,-18+i*3.73,.15,3.57,2.65,'#9c745a')
    }
    for(const z of [-18,-9,0,9,18]) solid(side*23.37,5.12,z,.68,10.1,.68,white)
    box(side*23.28,10.25,0,3.15,.62,46.6,white)
    solid(side*10.28,2.53,22.87,12.58,4.87,.31,glass)
    for(let i=0;i<=6;i++) box(side*(4+i*2.08),2.58,22.87,.12,4.98,.49,silver)
    box(side*10.28,1.38,22.87,12.58,.08,.42,'#d2dfe0')
    for(const x of [6.8,13.6,20.4]) solid(side*x,5.05,25.5,.71,10.08,.71,white)
    // Retractable-style banks, with a central aisle and side aisles.
    for(let i=0;i<8;i++){
      const z=11.2-i*1.6
      solid(side*6.55,.238,z,9.1,.2,.65,'#3c3537')
      for(let j=0;j<14;j++){
        const x=side*(2.325+j*.65)
        const cloth=['#9e3638','#ab4141','#913539'][(j+i*3)%3]
        box(x,.418,z,.126,.25,.23,steel)
        box(x,.584,z-.059,.553,.146,.54,cloth)
        box(x,.89,z+.207,.559,.666,.142,cloth)
        box(x,1.184,z+.184,.536,.12,.156,'#b75048')
        box(x,.881,z+.294,.491,.532,.054,'#69292a')
        box(x,.978,z+.325,.114,.035,.011,brass)
      }
      for(let j=0;j<=14;j++){
        const x=side*(2+j*.65)
        box(x,.57,z,.066,.46,.128,steel)
        box(x,.8,z-.038,.081,.072,.478,bronze)
      }
      box(side*1.958,.241,z,.027,.056,.211,'#ffdc97')
    }
  }
  box(0,5.5,24.1,44.2,.69,6.25,white)
  box(0,10.16,24.6,44.2,.75,5.88,white)
  solid(0,7.63,22.85,33.34,4.88,.45,steel)
  panes(0,7.72,23.16,33,4.7,11,1,0,.84)
  box(0,4.38,22.86,8,1.43,.34,steel)
  sign('J   活动中心',0,4.37,23.09,6.2,1.08)
  // Orthogonal ceiling grid with recessed light strips and a timber stage.
  for(let i=-4;i<=4;i++) {
    box(0,9.67,i*4.56,33.3,.56,.27,'#b19167')
    box(i*3.63,9.69,0,.18,.46,43.3,'#c9ac87')
    box(i*3.63,9.4,0,.16,.09,36,'#fff5d8')
  }
  solid(0,.58,-15.52,32.96,.97,11.31,'#a5714d')
  box(0,5.85,-20.98,28.6,7.28,.28,'#553328')
  box(0,5.87,-20.74,22.85,6.56,.23,'#152e46')
  sign('哈尔滨工业大学（深圳）',0,6.27,-20.55,17.7,1.64,0,white,'transparent')
  sign('HARBIN INSTITUTE OF TECHNOLOGY, SHENZHEN',0,4.59,-20.54,16.9,.59,0,silver,'transparent')
  for(let i=0;i<10;i++) for(const s of [-1,1])
    box(s*(11.79+i*.43),5.45,-19.94, .36,8.64,.52+.16*(i%2),'#823830')
  for(let i=-6;i<=6;i++){
    const x=i*2.24
    box(x,8.94,-9.7,.08,.98,.096,steel)
    box(x,8.55,-9.72,.464,.445,.562,'#2f3337')
    box(x,8.49,-9.44,.312,.278,.022,'#ffefbe')
    box(x,1.02,-9.834,2.18,.046,.135,brass)
  }
  for(const x of [-13,-9,9,13]) box(x,.133,16,.1,.015,11,bronze)
  k.stop('J栋 · 活动中心礼堂',p(-1.2,1.93,18.49),p(1,3.57,-14),
    '钢结构展厅下方是大跨度礼堂。首层可举办集会和演出，舞台、座席与灯光按活动场景布置。')
}

export function build(k) {
  const y=k.h(547*unit,557*unit)
  laboratory(k,y)
  link(k,y)
  assemblyHall(k,k.h(539*unit,607*unit))
}
