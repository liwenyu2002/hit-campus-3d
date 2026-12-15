// The campus roundel is drawn from primitives so that it reads on a moving camera
// and uses the same lettering and batching as the other signs.
export function circle(k, x, y, z, diameter, yaw = 0) {
  const c = Math.cos(yaw), s = Math.sin(yaw)
  const point = (u, v, out) => [
    x + u * diameter * c + out * s,
    y + v * diameter,
    z - u * diameter * s + out * c,
  ]
  const blue = '#194b80', white = '#edf5fa'
  for (const [radius, depth, color] of [
    [.50, .045, blue], [.472, .056, white], [.454, .067, blue],
    [.354, .078, white], [.329, .089, '#3478a6'],
  ]) k.beam(point(0, 0, -.01), point(0, 0, depth), radius * diameter, color, 40)

  const orbit = t => point(.387 * Math.cos(t), .193 * Math.cos(t) + .133 * Math.sin(t), .103)
  for (let i = 0; i < 24; ++i) {
    k.beam(orbit(i * Math.PI / 12), orbit((i + 1) * Math.PI / 12), .012 * diameter, white, 5)
  }
  k.beam(point(.324, .233, .09), point(.324, .233, .122), .036 * diameter, white, 10)
  k.sign('SESRI', ...point(0, 0, .12 + .014 * diameter), .66 * diameter, .20 * diameter, yaw, white, blue)
}

