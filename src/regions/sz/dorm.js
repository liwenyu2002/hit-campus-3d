import * as T from 'three'

// Cross-shaped plans, after the university map and OSM ways 722675399–722675403.
// The older Liyuan residences are separate. Coordinates here are in map pixels.
const sites = [
  [6, 354, 643, -26.4, 29],
  [7, 373, 679, 0, 29],
  [8, 402, 687, 0, 28],
  [9, 430, 687, 0, 29],
  [10, 459, 687, 0, 29]
]

const pitch = 3.3, plinth = 6, stone = '#b8aa9b', ivory = '#e9e9df'
const dark = '#344959', metal = '#77888a', slate = '#5c6567'

// A reusable 8 × 8 set of original window bays. A texture keeps the opening
// reveals, bright transoms and curtain variations readable without a separate
// scene object for every pane of glass on the five high rises.
function windowBays() {
  const size = 512
  const pixels = new Uint8Array(size * size * 4)
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const x = i & 63, y = j & 63
    const index = (j >> 6) * 8 + (i >> 6)
    const seed = (index * 47 + index * index * 19 + 27) % 97
    const v = (seed % 31) - 16
    let r = 228, g = 226, b = 217
    if (x >= 8 && x < 56 && y >= 13 && y < 54) {
      // Window recess, metal frame, glazing and drawn curtains.
      r = 53; g = 66; b = 71
      if (x >= 10 && x < 54 && y >= 15 && y < 52 &&
          x !== 31 && x !== 32 && y !== 43 && y !== 44) {
        const d = v + 0.62 * y + (x < 32 ? 3 : -7)
        r = 60 + d; g = 87 + d; b = 99 + d
        if (seed % 4 === 1 && x < 11 + seed % 21) {
          const fold = Math.sin(x * 1.8) * 10
          r = 162 + fold; g = 166 + fold; b = 156 + fold
        }
        if (y >= 48 || x <= 11) { r -= 18; g -= 23; b -= 24 }
      }
    }
    const gain = y === 12 ? 1.1 : y === 11 ? .62 : y > 59 ? .79 : x === 0 ? .92 : 1
    const off = (j * size + i) * 4
    pixels[off] = r * gain
    pixels[off + 1] = g * gain
    pixels[off + 2] = b * gain
    pixels[off + 3] = 255
  }
  const tex = new T.DataTexture(pixels, size, size)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.generateMipmaps = true
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
  return new T.MeshLambertMaterial({ map: tex })
}

function skinForCross(k, material, world, number, baseY, roof, floors, width, depth, a, b) {
  // Twelve separate facade planes follow the recesses of the cross. Every
  // window row is one residential storey, aligned to the projecting slabs.
  const positions = [], uv = [], indices = []
  function facade(x1, z1, x2, z2, bays, start) {
    const base = positions.length / 3
    positions.push(...world(x1, baseY, z1), ...world(x2, baseY, z2),
      ...world(x2, roof, z2), ...world(x1, roof, z1))
    const a = start / 8, b = a + bays / 8, c = number / 8, d = c + floors / 8
    uv.push(a, c, b, c, b, d, a, d)
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3)
  }

  for (const s of [-1, 1]) {
    const n = Math.round(a * .6), m = Math.round(b * .55)
    facade(-a*s, (depth+.05)*s, a*s, (depth+.05)*s, n, 2+s)
    facade((width+.05)*s, b*s, (width+.05)*s, -b*s, m, 4+s)
    for (const t of [-1, 1]) {
      const centre = (width+a)*.5*t, x = (width-a)*.5*s
      const end = (depth+b)*.5*t, z = (depth-b)*.5*s
      facade(centre-x, (b+.05)*s, centre+x, (b+.05)*s, Math.round((width-a)/3.3), 5+t+s)
      facade((a+.05)*s, end+z, (a+.05)*s, end-z, Math.round((depth-b)/3.3), 4+t-s)
    }
  }
  const skin = new T.BufferGeometry()
  skin.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  skin.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  skin.setIndex(indices)
  skin.computeVertexNormals()
  const mesh = new T.Mesh(skin, material)
  mesh.receiveShadow = true
  mesh.name = '荔园' + number + '栋 · 窗墙'
  k.mesh(mesh)
}

