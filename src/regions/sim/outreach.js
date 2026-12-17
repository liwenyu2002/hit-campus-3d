import coast from '../../data/coast.json'
import * as T from 'three'

// Original public science gallery. The origin is at the centre of the entrance.
// The enclosing shell, level floor and accessible threshold belong to hall.js.
const tau = 2 * Math.PI
const { sin, cos } = Math
const ice = '#e6f4f3', cyan = '#79e9e3', navy = '#193246', gold = '#d5a862'
const dark = '#0e1e2d', grey = '#405566', light = '#f6f1dc'

function painting(width, height, paint) {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  let seed = 9246
  const rnd = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296
  paint(ctx, rnd)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

// Natural Earth 1:110m land in equirectangular atlas pixels. No boundaries.
// The polar glow is artistic and has been widened for the exhibition.
function atlas(c, rnd) {
  const sea = c.createLinearGradient(0, 0, 0, 512)
  for (const [v, col] of [[0,'#42678c'],[.32,'#114674'],[.5,'#22658d'],[.8,'#103b64'],[1,'#558799']])
    sea.addColorStop(v, col)
  c.fillStyle = sea
  c.fillRect(0, 0, 1024, 512)
  const u = lon => 1024 * (lon + 180) / 360
  const v = lat => 512 * (90 - lat) / 180
  c.strokeStyle = '#9bdfdb'
  c.lineWidth = 1.6
  const land = c.createLinearGradient(0, 0, 0, 512)
  ;['#d2ebeb','#8bb7a6','#a8b8a5','#69a8a0','#98c0b9','#d3ede6'].forEach((col, i) => land.addColorStop(i / 5, col))
  c.fillStyle = land
  c.lineWidth=.54
  c.beginPath()
  for(const ring of coast){
    for(const [i,[x,y]] of ring.entries()){
      if(!i)c.moveTo(x*.5,y*.5)
      else c.lineTo(x*.5,y*.5)
    }
    c.closePath()
  }
  c.fill('evenodd')
  c.stroke()
  c.lineWidth = .8
  c.strokeStyle = '#baedff54'
  c.beginPath()
  for (let lon=-180; lon<180; lon+=15) { c.moveTo(u(lon), 0); c.lineTo(u(lon), 512) }
  for (let lat=-75; lat<90; lat+=15) { c.moveTo(0, v(lat)); c.lineTo(1024, v(lat)) }
  c.stroke()
  for (const y of [63,449]) {
    const glow = c.createLinearGradient(0,y-23,0,y+23)
    ;['#49eea500','#51ffcb99','#bfffdc','#60f4bb77','#53ccdb00'].forEach((col,i) => glow.addColorStop(i/4,col))
    c.fillStyle = glow
    for (let x=0; x<1024; x+=2) c.fillRect(x,y-20+rnd()*17,2,24+rnd()*16)
  }
  // Wispy, broken cloud bands.
  for (let j=0; j<140; j++) {
    const x = rnd()*1024, y = 55+rnd()*402, a = rnd()*tau
    for (let i=0; i<21; i++) {
      const t = i*.09
      c.fillStyle = 'rgba(255,255,255,'+(.03+rnd()*.16)+')'
      c.beginPath()
      c.ellipse(x+t*15*cos(a+t)+rnd()*3,y+t*10*sin(a+t)+rnd()*3,2+rnd()*6,1+rnd()*1.7,t+a,0,tau)
      c.fill()
    }
  }
}

// A continuous lightbox bends around the rear of the gallery. The folds of light
// and the wavering reflection share the same skyline.
function northernLights(c, rnd) {
  const sky = c.createLinearGradient(0,0,0,320)
  ;['#060e26','#0a2143','#184566','#705b84','#203851'].forEach((col,i) => sky.addColorStop(i/4,col))
  c.fillStyle = sky
  c.fillRect(0,0,1536,320)
  for (let i=0; i<1100; i++) {
    const r = .3 + rnd()**5 * 1.8
    c.fillStyle = 'rgba(225,243,255,'+(.2+.8*rnd())+')'
    c.fillRect(rnd()*1536, rnd()*218, r, r)
  }
  c.globalCompositeOperation = 'lighter'
  for (let j=0; j<2; j++) {
    const ribbon = c.createLinearGradient(0,-1,0,0)
    const colors = j ? ['#05152500','#10858844','#39dc9699','#80f4b0cc','#bb8dc633'] : ['#12134700','#39226655','#85457088','#4abac56e','#12243200']
    ;[0,.4,.8,.93,1].forEach((v,i) => ribbon.addColorStop(v,colors[i]))
    c.fillStyle = ribbon
    for (let x=0; x<1536; x++) {
      const t = x*.011 + j*1.8, f = t + sin(t)*.77
      const y = 115+j*39 + 36*cos(f) + 7*sin(f*3) + 3*cos(f*6) + rnd()*3
      const h = 98 + 44*sin(t*.71) + 18*sin(t*4) + rnd()*32
      c.globalAlpha = (.59+rnd()*.36)*(.72+.25*cos(f*3))
      c.setTransform(1,0,.19*sin(t*.64),h,x,y)
      c.fillRect(0,-1,1.35,1)
    }
  }
  c.setTransform(1,0,0,1,0,0)
  c.globalAlpha = 1
  c.globalCompositeOperation = 'source-over'
  c.fillStyle = '#061323'
  c.fillRect(0,247,1536,73)
  for (let x=0; x<1536; x++) {
    const y = 222 + 10*sin(x*.016) + 6*sin(x*.029) + rnd()*2
    c.fillRect(x,y,1,249-y)
    if (x%4 === 0) {
      c.beginPath()
      c.moveTo(x-3,y+3)
      c.lineTo(x,y-2-rnd()*14)
      c.lineTo(x+3,y+3)
      c.fill()
    }
  }
  const reflection = document.createElement('canvas')
  reflection.width = 1536
  reflection.height = 250
  reflection.getContext('2d').drawImage(c.canvas,0,0)
  c.globalAlpha = .63
  for (let i=0; i<70; i++) {
    const x = (rnd()-.5)*(5+i*.4)
    c.drawImage(reflection,0,244-i*2.7,1536,1,x,250+i,1536,1)
  }
}

function globe(k, z, y0) {
  for (const [y, r, h, color] of [
    [.045,3.36,.09,grey],[.11,3.25,.04,cyan],[.21,3.18,.16,dark],
    [.3,3.2,.03,gold],[.38,3.1,.13,navy],[.473,3.11,.056,ice],
    [.509,2.52,.016,grey],[.53,1.42,.04,dark],[.62,1.2,.14,gold]
  ]) k.cyl(0,y0+y,z,r,r,h,color,64)
  // Three concentric collision rectangles approximate the circular pedestal.
  for (let i=0; i<3; i++) k.block(0,z,6.53,3.34,y0,y0+5.9,i*Math.PI/3)
  for (let i=0; i<72; i++) {
    const a = i*tau/72
    k.box(2.82*sin(a),y0+.509,z+2.82*cos(a),i%6 ? .024 : .044,.016,i%6 ? .12 : .27,i%6 ? grey : navy,a)
  }
  const cy = y0+3.33
  const map = painting(1024,512,atlas)
  const globe = new T.Mesh(new T.SphereGeometry(2.04,64,36), new T.MeshStandardMaterial({
    map, color:map ? 0xffffff : 0x327296, roughness:.74, emissive:map ? 0x999999 : 0x000000, emissiveMap:map
  }))
  globe.position.set(0,cy,z)
  globe.rotation.order = 'ZXY'
  globe.rotation.set(.16,-(110+90)*Math.PI/180,-.409)
  k.mesh(globe)
  for (const [r,t,tilt,color] of [[2.52,.047,.39,gold],[2.65,.018,.39,ice],[2.25,.014,Math.PI*.5,cyan]]) {
    const arc = new T.Mesh(new T.TorusGeometry(r,t,6,88),new T.MeshStandardMaterial({color,roughness:.37,metalness:.18}))
    arc.position.set(0,cy,z)
    arc.rotation.set(tilt,0,-.409,'ZXY')
    k.mesh(arc)
  }
  for (const sign of [-1,1]) {
    const end = sign<0 ? y0+.66 : y0+7.13
    k.beam([0,end,z],[0,cy+sign*1.9,z],sign<0 ? .09 : .021,gold)
  }
}

function panorama(k,y0) {
  const r = 19, arc = .61, depth = -25.68
  const pt = (a,y) => [r*sin(a),y0+y,depth+r*(1-cos(a))]
  const pos = [], uv = [], faces = []
  for (let i=0; i<=40; i++) {
    const a = (i/20-1)*arc
    pos.push(...pt(a,.73),...pt(a,5.55))
    uv.push(i/40,0,i/40,1)
    const n = i*2
    if (i) faces.push(n-2,n,n-1,n-1,n,n+1)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(faces)
  g.computeVertexNormals()
  k.mesh(new T.Mesh(g,new T.MeshBasicMaterial({map:painting(1536,320,northernLights)})))
  for (let i=0; i<20; i++) {
    const a = ((i+.5)/10-1)*arc
    const [x,,z] = pt(a,0)
    const w = 2*r*Math.tan(arc/20)+.012
    k.box(x,y0+.39,z,w,.73,.36,navy,-a)
    k.box(x,y0+.66,z,w,.041,.37,cyan,-a)
    k.box(x,y0+5.58,z,w,.095,.15,gold,-a)
    k.box(x,y0+5.69,z,w,.13,.22,dark,-a)
    k.block(x,z,w,.4,y0,y0+5.8,-a)
  }
  // Close the recess behind the curved screen at both ends.
  for (const side of [-1,1]) {
    const [x,,z] = pt(side*arc,0)
    k.box(x,y0+2.87,(z-26)/2,.14,5.74,z+26,dark)
    k.block(x,(z-26)/2,.14,z+26,y0,y0+5.74)
  }
  k.box(0,y0+6.45,-25.93,31.98,1.58,.12,navy)
  k.sign('极 光 之 夜',0,y0+6.46,-25.81,4.6,.9,0,ice)
}

function sideGallery(k,side,y0) {
  const yaw = -side*Math.PI/2
  // Local panel coordinates. Positive u runs to the viewer's right.
  const point = (u,y,depth) => [side*(15.82-depth),y0+y,-12.1+side*u]
  const panel = (u,y,d,w,h,b,col) => k.box(...point(u,y,d),w,h,b,col,yaw)
  const text = (str,u,y,w,h,col=ice) => k.sign(str,...point(u,y,.32),w,h,yaw,col)
  panel(0,3.55,0,18,6.65,.18,navy)
  panel(0,2.95,.11,15.7,4.45,.12,dark)
  for (const y of [.48,5.45,6.66]) panel(0,y,.13,17.4,.046,.09,y===.48 ? gold : cyan)
  for (const i of [-1,1]) for (let j=0; j<5; j++) panel(i*(8+.17*j),3,.14,.08,4.77,.16,grey)
  k.block(side*15.76,-12.1,.48,18,y0,y0+7)
  if (side<0) {
    text('太阳风从哪里来？',0,6.03,5.1,.66)
    const sun = point(-5.3,3,.18)
    k.ball(...sun,.92,1.6,1.6,'#ffb04e')
    k.block(-15.27,-6.8,1.27,3.25,y0,y0+4.65)
    for (let i=0; i<36; i++) {
      const t = tau*i/36
      const ray = r => point(-5.3+r*sin(t),3+r*cos(t),.27)
      k.beam(ray(1.69),ray(i%3 ? 1.82 : 1.99),.028,gold)
    }
    for (let j=-2; j<=2; j++) {
      const wind = t => point(-3.2+t*5.45,3+j*(.24+.32*t)+.07*sin(8*t+j),.27)
      for (let i=0; i<10; i++) {
        k.beam(wind(i/10),wind((i+1)/10),.011,grey)
        if ((i+j)%3===0) k.ball(...wind((i+1)/10),.054,.054,.054,(i+j)%2 ? cyan : gold)
      }
    }
    text('太阳不断向外释放带电粒子',4.98,3.32,4.56,.42)
    text('这股粒子流叫作太阳风',4.98,2.68,4.15,.42,cyan)
  } else {
    text('极光为什么有不同的颜色？',0,6.03,7.3,.7)
    for (const [u,color,label] of [[-5,'#ff9394','氧  ·  红光'],[0,'#8efabc','氧  ·  绿光'],[5,'#8db7ff','氮  ·  蓝光']]) {
      text(label,u,1.6,2.5,.4,color)
      for (let i=-12; i<=12; i++) {
        const h = 1.32+.54*cos(i*.45+u)+.25*sin(i*.82)
        panel(u+i*.143,3.14+.36*sin(i*.33+u),.23,.085,h,.05,color)
      }
    }
    text('高空中的气体受到高能粒子撞击，会发出不同颜色的光。',0,.99,10,.39)
  }
  // Oak slats over recessed supports. Leave generous aisles on both sides.
  for (const z of [-18.2,-6.8]) {
    const x = side*10.55
    for (const dz of [-1.12,1.12]) k.box(x,y0+.205,z+dz,.56,.41,.13,grey)
    for (let i=-3;i<=3;i++) k.box(x+i*.099,y0+.44,z,.089,.092,2.92,i%2 ? '#c08f61' : '#cf9f6b')
    k.block(x,z,.71,2.95,y0,y0+.52)
  }
}

export function outreach(k) {
  const y0 = .15
  const z = -12.15
  // Recessed ceiling, suspended tracks and brass floor inlays.
  k.box(0,y0+7.37,-13.1,31.9,.18,25.58,navy)
  for (let i=-6; i<=6; i++) {
    const x = i*2.35
    k.box(x,y0+7.18,-13.1,.19,.23,25.54,dark)
    if (i%2===0) for (let j=0; j<4; j++) {
      const depth = -3.4-j*6.13
      k.box(x,y0+7.033,depth,.097,.079,4.83,light)
    }
    k.box(x,y0+.005,-13.08,.015,.01,25.5,'#8e9ba3')
  }
  for (let i=1;i<=10;i++) k.box(0,y0+.005,-2.36*i,31.95,.01,.015,'#8e9ba3')
  for (const radius of [4.25,4.46,6.37]) {
    const ring = new T.Mesh(new T.RingGeometry(radius-.045,radius,80),new T.MeshStandardMaterial({color:radius===4.25 ? navy : gold}))
    ring.position.set(0,y0+.017,z)
    ring.rotation.x = -Math.PI/2
    k.mesh(ring)
  }
  for (const side of [-1,1]) {
    k.box(side*2.87,y0+.016,-3.02,.08,.008,5.38,gold)
    sideGallery(k,side,y0)
  }
  panorama(k,y0)
  for(let i=0;i<24;i++){
    const a=i*tau/24
    k.box(3.27*sin(a),y0+.134,z+3.27*cos(a),.038,.012,.116,gold,a,9)
  }
  for(const side of [-1,1]){
    for(let j=0;j<5;j++){
      const x=side*5.8,depth=-4-j*4.63
      k.cyl(x,y0+6.94,depth,.219,.226,.426,dark,16)
      k.cyl(x,y0+6.721,depth,.182,.182,.023,ice,16)
      k.box(side*14.7,y0+.13,depth,.05,.09,3.9,cyan,0,11)
    }
  }
  globe(k,z,y0)
  // Suspend the sign above the leading edge of the rings. The full title
  // stays below the header and map at both wide and portrait aspect ratios.
  const signZ=-10.44
  k.box(0,y0+6.25,signZ,6.46,1.12,.16,dark)
  for(const x of [-2.91,2.91])k.cyl(x,y0+7.025,signZ,.026,.026,.54,gold)
  k.sign('从太阳风到北极光',0,y0+6.425,signZ+.103,4.59,.499,0,ice)
  k.sign('空间科学  ·  虚拟科普展',0,y0+5.955,signZ+.104,3.124,.28,0,cyan)
  k.sign('展 厅 出 口',0,y0+6.21,signZ-.105,2.22,.454,Math.PI,ice)
  k.stop('北极光科普厅',[.33,1.81,-.9],[0,3.71,z],'北极光科普厅为漫游原创。沿地球仪两侧探索太阳风与极光的关系。')
  k.stop('极夜光幕',[-4.5,1.82,-17.05],[1.5,2.98,-25.5],'这幅原创光幕展示极光的色彩。氧和氮受到高能粒子撞击，会发出不同颜色的光。')
}
