import * as T from 'three'

// Map anchors are pixels. The offsets within each installation are metres.
function frame(k, u, v, yaw) {
  const x = u * 1.84, z = v * 1.84, y = k.h(x, z)
  const c = Math.cos(yaw), s = Math.sin(yaw)
  const point = (a,b,d) => [x+c*a+s*d, y+b, z-s*a+c*d]
  const box = (a,b,d,w,h,l,col) => k.box(...point(a,b,d),w,h,l,col,yaw)
  const sign = (t,a,b,d,w,h,col,back=false) => k.sign(t,...point(a,b,d),w,h,yaw+(back?Math.PI:0),col)
  const block = (a,d,w,l,b,h) => {
    const [X,,Z] = point(a,0,d)
    k.block(X,Z,w,l,y+b,y+h,yaw)
  }
  const mesh = (g,m,a=0,b=0,d=0) => {
    const o = new T.Mesh(g,m)
    o.position.set(...point(a,b,d))
    o.rotation.y = yaw
    o.castShadow = o.receiveShadow = true
    k.mesh(o)
  }
  const floor = (a,d,w,l,b) => {
    const [X,,Z] = point(a,b,d)
    k.floor(X,Z,w,l,y+b,yaw)
  }
  return {point,box,sign,block,mesh,floor}
}

// The elongated pale bands of 海浪花 follow a slightly folded vein.
function granite() {
  const w = 768, h = 160, bytes = new Uint8Array(4*w*h)
  let seed = 20200522
  const rand = () => (seed = Math.imul(1664525,seed)+1013904223>>>0)/4294967296
  const layers = Array.from({length:256},()=>rand()-.5)
  for (let j=0;j<h;j++) for (let i=0;i<w;i++) {
    const t = j+.063*i+3.4*Math.sin(i*.039+j*.066)+2.5*Math.sin(i*.014-j*.033)+rand()*1.9
    const light = 156+layers[Math.floor(t)&255]*32+12*Math.sin(t*.47)+9*Math.cos(t*.17)+(rand()-.5)*68
    const n = (i+w*j)*4
    bytes[n]=light+9
    bytes[n+1]=light+4
    bytes[n+2]=light
    bytes[n+3]=255
  }
  const tex = new T.DataTexture(bytes,w,h)
  tex.colorSpace = T.SRGBColorSpace
  tex.generateMipmaps = true
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.magFilter = T.LinearFilter
  tex.needsUpdate = true
  return new T.MeshStandardMaterial({map:tex,roughness:.72})
}

