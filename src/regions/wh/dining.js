import * as T from 'three'

// The campus guide identifies both canteens, the service centre and the
// parcel station. Only the public south hall of 学子 is open in this model.
const sides = [-1, 1]
const ivory = '#ebe9df', sand = '#d7cbbc', plinth = '#989897', cap = '#faf9f2'
const slate = '#46565e', aluminium = '#b2bdbe', teal = '#315f69', gold = '#ffdb91'
const red = '#a65440', timber = '#ae7145', steel = '#828f91', cream = '#fff6db'

// Local origin at the centre of the entrance sill, positive z outdoors.
function frontage(k, px, pz, depth, north = false) {
  const x = (px - 652)*1.5, z = (pz - 887)*1.5
  const side = north ? -1 : 1, yaw = north ? Math.PI : 0
  const X = u => x + side*u, Z = v => z + side*(v + depth/2)
  const base = k.h(x,z) + .18
  const point = (u,h,v) => [X(u),base+h,Z(v)]
  return {
    point,
    box:(u,h,v,w,t,d,c,a=0) => k.box(...point(u,h,v),w,t,d,c,yaw+a),
    cyl:(u,h,v,r,s,t,c,n=12) => k.cyl(...point(u,h,v),r,s,t,c,n),
    ball:(u,h,v,r,s,t,c) => k.ball(...point(u,h,v),r,s,t,c),
    beam:(a,b,r,c) => k.beam(point(...a),point(...b),r,c,8),
    sign:(label,u,h,v,w,t,c=cream,a=0) => k.sign(label,...point(u,h,v),w,t,yaw+a,c),
    windows:(u,h,v,w,t,m,n,a=0,r=.68,s=.63,c='#426678') =>
      k.windows(...point(u,h,v),w,t,m,n,yaw+a,c,r,s),
    apron:w => k.road([[X(-w/2),Z(2.07)],[X(w/2),Z(2.07)]],4.24,'#c7c0b3',.041),
    block:(u,v,w,d,top,lo=-2) => k.block(X(u),Z(v),w,d,base+lo,base+top,yaw),
    floor:(u,v,w,d,h=0) => k.floor(X(u),Z(v),w,d,base+h,yaw),
    grade:v => k.h(X(0),Z(v)) - base
  }
}

// Low planters and slatted seats face the pavement alongside each doorway.
function forecourt(f,w) {
  const {box,ball,apron,block} = f
  apron(w-4)
  for(const s of sides) {
    const x=(w/2-5.3)*s
    box(x,.09,1.3,5.8,.53,1.04,plinth)
    box(x,.38,1.3,5.98,.11,1.16,ivory)
    box(x,.444,1.3,5.64,.04,.89,'#6a5245')
    for(let i=-5;i<=5;i++)
      ball(x+i*.49,.605,1.28,.42,.29+.065*Math.cos(i*1.73),.41,i%3 ? '#59743d' : '#688045')
    block(x,1.3,5.98,1.16,.94)
    for(const i of [-1,0,1]) box(x,.297,2.2+i*.165,3.8,.075,.142,timber)
    for(const i of [-1,1]) box(x+i*1.52,.04,2.2,.19,.44,.47,slate)
    block(x,2.2,3.85,.49,.35)
  }
}

// Low parapets, a metal coping, screened lift head and exhausts.
function roof(f,w,d,h,plant) {
  const {box,cyl} = f
  box(0,h+.075,-d/2,w+.78,.15,d+.78,slate)
  box(0,h+.24,-d/2,w+1,.18,d+1,cap)
  box(0,h+.35,-d/2,w-.3,.06,d-.3,'#9b9d99')
  for (const s of sides) {
    box(0,h+.6,-d/2+s*(d/2-.16),w,.52,.32,ivory)
    box(s*(w/2-.16),h+.6,-d/2,.32,.52,d-.64,ivory)
    box(0,h+.91,-d/2+s*(d/2-.16),w+.08,.1,.4,plinth)
    box(s*(w/2-.16),h+.91,-d/2,.4,.1,d-.72,plinth)
  }
  box(-w*.26,h+1.68,-d*.67,7,2.6,5,sand)
  box(-w*.26,h+3.06,-d*.67,7.44,.16,5.44,cap)
  for(let i=0;i<5;i++) box(-w*.26,h+1.65+i*.18,-d*.67+2.55,4,.09,.13,steel)
  for(let i=0;i<plant;i++) {
    const x = w*.12+3.1*i
    box(x,h+.81,-d*.65,2.62,.86,2.22,aluminium)
    cyl(x,h+1.28,-d*.65,.82,.82,.12,slate)
    cyl(x,h+1.38,-d*.65,.29,.29,.1,steel)
  }
}

