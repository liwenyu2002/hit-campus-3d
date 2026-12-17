import * as T from 'three'

// Campus plan, upstream from Lishan Road. Round the joins over a short
// reach so the banks, path, cut and water always use the same alignment.
const scale = 1.84
const waterY = -3.55
const lowWalk = -3.08
const x0 = 30 * scale, x1 = 1120 * scale
function elbow(t) {
  return t < -15 ? 0 : t > 15 ? t : (t + 15) ** 2 / 60
}
export function riverAxis(x) {
  const u = x / scale
  return scale * (371 + (u - 60) * (2/392)
    + (-84/217 - 2/392) * elbow(u - 452)
    + (2/102 + 84/217) * elbow(u - 669)
    + (59/165 - 2/102) * elbow(u - 771)
    + (4/215 - 59/165) * elbow(u - 936))
}

export function riverBed(x,z) {
  if (z < 480 || z > 740) return 0
  const d = Math.abs(z-riverAxis(x))
  if (d >= 40) return 0
  if (d > 30) return lowWalk * (40-d) / 10
  if (d >= 20) return lowWalk
  return lowWalk - Math.min(1,(20-d)/3.2) * (6 + lowWalk)
}

export function ripples() {
  // Tileable capillary slopes, mip-filtered to avoid sparkling in flight.
  const n=128, h=new Float32Array(n*n)
  for(let i=0;i<14;i++){
    const u=(i*17)%19-9, v=(i*5)%27+4
    for(let j=0;j<n;j++) for(let l=0;l<n;l++)
      h[j*n+l] += Math.sin((u*l+v*j)*2*Math.PI/n+i*7.37)/v
  }
  const bytes=new Uint8ClampedArray(n*n*4)
  for(let j=0;j<n;j++) for(let i=0;i<n;i++){
    const at=j*n+i
    bytes[4*at]=128+92*(h[(i+1)%n+j*n]-h[at])
    bytes[4*at+1]=128+95*(h[i+(j+1)%n*n]-h[at])
    bytes[4*at+2]=245
    bytes[4*at+3]=255
  }
  const map=new T.DataTexture(new Uint8Array(bytes.buffer),n,n)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.needsUpdate=true
  return map
}

