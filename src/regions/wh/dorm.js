import * as T from 'three'

// Coordinates on the admissions map. Building dimensions below are in metres.
const X = x => 1.5 * (x - 652)
const Z = z => 1.5 * (z - 887)
const cream = 0xf1eddf, sand = 0xd9cbb5, stone = 0xa39e92, charcoal = 0x4a5354
const white = 0xe9e8e2, brick = 0xb36a59, red = 0x914f40, metal = 0x8c9494
const glass = 0x3e6173, blue = 0x24455a, gold = 0xe4c087

// Upper façades share one small atlas. Window sashes, partly drawn curtains,
// transoms and stone sills vary by bay without thousands of separate meshes.
function roomWindows(k) {
  const size = 512, data = new Uint8Array(size * size * 4)
  for (let tile = 0; tile < 16; tile++) {
    const left = (tile % 4) * 128
    const base = (tile >> 2) * 128
    const tint = tile < 8 ? 0 : -14
    const folds = [11,24,16,29,18,40,28,5][tile % 8]
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
      const cursor = 4 * (left + x + (base + y) * size)
      const side = Math.min(x,127-x)
      const sky = (y / 126) * 29 + 4 * Math.sin((x + y*.35) * .17)
      const dim = (y > 102 || side < 14 || x > 63 && x < 70) ? -19 : 0
      const light = sky + dim + tint
      let r = 47 + light, g = 72 + light, b = 87 + light
      if (side < folds + 2 * Math.sin(y/23) || (tile % 5 === 1 && y > 67)) {
        const run = tile % 5 === 1 ? y : x
        const hue = 109 + 14 * Math.cos(1.11 * run) + light * .51
        r = hue + (tile % 3 === 1 ? 14 : 0)
        g = hue + 9
        b = hue + (tile % 3 === 1 ? 6 : 21)
      }
      const rail = Math.min(side - 7, y - 11, 120 - y, Math.abs(x-64)+2, Math.abs(y-92)+3)
      if (rail <= 4) {
        const v = rail < 0 || rail === 4 ? 61 : (tile >= 8 ? 149 : 194)
        r = v
        g = v + 3
        b = v + 4
      }
      if (y < 10) {
        r = y > 6 ? 204 : 136
        g = r-1
        b = r-6
      }
      data[cursor] = r
      data[cursor+1] = g
      data[cursor+2] = b
      data[cursor+3] = 255
    }
  }
  const map = new T.DataTexture(data,size,size)
  map.colorSpace = T.SRGBColorSpace
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.anisotropy = 4
  map.needsUpdate = true
  const material = new T.MeshLambertMaterial({map,polygonOffset:true,polygonOffsetFactor:-.45,polygonOffsetUnits:-1})
  material.addEventListener('dispose',() => map.dispose())
  let seed = 449
  return function batch() {
    const pos = [], uv = [], index = []
    function pane(x,y,z,w,h,sign,dark=false) {
      seed = (Math.imul(seed,1664525) + 1013904223) >>> 0
      const tile = (seed >>> 29) + (dark ? 8 : 0)
      const i = pos.length/3, u = (tile%4)/4, v = (tile>>2)/4
      for (const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
        pos.push(x + sign*a*w/2,y + b*h/2,z)
        uv.push(u + (64 + 61*a)/size,v + (64 + 61*b)/size)
      }
      index.push(i,i+1,i+2,i,i+2,i+3)
    }
    function finish() {
      const geo = new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      geo.setIndex(index)
      geo.computeVertexNormals()
      const mesh = new T.Mesh(geo,material)
      mesh.name = '公寓 · 居室窗'
      k.mesh(mesh)
    }
    return {pane,finish}
  }
}

function site(k,px,pz) {
  const x = X(px), z = Z(pz), h = k.h(x,z)
  const p = (a,b,c) => [x+a,h+b,z+c]
  const box = (a,b,c,w,y,d,col,yaw=0) => k.box(...p(a,b,c),w,y,d,col,yaw)
  const wall = (a,b,c,w,y,d,col,yaw=0) => {
    box(a,b,c,w,y,d,col,yaw)
    k.block(x+a,z+c,w,d,h+b-y/2,h+b+y/2,yaw)
  }
  const floor = (a,b,c,w,d) => k.floor(x+a,z+c,w,d,h+b)
  const glassWall = (a,b,c,w,y,n,m,yaw=0,tone=glass,wr=.91,hr=.88) =>
    k.windows(...p(a,b,c),w,y,n,m,yaw,tone,wr,hr)
  return {x,z,h,p,box,wall,floor,glassWall}
}

