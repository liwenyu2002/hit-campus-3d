import * as T from 'three'
import { riverAxis } from './water.js'

const scale = 1.84
const occupied = new WeakMap()

// Retain the footprints only while this particular campus is being assembled.
// A tree crown can overhang the pavement but must clear walls and streetlights.
function plantingMap() {
  const tiles = new Map()
  const key = (i,j) => i * 8192 + j
  const tile = x => Math.floor(x/24)
  function reserve(x,z,w,d,yaw=0,hard=true) {
    const c=Math.cos(yaw), s=Math.sin(yaw)
    const rx=(Math.abs(c*w)+Math.abs(s*d))*.5+7
    const rz=(Math.abs(s*w)+Math.abs(c*d))*.5+7
    const item={x,z,w:w*.5,d:d*.5,c,s,hard}
    for(let i=tile(x-rx); i<=tile(x+rx); ++i) {
      for(let j=tile(z-rz); j<=tile(z+rz); ++j) {
        const id=key(i,j)
        if (!tiles.has(id)) tiles.set(id,[])
        tiles.get(id).push(item)
      }
    }
  }
  function line(a,b,w,hard=false) {
    const dx=b[0]-a[0], dz=b[1]-a[1]
    reserve(a[0]+dx/2,a[1]+dz/2,Math.hypot(dx,dz)+w,w,-Math.atan2(dz,dx),hard)
  }
  function free(x,z,radius,clearance=1.3) {
    const near=tiles.get(key(tile(x),tile(z)))
    if (!near) return true
    for (const p of near) {
      const dx=x-p.x, dz=z-p.z, padding=p.hard?radius:clearance
      if (Math.abs(dx*p.c-dz*p.s)<p.w+padding && Math.abs(dx*p.s+dz*p.c)<p.d+padding) return false
    }
    return true
  }
  return {reserve,line,free}
}

export function trackSites(k) {
  const sites=plantingMap()
  const {reserve,line}=sites
  // Do not change the underlying kit or any of its renderer state.
  const wrapped=Object.create(k)
  const watch=(name,record)=>Object.defineProperty(wrapped,name,{value:(...args)=>{
    record(...args)
    return k[name](...args)
  }})
  watch('road',(points,w)=>{
    if (w<.65) return
    for(let i=1;i<points.length;++i) line(points[i-1],points[i],w)
  })
  watch('tree',(x,z)=>reserve(x,z,4,4))
  watch('lamp',(x,z)=>reserve(x,z,.35,.35))
  watch('block',(x,z,w,d,lo,hi,yaw)=>{if(lo<17) reserve(x,z,w,d,yaw)})
  watch('floor',(x,z,w,d,top,yaw)=>{if(top<15) reserve(x,z,w,d,yaw,false)})
  watch('box',(x,y,z,w,h,d,color,yaw)=>{
    if(y-h*.5<16 && Math.max(w,d)>1.5 && y+h*.5>=0) reserve(x,z,w,d,yaw,h>.25)
  })
  watch('sign',(text,x,y,z,w,h,yaw)=>{if (y<18) reserve(x,z,w,1.4,yaw)})
  watch('stop',(name,p,t)=>{
    if(p[1]<16) {
      const a=[p[0],p[2]], f=Math.min(1,35/(Math.hypot(t[0]-p[0],t[2]-p[2])||1))
      line(a,[p[0]+(t[0]-p[0])*f,p[2]+(t[2]-p[2])*f],3,true)
    }
  })
  occupied.set(wrapped,sites)
  return wrapped
}

