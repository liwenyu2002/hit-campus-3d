import * as T from 'three'

// Central axis, south to north. See docs/威海校区.md for references.
// The gate's two rows of columns mark the ends of three vaulted passages.
const gateZ=376.5, starZ=740, stoneZ=245
const sides=[-1,1], pi=Math.PI, tau=2*pi
const lime='#f9efd6', cornice='#fff6e3', yellow='#eac78d', ochre='#b39067'
const bronze='#b87b32', iron='#354047', paving='#c6beb0'

// Keep the mouldings, flutes and other unusual profiles in one draw per landmark.
function masonry(k,name) {
  const pos=[],rgb=[],idx=[],tint=new T.Color()
  function quad(a,b,c,d,color) {
    const n=pos.length/3
    pos.push(...a,...b,...c,...d)
    tint.set(color)
    for(let i=0;i<4;i++) rgb.push(tint.r,tint.g,tint.b)
    idx.push(n,n+1,n+2,n,n+2,n+3)
  }
  function finish() {
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
    mesh.name=name
    mesh.castShadow=mesh.receiveShadow=true
    k.mesh(mesh)
  }
  return {quad,finish}
}

function southGate(k) {
  const z=gateZ, base=k.h(0,z), {quad,finish}=masonry(k,'南校门 · 柱槽、拱腹与线脚')
  const box=(x,y,d,w,h,l,c)=>k.box(x,base+y,z+d,w,h,l,c)
  // Recessed main arch and the smaller side arches have separate spring lines.
  function vault(cx,half,spring,rise) {
    const here=(i,offset=0)=>{
      const u=i/18-1
      return [cx+half*u,base+spring+rise*(1-u*u)+offset]
    }
    const p=(i,t,d)=>[...here(i,t),z+d]
    const end=(i,d)=>[here(i)[0],base+8,z+d]
    for(let i=0;i<36;i++) {
      const j=i+1
      quad(p(i,0,-2.36),p(j,0,-2.36),p(j,0,2.36),p(i,0,2.36),'#d0bfa1')
      for(const s of sides) {
        const d=2.36*s
        quad(p(i,0,d),p(j,0,d),end(j,d),end(i,d),yellow)
        for(const [a,b,lip,c] of [[0,.085,.18,cornice],[.085,.27,.12,lime],[.27,.33,.16,cornice]]){
          const t=d+s*lip
          quad(p(i,a,t),p(j,a,t),p(j,b,t),p(i,b,t),c)
          quad(p(i,a,d),p(j,a,d),p(j,a,t),p(i,a,t),'#bcaa8f')
          quad(p(i,b,d),p(j,b,d),p(j,b,t),p(i,b,t),lime)
        }
      }
    }
  }
  vault(0,5.75,5.26,2.24)
  for(const s of sides) vault(s*8.95,3.2,5.26,1.34)
  box(0,9.76,0,25.25,3.52,4.72,yellow)
  for(const [y,w,h,d,c] of [[11.42,25.7,.16,5.12,lime],[11.54,25.92,.1,5.24,ochre],
    [11.69,26.26,.2,5.54,lime],[11.86,26.65,.14,5.81,cornice],
    [12.13,25.9,.4,5.1,yellow],[12.38,26.14,.12,5.34,lime]]) box(0,y,0,w,h,d,c)
  box(0,12.453,0,25.42,.035,4.64,'#bdb3a3')
  for(const s of sides) {
    box(s*12.39,6.63,0,.49,2.74,4.72,yellow)
    for(const x of [s*12.15,s*5.75]){
      // Bases are independent, leaving an open side-to-side path between rows.
      for(const face of sides){
        const d=face*2.35
        const ring=(y,top,bot,h,c)=>k.cyl(x,base+y,z+d,top,bot,h,c,24)
        box(x,.15,d,1.63,.65,1.63,'#958b7e')
        box(x,.58,d,1.48,.21,1.48,lime)
        ring(.73,.7,.74,.12,'#d3c3a9')
        ring(.84,.6,.7,.1,cornice)
        // Incised channels taper gently towards the capital.
        function flute(i,y,r){
          const a=tau*i/72
          r-=[0,0,.043,.043][i%4]
          return [x+Math.cos(a)*r,base+y,z+d+Math.sin(a)*r]
        }
        for(let i=0;i<72;i++)quad(flute(i,.88,.59),flute(i+1,.88,.59),flute(i+1,4.77,.53),flute(i,4.77,.53),
          [cornice,lime,'#d3c7ac',lime][i%4])
        ring(4.79,.58,.56,.11,lime)
        ring(4.9,.66,.54,.12,'#d9cdb5')
        ring(5.01,.71,.64,.12,cornice)
        box(x,5.17,d,1.58,.22,1.58,lime)
        k.block(x,z+d,1.58,1.58,base-.5,base+5.25)
        // Plain engaged shafts on the attic wall.
        ring(8.27,.505,.53,6.02,lime)
        ring(5.42,.53,.62,.18,cornice)
        ring(11.25,.67,.5,.24,cornice)
        box(x,11.38,d,1.35,.14,1.35,lime)
      }
    }
    for(const f of sides){
      const d=2.36*f
      for(let j=-1;j<=1;j++){
        const x=8.95*s+1.52*j
        box(x,8.85,d+f*.08,1.08,3.11,.16,lime)
        box(x,8.85,d+f*.17,.86,2.9,.03,'#ae9067')
        box(x,8.8,d+f*.19,.79,2.8,.028,'#dfba80')
        box(x,10.93,d+f*.14,.55,.49,.28,cornice)
      }
      box(0,9.65,d+f*.12,10.36,2.81,.24,'#c6af8a')
      box(0,9.69,d+f*.2,10.27,2.7,.24,cornice)
      box(0,9.68,d+f*.32,9.98,2.41,.03,'#f1e7d2')
    }
  }
  // The regional atlas uses the original seven brush-letter outlines.
  k.sign('哈爾濱工業大學',0,base+9.68,z+2.747,9.92,2.1,0,'#bc7f1a')
  box(5.75,2.93,2.99,.53,3.55,.14,'#5b402c')
  box(5.75,2.93,3.08,.46,3.46,.06,cornice)
  k.sign('哈爾濱工業大學',5.75,base+2.93,z+3.13,.446,3.29,0,'#352621')
  for(let i=-5;i<=5;i++){
    const x=i*2.35,h=i?2.16:3.26
    k.cyl(x,base+12.47+h/2,z+2.06,.025,.048,h,'#9b948b',8)
    k.ball(x,base+12.47+h,z+2.06,.063,.078,.063,bronze)
  }
  // The lanterns hang at four points on the curved soffit.
  for(const x of [-3.6,-1.2,1.2,3.6]){
    const y=7.5-2.24*(x/5.75)**2
    const cyl=(t,r,h,c)=>k.cyl(x,base+y+t,z+1.82,r,r,h,c,12)
    cyl(-.17,.019,.4,iron)
    k.ball(x,base+y-.72,z+1.82,.48,.42,.48,'#c6261a')
    for(const t of [-1.12,-.32])cyl(t,.193,.085,'#db9a2c')
    cyl(-1.3,.085,.31,'#af2618')
    cyl(-1.18,.075,.09,'#f6c052')
  }
  for(const s of sides){
    // Wrought-iron leaves folded back beside the inner piers.
    const x=4.88*s
    for(const y of [.27,.63,2.26])box(x,y,0,.075,.073,4.16,iron)
    for(let i=0;i<=16;i++){
      const d=(i-8)*.255,h=2.31+.51*(1-(d/2.1)**2)
      box(x,h/2+.11,d,.042,h-.18,.042,iron)
      k.cyl(x,base+h+.05,z+d,.003,.065,.16,iron,6)
    }
    k.block(x,z,.12,4.18,base,base+2.85)
    gatehouse(k,quad,s,base)
  }
  gateLanes(k,z,base)
  finish()
}

