import { circle } from './animal.js'

// The two public elevations are rectified against the 25 × 49 m map outline.
// Coordinates are local to the building with the entrance facing +Z.
export function magnet(k) {
  const width = 25, depth = 49, height = 22.5
  const side = width / 2, front = depth / 2
  const wall = '#e3e7e8', seam = '#bec7ca', cap = '#f1f3ef'
  const dark = '#27343d', metal = '#3a444e', zinc = '#87969f', blue = '#194b80'
  const base = .46, head = 19.72, roof = height - .52
  const row = (roof - base) / 23
  const panelMid = (base + roof) / 2
  const glass = ['#344d60', '#496577', '#506b7e', '#506879']

  // Solid closed envelope. The .2 m recess allows the jambs to cast shadows.
  k.box(0, .15, 0, width + .055, .62, depth + .055, '#818b90')
  k.box(0, base - .047, 0, width + .1, .092, depth + .1, '#c2c8c9')
  k.box(0, panelMid, 0, width - .4, roof - base, depth - .4, metal)
  k.block(0, 0, width + .1, depth + .1, -.17, height)

  function facade(angle, span, reach, columns, openings) {
    const s = Math.sin(angle), c = Math.cos(angle)
    const center = (u, y, out) => [u * c + (reach + out) * s, y, (reach + out) * c - u * s]
    const strip = (u, y, out, w, h, d, color) => k.box(...center(u, y, out), w, h, d, color, angle)
    const pitch = span / columns, edge = n => pitch * n - span / 2
    function pier(a, b) {
      const w = (b - a) * pitch
      const u = (edge(a) + edge(b)) / 2
      strip(u, panelMid, -.105, w, roof - base, .21, wall)
      for (let j = 1; j < 23; j++) {
        strip(u, base + j * row, .001, w, .021, .014, seam)
      }
      for (let j = a + 1; j < b; j++) {
        strip(edge(j), panelMid, .004, .018, roof - base, .015, seam)
      }
    }

    // Deep graphite spandrels link the individual blue-grey panes. The two
    // narrowest entrance slots are a single panel wide.
    let cursor = 0
    for (const [a, b] of openings) {
      pier(cursor, a)
      cursor = b
      const u = (edge(a) + edge(b)) / 2, w = (b - a) * pitch
      strip(u, (head + roof) / 2, -.105, w, roof - head, .21, wall)
      for (let j = 21; j <= 22; j++) strip(u, base + j * row, .001, w, .021, .014, seam)
      strip(u, (head + base) / 2, -.147, w, head - base, .11, metal)
      for (const sign of [-1, 1]) {
        strip(u + sign * (w / 2 - .025), (head + base) / 2, -.061, .05, head - base, .102, dark)
      }
      for (let j = 0; j < 4; j++) {
        const y = base + (j + .55) * (head - base) / 4
        k.windows(...center(u, y, -.053), w - .1, 2.67, 1, 1, angle, glass[j], .99, .985)
        strip(u, y + 1.405, -.048, w - .055, .075, .105, dark)
      }
    }
    pier(cursor, columns)

    // The white parapet slightly overhangs its grey return.
    strip(0, height - .298, -.138, span, .444, .276, wall)
    strip(0, height - .094, -.12, span + .04, .058, .328, zinc)
    strip(0, height - .029, -.125, span + .103, .072, .371, cap)
  }

  // The elongated elevation has an uninterrupted wall beyond its sixth slit.
  facade(0, width, front, 43, [[8, 9], [11, 14], [17, 20], [23, 26], [29, 32], [34, 35]])
  facade(Math.PI / 2, depth, side, 84, [[10, 13], [17, 20], [24, 27], [31, 34], [38, 41], [45, 48]])
  // Less visible elevations continue the panel rhythm without speculative doors.
  facade(Math.PI, width, front, 22, [])
  facade(-Math.PI / 2, depth, side, 42, [])

  k.box(0, roof + .01, 0, width - .53, .04, depth - .53, '#abb6bb')
  for (let i = -4; i <= 4; i++) {
    k.box(0, roof + .038, i * 5, width - .56, .023, .074, '#c2cacd')
  }

  // A shallow stepped landing and a suspended white canopy. The alcove remains
  // walkable up to the glazed doors and the railings follow the stair profile.
  const entrance = -.16, canopy = 5.19
  function frontBox(x, y, out, w, h, d, color) {
    k.box(entrance + x, y, front + out, w, h, d, color)
  }
  frontBox(0, 2.72, .066, 6.42, 4.52, .21, dark)
  k.block(entrance, front + .09, 6.42, .24, .39, 4.98)
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 1.02
    frontBox(x, 1.67, .182, .957, 2.29, .051, '#304957')
    frontBox(x, 3.91, .182, .957, 1.95, .051, '#405866')
    frontBox(x, .57, .217, .965, .139, .04, zinc)
    if (i === 2 || i === 3) {
      const dx = (i === 2 ? -1 : 1) * .122
      frontBox(dx, 1.65, .286, .027, .78, .039, '#c6ced1')
      for (const y of [1.32, 1.98]) frontBox(dx, y, .243, .033, .035, .089, zinc)
    }
  }
  frontBox(0, 2.875, .21, 6.4, .115, .072, '#76858b')
  frontBox(0, canopy, 1.39, 8.44, .41, 2.88, cap)
  frontBox(0, canopy - .218, 1.365, 8.28, .054, 2.8, '#b0b9bb')
  frontBox(0, canopy + .222, 1.4, 8.49, .043, 2.94, '#d6dfe2')
  k.block(entrance, front + 1.4, 8.49, 2.94, canopy - .245, canopy + .244)
  for (let j = -2; j <= 2; j++) frontBox(j * 1.48, canopy - .251, 1.62, .72, .028, .094, '#f9f2d6')
  for (let i = 0; i < 3; i++) {
    const y = base * (3 - i) / 3, z = 2.15 + i * .37
    const back = i === 0 ? 0 : z - .37
    frontBox(0, y / 2, (back + z) / 2, 7.72, y, z - back, '#b8bcbf')
    frontBox(0, y - .029, z, 7.74, .058, .045, '#dadbd7')
    k.floor(entrance, front + (back + z) / 2, 7.74, z - back, y)
  }
  for (const dir of [-1, 1]) {
    const x = entrance + dir * 3.76
    for (const [z, y] of [[.28, base], [1.96, base], [2.77, base / 3]]) {
      k.cyl(x, y + .46, front + z, .023, .023, .92, zinc, 8)
    }
    for (const h of [.455, .92]) {
      const mid = [x, base + h, front + 1.96]
      k.beam([x, base + h, front + .28], mid, .029, zinc)
      k.beam(mid, [x, base / 3 + h, front + 2.77], .029, zinc)
    }
    k.block(x, front + 1.53, .08, 2.54, .1, 1.39)
  }

  circle(k, 10.77, 19.43, front + .024, 1.93)
  const name = '空间磁环境实验楼'
  for (let i = 0; i < name.length; i++) {
    k.sign(name[i], 10.77, 17.73 - i * .875, front + .07, .89, .89, 0, blue)
  }
  circle(k, side + .024, 19.43, -14.5, 1.93, Math.PI / 2)
  k.sign('C', side + .07, 19.43, -16.66, 1.83, 2.01, Math.PI / 2, blue)
  k.stop('C 座 · 空间磁环境实验楼', [34, 12, 49], [.5, 10.35, 3.4],
    '从转角看白色分格墙上的两组竖窗，门厅旁是竖排楼名。外形参照学校基建处照片，楼高按透视关系估算。')
}
