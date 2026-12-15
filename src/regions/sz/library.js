import * as T from 'three'

// 深圳大学城图书馆与管理中心。沿校图西北端向东南放样，尺寸以米计。
// 公共钢桥穿过中段，学苑大道、春华路均从架空层越过。
const yaw = Math.atan2(110, 239)
const cs = Math.cos(yaw), sn = Math.sin(yaw)
const west = -Math.PI / 2
const silver = '#d1d9db', pearl = '#ecefea', dark = '#344859'
const orange = '#bf632c', timber = '#b8906c'
const deck = 6.24
const banks = [-1, 1]

function frame(k) {
  const x0 = 520 * 1.84, z0 = 260 * 1.84
  const Y = k.h(x0 + sn * 272, z0 + cs * 272)
  const p = (x, y, z) => [x0 + cs*x + sn*z, Y+y, z0 + cs*z - sn*x]
  function block(x,z,w,d,a,b) {
    const [u,,v] = p(x,0,z)
    k.block(u,v,w,d,Y+a,Y+b,yaw)
  }
  function floor(x,z,w,d,y) {
    const [u,,v] = p(x,0,z)
    k.floor(u,v,w,d,Y+y,yaw)
  }
  const box = (x,y,z,w,h,d,c) => k.box(...p(x,y,z),w,h,d,c,yaw)
  function solid(x,y,z,w,h,d,c) {
    box(x,y,z,w,h,d,c)
    block(x,z,w,d,y-h/2,y+h/2)
  }
  const cyl = (x,y,z,r,R,h,c) => k.cyl(...p(x,y,z),r,R,h,c,12)
  const beam = (a,b,r,c) => k.beam(p(...a),p(...b),r,c,6)
  const sign = (t,x,y,z,w,h,a,c,bg) => k.sign(t,...p(x,y,z),w,h,yaw+a,c,bg)
  return { p, box, solid, floor, block, cyl, beam, sign }
}

// Stations of the folded silver canopy. The lower edge pulls up at both
// road crossings. A raised glazed ridge follows the full longitudinal wave.
const sections = [
  [0,25.9,10.5], [28,26.35,6.24], [72,23,6.24], [100,17,6.24],
  [137,12.8,6.24], [168,12.1,6.24], [200,14,6.24], [244,20.2,6.24],
  [281,22.4,6.24], [350,19,6.24], [399,17.4,6.24], [448,20,6.24],
  [480,23,9.3]
]
function height(z, field) {
  const i = sections.findIndex(r => r[0] >= z)
  if (i <= 0) return sections[0][field]
  const a = sections[i-1], b = sections[i], left = sections[Math.max(i-2,0)], right = sections[Math.min(i+1,sections.length-1)]
  const d = b[0]-a[0], t = (z-a[0])/d
  const m = (b[field]-left[field])/(b[0]-left[0])*d, n = (right[field]-a[field])/(right[0]-a[0])*d
  return a[field] + (b[field]-a[field])*t*t*(3-2*t) + t*(1-t)*((1-t)*m-t*n)
}

