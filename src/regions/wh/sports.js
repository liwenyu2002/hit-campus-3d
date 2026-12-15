import * as T from 'three'

const PI = Math.PI
const sides = [-1, 1]
const chalk = 0xfff9e9, steel = 0xd9dfe0, green = 0x226960, glass = 0x416677
const cx = -219, cz = 158

// Small repeat maps keep the pitch, netting and seat shells legible at walking
// speed without a full-resolution atlas or a separate node for every seat.
function pattern(kind) {
  const size = kind === 'surface' ? 128 : 32
  const pixels = new Uint8Array(size * size * 4)
  let seed = 7661
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    seed = (1664525 * seed + 1013904223) >>> 0
    const n = (j * size + i) * 4
    const u = (i + .5) / size, v = (j + .5) / size
    let gain = 223 + (seed >>> 26), alpha = 255
    if (kind === 'mesh') {
      gain = 255
      alpha = i < 2 || j < 2 ? 255 : 0
    } else if (kind === 'seat') {
      const t = Math.abs(u - .5)
      gain = t > .46 ? 88 : 213 + 26 * Math.cos(7 * u) - 70 * Math.exp(-45 * (v - .45) ** 2)
    }
    pixels[n] = pixels[n+1] = pixels[n+2] = Math.min(255, gain)
    pixels[n+3] = alpha
  }
  const map = new T.DataTexture(pixels, size, size)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.generateMipmaps = true
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.anisotropy = 4
  map.needsUpdate = true
  return map
}

function batch(k, y, kind) {
  const xyz = [], rgb = [], uv = [], index = [], tint = new T.Color()
  function quad(a, b, c, d, color, width, v0 = 0, v1 = 1) {
    const n = xyz.length / 3
    tint.set(color)
    for (const [x, h, z] of d ? [a, b, c, d] : [a, b, c]) {
      xyz.push(x, h, z)
      rgb.push(tint.r, tint.g, tint.b)
      if (!width) uv.push(x / 2.45, z / 2.45)
    }
    if (width) uv.push(0, v0, width, v0, width, v1, 0, v1)
    index.push(n, n+1, n+2)
    if (d) index.push(n, n+2, n+3)
  }
  function finish() {
    const g = new T.BufferGeometry()
    for (const [name, data, size] of [['position',xyz,3], ['color',rgb,3], ['uv',uv,2]]) {
      g.setAttribute(name,new T.Float32BufferAttribute(data,size))
    }
    g.setIndex(index)
    g.computeVertexNormals()
    const m = new T.MeshLambertMaterial({
      vertexColors: true, side: T.DoubleSide, map: kind==='roof' ? null : pattern(kind),
      alphaTest: kind === 'mesh' ? .26 : 0
    })
    const obj = new T.Mesh(g,m)
    obj.position.set(cx,y,cz)
    obj.name = {surface:'田径场与露天球场 · 场地与标线', seat:'体育场 · 分区座席', mesh:'体育场 · 球网及围网', roof:'体育场 · 悬挑顶棚'}[kind]
    obj.castShadow = kind==='roof'
    obj.receiveShadow = true
    k.mesh(obj)
  }
  return {quad, finish}
}