// Use one coloured mesh for all groundcover. Each floret is a folded pair of
// bracts, each lanceolate leaf has a distinct midrib and a shaded underside.
function borders(k,rand) {
  const vertices=[], colors=[], indices=[], tone=new T.Color()
  function blade(x,y,z,a,length,rise,width,tint) {
    const c=Math.cos(a), s=Math.sin(a), i=vertices.length/3
    const u=x+c*length*.46, v=z+s*length*.46, h=y+rise*.76
    vertices.push(x,y,z,u-width*s,h,v+width*c,u,h+width*.8,v,u+width*s,h,v-width*c,
      x+c*length,y+rise,z+s*length)
    tone.set(tint)
    for (const t of [.4,.85,1.2,.65,1]) colors.push(t*tone.r,t*tone.g,t*tone.b)
    indices.push(i,i+1,i+2,i,i+2,i+3,i+1,i+4,i+2,i+2,i+4,i+3)
  }
  function flowers(x,z,size,hue) {
    const y=k.h(x,z)+.035
    for(let j=0;j<12;j++) {
      const a=j*2.4, r=size*(.35+rand()*.65)
      blade(x,y,z,a,r,size*(.3+rand()*.6),.155*size,j%2?'#689139':'#3e7334')
    }
    for(let j=0;j<6;j++){
      const a=rand()*6.28, dx=Math.cos(a)*size*.36, dz=Math.sin(a)*size*.36
      const h=size*(.6+rand()*.44)
      blade(x,y,z,a,size*.36,h,.043*size,'#6b8a37')
      for(let l=0;l<3;l++) blade(x+dx,y+h,z+dz,a+l*2.094,.18*size,.13*size,.085*size,l===1?'#ffbccb':hue)
    }
  }
  function finish() {
    if(!vertices.length) return
    const shape=new T.BufferGeometry()
    shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    shape.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    shape.setIndex(indices)
    shape.computeVertexNormals()
    const m=new T.Mesh(shape,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
    m.name='荔园 / 簕杜鹃与花境'
    k.mesh(m)
  }
  return {flowers,finish}
}

function gardens(k,plant,flowers,reserve) {
  function plaque(text,x,z,angle=0) {
    const y=k.h(x,z)
    for(const d of [-.68,.68]) k.cyl(x+Math.cos(angle)*d,y+.53,z-Math.sin(angle)*d,.045,.045,1.06,'#5e5543',6)
    k.sign(text,x,y+.94,z,1.9,.48,angle,'#fff4d7','#1f5a53')
    k.block(x,z,1.9,.22,y,y+1.15,angle)
  }

  // The plaza grove was planted in March 2024. The number of trees is
  // documented, but species by row and exact trunk positions are inferred.
  const px=610*scale, pz=661*scale
  reserve(px,pz,21,15)
  for(let i=-1;i<=1;i++) for(let j=0;j<4;j++) {
    const x=px+(j-1.5)*4.7+.36*i, z=pz+4.4*i
    plant(x,z,3.8+.41*Math.cos(i+j))
    k.cyl(x,k.h(x,z)+.035,z,.8,.82,.08,'#82674d',12)
  }
  plaque('卓越青年林',px,pz+6.6)

  // “Under the trees”, in front of the east gallery of canteen four.
  // Three light tree-shaped structures connect independent canopy rings.
  const x=475*scale, z=664*scale, y=k.h(x,z)
  reserve(x,z,8,16)
  k.box(x,y+.005,z,8,.14,15.2,'#d7c8b3')
  k.floor(x,z,8,15.2,y+.075)
  for(const s of [-1,0,1]) {
    const a=x+(s?-.95:1.04), b=z+s*4.68
    const h=y+3.46+.24*s
    k.cyl(a,y+1.06,b,.115,.18,2.1,'#a87149',8)
    k.block(a,b,.42,.42,y,y+2.4)
    function tip(j) {
      const t=j*Math.PI/6
      return [a+2.55*Math.cos(t),h+.23*Math.cos(3*t),b+2.55*Math.sin(t)]
    }
    for(let j=0;j<12;j++) {
      k.beam([a,y+1.96,b],tip(j),.068,'#b17f53',6)
      k.beam(tip(j),tip(j+1),.072,'#e1bd87',6)
    }
    const treeX=x+(s?2.54:-2.54)
    plant(treeX,b,7.6)
    for(let i=0;i<4;i++) flowers(treeX+(i-1.5)*.51,b-.65,.66,'#bb2768')
  }
  for(let i=0;i<3;i++) {
    const a=x-(2.27+.61*i), height=.23+.19*i
    k.box(a,y+height/2,z+4.78,.62,height,3.8,'#b4a08c')
    k.box(a,y+height+.026,z+4.78,.616,.052,3.8,'#b27a4d')
    k.floor(a,z+4.78,.62,3.8,y+height+.052)
  }
  plaque('在树下',x,z+7.13)

  // The serpentine blue concrete feature by canteen one follows a continuous
  // curve, leaving the approach to both the north and west doors unobstructed.
  const bx=289*scale, bz=590*scale, by=k.h(bx,bz)
  reserve(bx,bz,11,14)
  const at=t=>[bx+1.44*Math.sin(t*.66),bz+t]
  for(let i=0;i<24;i++) {
    const [u,v]=at(i/2-6), [a,b]=at((i+1)/2-6)
    const yaw=-Math.atan2(b-v,a-u), len=Math.hypot(a-u,b-v)+.09
    const mx=(u+a)/2, mz=(v+b)/2
    k.box(mx,by+.235,mz,len,.47,.69,'#195789',yaw)
    k.box(mx,by+.484,mz,len,.035,.68,'#4e95bf',yaw)
    k.block(mx,mz,len,.69,by,by+.5,yaw)
    if(i%2===0) flowers(u-1.14,v,.85,'#d13a7e')
  }
  plant(bx-3.5,bz-3.4,8)
  plant(bx-3.7,bz+4.4,9)
  plaque('蓝飘带',bx-1,bz+6.55)

  const gx=282*scale, gz=586*scale
  reserve(gx,gz,10,10)
  for (let i=0;i<32;i++) {
    const a=i*.19635, r=3+Math.sin(3*a)*.75
    if(i%8) flowers(gx+Math.cos(a)*r,gz+Math.sin(a)*r,.82,i%2?'#d34482':'#f68157')
  }
  plant(gx,gz,7.3)
  plaque('悠然见荔园',gx,gz+4.2)
}

export function build(k) {
  let state=23662
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  const {reserve,free}=occupied.get(k)||plantingMap()
  const {flowers,finish}=borders(k,rand)
  function plant(x,z,h,type='leaf') {
    k.tree(x,z,h,type)
    reserve(x,z,h*.46,h*.46)
  }
  gardens(k,plant,flowers,reserve)
  // Keep the track, pitches, and central lawns open, including in aerial views.
  for(const [x,z,w,d] of [[199,522,62,94],[260,487,37,28],[378,464,38,28],[596,656,30,20]])
    reserve(x*scale,z*scale,w*scale,d*scale)
  // The lychee garden follows the triangular parcel south of building A.
  for(let j=0;j<12;j++) {
    const z=493+7.3*j
    for(let i=0;i<17;i++) {
      const x=246+6.85*i+rand()*2.2
      if(z>522+(x-234)*.53-5 || (x>307 && z<508+(x-318)*.52)) continue
      const a=x*scale, b=(z+rand()*2.8)*scale
      if(free(a,b,4.1)) plant(a,b,6.8+3.6*rand())
    }
  }

  // Curbs are sampled in site-map units, crowns and spacings in metres.
  // Values are candidate rows only. Intersections, doors and lamps cut them.
  const streets=[
    [14,0,[[155,402],[453,410],[673,326],[770,328]]],
    [16,0,[[153,413],[153,572]]],
    [7,0,[[188,424],[356,426]]],
    [7,0,[[165,466],[318,466]]],
    [7,0,[[318,426],[318,500],[333,500],[361,515],[365,529],[435,489]]],
    [8,0,[[234,412],[234,523],[358,589],[330,640]]],
    [11,1,[[413,398],[413,431],[435,489],[518,523],[649,477]]],
    [8,1,[[518,523],[517,570],[510,610],[481,644],[481,710]]],
    [10,0,[[580,504],[593,541],[624,593],[672,632],[736,690],[774,745]]],
    [12,1,[[153,572],[175,572],[341,659],[347,675],[347,710],[583,710],[655,765]]],
    [9,0,[[358,589],[435,550],[508,528]]]
  ]
  let hedges=0
  for(const [setback,palm,points] of streets) {
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1], dx=points[i][0]-x,dz=points[i][1]-z
      const distance=Math.hypot(dx,dz), u=dx/distance,v=dz/distance
      const n=Math.floor(distance*scale/(palm?15:16))
      for(const side of [-1,1]) for(let j=1;j<n;j++){
        const a=(x+dx*j/n)*scale-side*v*setback, b=(z+dz*j/n)*scale+side*u*setback
        if(Math.abs(b-riverAxis(a))<41 || !free(a,b,4.65,1.5) || k.h(a,b)<-.05) continue
        plant(a,b,palm?10.3+rand()*2:7.8+rand()*2.8,palm?'palm':'leaf')
        if(hedges<27 && rand()<.135) {
          const hue=rand()<.6?'#c73b72':'#df6255'
          for(let c=-2;c<=2;c++) flowers(a+u*c*.84,b+v*c*.84,.78+rand()*.22,hue)
          ++hedges
        }
      }
    }
  }
  // Irregular evergreen clumps on the slopes east of the H courtyard.
  // Leave the saddle clear and use the same road/trunk masks as in town.
  for(const [cx,cz,rx,rz,count] of [
    [678,558,27,42,45], [704,606,38,33,51], [752,566,52,48,66],
    [803,521,47,51,60], [699,487,28,41,38], [764,632,46,19,32]
  ]) {
    for(let i=0;i<count;i++) {
      const t=rand()*6.283, r=Math.sqrt(rand())
      const x=(cx+Math.cos(t)*rx*r)*scale, z=(cz+Math.sin(t)*rz*r)*scale
      if(!free(x,z,5.6,3)) continue
      plant(x,z,9.3+rand()*5.4)
    }
  }
  // North of the river, plant from the survey footprint masks, including
  // both sports grounds, the water, the open-air courts and view corridors.
  for(const [x,z,w,d] of [[326,255,86,76],[894,246,64,43],[204,294,57,100],[1019,259,57,100],
    [265,315,41,26],[1067,277,41,26],[911,549,92,103]])
    reserve(x*scale,z*scale,w*scale,d*scale)
  for(const [cx,cz,rx,rz,count] of [
    [797,238,62,34,258],[867,231,20,28,44],[941,235,54,76,108],[665,244,34,43,52],
    [313,255,71,68,337],[429,286,62,68,155],[548,243,79,59,114],[206,186,52,54,93],
    [498,458,68,57,76],[889,473,63,59,80],[935,587,104,89,143],[1043,582,57,68,85],
    [650,395,104,45,95],[621,544,67,46,89],[814,408,52,82,73]
  ])for(let i=0;i<count;i++){
    const a=6.28*rand(),r=Math.sqrt(rand())
    const x=(cx+Math.cos(a)*rx*r)*scale,z=(cz+Math.sin(a)*rz*r)*scale
    if(!free(x,z,3.84,2.3)||Math.abs(z-riverAxis(x))<47||k.h(x,z)<-.05)continue
    plant(x,z,5.4+rand()*6.2,rand()<.085?'palm':'leaf')
    if(rand()<.24)flowers(x,z,.92,rand()<.4?'#ca758e':'#d99b58')
  }
  finish()
  woodland(k,free,rand)
  occupied.delete(k)
}