// A closed glazed entrance gives a view of the lobby from the public arcade.
// The original collision outline still ends at the glass, clear of the walk.
function glazedLobby(k, box, world) {
  box(0, 2.71, -2.31, 10.2, 5.3, 4.52, '#a99583')
  box(0, 4.34, 2.25, 10.2, 2.02, 4.64, '#b8a894')
  box(0, .133, 2.3, 7.5, .026, 4.68, '#a4a59e')
  box(0, 1.74, -.01, 7.63, 3.22, .1, '#e1d7bc')
  box(0, .27, .07, 7.55, .28, .12, slate)
  // Reception desk, timber slats and reading bench behind the doors.
  box(1.95, .63, 1.85, 2.72, .98, .83, '#946a50')
  box(1.95, 1.15, 1.85, 2.83, .11, .96, '#f2eadc')
  for (let i=0; i<10; i++) box(.8+.25*i, .66, 2.28, .08, .86, .05, '#b78454')
  box(1.56, 1.33, 1.94, .08, .3, .11, dark)
  box(1.56, 1.59, 1.94, .72, .42, .08, slate)
  box(-2.39, .36, 1.41, 2.15, .41, .83, '#597a78')
  box(-2.39, .8, 1.09, 2.15, .53, .2, '#74948e')
  box(-2.23, 1.98, .08, 2.34, 1.35, .065, dark)
  for (let i=0; i<3; i++) box(-2.91+i*.68, 2.02, .13, .57, .94, .025,
    ['#bfcaac','#ebddb4','#b9ccd5'][i])
  k.sign('荔园  ·  9', ...world(1.55, 2.33, .09), 2.36, .51, 0, '#714e37')
  for (const dir of [-1,1]) {
    box(4.39*dir, 1.72, 2.26, 1.42, 3.27, 4.62, '#b3a08d')
    box(1.84*dir, 3.28, 2.22, 2.54, .08, .4, '#fff3cd')
    box(.175*dir, 1.4, 4.805, .045, 1.13, .047, '#bcc8c9')
    for (const h of [.9,1.9]) box(.175*dir, h, 4.76, .05, .06, .13, slate)
  }
  for (const x of [-3.65,-2.36,-1.13,0,1.13,2.36,3.65]) {
    box(x, 1.74, 4.65, x === 0 ? .054 : .085, 3.25, .15, dark)
  }
  for (const h of [.2,2.7,3.29]) box(0, h, 4.66, 7.36, .095, .14, dark)
  box(0, 1.15, 4.724, 7.26, .07, .008, '#d6e0d9')
  const glass = new T.Mesh(new T.PlaneGeometry(7.32, 3.12), new T.MeshPhongMaterial({
    color: 0x86bace, transparent: true, opacity: .24, depthWrite: false,
    specular: 0xffffff, shininess: 65, side: T.DoubleSide
  }))
  glass.position.set(...world(0,1.74,4.676))
  k.mesh(glass)
  // Soft contact shadow fading across the arcade, plus a recessed door mat.
  const shade = new T.PlaneGeometry(12, 8, 12, 8)
  const rgba = []
  for (let j=0; j<=8; j++) for (let i=0; i<=12; i++) {
    rgba.push(.027, .036, .038, .45 * (1-j/8)**1.5 * Math.min(1,i/2,(12-i)/2))
  }
  shade.setAttribute('color', new T.Float32BufferAttribute(rgba, 4))
  const shadow = new T.Mesh(shade, new T.MeshBasicMaterial({
    vertexColors: true, transparent: true, depthWrite: false
  }))
  shadow.rotation.x = -Math.PI/2
  shadow.position.set(...world(0,.134,8.52))
  k.mesh(shadow)
  box(0, .146, 5.51, 3.1, .034, 1.56, '#425152')
  for (let i=0; i<8; i++) box(0, .165, 4.93+i*.16, 2.95, .006, .025, '#6d7774')
}