function threshold(f,w,d) {
  const {box,floor,grade} = f
  box(0,-.8,1.1,w,1.6,2.2,'#b8b6af')
  floor(0,1.1,w,2.2)
  // Fit the last riser to the local path where the terrace meets the slope.
  const drop = Math.max(.09,-grade(d)-.05)
  const count = Math.max(2,Math.ceil(drop/.15))
  const run = (d-2.2)/count
  for (let i=0;i<count;i++) {
    const v = 2.2+run*(i+.5), y = -drop*(i+1)/count
    box(0,y-.48,v,w,.96,run,'#ceccc4')
    box(0,y+.004,v+run/2-.04,w,.008,.075,plinth)
    floor(0,v,w,run,y)
  }
}

function mainHall(k) {
  const f = frontage(k,499,647,44)
  const {box,cyl,beam,windows,sign,block,floor,point} = f
  const h = 17.65
  // The upstairs floors and the wings to either side form the enclosure.
  box(0,(h+4.4)/2,-22,56,h-4.4,44,ivory)
  block(0,-22,56,44,h,4.4)
  box(0,1.2,-31.5,56,6.4,25,sand)
  block(0,-31.5,56,25,4.4)
  windows(0,8.95,-44.058,54,17.2,17,4,Math.PI,.64,.59)
  box(0,.27,-44.055,56,.54,.11,plinth)
  for(const s of sides) {
    box(21*s,1.2,-9.5,14,6.4,19,sand)
    block(21*s,-9.5,14,19,4.4)
    windows(28.055*s,8.95,-22,42,17.2,13,4,s*Math.PI/2,.71,.61)
    windows(21*s,2.21,.055,12.6,4.4,4,1,0,.77,.68)
    windows(18*s,10.94,.055,18,12.84,6,3,0,.78,.62)
    box(21*s,.27,.055,14,.54,.11,plinth)
    box(28.055*s,.27,-22,.11,.54,44,plinth)
    for (const y of [4.42,8.71,13]) {
      box(18*s,y,.13,20,.17,.26,sand)
      box(28.11*s,y,-22,.22,.17,44,sand)
    }
    for (const x of [8.44,15,21,27.5]) box(x*s,11.02,.16,.53,13.21,.32,cap)
    for (const v of [-10.7,-20.4,-30.1,-39.8]) box(28.13*s,10.98,v,.26,13.26,.46,cap)
    // Projected end bays and vertical curtain-wall returns.
    box(8*s,11.54,.56,.67,14.4,1.12,ivory)
    box(8*s,11.55,1.15,.29,14.38,.06,sand)
    box(11.25*s,2.19,-.17,5.5,4.38,.34,ivory)
    windows(11.25*s,2.2,.06,5.14,4.3,2,1,0,.89,.73)
    block(11.25*s,-.17,5.5,.34,4.4)
    box(7.5*s,2.2,-.18,2,4.4,.36,sand)
    block(7.5*s,-.18,2,.36,4.4)
    // Glazed sidelights leave a 4.6 m clear passage between the jambs.
    box(4.4*s,.25,-.16,4.2,.5,.32,plinth)
    block(4.4*s,-.16,4.2,.32,4.4)
    for(const x of [2.35,3.72,5.09,6.46]) box(x*s,2.18,-.13,.098,4.36,.18,slate)
    for(const y of [.52,1.05,2.91]) box(4.4*s,y,-.12,4.2,.085,.16,slate)
    box(2.42*s,1.25,-.13,.09,.62,.44,aluminium)
    cyl(6.7*s,1.87,1.87,.22,.26,3.74,ivory)
    cyl(6.7*s,.24,1.87,.34,.34,.48,plinth)
    block(6.7*s,1.87,.62,.62,3.75)
    beam([5.4*s,5.35,.86],[5.4*s,4.28,3.35],.044,steel)
  }
  for(const y of [4.42,8.71,13]) box(0,y,-44.1,56,.17,.2,sand)
  roof(f,56,44,h,5)
  // Three bands of blue glazing follow a shallow bow above the entry.
  const r = 28, step = Math.asin(7.75/r)/8
  for(let i=-8;i<8;i++) {
    const a = step*(i+.5), x = r*Math.sin(a), z = r*Math.cos(a)-r+1.42
    const width = 2*r*Math.tan(step*.5)
    box(x,11.43,z-.23,width+.016,13.82,.46,slate,a)
    windows(x+.047*Math.sin(a),11.35,z+.055,width,13.25,1,3,a,.99,.93,'#285873')
    box(x,18.42,z-.55,width+.042,.27,1.72,cap,a)
  }
  box(0,17.79,.65,15.92,1.05,1.52,ivory)
  box(0,2.94,-.145,13.1,.15,.25,slate)
  windows(0,3.65,-.08,13.1,1.26,9,1,0,.99,.99)
  box(0,3.74,1.77,15.5,.21,3.64,ivory)
  box(0,3.85,3.58,15.56,.54,.15,slate)
  box(0,4.22,3.63,10.6,1.23,.22,'#744132')
  box(0,4.86,3.63,10.73,.08,.32,aluminium)
  sign('学子餐厅',0,4.24,3.77,7.3,.96,gold)
  for(const x of [-4,-2,0,2,4]) {
    box(x,3.6,1.76,.14,.12,3.55,steel)
    cyl(x,3.51,2.8,.164,.164,.06,cream)
  }
  threshold(f,15.6,4)
  forecourt(f,56)
  box(0,-.84,-9.5,28,1.64,19,'#d7d4c9')
  floor(0,-9.5,28,19)
  finishes(k,f)
  fitOut(f)
  k.stop('学子餐厅 · 一楼',point(-.82,1.61,-4.75),point(2.75,1.44,-16.3),
    '学子餐厅有四层。沿中间过道走向一楼的鲁菜和面点窗口，桌椅与窗口位置为示意。')
}