function envelope(k, {p, block, box}) {
  // One colour-buffered skin including the glazing, mullions, eyebrows and
  // roof seams. No separate scene objects for the individual panes.
  const xyz = [], rgb = [], cache = new Map()
  function quad(a,b,c,d,hex) {
    if (!cache.has(hex)) cache.set(hex, new T.Color(hex))
    const color = cache.get(hex)
    for (const pt of [a,b,c,a,c,d]) {
      xyz.push(...p(...pt))
      rgb.push(color.r, color.g, color.b)
    }
  }
  const roof = z => height(z,1)
  const base = z => Math.max(deck,height(z,2))
  const glass = ['#497382','#416472','#4d7582','#416878','#416472','#527b89']
  for(let z=0;z<480;z+=4) {
    const t = z+4, a = roof(z), b = roof(t)
    const lo = base(z), hi = base(t)
    const bridge = z>=96 && z<232
    function strip(x,y,u,v,col) {
      quad([x,a+y,z],[x,b+y,t],[u,b+v,t],[u,a+v,z],col)
    }
    strip(-4.5,.4,4.5,.4, z%16===0 ? '#497589' : '#507f95')
    for (const s of banks) {
      strip(s*4.5,.4,s*5.2,0,'#c7d4d9')
      strip(s*5.2,0,s*21.6,0,z%12 ? silver : '#c8d1d5')
      strip(s*21.6,0,s*22.2,-.25,pearl)
      strip(s*22.2,-.25,s*22.2,-1.15,'#abbac0')
      strip(s*22.2,-1.15,s*21.6,-1.5,pearl)
      strip(s*21.6,-1.5,s*(bridge?5.6:20),-1.5,'#8e9da3')
      // The central glazed link leaves an open viewing terrace on either bank.
      const x = s*(bridge?5.6:20)
      quad([x,lo,z],[x,hi,t],[x,b-1.49,t],[x,a-1.49,z],glass[(z/4)%6])
      quad([x,lo,z],[x+s*.43,lo,z],[x+s*.43,a-1.49,z],[x,a-1.49,z],silver)
      quad([x+s*.43,lo,z],[x+s*.43,lo,z+.13],[x+s*.43,a-1.49,z+.13],[x+s*.43,a-1.49,z],pearl)
      for (let h=8.5;h<Math.min(a,b)-1.5;h+=2.35) {
        const edge = x+s*(h===8.5?.7:1.04)
        if (h < Math.max(lo,hi)) continue
        quad([x,h,z],[x,h,t],[edge,h-.08,t],[edge,h-.08,z],silver)
        quad([edge,h-.08,z],[edge,h-.08,t],[edge,h-.24,t],[edge,h-.24,z],'#aab9be')
      }
      const w = 21.3*s
      quad([w,lo,z],[w,hi,t],[w,hi-1,t],[w,lo-1,z],silver)
      if(!bridge) quad([w,lo,z],[w,hi,t],[x,hi,t],[x,lo,z],'#73848d')
    }
    // Metallic seam across the zinc roof and glazed ridge.
    quad([-21.6,a+.036,z],[21.6,a+.036,z],[21.6,a+.036,z+.08],[-21.6,a+.036,z+.08],'#8da0a8')
    quad([-4.5,a+.43,z],[4.5,a+.43,z],[4.5,a+.43,z+.09],[-4.5,a+.43,z+.09],pearl)
    quad([-21.3,lo-1,z],[21.3,lo-1,z],[21.3,hi-1,t],[-21.3,hi-1,t],'#89989c')
  }
  for(const z of [0,96,232,480]) {
    const a=roof(z), b=base(z)
    quad([-20,b,z],[20,b,z],[20,a-1.5,z],[-20,a-1.5,z],'#365967')
    quad([-22.2,a-1.5,z],[22.2,a-1.5,z],[22.2,a,z],[-22.2,a,z],silver)
    if(z===0||z===480) quad([-21.3,b-1,z],[21.3,b-1,z],[21.3,b,z],[-21.3,b,z],pearl)
    for(let i=-20;i<=20;i+=2.5) box(i,(a+b-1.5)/2,z,.115,a-b-1.5,.32,silver)
    for(let y=b+2.25;y<a-1.55;y+=2.25) box(0,y,z,40,.15,.65,silver)
  }
  block(0,48,42.6,96,deck-1,26.8)
  block(0,356,42.6,248,deck-1,23.5)
  block(0,164,11.2,136,deck,18.3)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.computeVertexNormals()
  const mat = new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.48,metalness:.18})
  k.mesh(new T.Mesh(geo,mat))
}