// Keep both side arches and the centreline walk open. Reflective stripes,
// finials and the feet of the movable rail are separate, non-coplanar parts.
function gateLanes(k,z,base){
  const white='#eeeee6', yellow='#ebac26', blue='#285282', black='#303636'
  const box=(x,y,d,w,h,l,c)=>k.box(x,base+y,z+d,w,h,l,c)
  const x=-.69
  for(let i=0;i<=5;i++){
    const d=3.85+i*1.92
    box(x,.136,d,.44,.21,.41,black)
    box(x,.234,d,.38,.076,.35,yellow)
    box(x,.654,d,.091,.916,.094,white)
    box(x,.866,d,.108,.148,.11,blue)
    k.ball(x,base+1.143,z+d,.069,.083,.069,white)
    if(i===5)break
    for(const y of [.335,.958])box(x,y,d+.96,.064,.066,1.88,white)
    for(let n=1;n<=11;n++)box(x,.65,d+.16*n,.03,.6,.034,white)
  }
  k.block(x,z+8.64,.31,10,.02+base,1.19+base)
  for(const s of sides){
    const a=s*4.46
    box(a,.19,3.7,.59,.32,.86,black)
    box(a,.79,3.7,.43,1.17,.51,yellow)
    box(a,1.257,3.7,.45,.173,.53,black)
    box(a,1.29,4.006,.257,.137,.1,'#969f9c')
    k.block(a,z+3.7,.57,.8,base,base+1.44)
    // One arm open to incoming traffic, one horizontal with a pedestrian gap.
    const slope=s<0?1.31:0
    const tip=t=>[a-s*t*Math.cos(slope),base+1.268+t*Math.sin(slope),z+3.733]
    k.beam(tip(.05),tip(3.1),.052,white,8)
    for(let n=0;n<6;n++){
      const t=.37+n*.48
      k.beam(tip(t),tip(t+.19),.057,'#bc3733',8)
    }
    if(s>0)k.block(a-1.54,z+3.73,3.12,.14,base+1.19,base+1.34)
    const p=s*6.57
    for(const f of sides)box(p+f*.46,.87,5.32,.053,1.7,.065,'#8b979b')
    box(p,1.54,5.32,1.17,1.2,.092,white)
    box(p,1.54,5.38,1.121,1.126,.05,blue)
    k.sign('↑',p,1.76+base,z+5.413,.43,.56,0,white)
    k.sign('人行通道',p,1.238+base,z+5.413,1.051,.311,0,white)
    k.block(p,z+5.32,1.17,.14,base,base+2.14)
    k.road([[x+.14*s,z+13.72],[.15*s,411]],.105,yellow,.069)
    for(let j=0;j<4;j++)k.road([[s*4.67,z+9+j*5],[s*4.67,z+11.35+j*5]],.13,white,.065)
  }
}