function residence(k, material, [number, u, v, angle, storeys]) {
  const X = u * 1.84, Z = v * 1.84, Y = k.h(X, Z)
  const yaw = angle * Math.PI / 180, cs = Math.cos(yaw), sn = Math.sin(yaw)
  const world = (x, y, z) => [X + x * cs + z * sn, Y + y, Z + z * cs - x * sn]
  const box = (x, y, z, w, h, d, colour) =>
    k.box(...world(x, y, z), w, h, d, colour, yaw)
  function block(x, z, w, d, bottom, top) {
    const [a, , b] = world(x, 0, z)
    k.block(a, b, w, d, Y + bottom, Y + top, yaw)
  }
  const floors = storeys - 1
  const rise = floors * pitch, roof = plinth + rise
  const mid = plinth + rise / 2

  // Two interlocking wings leave sheltered corners at ground level.
  box(0, mid, 0, 33.4, rise, 15, ivory)
  box(0, mid, 0, 13.6, rise - .04, 28, dark)
  block(0, 0, 33.55, 15.26, 5.42, roof + .68)
  block(0, 0, 13.92, 30.08, 5.42, roof + .68)

  skinForCross(k, material, world, number, plinth, roof, floors, 16.7, 14, 6.8, 7.5)
  for (const s of [-1, 1]) {
    // Deep balcony bays: stacked solid upstands, inset glazing and split fins.
    for (let i = 0; i < floors; i++) {
      const level = plinth + i * pitch
      box(0, level + .27, 14.56*s, 13.78, .77, 1.13, ivory)
      if (i < 5) box(0, level + 1.04, 15.01*s, 13.51, .065, .085, slate)
    }
    for (const x of [-6.74, 0, 6.74]) {
      box(x, mid, 14.55*s, .26, rise, 1.28, '#d6d5ca')
    }
    box(16.84*s, mid, 0, .28, rise, 2.05, slate)
    for (const t of [-1, 1]) {
      box(16.99*s, mid, 1.06*t, .23, rise, .21, ivory)
      box(16.56*s, mid, 7.42*t, .65, rise, .49, '#d2cabc')
      box(6.9*s, mid, 7.53*t, .36, rise, .42, '#c2b6ab')
    }
  }
  // Roof coping and the raised central service enclosure.
  box(0, roof + .27, 0, 33.83, .67, 15.39, '#c8c8c0')
  box(0, roof + .29, 0, 14, .72, 30.34, '#d4d3cb')
  box(0, roof + 2.64, 0, 11.1, 4.13, 9.2, stone)
  box(0, roof + 4.84, 0, 11.83, .32, 9.84, ivory)
  block(0, 0, 11.9, 9.9, roof + .5, roof + 5)
  for (const s of [-1, 1]) {
    box(0, roof + 2.9, 4.62*s, 8.44, 2.27, .14, slate)
    for (let x = -4; x <= 4; x += 2) box(x, roof + 2.74, 4.76*s, .18, 3.83, .33, ivory)
    box(0, roof + .97, 15.03*s, 13.8, .87, .18, ivory)
    box(16.75*s, roof + .93, 0, .18, .8, 15.35, ivory)
  }

  // Recessed lobby and through routes below the two wings. Private rooms
  // above and the common circulation core are closed to the walk camera.
  box(0, -.025, 0, 33.78, .29, 15.33, '#bebbb1')
  for (const s of [-1, 1]) box(0, -.025, 11.38*s, 13.92, .29, 7.43, '#b8b4a9')
  k.floor(X, Z, 33.78, 15.33, Y + .12, yaw)
  k.floor(X, Z, 13.92, 30.19, Y + .12, yaw)
  box(0, 5.65, 0, 33.72, .68, 15.32, stone)
  box(0, 5.64, 0, 13.9, .74, 30.2, stone)
  if (number === 9) glazedLobby(k, box, world)
  else box(0, 2.71, 0, 10.2, 5.3, 9.14, '#a99583')
  block(0, 0, 10.28, 9.6, 0, 5.4)
  for (const s of [-1, 1]) {
    for (const [x, z] of [[15.4, 6.26], [5.82, 6.26], [5.82, 13.71]]) {
      for (const t of [-1, 1]) {
        box(x*s, 2.72, z*t, .79, 5.34, .82, '#c8c1b5')
        box(x*s, .46, z*t, .87, .72, .9, slate)
        block(x*s, z*t, .87, .9, 0, 5.35)
      }
    }
    k.windows(...world(5.17*s, 2, 0), 7.2, 2.73, 4, 1, yaw + s*Math.PI/2, '#536d78', .88, .92)
    box(10.43*s, 5.13, 0, .22, .21, 12.63, '#fff0cc')
    box(0, 5.17, 10.36*s, 10.35, .19, .23, '#fff0cc')
    if (number !== 9 || s < 0) {
      box(0, 1.72, 4.62*s, 7.26, 3.2, .11, dark)
      k.windows(...world(0, 1.72, 4.75*s), 7.2, 3.09, 6, 1,
        yaw+(s<0 ? Math.PI : 0), '#537585', .935, .96)
    }
    box(0, 3.75, 4.72*s, 7.83, .84, .19, '#343f45')
    box(0, 4.23, 5.07*s, 8.13, .13, 1.13, metal)
    k.sign('荔园 ' + number + ' 栋', ...world(0, 3.75, 4.86*s), 4.8, .66,
      yaw + (s === 1 ? 0 : Math.PI), '#fff4da')

    // Timber waiting bench and a small planting trough, set back from the
    // main line of travel through each sheltered bay.
    box(10.5*s, .29, 5.95*s, 4.04, .35, .6, slate)
    for (let j = -1; j <= 1; j++) {
      box(10.5*s, .51, 5.95*s + .22*j, 4.2, .095, .2, '#996a42')
    }
    block(10.5*s, 5.95*s, 4.2, .65, 0, .58)
    box(10.5*s, .46, -5.95*s, 4.2, .72, 1.12, '#a7a597')
    for (let j = -1; j <= 1; j++) {
      k.ball(...world(10.5*s + j*1.29, .98, -5.95*s), .81, .48, .55,
        j ? '#577c50' : '#739456')
    }
    block(10.5*s, -5.95*s, 4.24, 1.16, 0, 1.4)
  }

  if (number === 9) {
    k.stop('荔园九栋架空层', world(-3.1, 1.79, 13.4), world(.8, 2.16, 4.72),
      '荔园新公寓采用装配式建造，可沿首层柱廊穿行。休息座椅和门厅布局为推测。')
  }
}

