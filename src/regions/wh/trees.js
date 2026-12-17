import * as T from 'three'
import { streets } from './roads.js'

// Garden centres are registered to the admissions map. The tree inventory,
// paths and sculptural details are illustrative. See docs/威海校区.md.
const tau = Math.PI * 2
const sides = [-1, 1]
const stone = '#bdb4a6', cap = '#e2d9c6', path = '#c9baa1'
const surveyData = Symbol('planting')
const circle = (x, z, r, depth = r, n = 36) => Array.from({length: n + 1}, (_, i) =>
  [x + r * Math.cos(i * tau / n), z + depth * Math.sin(i * tau / n)])
function random(seed) {
  return () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296
}

// Keep a temporary spatial index of roads, doors, lamp posts and camera
// sight lines. This wrapper forwards the actual calls to the shared kit.
export function survey(k) {
  const local = Object.create(k)
  const cells = new Map(), widths = new Map()
  const key = (i, j) => i * 8192 + j
  function reserve(x, z, width, depth, yaw = 0, margin = 0) {
    const c = Math.cos(yaw), s = Math.sin(yaw)
    const w = width * .5 + margin, d = depth * .5 + margin
    const a = Math.abs(c) * w + Math.abs(s) * d, b = Math.abs(s) * w + Math.abs(c) * d
    const box = {x, z, c, s, w, d}
    for (let i = Math.floor((x-a)/32); i <= (x+a)/32; i++) {
      for (let j = Math.floor((z-b)/32); j <= (z+b)/32; j++) {
        const id = key(i, j)
        if (!cells.has(id)) cells.set(id, [])
        cells.get(id).push(box)
      }
    }
  }
  function free(x, z) {
    const bucket = cells.get(key(Math.floor(x/32), Math.floor(z/32)))
    if (!bucket) return true
    for (const q of bucket) {
      const dx = x-q.x, dz = z-q.z
      if (Math.abs(dx*q.c - dz*q.s) < q.w && Math.abs(dx*q.s + dz*q.c) < q.d) return false
    }
    return true
  }
  function strip(x, z, ex, ez, width, margin) {
    reserve((x+ex)/2, (z+ez)/2, Math.hypot(ex-x, ez-z), width, Math.atan2(z-ez, ex-x), margin)
  }
  const record = {
    block: (x, z, w, d, low, high, a) => reserve(x, z, w, d, a, high-low > 2 ? 3.9 : 1.1),
    floor: (x, z, w, d, y, a) => reserve(x, z, w, d, a, 1.3),
    lamp: (x, z) => reserve(x, z, 5.8, 5.8),
    sign: (text, x, y, z, w, h, a) => reserve(x, z, w, 1, a, 2.1),
    tree: (x, z, h = 8) => reserve(x, z, h*.86, h*.86),
    road(points, w) {
      if (w < .6) return
      widths.set(points, Math.max(w, widths.get(points) || 0))
      for (let i = 1; i < points.length; i++) strip(...points[i-1], ...points[i], w, .94)
    },
    stop(name, [x, y, z], [ex, ey, ez]) {
      strip(x, z, ex, ez, 7.5, 1.1)
    }
  }
  for (const name of Object.keys(record)) {
    local[name] = (...args) => {
      record[name](...args)
      return k[name](...args)
    }
  }
  local[surveyData] = {widths, free}
  return local
}

function marker(k, x, z, name) {
  const y = k.h(x, z)
  k.box(x, y+.13, z, 3.13, .52, .99, '#877e72')
  k.box(x, y+.76, z, 2.92, .95, .76, '#837065')
  k.box(x, y+1.26, z, 3.02, .10, .84, cap)
  k.sign(name, x, y+.81, z+.44, 2.24, .65, 0, '#fff1be')
  k.block(x, z, 3.05, .89, y-.15, y+1.3)
}