// Private residences have closed doors. The covered entrance is walkable.
function entrance(k,s,front,label,open=false,end=s.z+front+7) {
  const {p,box,wall,glassWall} = s
  const roof = open ? 3.91 : 3.2
  if (!open) {
    box(0,1.37,front+.07,5.25,2.88,.18,charcoal)
    glassWall(0,1.42,front+.22,5.03,2.75,4,1,0,blue,.96,.96)
    for (const a of [-.16,.16]) box(a,1.25,front+.29,.042,.62,.045,metal)
  }
  for (const a of [-3.45,3.45]) {
    wall(a,(roof-.6)/2,front+2.55,.39,roof+.6,.41,sand)
    box(a,.24,front+2.55,.51,.73,.53,stone)
  }
  box(0,roof,front+1.57,8.52,.23,3.38,cream)
  box(0,roof+.13,front+3.16,8.55,.73,.21,open ? red : blue)
  box(0,roof+.52,front+3.18,8.6,.063,.28,open ? gold : metal)
  for (const a of [-2,2]) box(a,roof-.13,front+1.54,.42,.045,.36,0xffefce)
  k.sign(label,...p(0,roof+.13,front+3.284),label.length>5?5.5:3.85,.56,0,open ? gold : cream)
  k.road([[s.x,s.z+front],[s.x,end]],8.1,0xcac1b2,.052)
}

// Low residential courts. Slightly different bay counts, stone colours and
// secondary façades distinguish the older rows from the taller east precinct.
const houses = [
  // map X, Z, width, depth, floors, bays per wing, plaster, infill, address
  [557,783,45,15,5,5,0xe2d6bd,0xb5967b,'一公寓 · 怡海楼'],
  [506,786,64,15,5,8,0xe4dac7,0xb79880,'二公寓 · 安海楼'],
  [506,754,64,15,6,8,0xded7c6,0xb58069,'三公寓 · 山海楼'],
  [506,722,64,15,6,8,0xe5ddd0,0xa69684,'四公寓'],
  [557,813,45,15,6,5,0xe2d5b9,0xc5ac87,'五公寓 · 舞海楼'],
  [522,689,96,16,6,12,0xd2d0c8,0x90867b,'六公寓 · 鲁海楼'],
  [428,775,83,16,6,10,0xdbd6cc,0xaa9081,'七公寓 · 齐海楼'],
  [449,700,51,16,6,6,0xe4ded3,0xa89b91,'八公寓'],
  [449,654,51,16,6,6,0xddd4c5,0xab7666,'九公寓 · 聚海楼'],
  [402,654,49,16,6,6,0xe5dbce,0xbd7969,'十公寓 · 拾海楼'],
  [361,654,47,16,6,6,0xe8e1d7,brick,'十一公寓 · 曦海楼'],
  [705,632,67,22,7,8,0xeee3d2,brick,'十二公寓 · 涉海楼'],
  [709,560,66,22,7,8,0xe3d8c6,0xac8564,'留学生公寓']
]

