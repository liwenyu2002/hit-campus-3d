import * as T from 'three'

const V = T.Vector3, tau = 2 * Math.PI
const radial = (a, r, y) => new V(Math.cos(a) * r, y, Math.sin(a) * r)
function random(seed) {
  return () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296)
}

function paper(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d')
}

function texture(ctx) {
  const map = new T.CanvasTexture(ctx.canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}

// A spray has its stem at the bottom centre. The same UVs follow the bent
// branch in space, including when seen directly from above.
function spray(type, region) {
  const ctx = paper(512, 512), rand = random(4318)
  const pine = type === 'pine', palm = type === 'palm'
  const palette = palm ? ['#315b3c','#4f7c42','#729347','#83a04b','#b2b65d'] :
    pine ? ['#244537','#325840','#416b4c','#5e8154','#809660'] :
    region === 'sz' ? ['#234930','#386439','#4d783e','#739449','#a6b658'] :
    region === 'wh' ? ['#334f33','#4d693c','#648447','#86a14b','#b3bc62'] :
      ['#354f32','#496735','#618338','#86a346','#b9be57']
  const pen = (x, y, mx, my, ex, ey, w, color) => {
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(mx, my, ex, ey)
    ctx.lineWidth = w
    ctx.strokeStyle = color
    ctx.stroke()
  }
  ctx.lineCap = 'round'
  if (palm) {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 53; ++i) {
        const f = (i + rand() * .6) / 53, y = 459 - f * 391
        const reach = 218 * (1 - .75 * f) * Math.sin((.067 + .925 * f) * Math.PI) ** .42
        const x = 256 + side * reach * (.81 + .31 * rand())
        const tip = y - f * 39 + (rand() - .72) * 32
        const mid = 256 + (x - 256) * .63
        ctx.fillStyle = palette[1 + Math.floor(rand() * 2.7 + f * .4)]
        ctx.beginPath()
        ctx.moveTo(256, y)
        ctx.quadraticCurveTo(mid, y - 64, x, tip)
        ctx.quadraticCurveTo(mid, y - 38, 256, y + 7)
        ctx.fill()
        pen(256, y + 2, mid, y - 57, x, tip, 1.7, '#c6cd7580')
      }
    }
    pen(256, 511, 256, 362, 256, 111, 9, '#837639')
    pen(255, 511, 254, 321, 256, 16, 5, '#b8af62')
  } else {
    const tips = []
    pen(256, 511, 235, 280, 251, 80, 5, '#58472e')
    for (let i = 0; i < 18; i++) {
      const t = i / 18, side = i % 2 ? 1 : -1
      const x = 248 + side * (131 + 69 * rand()) * (1 - t ** 2)
      const y = 422 - 323 * t, end = Math.max(50, y - 48 - rand() * 69)
      pen(249, y + 45, 271 + (x - 271) * .75, y, x, end, 3.2 - t * 1.9, '#635037')
      for (let j = 0; j < 5; j++) {
        const f = .18 + .19 * j
        const px = 249 + (x - 249) * f, py = y + 45 + (end - y - 45) * f
        const ex = px + (rand() - .43) * 46 * side, ey = py - rand() * 48
        pen(px, py, ex, py, ex, ey, 1.7, '#5c5131')
        tips.push([ex, Math.max(42, ey), side])
      }
    }
    for (const [x, y, s] of tips) {
      const light = rand() * 1.42 + (1 - y / 512) * .87
      if (pine) {
        for (let j = 0; j < 9; j++) {
          const dx = (rand() - .42) * 72 * s, dy = rand() * 57
          for (let i = 0; i < 11; i++) {
            pen(x, y + 32, x + dx * .8, y + 20 - dy * .4, x + dx + rand() * 19 - 9,
              y - dy * .66 + rand() * 16, 1.3 + rand(), palette[Math.floor(light + rand() * 2.37)])
          }
        }
        continue
      }
      for (let j = 0; j < 31; j++) {
        const a = rand() * tau, d = rand() ** .65 * 37
        const px = x + d * Math.cos(a), py = y + d * Math.sin(a) * .85
        const l = 12 + rand() * 15, w = l * (.24 + rand() * .17)
        const angle = a + (rand() - .5) * 1.34
        const dx = Math.cos(angle), dy = Math.sin(angle)
        const mx = px + l * dx * .48, my = py + l * dy * .48
        const ex = px + l * dx, ey = py + l * dy
        if (Math.min(px, ex, py, ey) < 7 || Math.max(px, ex, py, ey) > 505) continue
        ctx.fillStyle = palette[Math.floor(light + rand() * 2.48)]
        ctx.beginPath()
        ctx.moveTo(px, py)
        ctx.quadraticCurveTo(mx + w * dy, my - w * dx, ex, ey)
        ctx.quadraticCurveTo(mx - w * dy, my + w * dx, px, py)
        ctx.fill()
        ctx.fillStyle = '#d7e99d45'
        ctx.beginPath()
        ctx.moveTo(px, py)
        ctx.quadraticCurveTo(mx + w * dy, my - w * dx, ex, ey)
        ctx.fill()
      }
    }
  }

  // Coloured bleed prevents dark fringes. Stop at 8x8 so coarse mip levels
  // cannot replace an entire bough with a solid rectangle on aerial views.
  ctx.globalCompositeOperation = 'destination-over'
  ctx.globalAlpha = .038
  ctx.fillStyle = palette[2]
  ctx.fillRect(0, 0, 512, 512)
  const map = texture(ctx)
  map.generateMipmaps = false
  map.mipmaps = [ctx.canvas]
  for (let n = 256; n >= 8; n /= 2) {
    const level = paper(n, n)
    level.drawImage(map.mipmaps[map.mipmaps.length - 1], 0, 0, n, n)
    map.mipmaps.push(level.canvas)
  }
  return map
}

