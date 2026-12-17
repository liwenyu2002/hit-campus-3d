import * as THREE from 'three'

// The square signs on Mechanical Engineering and the Space Museum use a second,
// perpendicular plaque. Electrical Engineering also names the stop on its face.
const names = {
  '机械楼':'Mechanical Engineering Building', '电机楼':'Electrical Engineering Building',
  '明德楼':'Mingde Building', '理学楼':'Science Building',
  '工大嘉园':'Gongda Jiayuan', '科学园2A栋':'Science Park 2A', '2A栋':'Science Park 2A',
  '航天馆':'Space Museum', '南苑餐厅':'Nanyuan Dining Hall', '保卫处':'Security Office'
}
function stopName(name) {
  return String(name).replace(/\s+/g,'').replace(/[（(].*$/,'').replace(/站$/,'')
    .replace(/^一校区/,'').replace(/^科学园(?=A\d)/,'').replace(/^(A\d+)$/,'$1公寓')
}
function nameAtlas(keys) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 368 + Math.ceil(keys.length / 4) * 160
  const ctx = canvas.getContext('2d'), areas = new Map()
  const face = (key,x,y,w,h,paint) => {
    const pad = 6
    areas.set(key,[(x+pad)/canvas.width,1-(y+h-pad)/canvas.height,
      (w-pad*2)/canvas.width,(h-pad*2)/canvas.height])
    ctx.save()
    const gradient = ctx.createLinearGradient(x,y,x+w*.6,y+h)
    gradient.addColorStop(0,'#e3ebf1')
    gradient.addColorStop(.24,'#fffef7')
    gradient.addColorStop(1,'#f1f3ef')
    ctx.fillStyle = gradient
    ctx.fillRect(x,y,w,h)
    ctx.translate(x+pad,y+pad)
    ctx.scale((w-2*pad)/360,(h-2*pad)/(h===w?360:216))
    paint()
    ctx.restore()
  }
  function print(value,y,size,weight=600,width=318,x=180,alignment='center'){
    ctx.fillStyle='#103e89'
    ctx.font=weight+' '+size+'px CampusSans,CampusSong,Arial, "PingFang SC", "Microsoft YaHei", sans-serif'
    ctx.textAlign=alignment
    ctx.textBaseline='middle'
    ctx.fillText(value,x,y,width)
  }
  function bus(){
    // Normalized, rounded bus pictogram with mirrors, lamps and tyres.
    ctx.fillStyle='#134899'
    ctx.beginPath()
    ctx.moveTo(120,42)
    ctx.bezierCurveTo(120,18,240,18,240,42)
    ctx.lineTo(240,145)
    ctx.quadraticCurveTo(240,157,228,157)
    ctx.lineTo(132,157)
    ctx.quadraticCurveTo(120,157,120,145)
    ctx.closePath()
    ctx.fill()
    const box = (x,y,w,h,r) => {
      ctx.beginPath()
      r = Math.min(r,w/2,h/2)
      ctx.moveTo(x+r,y)
      ctx.arcTo(x+w,y,x+w,y+h,r)
      ctx.arcTo(x+w,y+h,x,y+h,r)
      ctx.arcTo(x,y+h,x,y,r)
      ctx.arcTo(x,y,x+w,y,r)
      ctx.closePath()
      ctx.fill()
    }
    box(110,61,18,28,8)
    box(232,61,18,28,8)
    box(125,142,22,31,11)
    box(213,142,22,31,11)
    ctx.fillStyle='#f9faf6'
    box(152,36,56,12,2)
    box(131,61,98,55,3)
    box(131,131,15,15,8)
    box(214,131,15,15,8)
  }
  face('main',0,0,368,368,()=>{
    ctx.save()
    ctx.translate(-54,-3)
    ctx.scale(1.3,1.3)
    bus()
    ctx.restore()
    print('通勤车站',266,43)
    print('Shuttle Bus Station',310,27)
  })
  face('electric',368,0,368,368,()=>{
    bus()
    print('通勤车站',201,32)
    print('Shuttle Bus Station',231,21)
    ctx.fillRect(43,251,274,4)
    print('电机楼',286,35,700)
    print(names['电机楼'],320,19)
  })
  keys.forEach((key,i)=>face(key,256*(i%4),368+160*Math.floor(i/4),256,160,()=>{
    const hall = key.match(/^(A\d+)公寓$/)
    const en = names[key] || (hall && ('Residence Hall '+hall[1]))
    if (!en) return print(key,108,71,700)
    if (key==='机械楼') {
      print(key,78,74,700,279)
      print('Mechanical Engineering',144,23,650,288,47,'left')
      print('Building',173,23,650,288,47,'left')
    } else {
      print(key,84,72,700,303)
      print(en,153,30,600,306)
    }
  }))
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 4
  return {map,areas}
}