function local(k) {
  const y = k.h(cx,cz) + .065
  const surface = batch(k,y,'surface'), seats = batch(k,y,'seat'), nets = batch(k,y,'mesh'), canopy = batch(k,y,'roof')
  const point = ([x,h,z]) => [cx+x,y+h,cz+z]
  const box = (x,h,z,w,t,d,c,a=0) => k.box(cx+x,y+h,cz+z,w,t,d,c,a)
  const beam = (a,b,r,c) => k.beam(point(a),point(b),r,c,6)
  const block = (x,z,w,d,h,bottom=-.2) => k.block(cx+x,cz+z,w,d,y+bottom,y+h)
  const floor = (x,z,w,d,h=0) => k.floor(cx+x,cz+z,w,d,y+h)
  const sign = (t,x,h,z,w,d,a=0,c='#ffffff',bg='transparent') => k.sign(t,cx+x,y+h,cz+z,w,d,a,c,bg)
  function rect(x,z,w,d,c=chalk,h=.035) {
    const l=x-w/2, r=x+w/2, n=z-d/2, s=z+d/2
    surface.quad([l,h,n],[l,h,s],[r,h,s],[r,h,n],c)
  }
  function line(x,z,w,d,t=.1) {
    for (const s of sides) {
      rect(x+s*w/2,z,t,d+t)
      rect(x,z+s*d/2,w-t,t)
    }
  }
  // Stroke or fill a circular arc. The angle increases towards local south.
  function arc(x,z,r,a=0,b=2*PI,w=.1,c=chalk,h=.035) {
    const n = Math.ceil((b-a)*Math.max(5,Math.sqrt(r)*3.2))
    const pt = (angle,radius) => [x+radius*Math.cos(angle),h,z+radius*Math.sin(angle)]
    let v = pt(a,r-w/2), u = pt(a,r+w/2)
    for (let i=1;i<=n;i++) {
      const phi = a+(b-a)*i/n
      const next = pt(phi,r-w/2), outer = pt(phi,r+w/2)
      if (w===2*r) surface.quad(v,outer,u,null,c)
      else surface.quad(v,next,outer,u,c)
      v = next
      u = outer
    }
  }
  function net(x,z,X,Z,top,base,spacing=.13,c=0xdfded4) {
    nets.quad([x,base,z],[X,base,Z],[X,top,Z],[x,top,z],c,
      Math.round(Math.hypot(X-x,Z-z)/spacing),0,Math.round((top-base)/spacing))
  }
  function finish() {
    surface.finish()
    seats.finish()
    nets.finish()
    canopy.finish()
  }
  return {box,beam,block,floor,sign,rect,line,arc,net,point,finish,face:surface.quad,seat:seats.quad,wire:nets.quad,canopy:canopy.quad}
}

// 84.39 m straights and 36.50 m inner kerb. The first lane is measured 30 cm
// out from the kerb, the other staggered starts at 20 cm from the lane line.
function track({rect,arc,face,floor}) {
  const half=42.195, inner=36.5, lane=1.22, red=0xb65349
  rect(0,0,101,2*half,0xc4b9a2,0)
  rect(0,0,95,2*half,red,.01)
  rect(-42,0,11,122,red,.01)
  floor(0,0,101,2*half)
  for (const s of sides) {
    const a = s===1 ? 0 : PI
    arc(0,s*half,25.25,a,a+PI,50.5,0xc4b9a2,0)
    arc(0,s*half,23.75,a,a+PI,47.5,red,.01)
    // Keep the outside of the bends free to walk through.
    floor(0,s*65,74,45)
    for (let i=0;i<=8;i++) {
      const r=inner+lane*i
      rect(s*r,s<0?-2.5:0,i===0?.12:.082,s<0?115:2*half)
      arc(0,s*half,r,a,a+PI,i===0?.12:.082)
    }
    for (let i=1;i<8;i++) {
      const r=inner+lane*i
      const angle=(s<0?2*PI:PI)-((lane*i-.1)*(s<0?PI:2*PI))/(r+.2)
      const p=(u,v)=>[u*Math.cos(angle+v),.039,s*half+u*Math.sin(angle+v)]
      face(p(r,0),p(r+lane,0),p(r+lane,.0024),p(r,.0024),chalk)
    }
    // Long jump runways, take-off boards and sand pits.
    const z=s*62
    for (const m of sides) rect(-3*s,z+m*.72,42,.076)
    rect(s*13,z,.23,1.42)
    rect(s*21.35,z,9.5,3.8,0x985e46,.023)
    rect(s*21.35,z,9.1,3.4,0xe2c699,.038)
  }
  const strips = [
    [0,-.51,.49,.09],[.21,-.255,.083,.46],[.21,.255,.083,.46],
    [0,.51,.49,.09],[-.21,.255,.083,.46],[-.21,-.255,.083,.46],[0,0,.49,.09]
  ]
  for (const z of [half,half-100]) {
    rect(-inner-4*lane,z,8*lane,.12)
    for (let i=0;i<8;i++) {
      const mask=[6,91,79,102,109,125,7,127][i]
      strips.forEach(([a,b,w,d],bit)=>{
        if (mask & 1<<bit) rect(-inner-(i+.5)*lane-a,z+1.12-b,w,d)
      })
    }
  }
}