function residence(k,windows,row,id) {
  const [px,pz,w,d,n,count,plaster,clay,address] = row
  const s = site(k,px,pz), {p,box,wall,glassWall} = s
  const floor = id < 12 ? 3.12 : 3.24, top = floor*n + .5
  const front = d/2, step = (w/2-4.5)/count
  const {pane,finish} = windows()
  wall(0,(top-2)/2,0,w,top+2,d,plaster)
  box(0,-.55,0,w+.18,2.32,d+.18,stone)
  box(0,3.22,0,w+.4,.22,d+.42,cream)
  box(0,top-.43,0,w+.5,.24,d+.5,sand)
  box(0,top,0,w+.83,.24,d+.83,cream)
  box(0,top+.14,0,w-.5,.09,d-.5,metal)

  for (const side of [-1,1]) {
    // Tall glazed stair lights on the gable and a matching stone return.
    box(side*(w/2-.55),top/2,0,1.21,top,d+.21,clay)
    glassWall(side*(w/2+.116),floor*n/2+.25,0,3.8,floor*n,1,n,side*Math.PI/2,glass,.84,.68)
    box(side*(w/2-.97),top+.66,0,.62,1.15,5.4,sand)
    box(side*(w/2-2.03),top+.58,0,1.6,.98,4.8,0xa6a59e)
    for (const f of [-1,1]) {
      const face = front*f
      // Rendered masonry panels project slightly from both façades.
      const offset = (id < 8 ? .12 : .22)
      const band = id===6 || id===7 ? 3 : 2
      box(side*(4.5+(count-band/2)*step),top/2+.14,face,step*band,top-.28,offset*2,clay)
      for (let i=0;i<count;i++) {
        const a = side*(4.5 + (i+.5)*step)
        const depth = f*(front + .052 + (i >= count-band ? offset : 0))
        for (let j=0;j<n;j++)
          pane(...p(a,(j+.5)*floor+.18,depth),step*.615,1.86,f,id>8)
      }
    }
  }
  // An external lift or glazed stair bay is set out independently from
  // the solid residence so its footprint remains collidable from the side.
  const rear = id >= 4 ? 2.5 : .53
  wall(0,(top-1)/2,-front-rear/2,5.4,top+2,rear,clay)
  glassWall(0,floor*n/2+.21,-front-rear-.052,3.63,floor*n-.6,1,1,Math.PI,blue,.94,.98)
  wall(0,top/2,front+.34,7.23,top+2,.8,clay)
  glassWall(0,(n+1)*floor/2+.2,front+.792,4.9,(n-1)*floor,1,n-1,0,glass,.89,.75)
  box(0,top+1.06,0,7.55,.26,d+2*rear+.6,cream)
  box(0,top+.58,0,6.38,1.1,d-.7,plaster)
  box(0,top+1.54,-front+1.58,4.6,1.8,4.4,stone)
  box(0,top+2.48,-front+1.58,4.88,.18,4.68,cream)
  finish()
  const path = {2:801,3:764,4:738,6:705,7:785}
  entrance(k,s,front+.74,address,false,path[id] ? Z(path[id]) : undefined)
  for (const sign of [-1,1]) {
    const a=sign*9.5, c=front+3.2
    wall(a,-.08,c,6.3,.96,1.22,0xae9e87)
    box(a,.58,c,6,.47,1.05,id%3 === 0 ? 0x6a8143 : 0x5c773b)
    k.tree(s.x+sign*w*.34,s.z+front+4.23,5.4+id%4,id%3 ? 'leaf' : 'pine')
  }
}