function bark(palm) {
  const ctx = paper(256, 512), rand = random(48713)
  ctx.fillStyle = palm ? '#998369' : '#74604e'
  ctx.fillRect(0, 0, 256, 512)
  for (let i = 0; i < 1900; i++) {
    const x = rand() * 256, y = rand() * 512
    ctx.fillStyle = rand() < .5 ? '#31271935' : '#cab99442'
    ctx.fillRect(x, y, 1 + rand() * 5, 1 + rand() * (palm ? 13 : 43))
  }
  for (let i = 0; i < (palm ? 17 : 250); i++) {
    const x = rand() * 256, y = palm ? 7 + i * 30 : rand() * 512
    ctx.beginPath()
    if (palm) {
      ctx.moveTo(0, y)
      ctx.quadraticCurveTo(120, y + 31, 256, y)
    } else {
      ctx.moveTo(x, y)
      ctx.lineTo(x + 3, y + 13)
      ctx.lineTo(x - 2, y + 28 + rand() * 55)
    }
    ctx.lineWidth = palm ? 9 : 1 + rand() * 2.8
    ctx.strokeStyle = '#3e2d2096'
    ctx.stroke()
    ctx.lineWidth = palm ? 3 : .8
    ctx.strokeStyle = '#cbb99d78'
    ctx.stroke()
  }
  const map = texture(ctx)
  map.wrapT = T.RepeatWrapping
  return map
}

function surface() {
  const pos = [], normals = [], colors = [], uv = [], faces = []
  return {
    add(p, n, c, u, v) {
      pos.push(p.x, p.y, p.z)
      normals.push(n.x, n.y, n.z)
      colors.push(c.r, c.g, c.b)
      uv.push(u, v)
      return pos.length / 3 - 1
    },
    quad(a, b, c, d) { faces.push(a, b, c, b, d, c) },
    geometry() {
      const g = new T.BufferGeometry()
      for (const [name, data, size] of [['position', pos, 3], ['normal', normals, 3], ['uv', uv, 2], ['color', colors, 3]])
        g.setAttribute(name, new T.Float32BufferAttribute(data, size))
      g.setIndex(faces)
      g.computeBoundingSphere()
      return g
    }
  }
}