function gatehouse(k,quad,s,base) {
  const z=gateZ
  const box=(x,y,d,w,h,l,c)=>k.box(x*s,base+y,z+d,w,h,l,c)
  box(16.6,2.03,0,7.44,4.74,6.78,yellow)
  k.block(16.6*s,z,7.44,6.78,base-.5,base+4.72)
  for(const [y,h,w,d,c] of [[.33,.65,7.68,6.93,'#9b9080'],[.73,.14,7.79,7,lime],
    [3.76,.11,7.6,6.94,lime],[4.13,.09,7.74,7,lime],[4.34,.14,7.94,7.14,ochre],
    [4.5,.18,8.13,7.55,cornice],[4.71,.26,7.71,7.04,yellow],[4.9,.13,7.92,7.23,lime]])box(16.6,y,0,w,h,d,c)
  for(const f of sides){
    for(const x of [15.05,18.16]){
      box(x,2.09,3.43*f,1.41,2.25,.11,cornice)
      box(x,3.26,3.52*f,1.69,.13,.26,cornice)
      k.windows(x*s,base+2.12,z+3.53*f,1.21,2.06,1,1,f>0?0:pi,'#385468',.975,.96)
      const point=(i,r)=>[x*s+Math.cos(i*pi/16)*r,base+3.31+Math.sin(i*pi/16)*r*.73,z+f*3.48]
      for(let i=0;i<16;i++)quad(point(i,.52),point(i,.71),point(i+1,.71),point(i+1,.52),cornice)
    }
  }
  // Open side colonnades lead to the perimeter wall.
  box(30.06,3.62,0,19.65,.38,2.3,yellow)
  box(30.06,3.88,0,19.94,.18,2.65,cornice)
  for(let i=0;i<5;i++){
    const x=23.79+i*3.91
    box(x,1.53,0,.74,3.85,.94,yellow)
    box(x,.36,0,1.02,.87,1.17,'#988d7f')
    box(x,3.34,0,1.03,.22,1.18,cornice)
    k.block(x*s,z,1.02,1.17,base-.55,base+3.65)
  }
}