function motto(k) {
  const {point,box,block,sign,mesh} = frame(k,550,624,Math.atan2(60,43))
  // Photographs of the inauguration show a lawn with two runs of
  // stepping stones. Cut the grass into the plaza before placing the treads.
  const ground=(x,z)=>{const [a,,b]=point(x,0,z);return [a,b]}
  k.road([ground(-13,2.15),ground(13,2.15)],12.6,null,.078)
  const colors=['#c2bcae','#b4afa6','#c9c3b8','#bbb6ae']
  for(let j=-18;j<=18;j++){
    const t=j*.687
    box(t,.009,3.28+.002*j*j,.58,.078,1.84,colors[(j+20)%4])
  }
  for(let j=0;j<7;j++)box(.06*(j%2),.009,4.62+j*.692,1.88,.079,.588,colors[j%4])
  for(const side of [-1,1]){
    for(const [t,d,h] of [[8.94,-.65,8.5],[12.21,5.06,6.7],[7.54,-3.1,6.9]])
      k.tree(...ground(side*t,d),h+(side>0?.6:0))
    for(let j=0;j<14;j++){
      const a=side*(6.6+.44*j),d=-1.54+.34*Math.cos(j*1.77)
      k.ball(...point(a,.3,d),.49,.4+.16*Math.cos(j*3.17),.6,j%3?'#476537':'#627334')
    }
  }
  const pole=(a,b,r)=>k.beam(point(...a),point(...b),r,'#e4e4d9')
  pole([7.33,0,1.8],[7.33,4.83,1.8],.067)
  pole([7.33,4.8,1.8],[7.33,5.26,2.23],.064)
  pole([7.33,5.26,2.21],[7.33,5.26,2.95],.049)
  box(7.33,5.22,3.12,.27,.112,.72,'#b9c0bb')
  box(7.33,5.157,3.16,.215,.026,.57,'#fff8e7')
  block(7.33,1.8,.16,.16,0,4.9)
  // Straight polished faces with irregular bush-hammered edges and a restrained bevel.
  const path = new T.Shape()
  path.moveTo(-5.83,.045)
  for (const [x,y] of [[5.87,.045],[6,.41],[5.98,.93],[6.005,1.36],[5.93,2.1],
    [5.74,2.28],[5.12,2.36],[4.43,2.33],[3.56,2.41],[2.5,2.39],[1.84,2.455],
    [.97,2.37],[-.16,2.41],[-1.42,2.35],[-2.81,2.4],[-3.14,2.34],[-4.32,2.38],
    [-5.62,2.31],[-5.91,2.14],[-6.005,1.62],[-5.935,1.36],[-5.975,.47]]) path.lineTo(x,y)
  path.closePath()
  const slab = new T.ExtrudeGeometry(path,{depth:.46,bevelThickness:.045,bevelSize:.045,bevelSegments:2})
  const {position,uv} = slab.attributes
  for (let i=0;i<position.count;i++) uv.setXY(i,.5+position.getX(i)/12.1,position.getY(i)/2.5)
  mesh(slab,granite(),0,-.015,-.23)
  block(0,0,12.06,.58,-.08,2.55)
  sign('规 格 严 格    功 夫 到 家',0,1.31,.296,10.36,1.2,'#ac1618')
  sign('哈 工 大 精 神',0,1.78,-.296,3.8,.55,'#932e21',true)
  sign('爱 国    求 是    团 结    奋 进',0,.98,-.296,7.36,.63,'#932e21',true)
  k.stop('活动中心 · 校训石',point(-3.4,1.78,10.6),point(0,1.26,0),
    '校训石在百年校庆前落成，海浪花花岗岩长12.1米、高2.5米。草缝石板和树列参照落成照。石纹、校训笔迹与背面题字为近似重绘。')
}