function crossing({box,block,floor,solid,beam,cyl,sign}) {
  // A pair of continuous stairs and landings link the west terrace across
  // the river. Keep the two roads, towpaths and water clear below.
  const walkX = -13
  box(0,deck-.57,164,42.56,.86,136,'#a5adaf')
  block(0,164,42.6,136,deck-1,deck-.1)
  for(const y of [.24,.7,1.14]) box(20.3,deck+y,164,.09,.08,136,silver)
  for(let z=96;z<=232;z+=4) box(20.3,deck+.56,z,.12,1.15,.12,dark)
  box(walkX,deck-.123,164,14.4,.24,136,'#c3bab0')
  floor(walkX,164,14.4,136,deck)
  for(const x of [-20.25,-5.75]) {
    const length=x<-10?118:136
    for(const y of [.24,.7,1.14]) box(x,deck+y,164,.09,.08,length,silver)
    for(let z=164-length/2;z<=164+length/2;z+=4) box(x,deck+.56,z,.12,1.15,.12,dark)
    block(x,164,.18,length,deck,deck+1.24)
  }
  for(let z=96;z<232;z+=8) {
    const y=height(z+4,1)-1.59
    for(const s of banks) {
      if(s===-1 && (z===96||z===224)) continue
      const px=19*s
      beam([px,deck,z],[px,y,z+4],.19,pearl)
      beam([px,y,z+4],[px,deck,z+8],.19,pearl)
      if(s===-1) block(px,z+4,.4,8,deck,y)
    }
    box(walkX,deck+.013,z+4,14,.026,.07,'#8e8d88')
  }
  for(const z of [24,94,193.5,234,437]) {
    for(const x of [-12,12]) {
      cyl(x,2.38,z,.84,1.07,5.75,'#adada6')
      block(x,z,2.08,2.08,-1,5.3)
      for(const s of banks) beam([x,2.05,z],[x+s*4.7,5.3,z],.41,'#bfc4bf')
    }
  }
  // The staircases stand alongside the deck, preserving the clear soffit
  // where the lower building spans Xueyuan Avenue.
  for(const side of banks) {
    const z=side===1?227.5:100.5
    const x=-25
    box(x+.5,deck-.32,z,10.8,.64,8.5,'#aab2b0')
    floor(x+.5,z,10.8,8.5,deck)
    for(const xx of [-28.8,-22.2]) {
      cyl(xx,2.93,z,.35,.43,5.97,silver)
      block(xx,z,.86,.86,-.05,6)
    }
    block(x+.5,z,10.8,8.5,deck-.64,deck-.12)
    const start=z+side*4.25
    const d=.39, count=36
    for(let i=0;i<count;i++) {
      const zz=start+side*d*(i+.5), y=deck*(1-i/count)
      box(x,y-.19,zz,8.4,.38,d,'#ccc9bc')
      floor(x,zz,8.4,d,y)
      block(x,zz,8.4,d,y-.38,y-.21)
      if (i%6===0) for(const sx of banks) box(x+sx*4.14,y+.5,zz,.07,1.05,.07,dark)
    }
    for(const sx of banks) {
      const xx=x+sx*4.14
      beam([xx,deck+1.05,start],[xx,1.05,start+side*d*count],.055,dark)
      beam([xx,deck-.3,start],[xx,-.3,start+side*d*count],.2,'#909999')
      for(let j=0;j<6;j++) block(xx,start+side*d*(j*6+3),.15,6*d,deck*(1-(j+1)/6)-.2,deck*(1-j/6)+1.08)
    }
    for(const [xx,zz,w,len] of [[-29.85,z,.13,8.5],[x,z-side*4.2,9.8,.13]]) {
      solid(xx,deck+.54,zz,w,1.08,len,'#869ba4')
      box(xx,deck+1.1,zz,w+.06,.09,len+.06,silver)
    }
  }
  sign('深圳大学城图书馆',-22.29,height(280,1)-.72,280,14,.86,west,dark)
  sign('大学城管理中心',-22.29,height(27,1)-.72,27,12.6,.79,west,dark)
}