// The two newer projects have two and three residential slabs respectively.
// A lower glazed link closes the west side, facing the campus access road.
function eastCourt(k,windows,id) {
  const fourteen = id===14
  const homes = fourteen ? 3 : 2
  const floors = fourteen ? 13 : 12
  const step = fourteen ? 34.5 : 37.5
  const px = fourteen ? 763 : 765, pz = fourteen ? 562 : 623
  const w = 53.4, d = 17.6, storey = 3.13, top = floors*storey+.73
  const edge = w/2, cap = fourteen ? 0xb9a797 : 0xb68571
  const s = site(k,px,pz)
  const {box,wall,p,glassWall} = s
  const {pane,finish} = windows()
  for (let b=0;b<homes;b++) {
    const z = (b-(homes-1)/2)*step
    wall(0,(top-3)/2,z,w,top+3,d,white)
    box(0,-.55,z,w+.14,2.38,d+.14,stone)
    box(0,6.63,z,w+.54,.31,d+.54,sand)
    box(0,top-.69,z,w+.54,.2,d+.54,cap)
    box(0,top,z,w+.8,.37,d+.8,cream)
    box(0,top+.2,z,w-.3,.11,d-.3,metal)
    box(0,top+1.23,z,9,2.18,7.6,stone)
    box(0,top+2.42,z,9.52,.23,8,white)
    for (const f of [-1,1]) {
      const face=z+f*d/2
      // Twin vertical reveals, two strips of projecting bay windows and
      // thin horizontal shadows at each sill.
      for (const side of [-1,1]) {
        box(side*15.25,top/2+.24,face,7.44,top-.58,.61,cap)
        box(side*2.35,top/2+.24,face,.66,top-.48,1.1,sand)
        for (let i=0;i<6;i++) {
          const a=side*(4.15+3.7*i)
          for (let j=0;j<floors;j++)
            pane(...p(a,(j+.5)*storey+.31,face+f*(.051+(i===3 || i===4 ? .305 : 0))),2.69,1.96,f,true)
        }
      }
      for (let j=1;j<floors;j++) {
        if (j===2) continue
        box(0,j*storey+.31,face,w-.43,.105,.76,0xd3cfc6)
      }
      glassWall(0,floors*storey/2+.31,face+.058*f,3.8,storey*floors-.58,1,1,f>0?0:Math.PI,blue,.96,.99)
      box(f*(edge-.65),top/2+.3,z,1.43,top-.21,d-.3,cap)
      box(f*(edge-.4),top/2+.41,z,1.3,top-.19,6.2,sand)
      const start = f<0 ? 2 : 0
      glassWall(f*(edge+.31),.31+(floors+start)*storey/2,z,4.76,(floors-start)*storey-.68,1,1,f*Math.PI/2,glass,.87,.99)
    }
  }
  finish()
  for (let i=0;i<homes-1;i++) {
    const span = step - d, z = (i-(homes-2)/2)*step
    const front = -edge-.35
    wall(front+5.25,2.32,z,10.5,9.1,span+.08,stone)
    box(front+5.25,6.92,z,11.02,.29,span+.26,cream)
    glassWall(front-.053,5.23,z,span-.52,2.59,6,1,-Math.PI/2,glass,.97,.99)
    glassWall(front+10.56,3.5,z,span-.5,5.97,6,2,Math.PI/2,glass,.95,.94)
    if(i===homes-2) {
      glassWall(front-.057,1.69,z,5.36,3.17,4,1,-Math.PI/2,blue,.96,.94)
      box(front-1.46,3.41,z,3.54,.26,9.06,cream)
      box(front-3.18,3.62,z,.35,.72,9.08,blue)
      for (const f of [-1,1]) {
        wall(front-2.86,1.26,z+f*3.93,.36,4.1,.41,stone)
        glassWall(front-.049,1.77,z+f*(span/4+1.5),span/2-3.81,2.64,2,1,-Math.PI/2)
      }
      k.sign(fourteen ? '十四号学生公寓' : '十三号学生公寓',...p(front-3.38,3.61,z),5.18,.57,-Math.PI/2,cream)
      k.road([[s.x+front,s.z+z],[X(737),s.z+z]],8.7,0xcac1b2,.052)
    } else {
      glassWall(front-.057,1.82,z,span-.55,2.78,6,1,-Math.PI/2)
    }
    const courtZ=s.z+z
    k.road([[s.x+front+10.5,courtZ],[s.x+edge+2,courtZ]],4.58,0xbfb8ab,.051)
    for(const f of [-1,1]) {
      k.tree(s.x-6,courtZ+f*5.2,6.6,'leaf')
      k.tree(s.x+16,courtZ+f*5.5,7.1,'pine')
      wall(4,.03,z+f*4.64,6,.82,.71,stone)
      box(4,.47,z+f*4.64,6.12,.1,.76,0x966848)
    }
  }
}