function football({rect,line,arc,beam,block,net,wire,face}) {
  for (let i=0;i<18;i++) {
    rect(0,-51+6*i,68.9,6,i%2?0x527f47:0x4c7642,.022)
  }
  line(0,0,68,105,.12)
  rect(0,0,68,.12)
  arc(0,0,9.15,0,2*PI,.13)
  arc(0,0,.115,0,2*PI,.23)
  for (const s of sides) {
    const goal=s*52.5, penalty=s*41.5
    for (const [w,d] of [[40.32,16.5],[18.32,5.5]]) {
      rect(0,goal-s*d,w,.12)
      for (const m of sides) rect(m*w/2,goal-s*d/2,.12,d)
    }
    const a=-s*PI/2,b=Math.acos(5.5/9.15)
    arc(0,penalty,9.15,a-b,a+b,.12)
    arc(0,penalty,.11,0,2*PI,.22)
    const rear=goal+1.9*s
    for (const m of sides) {
      const start=Math.atan2(-s,-m)-PI/4
      arc(m*34,goal,1,start,start+PI/2,.11)
      const fx=m*34.1,fz=s*52.6
      beam([fx,0,fz],[fx,1.56,fz],.024,chalk)
      face([fx,1.55,fz],[fx,1.16,fz],[fx+.53,1.33,fz+.23],null,0xf5ba35)
      block(fx,fz,.05,.05,1.56)
      const x=m*3.66
      beam([x,0,goal],[x,2.44,goal],.061,chalk)
      beam([x,0,rear],[x,2.44,rear],.036,steel)
      beam([x,2.44,goal],[x,2.44,rear],.032,steel)
      net(x,goal,x,rear,2.44,.05)
      block(x,(goal+rear)/2,.12,2,2.45)
    }
    beam([-3.66,2.44,goal],[3.66,2.44,goal],.061,chalk)
    wire([-3.66,2.44,goal],[3.66,2.44,goal],[3.66,2.44,rear],[-3.66,2.44,rear],chalk,56,0,15)
    block(0,(goal+rear)/2,7.36,1.9,2.5,2.38)
    net(-3.66,rear,3.66,rear,2.44,.05)
    block(0,rear,7.36,.1,2.45)
  }
}