// A shared, vertex-coloured tuft mesh. Each patch follows the slope;
// individual stems have a green blade and a tapered, sunlit panicle.
function beds(k) {
  const points = [], colors = [], rand = random(31920), v = new T.Color()
  function triangle(a, b, c, color, shade) {
    points.push(...a, ...b, ...c)
    v.set(color).multiplyScalar(shade)
    for (const t of [.6, .75, 1.16]) colors.push(v.r*t, v.g*t, v.b*t)
  }
  function patch(cx, cz, rx, rz, color, height = .84, angle = 0) {
    const c = Math.cos(angle), s = Math.sin(angle)
    const count = Math.ceil(4.25 * rx * rz)
    for (let i = 0; i < count; i++) {
      const r = Math.sqrt(rand()), a = tau * rand()
      const dx = rx*r*Math.cos(a), dz = rz*r*Math.sin(a)
      const x = cx + c*dx - s*dz, z = cz + s*dx + c*dz
      const y = k.h(x,z) - .08, top = height * (1.22 - .41*r*r + .27*rand())
      const shade = .72 + .52*rand()
      for (let j = 0; j < 5; j++) {
        const q = a + j*2.4, u = Math.cos(q), w = Math.sin(q)
        const tip = [x+u*.44, y+top*(.63+.32*rand()), z+w*.44]
        triangle([x+w*.19, y, z-u*.19], [x-w*.19, y, z+u*.19], tip,
          j%2 ? '#829444' : '#557a43', shade)
        const bloom = [x+u*.39, tip[1]-.31, z+w*.39]
        const p = [x+w*.14+u*.36, tip[1]-.1, z-u*.14+w*.36]
        const t = [x-w*.14+u*.36, tip[1]-.1, z+u*.14+w*.36]
        triangle(bloom, p, t, color, shade)
        triangle(p, t, [tip[0]+.09, tip[1]+.14, tip[2]], color, shade*1.14)
      }
    }
  }
  function finish() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    g.computeVertexNormals()
    const meadow = new T.Mesh(g, new T.MeshLambertMaterial({vertexColors:true, side:T.DoubleSide}))
    meadow.name = '望海园粉黛草与园圃花境'
    meadow.receiveShadow = true
    k.mesh(meadow)
  }
  return {patch, finish}
}

// Both pools have a shallow, polished granite coping and wavelets sampled
// directly into the water mesh. Rotated strips approximate the curved rim.
function pool(k, x, z, r) {
  const y = k.h(x,z)
  k.cyl(x, y+.095, z, r, r, .42, stone, 48)
  const profile = [[.02,.27],[.09,.32],[.09,.51],[.05,.55],[-.48,.55],[-.53,.50],[-.53,.27]]
  const rim = new T.Mesh(new T.LatheGeometry(profile.map(([u,v])=>new T.Vector2(r+u,v)),72),
    new T.MeshStandardMaterial({color:cap,roughness:.72}))
  rim.position.set(x,y,z)
  rim.name = '园池 · 斜切压顶'
  rim.receiveShadow = true
  k.mesh(rim)
  const g = new T.PlaneGeometry(2*r, 2*r, 46, 46).rotateX(-Math.PI/2)
  const p = g.attributes.position
  for (let i=0; i<p.count; i++) {
    const u = p.getX(i)/r, v = p.getZ(i)/r
    const a = u*(r-.48)*Math.sqrt(1-v*v*.5), b = v*(r-.48)*Math.sqrt(1-u*u*.5)
    p.setXYZ(i, a, .403+.008*Math.sin(a*3+b*5)+.006*Math.sin(b*10-a), b)
  }
  g.computeVertexNormals()
  const water = new T.Mesh(g, new T.MeshStandardMaterial({color:'#527d80', roughness:.25, metalness:.09}))
  water.position.set(x,y,z)
  water.name = '园池 · 水纹'
  k.mesh(water)
  for (let i=0; i<12; i++) {
    const a = i*tau/12
    k.block(x+(r-.5)*Math.sin(a), z+(r-.5)*Math.cos(a), .535*r, .97, y-.1, y+.55, a)
  }
  return y+.405
}

