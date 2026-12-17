import { circle } from './animal.js'

// The B building is a closed exterior, with the entrance canopy facing local +Z.
export function plasma(k) {
  const w = 49, d = 32, h = 16.8
  const front = d / 2, side = w / 2
  const porcelain = '#e6e9e9', seam = '#bec6c9', coping = '#f2f3ef'
  const anodized = '#838e97', graphite = '#3e474f', recess = '#243340'
  const glass = ['#486376', '#506f82', '#557688', '#4b687b', '#607f90']
  const flat = (x, y, z, width, height, depth, color) =>
    k.box(x, y, front + z, width, height, depth, color)

  // Recessed front, continuous plinth and actual roof terrace inside the parapet.
  k.box(0, (h - .62) / 2, -.1, w, h - .62, d - .2, porcelain)
  k.box(0, .28, 0, w + .1, .6, d + .09, '#8e969c')
  k.box(0, .57, 0, w + .16, .08, d + .16, '#c5cbd0')
  k.block(0, 0, w + .16, d + .16, -.2, h)
  function parapet(cx, cz, width, depth, top) {
    for (const dir of [-1, 1]) {
      const x = cx + dir * (width / 2 - .15)
      const z = cz + dir * (depth / 2 - .15)
      k.box(cx, top - .38, z, width, .76, .3, porcelain)
      k.box(x, top - .38, cz, .3, .76, depth - .6, porcelain)
      k.box(cx, top - .09, z + dir * .015, width + .12, .07, .35, anodized)
      k.box(x + dir * .015, top - .09, cz, .35, .07, depth - .66, anodized)
      k.box(cx, top, z, width + .16, .12, .43, coping)
      k.box(x, top, cz, .43, .12, depth - .73, coping)
    }
    k.box(cx, top - .6, cz, width - .58, .08, depth - .58, '#aeb9bd')
  }
  parapet(0, 0, w, d, h)
  const upperW = w * .69, upperD = d * .46, upperX = -.05 * w, upperZ = -.13 * d
  const top = h * 1.31
  k.box(upperX, (h + top) / 2 - .71, upperZ, upperW, top - h - .1, upperD, '#dce2e5')
  k.block(upperX, upperZ, upperW, upperD, h - .64, top + .06)
  parapet(upperX, upperZ, upperW, upperD, top)
  // Low-contrast panel joints on the setback and the blind walls.
  function grid(x, z, width, height, y0, nx, ny, yaw) {
    const line = (dx, y, a, b) => k.box(x + dx * Math.cos(yaw), y, z - dx * Math.sin(yaw),
      a, b, .018, seam, yaw)
    for (let i = 1; i < nx; i++) line((i / nx - .5) * width, y0 + height / 2, .024, height)
    for (let i = 1; i < ny; i++) line(0, y0 + i * height / ny, width, .024)
  }
  const rows = 12, pitch = (h - .6) / rows, columns = Math.round(w / pitch)
  for (const dir of [-1, 1]) {
    grid(upperX, upperZ + dir * upperD / 2, upperW, top - h + .5, h - .52,
      Math.round(upperW / pitch), 4, 0)
    grid(upperX + dir * upperW / 2, upperZ, upperD, top - h + .5, h - .52,
      Math.round(upperD / pitch), 4, Math.PI / 2)
    grid(dir * side, 0, d, h - .6, .6, Math.round(d / pitch), rows, Math.PI / 2)
  }
  grid(0, -front, w, h - .6, .6, columns, rows, 0)
  for (let n = -1; n <= 1; n++) {
    k.box(upperX + n * upperW / 4, top - .548, upperZ, .065, .04, upperD - .64, seam)
  }
  for (let n = -3; n <= 3; n++) {
    k.box(n * w / 8, h - .542, 0, .07, .042, d - .62, seam)
  }

  // Nine deep vertical slots. The single opening and four pairs are separated
  // by full-depth piers, so the reveal changes when viewed along the facade.
  const entrance = .2 * w, entryWidth = .101 * w
  const openings = [.057, .144, .184, .279, .319, .414, .454, .549, .589]
    .map(t => [(t - .5) * w, .03 * w])
  openings.push([entrance, entryWidth])
  const head = h - 2 * pitch, sill = .61, level = (head - sill) / 3
  flat(0, (head + h - .76) / 2, -.1, w, h - .76 - head, .2, porcelain)
  for (let i = 1; i < columns; i++) {
    flat(w * (i / columns - .5), (h + head) / 2, .003, .026, h - head, .017, seam)
  }
  flat(0, h - pitch, .002, w, .026, .016, seam)
  function pier(left, right) {
    const x = (left + right) / 2, span = right - left
    flat(x, (sill + head) / 2, -.1, span, head - sill, .2, porcelain)
    for (let i = 1; i <= rows - 2; i++) {
      flat(x, .6 + i * pitch, .002, span, .026, .016, seam)
    }
    const bays = Math.max(1, Math.round(span / pitch))
    for (let i = 1; i < bays; i++) {
      flat(left + i * span / bays, (head + .6) / 2, .003, .026, head - .6, .017, seam)
    }
  }
  let cursor = -side
  openings.forEach(([x, span], i) => {
    const door = i === openings.length - 1
    pier(cursor, x - span / 2)
    cursor = x + span / 2
    flat(x, (sill + head) / 2, -.16, span, head - sill, .1, graphite)
    for (const dir of [-1, 1]) {
      flat(x + dir * (span / 2 - .032), (head + sill) / 2, -.067, .064, head - sill, .13, recess)
    }
    for (let j = door ? 1 : 0; j < 3; j++) {
      const y = sill + (j + .55) * level
      const pane = level * .65
      flat(x, y, -.086, span - .095, pane + .11, .069, recess)
      flat(x, y, -.05, span - .19, pane, .044, glass[(3 * i + j) % glass.length])
      flat(x, y + pane * .22, -.019, span - .09, .063, .058, graphite)
      flat(x, y - pane / 2 - .054, -.005, span, .095, .22, anodized)
      flat(x, y - pane / 2 - .11, -.035, span - .08, .036, .107, recess)
      if (door) {
        for (let q = -1; q <= 1; q++) flat(x + q * span / 4, y, -.007, .071, pane, .066, graphite)
      }
    }
  })
  pier(cursor, side)

  // Dark panels on the ends and a quiet rear elevation. These are simplified
  // where the public approach photograph does not cover the other faces.
  for (const dir of [-1, 1]) {
    const z = -.16 * d
    k.box(dir * (side + .025), h * .55, z, .094, .42 * h, .28 * d, graphite)
    for (let i = -2; i <= 2; i++) {
      k.box(dir * (side + .08), h * .55, z + i * d * .053, .049, .40 * h, .05 * d,
        i % 2 ? '#43515a' : '#3a4955')
    }
    const cx = dir * w * .26
    k.box(cx, h * .53, -front - .036, .105 * w, h * .72, .11, graphite)
    for (let j = 0; j < 3; j++) {
      const y = h * (.245 + .269 * j)
      k.box(cx, y, -front - .091, .099 * w, h * .127, .043, glass[j])
      for (let i = -1; i <= 1; i++) {
        k.box(cx + i * .025 * w, y, -front - .12, .067, h * .128, .06, graphite)
      }
    }
  }

  // Entrance alcove, paired glazed doors with metal pull handles and transom.
  flat(entrance, 2.25, .02, entryWidth, 3.32, .16, recess)
  for (let i = 0; i < 4; i++) {
    const x = entrance + (i - 1.5) * entryWidth / 4
    flat(x, 1.79, .097, entryWidth / 4 - .083, 2.11, .069, i === 0 || i === 3 ? '#395164' : '#2d4152')
    flat(x, 3.24, .099, entryWidth / 4 - .083, .63, .069, '#4b6574')
    flat(x, 1.57, .138, entryWidth / 4 - .088, .048, .022, '#95b2bf')
    flat(x, .685, .127, entryWidth / 4 - .051, .128, .061, anodized)
  }
  for (let i = -2; i <= 2; i++) flat(entrance + i * entryWidth / 4, 2.11, .115, .063, 2.96, .109, graphite)
  for (const dir of [-1, 1]) {
    flat(entrance + dir * .146, 1.72, .231, .033, .65, .042, '#c6cfd2')
    for (const y of [1.435, 2.005]) flat(entrance + dir * .146, y, .181, .035, .032, .095, anodized)
  }
  const span = entryWidth + 2.02
  flat(entrance, 3.83, 1.28, span, .26, 2.69, coping)
  flat(entrance, 3.683, 1.24, span - .32, .065, 2.53, '#b9c3c6')
  flat(entrance, 3.709, 2.613, span - .026, .037, .058, anodized)
  for (const i of [-1, 0, 1]) flat(entrance + i * span * .32, 3.639, 1.32, .36, .033, .14, '#f7eed2')
  for (let i = 0; i < 4; i++) {
    const height = .61 - i * .15, length = i ? .355 : 1.58
    const end = 1.58 + i * .355
    const z = end - length / 2
    flat(entrance, height / 2, z, span, height, length, '#9ca5ab')
    flat(entrance, height - .022, z, span + .04, .044, length + .026, '#c4cacc')
    flat(entrance, height - .053, end, span - .045, .023, .017, '#6d7a83')
    k.floor(entrance, front + z, span, length, height)
  }
  k.block(entrance, front + .108, entryWidth, .3, .56, 3.65)
  k.block(entrance, front + 1.28, span, 2.69, 3.63, 3.965)

  for (const dir of [-1, 1]) {
    const x = entrance + dir * (span / 2 - .095)
    const p = (height, z) => [x, height, front + z]
    for (const [height, z] of [[.61, .22], [.61, 1.49], [.16, 2.535]]) {
      if(dir===1 && z===.22) continue
      k.beam(p(height - .025, z), p(height + .91, z), .026, anodized, 8)
    }
    for (const offset of [0, .4]) {
      if(dir<0)k.beam(p(1.52 - offset, .22), p(1.52 - offset, 1.49), .025, anodized, 8)
      k.beam(p(1.52 - offset, 1.49), p(1.07 - offset, 2.535), .025, anodized, 8)
    }
    k.block(x, front + (dir<0 ? 1.37 : 2.052), .1, dir<0 ? 2.42 : 1.076, 0, 1.53)
  }
  const logoX = w * .294, logoY = h * .803
  circle(k, logoX, logoY, front, 1.72)
  k.sign('B  等离子体', w * .394, logoY, front + .075, w * .145, 1.12, 0, '#194b80')
  k.stop('B 座 · 空间等离子体实验楼', [w * .7, h * .96, front + w * .82], [1, h * .52, .22 * d],
    '对照哈工大基建处外景，可见成对竖窗与偏右的白色雨篷。楼体尺度和退台进深按照片估算。')
}