// Two lightweight materials keep small objects grounded and let the view
// through the entrance pass through the sidelights in either direction.
function finishes(k,{point}) {
  const W=224, H=152, pixels=new Uint8Array(W*H*4)
  for(let j=0;j<H;j++) for(let i=0;i<W;i++) {
    const u = Math.abs((i+.5)/8 - 14), v=(j+.5)/8
    const dx=Math.min(Math.abs(u-3.84),Math.abs(u-10.13))
    const dz=Math.min(Math.abs(v-4.6),Math.abs(v-7.95),Math.abs(v-11.3))
    const footprint = Math.max(dx-1.37,dz-.73,0)
    const edge = Math.max(0,Math.min(14-u,16.75-v))
    const tile = (Math.imul(Math.floor(u)+19,Math.floor(v)+81) % 7)-3
    const dark = 1-.22*Math.max(0,1-footprint/.68)-.34*Math.max(0,1-edge/.85)
    const light = 1+.17*Math.max(0,1-v/5.5)*Math.max(0,1-u/8)
    const tone = dark*light*(1+tile*.005)
    const id = (j*W+i)*4
    pixels[id]=206*tone
    pixels[id+1]=202*tone
    pixels[id+2]=190*tone
    pixels[id+3]=255
  }
  const map=new T.DataTexture(pixels,W,H)
  map.colorSpace=T.SRGBColorSpace
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  const mat = new T.MeshStandardMaterial({map,roughness:.65})
  mat.addEventListener('dispose',()=>map.dispose())
  const floor = new T.Mesh(new T.PlaneGeometry(28,19),mat)
  floor.position.set(...point(0,0,-9.5))
  floor.rotation.x=-Math.PI/2
  floor.receiveShadow=true
  floor.name='学子餐厅 · 一楼石材地面'
  k.mesh(floor)

  const positions=[],indices=[]
  function pane(x1,x2,y1,y2,v) {
    const offset=positions.length/3
    positions.push(...point(x1,y1,v),...point(x2,y1,v),...point(x2,y2,v),...point(x1,y2,v))
    indices.push(offset,offset+1,offset+2,offset,offset+2,offset+3)
  }
  for(const s of sides) {
    pane(2.35*s,6.46*s,.5,2.95,-.16)
    pane(10.83*s-2.67,10.83*s+2.67,.96,1.93,-1.8)
  }
  pane(-13.87,13.87,1.65,2.17,-17.16)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const glass=new T.MeshStandardMaterial({
    color:0x82b9c9,side:T.DoubleSide,roughness:.09,metalness:.18,
    transparent:true,opacity:.22,depthWrite:false,forceSinglePass:true
  })
  const panes=new T.Mesh(geo,glass)
  panes.name='学子餐厅 · 门厅与橱窗玻璃'
  k.mesh(panes)
}