function swan(k, x, y, z, s) {
  const dark = '#20262b'
  k.ball(x, y+.18, z, .57,.246,.32, dark)
  for (const t of sides) k.ball(x-.1*s, y+.308, z+t*.176, .42,.138,.17, '#303338')
  const neck = new T.CatmullRomCurve3([[.31,.24],[.54,.48],[.5,.9],[.62,1.05],[.74,1.06]]
    .map(([u,v]) => new T.Vector3(x+u*s, y+v, z)))
  const shape = new T.Mesh(new T.TubeGeometry(neck, 14, .061, 7), new T.MeshLambertMaterial({color:dark}))
  shape.name='海棠园 · 黑天鹅'
  k.mesh(shape)
  k.ball(x+.74*s, y+1.06, z, .129,.096,.095, dark)
  k.beam([x+.821*s,y+1.05,z],[x+.986*s,y+.992,z],.043,'#c64435')
  k.ball(x+.975*s,y+.994,z,.025,.048,.045,cap)
}

function northGardens(k, patch, tree) {
  // Crabapples extend towards four corners from the black swan pond.
  const x = -328.5, z = -429
  const y = pool(k,x,z,9.5)
  swan(k,x-2.1,y,z+4,1)
  swan(k,x+.46,y,z+4.57,-1)
  k.road(circle(x,z,11.3), 3.9,path)
  for (const s of sides) {
    k.road([[x+11*s,z],[x+(s>0?63:57)*s,z]],2.6,path)
    k.road([[x,z+11*s],[x,z+s*(s>0?39:45)]],2.65,path)
    for (const t of sides) {
      k.road([[x+9*s,z+6*t],[x+36*s,z+24*t],[x+(s>0?63:57)*s,z+24*t]],2.18,path)
      for (let i=0; i<5; i++) {
        const a = 14+i*5.4
        for (const d of sides) tree(x+(a-2*d)*s,z+(a*2/3+3*d)*t,6.6-i*.31)
      }
      patch(x+18*s,z+4.25*t,4.6,1.14,'#de9d9a')
    }
  }
  marker(k,x-5.3,z+20,'海棠园')
  k.stop('海棠园 · 黑天鹅',[x+3.1,y+1.62,z+10.87],[x-.4,y+.69,z+4.1],
    '校区航拍记录了池中的黑天鹅和向四角伸展的海棠树。池岸形状和栽植间距为估计。')

  // The lilac garden is a bilateral parterre with two intersecting walks.
  const a = -153, b = -432
  k.road([[-265.5,b],[a+65,b]],3.8,path)
  k.road([[a,b-43],[a,b+42]],3.8,path)
  k.road(circle(a,b,42,26),2.65,path)
  k.road(circle(a,b,10),2.5,path)
  for (const s of sides) for (const t of sides) {
    patch(a+5*s,b+5*t,2.1,2.1,'#be9cca')
    patch(a+21*s,b+7.5*t,8,2,'#aa8cbb',1.18,.18*s*t)
    patch(a+7.5*s,b+17*t,2.3,4.1,'#d7c2d7',1.12)
    for (let j=0; j<6; j++) {
      const q = .12+j*.258
      tree(a+35*s*Math.cos(q), b+20*t*Math.sin(q), 5.2+.63*(j%3))
    }
    for (let j=0; j<3; j++) tree(a+s*(17+10*j), b+t*30, 8.6)
  }
  marker(k,a+5,b+30,'丁香园')
  // Link both parks to the long path between the halls and the dormitories.
  k.road([[-88,b],[-72,-417],[-49,-390]],2.6,path)
}

function fountain(k) {
  const x = 4.5, z = -189
  const y = pool(k,x,z,5.25)
  k.cyl(x,y+.31,z,1.1,1.48,.61,'#8e928e',24)
  k.cyl(x,y+.73,z,1.53,1.53,.28,cap,24)
  k.ball(x,y+1.52,z,.89,.89,.89,'#576d76')
  const arcs = new T.InstancedMesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(
    new T.Vector3(0,0,4.3),new T.Vector3(0,3.8,2.7),new T.Vector3(0,.68,1.35)),18,.043,5),
    new T.MeshStandardMaterial({color:'#b8e4ed',roughness:.19}),14)
  for (let i=0; i<14; i++) arcs.setMatrixAt(i, new T.Matrix4().makeRotationY(i*tau/14).setPosition(x,y,z))
  arcs.name='智慧泉 · 环池水柱'
  k.mesh(arcs)
  k.road(circle(x,z,6.6),2.8,path)
  k.road([[x,z+6.6],[x,-158]],2.8,path)
  k.road([[x+6.6,z],[23,z]],2.8,path)
  marker(k,x-4.3,z+8.1,'智慧泉')
}