export function build(k) {
  const material = windowBays()
  for (const site of sites) residence(k, material, site)
  const olderSites = [
    [1,337,594,17], [2,321,625,17], [3,285,606,17],
    [4,257,593,26], [5,227,578,26]
  ]
  for (const site of olderSites) olderResidence(k, material, site)
}

// Older Liyuan phase, along the diagonal south edge of the lychee grove.
// The first tower has a deeper north-south bar, the next four have broader
// east-west arms. Their smaller footprint leaves a passage by each refectory.
function olderResidence(k, material, [number, u, v, storeys]) {
  const x = u*1.84, z = v*1.84, y = k.h(x, z)
  const yaw = -26*Math.PI/180, c = Math.cos(yaw), s = Math.sin(yaw)
  const world = (a, h, b) => [x+c*a+s*b, y+h, z-s*a+c*b]
  const box = (a, h, b, w, rise, d, colour) =>
    k.box(...world(a,h,b), w, rise, d, colour, yaw)
  function block(a, b, w, d, start, end) {
    const [X, , Z] = world(a, 0, b)
    k.block(X, Z, w, d, y+start, y+end, yaw)
  }
  const [width,depth,a,b] = number===1 ? [12.6,15.2,7,4.55] : [12.7,12.25,5.04,6.17]
  const floors = storeys-1, base = 4.65, rise = floors*3.1, roof = base+rise
  const finish = number < 4 ? '#b68973' : '#9a6b55'
  box(0,base+rise/2,0,width*2,rise,b*2,stone)
  box(0,base+rise/2,0,a*2,rise-.04,depth*2,stone)
  skinForCross(k, material, world, number, base, roof, floors, width, depth, a, b)
  for (const [w,d] of [[width,b],[a,depth]]) {
    block(0,0,w*2+.45,d*2+.45,4.19,roof+.5)
    box(0,roof+.25,0,w*2+.5,d===b ? .56 : .66,d*2+.5,ivory)
    box(0,base-.22,0,w*2+.32,d===b ? .52 : .44,d*2+.32,finish)
    k.floor(x,z,w*2,d*2,y+.12,yaw)
  }
  box(0,-.05,0,width*2,.34,b*2,'#b9b4a6')
  box(0,2.1,0,8.1,4.25,7.44,finish)
  block(0,0,8.24,7.9,0,4.32)
  box(0,roof+2.06,0,8.1,3.54,8.22,finish)
  box(0,roof+4.0,0,9,.34,9.3,ivory)
  block(0,0,8.9,9.2,roof,roof+4.18)
  for (const dir of [-1,1]) {
    box(0,-.05,dir*(depth+b)/2,2*a,.34,depth-b,'#b9b4a6')
    box(0,roof+2.03,4.13*dir,5.5,2.48,.14,slate)
    box(0,base+rise/2,dir*(depth+.095),1.33,rise,.23,finish)
    box(dir*(width+.08),base+rise/2,0,.24,rise,1.98,slate)
    for (const t of [-1,1]) {
      box(dir*(width-.23),base+rise/2,t*b,.68,rise,.34,finish)
      box(dir*a,base+rise/2,t*(depth-.22),.39,rise,.65,ivory)
      for (const [px,pz] of [[width-1,b-.97],[a-.85,depth-1.25]]) {
        box(px*dir,2.22,pz*t,.65,4.32,.68,stone)
        block(px*dir,pz*t,.67,.7,0,4.35)
      }
    }
    k.windows(...world(0,1.58,3.8*dir),6.6,2.91,4,1,
      yaw+(dir<0 ? Math.PI : 0),'#4d6771',.96,.97)
    box(0,3.5,3.85*dir,6.85,.85,.23,dark)
    k.sign('荔园 '+number+' 栋',...world(0,3.5,4.03*dir),4,.69,
      yaw+(dir<0 ? Math.PI : 0),'#f9f0da')
  }
}
