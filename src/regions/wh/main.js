import * as T from 'three'

// Main teaching building H. The origin is at the crossing of the front
// range and north wing. All heights below are measured from the forecourt.
const chalk = '#f1f0e9', white = '#faf9f2', ash = '#d1d1cb', stone = '#bebdb9'
const shadow = '#909493', glass = '#31505a', bronze = '#a48c60', paleGold = '#dfc594'
const roof = '#a9adae', tile = '#b7b2aa', metal = '#788286'
const pi = Math.PI, sides = [-1, 1]

// Four variations of the rear courtyard windows share one mipmapped sheet.
// The main elevations use the campus-wide reflective glass shader.
function glazing() {
  const size = 256, data = new Uint8ClampedArray(size * size * 4)
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const x = i % 128, y = j % 128, pane = (i >> 7) + 2 * (j >> 7)
    const edge = Math.min(x, y, 127 - x, 127 - y)
    const reflection = .26 * y + 6 * Math.cos(x * .056 + pane) + (x > 80 ? 6 : 0)
    let r = 28 + reflection, g = 51 + reflection, b = 56 + 1.18 * reflection
    if ((pane === 1 && x < 42) || (pane === 2 && x > 86) || (pane === 3 && y > 45)) {
      const curtain = 122 + (pane === 3 ? 5 * Math.cos(y * 1.6) : 14 * Math.sin(x * .8))
      r = curtain; g = curtain + 13; b = curtain + 12
    }
    const bar = Math.min(Math.abs(x - 43), Math.abs(x - 84), Math.abs(y - 88))
    if (edge < 9 || bar < 3) {
      const v = edge < 3 ? 60 : edge < 5 ? 167 : edge < 9 || bar > 1 ? 76 : 183
      r = v; g = v + 6; b = v + 8
    }
    if (y < 3) { r = 208; g = 212; b = 210 }
    data.set([r, g, b, 255], 4 * (j * size + i))
  }
  const map = new T.DataTexture(new Uint8Array(data.buffer), size, size)
  map.colorSpace = T.SRGBColorSpace
  map.generateMipmaps = true
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.anisotropy = 4
  map.needsUpdate = true
  return map
}

// Join the ornamental profiles and rear windows into two draws.
function surfaces(k, base, map) {
  const pos = [], index = [], attrs = []
  function face(corners, paint) {
    const start = pos.length / 3
    for (const [x, y, z] of corners) pos.push(x, base + y, z)
    index.push(start, start + 1, start + 2)
    if (corners.length === 4) index.push(start, start + 2, start + 3)
    if (map) {
      const u = (paint % 2) * .5 + .003, v = Math.floor(paint / 2) * .5 + .003
      attrs.push(u,v, u+.494,v, u+.494,v+.494, u,v+.494)
    } else {
      const tint = new T.Color(paint)
      for (let i = 0; i < corners.length; i++) attrs.push(tint.r, tint.g, tint.b)
    }
  }
  function finish() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute(map ? 'uv' : 'color', new T.Float32BufferAttribute(attrs, map ? 2 : 3))
    g.setIndex(index)
    g.computeVertexNormals()
    const m = new T.MeshLambertMaterial({ map: map || null, vertexColors: !map, side: T.DoubleSide })
    const mesh = new T.Mesh(g, m)
    mesh.name = map ? 'H · 窗格' : 'H · 建筑细部'
    mesh.receiveShadow = true
    k.mesh(mesh)
  }
  return { face, finish }
}