// Five-Lotus red granite, small dark mica grains and pale quartz inclusions.
function granite() {
  const size=128, bytes=new Uint8ClampedArray(size*size*4)
  let seed=69
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  for(let n=0;n<bytes.length;n+=4) {
    const tone=rand(), speck=tone<.037?-78:tone>.91?32:0
    const l=speck+rand()*39-19, rose=rand()*11-5
    bytes.set([209+l+rose,181+l-rose,164+l,255],n)
  }
  const map=new T.DataTexture(new Uint8Array(bytes.buffer),size,size)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.colorSpace=T.SRGBColorSpace
  map.needsUpdate=true
  return map
}

function motto(k) {
  const z=stoneZ, base=k.h(0,z)
  const strip=(x,d,w,len,c,y)=>k.road([[x,z+d-len/2],[x,z+d+len/2]],w,c,y)
  strip(0,0,26,26,'#b3aba1',.066)
  strip(0,0,21.7,23.5,'#cfc7bc',.071)
  for(const s of sides){
    strip(s*10.47,0,.18,22.94,'#938d85',.08)
    strip(0,s*11.38,20.8,.18,'#938d85',.08)
    for(const d of [-9,9]){
      k.tree(11.82*s,z+d,7.8)
      k.lamp(11.72*s,z+d*.52,4.7)
    }
  }
  k.box(0,base+.095,z,12.76,.39,1.94,'#8e8073')
  k.box(0,base+.34,z,12.43,.12,1.55,'#c7ae99')
  // Nominal stone dimensions 12 x 2.2 x 1 m including the bevel.
  const rock=new T.Shape()
  const profile=[[-5.78,.07],[-5.92,.17],[-5.93,.89],[-5.81,1.72],[-5.53,1.94],
    [-4.56,2.01],[-3.09,2.11],[-1.21,2.07],[.21,2.08],[1.3,2.13],
    [2.85,2.07],[3.57,2.12],[5.23,1.98],[5.67,1.88],[5.93,1.41],[5.89,.34],[5.68,.07]]
  rock.moveTo(...profile[0])
  for(const [x,y] of profile.slice(1))rock.lineTo(x,y)
  rock.closePath()
  const geo=new T.ExtrudeGeometry(rock,{depth:.86,bevelThickness:.07,bevelSize:.07,bevelSegments:2})
  const slab=new T.Mesh(geo,new T.MeshLambertMaterial({map:granite()}))
  slab.position.set(0,base+.4,z-.43)
  const graniteMap=slab.material.map
  slab.material.addEventListener('dispose',()=>graniteMap.dispose())
  slab.name='校训石 · 五莲红花岗岩'
  slab.castShadow=slab.receiveShadow=true
  k.mesh(slab)
  k.block(0,z,12.3,1.45,base-.5,base+2.6)
  k.sign('规格严格　功夫到家',0,base+1.51,z+.518,10.58,1.32,0,'#b21e1a')
  const rows=['铭记责任，竭诚奉献的爱国精神','求真务实，崇尚科学的求是精神',
    '海纳百川，协作攻关的团结精神','自强不息，开拓创新的奋进精神']
  k.sign(rows.join('\n'),0,base+1.48,z-.525,6.63,1.61,pi,'#85332a')
}