// Tapered stems, tree forks and spun lamp housings share the same ring loft.
function loft(g, path, sides) {
  let distance = 0
  for (let j = 0; j < path.length; ++j) {
    const [p, r, c] = path[j]
    const [before, r0] = path[Math.max(0, j - 1)]
    const [after, r1] = path[Math.min(path.length - 1, j + 1)]
    const axis = after.clone().sub(before).normalize()
    const slope = (r0 - r1) / before.distanceTo(after)
    const tangent = new V(0, 0, 1).cross(axis).normalize()
    const bitangent = axis.clone().cross(tangent)
    if (j) distance += path[j - 1][0].distanceTo(p)
    for (let i = 0; i <= sides; ++i) {
      const a = tau * i / sides
      const n = tangent.clone().multiplyScalar(Math.cos(a)).addScaledVector(bitangent, Math.sin(a))
      const point = p.clone().addScaledVector(n, r)
      const id = g.add(point, n.addScaledVector(axis, slope).normalize(), c, i / sides, distance * 3)
      if (i && j) g.quad(id - sides - 2, id - sides - 1, id - 1, id)
    }
  }
}

function specimen(type, region) {
  const wood = surface(), leaves = surface(), rand = random(564)
  const palm = type === 'palm', pine = type === 'pine'
  const grey = value => new T.Color().setScalar(value)
  const lower = pine ? .17 : region === 'sz' ? .26 : .3
  const neck = new V(.024, .79, -.014)
  const foot = new V(0, -.045, 0)
  if (palm) {
    loft(wood, [
      [foot, .026, grey(.52)], [new V(0, .06, 0), .017, grey(1)],
      [new V(-.011, .4, 0), .014, grey(.98)], [new V(.016, .71, -.01), .012, grey(.76)],
      [neck, .027, grey(.58)], [new V(.026, .817, -.016), .012, grey(.69)]
    ], 9)
  } else {
    loft(wood, [
      [foot, .035, grey(.5)], [new V(0, .054, 0), .019, grey(.91)],
      [new V(0, lower, 0), pine ? .013 : .016, grey(.86)],
      [new V(0, pine ? .96 : .83, 0), .002, grey(.48)]
    ], 7)
  }

  // The normals approximate an envelope around the entire crown, so both
  // sides of every strip see the same sunlight and adjacent fans blend.
  function fan(base, a, reach, rise, bow, width, twist, shade, steps) {
    const center = new V(0, palm ? .7 : pine ? .29 : .57, 0)
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const p = base.clone().add(radial(a, t * reach, t * rise + bow * 4 * t * (1 - t)))
      const roll = twist + .23 * t
      const across = radial(a + Math.PI * .5, Math.cos(roll), Math.sin(roll))
      for (let j = 0; j < 2; j++) {
        const v = p.clone().addScaledVector(across, (j - .5) * width)
        const n = v.clone().sub(center)
        if (pine) n.y *= .29
        if (palm) n.y = .13 + .15 * (1 - t)
        n.normalize()
        const c = grey(shade * (.55 + .55 * t))
        const id = leaves.add(v, n, c, j, t)
        if (j && i) leaves.quad(id - 3, id - 2, id - 1, id)
      }
    }
  }

  if (palm) {
    for (let j = 0; j < 16; ++j) {
      const f = j / 15
      fan(neck, j * 2.4, (.29 - .2 * f ** 2) * (.87 + rand() * .23),
        -.182 + .39 * f, .137 - .108 * f, .15 - .049 * f, (rand() - .56) * .78,
        .73 + .5 * f, 5)
    }
  } else if (pine) {
    for (let i = 0; i < 29; ++i) {
      const f = i / 28, r = (.206 - .17 * f) * (.89 + rand() * .24)
      fan(new V(0, lower + f * .651, 0), i * 2.4, r, .018 + f * .155, -.017 + rand() * .033,
        r * 1.37 + .058, (rand() - .6) * .69, .86 + .28 * f, 2)
    }
  } else {
    for (let i = 0; i < 6; ++i) {
      const a = i * 2.4, f = i / 6, y = lower + f * .205
      const fork = radial(a, .096, y + .131)
      const tip = radial(a + .19, .186, y + .229)
      loft(wood, [[new V(0, y, 0), .009, grey(.81)], [fork, .006, grey(.63)], [tip, .001, grey(.63)]], 4)
      fan(fork, a, .278 - f * .056, .052 + f * .13, .058,
        .348, (rand() - .52) * 1.02, .87 + .21 * f, 2)
      fan(fork, a - .78, .224, .217, .045, .34, -.85 + rand() * .38, .98, 2)
      fan(fork, a + .63, .155, .325, .034, .334, .67 + rand() * .32, 1 + .21 * rand(), 2)
      fan(new V(0, .624, 0), a, .197, .31 + .051 * rand(), .074, .304, (rand() - .5) * .94, 1.24, 2)
    }
  }
  return [wood.geometry(), leaves.geometry()]
}