function capsule(k) {
  const {point,box,block,sign,mesh} = frame(k,596,656,Math.atan2(60,43))
  const bronze = '#856343', gold = '#c99c5a'
  box(0,.07,0,3.71,.23,2.47,'#777c7d')
  box(0,.24,0,3.44,.15,2.22,'#363e42')
  block(0,0,3.56,2.32,-.05,2.52)
  // Two gently cambered fore-edges, spine and engraved leaves of an open book.
  const pages = new T.MeshStandardMaterial({color:'#dbc79d',metalness:.16,roughness:.43})
  for (const side of [-1,1]) {
    const p = new T.Shape()
    p.moveTo(0,.33)
    p.lineTo(side*1.65,.33)
    p.lineTo(side*1.65,.68)
    p.bezierCurveTo(side*1.12,.73,side*.73,1.02,0,.68)
    p.closePath()
    mesh(new T.ExtrudeGeometry(p,{depth:2,bevelThickness:.02,bevelSize:.02,bevelSegments:2}),pages,0,0,-1)
    box(side*.845,.346,0,1.68,.09,2.13,bronze)
    for (let i=0;i<4;i++) box(side*.84,.426+i*.052,1.022,1.61,.011,.012,'#aa8e69')
    for (let j=0;j<7;j++) {
      const t = .16+j*.08, f = 1-t
      const a = side*(1.65*f*f*f+3*1.12*t*f*f+3*.73*t*t*f)
      const b = .68*f*f*f+3*.73*t*f*f+3*1.02*t*t*f+.68*t*t*t+.022
      box(a,b,.14,.018,.014,1.22-(j%3)*.07,bronze)
    }
  }
  box(0,.53,1.05,.11,.44,.05,bronze)
  box(0,.43,1.123,1.52,.38,.09,'#513f2a')
  sign('时光胶囊   2020 — 2035',0,.43,1.178,1.35,.17,'#f5ddb1')
  // The faceted diamond sits in a small metal cradle.
  k.cyl(...point(0,.84,0),.35,.26,.25,gold,12)
  const facets=[], colours=[]
  const palette=['#abc5cf','#e5ece4','#92b3c2','#f6e2b9','#d7ecf2','#6991a0']
  const ring=(r,h,i)=>[r*Math.sin(i*Math.PI/6),h,r*Math.cos(i*Math.PI/6)]
  function facet(a,b,c,shade) {
    const rgb = new T.Color(palette[shade%palette.length]).toArray()
    facets.push(...a,...b,...c)
    colours.push(...rgb,...rgb,...rgb)
  }
  for (let i=0;i<12;i++) {
    const a=ring(.96,1.9,i), b=ring(.96,1.9,i+1)
    const p=ring(.51,2.4,i+.5), q=ring(.51,2.4,i+1.5)
    facet([0,.66,0],b,a,5*i+2)
    facet(a,b,p,5*i+3)
    facet(b,q,p,i+2)
    facet(p,q,[0,2.4,0],4)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(facets,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  g.computeVertexNormals()
  mesh(g,new T.MeshStandardMaterial({vertexColors:true,metalness:.16,roughness:.21,side:T.DoubleSide}))
}

const steel = '#8b9899', enamel = '#e6e5dc', blue = '#164674'
const paving = '#b7b6ac', edge = '#8d908b', shadow = '#46565b'

// The road centre and the pedestrian approach remain open on both sides.
function entrance(k, u, v, yaw, name, modern) {
  const {point,box,block,sign,floor} = frame(k,u,v,yaw)
  const hand = modern ? 1 : -1
  const w = modern ? 14.8 : 12.4
  const wall = -hand*(7+w/2)
  const pier = 7.3*hand
  const hall = 10.1*hand
  const kiosk = 13*hand
  const shade = modern ? '#d5d4cb' : '#656964'
  const ink = modern ? '#9a2222' : '#f1d9a7'
  const roof = modern ? 4.26 : 3.78

  // Jointed stonework, projecting coping and inset lettering.
  box(wall,.02,0,w+.52,.42,1.64,shadow)
  box(wall,.28,0,w+.36,.16,1.38,edge)
  box(wall,1.49,0,w,2.29,.89,shade)
  block(wall,0,w+.44,1.54,-.22,2.72)
  box(wall,2.662,0,w+.18,.09,1.02,edge)
  box(wall,2.724,0,w+.26,.035,1.09,enamel)
  for(let i=1;i<8;i++) box(wall+w*(i/8-.5),1.5,.447,.016,2.28,.012,edge)
  for(const y of [.64,2.26]) box(wall,y,.446,w,.012,.014,edge)
  sign('哈尔滨工业大学（深圳）',wall,1.69,.483,w-.92,1.12,ink)
  sign('HARBIN INSTITUTE OF TECHNOLOGY, SHENZHEN',wall,1.018,.483,w-1.6,.37,modern?blue:enamel)
  box(wall,.13,1.16,w+.52,.37,.87,'#625f55')
  box(wall,.22,1.64,w+.58,.32,.115,'#92897a')
  block(wall,1.19,w+.52,1.05,-.08,.42)
  for(let i=0;i<24;i++) {
    const x = wall+(i/23-.5)*(w-.2)
    k.ball(...point(x,.43,1.17),.46,.24,.397,['#3b6738','#507736','#466636'][i%3])
    if(i%3!==0) k.ball(...point(x+.139,.61,1.25),.167,.098,.172,i%4?'#c73d69':'#f38865')
  }
  // Slim columns, layered soffit, beams and rain channels over the footpath.
  box(hall,.006,0,10.12,.2,9.3,paving)
  floor(hall,0,10.12,9.3,.106)
  for (let i=-3;i<=3;i++) box(hall,.109,i*1.25,10.12,.008,.026,edge)
  for (let i=-3;i<=3;i++) box(hall+1.25*i,.111,0,.026,.008,9.3,edge)
  box(hall,roof-.19,0,10.86,.19,7.36,'#a4a297')
  box(hall,roof+.1,0,11.02,.46,7.52,enamel)
  box(hall,roof+.36,0,11.18,.065,7.61,steel)
  box(hall,roof+.407,0,10.76,.055,7.24,'#858983')
  block(hall,0,11.02,7.52,roof-.285,roof+.44)
  for(const s of [-1,1]) {
    const z = s*2.52
    for(const a of [hand*5.48,hand*14.64]) {
      box(a,roof*.5-.09,z,.32,roof-.16,.52,enamel)
      box(a,.32,z,.415,.43,.615,steel)
      block(a,z,.415,.615,.05,roof)
    }
    box(hall,roof-.34,z,9.68,.22,.21,steel)
    box(hall,roof-.3,3.35*s,9.98,.042,.083,'#fff1c8')
    for(let i=0;i<10;i++) box(hall-4.5+i,roof+.106,s*3.767,.018,.397,.012,steel)
    for(let i=0;i<7;i++) box(hall,roof-.302,s*(.25+i*.281),9.12,.054,.072,'#c7af91')
  }
  box(hall,roof+.11,3.788,4.7,.45,.054,blue)
  sign(name,hall,roof+.1,3.84,3.52,.403,'#fffdf3')

  // Recessed glass pavilion. The pedestrian route to its side is 5.5 m wide.
  box(kiosk,.57,-.3,3.35,1.12,4,enamel)
  box(kiosk,1.97,-.3,3.19,1.74,3.84,'#486976')
  box(kiosk,2.99,-.3,3.39,.31,4.04,edge)
  box(kiosk,3.21,-.3,3.86,.14,4.56,enamel)
  block(kiosk,-.3,3.39,4.04,0,3.28)
  for(const s of [-1,1]) {
    for(let i=-2;i<=2;i++) {
      box(kiosk+.801*i,1.97,-.3+1.943*s,.067,1.79,.084,steel)
      box(kiosk+1.618*s,1.97,-.3+.967*i,.079,1.79,.067,steel)
    }
    box(kiosk,2.46,-.3+1.967*s,3.28,.062,.054,steel)
    box(kiosk+1.64*s,2.46,-.3,.05,.062,3.95,steel)
  }
  box(kiosk,1.105,1.763,3.55,.105,.36,'#555d59')
  box(kiosk,.66,1.735,2.26,.4,.06,blue)
  sign('校园服务',kiosk,.66,1.78,1.81,.32,'#fffdf5')
  // A line of polished steel bollards flanks the pedestrian entrance.
  for(const z of [-3.35,3.35]) for(const x of [hand*5.5,pier,hand*10.48]) {
    k.cyl(...point(x,.517,z),.086,.092,.82,steel,10)
    k.cyl(...point(x,.796,z),.088,.089,.059,'#efd28a',10)
    k.cyl(...point(x,.954,z),.042,.088,.054,enamel,10)
    block(x,z,.186,.186,.101,.98)
  }
  for(const signSide of [-1,1]) {
    const x = signSide*5.06
    box(x,.104,0,.25,.238,5.1,edge)
    floor(x,0,.25,5.1,.223)
  }
  if(modern) k.stop(name+' · 新校区',point(-8.1,2.51,25),point(-3.3,2.95,0),
    '平山二路一侧通往新校区教学楼群。入口位置参照校园导览，雨棚与校名墙按街道尺度估绘。')
}

function roadside(k,u,v,yaw,town) {
  const {box,sign,block,point} = frame(k,u,v,yaw)
  const w=town?15.6:9.75, h=town?3.46:2.22
  box(0,.085,0,w+.5,.43,1.95,edge)
  box(0,h/2+.24,0,w,h,.84,town?'#9b6950':'#d9d5c9')
  box(0,h+.297,0,w+.14,.12,.98,'#a5a198')
  block(0,0,w+.38,1.78,-.13,h+.35)
  sign(town?'深 圳 大 学 城':'哈尔滨工业大学（深圳）',0,h*.64+.22,.453,w-1,h*.43,town?'#f9e3b8':blue)
  sign(town?'UNIVERSITY TOWN OF SHENZHEN':'北 门',0,h*.31+.23,.453,town?11:1.55,h*.158,town?'#ffebca':blue)
  for (const side of [-1,1]) {
    for(let i=0;i<5;i++) {
      const x=side*(w*.5+.35+i*.28)
      box(x,h*.38,0,.145,h*.82-i*.1,.57,steel)
    }
    block(side*(w*.5+.9),0,1.3,.65,0,h*.82)
    for(let j=0;j<4;j++) k.ball(...point(side*(w*.5+.47+j*.41),.37,.59),.64,.52,.52,'#50783c')
  }
}

export function build(k) {
  entrance(k,481,701,0,'平山二路门',true)
  entrance(k,262,609,-Math.atan2(87,166),'平山一路门',false)
  roadside(k,225,416,Math.PI,false)
  roadside(k,721,762,Math.atan2(84,156),true)
  motto(k)
  capsule(k)
}
