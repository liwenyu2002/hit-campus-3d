// Survey control points in each map's own frame. Each open chain ends at
// a gate, a retained wall, a road or a river crossing. See docs/校园围墙.md.
// © OpenStreetMap contributors (ODbL), supplemented by the campus plans.
const runs={
 0:[
  // 西大直街. Join the gatehouses and the existing fence behind metro exit 2.
  [123.3,78.7,106,81.2,87,83,74,86.4,-115,86.4,-143,89,-267,84,-266,53],
  [178.7,78.7,199,86.2,267,86.2,320,86.4,354,86.2,372,81.25],
  [392.54,81.4,409,87.4,424,87.6],
  [430,87.6,580,89.2],[588,89.2,691,90,700,80,701,-22],
  [704,-39,705,-324],[702,-342,702,-356,709,-356],
  [725,-356,855,-355,860,-361,839,-576,820,-811],
  [806,-831,758,-824,568,-699],[553,-692,542,-687,480,-675,459,-674,459,-659],
  [459,-646,457,-589,474,-589],
  // 繁荣街、教化街及公司街. Retain the underpass and gallery links.
  [470,-569,443,-570],[427,-570,294,-573],[278,-573,191,-573],
  [179,-563,179,-478],[179,-459,178,-382],[178,-367,179,-267],
  [128,-204,126,-217,-1,-217],[-16,-217,-120,-219],
  [-136,-215,-262,-220,-264,-118],[-264,-103,-266,6],[-266,20,-266,41],
  [-600,50,-600,-152,-729,-154,-733,87,-604,88,-597,82,-597,64],
  // 花园街. Keep both gate passages and the north crossing clear.
  [-752,73,-752,-152,-802,-152],
  [-811,-152,-816,-152,-816,-120,-846,-90,-877,-87,-878,82,-831,82,-831,76.5],
  [-780,76.5,-780,82,-752,82,-752,73]
 ],
 1:[
  // 黄河路两翼、海河路及体育场外沿
  [-38.6,92.8,-49,93,-230,95,-412,82,-426,80,-423,-103,-411,-264,-350,-257.8],
  // Separate the family court entrance from the west gate on 碧水路.
  [-334,-255.8,-227,-242.2,-215,-243.2,-205,-250.6,-193.7,-261.55],
  [-193.7,-279.45,-193,-589,306,-589,308,-13,256,-13,203,-8,205,94,43,93,38.6,92.8]
 ],
 2:[
  // 和兴路. The mint-green panels either side of the main gate are retained.
  [398.47,-336.47,397.4,-341.7],[392,-363,388,-384,302,-306],
  [413.30,-269.55,450,-102],[453,-88,457,-64,374,-35,70,167,-324,431,-353,435,-363,429],
  [-380,419,-388,286],[-389,261,-396,141],[-399,79,-404,-11],
  [-406,-32,-415,-148],[-410,-161,-183,-211],
  [-162,-217,-124,-226,-140,-313,20,-351,36,-282,73,-292,76,-297,158,-317,191,-281,197,-241],
  [217,-236,284,-296]
 ],
 // 东侧的山路在墙外。南门柱廊、北门、东门及西南门在原位置留口。
 wh:[
  [625.45,1138,598,1138,582,1105,544,1105,446,1075,398,1021,370,1006,341,988],[337,974,327.5,957],
  [316.5,948.4,319,913,319,708,312,690,257,680,257,631,290,574,304.7,530.7],
  [309.3,517.7,280,450,287,373,294,326,314,296,342,285,387,287,456,241,490,243,548,278,575,277,589,266],
  [605,278,650,311,685,354,735,425,788,551,798,601,788,646,769,687,752,727],[752,737,754,772,759,791],[763,804,795,915],
  [795,929,838,1085,830,1127,811,1140,693,1140,678.55,1138]
 ],
 // 丽山路、平山一路及二路。大学城内的共享道路和滨水步道保持开放。
 sz:[
  [221.6,416,162,413,161,496,161,552,162,561,176,564,200,576,254.9,605.3],
  [271.4,613.93,324,641,332,646,344,653,353,669,355,683,355,701,469.1,701],
  [490.8,701,579,701],[617,714,648,742,658,754,681,786,717,765],
  [240,414,254,414],[262,414.5,405,417]
 ],
 // 智谷大街、橙泽路、智谷三街、黄灿路。Local metres, OSM way 675381287.
 sim:[
  [198,-142.65,193,-156,191,-320,24,-320,18,-324,-6,-324,-12,-320,-195,-320,-197.65,-128],
  [-197.88,-112,-201,116,-199,200,-194,309,232,310,240,301,211,92,201,-53,200.2,-98]
 ]
}
export function edgeLines(id){
 const yaw=-14*Math.PI/180,c=Math.cos(yaw),s=Math.sin(yaw)
 return runs[id].map(points=>{
  const line=[]
  for(let j=0;j<points.length;j+=2){
   const x=points[j],z=points[j+1]
   line.push(id==='sim'?[c*x+s*z,c*z-s*x]:id==='wh'?[(x-652)*1.5,(z-887)*1.5]:id==='sz'?[x*1.84,z*1.84]:[x,z])
  }
  return line
 })
}