function fitOut(f) {
  const {box,sign,block,windows,cyl} = f
  // Stone bands in the floor align with the overhead grid.
  for(let u=-13;u<=13;u++) box(u,.003,-9.51,.013,.006,18.95,'#b3b0a7')
  for(let v=-18;v<0;v++) box(0,.0036,v,27.96,.007,.013,'#b3b0a7')
  box(0,.009,-.86,4.57,.018,1.68,'#655852')
  for(const s of sides) {
    box(s*2.08,.009,-8.92,.1,.018,14.4,'#a39880')
    box(s*13.94,.63,-9.52,.12,1.26,18.94,'#ad8662')
    box(s*13.88,1.29,-9.52,.19,.075,18.94,timber)
    box(s*13.9,.095,-9.52,.2,.19,18.94,slate)
    windows(s*13.93,2.65,-11.67,10,2.22,4,1,-s*Math.PI/2,.79,.87)
    for(const v of [-3.6,-12.1]) {
      box(s*6.92,2.2,v,.55,4.4,.55,ivory)
      box(s*6.92,.69,v,.59,1.38,.59,aluminium)
      box(s*6.92,1.41,v,.63,.1,.63,timber)
      block(s*6.92,v,.62,.62,4.4)
    }
    box(s*6.92,4.19,-9.5,.58,.42,19,ivory)
    for(const u of [3.84,10.13]) for(const v of [-4.6,-7.95,-11.3]) table(f,s*u,v)
  }
  for(const v of [-3.6,-7.85,-12.1,-16.3]) box(0,4.2,v,28,.4,.54,ivory)
  for(const v of [-1.76,-5.7,-9.97,-14.2]) for(const u of [-10.35,-4.2,0,4.2,10.35]) {
    box(u,4.3,v,2.53,.2,.61,aluminium)
    box(u,4.18,v,2.41,.06,.52,'#fffef1')
  }
  for(const u of [-1.35,1.35]) box(u,4.03,-9.3,.19,.32,18.5,timber)
  for (const u of [-1.35,1.35]) for (const v of [-3.6,-7.85,-12.1]) {
    cyl(u,3.55,v,.016,.016,.81,slate,8)
    cyl(u,3.06,v,.086,.312,.24,teal)
    cyl(u,2.924,v,.289,.289,.034,cream)
  }
  // Food stalls and a bakery at the entrance. The two counters on the
  // entrance wall look inward, so their signs face the serving stalls.
  box(0,1.7,-18.95,28,3.4,.1,aluminium)
  box(0,2.8,-17.35,28,1.04,.56,teal)
  box(0,3.39,-17.29,28,.17,.8,ivory)
  box(0,2.21,-17.28,28,.12,.43,cream)
  box(0,1.65,-17.16,28,.052,.09,aluminium)
  box(0,.46,-17.65,28,.92,1.43,'#c8d3d5')
  box(0,.95,-17.56,28,.09,1.78,steel)
  box(0,.09,-16.89,28,.18,.1,slate)
  block(0,-17.82,28,2.36,3.5)
  const menus = ['特色面点', '大众鲁菜', '精炒小菜']
  for(let j=0;j<3;j++) {
    const u = (j-1)*9.16
    sign(menus[j],u,2.79,-17.05,4.54,.62)
    for(const s of sides) {
      const x = u+s*2.29
      box(x,1.16,-16.87,.085,.39,.085,slate)
      box(x,1.38,-16.87,.31,.27,.13,slate)
      box(x,1.39,-16.797,.26,.18,.021,'#6dadbd')
      box(x,1.04,-18.22,3.65,.09,.57,aluminium)
      for(let i=0;i<5;i++) {
        const c = ['#e7d19b','#cb773e','#74a34f','#9a4f38','#deac60']
        box(x+(i-2)*.71,1.11,-18.22,.62,.053,.44,j===0 ? '#ead5ae':c[(i+j)%5])
      }
    }
  }
  for(let i=-3;i<=3;i++) {
    box(i*4.58,1.22,-17.13,.145,2.44,.2,aluminium)
    box(i*4.58,1.43,-18.82,.81,.45,.17,'#717f84')
    for (let j=0;j<3;j++) box(i*4.58,1.32+j*.103,-18.7,.67,.038,.07,aluminium)
  }
  for(const s of sides) stall(f,s)
}