function roseGarden(k,patch,tree) {
  const x = -310.5, z = 111
  k.road([[x-1,53],[x-1,89],[x+3,98],[x+3,104],[x-4,115],[x-4,123],[x,133],
    [-301,136],[-290,135.5],[-287.05,138.5],[-287.05,172.5],[-289.1,172.5]],2.25,path)
  k.road(circle(x,z,16,22),2.14,path)
  for (const s of sides) {
    for (let j=0; j<3; j++) {
      patch(x+s*9.4,z+8.5*(j-1),2.44,3.44,j===1?'#e7b246':'#b75359',.82)
      tree(x+s*20.8,z+14*(j-1),8.5-j)
    }
    patch(x+s*3.1,z+s*8,2.5,3.5,'#e1aca4')
  }
  marker(k,x-8,z+23,'菊玫园')
}

// An original, simplified rendering of the figure looking out to sea.
// The skirt is a continuous folded surface twisting into the wind.
function sculpture(k, x, z) {
  const y = k.h(x,z), ivory = '#e9e2d4'
  k.cyl(x,y+.13,z,2.1,2.1,.42,stone,24)
  k.cyl(x,y+.98,z,1.36,1.66,1.42,'#967461',24)
  k.cyl(x,y+1.75,z,1.56,1.56,.18,cap,24)
  k.block(x,z,3.54,3.54,y-.2,y+2)
  k.block(x,z,1.56,1.56,y+1.8,y+6.6)
  const pos = [], indices = []
  const rows = [[1.82,.31,1.18,.79],[2.25,.25,1.08,.7],[2.82,.08,.75,.6],
    [3.41,-.09,.51,.46],[4.05,-.16,.47,.49],[4.49,-.12,.32,.38],
    [5.08,-.24,.42,.53],[5.32,-.18,.36,.63],[5.52,-.14,.18,.19],[5.88,-.15,.16,.15]]
  for (const [j,[h,u,r,d]] of rows.entries()) {
    for (let i=0; i<72; i++) {
      const a = i*tau/72, f = 1+.115*Math.sin(12*a+2*h)*(1-j/10)
      pos.push(u+r*Math.cos(a)*f,h,d*Math.sin(a)*f)
      const n = j*72+i, m = j*72+(i+1)%72
      if (j) indices.push(n-72,n,m,m,m-72,n-72)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  const cloak = new T.Mesh(g,new T.MeshStandardMaterial({color:ivory,side:T.DoubleSide}))
  cloak.name = '望海园 · 衣褶'
  cloak.position.set(x,y,z)
  cloak.castShadow = true
  k.mesh(cloak)
  k.ball(x-.21,y+5.96,z,.335,.455,.293,ivory)
  k.ball(x-.066,y+6.079,z+.033,.337,.381,.305,cap)
  k.ball(x+.17,y+5.88,z+.034,.231,.239,.237,cap)
  const arms = [[[-.19,5.25,.47],[-.71,5.04,.59],[-.94,5.72,.23]],
    [[-.19,5.25,-.46],[-.02,4.52,-.56],[.3,4.03,-.57]]]
  for (const arm of arms) {
    const [a,b,c] = arm.map(([u,h,d])=>[x+u,y+h,z+d])
    k.beam(a,b,.148,ivory)
    k.beam(b,c,.115,ivory)
    k.ball(...b,.14,.14,.14,ivory)
    k.ball(...c,.128,.16,.098,ivory)
  }
}

function seaGarden(k,patch,tree) {
  const x = -6, z = -328
  k.road([[x,-390],[x,z-5]],2.9,path)
  k.road([[-103,z],[x-14,z]],2.5,path)
  k.road([[x+14,z],[26,z]],2.5,path)
  k.road(circle(x,z,4.95),3.12,path)
  k.road([[x,z+4],[x,-237],[-2,-215],[4.5,-195]],2.9,path)
  for (const s of sides) {
    k.road([[x,-385],[x+s*14,-374],[x+s*14,z],[x+s*10,-286],[x+s*9,-241],[x,-224]],2.23,path)
    k.road([[x+s*4,z],[x+s*14,z]],2.23,path)
    for (let i=0; i<4; i++) patch(x+7.7*s,-370+i*9,4.12,4.8,i%2?'#ce859c':'#d99ba8',1.03)
    for (let i=0; i<7; i++) patch(x+5.89*s,-312+i*10.8,2.36,5.04,i%2?'#c98693':'#d990a3',.96)
    for (let i=0; i<18; i++) tree(x+s*(i<9?18.9:12.9),-378+8.29*i,6.45+.53*(i%3),'pine')
  }
  marker(k,x-11.5,-382.8,'望海园')
  sculpture(k,x,z)
  k.stop('望海园 · 粉黛花径',[x,k.h(x,z)+2.15,z-22],[x,k.h(x,z)+3.6,z],
    '望海园的粉黛花海、柏树和望海女神见于校区航拍。雕像姿态与园路细节为艺术化推演。')
}

function avenues(k,tree) {
  const rand = random(1893)
  const {widths} = k[surveyData]
  for (const s of sides) {
    for (let z=178; z<=346; z+=9.7) {
      if (z>229 && z<262) continue
      tree(s*12.7,z,10.5+rand()*1.8)
      tree(s*22,z-4,7+rand()*1.5,'pine')
    }
  }
  for (const [i,points] of streets.entries()) {
    if (i===4 || (i>=18 && i!==28 && i!==29)) continue
    const width = widths.get(points) || 10.45
    const step = i<11?13:17
    let along = step*.6
    for (let j=1; j<points.length; j++) {
      const [x,z] = points[j-1], [ex,ez] = points[j]
      const len = Math.hypot(ex-x,ez-z)
      if (!len) continue
      const u = (ex-x)/len, v = (ez-z)/len
      for (; along<len; along+=step) {
        for (const side of sides) {
          if (i>=8 && i!==10 && side!==(i%2 ? -1 : 1)) continue
          const dist = side*(width/2+1.55+rand()*1.08)
          const px = x+u*along-v*dist, pz = z+v*along+u*dist
          if (px>-86 && px<92 && pz>65 && pz<=170) continue
          if (px>-285 && px<-95 && pz>60 && pz<252) continue
          const pine = i===11 || i===28 || i===29
          tree(px,pz,7.9+rand()*3.24,pine?'pine':'leaf')
        }
      }
      along-=len
    }
  }
}

// Low woody cover follows the contours rather than lying on a horizontal
// plane. A six-lobed skirt per shrub shares vertices with its shaded crown.
function scrub(k, clumps) {
  const pos = [], colors = [], indices = [], rand = random(3175)
  const palette = ['#486335','#577539','#628341','#466640','#507349'].map(c=>new T.Color(c))
  const {free} = k[surveyData]
  for (const [cx,cz] of clumps) {
    const south = cz > 0
    const radius = south ? 23 : 56
    for (let j=0; j<50; j++) {
      const bearing = tau*rand(), range = radius*Math.sqrt(rand())
      const x = cx+Math.cos(bearing)*range, z = cz+Math.sin(bearing)*range*.74
      const r = (2.6+rand()*3.7)*(south ? .52 : 1)
      if (!free(x,z) || !free(x-r,z) || !free(x+r,z) || !free(x,z-r) || !free(x,z+r)) continue
      const n = pos.length/3, a = tau*rand(), h = .46+.68*rand()
      const c = palette[Math.floor(palette.length*rand())]
      function put(u,v,t,f) {
        pos.push(u,k.h(u,v)+t,v)
        colors.push(c.r*f,c.g*f,c.b*f)
      }
      put(x,z,h*1.1,1.05+rand()*.41)
      for (let i=0; i<6; i++) {
        const angle = a+i*tau/6, d = r*(.76+rand()*.24)
        const u = d*Math.cos(angle), v = d*Math.sin(angle)*.78
        put(x+u*.61,z+v*.61,h*(.46+rand()*.51),.6+rand()*.5)
        put(x+u,z+v,-.19,.25+rand()*.23)
        const p = n+1+i*2, q = n+1+(i+1)%6*2
        indices.push(n,q,p, p,q,q+1, p,q+1,p+1)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  const shrubs = new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}))
  shrubs.name = '林下灌木 · 北坡与运动场南缘'
  shrubs.receiveShadow = true
  k.mesh(shrubs)
}

function hills(k,tree) {
  const hike = [[-427,-771],[-405,-811],[-387,-828],[-422,-849],[-500,-874],[-526,-887],
    [-525,-957],[-507,-1058],[-478,-1075],[-372,-1057],[-308,-1040],[-200,-1084],
    [-132,-1111],[-57,-1127],[10,-1096],[29,-1012],[-19,-961],[-85.5,-934.5]]
  const curve = new T.SplineCurve(hike.map(([x,z])=>new T.Vector2(x,z)))
  k.road(curve.getPoints(145).map(p=>[p.x,p.y]),2.36,'#b49a7c',.037)
  const rand = random(7813)
  const clumps = [[-537,-884],[-530,-980],[-491,-1077],[-371,-1030],[-250,-1072],
    [-407,-884],[-346,-899],[-234,-915],[-146,-989],[-511,-808],[-581,-941],[-194,-849]]
  const south = [[-377,293],[-343,354],[-301,312],[-261,354],[-223,289],[-185,333],[-133,308],[-130,367]]
  const east = [[-69,-1080],[-13,-976],[98,-965],[187,-1017],[270,-900],[347,-974],[358,-848],[325,-278],[311,-389],[250,-604]]
  scrub(k,[...clumps,...east,...south])
  for (const [cx,cz] of [...south,...east]) for (let i=0; i<6; i++) {
    const a=rand()*tau, r=(cz>0?24:48)*Math.sqrt(rand())
    tree(cx+r*Math.cos(a),cz+.75*r*Math.sin(a),6.8+rand()*4.6,rand()>.42?'pine':'leaf')
  }
  for (let j=0; j<22; j++) for (const [cx,cz] of clumps) {
    const a=rand()*tau, r=65*Math.sqrt(rand())
    tree(cx+r*Math.cos(a),cz+.77*r*Math.sin(a),6+rand()*7.8,rand()>.24?'pine':'leaf')
  }
}

export function build(k) {
  if (!k[surveyData]) k = survey(k)
  const {free} = k[surveyData], {patch,finish} = beds(k)
  function tree(x,z,h,type='leaf') {
    if (free(x,z)) k.tree(x,z,h,type)
  }
  northGardens(k,patch,tree)
  roseGarden(k,patch,tree)
  fountain(k)
  seaGarden(k,patch,tree)
  finish()
  hills(k,tree)
  avenues(k,tree)
  // Small coastal pine groups shelter the lawn. Check plan reserves before
  // planting, so neither the shore path nor the main stair is obstructed.
  const rand=random(817)
  for(const [u,v,w,d] of [[114,107,49,38],[-110,203,51,43],[129,252,95,85],
    [-342,-277,47,104],[166,-323,77,91],[-351,-574,68,56],[18,-678,64,59],
    [-121,353,51,47],[106,377,75,38],[-209,331,47,68]]){
    for(let i=0;i<58;i++){
      const a=rand()*6.28,r=Math.sqrt(rand())
      const x=u+w*r*Math.cos(a),z=v+d*r*Math.sin(a)
      if(!free(x,z)||!free(x+3,z)||!free(x-3,z)||!free(x,z+3)||!free(x,z-3))continue
      tree(x,z,4.7+rand()*6.4,rand()<.49?'pine':'leaf')
    }
  }
}