// Distant slopes use clumps of overlapping evergreen crowns. A continuous
// density field breaks the edges into fingers of woodland and grassy gaps.
// Share one crown and bole geometry across independently culled stands.
function woodland(k,free,rand) {
  const pos=[],rgb=[],faces=[],matrix=new T.Matrix4(), tint=new T.Color()
  function vertex(x,y,z,c) {
    pos.push(x,y,z)
    rgb.push(...c)
  }
  vertex(.08,1,-.09,[1.34,1.34,1.18])
  const n=6
  for(let i=0;i<n;i++) {
    const a=2*Math.PI*i/n, r=.8+rand()*.31
    vertex(r*Math.cos(a),.58+.18*rand(),r*Math.sin(a),[.79,.88,.81])
    vertex(.74*r*Math.cos(a+.18),.32+.14*rand(),.74*r*Math.sin(a+.18),[.4,.51,.5])
    const j=i*2+1,b=(i+1)%n*2+1
    faces.push(0,b,j,j,b,b+1,j,b+1,j+1,j+1,b+1,13)
  }
  vertex(.03,.24,.02,[.27,.33,.31])
  for(let i=0;i<3;i++) {
    const a=i*2.0944
    vertex(.035*Math.cos(a),-.13,.035*Math.sin(a),[.58,.29,.2])
    vertex(.019*Math.cos(a),.37,.019*Math.sin(a),[.85,.49,.3])
    const j=14+i*2,b=14+(i+1)%3*2
    faces.push(j,j+1,b,b,j+1,b+1)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(faces)
  geo.computeVertexNormals()
  const material=new T.MeshLambertMaterial({vertexColors:true})
  const cells=new Map()
  // Bounds in visitor-map units. Coarser northern and southern ridgelines;
  // smaller trees on the slopes between the park and the historic precinct.
  for(const [x0,z0,x1,z1,step,density] of [
    [34,48,1116,121,7.9,.87], [388,121,614,167,8.1,.68],
    [33,401,147,563,7.8,.4], [345,528,515,624,6.1,.42],
    [667,426,851,613,6.8,.72], [856,447,1114,680,9.5,.45],
    [43,848,1102,913,10,.64], [44,608,333,830,9,.48],
    [760,733,1108,841,10.3,.44]
  ]) {
    for(let i=x0;i<x1;i+=step) for(let j=z0;j<z1;j+=step) {
      const u=i+rand()*step,v=j+rand()*step
      if(u>1114||v>914||(Math.abs(u-911)<54&&Math.abs(v-549)<64)) continue
      const x=u*scale,z=v*scale
      const field=.21*Math.sin(u*.081+v*.036)+.19*Math.sin(v*.12-u*.055)+.09*Math.cos(v*.21+u*.16)
      if(rand()>density+field||Math.abs(z-riverAxis(x))<54||!free(x,z,7,5)) continue
      const h=step*(.96+.86*rand()),r=h*(.43+.22*rand())
      if(v<173&&v>104+13*Math.sin(.056*u)+9*rand()||v>390&&v<690&&u>340&&u<855){
        k.tree(x,z,h*.83,rand()<.07?'palm':'leaf')
        continue
      }
      const cell=Math.floor(x/450)+16*Math.floor(z/420)
      if(!cells.has(cell)) cells.set(cell,[])
      const group=cells.get(cell),ground=k.h(x,z)
      group.push([x,ground,z,r,h,field])
      // Offset the silhouette with a shorter companion crown, sharing one batch.
      if(rand()<.74)group.push([x+r*(rand()-.5),ground,z+r*.53,r*.77,h*(.58+rand()*.28),field])
    }
  }
  const hues=[0x426b41,0x577d42,0x426939,0x567d50,0x658842,0x457647]
  const size=new T.Vector3()
  for(const group of cells.values()) {
    const mesh=new T.InstancedMesh(geo,material,group.length)
    mesh.name='大学城 · 远山常绿林'
    group.forEach(([x,y,z,r,h,f],i)=>{
      matrix.makeRotationY(rand()*6.28).scale(size.set(r,h,r*(.79+rand()*.38))).setPosition(x,y,z)
      mesh.setMatrixAt(i,matrix)
      mesh.setColorAt(i,tint.set(hues[Math.floor(rand()*hues.length)]).multiplyScalar(.85+rand()*.3+f*.23))
      k.block(x,z,.4,.4,y-1,y+h*.32)
    })
    mesh.computeBoundingSphere()
    k.mesh(mesh)
  }
}