// Plants in the long central reservation share one low-poly mesh. The leaves
// of the boulevard trees use the region's standard instanced canopy.
function shrubs(k) {
  const {quad,finish}=masonry(k,'哈工大路 · 丁香、地被与花境')
  function clump(x,y,z,rx,ry,rz,c){
    const p=(a,r,t)=>[x+Math.cos(a*pi/4)*rx*r,y+t*ry,z+Math.sin(a*pi/4)*rz*r]
    const lo=new T.Color(c).multiplyScalar(.69)
    for(let i=0;i<8;i++){
      const m=(n)=>p(n,.91+.08*Math.sin(16*(n%8)+x+z),.53+.12*Math.sin(5*(n%8)+z))
      const top=(n)=>p(n,.34,1+.08*Math.cos(3*(n%8)+x))
      quad(p(i,.68,0),p(i+1,.68,0),m(i+1),m(i),lo)
      quad(m(i),m(i+1),top(i+1),top(i),c)
      if(i%2===0)quad(top(i),top(i+1),top(i+2),[x,y+ry*1.12,z],c)
    }
  }
  return {clump,finish}
}

function star(k,clump) {
  const z=starZ, base=k.h(0,z), {quad,finish}=masonry(k,'哈工大星 · 立环与星轨')
  const r=4.65, cy=base+2.31+r
  // The aperture sits just below the outside circle's centre. Each pair of
  // narrow steps in this radial section casts a line across the gold face.
  const section=[
    [4.65,.45,'#ad7224'],[4.59,.53,'#ffdb6b'],[4.41,.53,'#ebac3d'],
    [4.37,.495,'#9b6821'],[4.33,.53,'#f1bc49'],[4.19,.53,'#f6c559'],
    [4.16,.5,'#915518'],[4.11,.53,'#dea035'],[3.18,.53,'#ecb33e'],
    [3.13,.554,'#ffe184'],[3.04,.554,'#df9f31'],[2.95,.49,'#ac7523']
  ]
  function ring(t,radius,depth) {
    return [radius*Math.cos(t),cy+radius*Math.sin(t)-.21*(r-radius),z+depth]
  }
  for(let i=0;i<96;i++){
    const a=tau*i/96,b=tau*(i+1)/96
    quad(ring(a,r,-.45),ring(b,r,-.45),ring(b,r,.45),ring(a,r,.45),'#c58926')
    quad(ring(a,2.95,.49),ring(b,2.95,.49),ring(b,2.95,-.49),ring(a,2.95,-.49),'#b57b26')
    for(const s of sides)for(let j=1;j<section.length;j++){
      const [u,v]=section[j-1], [w,d,c]=section[j]
      quad(ring(a,u,v*s),ring(b,u,v*s),ring(b,w,d*s),ring(a,w,d*s),c)
    }
  }
  for(let i=0;i<26;i++){
    const t=pi/2+.065+i*.056
    for(const edge of [3.33,3.98])quad(ring(t,edge,.548),ring(t+.027,3.66,.548),
      ring(t+.043,3.66,.548),ring(t+.016,edge,.548),'#9f6b25')
  }
  finish()
  const planet=new T.Mesh(new T.SphereGeometry(.965,32,20),new T.MeshPhongMaterial({
    color:'#f3b33a',specular:'#ffecb3',shininess:25}))
  planet.position.set(1.32,cy-2.6,z+.53)
  planet.name='哈工大星'
  planet.castShadow=true
  k.mesh(planet)
  // Recessed plinth and curved flower border at the end of the median.
  k.cyl(0,base+.09,z,5.63,5.66,.4,'#887e70',48)
  k.cyl(0,base+.325,z,5.59,5.59,.09,'#dbd3bc',48)
  k.cyl(0,base+.4,z,5.33,5.38,.08,'#594e41',48)
  for(const s of sides)k.box(2.61*s,base+1.36,z,1.2,1.89,2.86,'#cfc3ae')
  k.box(0,base+.61,z,6.56,.36,3.18,'#d7cdbf')
  k.box(0,base+2.18,z,6.61,.39,3.19,'#ded4bf')
  k.box(0,base+2.39,z,6.73,.11,3.29,lime)
  // A set of short tangent collision boxes approximates the round edging.
  for(let i=0;i<16;i++){
    const a=i*tau/16
    k.block(4.89*Math.sin(a),z+4.89*Math.cos(a),2.21,1.48,base-.6,base+1.2,a)
  }
  for(let i=0;i<40;i++){
    const a=i*tau/40
    if(Math.cos(a)>.58)continue
    clump(4.69*Math.sin(a),base+.38,z+4.69*Math.cos(a),.66,.55,.69,i%3?'#597a32':'#6d903e')
    clump(4.89*Math.sin(a),base+.8,z+4.89*Math.cos(a),.38,.31,.4,i%2?'#e1a31e':'#ffce32')
  }
  // Red name and English subtitle are read from Wenhua West Road.
  k.box(0,base+.91,z+4.46,8.48,1.27,.39,'#e1d7bc')
  k.block(0,z+4.46,8.48,.39,base,base+1.54)
  k.sign('哈爾濱工業大學',0,base+1.08,z+4.69,8.14,1.03,0,'#bd251c')
  k.sign('HARBIN INSTITUTE OF TECHNOLOGY',0,base+.525,z+4.69,7.94,.27,0,'#a92320')
}