// Tianyayuan is a campus hotel. The public reception space is illustrative.
// Its side wings, guest floors and service rooms remain closed.
function guesthouse(k) {
  const s = site(k,705,600)
  const {box,wall,floor,glassWall,p,x,z,h} = s
  const w=46, d=19, front=d/2, low=4.47
  const upper=6, top=low+upper*3.15+.34
  wall(0,(top+low)/2,0,w,top-low,d,sand)
  box(0,top,0,w+.66,.28,d+.66,cream)
  box(0,top+.2,0,w-.56,.14,d-.56,metal)
  box(0,top+1.09,-2,8,1.78,6,sand)
  box(0,top+2.06,-2,8.52,.22,6.45,cream)
  for(const f of [-1,1]) {
    wall(f*15,1.45,0,16,6.03,d,0xc0ad94)
    wall(f*4.33,1.97,front-.19,5.34,4.68,.37,0x796961)
    glassWall(f*4.33,1.94,front+.05,4.93,3.62,3,1)
    glassWall(f*15,2.06,front+.055,14.7,3.34,6,1,0,glass,.83,.88)
    glassWall(f*(w/2+.055),low+upper*1.575,0,11,upper*3.15,3,upper,f*Math.PI/2,glass,.62,.65)
    glassWall(0,low+upper*1.575,f*(front+.06),w-1.82,upper*3.15,12,upper,f>0?0:Math.PI,glass,.63,.61)
    box(f*22.48,top/2,0,1.11,top,d+.37,0xb29176)
  }
  wall(0,1.45,-4.58,14,6.03,9.84,0xcbbea8)
  glassWall(0,2.11,-front-.06,w-1.8,3.21,12,1,Math.PI,glass,.66,.82)
  box(0,4.4,0,w+.81,.36,d+.78,cream)
  box(0,3.98,front-.19,3.33,.53,.39,0x796961)
  entrance(k,s,front,'天雅苑',true)

  // Stone threshold and a carpet border lead into the reception lounge.
  box(0,-.055,5.95,14,.32,11.3,0xe9dfca)
  floor(0,.105,5.95,14,11.3)
  box(0,.122,8.21,3.04,.025,4.63,0x9d5241)
  for(const f of [-1,1]) {
    box(f*1.41,.138,8.21,.055,.012,4.52,gold)
    box(f*2.78,2.19,7.08,.22,4.16,.22,0xbb9671)
    k.block(x+f*2.78,z+7.08,.25,.25,h,h+4.25)
    box(f*2.78,4.04,5.2,1.1,.27,9.05,0xd0bea2)
    for (const t of [3.15,5.78,8.41]) {
      box(f*2.78,3.891,t,.58,.04,.57,0xffedc1)
    }
    box(f*3.42,2.05,.39,.22,4.06,.1,0x996c49)
    // Seating is backed by the side walls and faces the centre aisle.
    wall(f*6.28,.34,4.42,1.04,.53,3.42,0x667574)
    box(f*6.65,.78,4.42,.26,.61,3.42,0x506365)
    for(const t of [2.78,6.06]) box(f*6.25,.62,t,1.08,.36,.19,0x6d7166)
    wall(f*4.64,.31,4.42,.77,.4,1.89,0x805a44)
    box(f*4.64,.536,4.42,.87,.075,2.01,0xd0b68b)
    k.cyl(...p(f*5.92,.47,7.78),.34,.23,.74,0x95614c,12)
    k.ball(...p(f*5.92,1.27,7.78),.46,.72,.48,0x59744a)
    k.block(x+f*5.92,z+7.78,.72,.72,h,h+1.72)
  }
  box(0,2.22,.41,6.32,3.92,.14,0x845d43)
  k.sign('天雅苑',...p(0,2.72,.51),3.29,.73,0,gold)
  k.sign('前台    RECEPTION',...p(0,1.94,.51),2.71,.26,0,cream)
  wall(0,.59,2.37,5.51,.99,.92,0xb38a5d)
  box(0,1.12,2.37,5.65,.096,1.07,0xe0d5c2)
  box(0,.32,2.844,5.51,.09,.04,gold)
  for(const a of [-1.4,1.4]) {
    box(a,1.33,2.48,.065,.37,.09,charcoal)
    box(a,1.58,2.48,.68,.44,.085,charcoal)
  }
  k.stop('天雅苑前厅',p(0,1.74,8.95),p(0,1.64,1.35),'天雅苑是校内酒店。前厅按接待与等候功能示意布置，客房区未开放。')
}

export function build(k) {
  const windows = roomWindows(k)
  houses.forEach((row,i)=>residence(k,windows,row,i+1))
  eastCourt(k,windows,13)
  eastCourt(k,windows,14)
  guesthouse(k)
  const x = X(702), z = Z(592)
  k.stop('东区学生公寓', [x,k.h(x,z)+37,z], [X(754),k.h(x,z)+21,Z(577)],
    '十四号学生公寓由三栋十三层宿舍楼组成，南侧是十三号公寓。楼间距、连廊与入口位置为估算。')
}