export function build(k) {
  const base = k.h(0, 0)
  const detail = surfaces(k, base), panes = surfaces(k, base, glazing())
  const { face } = detail
  const box = (x, y, z, w, h, d, c, a = 0) => k.box(x, base + y, z, w, h, d, c, a)
  const cyl = (x, y, z, r, b, h, c, n = 16) => k.cyl(x, base+y, z, r, b, h, c, n)
  const ball = (x, y, z, rx, ry, rz, c) => k.ball(x, base+y, z, rx, ry, rz, c)
  const block = (x, z, w, d, top, bottom = -1) => k.block(x, z, w, d, base+bottom, base+top)
  const floor = (x, z, w, d, y) => k.floor(x, z, w, d, base+y)
  const beam = ([x,y,z], [u,v,w], r, c) => k.beam([x,base+y,z], [u,base+v,w], r, c)
  function solid(x, z, w, d, top, tint = chalk, bottom = -1) {
    box(x, (top+bottom)/2, z, w, top-bottom, d, tint)
    block(x, z, w, d, top, bottom)
  }
  // Facing south at angle zero. Local u follows the width of the elevation.
  function bays(x, z, width, count, y, rows, pitch, angle = 0, w = 2.2, h = 2.58) {
    const sin = Math.sin(angle), cos = Math.cos(angle)
    if (z >= -5) {
      const step = pitch || h / .74
      k.windows(x + sin*.055, base + y + (rows-1)*step/2, z + cos*.055,
        width, rows*step, count, rows, angle, glass, w*count/width, h/step)
      return
    }
    for (let i = 0; i < count; i++) {
      const u = ((i + .5) / count - .5) * width
      for (let j = 0; j < rows; j++) {
        const cy = y + pitch*j
        const local = (a,b,d) => [x + cos*(u+a) + sin*d, cy+b, z - sin*(u+a) + cos*d]
        const pane = Math.abs(Math.round(x*13+z*17)+i*13+j*23+i*j*5) % 13
        panes.face([local(-w/2,-h/2,.055), local(w/2,-h/2,.055),
          local(w/2,h/2,.055), local(-w/2,h/2,.055)], pane < 7 ? 0 : pane < 10 ? 1 : pane < 12 ? 2 : 3)
        face([local(-w/2,-h/2,.18), local(w/2,-h/2,.18),
          local(w/2,-h/2,.01), local(-w/2,-h/2,.01)], white)
      }
    }
  }

  function cornice(x,z,w,d,y) {
    for (const [dy, dh, out, c] of [[-.67,.22,.21,stone],[-.42,.28,.52,white],
      [-.23,.14,.62,shadow],[0,.32,.94,white],[.23,.15,.37,roof]]) {
      box(x,y+dy,z,w+out,dh,d+out,c)
    }
  }

  // Revolve the profiles of fluted shafts, capitals and the corner finials.
  function turn(x, z, profile, segments, flute = 0) {
    const ring = ([y,r], i) => {
      const a = i * 2 * pi / segments, reach = r * (i % 2 ? 1 - flute : 1)
      return [x+Math.sin(a)*reach, y, z+Math.cos(a)*reach]
    }
    for (let j=1; j<profile.length; j++) {
      const a=profile[j-1], b=profile[j]
      for (let i=0; i<segments; i++) {
        const points=[ring(a,i), ring(a,i+1), ring(b,i+1)]
        if (b[1]) points.push(ring(b,i))
        face(points,b[2])
      }
    }
  }
  function column(x,z,y,h,r,fluted) {
    box(x,y+.12,z,r*2.7,.24,r*2.7,white)
    cyl(x,y+.34,z,r*1.1,r*1.27,.25,ash)
    cyl(x,y+.51,z,r,r*1.16,.11,white)
    turn(x,z,[[y+.55,r],[y+h-.66,r*.87,fluted ? paleGold : white]],fluted ? 40 : 16,fluted ? .056 : 0)
    cyl(x,y+h-.56,z,r*1.02,r*.91,.22,fluted ? bronze : ash)
    cyl(x,y+h-.32,z,r*1.34,r*.96,.3,fluted ? paleGold : white)
    box(x,y+h-.1,z,r*2.86,.2,r*2.86,white)
  }

  function pediment(x,z,y,w,rise) {
    const corners = (inset,d) => [[x-w/2+inset,y,z+d],[x+w/2-inset,y,z+d],[x,y+rise-inset*.35,z+d]]
    face(corners(0,0),stone)
    face(corners(1.3,.04),chalk)
    face(corners(0,-1.7),ash)
    for (const s of sides) {
      const end = x+s*w/2
      face([[x,y+rise,z],[end,y,z],[end,y,z-1.7],[x,y+rise,z-1.7]],roof)
      beam([x,y+rise,z+.02],[end,y,z+.02],.22,white)
      beam([x,y+rise-.45,z+.06],[end-s*1.3,y-.06,z+.06],.08,white)
    }
    box(x,y-.07,z-.76,w+.24,.29,2.1,white)
  }

  function arch(x, z, y, w, h) {
    const point = (i, scale, d) => [x + w*.5*scale*Math.cos(i*pi/20), y + h*scale*Math.sin(i*pi/20), z+d]
    for (let i=0; i<20; i++) {
      face([[x,y,z+.065], point(i,1,.065), point(i+1,1,.065)], i%4 < 2 ? glass : '#3e5b64')
      face([point(i,1,.08),point(i,1.08,.08),point(i+1,1.08,.08),point(i+1,1,.08)],shadow)
      face([point(i,1.08,.1),point(i,1.14,.1),point(i+1,1.14,.1),point(i+1,1.08,.1)],white)
      if (i%2 === 0 && i) {
        const [u,v] = point(i,1,.1)
        const a = i*pi/20, dx = .049*Math.sin(a), dy = .049*Math.cos(a)
        face([[x-dx,y+dy,z+.1],[x+dx,y-dy,z+.1],
          [u+dx,v-dy,z+.1],[u-dx,v+dy,z+.1]],ash)
      }
    }
    box(x,y,z+.08,w*1.11,.16,.28,white)
    box(x,y+h+.18,z+.12,.48,.56,.25,chalk)
  }

  function dentils(x,y,z,angle,width,count,w,h,depth) {
    const sin=Math.sin(angle), cos=Math.cos(angle)
    for (let i=0; i<count; i++) {
      const u=width*((i+.5)/count-.5)
      const at=(s,t,d) => [x+cos*(u+s*w/2)+sin*d, y+t*h/2, z-sin*(u+s*w/2)+cos*d]
      face([at(-1,-1,depth),at(1,-1,depth),at(1,1,depth),at(-1,1,depth)],white)
      face([at(-1,-1,0),at(1,-1,0),at(1,-1,depth),at(-1,-1,depth)],ash)
      for (const s of sides) face([at(s,-1,0),at(s,-1,depth),at(s,1,depth),at(s,1,0)],ash)
    }
  }

  // Under the front range the arches are open. Windows are set into the
  // recessed wall, leaving a continuous sheltered walk between the piers.
  function arcade(s) {
    const pitch = 46/6, r = (pitch-1.08)/2
    for (let i=0; i<=6; i++) {
      const px=s*(14+i*pitch)
      solid(px,10.64,1.08,1.24,6.1,white)
      block(px,10.64,1.32,1.42,.84)
      box(px,.4,10.64,1.32,.82,1.42,stone)
      box(px,3.05,10.64,1.36,.27,1.52,chalk)
      if (i===6) continue
      const x = px + s*pitch*.5
      const curve = (i,z,t=0) => [x+(r-t)*Math.cos(i*pi/16),3.1+(2.32-t)*Math.sin(i*pi/16),z]
      for (let j=0; j<16; j++) {
        const a=curve(j,11.26), b=curve(j+1,11.26)
        face([a,b,[b[0],6.1,11.26],[a[0],6.1,11.26]],chalk)
        face([a,b,curve(j+1,10.02),curve(j,10.02)],ash)
        face([curve(j,10.02),curve(j+1,10.02),[b[0],6.1,10.02],[a[0],6.1,10.02]],stone)
        face([curve(j,11.31),curve(j+1,11.31),curve(j+1,11.31,-.23),curve(j,11.31,-.23)],white)
      }
      box(x,5.67,11.32,.48,.72,.24,white)
    }
  }

  for (const s of sides) {
    // Side ranges, seen as six main bands on the south elevation.
    const x=37*s
    solid(x,-1,46,18,6.1,ash)
    solid(x,.5,46,21,27.15,chalk,6.1)
    box(x,.49,-1,46.14,1.1,18.19,stone)
    bays(x,8,45,12,2.95,1,0,0,2.65,3.55)
    bays(x,-10,44,13,2.68,6,4.2,pi,2.15,2.54)
    arcade(s)
    box(x,5.99,10.3,46,.31,2.46,stone)
    box(x,6.25,10.3,46,.25,2.92,white)
    box(x,22.58,11,45.95,.34,.55,white)
    for (let i=0; i<4; i++) {
      const u = s*(19+i*9.5)
      box(u,14.4,11.02,8.36,15.77,.08,ash)
      bays(u,11.06,9.33,3,8.36,4,4,0,2.25,2.68)
      for (const t of sides) box(u+t*1.555,14.39,11.09,.86,15.72,.21,chalk)
      arch(u,11,23.1,7.36,2.77)
      for (let j=0; j<4; j++) box(u,6.92+j*4,11.17,8.85,.13,.34,white)
    }
    bays(56.1*s,11,6.52,2,8.36,5,4)
    for (let i=0; i<=4; i++) {
      const a=s*(14.25+i*9.5)
      box(a,16.47,11.07,.72,19.75,.42,white)
      box(a,6.92,11.1,1.01,.54,.64,ash)
      box(a,26.24,11.12,1.02,.37,.67,white)
    }
    cornice(x,.5,46,21,27.15)

    // The end pavilions project both north and south.
    const end=s*70
    solid(end,-4,20,44,23.4)
    box(end,.54,-4,20.25,1.2,44.22,stone)
    box(end,10.17,-4,20.54,.48,44.49,white)
    bays(end,-26,18.8,5,3.25,5,4.25,pi)
    bays(s*80,-4,41,12,3.25,5,4.25,s*pi/2)
    bays(s*60,-18,14.5,4,3.25,5,4.25,-s*pi/2)
    bays(s*60,14.6,6.3,2,3.25,5,4.25,-s*pi/2)
    for (const t of sides) {
      bays(end+t*5.52,18,7.36,2,3.2,1,0)
      box(end+t*9.22,11.83,18.03,.86,21.8,.47,white)
    }
    bays(end,18,18.4,5,7.5,4,4.25,0,1.93,2.61)
    for (let i=-1.5; i<=1.5; i++) column(end+3.68*i,18.36,10.4,12.12,.51,true)
    box(end,1.98,18.16,3.13,3.85,.36,glass)
    arch(end,18.35,3.8,3.15,1.19)
    for (const t of [-1,0,1]) box(end+t*1.55,1.97,18.37,.11,3.74,.17,metal)
    for (const t of sides) box(end+t*.19,1.37,18.5,.06,.75,.11,white)
    box(end,4.06,18.39,3.33,.12,.17,ash)
    block(end,18.26,3.25,.51,4)
    cornice(end,-4,20,44,23.4)
    pediment(end,19,23.54,16.2,1.68)

    // Paired courtyard paths and rows of trees behind the building.
    k.road([[s*13,-12.1],[s*57,-12.1],[s*57,-34]],3.6,'#b1b1a9')
    k.road([[s*13,-12.1],[s*13,-50]],3.6,'#b1b1a9')
    for (let i=0; i<5; i++) {
      k.tree(s*(19+8*i),-17,6.1+i%3)
      k.tree(s*(20+8*i),-34,8+(i%3)*1.25,'pine')
    }
  }

  // The north leg closes the middle of the 山-shaped footprint.
  solid(0,-30.5,22,41,27.44)
  bays(0,-51,20,6,2.48,6,4.25,pi)
  for (const s of sides) bays(11*s,-30.5,38.5,11,2.48,6,4.25,s*pi/2)
  cornice(0,-30.5,22,41,27.44)
  for (const z of [-44,-24]) {
    box(0,28.91,z,7,2.56,6.1,ash)
    box(0,30.23,z,7.6,.33,6.65,white)
    for (const s of sides) box(3.55*s,28.96,z,.17,1.23,3.74,metal)
  }

  // Central seven-storey block, set back above the fourth storey.
  solid(0,-6,28,8,6.22,ash)
  for (const s of sides) {
    solid(12.5*s,7.5,3,19,6.22,chalk)
    bays(14*s,14,5,1,3.4,1,0,s*pi/2,2.36,3.32)
  }
  solid(0,3.5,28,27,18.4,chalk,6.22)
  solid(0,2.5,28,25,32.24,ash,18.4)
  box(0,18.37,17.4,28.23,.56,4.97,white)
  box(0,18.01,17.28,28.04,.21,4.61,stone)
  bays(0,17,25.9,7,8.38,3,4,0,2.46,2.76)
  bays(0,15,25.9,7,20.66,3,4.1,0,2.61,3.02)
  for (let i=-3; i<=3; i++) {
    box(i*3.7,6.81,17.12,2.94,.26,.44,white)
    for (const y of [10.33,14.33]) box(i*3.7,y,17.05,2.45,.81,.19,ash)
  }
  for (const s of sides) {
    bays(14*s,14.13,5.04,2,8.38,3,4,s*pi/2,1.6,2.44)
    bays(14*s,13.07,3.4,1,20.66,3,4.1,s*pi/2,2.1,2.95)
    solid(13.45*s,16.87,1.1,3.74,31.8,white,18.55)
    box(13.46*s,11.92,17.13,1.05,11.76,.66,white)
    for (const a of [12.13,5.36,3.58]) column(s*a,18.66,18.64,12.65,.72,true)
  }
  box(0,19.05,18.67,26.3,.77,.34,stone)
  box(0,19.56,18.67,26.6,.19,.53,white)
  dentils(0,19.07,18.83,0,26.125,55,.145,.79,.16)
  box(0,31.56,17.35,28.35,1.02,4.9,white)
  cornice(0,4.96,28.64,29.88,32.24)
  pediment(0,20.17,32.49,28.93,2.48)
  dentils(0,31.72,19.86,0,28.47,39,.3,.43,.31)

  // On both tower stages the corner piers continue through the mouldings
  // and terminate in small lead-coloured onion finials.
  const cz=5.1
  for (const [w,low,top,n] of [[17.1,32.4,47.3,5],[10.05,47.3,60.6,3]]) {
    const pitch=(w-2.23)/n, r=w/2, step=(top-low-2.1)/3
    solid(0,cz,w,w,top,ash,low)
    box(0,low+.56,cz,w+.48,.82,w+.48,chalk)
    for (let j=0; j<4; j++) {
      const angle=j*pi/2, sin=Math.sin(angle), cos=Math.cos(angle)
      const u=(a,d) => [(r+d)*sin+a*cos,cz+(r+d)*cos-a*sin]
      bays(r*sin,cz+r*cos,w-2.23,n,low+1.09+step*.5,3,step,angle,pitch*.68,step*.68)
      for (let i=0; i<=n; i++) {
        const [x,z]=u((i-n/2)*pitch,.09)
        box(x,(top+low)/2,z,.49,top-low-1.6,.24,chalk,angle)
      }
      dentils(r*sin,top-.9,cz+r*cos,angle,w,3*n,.41,.42,.41)
    }
    cornice(0,cz,w,w,top)
    for (const s of sides) for (const t of sides) {
      const x=s*(r-.32), z=cz+t*(r-.32)
      box(x,(top+low)/2,z,1.21,top-low,1.21,white)
      box(x,top+.51,z,1.55,1.33,1.55,chalk)
      box(x,top+1.18,z,1.72,.23,1.72,stone)
      turn(x,z,[[top+1.28,.6],[top+1.62,.52,metal],[top+2.06,.7,'#62747b'],
        [top+2.47,.56,metal],[top+3.38,.13,'#61727a'],[top+4.19,0,metal]],12)
    }
  }
  cyl(0,61.51,cz,3.8,4.75,1.54,ash,8)
  cyl(0,62.4,cz,3.97,3.97,.28,white)
  cyl(0,66.1,cz,.5,1.13,7.44,metal)
  for (let i=0; i<8; i++) {
    const at = (j,h,r) => [r*Math.cos(j*pi/4),h,cz+r*Math.sin(j*pi/4)]
    beam(at(i,62.5,3.43),at(i,69.8,.78),.157,metal)
    beam(at(i,62.5,3.43),at(i+1,66.65,1.91),.092,ash)
    beam(at(i,66.65,1.91),at(i+1,69.8,.78),.092,ash)
  }
  for (const [h,r] of [[66.64,2.1],[69.98,1.52]]) {
    cyl(0,h,cz,r,r*.79,.39,shadow)
    cyl(0,h+.25,cz,r+.17,r+.17,.13,white)
  }
  cyl(0,75.2,cz,.21,.38,10.36,metal)
  ball(0,80.3,cz,.62,.75,.62,ash)
  cyl(0,84.6,cz,.05,.17,8.4,metal)

  // Eight treads, a sheltered landing and an unobstructed central opening.
  const landing=1.28
  box(0,(landing-1)/2,11,22,landing+1,26,'#d7cdbf')
  floor(0,11,22,26,landing)
  for (let j=0; j<8; j++) {
    const z=24.225+.45*j, y=landing-.155*j
    box(0,(y-.25)/2,z,22,y+.15,.45,'#b4a08c')
    box(0,y-.025,z,22.09,.05,.45,'#dbcebb')
    floor(0,z,22.09,.46,y)
  }
  for (const s of sides) {
    // Side approaches, gently sloping to the level of the landing.
    box(s*12.01,.54,20.5,2.02,1.48,7,tile)
    floor(s*12.01,20.5,2.03,7,landing)
    block(s*12.01,23.89,2.01,.21,1.32)
    const x0=s*13, x1=s*28
    face([[x0,landing,19],[x0,landing,22],[x1,.08,22],[x1,.08,19]],stone)
    for (const z of [19,22]) {
      face([[x0,landing,z],[x0,0,z],[x1,0,z],[x1,.08,z]],shadow)
      beam([x0,landing+.83,z],[x1,.91,z],.05,metal)
      for (let j=0; j<6; j++) {
        const x=s*(13+j*3), y=landing-.24*j
        cyl(x,y+.41,z,.043,.043,.82,metal,8)
      }
      block(s*20.5,z,15,.14,landing+.89)
    }
    for (let j=0; j<20; j++) floor(s*(13.375+j*.75),20.5,.76,3,landing-.06*(j+.5))
    for (const z of [18,23]) {
      box(s*13,.54,z,.18,1.64,2,stone)
      block(s*13,z,.18,2,1.36)
    }
    for (let i=0; i<4; i++) {
      const z=24.45+i*.9, top=1.51-.3*i
      solid(12.03*s,z,2.06,.9,top,stone)
      box(12.03*s,top+.12,z,1.83,.24,.89,'#577143')
      for (let j=-1; j<=1; j++) ball(s*12.03+j*.51,top+.28,z,.36,.19,.41,j ? '#efb127' : '#f1d064')
    }

    // Four paired supports carry the canopy and the gold-lettered fascia.
    for (const a of [3.2,9.81]) for (const q of sides) {
      const x=s*(a+q*.5)
      column(x,22.53,landing,4.31,.29,false)
      block(x,22.53,.81,.81,5.61)
    }
    for (const z of [18.4,20.3,22.2]) box(5.3*s,5.56,z,4.19,.064,.21,'#fff5ce')
  }
  box(0,5.91,20.18,23.38,.68,6.99,ash)
  box(0,6.02,23.63,23.49,1.01,.51,white)
  box(0,6.58,20.45,23.8,.19,7.19,white)
  box(0,5.5,23.66,23.6,.09,.63,stone)
  block(0,20.33,23.8,7.19,6.7,5.49)
  k.sign('哈爾濱工業大學',0,base+6.03,23.938,9.64,.92,0,'#a67c37')

  // Partition the glazed lobby wall around the central double doorway.
  box(0,4.97,16.9,22,2.5,.19,glass)
  block(0,16.9,22,.24,6.24,3.72)
  for (const s of sides) {
    box(6.875*s,2.5,16.9,8.25,2.45,.19,'#27424a')
    block(6.875*s,16.9,8.25,.25,3.8)
    for (let i=1; i<=8; i++) {
      const x=s*i*1.375
      for (const z of [16.77,17.04]) box(x,i===1?4.95:3.74,z,.077,i===1?2.45:4.96,.14,metal)
    }
    for (let i=1; i<=3; i++) {
      for (const t of sides) {
        const x=s*(1.375+i*2.75+t*.16)
        cyl(x,2.39,17.22,.035,.035,.83,white,8)
        for (const h of [2,2.77]) beam([x,h,17.08],[x,h,17.22],.027,white)
      }
    }
  }
  for (const z of [16.77,17.04]) {
    box(0,4.97,z,.083,2.48,.15,metal)
    for (const y of [3.76,4.97]) box(0,y,z,22,.11,.14,ash)
  }
  // Visitors can walk to both seating alcoves and the central school motto.
  box(0,3.79,-1.88,21.98,4.87,.18,'#d9cfba')
  box(0,3.61,-1.69,12.58,3.56,.31,'#af987b')
  box(0,3.61,-1.51,12.05,3.16,.11,'#efe5d1')
  k.sign('规格严格　功夫到家',0,base+3.65,-1.4,9.88,1.16,0,'#975537')
  block(0,-1.73,12.64,.55,5.4)
  // Brass reveals around the stone inscription and recessed wall washers.
  for (const y of [2.01,5.214])box(0,y,-1.446,12.205,.037,.044,'#b2844f')
  for (const s of sides){
    box(s*6.087,3.61,-1.445,.041,3.185,.045,'#b2844f')
    for(let j=0;j<22;j++){
      const x=s*(6.46+j*.206)
      box(x,3.728,-1.7,.122,4.813,.208,j%3?'#a77d57':'#97724f')
    }
    box(s*8.68,1.47,-1.602,4.5,.374,.359,'#6c604e')
    box(s*8.68,5.945,-1.318,4.5,.269,.947,'#6b5a49')
    box(s*8.68,5.799,-1.463,4.378,.04,.132,'#fff1ce')
  }
  for(let j=-2;j<=2;j++){
    cyl(j*2.382,5.92,-.61,.114,.118,.261,'#665747',16)
    cyl(j*2.382,5.783,-.61,.094,.094,.025,'#fff2ca',16)
  }
  for (const s of sides) {
    for (const z of [3,12.1]) {
      column(5.85*s,z,landing,4.96,.41,false)
      block(5.85*s,z,1.08,1.08,6.23)
    }
    box(10.91*s,1.48,7.44,.2,.4,18.79,shadow)
    for (const z of [3.1,11.9]) {
      for(let j=0;j<6;j++)box((9.306+j*.137)*s,1.75,z,.115,.082,3.41,j%2?'#916747':'#9d7151')
      for(let j=0;j<4;j++)box(10.13*s,1.905+j*.145,z,.09,.12,3.41,'#966f53')
      for(const u of sides)box(10.18*s,1.845,z+u*1.4,.08,1.034,.088,metal)
      for (const u of sides) box(9.73*s,1.47,z+u*1.4,.74,.4,.15,metal)
      block(9.7*s,z,1,3.41,2.38)
    }
    box(10.81*s,3.7,2.35,.28,2.59,5.25,'#315560')
    k.sign(s===1?'主楼东区　H':'主楼西区　H',s*10.61,base+3.72,2.35,4.12,.91,-s*pi/2,'#f3d9aa')
    for (const z of [1.71,7.46,13.21,18.98]) {
      box(s*4.83,6.05,z,9.66,.35,.29,white)
      if (z<17) box(s*3.97,5.858,z,2.14,.056,.23,'#fff4d4')
    }
    box(s*4.79,1.292,8.26,.19,.023,18.8,'#92887b')
  }
  for (let j=0; j<12; j++) box(0,1.285,-1+j*1.5,21.88,.013,.024,'#b5a999')
  for (let i=-7; i<=7; i++) box(i*1.5,1.284,7.69,.019,.01,18.41,'#b5a999')

  // Stone apron, twin drives, marked parking bays and hedged side gardens.
  k.road([[-81,26.75],[81,26.75]],38.5,'#c6c3bd',.05)
  for (const s of sides) {
    const arc=[]
    for (let i=0; i<=9; i++) {
      const t=i*pi/18
      arc.push([s*(22+19*Math.sin(t)),46-19*Math.cos(t)])
    }
    const drive=[[s*58,46],[s*58,25.4],[s*29,25.4],[s*22,27],...arc.slice(1)]
    k.road(drive,5.7,'#858989',.056)
    k.road([[s*58,35.9],[s*81,35.9]],17.2,'#8e9292',.057)
    for (let i=0; i<=7; i++) {
      const x=s*(61.4+i*2.7)
      for (const z of [30.44,41.28]) {
        face([[x-.043,.087,z-2.37],[x+.043,.087,z-2.37],[x+.043,.087,z+2.37],[x-.043,.087,z+2.37]],'#ede9d6')
      }
    }
    for (const [x,z,w,d] of [[49.83,37.18,7.27,12.37],[37.6,17.1,14.4,6.35],[51.8,17.1,9.69,6.35]]) {
      solid(s*x,z,w,d,.38,'#a5a29b')
      box(s*x,.42,z,w-.46,.18,d-.46,'#678753')
      box(s*x,.66,z+d/2-.54,w-.5,.49,.79,'#57713e')
      for (const t of sides) box(s*x+(w/2-.59)*t,.66,z,.81,.49,d-.64,'#647f4a')
      for (const t of sides) {
        if (x===37.6 && s===-1) continue
        k.tree(s*x+(d<w?w*.236*t:0),z+(d>w?d*.236*t:0),5.7+t*.62,d<w?'leaf':'pine')
      }
    }
    k.lamp(s*20,32,5.07)
    k.lamp(s*60.12,19.65,5.07)
    k.lamp(s*37.18,43.53,5.07)
    for (const x of [6.8,14.8]) {
      box(s*x,.077,36.46,.25,.026,18.79,'#9b938b')
      box(s*(x+.44),.077,36.46,.088,.026,18.79,'#a89c8d')
    }
    // A clipped low hedge frames each side of the central forecourt.
    solid(23.41*s,39,9.74,7.91,.37,'#a69b90')
    box(23.41*s,.38,39,9.2,.17,7.39,'#769157')
    for (const t of sides) {
      box(23.41*s,.63,39+t*3.23,9.23,.53,.74,'#456c43')
      box(23.41*s+t*4.25,.63,39,.73,.53,5.88,'#537946')
    }
    for (let i=-2; i<=2; i++) k.tree(23.41*s+i*1.59,39,2.1-.12*Math.abs(i),'pine')
  }

  // The old pine described in the campus history, with low twisted boughs.
  const pineX=-37.6, pineZ=17.1
  const pine=[pineX-.61,4.2,pineZ]
  beam([pineX,0,pineZ],pine,.41,'#625043')
  beam(pine,[pineX+.46,7.6,pineZ-.14],.26,'#59493b')
  block(pineX-.32,pineZ,1.22,.93,6.8)
  for (let j=0; j<12; j++) {
    const r=4.64-j*.31, t=j*2.39
    const tip=[pine[0]+r*Math.cos(t),4.6+.34*j,pine[2]+r*.69*Math.sin(t)]
    beam([pineX-.31+j*.056,3.54+.33*j,pineZ],tip,.12,'#665244')
    ball(...tip,2.48,.85,1.68,['#375b4a','#45684e','#3f6646'][j%3])
  }
  solid(-34.5,20.07,1.19,.47,1.37,'#726960')
  k.sign('松海园',-34.5,base+1.06,20.34,1.02,.37,0,'#e5d7b6')

  // Three masts, stepped plinth and a gently folded national flag.
  for (let i=0; i<3; i++) {
    const w=10.4-.78*i, d=6-.78*i, y=.21+.155*i
    box(0,y-.097,42,w,.194,d,i===2?'#b59d89':stone)
    floor(0,42,w,d,y)
  }
  for (const x of [-3.32,0,3.32]) {
    const h=x ? 17.45 : 19.8
    cyl(x,.89,42,.27,.39,.79,metal)
    cyl(x,(h+.95)/2,42,.064,.125,h-.95,ash)
    ball(x,h,42,.159,.159,.159,bronze)
    block(x,42,.62,.62,h)
  }
  function cloth(u,v,offset=0) {
    const fold=Math.max(0,u-13)
    return [.075+u*.16,19.49-v*.16-.017*fold,42+offset+.24*Math.sin(.53*fold)]
  }
  for (let i=0; i<30; i++) {
    face([cloth(i,20),cloth(i+1,20),cloth(i+1,0),cloth(i,0)],'#dc1925')
  }
  for (const [x,y,r] of [[5,5,3],[10,2,1],[12,4,1],[12,7,1],[10,9,1]]) {
    const angle=r===3?-pi/2:Math.atan2(5-y,5-x)
    for (const s of sides) {
      const point = i => {
        const a=angle+i*pi/5, d=r*(i%2?.382:1)
        return cloth(x+d*Math.cos(a),y+d*Math.sin(a),s*.013)
      }
      for (let i=0; i<10; i++) face([cloth(x,y,s*.013),point(i),point(i+1)],'#ffda34')
    }
  }

  panes.finish()
  detail.finish()
  k.stop('主楼与松海园',[-48,base+18.6,146],[0,base+32,8],
    '2002 年落成的主楼长 160 米，塔尖高 88.8 米。东西配楼与向北伸出的中翼围成两个院落。')
  k.stop('主楼门厅',[0,base+2.92,16.55],[0,base+3.45,-1.46],
    '从南侧台阶或两旁坡道进门。门廊参照校园照片，厅内校训墙与座椅按参观动线布置。')
}