// Continuous ruled strips. Each cross-section entry gives the lateral
// offset, level and linear-light tint. Banks face the water on either side.
function ribbon(k,side,profile,material,name) {
  const pos=[], uv=[], color=[], index=[]
  const n=Math.ceil((x1-x0)/5), w=profile.length
  const tint=new T.Color()
  for(let i=0;i<=n;i++){
    const x=x0+i*(x1-x0)/n, z=riverAxis(x)
    for(let j=0;j<w;j++){
      const [d,y,paint]=profile[j]
      pos.push(x,y,z+side*d)
      uv.push(x/14,d/8)
      const shade=1+.039*Math.cos(x*.17)+.055*Math.cos(x*.049)
      tint.set(paint).multiplyScalar(shade)
      color.push(tint.r,tint.g,tint.b)
      if(!i || !j) continue
      const a=i*w+j
      if(side>0) index.push(a-w-1,a-w,a,a-w-1,a,a-1)
      else index.push(a-w-1,a,a-w,a-w-1,a-1,a)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  g.setIndex(index)
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,material)
  mesh.receiveShadow=true
  mesh.name=name
  if(material.normalMap) mesh.onBeforeRender=()=>{
    const time=performance.now()*.001
    material.normalMap.offset.set((time/63)%1,(time/470)%1)
  }
  k.mesh(mesh)
}

function channel(k) {
  const map=ripples()
  const surface=new T.MeshPhongMaterial({
    vertexColors:true,normalMap:map,normalScale:new T.Vector2(.29,.33),
    specular:0x9eb9be,shininess:62
  })
  ribbon(k,1,[
    [-21,waterY,'#406655'],[-16,waterY,'#47786e'],[-9,waterY,'#44797d'],
    [0,waterY,'#55878c'],[9,waterY,'#4c8386'],[16,waterY,'#45736b'],[21,waterY,'#3b5f54']
  ],surface,'大沙河 · 水面')
  const stone=new T.MeshLambertMaterial({vertexColors:true})
  for(const s of [-1,1]){
    ribbon(k,s,[
      [18.75,-4.75,'#454e48'],[19.3,-3.47,'#646356'],[19.46,-3.14,'#968e78'],
      [19.46,-3.0,'#cfc7ad'],[20.38,-3.0,'#d1c7b1'],[20.45,-3.47,'#998e78']
    ],stone,'大沙河 · 护岸')
    // Keep the 2 km level paths in a single strip on each bank. Cutting
    // three paint layers into every ground triangle costs much more here.
    const paint=s>0?'#ab6551':'#a7a493', kerb='#d8ceb6', line='#efe5cb'
    const top=lowWalk+.09
    ribbon(k,s,[
      [23.38,-3.23,'#887f73'],[23.4,top,kerb],[23.58,top,kerb],
      [23.61,top,paint],[26.93,top,paint],[26.96,top,line],
      [27.04,top,line],[27.07,top,paint],[28.39,top,paint],
      [28.42,top,kerb],[28.60,top,kerb],[28.62,-3.23,'#887f73']
    ],stone,'大沙河 · 滨水步道')
  }
  // The below-grade barrier keeps walkers on the towpath without blocking
  // a crossing on the road decks or the elevated library link.
  const m=110
  for(let i=0;i<m;i++){
    const x=x0+i*(x1-x0)/m, X=x0+(i+1)*(x1-x0)/m
    const z=riverAxis(x), Z=riverAxis(X), yaw=-Math.atan2(Z-z,X-x)
    k.block((x+X)/2,(z+Z)/2,Math.hypot(X-x,Z-z)+1.4,39.6*Math.cos(yaw),-7,-2.16,yaw)
  }
}

export function crossing(k,u,width) {
  const x=u*scale, z=riverAxis(x), length=72*scale, span=84
  const edge=width/2+2.55, deck=.08
  const box=(dx,y,dz,w,h,d,c)=>k.box(x+dx,y,z+dz,w,h,d,c)
  // Two lanes of sidewalk continue at a low kerb onto the asphalt approaches.
  box(0,-.34,0,width+5.6,.6,span,'#bdb9ac')
  box(0,.015,0,width,.13,length,'#5e6465')
  k.floor(x,z,width,length,deck)
  box(0,.088,0,.15,.016,span,'#efc768')
  for(const s of [-1,1]){
    box(s*(width/2+1.4),.045,0,2.8,.31,span,'#d1c9b9')
    k.floor(x+s*(width/2+1.4),z,2.8,span,.2)
    box(s*(width/2-.45),.09,0,.12,.02,span,'#f4f1d8')
    if(width>15) for(let d=-39;d<=39;d+=8)
      box(s*width*.25,.09,d,.12,.02,3.8,'#ede7d4')
    box(s*edge,.29,0,.38,.2,span,'#aaa89c')
    box(s*edge,1.34,0,.15,.105,span,'#526467')
    for(const h of [.59,.83,1.06])
      box(s*edge,h,0,.047,.045,span,'#a5afaa')
    for(let d=-42;d<=42;d+=3)
      box(s*edge,.8,d,.105,1.06,.105,'#647374')
    k.block(x+s*edge,z,.36,span,.1,1.42)
    box(s*(edge-.45),-.43,0,.48,.65,span,'#dedace')
    for(const d of [-33,33]){
      box(s*(edge-.4),2.79,d,.146,5.2,.146,'#607376')
      box(s*(edge-.75),5.41,d,1,.13,.36,'#445e60')
      box(s*(edge-.79),5.33,d,.86,.04,.32,'#fcf3c6')
    }
    const p=s*12
    box(0,-1.04,p,width+4,.67,2.05,'#b0b0a7')
    for(const dx of [-width*.35,width*.35]){
      k.cyl(x+dx,-3.764,z+p,.85,.85,5.08,'#aeaa9c',10)
      k.cyl(x+dx,-1.78,z+p,1.63,.85,.99,'#bdb8ae',10)
      k.cyl(x+dx,-3.56,z+p,1.02,1.02,.37,'#747f74',10)
    }
  }
  for(const dx of [-.36,-.12,.12,.36])
    box(dx*width,-.8,0,.64,.48,span,'#8e938f')
  if(width>15) k.sign('丽山桥',x+edge+.26,-.33,z,4.2,.82,Math.PI/2,'#efe7cb','#545c5b')
}

function riparianPlants(k,rand){
  // Sparse clumps of emergent blades. A single cutout-free triangle batch
  // remains legible from the bank and costs one draw even in distant views.
  const p=[], c=[], tint=new T.Color()
  for(const s of [-1,1]) for(let i=0;i<64;i++){
    const x=(43+rand()*1050)*scale
    if(nearBridge(x)) continue
    for(let j=0;j<42;j++){
      const a=x+rand()*5.6, b=riverAxis(a)+s*(18.88-rand()*1.03)
      const h=.55+rand()*.91, dx=rand()-.5, dz=rand()-.5
      const r=.024+rand()*.045
      p.push(a-r,waterY-.15,b-r,a+dx*h,waterY+h,b+dz*h,a+r,waterY-.15,b+r)
      tint.set(rand()>.74?'#aab457':'#70843a')
      for(const f of [.6,1.35,.58]) c.push(tint.r*f,tint.g*f,tint.b*f)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(c,3))
  g.computeVertexNormals()
  const clumps=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  clumps.name='大沙河 · 水际草丛'
  k.mesh(clumps)
}

function nearBridge(x) {
  const u=x/scale
  return Math.abs(u-153)<13 || Math.abs(u-413)<10 || Math.abs(u-671)<9 || Math.abs(u-843)<16 || (u>502 && u<608)
}

// Low, stepped reading garden. The two shorter stair runs follow the
// same grade as the seating and allow access to the upper walk.
function terrace(k) {
  const x=269*scale,z=riverAxis(x)
  const shelf=(dx,d,top,width,depth,paint)=>{
    k.box(x+dx,top-.32,z+d,width,.64,depth,paint)
    k.floor(x+dx,z+d,width,depth,top)
  }
  for(let i=0;i<6;i++) {
    const y=lowWalk+(i+1)*(-lowWalk/6)+.09
    const d=30+(i+.5)*10/6
    shelf(0,d,y,15,10/6,'#cec6b6')
    for(let j=0;j<3;j++)
      k.box(x,y+.036,z+d-.62+j*.17,14.4,.072,.15,'#aa774e')
    for(const s of [-1,1]) for(let j=0;j<3;j++){
      const step=y-(2-j)*(-lowWalk/18)
      shelf(s*8.6,d+(j-1)*10/18,step,2.2,10/18,'#c7c2b9')
    }
  }
  shelf(0,41.9,.09,19.4,3.8,'#d7cdb5')
  for(const dx of [-8.7,-2.9,2.9,8.7]){
    k.box(x+dx,1.56,z+43.26,.15,3,.18,'#586662')
    k.block(x+dx,z+43.26,.19,.2,0,3.1)
    k.beam([x+dx,1.9,z+43.26],[x+dx,3.02,z+40.71],.072,'#566263')
    k.box(x+dx,3.11,z+42,.15,.22,4,'#586662')
  }
  for(let j=0;j<14;j++)
    k.box(x,3.31,z+40+j*.3,19.2,.19,.145,'#b08155')
}

function garden(k) {
  let seed=180
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  riparianPlants(k,rand)
  const links=[184,235,323,378,452,639,780,958]
  for(const s of [-1,1]){
    for(let u=43;u<1115;u+=6+rand()*5){
      const x=u*scale
      if(nearBridge(x)) continue
      if(s>0 && (Math.abs(u-269)<9 || links.some(v=>Math.abs(u-v-11)<7))) continue
      const z=riverAxis(x)+s*(33+rand()*5.5)
      k.tree(x,z,6+rand()*5,rand()<.13?'palm':'leaf')
    }
    for(let u=70;u<1085;u+=31){
      const x=scale*u
      if(nearBridge(x)) continue
      if(s>0 && (Math.abs(u-269)<6 || links.some(v=>Math.abs(u-v-4)<4))) continue
      k.lamp(x,riverAxis(x)+s*29.55,3.75)
    }
  }
  // Ramps cut diagonally up the sloping bank towards Xueyuan Boulevard.
  for(const u of links){
    const x=u*scale
    const access=[0,12,25,32].map((d,i)=>[x+d,riverAxis(x+d)+[27.5,31,37,44][i]])
    k.road(access,3.3,'#ccc0a7',.048)
  }
  for(const u of [216,249,293,365,442]){
    const x=u*scale, z=riverAxis(x)+21.7
    const timber='#ad7541', rail='#57605b'
    for(const dx of [-.72,.72]){
      k.box(x+dx,-2.862,z,.12,.48,.58,rail)
      k.box(x+dx,-2.56,z+.31,.08,.91,.08,rail)
    }
    for(const dz of [-.19,0,.19]) k.box(x,-2.59,z+dz,2,.07,.155,timber)
    for(const y of [-2.4,-2.2]) k.box(x,y,z+.29,2,.158,.067,timber)
    k.block(x,z,2,.8,-3.2,-2.08)
  }
  terrace(k)
  const x=243*scale,z=riverAxis(x)+29.6
  k.box(x,-2.07,z,2.91,2.06,.25,'#36534d')
  k.box(x,-1.02,z,2.98,.075,.28,'#bda577')
  k.sign('大沙河生态长廊',x,-1.6,z-.14,2.55,.47,Math.PI,'#fff6d8')
  k.sign('学院之道',x,-2.17,z-.14,1.52,.32,Math.PI,'#c9e6d1')
  k.block(x,z,2.96,.29,-3.15,-.97)
}

export function build(k) {
  channel(k)
  crossing(k,153,22)
  crossing(k,413,12)
  garden(k)
  const x=235*scale,z=riverAxis(x)
  k.stop('大沙河 · 学院之道',[x,-1.39,z+26],[x+56,-1.96,z+11],
    '沿学苑大道北侧的滨水步道向东走，前方是跨河图书馆。河宽、护岸断面与植物位置按校图和公开景观资料估算。')
}