function plinth({box,solid,sign,block,floor,cyl}) {
  const panel = '#4d6971'
  // Set-back ground storey below a continuous cantilever. The 1F hall is a
  // real hollow, 16 by 32 m, with a clear 6 m opening from the west plaza.
  for(const [x,z,w,d] of [[0,61,36,62],[0,248,36,24],[8,276,20,32],[0,363,36,142]]) {
    solid(x,2.61,z,w,5.4,d,panel)
    for(let i=0;i<d;i+=3.1) for(const s of banks) {
      box(x+s*w/2,2.6,z-d/2+i,.28,5.32,.1,'#99aaaf')
    }
    for(const s of banks) box(x+s*w/2,4.23,z-d/2+d/2,.27,.12,d,silver)
  }
  for(const z of [30,92,236,434]) {
    for(let x=-18;x<=18;x+=3) box(x,2.61,z,.12,5.31,.28,silver)
    box(0,4.2,z,36,.12,.27,silver)
  }
  for(let z=244;z<434;z+=12) {
    for(const x of [-19.65,19.65]) {
      if(x<0 && z===280) continue
      cyl(x,2.6,z,.26,.31,5.36,'#d6dad9')
      block(x,z,.62,.62,-.08,5.28)
    }
  }
  const marble = '#dad9d1'
  box(-27,.014,276,28,.148,56,'#bfbdb4')
  floor(-27,276,28,56,.088)
  box(-10,.032,276,16,.176,32,marble)
  floor(-10,276,16,32,.12)
  box(-10,5.17,276,16,.14,32,pearl)
  for(const z of [260.12,291.88]) box(-10,2.62,z,16,5.02,.23,pearl)
  box(-2.11,2.62,276,.21,5.02,32,'#eee8dc')
  for(const z of [266.5,285.5]) {
    solid(-17.88,2.66,z,.24,5.12,13,panel)
    for(let i=-6;i<=6;i+=2) box(-17.88,2.61,z+i,.38,5.04,.075,silver)
    box(-17.88,3.8,z,.41,.1,13,silver)
  }
  box(-17.89,4.45,276,.34,1.3,6,dark)
  sign('We.Space',-18.1,4.47,276,4.75,.91,west,pearl)
  box(-20.3,4,276,5.6,.24,13.4,silver)
  box(-23,3.92,276,.32,.5,13.5,orange)
  sign('深圳大学城图书馆',-23.19,3.95,276,9.3,.52,west,pearl)
  sign('UNIVERSITY TOWN LIBRARY OF SHENZHEN',-18.27,2.7,266.7,10.8,.46,west,pearl)
  sign('大学城服务中心',-18.35,3.22,413,9,.94,west,pearl,dark)
  for(let z=262;z<=290;z+=4) {
    box(-10,5.048,z,13,.08,.23,'#fff7dd')
    box(-10,.127,z,16,.012,.03,'#a8a598')
  }
  for(const x of [-14,-10,-6]) box(x,.127,276,.033,.012,32,'#a8a598')
  // Reference shelves, individual volumes in muted colours, water bar.
  const spines=['#c1ac89','#e3dcc7','#ab6243','#8e9b91','#4b6674','#99462c']
  for(const z of [265,287]) {
    solid(-2.56,1.28,z,.62,2.32,6.1,timber)
    for(let j=0;j<5;j++) {
      box(-2.64,.3+j*.405,z,.59,.056,6.1,'#705843')
      for(let i=0;i<17;i++) {
        const h=.24+.035*((i*5+j*3)%4)
        box(-2.85,.33+j*.405+h/2,z-2.8+i*.345,.28,h,.319,spines[(i*5+j)%6])
      }
    }
    sign(z<270?'地方志 · 广东':'地方志 · 深圳',-2.97,2.92,z,4.4,.56,west,dark)
  }
  solid(-5,.61,276,1.18,.98,7,timber)
  box(-5,1.13,276,1.27,.09,7.12,pearl)
  box(-5.605,.76,276,.03,.13,7,orange)
  for(const z of [274.5,277.5]) {
    box(-5.15,1.56,z,.14,.54,.88,dark)
    box(-5.15,1.31,z,.09,.3,.1,'#788186')
  }
  box(-2.27,2.52,276,.09,2.78,8,dark)
  sign('We.Space',-2.34,2.95,276,5,.9,west,'#ffb06e')
  sign('研学交流区   /   水吧',-2.34,2.14,276,4,.34,west,pearl)
  for(const z of [264,269.65,282.35,288]) {
    const x=-10.89
    box(x,.853,z,6,.1,1.45,timber)
    for(const s of banks) {
      box(x+s*2.52,.46,z,.13,.68,1.26,dark)
      for(const u of [-2,0,2]) {
        const tx=x+u,tz=z+s*1.1
        box(tx,.35,tz,.32,.44,.33,dark)
        box(tx,.59,tz,.57,.1,.56,orange)
        box(tx,.803,tz+s*.27,.57,.46,.085,orange)
      }
    }
    block(x,z,6.02,2.84,.12,1.06)
    box(x,1.16,z,.1,.52,.11,dark)
    box(x,1.44,z,3.8,.09,.26,'#fff3c9')
    box(x-1.6,.93,z+.26,.36,.065,.26,panel)
  }
  for(const z of [253,264,288,299]) {
    const x=-32
    solid(x,.39,z,1.05,.56,6,'#a5a59e')
    box(x,.715,z,1.08,.09,6.14,timber)
    for (const s of banks) {
      cyl(x,.53,z+s*2.35,.49,.39,.86,'#626767')
      cyl(x,1.22,z+s*2.35,.39,.55,.72,'#57704c')
    }
  }
  for(const z of [261,291]) {
    cyl(-16,.47,z,.45,.34,.7,'#a09581')
    block(-16,z,.9,.9,.12,1.62)
    for(const a of [-1,0,1]) cyl(-16+.23*a,1.22,z+.17*a,.04,.28,1.22-.26*Math.abs(a),'#587455')
  }
}

export function build(k) {
  const f=frame(k)
  envelope(k,f)
  crossing(f)
  plinth(f)
  k.stop('大学城图书馆 · 大沙河',f.p(-169,65,278),f.p(0,10,177),'从西岸看银灰色波形屋面跨过大沙河，连起图书馆与管理中心。建筑组合长约480米，桥面细部为推演。')
  k.stop('图书馆 · We.Space',f.p(-16,1.82,275),f.p(-7,1.54,271),'首层西侧的研学交流区设有地方志专架和水吧，桌椅、照明与入口布局按公开功能复原。')
}