// A small selection of dates for the roadside gallery. These panels are
// original illustrations, not copies of the campus's outdoor displays.
function gallery(k) {
  const events=[
    [1985,'威海建校','从松花江畔来到黄海之滨'],
    [2002,'校区主楼竣工','主楼塔尖高 88.8 米'],
    [2013,'校训石揭幕','五莲红花岗岩，重约 69 吨'],
    [2020,'哈工大星落成','金色圆环代表小行星的轨道']
  ]
  const pos=[],uv=[],idx=[]
  let ctx
  if(typeof document!=='undefined'){
    const c=document.createElement('canvas')
    c.width=1024
    c.height=682
    ctx=c.getContext('2d')
    ctx.scale(c.width/1536,c.height/1024)
  }
  events.forEach(([year,title,body],i)=>{
    const u=i%2, v=Math.floor(i/2)
    if(ctx) {
      ctx.save()
      ctx.translate(u*768,v*512)
      ctx.fillStyle='#efe8d6'
      ctx.fillRect(0,0,768,512)
      ctx.fillStyle='#224760'
      ctx.fillRect(0,0,768,70)
      ctx.font='bold 34px CampusSans,CampusSong,sans-serif'
      ctx.fillStyle='#ffecc3'
      ctx.fillText('哈工大路   /   校史长廊',36,49)
      ctx.fillStyle='#a14035'
      ctx.font='bold 144px serif'
      ctx.fillText(year,34,234)
      ctx.fillStyle='#214964'
      ctx.font='62px CampusBrush,CampusSans,STKaiti,KaiTi,serif'
      ctx.fillText(title,36,345)
      ctx.font='36px CampusSans,CampusSong,sans-serif'
      ctx.fillText(body,39,443)
      ctx.fillStyle=ctx.strokeStyle='#c19f61'
      if(i===3){
        ctx.lineWidth=28
        ctx.beginPath()
        ctx.arc(583,221,104,0,tau)
        ctx.stroke()
        ctx.beginPath()
        ctx.arc(617,281,28,0,tau)
        ctx.fill()
        ctx.fillRect(515,337,136,18)
      } else if (i===2) {
        ctx.fillRect(401,203,330,74)
        ctx.font='32px CampusBrush,CampusSans,STKaiti,KaiTi,serif'
        ctx.fillStyle='#9e392a'
        ctx.fillText('规格严格 功夫到家',431,252)
      } else {
        for(let j=-5;j<=5;j++){
          const h=93+Math.max(3-Math.abs(j),0)*30+(j===0?37:0)
          ctx.fillRect(576+j*28,335-h,26,h)
          for(let d=9;d<h;d+=14)ctx.clearRect(582+j*28,335-d,14,7)
        }
        ctx.fillRect(587,80,3,68)
      }
      ctx.restore()
    }
    for(const s of sides) {
      const x=18.41*s,z=450+i*74,y=k.h(x,z)
      k.box(x,y+1.62,z,.23,1.98,3.18,'#2c4955')
      k.box(x,y+2.72,z,.72,.24,3.77,'#536770')
      k.box(x,y+2.59,z,.76,.048,3.82,'#bc9961')
      for(const d of sides) k.box(x,y+1.24,z+d*1.62,.26,2.77,.18,'#4e585c')
      k.block(x,z,.35,3.5,y-.4,y+2.85)
      const n=pos.length/3, a=x-s*.13
      pos.push(a,y+.71,z-s*1.5,a,y+.71,z+s*1.5,a,y+2.53,z+s*1.5,a,y+2.53,z-s*1.5)
      const l=u*.5+.002,r=l+.496,b=(1-v)*.5+.002,t=b+.496
      uv.push(l,b,r,b,r,t,l,t)
      idx.push(n,n+1,n+2,n,n+2,n+3)
    }
  })
  if(!ctx)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx)
  g.computeVertexNormals()
  const map=new T.CanvasTexture(ctx.canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const m=new T.Mesh(g,new T.MeshLambertMaterial({map}))
  m.material.addEventListener('dispose',()=>map.dispose())
  m.name='哈工大路 · 校史长廊'
  k.mesh(m)
}