function foliage(type, region) {
  const mat = new T.MeshLambertMaterial({
    vertexColors: true, map: spray(type, region), alphaTest: .36, side: T.DoubleSide
  })
  mat.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <normal_fragment_begin>', `
        #include <normal_fragment_begin>
        normal *= faceDirection;
      `)
      .replace('#include <alphatest_fragment>', `
        vec2 du = dFdx(vMapUv), dv = dFdy(vMapUv);
        float area = abs(du.x * dv.y - du.y * dv.x);
        float coarse = smoothstep(.00002, .00084, area);
        if (diffuseColor.a < mix(alphaTest, .315, coarse)) discard;
      `)
      .replace('#include <emissivemap_fragment>', `
        totalEmissiveRadiance += diffuseColor.rgb * vec3(.108,.118,.068);
      `)
  }
  return mat
}

function lamp(region) {
  const parts = surface()
  const finish = region === 'wh' ? '#526672' : region === 'sz' ? '#384d50' : '#404954'
  const glass = new T.Color('#fff3d4').multiplyScalar(1.42)
  const band = region === 'sz' ? '#bac3bd' : '#c1a076'
  const profile = [
    [-.026,.036,finish], [.025,.036,finish], [.032,.027,finish], [.145,.021,finish],
    [.162,.014,band], [.174,.013,band], [.18,.012,finish], [.836,.008,finish],
    [.846,.012,finish], [.855,.012,band], [.87,.027,finish], [.881,.028,finish],
    [.883,.026,glass], [.953,.048,glass], [.955,.057,finish], [.968,.057,finish],
    [.987,.023,finish], [1,0,finish]
  ]
  loft(parts, profile.map(([y, r, c]) => [new V(0, y, 0), r, new T.Color(c)]), 10)
  return parts.geometry()
}

function shadowMap(type) {
  const ctx = paper(256, 256), rand = random(539)
  // 48,128 is the trunk. The projected crown lies down-sun from the trunk.
  function spot(x, y, w, h, opacity) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(w, h)
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    gradient.addColorStop(0, 'rgba(255,255,255,' + opacity + ')')
    gradient.addColorStop(.59, 'rgba(255,255,255,' + opacity * .58 + ')')
    gradient.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = gradient
    ctx.fillRect(-1, -1, 2, 2)
    ctx.restore()
  }
  const palm = type === 'palm', pine = type === 'pine'
  const mid = palm ? 168 : pine ? 122 : 148
  spot(48, 128, 40, 41, .32)
  spot(48, 128, 12, 12, .48)
  spot((mid + 48) / 2, 128, (mid - 42) / 2, 4, .38)
  spot(mid, 128, palm ? 51 : 98, 102, palm ? .23 : .45)
  for (let j = 0; j < 82; ++j) {
    const a = rand() * tau, d = Math.sqrt(rand())
    const x = mid + Math.cos(a) * d * (palm ? 52 : 68)
    const y = 128 + Math.sin(a) * d * (pine ? 129 - (x - 45) * .49 : 83)
    spot(x, y, 6 + rand() * 22, 8 + rand() * 22, .09 + .19 * rand())
  }
  return texture(ctx)
}

function shadows(root, ground, rows, type) {
  const pos = [], uv = [], faces = []
  const side = type === 'pine' ? .31 : type === 'palm' ? .38 : .53
  // Keep a 5×4 grid per crown. Reproject along the active sun on preset
  // changes only, including Y on the actual sloping grass and pavement.
  for(let k=0;k<rows.length;k++)for(let j=0;j<=4;j++)for(let i=0;i<=5;i++){
    const id=pos.length/3
    pos.push(0,0,0);uv.push(i/5,j/4)
    if(i&&j)faces.push(id-7,id-1,id-6,id-6,id-1,id)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(faces)
  const mat = new T.MeshBasicMaterial({
    map: shadowMap(type), color: '#152435', opacity: .63, transparent: true,
    depthWrite: false, polygonOffset: true, polygonOffsetFactor: -.75, polygonOffsetUnits: -2
  })
  const mesh = new T.Mesh(g, mat)
  mesh.name = '林荫 / ' + type
  mesh.userData.sunlight=(sun,n)=>{
    const length=Math.max(.012,Math.hypot(sun.x,sun.z))
    const dx=-sun.x/length,dz=-sun.z/length
    const stretch=Math.min(3.94,1.63*length/Math.max(.25,sun.y))
    const xyz=g.attributes.position
    let id=0
    for(const {x,z,h,width} of rows){
      for(let j=0;j<=4;j++)for(let i=0;i<=5;i++){
        const along=(i/5-.1875)*stretch*h,across=(j*.5-1)*side*width
        const a=x+dx*along-dz*across,b=z+dz*along+dx*across
        xyz.setXYZ(id++,a,ground(a,b)+.069,b)
      }
    }
    xyz.needsUpdate=true
    g.computeBoundingSphere()
    mat.opacity=[.58,.51,.158,.42][n]
  }
  root.add(mesh)
}

// Median splits keep batches spatially compact. Three performs frustum
// culling per grove with no distance threshold, swaps or per-frame updates.
function batches(root, rows, models) {
  if (rows.length > 200) {
    const bounds = new T.Box3()
    for (const {matrix} of rows) bounds.expandByPoint(new V().setFromMatrixPosition(matrix))
    const axis = bounds.max.x - bounds.min.x > bounds.max.z - bounds.min.z ? 'x' : 'z'
    rows.sort((a, b) => a[axis] - b[axis])
    const mid = Math.floor(rows.length / 2)
    batches(root, rows.slice(0, mid), models)
    batches(root, rows.slice(mid), models)
    return
  }
  for (const [name, geometry, material, tinted] of models) {
    const mesh = new T.InstancedMesh(geometry, material, rows.length)
    mesh.name = name
    mesh.receiveShadow = true
    mesh.castShadow = name === '庭院灯'
    rows.forEach(({matrix, tint}, i) => {
      mesh.setMatrixAt(i, matrix)
      if (tinted) mesh.setColorAt(i, tint)
    })
    mesh.computeBoundingSphere()
    root.add(mesh)
  }
}

export function plant(k, root, trees, lamps, region) {
  const ground = root.userData.surface || ((x, z) => k.h(x, z))
  const groups = {leaf: [], pine: [], palm: []}
  for (const [x, z, h = 8, kind = 'leaf'] of trees) {
    if (!(h > 0) || !Number.isFinite(x + z + h)) continue
    const type = kind === 'palm' || kind === 'pine' ? kind : 'leaf'
    const seed = Math.imul(Math.round(x * 100), 73856093) ^ Math.imul(Math.round(z * 100), 19349663)
    const rand = random(seed)
    const scale = type !== 'leaf' ? 1 : region === 'sim' ? .74 : region === 'sz' ? 1.07 : .93
    const width = h * scale * (.83 + rand() * .32)
    const matrix = new T.Matrix4().makeRotationY(rand() * tau)
      .scale(new V(width, h, width * (.85 + .26 * rand()))).setPosition(x, ground(x, z), z)
    const warmth = rand() - .5
    const tint = new T.Color(1 + .42 * warmth, 1 + .07 * warmth, 1 - .4 * warmth)
      .multiplyScalar(.82 + rand() * .37)
    groups[type].push({x, z, h, width, tint, matrix})
  }

  let trunk
  for (const [type, rows] of Object.entries(groups)) {
    if (!rows.length) continue
    const [stem, crown] = specimen(type, region)
    if (!trunk || type === 'palm') {
      trunk = new T.MeshLambertMaterial({vertexColors: true, map: bark(type === 'palm')})
    }
    batches(root, rows, [
      ['树干 / ' + type, stem, trunk, false],
      ['树冠 / ' + type, crown, foliage(type, region), true]
    ])
    shadows(root, ground, rows, type)
  }

  const posts = []
  for (const [x, z, h = 5] of lamps) {
    if (!(h > 0) || !Number.isFinite(x + z + h)) continue
    const w = Math.min(6.6, Math.max(h, 3.2))
    posts.push({x, z, matrix: new T.Matrix4().makeScale(w, h, w).setPosition(x, ground(x, z), z)})
  }
  if (posts.length)
    batches(root, posts, [['庭院灯', lamp(region), new T.MeshLambertMaterial({vertexColors: true}), false]])
}