function table(f,u,v) {
  const {box,cyl,block} = f
  const colour = u<0 ? '#679596' : '#c0824f'
  box(u,.716,v,2.96,.069,.86,timber)
  box(u,.761,v,3,.035,.89,'#efdcba')
  for(const s of sides) {
    box(u+s*1.11,.361,v,.089,.69,.32,steel)
    box(u+s*1.11,.068,v,.095,.105,1.86,slate)
    box(u,.445,v+s*.77,2.94,.08,.39,colour)
    for(const a of sides) box(u+a*1.11,.238,v+s*.77,.078,.35,.09,steel)
  }
  block(u,v,3,1.93,.79)
  if (v===-7.95 || (v===-4.6 && u>0)) {
    const x = u+.75
    box(x,.797,v+.12,.51,.035,.34,aluminium)
    cyl(x-.114,.859,v+.11,.099,.063,.094,ivory)
    cyl(x-.114,.909,v+.11,.085,.085,.016,'#fffde9')
    box(x+.099,.826,v+.16,.17,.029,.19,'#b56b38')
    for(const a of sides) box(x+.19+a*.01,.831,v+.105,.009,.012,.268,timber)
  }
}

function stall(f,s) {
  const {box,ball,sign,block} = f
  const x = 10.83*s
  box(x,1.95,-.74,5.62,3.9,.58,s<0 ? '#b4956f' : '#8b6559')
  box(x,2.74,-1.23,5.66,.72,.56,s<0 ? '#84503a' : '#3f7160')
  box(x,2.34,-1.23,5.64,.08,.59,cream)
  box(x,.45,-1.44,5.61,.9,1.15,timber)
  box(x,.94,-1.47,5.8,.09,1.22,ivory)
  block(x,-1.23,5.8,1.75,3.1)
  sign(s<0 ? '面包坊' : '水果超市',x,2.74,-1.54,3.26,.48,cream,Math.PI)
  for(const y of [1.01,1.52]) {
    box(x,y,-1.53,5.5,.055,.73,aluminium)
    for(let i=-7;i<=7;i++) {
      const c = s<0 ? (i%2 ? '#eeac52' : '#d27d38') : ['#b74636','#e9a932','#90ac43'][(i+7)%3]
      ball(x+i*.35,y+.132,-1.63,s<0 ? .144 : .104,.101,.112,c)
    }
  }
  for(const a of [-1,0,1]) box(x+a*2.68,1.46,-1.8,.055,.94,.055,aluminium)
  box(x,1.95,-1.49,5.55,.09,.85,aluminium)
}

// 学苑 is the older, two-level dining room. Its lower bays and entrance are
// sheltered by a projecting canopy. This facade has no simulated interior.
function xueyuan(k) {
  const f = frontage(k,569,742,32)
  const {box,sign,block,windows,cyl} = f
  box(0,3.54,-16,44,11.08,32,'#dfd2bd')
  block(0,-16,44,32,9.9)
  roof(f,44,32,9.08,3)
  windows(0,4.59,-32.06,42,8.85,13,2,Math.PI,.64,.59)
  box(0,4.4,-16,44.38,.22,32.38,cap)
  box(0,.29,-16,44.24,.58,32.24,plinth)
  for(const s of sides) {
    windows(s*22.05,4.59,-16,30.4,8.85,10,2,s*Math.PI/2,.67,.59)
    windows(s*14.14,4.59,.055,13.8,8.85,4,2,0,.73,.68)
    box(6.34*s,4.69,.55,1.3,9.38,1.1,red)
    block(6.34*s,.55,1.3,1.1,9.38)
    box(6.34*s,9.54,.56,1.5,.32,1.31,ivory)
    for(const x of [7.28,10.7,14.14,17.6,21.03]) box(x*s,4.8,.15,.28,8.4,.3,cap)
    for(const v of [-1.04,-10,-22,-30.96]) box(22.18*s,4.8,v,.36,8.39,.58,ivory)
    cyl(4.96*s,1.77,2.1,.19,.23,3.54,ivory)
    block(4.96*s,2.1,.46,.46,3.61)
    box(4.89*s,1.64,.26,1.6,3.28,.52,sand)
    block(4.89*s,.26,1.6,.52,3.28)
    for (const x of [.23,2.47]) box(x*s,1.24,.22,.043,.68,.16,aluminium)
  }
  windows(0,1.55,.085,8.3,3.1,6,1,0,.98,.98)
  box(0,3.55,1.39,14.38,.28,2.84,cap)
  box(0,4.05,2.76,14.42,.97,.18,'#994d38')
  sign('学苑餐厅',0,4.05,2.88,5.9,.76,gold)
  windows(0,6.83,.08,11.21,3.41,7,1,0,.976,.947)
  box(0,8.74,.44,13.03,.22,1.01,cap)
  box(0,9.11,.34,11.4,.52,.78,red)
  threshold(f,14.36,3.58)
  forecourt(f,44)
}