function grandstand(m,s) {
  const {box,face,seat,beam,block,floor,sign}=m
  const stone=0xbcb9ae, cap=0xe6e1d6
  const front=50.45, rise=.165, tread=.38, rows=18, top=rows*2*rise
  const rear=front+rows*2*tread
  const pitch=14.5
  // The full-depth concrete under the seats is stepped in half rows.
  // Leave the aisles and top concourse open all the way to the end rails.
  for (let i=0;i<rows*2;i++) {
    const x=s*(front+(i+.5)*tread), h=(i+1)*rise
    box(x,h/2-.06,0,tread,h+.12,116,i%2?stone:cap)
    floor(x,0,tread,116,h)
    for (let j=-3;j<=3;j++) {
      const z=j*pitch, nose=x-s*.14
      face([nose,h+.006,z-.72],[nose,h+.006,z+.72],
        [nose+s*.065,h+.006,z+.72],[nose+s*.065,h+.006,z-.72],0xe9b446)
    }
  }
  for (let j=0;j<8;j++) {
    const z=(j-3.5)*pitch
    block(s*(front+rear)/2,z,rear-front-.12,12.76,top+.33)
    for (let i=0;i<rows;i++) {
      const h=(i+1)*rise*2, x=s*(front+(i+1)*tread*2)
      const blue=[0x4089b5,0x297ea2,0x63acbe,0x2d98aa][j%4]
      const color=i===4||i===13?0xe9e9d8:(j===3||j===4)&&s<0?0xc55343:blue
      // Three folded faces share the same UV seam at each chair edge.
      const strip = (a,b,low,high) => seat(
        [x-s*a[0],h+a[1],z-6.38],[x-s*a[0],h+a[1],z+6.38],
        [x-s*b[0],h+b[1],z+6.38],[x-s*b[0],h+b[1],z-6.38],color,30,low,high)
      strip([.415,.004],[.425,.095],0,.09)
      strip([.425,.095],[.1,.063],.09,.45)
      strip([.1,.063],[.025,.365],.45,1)
    }
  }
  const ledge=rear+1.48
  box(s*(rear+.74),top/2-.06,0,1.48,top+.12,116,cap)
  floor(s*(rear+.74),0,1.48,116,top)
  box(s*ledge,top+.39,0,.2,.86,116,cap)
  box(s*ledge,top+.86,0,.31,.095,116,0x878e90)
  block(s*ledge,0,.24,116,top+.9)
  for (const f of sides) {
    const z=f*57.9
    beam([s*front,1,z],[s*rear,top+1,z],.05,steel)
    beam([s*rear,top+1,z],[s*ledge,top+1,z],.05,steel)
    for (let i=0;i<=6;i++) {
      const x=s*(front+6*tread*i),h=rise*6*i
      beam([x,h,z],[x,h+1,z],.046,steel)
    }
    block(s*(front+ledge)/2,z,ledge-front,.14,top+1)
  }
  // The external wall is visible from both public court areas.
  for (let i=-7;i<=7;i++) {
    const z=i*7.6
    box(s*(ledge+.075),2.82,z, .17,3.8,6.85,glass)
    box(s*(ledge+.18),2.82,z,.09,3.94,.085,cap)
    box(s*(ledge+.18),3.7,z,.1,.095,6.85,cap)
    box(s*(ledge+.19),4.8,z,.3,.2,7.02,steel)
  }
  const roofHalf=s>0?26:21, bays=6
  const roof = (i,j) => {
    const u=i/bays, v=j/3
    return [s*(65.37-15.82*v),10.2+1.24*v+Math.sin(v*PI)*.74+1.1*(1-(2*u-1)**2),roofHalf*(2*u-1)]
  }
  for (let i=0;i<=bays;i++) {
    const [x,h,z]=roof(i,0)
    beam([x,0,z],[x,h,z],.155,steel)
    block(x,z,.29,.29,h)
    beam([x,h-2.25,z],roof(i,1),.115,steel)
    beam([x,h-2.25,z],roof(i,2),.095,steel)
    for (let j=0;j<3;j++) {
      const a=roof(i,j),b=roof(i,j+1)
      beam(a,b,.12,steel)
      if (i===bays) continue
      m.canopy(a,b,roof(i+1,j+1),roof(i+1,j),
        s>0?(i%2?0x169ad0:0x1092c3):(i%2?0x459fa7:0x3a979f))
      const [rx,ry,rz]=roof(i+.5,j+.5)
      block(rx,rz,15.82/3,roofHalf*2/bays,ry+.46,ry-.46)
      if (j===0) beam(a,roof(i+1,0),.15,steel)
      if (j===2) beam(b,roof(i+1,3),.15,steel)
    }
  }
  if (s<0) {
    for (const j of [1,3,5]) {
      const [,h,z]=roof(j,3)
      beam([-50.25,10.6,z],[-49.55,h,z],.085,steel)
    }
    box(-50.25,10,0,.3,1.45,28,0x23546b)
    sign('哈尔滨工业大学（威海）',-50.06,10,0,23,1.18,PI/2)
  }
}