// Manually batch the enamelled steel parts, then the station-specific graphics.
// Local coordinates follow the vehicle, with the carriageway to the left (-X).
export function makeStops(stops) {
  const group = new THREE.Group()
  group.name = '校园巴士站牌'
  if (!stops.length) return group
  const keys = stops.map(s=>stopName(s.name))
  const {map,areas} = nameAtlas([...new Set(keys)])
  const body = {p:[],n:[],c:[],i:[]}, faces = {p:[],n:[],uv:[],i:[]}
  function part(geo,tint,x,y,z,rotY=0,rotZ=0) {
    if (rotY) geo.rotateY(rotY)
    if (rotZ) geo.rotateZ(rotZ)
    geo.translate(x,y,z)
    const base = body.p.length/3, {position,normal} = geo.attributes, col = new THREE.Color(tint)
    body.p.push(...position.array)
    body.n.push(...normal.array)
    for(let i=0;i<position.count;i++) body.c.push(col.r,col.g,col.b)
    if (geo.index) for (const i of geo.index.array) body.i.push(base+i)
    else for (let i=0;i<position.count;i++) body.i.push(base+i)
    geo.dispose()
  }
  const blue=0x164687, enamel=0x143569, steel=0xb1b8bd
  function pipe(y,rt,rb,h,tint,n=16,x=0,z=0,arm=false) {
    part(new THREE.CylinderGeometry(rt,rb,h,n),tint,x,y,z,0,arm?-Math.PI/2:0)
  }
  // Steel foot, four anchors, collar and bracket.
  pipe(.018,.139,.145,.036,0x464e59,24)
  pipe(.046,.131,.135,.021,enamel,24)
  for(const x of [-.072,.072]) for(const z of [-.072,.072]) {
    pipe(.059,.019,.019,.005,0x566575,12,x,z)
    pipe(.068,.012,.014,.015,steel,6,x,z)
  }
  pipe(.078,.068,.079,.044,blue)
  pipe(.112,.056,.068,.024,enamel)
  pipe(1.354,.052,.052,2.462,blue)
  pipe(2.561,.070,.066,.028,enamel)
  pipe(2.347,.020,.020,.14,blue,12,.109,0,true)
  pipe(2.347,.032,.032,.015,enamel,16,.157,0,true)
  const panels = [
    {w:.604,h:.604,d:.176,r:.061,b:.006,edge:.017,x:0,y:2.875,tint:0xb53936},
    {w:.448,h:.276,d:.075,r:.035,b:.004,edge:.012,x:.387,y:2.347,tint:enamel}
  ]
  function outline(w,h,r){
    const a=w/2,b=h/2
    return new THREE.Shape()
      .moveTo(-a+r,-b).lineTo(a-r,-b).quadraticCurveTo(a,-b,a,-b+r)
      .lineTo(a,b-r).quadraticCurveTo(a,b,a-r,b).lineTo(-a+r,b)
      .quadraticCurveTo(-a,b,-a,b-r).lineTo(-a,-b+r).quadraticCurveTo(-a,-b,-a+r,-b)
  }
  for(const [j,q] of panels.entries()) {
    const {w,h,d,r,b,x,y,tint,edge} = q
    const shell = new THREE.ExtrudeGeometry(outline(w-2*b,h-2*b,r-b),{
      depth:d-2*b,curveSegments:4,bevelSegments:2,bevelSize:b,bevelThickness:b
    })
    part(shell.translate(0,0,-d/2+b),tint,x,y,0,j?0:-Math.PI/2)
    q.xy = outline(w-2*edge,h-2*edge,r-edge).getPoints(5)
    if(q.xy[q.xy.length-1].equals(q.xy[0])) q.xy.pop()
  }
  function geom(a){
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(a.p,3))
    g.setAttribute('normal',new THREE.Float32BufferAttribute(a.n,3))
    if(a.c) g.setAttribute('color',new THREE.Float32BufferAttribute(a.c,3))
    if(a.uv) g.setAttribute('uv',new THREE.Float32BufferAttribute(a.uv,2))
    g.setIndex(a.i)
    return g
  }
  const poles = new THREE.InstancedMesh(geom(body),new THREE.MeshStandardMaterial({
    vertexColors:true,metalness:.16,roughness:.39
  }),stops.length)
  poles.name = '校园巴士 · 立柱与烤漆边框'
  poles.castShadow = poles.receiveShadow = true
  const shade = new THREE.RingGeometry(.001,.36,28,12)
  shade.rotateX(-Math.PI/2)
  shade.translate(0,.006,0)
  const rgba=[]
  for(let i=0,p=shade.attributes.position;i<p.count;i++) {
    const r=Math.hypot(p.getX(i),p.getZ(i))
    rgba.push(.009,.014,.024,.46*Math.max(0,1-Math.max(0,r-.109)/.251)**2)
  }
  shade.setAttribute('color',new THREE.Float32BufferAttribute(rgba,4))
  const shadows=new THREE.InstancedMesh(shade,new THREE.MeshBasicMaterial({
    transparent:true,vertexColors:true,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-1
  }),stops.length)
  shadows.name='校园巴士 · 柱脚接触影'
  const matrix=new THREE.Matrix4()
  stops.forEach(({x,z,y=0,yaw=0},i)=>{
    matrix.makeRotationY(yaw).setPosition(x,y,z)
    poles.setMatrixAt(i,matrix)
    shadows.setMatrixAt(i,matrix)
    for(const [j,q] of panels.entries()) {
      const key=j?keys[i]:(keys[i]==='电机楼'?'electric':'main')
      const [u,v,du,dv]=areas.get(key)
      for(const sign of [-1,1]){
        const start=faces.p.length/3
        const normal=new THREE.Vector3(j?0:-sign,0,j?sign:0).transformDirection(matrix)
        const depth=(q.d/2+.0016)*sign
        for(const {x:a,y:b} of q.xy) {
          const p = new THREE.Vector3(q.x+(j?a*sign:-depth),q.y+b,j?depth:a*sign).applyMatrix4(matrix)
          faces.p.push(p.x,p.y,p.z)
          faces.n.push(normal.x,normal.y,normal.z)
          faces.uv.push(u+du*(.5+a/(q.w-2*q.edge)),v+dv*(.5+b/(q.h-2*q.edge)))
        }
        for(let n=1;n<q.xy.length-1;n++) faces.i.push(start,start+n,start+n+1)
      }
    }
  })
  const prints = new THREE.Mesh(geom(faces), new THREE.MeshLambertMaterial({
    map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.085,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
  }))
  prints.name='校园巴士 · 通勤车站与中英文站名'
  for(const item of [poles,shadows,prints]) {
    item.computeBoundingSphere?.()
    group.add(item)
  }
  return group
}
