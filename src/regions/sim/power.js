import { circle } from './animal.js'

// The two flat roofs and the 1–2–2–1 rhythm of the upper wing follow the
// campus E facade in the university's completed-project gallery.
export function power(k) {
  const width = 59, depth = 35
  const front = depth / 2, split = width * .05
  const low = 6.8, high = low * 1.65
  const shell = '#e6e8e7', seam = '#bec6c6', stone = '#9babae'
  const metal = '#647883', ink = '#253844', blue = '#194b80'
  const glass = ['#435e70', '#526e7f', '#3d5464', '#486474']

  // Continuous stone plinth. Recess the grey roof finish inside the raised coping.
  k.box(0, .24, 0, width + .12, .48, depth + .12, stone)
  k.box(0, .49, 0, width + .15, .06, depth + .15, '#c8cece')
  k.block(0, 0, width + .36, depth + .36, -.15, low + .29)
  k.block((width / 2 + split) / 2, 0, width * .45 + .22, depth + .24, low, high + .29)
  function wing(left, right, h) {
    const x = (left + right) / 2, w = right - left
    k.box(x, h / 2, -.12, w, h, depth - .24, shell)
    k.box(x, h + .015, 0, w - .45, .05, depth - .45, '#a4b0b4')
    const nx = Math.round(w / 1.34), ny = Math.round((h - .52) / 1.34)
    for (let j = 1; j < ny; j++) {
      k.box(x, .52 + j * (h - .52) / ny, -.12, w + .017, .024, depth - .223, seam)
    }
    for (let j = 1; j < nx; j++) {
      k.box(left + j * w / nx, h / 2 + .26, -.12, .023, h - .52, depth - .21, seam)
    }
    const nz = Math.round(depth / 1.34)
    for (let j = 1; j < nz; j++) {
      k.box(x, h / 2 + .26, -front + j * depth / nz, w + .03, h - .52, .023, seam)
    }
    for (let j = 1; j < w / 3 - .5; j++) {
      k.box(left + 3 * j, h + .05, 0, .04, .035, depth - .6, '#bac4c6')
    }
    k.box(x, h - .17, 0, w + .055, .052, depth + .08, '#90a0aa')
    for (const side of [-1, 1]) {
      k.box(x, h + .11, side * (front - .1), w, .29, .32, shell)
      k.box(x, h + .26, side * (front - .1), w + .14, .06, .42, '#bec8cb')
      k.box(x + side * (w / 2 - .1), h + .11, 0, .32, .29, depth - .52, shell)
      k.box(x + side * (w / 2 - .1), h + .26, 0, .42, .06, depth - .62, '#bec8cb')
    }
  }
  wing(-width / 2, split, low)
  wing(split, width / 2, high)

  // Build true reveals, keeping the white panel grid clear of the glass.
  const cuts = []
  function sash(x, y0, y1, w, tone) {
    cuts.push([x, w + .14, y0 - .07, y1 + .07])
    const h = y1 - y0, y = (y1 + y0) / 2
    k.box(x, y, front - .19, w + .14, h + .14, .15, ink)
    k.box(x, y, front - .105, w, h, .034, glass[tone % 4])
    k.box(x, y1 - .25 * h, front - .075, w, .063, .056, '#273f4e')
    k.box(x, y0 + .23 * h, front - .075, w, .055, .056, '#233946')
    k.box(x, y, front - .065, .052, h, .05, metal)
    k.box(x, y0 - .082, front + .13, w + .31, .088, .27, '#ccd3d4')
    k.box(x, y1 + .077, front + .105, w + .22, .08, .206, '#a8b7bc')
  }
  // Two individual windows frame two narrow pairs.
  for (const [i, t] of [.1, .317, .397, .603, .683, .9].entries()) {
    const x = split + width * .45 * t
    sash(x, 1.05, 4.12, width * .026, i)
    sash(x, 5.86, 8.91, width * .026, i + 1)
  }

  const lx = t => width * (-.5 + .55 * t)
  for (const [i, t] of [.07, .27, .342, .653, .725, .93].entries()) {
    sash(lx(t), 1.05, 5.22, width * .025, i + 2)
  }

  function doors(x, w, center) {
    cuts.push([x, w + .22, .36, 3.38])
    const canopy = center ? 2.2 : 1.28
    const panes = center ? 4 : 2
    k.box(x, 1.87, front - .06, w + .22, 3.02, .4, ink)
    for (let i = 0; i < panes; i++) {
      k.box(x + ((i + .5) / panes - .5) * w, 1.89, front + .158,
        w / panes - .068, 2.79, .045, glass[(i + 2) % 4])
    }
    for (const y of [.57, 2.84]) k.box(x, y, front + .2, w, .078, .064, metal)
    for (const side of [-1, 1]) {
      k.box(x + side * .11, 1.63, front + .24, .034, .68, .052, '#c6d4da')
      k.box(x + side * (w / 2 + .19), 1.94, front + .11, .16, 3.07, .28, '#d8dfe1')
      k.box(x + side * w * .33, 3.39, front + canopy * .54, .12, .14, canopy * .89, metal)
    }
    k.box(x, 3.56, front + canopy / 2, w + .96, .24, canopy, shell)
    k.box(x, 3.695, front + canopy / 2, w + 1, .065, canopy + .04, '#b9c5cb')
    k.box(x, 3.428, front + canopy - .15, w + .8, .03, .07, '#9dabb1')
    k.block(x, front + canopy / 2, w + 1, canopy, 3.31, 3.73)
    for (let j = 0; j < 3; j++) {
      const d = 1.9 - .35 * j, stairW = w + .98 - .12 * j
      const top = .18 + .14 * j
      k.box(x, top - .08, front + d / 2, stairW, .16, d, j === 2 ? '#c1c7c7' : stone)
      k.box(x, top - .017, front + d, stairW, .046, .065, '#d1d6d6')
      const tread = j === 2 ? d : .35
      k.floor(x, front + d - tread / 2, stairW, tread, top)
    }
    if (center) sash(x, 3.97, 5.22, w + .08, 1)
  }
  doors(lx(.17), 1.72, false)
  doors(lx(.5), width * .077, true)
  doors(lx(.83), 1.72, false)
  for(const [x,h] of [[-29,low],[2.56,low],[16.18,high],[28.94,high]]){
    k.cyl(x,h/2+.24,front+.16,.077,.077,h-.28,'#e3e6e3',10)
    for(let y=.87;y<h;y+=2.18)k.cyl(x,y,front+.16,.092,.092,.046,metal,10)
    k.beam([x,.38,front+.16],[x,.157,front+.42],.079,'#ced4d4',10)
  }
  for(const t of [.17,.5,.83]){
    const x=lx(t)+(t===.5?2.93:1.49)
    k.box(x,1.86,front+.083,.49,.24,.055,'#223b52')
    k.box(x,1.875,front+.119,.36,.024,.024,'#aab1b1')
  }

  for (const [left, right, h] of [[-width / 2, split, low], [split, width / 2, high]]) {
    const rows = Math.round((h - .52) / 1.34)
    function panels(a, b, y0, y1) {
      if (b <= a || y1 <= y0) return
      const x = (a + b) / 2, y = (y0 + y1) / 2
      k.box(x, y, front - .12, b - a, y1 - y0, .24, shell)
      for (let j = 1; j < rows; j++) {
        const yy = .52 + j * (h - .52) / rows
        if (yy > y0 && yy < y1) k.box(x, yy, front, b - a, .024, .019, seam)
      }
      const cols = Math.round((b - a) / 1.34)
      for (let i = 1; i < cols; i++) {
        k.box(a + (b - a) * i / cols, y, front, .024, y1 - y0, .025, seam)
      }
    }
    let from = left, lastX, lower
    for (const [x, w, sill, head] of cuts.sort((a, b) => a[0] - b[0] || a[2] - b[2])) {
      if (x <= left || x >= right) continue
      if (x !== lastX) {
        if (lastX !== undefined) panels(lastX * 2 - from, from, lower, h)
        panels(from, x - w / 2, .52, h)
        from = x + w / 2
        lower = .52
        lastX = x
      }
      panels(2 * x - from, from, lower, sill)
      lower = head
    }
    panels(lastX * 2 - from, from, lower, h)
    panels(from, right, .52, h)
  }

  // Repeat the cladding module on unphotographed elevations more sparingly.
  for (const y of [2.58, 7.38]) {
    k.windows(width / 2 + .065, y, 0, depth * .78, 4, 4, 1, Math.PI / 2, glass[1], .32, .75)
    k.windows(width * .275, y, -front - .065, width * .37, 4, 5, 1, Math.PI, glass[0], .32, .75)
  }
  k.windows(-width / 2 - .065, 3.12, 0, depth * .73, 4.7, 4, 1, -Math.PI / 2, glass[2], .32, .8)
  k.windows(lx(.5), 3.12, -front - .065, width * .47, 4.7, 7, 1, Math.PI, glass[1], .33, .8)

  const mark = width * .345, y = high - 1.12
  circle(k, mark, y, front + .02, 1.36)
  k.sign('主动力中心', mark + 3.1, y, front + .15, 4.25, .79, 0, '#24384b')
  k.sign('E', mark + 6, y, front + .15, .88, 1.12, 0, blue)
  k.stop('E 座 · 主动力中心', [-40, 13.6, front + 36],
    [-3.4, 4.7, front - 4.5], '基建处外景中，两段白色平屋顶高低错落，右侧两排窄窗上下对齐。楼高与进深按外观估算。')
}