export function boundaryPlan(ctx,id,x,z,scale,width){
 ctx.save()
 ctx.strokeStyle='#95694d'
 ctx.lineJoin='round'
 ctx.lineWidth=width
 ctx.beginPath()
 for(const line of edgeLines(id))line.forEach(([a,b],j)=>{
  if(j)ctx.lineTo(x+a*scale,z+b*scale)
  else ctx.moveTo(x+a*scale,z+b*scale)
 })
 ctx.stroke()
 ctx.restore()
}

// Pitch, exposed sill, height, pier width, base / pier / cap / iron, detail.
// Keep the same datum as the retained station fence and the Hexing gate.
const styles={
 0:[3.72,.69,2.1,.17,0x906958,0x40534c,0xc0957b,0x252f33,'diamond'],
 1:[3.84,.49,2.08,.43,0x978e82,0xc9bdae,0xe0d4bf,0x44494b,'collar'],
 2:[2.68,.16,1.91,.09,0x898b83,0x648972,0xabaea1,0x729785,'ring'],
 wh:[3.91,.55,2.14,.47,0x988c7f,0xe4bd83,0xfae9cc,0x313338,'arch'],
 sz:[3.25,.28,1.94,.21,0x8a9393,0x98a1a0,0xd3d6ce,0x435658,'fin'],
 sim:[3.6,.29,2.06,.19,0x8f9594,0xbcc2bf,0xe2e3de,0x344249,'fin']
}

// Build a single, solid section once. Piers have their own matrices so
// neither their width nor their verticals change on steep or short bays.
function form(T,draw){
 const xyz=[],colors=[],index=[],tint=new T.Color()
 function face(a,b,c,d,color){
  const n=xyz.length/3
  xyz.push(...a,...b,...c,...d)
  index.push(n,n+1,n+2,n,n+2,n+3)
  tint.set(color)
  for(let j=0;j<4;j++)colors.push(tint.r,tint.g,tint.b)
 }
 function box(x,y,w,h,d,color,top=w,offset=0,depth=top===w?d:top){
  const ring=(x,y,w,d)=>[[x-w/2,y,d/2],[x+w/2,y,d/2],[x+w/2,y,-d/2],[x-w/2,y,-d/2]]
  const lo=ring(x,y,w,d),hi=ring(x+offset,y+h,top,depth)
  for(let i=0;i<4;i++){
   const j=(i+1)%4
   face(lo[i],lo[j],hi[j],hi[i],color)
  }
  face(...hi,color)
  face(...lo.reverse(),color)
 }
 draw(box)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(index)
 g.computeVertexNormals()
 return g
}

function parts(T,id){
 const [pitch,sill,H,p,stone,post,cap,iron,pattern]=styles[id]
 const count=Math.round((pitch-p)/.178),space=(pitch-p)/count
 const frame=form(T,box=>{
  // Recessed bed joint, darker toe and pitched coping.
  box(0,-.24,pitch,.26,.37,0x64605a)
  box(0,.02,pitch,sill-.103,.317,stone)
  box(0,sill-.083,pitch,.018,.31,0x554f49)
  box(0,sill-.065,pitch,.065,.372,cap,pitch,0,.332)
  for(const h of [sill+.114,H-.32,H-.116])
   box(0,h,pitch,.046,.061,iron)
 })
 const pillar=form(T,box=>{
  const masonry=p>.3
  const w=p+(masonry?.094:.048),shoulder=masonry?.14:.083
  box(0,-.22,w,.22+sill+.024,Math.max(.395,w),stone)
  box(0,sill+.024,p,H-sill+shoulder-.024,p,post)
  if(masonry){
   for(const h of [sill+.024,H-.043])box(0,h,w,.068,w,cap)
   box(0,H+.025,p+.027,.115,p+.027,post)
  }
  box(0,H+shoulder,w,.042,w,iron)
  box(0,H+shoulder+.042,w+.038,.064,w+.038,masonry?cap:post,w-.025)
 })
 const pickets=form(T,box=>{
  const first=-pitch/2+p/2+space/2
  for(let j=0;j<count;j++){
   const x=first+j*space
   const fin=pattern==='fin',arc=pattern==='arch',diamond=pattern==='diamond'
   const height=H+(arc?.255*(1-(2*x/pitch)**2):0)
   box(x,sill+.068,fin?.037:.029,height-sill-.099,fin?.068:.031,iron)
   if(arc||diamond)box(x,height-.031,.065,.125,.051,iron,.004)
   if(diamond){
    for(const dir of [-1,1])box(x,H-.31,.024,.181,.024,iron,.024,dir*space*.5)
   }
   if(arc||pattern==='collar')for(const y of [sill+.157,H-.352])box(x,y,.051,.047,.052,iron)
   if(pattern==='ring'){
    if(j===count-1)continue
    const u=x+space/2
    for(let t=0;t<8;t++){
     const a=t*Math.PI/4,b=(t+1)*Math.PI/4
     const dx=.083*(Math.cos(b)-Math.cos(a)),dy=.083*(Math.sin(b)-Math.sin(a))
     const lo=dy>0?a:b
     box(u+.083*Math.cos(lo),H-.199+.083*Math.sin(lo),.022,Math.abs(dy),.022,iron,.022,dy>0?dx:-dx)
    }
   }
  }
 })
 return {frame,pillar,pickets}
}