export function animal(k) {
  const width = 40, depth = 24, height = 10
  const front = depth / 2, door = -width / 16, level = .45
  const wall = '#e4e6e5', joint = '#b2bdc1', metal = '#353f49', frame = '#26323b'
  const bright = '#eff1ef', steel = '#9ca7ac', granite = '#b7b7b2'
  const cell = (height - level - .13) / 8
  const row = i => level + cell * i

  // A continuous dark return behind the panel joints. The glazing sits deeper
  // than the panels, and each vertical strip has a solid charcoal spandrel.
  k.box(0, .18, 0, width + .04, .54, depth + .04, '#818b90')
  k.box(0, (height + level - .5) / 2, 0, width - .42, height - level - .5, depth - .42, frame)
  k.block(0, 0, width + .07, depth + .07, -.15, height)

  function elevation(yaw, length, offset, columns, openings, entrance = false) {
    const pitch = length / columns
    const c = Math.cos(yaw), s = Math.sin(yaw)
    function slab(u, y, out, w, h, d, color) {
      k.box(u * c + (offset + out) * s, y, (offset + out) * c - u * s, w, h, d, color, yaw)
    }
    const edge = n => pitch * n - length / 2
    const panels = (from, to, start, end) => {
      if (from >= to) return
      const x = (edge(from) + edge(to)) / 2, w = (to - from) * pitch
      const y = (row(start) + row(end)) / 2, h = (end - start) * cell
      slab(x, y, -.127, w, h, .226, joint)
      for (let i = start; i < end; ++i) {
        slab(x, row(i + .5), -.026, w, cell - .021, .052, wall)
      }
      for (let i = from + 1; i < to; ++i) {
        slab(edge(i), y, .002, .018, h, .009, joint)
      }
    }
    const slots = openings.map(i => [i, i + 1])
    if (entrance) slots.push([12, 16])
    slots.sort((a, b) => a[0] - b[0])
    let from = 0
    for (const [i, j] of slots) {
      panels(from, i, 0, 8)
      from = j
      if (j - i > 1) {
        panels(i, j, 3, 5)
        panels(i, j, 6, 8)
        continue
      }
      const u = edge(i + .5)
      panels(i, j, 0, 1)
      panels(i, j, 7, 8)
      slab(u, row(4), -.157, pitch, cell * 6, .144, metal)
      for (const floor of [2, 6]) {
        const glass = floor === 2 ? ['#344d5c', '#405a68'] : ['#597586', '#506b7e']
        k.windows(u * c + (offset - .056) * s, row(floor), (offset - .056) * c - u * s,
          pitch, cell * 2, 1, 1, yaw, glass[i % 2], .93, .95)
        slab(u, row(floor + .48), -.032, pitch - .06, .058, .042, frame)
        slab(u, row(floor - .96), -.014, pitch, .067, .104, steel)
      }
      for (const side of [-1, 1]) {
        slab(u + side * (pitch / 2 - .028), row(4), -.045, .058, cell * 6, .11, frame)
      }
      slab(u, row(4), -.034, pitch, .033, .031, frame)
    }
    panels(from, columns, 0, 8)
    slab(0, height - .103, -.097, length + .04, .08, .245, '#929ea4')
    slab(0, height - .033, -.09, length + .09, .066, .272, '#c4ccd0')
  }

  elevation(0, width, front, 32, [2, 6, 9, 18, 22, 25], true)
  elevation(Math.PI, width, front, 32, [3, 6, 11, 16, 20, 25, 28])
  for (const side of [-1, 1]) elevation(side * Math.PI / 2, depth, width / 2, 20, [3, 7, 13])

  // Flat roof set below the metal coping. The parapet masks its perimeter.
  k.box(0, height - .46, 0, width - .415, .095, depth - .415, '#aeb6b8')
  for (let i = -4; i <= 4; ++i) {
    k.box(i * width / 10, height - .411, 0, .031, .018, depth - .42, '#96a2a8')
  }

  const bay = width / 8
  const top = row(3)
  const entry = (u, y, out, w, h, d, color) => k.box(door + u, y, front + out, w, h, d, color)
  for (const [bottom, high, panes] of [[level, top, 4], [row(5), row(6), 6]]) {
    const mid = (high + bottom) / 2
    entry(0, mid, -.16, bay, high - bottom, .15, metal)
    k.windows(door, mid, front - .053, bay, high - bottom, panes, 1, 0,
      bottom === level ? '#2b424e' : '#486778', .966, .946)
    entry(0, bottom + .05, -.018, bay, .1, .104, steel)
  }
  entry(0, top - .38, -.033, bay, .64, .04, '#496673')
  entry(0, top - .73, -.012, bay, .086, .074, frame)
  for (let i = -2; i <= 2; ++i) entry(i * bay / 4, (top + level) / 2, -.012, .065, top - level, .081, frame)
  for (const side of [-1, 1]) {
    const x = door + side * .14
    k.beam([x, 1.28, front + .12], [x, 2.03, front + .12], .022, steel)
    for (const y of [1.32, 1.99]) k.beam([x, y, front - .03], [x, y, front + .12], .018, steel)
  }
  entry(0, top + .01, 1.19, bay + 1.03, .17, 2.5, '#a1acb2')
  entry(0, top + .116, 1.19, bay + 1.15, .205, 2.62, bright)
  entry(0, top + .198, 1.19, bay + .96, .07, 2.49, '#c9d1d2')
  for (const u of [-1.6, 0, 1.6]) entry(u, top - .08, 1.5, .47, .024, .17, '#fff3d4')
  k.block(door, front + 1.19, bay + 1.15, 2.62, top - .08, top + .235)

  // Three walkable granite risers, with a thin contrasting nose on each tread.
  for (let i = 0; i < 3; ++i) {
    const length = i === 0 ? 1.86 : .355
    const z = i === 0 ? .93 : 1.86 + .355 * (i - .5)
    const y = level - i * .145
    entry(0, y / 2, z, bay + 1, y, length, granite)
    entry(0, y - .018, z + length / 2, bay + 1.04, .048, .068, '#d7d7d2')
    k.floor(door, front + z, bay + 1.04, length + .04, y)
  }
  k.sign('动物培养室', door + bay / 2 + .84, 1.97, front + .04, 1.2, .325, 0, '#f2f5f4', '#33516a')
  circle(k, width * .391, height - 2.06, front, 1.63)
  k.sign('D', width * .44, height - 2.06, front + .057, 1.22, 1.61, 0, '#194b80')

  // Small planting beds stay in the immediate apron, clear of the stairway.
  for (const side of [-1, 1]) {
    const x = door + side * (bay / 2 + 3.94), z = front + 1.25
    k.box(x, .155, z, 4.93, .31, 1.04, '#969b96')
    k.box(x, .309, z, 4.99, .088, 1.1, '#c7c9c0')
    k.box(x, .36, z, 4.74, .044, .88, '#584432')
    k.block(x, z, 4.99, 1.1, 0, .79)
    for (let i = 0; i < 10; ++i) {
      const dx = x + (i - 4.5) * .46
      const h = .18 + .025 * (i % 3)
      k.ball(dx, .4 + h * .54, z - .061, .31, h, .31, ['#525f32', '#657e40', '#678147'][i % 3])
      for (let j = 0; j < 2; ++j) {
        k.ball(dx + (j ? .09 : -.11), .414 + h + .038 * j, z + .17 - j * .109,
          .125, .088, .102, ['#eaae77', '#e48887', '#f4d0c0'][(j + i) % 3])
      }
    }
  }

  k.stop('D 座 · 动物培养室', [15, 5.2, front + 29], [0, 4.6, front - 2.1],
    '短雨篷左偏，右上角是蓝色圆徽和 D 字。窗带与墙板参照校方外观照，建筑尺寸和花坛为估算。')
}