function trackFixtures({box,beam,block,sign}) {
  for (const s of sides) {
    const z=17*s
    // Two recessed team benches leave the full lane width unobstructed.
    for (const q of sides) {
      box(49,.2,z+q*3.1,.64,.41,.13,steel)
      box(49.5,1.05,z+q*3.5,.1,2.13,.1,steel)
    }
    box(49,.47,z,.59,.13,7.05,0x3f809e)
    box(49.29,.71,z,.095,.42,7.05,0x498dab)
    box(48.95,2.15,z,1.45,.11,7.44,0x6199ab)
    block(49.1,z,.91,7.1,2.15)
    for (const m of sides) {
      const x=s*42.5,z=m*69
      beam([x,0,z],[x,19.5,z],.165,0xa2acb0)
      box(x,.34,z,.91,.85,.91,0x989d99)
      block(x,z,.86,.86,20)
      box(x,19.5,z,4.96,2.22,.34,0x5b6d74)
      for (let j=-2;j<=2;j++) {
        for (const q of sides) box(x+j,19.5+q*.515,z-.23*m,.85,.89,.16,0xe9e8d8)
      }
    }
    box(s*6.4,3.8,-92.5,.4,7.8,.4,0x51616a)
    block(s*6.4,-92.5,.47,.47,8)
  }
  box(0,6.2,-92.5,18,5.9,.61,0x39515d)
  block(0,-92.5,18,.61,9.15,3.25)
  box(0,6.2,-92.16,17.6,5.48,.1,0x13232c)
  sign('哈尔滨工业大学（威海）',0,7.35,-92.085,14.4,1.26,0,'#e5e9dd')
  sign('田 径 运 动 场',0,5.34,-92.085,8.35,1.47,0,'#ecb866')
}

function fence({beam,block,net},x,z,w,d,h) {
  function panel(x,z,X,Z) {
    const n=Math.ceil(Math.hypot(X-x,Z-z)/4.3)
    for (let i=0;i<=n;i++) {
      const px=x+(X-x)*i/n, pz=z+(Z-z)*i/n
      beam([px,0,pz],[px,h,pz],.052,green)
    }
    beam([x,h,z],[X,h,Z],.047,green)
    beam([x,.15,z],[X,.15,Z],.039,green)
    net(x,z,X,Z,h,.15,.13,green)
    block((x+X)/2,(z+Z)/2,Math.abs(X-x)+.075,Math.abs(Z-z)+.075,h)
  }
  for (const s of sides) {
    const xx=x+s*w/2,zz=z+s*d/2
    panel(x-w/2,zz,x+w/2,zz)
    // Court entrances face the paths on both sides.
    panel(xx,z-d/2,xx,z-1.6)
    panel(xx,z+1.6,xx,z+d/2)
  }
}

function basketball(m,x,z) {
  const {box,beam,block,rect,line,arc,wire}=m
  rect(x,z,15,28,0x498e7f,.01)
  line(x,z,15,28,.085)
  rect(x,z,15,.08)
  arc(x,z,1.8,0,2*PI,.085)
  for (const s of sides) {
    const goal=z+s*12.425, end=z+s*14, a=-s*PI/2
    const phi=Math.asin(6.6/6.75)
    rect(x,z+11.1*s,4.9,5.8,0xbe7862,.02)
    rect(x,z+8.2*s,4.9,.085)
    arc(x,z+8.2*s,1.8,a-PI/2,a+PI/2,.085)
    arc(x,goal,6.75,a-phi,a+phi,.085)
    arc(x,goal,1.25,a-PI/2,a+PI/2,.085)
    for (const l of sides) {
      rect(x+l*2.45,z+11.1*s,.085,5.8)
      rect(x+l*6.6,end-1.495*s,.085,2.99)
    }
    const post=end+1.05*s, board=z+12.8*s
    box(x,.88,post,.35,1.76,.36,0x226080)
    block(x,post,.4,.46,2.6)
    beam([x,.4,post],[x,2.67,post],.088,green)
    beam([x,2.67,post],[x,3.38,board],.09,green)
    beam([x,1.7,post],[x,3.18,board+.59*s],.065,green)
    box(x,3.475,board,1.83,1.06,.08,0xebecdf)
    block(x,board,1.83,.1,4.01,2.94)
    box(x,3.28,board-.05*s,.65,.49,.034,0xc95630)
    box(x,3.28,board-.073*s,.56,.395,.023,0xe7eeeb)
    box(x,3.05,board-.082*s,.18,.054,.21,0xc9552b)
    arc(x,goal,.225,0,2*PI,.037,0xe75d26,3.05)
    const ring=(i,y,r)=>[x+Math.cos(i*PI/6)*r,y,goal+Math.sin(i*PI/6)*r]
    for (let i=0;i<12;i++)
      wire(ring(i,3.04,.22),ring(i+1,3.04,.22),ring(i+1,2.68,.125),ring(i,2.68,.125),chalk,2,0,6)
  }
}