function avenue(k,clump) {
  const asphalt='#575c61', paint='#f0eee3',kerb='#c3bdb3'
  // Main approach, with room for each carriageway to pass the monument.
  const path=[[0,398],[0,698],[.3,710],[1.37,718],[4.12,729],[4.94,736],[4.94,756]]
  k.road([[0,gateZ],[0,702]],17.3,asphalt,.045)
  k.road([[0,702],[0,746]],12,'#739053',.038)
  k.road([[0,746],[0,756]],12,asphalt,.045)
  k.road([[0,346],[0,400]],30,paving,.033)
  k.road([[0,359],[0,393]],46,paving,.037)
  k.road([[0,371],[0,382]],81,paving,.038)
  // Outline and plant the median. Preserve views down the campus axis
  // from the south gate, with gaps for walks across the boulevard.
  for(const [a,b] of [[414,544],[552,694],[702,732]]){
    k.road([[0,a],[0,b]],1.95,kerb,.092)
    k.road([[0,a+.15],[0,b-.15]],1.63,'#69824b',.102)
    for(let i=0,z=a+1.2;z<b-1;z+=2.04,i++){
      const x=.12*Math.sin(z), y=k.h(x,z)+.05
      clump(x,y,z,.77,.71+.17*Math.sin(z),1.29,i%3?'#5c7935':'#687f43')
      if(i%2===0)clump(x+.23*Math.cos(z),y+.63,z,.36,.33,.41,i%4?'#b4a1bf':'#bfa3cd')
    }
  }
  for(const s of sides){
    const strip=(x,w,c,y)=>k.road(path.map(([dx,z])=>[(x+dx)*s,z]),w,c,y)
    strip(4.79,7.79,asphalt,.047)
    strip(1.13,.12,paint,.063)
    strip(8.42,.12,paint,.063)
    strip(8.77,.25,kerb,.084)
    strip(10.03,2.3,'#77914e',.058)
    strip(11.25,.18,kerb,.084)
    strip(12.49,2.37,'#9b6153',.057)
    strip(13.71,.12,kerb,.075)
    strip(15.87,4.27,paving,.058)
    strip(17.92,.17,'#898578',.065)
    for(let z=416;z<695;z+=9){
      if(z>540&&z<554||z>691)continue
      k.road([[4.8*s,z],[4.8*s,z+3.4]],.14,paint,.065)
    }
    k.road([[4.81*s,705],[5.01*s,709]],.14,paint,.065)
    k.road([[9.74*s,732],[9.74*s,748]],.14,paint,.065)
    // Direction arrows at the widened end by Wenhua West Road.
    for(const x of [7.95,11.52]){
      const z=739-s*2
      k.road([[s*x,z+2.35*s],[s*x,z-2.37*s]],.25,paint,.069)
      k.road([[s*x-.62,z-.97*s],[s*x,z-2.45*s],[s*x+.62,z-.97*s]],.34,paint,.069)
    }
    // Double row of plane trees, the outer walk broken up by history panels.
    for(let i=0;i<36;i++){
      const z=405+i*9
      if(Math.abs(z-548)<4||Math.abs(z-698)<4)continue
      const x=10.05+Math.max(0,z-706)*.12
      k.tree(s*x,z,9.3+1.41*Math.cos(i*23+s))
      if(i%3===0)k.lamp(s*11,z+3.7,6.42)
    }
    for(let i=0;i<16;i++){
      const z=419+19*i
      k.tree(s*20.8,z,8.4+1.39*Math.sin(i*12+s))
    }
    // Transition from the gatehouse pedestrian lanes to the separated paths.
    k.road([[16*s,398],[16*s,390],[12*s,384]],4.29,paving,.058)
    k.road([[12.49*s,398],[12.49*s,391],[9*s,383],[9*s,365],[11.3*s,351]],2.33,'#9b6153',.052)
    k.road([[6.35*s,389],[6.35*s,365]],.14,paint,.065)
    for(const d of [-1,1]){
      const x=18.86*s,z=gateZ+d*10.34,y=k.h(x,z)
      k.box(x,y+.21,z,6.91,.54,1.67,'#b0a698')
      k.box(x,y+.49,z,7.11,.12,1.85,'#d7cdb5')
      k.block(x,z,7.11,1.85,y-.33,y+.63)
      for(let j=-6;j<=6;j++){
        clump(x+.504*j,y+.5,z,.45,.48,.77,j%3?'#4f7229':'#759438')
        clump(x+.5*j,y+.82,z+.4*d,.34,.34,.34,j%2?'#f3bb20':'#d76232')
      }
      k.lamp(13.76*s,z,6.05)
      k.tree(24.68*s,z,8.44)
    }
    for(const z of [354,396]){
      k.tree(15.61*s,z,7.88,'pine')
      k.tree(23.86*s,z,9.14)
    }
  }
  // White bars and contiguous footpaths across the median breaks.
  for(const z of [407,548,698]){
    k.road([[-17.85,z],[17.85,z]],4.15,paving,.077)
    k.road([[-8.65,z],[8.65,z]],4.2,asphalt,.083)
    for(let i=-9;i<=9;i++)k.road([[i*.91,z-1.89],[i*.91,z+1.89]],.4,paint,.089)
  }
  gallery(k)
}

export function build(k) {
  const plants=shrubs(k)
  southGate(k)
  motto(k)
  star(k,plants.clump)
  avenue(k,plants.clump)
  plants.finish()
  k.stop('南校门',[1.9,k.h(1.9,402)+2.27,402],[0,k.h(0,gateZ)+6.14,gateZ],
    '穿过三孔拱门，沿中轴可步行至校训石和主楼。门楼柱距和檐高按校区航拍与正面照片估算。')
  k.stop('哈工大星',[2.7,k.h(2.7,755)+2.29,755],[0,k.h(0,starZ)+5.48,starZ],
    '这座金色星轨于2020年在哈工大路南端揭幕。路长约384米，环径和花坛尺寸据照片估算。')
}