function service(k) {
  const f = frontage(k,506,848,24,true)
  const {box,windows,block,sign,beam} = f
  box(0,3.52,-12,44,11.04,24,ivory)
  block(0,-12,44,24,10.1)
  roof(f,44,24,9.04,3)
  windows(0,4.64,-24.06,41.4,8.6,14,2,Math.PI,.62,.56)
  box(0,.32,-12.08,44.3,.64,24.25,plinth)
  for(const s of sides) {
    windows(22.065*s,4.6,-12,21,8.4,7,2,s*Math.PI/2,.72,.63)
    // Continuous shopfront, upper horizontal window and projecting fins.
    windows(13.7*s,1.91,.068,15.46,3.33,9,1,0,.974,.96)
    windows(13.7*s,6.87,.068,15.46,3.29,7,1,0,.94,.84)
    box(13.7*s,4.05,.24,15.82,.81,.48,s<0 ? '#a84a40' : teal)
    box(13.7*s,4.68,.42,15.82,.17,.84,aluminium)
    for(let i=0;i<8;i++) box((6+i*2.206)*s,6.91,.32,.12,4.2,.64,cap)
    for(const x of [6,11.13,16.3,21.44]) {
      box(x*s,1.85,.29,.45,3.7,.58,plinth)
      block(x*s,.29,.45,.58,3.7)
    }
    beam([3.65*s,5.89,.34],[3.65*s,3.64,2.94],.043,steel)
    for(const x of [.23,2.23]) box(x*s,1.34,.33,.041,.72,.18,aluminium)
  }
  windows(0,1.68,.18,10.92,3.32,10,1,0,.99,.99)
  box(0,3.58,1.57,11.37,.19,3.24,slate)
  for(let i=-4;i<=4;i++) box(i*1.28,3.46,1.55,.112,.12,3.17,aluminium)
  box(0,7.19,.14,11.43,6.58,.28,slate)
  windows(0,7.17,.337,11.06,6.14,8,2,0,.975,.963)
  box(0,10.6,.31,12,.21,1.34,cap)
  box(0,4.04,3.12,11.39,.89,.23,teal)
  sign('大学生服务中心',0,4.04,3.26,9.13,.68)
  threshold(f,11.46,3.56)
  f.apron(41)
}

function parcel(k) {
  const f = frontage(k,552,655,12)
  const {box,sign,block,windows,beam} = f
  box(0,1.29,-6,23,6.58,12,'#d0d5d5')
  block(0,-6,23,12,4.87)
  windows(0,2.48,-12.065,21.8,2.5,8,1,Math.PI)
  box(0,4.63,-6,23.5,.16,12.58,slate)
  box(0,4.73,-6,23.58,.09,12.59,aluminium)
  for(const s of sides) {
    windows(s*11.565,2.45,-6,10.6,2.5,4,1,s*Math.PI/2)
    box(s*11.3,2.24,.16,.4,4.48,.32,slate)
    block(s*11.3,.16,.4,.32,4.48)
    beam([s*4,4.46,.11],[s*4,3.13,2.1],.047,steel)
    // Locker banks with dark reveals and a collection terminal.
    const x = s*7.26
    box(x,1.18,.44,6.95,2.36,.88,slate)
    block(x,.44,6.95,.88,2.36)
    box(x,1.18,.89,6.78,2.18,.02,ivory)
    for (let i=1;i<9;i++) box(x+(i-4.5)*.753,1.19,.915,.025,2.2,.035,steel)
    for (let i=1;i<6;i++) box(x,.09+i*.361,.917,6.81,.026,.037,steel)
    box(x,1.36,.955,.734,1.06,.08,teal)
    box(x,1.48,1.01,.54,.35,.04,'#273b48')
    box(x,1.11,1.011,.32,.11,.041,aluminium)
  }
  windows(0,1.44,.07,6.77,2.86,6,1,0,.97,.975)
  box(0,3.03,1.05,22.72,.21,2.15,ivory)
  box(0,3.46,2.11,22.72,.84,.13,'#24577b')
  sign('快递站',0,3.47,2.21,4.01,.66)
  threshold(f,22.6,3.15)
}

export function build(k) {
  mainHall(k)
  xueyuan(k)
  service(k)
  parcel(k)
}