function dividedCourt(m,x,z,tennis) {
  const {box,beam,net,block,rect,line}=m
  const w=tennis?10.97:9, d=tennis?23.77:18
  rect(x,z,w,d,tennis?0x477fa6:0xcb8360,.01)
  line(x,z,w,d,.09)
  for (const s of sides) {
    if (tennis) {
      rect(x+s*4.115,z,.08,d)
      rect(x,z+s*6.4,8.23,.08)
    } else rect(x,z+s*3,w,.08)
  }
  if (tennis) rect(x,z,.08,12.8)
  const half=w*.5+.81, high=tennis?1.02:2.37, base=tennis?.045:1.37
  for (const s of sides) {
    const xx=x+s*half
    beam([xx,0,z],[xx,high+.11,z],.05,green)
    if (!tennis) box(xx,.92,z,.23,1.84,.23,0x2a7087)
    block(xx,z,.2,.2,high+.12)
  }
  net(x-half,z,x+half,z,high,base,.095,0x35433b)
  box(x,high,z,half*2,.065,.044,chalk)
  block(x,z,half*2,.051,high,base)
}

function openCourts(m) {
  const {rect,box,arc,floor,sign}=m
  function pad(x,z,w,d,c) {
    box(x,-.1,z,w,.16,d,0xaca99f)
    rect(x,z,w,d,c,0)
    floor(x,z,w,d)
  }
  pad(-97,14.5,54,67,0xb36a57)
  fence(m,-97,14.5,53.8,66.8,3.6)
  for (const x of [-114.55,-97,-79.45])
    for (const z of [-2,31]) basketball(m,x,z)

  pad(92.5,-24,44,60,0x519388)
  fence(m,92.5,-24,43.8,59.8,3.25)
  for (const x of [78.5,92.5,106.5])
    for (const z of [-39,-9]) dividedCourt(m,x,z,false)
  pad(92.5,44,44,72,0x498777)
  fence(m,92.5,44,43.8,71.8,3.75)
  for (const x of [82.1,102.9])
    for (const z of [26,62]) dividedCourt(m,x,z,true)
  // The roller-skating area occupies the north end of the ball courts.
  pad(92.5,-77,42,34,0x5c8481)
  rect(92.5,-77,40,32,0x758eaa,.01)
  for (const s of sides) {
    const a=s===1?-PI/2:PI/2
    for (const r of [10.5,14.5]) {
      rect(92.5,-77+s*r,9,.108)
      arc(92.5+4.5*s,-77,r,a,a+PI,.108)
    }
    box(92.5+s*1.94,.65,-93,.085,1.32,.085,green)
  }
  box(92.5,1.23,-93,4.5,.86,.12,green)
  m.block(92.5,-93,4.5,.15,1.66)
  sign('轮滑场',92.5,1.23,-92.92,2.8,.66)
}

export function build(k) {
  const m=local(k)
  // Shared perimeter paving, flush with the sloped walk down from the avenue.
  m.box(0,-.12,0,132,.18,190,0xbfb9a9)
  m.floor(0,0,132,190,-.03)
  track(m)
  football(m)
  for (const s of sides) grandstand(m,s)
  trackFixtures(m)
  openCourts(m)
  m.finish()
  k.stop('体育场看台',m.point([-64.88,7.56,-24.3]),m.point([4,1.25,9.5]),
    '校区体育场于2003年建成，400米塑胶跑道环绕人造草皮足球场。看台分区、顶棚和相邻球场按校图与常用尺寸估算。')
}