// Distant rods cover a fraction of a pixel. A mip-filtered coverage strip
// replaces only the rods. Coping, rails and posts keep their silhouettes.
function distant(T,pitch,sill,H,iron){
 const strip=new T.PlaneGeometry(pitch,H-sill-.096)
 strip.translate(0,(sill+H)/2+.018,0)
 const bytes=new Uint8Array(32*4).fill(255)
 for(let x=0;x<32;x++)bytes[4*x+3]=x>=13&&x<19?255:0
 const map=new T.DataTexture(bytes,32,1)
 map.wrapS=T.RepeatWrapping
 map.repeat.x=Math.round(pitch/.18)
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 map.needsUpdate=true
 const material=new T.MeshLambertMaterial({map,color:iron,side:T.DoubleSide,transparent:true,depthWrite:false})
 material.forceSinglePass=true
 return {strip,material}
}

export function enclose(T,root,id,ground,grid){
 const [pitch,sill,H,p,,,,iron]=styles[id]
 const {frame,pillar,pickets}=parts(T,id)
 const far=distant(T,pitch,sill,H,iron)
 const stone=new T.MeshStandardMaterial({vertexColors:true,roughness:.84})
 const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.51,metalness:.27})
 const rails=[],posts=[],cells=new Map()
 const group=new T.Group()
 group.name='校园围墙'
 root.add(group)
 function add(parent,name,geometry,material,list,x=0,z=0){
  const o=new T.InstancedMesh(geometry,material,list.length)
  o.name='校界 · '+name
  o.userData.perimeter=true
  o.receiveShadow=o.castShadow=material!==far.material
  const m=new T.Matrix4(),color=new T.Color()
  list.forEach((mat,i)=>{
   m.copy(mat)
   m.elements[12]-=x
   m.elements[14]-=z
   o.setMatrixAt(i,m)
   if(material===stone)o.setColorAt(i,color.setScalar(.91+.12*(i*.61803%1)))
  })
  parent.add(o)
 }
 for(const line of edgeLines(id)){
  for(let j=1;j<line.length;j++){
   const [x,z]=line[j-1],[a,b]=line[j]
   const len=Math.hypot(a-x,b-z),n=Math.max(1,Math.round(len/pitch))
   const c=(a-x)/len,s=(b-z)/len,d=len/n,yaw=-Math.atan2(s,c)
   for(let k=0;k<=n;k++){
    const u=x+c*d*k,v=z+s*d*k,y=ground(u,v)
    if(k<n||j===line.length-1){
     posts.push(new T.Matrix4().makeRotationY(yaw).setPosition(u,y,v))
    }
    if(k===n)break
    const X=u+c*d/2,Z=v+s*d/2,Y=ground(u+c*d,v+s*d)
    const m=new T.Matrix4().set(c*d/pitch,0,-s,X,(Y-y)/pitch,1,0,(y+Y)/2,s*d/pitch,0,c,Z,0,0,0,1)
    rails.push(m)
    const key=Math.floor(X/56)+65536*Math.floor(Z/56)
    if(!cells.has(key))cells.set(key,[])
    cells.get(key).push(m)
    grid.add(X,Z,d+.043,Math.max(.38,p),Math.min(y,Y)-.2,Math.max(y,Y)+H+.24,yaw,false,true)
   }
  }
 }
 add(group,'石座与横档',frame,stone,rails)
 add(group,'立柱与柱帽',pillar,stone,posts)
 for(const list of cells.values()){
  const lod=new T.LOD(),pos=lod.position.setFromMatrixPosition(list[0])
  pos.y=0
  const near=new T.Group(),away=new T.Group()
  add(near,'铁艺',pickets,metal,list,pos.x,pos.z)
  add(away,'远景',far.strip,far.material,list,pos.x,pos.z)
  lod.addLevel(near,0)
  lod.addLevel(away,110,.12)
  group.add(lod)
 }
}
