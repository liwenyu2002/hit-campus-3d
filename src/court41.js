import {displayStands40} from './exhibit40.js'

// The end view shows the two circular faces. The length of the short, flat-ended
// section behind the main display is estimated from the visitor's account.
// https://dimg04.c-ctrip.com/images/1mh5i12000gdwmo9p90B7_W_640_10000.jpg
// https://hlj.people.com.cn/n2/2025/0910/c220005-41347631.html
function courtPaving(T,stage){
 const tile=document.createElement('canvas')
 tile.width=tile.height=512
 const ctx=tile.getContext('2d')
 let state=218
 const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
 ctx.fillStyle='#867967';ctx.fillRect(0,0,512,512)
 for(let row=0;row<8;row++)for(let col=-1;col<4;col++){
  const x=col*128+row%2*64,y=row*64
  const l=Math.round((random()-.5)*15)
  ctx.fillStyle='#e2d4b8';ctx.fillRect(x+1,y+1,126.5,62.5)
  ctx.fillStyle='rgb('+(197+l)+','+(175+l)+','+(137+l)+')'
  ctx.fillRect(x+2,y+2,125,61)
 }
 for(let i=0;i<8000;i++){
  ctx.fillStyle=random()>.5?'#5e462829':'#fff3d330'
  ctx.fillRect(random()*512,random()*512,1+random()*2,1.3)
 }
 const map=new T.CanvasTexture(tile)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace
 // The lower square is wider than the stairs. Use the same joint layout for
 // both the camera-facing apron and the narrow red band beside the street.
 const stone=new T.MeshStandardMaterial({map,roughness:.92})
 const pave=(width,depth,x,y,z,material)=>{
  const mesh=new T.Mesh(new T.PlaneGeometry(width,depth).rotateX(-Math.PI/2),material)
  mesh.position.set(x,y,z);mesh.receiveShadow=true;stage.add(mesh)
 }
 map.repeat.set(18,3.54)
 pave(45,7.55,0,.022,11.035,stone)
 // The small garden court sits beyond the side stair. Approximate the
 // painted outdoor sculpture as a single solid silhouette.
 const paving=stone.clone()
 paving.map=map.clone();paving.map.repeat.set(11,4);paving.map.needsUpdate=true
 pave(27,8,37.5,.058,-1.1,paving)
 const border=new T.MeshStandardMaterial({color:0xd6d3c6,roughness:.89})
 for(const z of [-5.2,3])pave(27.4,.2,37.5,.06,z,border)
 for(const x of [23.9,51.1])pave(.2,8,x,.06,-1.1,border)
 pave(1.3,2.3,23.15,.056,-1.1,border)
 const base=new T.LatheGeometry([[0,0],[1.34,0],[1.34,.08],[1.43,.11],[1.43,.38],[1.39,.43],[0,.43]].map(a=>new T.Vector2(...a)),48)
 const disks=new T.InstancedMesh(base,new T.MeshStandardMaterial({color:0x989fa5,roughness:.92}),3)
 const caps=new T.InstancedMesh(new T.CylinderGeometry(1.39,1.41,.065,48),border,3)
 const stands=new T.InstancedMesh(new T.BoxGeometry(.32,.65,1.08),new T.MeshStandardMaterial({color:0x52584b}),3)
 for(const [i,x] of [30.5,37.5,44.5].entries()){
  for(const [mesh,y] of [[disks,.058],[caps,.514],[stands,.86]])mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(x,y,-1.1))
 }
 const art=new T.Mesh(new T.LatheGeometry([[0,0],[.83,0],[.87,.14],[.87,14],[.83,15],[.68,16.2],[.4,17.6],[.09,18.85],[0,19]].map(a=>new T.Vector2(...a)),40).rotateZ(-Math.PI/2),new T.MeshStandardMaterial({color:0x515b39,roughness:.67}))
 art.position.set(27.45,1.9,-1.1)
 art.name='林侧展区 · 橄榄绿陈列轮廓'
 for(const part of [disks,caps,stands,art]){part.castShadow=part.receiveShadow=true;stage.add(part)}
 const strip=tile.cloneNode()
 const b=strip.getContext('2d')
 b.fillStyle='#755242';b.fillRect(0,0,512,512)
 for(let row=0;row<12;row++)for(let col=-1;col<6;col++){
  const l=Math.round((random()-.5)*24)
  b.fillStyle='rgb('+(154+l)+','+(92+l)+','+(76+l)+')'
  b.fillRect((col+row%2*.5)*512/6,row*512/12,83.5,41)
 }
 const brick=new T.CanvasTexture(strip)
 brick.wrapS=brick.wrapT=T.RepeatWrapping;brick.colorSpace=T.SRGBColorSpace
 brick.repeat.set(33,1);brick.anisotropy=4
 pave(45,1.3,0,.022,15.46,new T.MeshStandardMaterial({map:brick,roughness:.94}))
 // Squat stone bollards with a recessed collar and a bevelled top. The central
 // opening and two access points line up with the flights of steps.
 const profile=[[0,0],[.179,0],[.186,.042],[.173,.078],[.161,.37],
  [.143,.383],[.143,.401],[.162,.41],[.162,.466],[.142,.492],[0,.494]]
 const post=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),12)
 const line=[-20,-17.5,-15,-12.5,-10,-3,-.5,2,4.5,7,9.5,12,14.5,17,19.5]
 const posts=new T.InstancedMesh(post,new T.MeshStandardMaterial({color:0x57534f,roughness:.7}),line.length)
 posts.name='卧震苍穹 · 广场外沿石墩'
 line.forEach((x,j)=>posts.setMatrixAt(j,new T.Matrix4().makeTranslation(x,.023,15.42)))
 posts.castShadow=posts.receiveShadow=true;stage.add(posts)
}

// Two loose rows behind the exhibit, clear of the service walk and the river.
// Reuse the local broadleaf meshes so their colours change with the park.
export function plantings57(T,root,nav){
 if(root.userData.courtTrees57)return
 const c=Math.cos(.94),s=Math.sin(.94)
 const planting=[
  [-19,-10.4,1.02],[-14,-8.7,1.22],[-8.3,-9.6,1.09],[-2.8,-9.4,1.21],
  [2.4,-8.8,.99],[8.6,-9.8,1.16],[14.5,-9.1,1.03],[20.1,-9.5,1.13],
  [-21.5,-14.5,1.35],[-16.4,-13.6,1.12],[-10.9,-14.8,1.38],
  [-5.2,-13.4,1.14],[-.4,-14.8,1.27],[6.9,-14.3,1.23],[12,-13.9,1.32],[17.7,-14.7,1.25]
 ]
 const occupied=planting.map(([u,v,f])=>[328+c*u+s*v,-221-s*u+c*v,12*f])
 for(const style of [1,4]){
  const stock=new Map()
  for(const o of root.children)if(o.userData.treeStyle===style&&o.isInstancedMesh)
   stock.set(o.geometry,o)
  const indices=planting.map((r,j)=>j).filter(j=>j%2===(style===1?1:0))
  for(const source of stock.values()){
   const trees=new T.InstancedMesh(source.geometry,source.material,indices.length)
   trees.name=source.name;trees.userData.treeStyle=style
   trees.receiveShadow=source.receiveShadow;trees.castShadow=source.castShadow
   indices.forEach((j,k)=>{
    const [x,z]=occupied[j],f=planting[j][2]
    const m=new T.Matrix4().makeRotationY(j*2.39996).scale(new T.Vector3(f*.93,f,f*.97))
    trees.setMatrixAt(k,m.setPosition(x,0,z))
   })
   trees.computeBoundingSphere();root.add(trees)
  }
 }
 root.userData.courtTrees57=true
 if(!nav?.level)return
 const level=nav.level,air=nav.obstacle
 const near=(x,z)=>Math.abs(x-328)<29&&Math.abs(z+221)<31
 nav.level=(x,z)=>near(x,z)&&occupied.some(([a,b])=>(x-a)**2+(z-b)**2<.39**2)?0:level(x,z)
 if(air)nav.obstacle=(x,z)=>{
  let top=air(x,z)
  if(near(x,z))for(const [a,b,h] of occupied)if((x-a)**2+(z-b)**2<.58**2)top=Math.max(h,top)
  return top
 }
}

export function court41(T,root,i){
 if(i!==2||root.getObjectByName('卧震苍穹 · 后排展台'))return
 const stage=new T.Group()
 stage.name='卧震苍穹 · 后排展台'
 stage.position.set(328,0,-221);stage.rotation.y=.94;root.add(stage)
 const paint=(color,m=.06,r=.57)=>new T.MeshStandardMaterial({color,metalness:m,roughness:r})
 const granite=paint(0xafa99d),aluminium=paint(0xa6acb1,.38,.4),edge=paint(0x646564)
 const boxes=new Map()
 function box(m,...v){if(!boxes.has(m))boxes.set(m,[]);boxes.get(m).push(v)}
 box(granite,0,1.02,-3.93,37,2.04,2.5)
 box(edge,0,2.05,-3.93,37,.036,2.5)
 box(granite,0,2.109,-3.946,37.06,.082,2.52)
 for(let j=-18;j<=18;j+=2)box(edge,j,1.025,-5.187,.018,1.956,.018)
 for(let j=0;j<=144;j++){
  const w=j%8 ? .031 : .06
  box(aluminium,-18.43+j*36.86/144,2.615,-5.067,w,.95,w)
 }
 for(const y of [2.26,3.09])box(aluminium,0,y,-5.067,36.96,.056,.056)
 for(const [x,w] of [[-14.24,8.51],[7.71,21.64]]){
  box(aluminium,x,2.29,2.64,w,.04,.04)
  const count=Math.ceil(w/2)
  for(let j=0;j<=count;j++)box(aluminium,x-w/2+j*w/count,2.622,2.64,.054,.95,.054)
 }
 for(const x of [-18.43,18.43]){
  for(const [a,b] of [[-5.067,-2.33],[.128,2.64]]){
   for(const y of [2.26,3.09])box(aluminium,x,y,(a+b)*.5,.05,.052,b-a+.05)
   for(let j=0;j<=10;j++)box(aluminium,x,2.615,a+j*(b-a)/10,.036,.95,.036)
  }
 }
 courtPaving(T,stage)
 // Only the visible outer colours are represented. Both faces are closed.
 const shell=new T.CylinderGeometry(1.04,1.04,14.4,48).rotateZ(-Math.PI/2)
 const enamel=paint(0xffffff),colors=new T.BufferAttribute(new Float32Array(shell.attributes.position.count*3),3)
 enamel.vertexColors=true
 for(const {start,count,materialIndex} of shell.groups){
  const tone=new T.Color([0xe7e6dd,0xa04035,0x43484d][materialIndex])
  for(let j=start;j<start+count;j++)colors.setXYZ(shell.index.getX(j),tone.r,tone.g,tone.b)
 }
 shell.clearGroups();shell.setAttribute('color',colors)
 const remnant=new T.Mesh(shell,enamel)
 remnant.name='卧震苍穹 · 后排展品残段'
 remnant.position.set(-9.45,3.66,-3.22)
 remnant.castShadow=remnant.receiveShadow=true;stage.add(remnant)
 const rims=new T.InstancedMesh(new T.CylinderGeometry(1.052,1.052,.065,48,true).rotateZ(-Math.PI/2),aluminium,4)
 ;[-16.615,-11.8,-7.08,-2.285].forEach((x,j)=>rims.setMatrixAt(j,new T.Matrix4().makeTranslation(x,3.66,-3.22)))
 rims.castShadow=rims.receiveShadow=true;stage.add(rims)
 displayStands40(T,stage,[[-14.64],[-4.32]],-3.22,3.66,1.04)
 // Paved edges, stair flight and green return on the short end of the terrace.
 const stone=paint(0xb4b0a5),grass=paint(0x617841),trim=paint(0xc1c1b5)
 for(const sign of [-1,1]){
  for(let k=0;k<12;k++){
   const height=(12-k)*2.15/12
   box(stone,sign*(18.64+k*.337),height*.5,-1.1,.338,height,2.4)
   box(trim,sign*(18.72+k*.337),height-.026,-1.1,.148,.044,2.45)
   for(const z of [.128,-2.33])box(aluminium,sign*(18.65+k*.337),height+.4,z,.036,.87,.036)
  }
  const slope=Math.atan2(2.15,4.044)
  for(const z of [.128,-2.33]){
   const rail=new T.Mesh(new T.BoxGeometry(4.625,.062,.062),aluminium)
   rail.position.set(sign*20.52,1.98,z);rail.rotation.z=-sign*slope;stage.add(rail)
  }
  for(const [z,w] of [[-3.764,2.74],[1.427,2.52]]){
   const bank=new T.Mesh(new T.BoxGeometry(4.55,.09,w),grass)
   bank.position.set(sign*20.49,1.05,z);bank.rotation.z=-sign*slope;bank.receiveShadow=true;stage.add(bank)
   const end=new T.BufferGeometry(),v=[]
   for(const side of [-1,1]){
    const a=z+side*w/2
    v.push(18.48*sign,.02,a,18.48*sign,2.12,a,22.5*sign,.02,a)
   }
   end.setAttribute('position',new T.Float32BufferAttribute(v,3));end.computeVertexNormals()
   const sideMat=stone.clone();sideMat.side=T.DoubleSide
   const fill=new T.Mesh(end,sideMat);fill.receiveShadow=true;stage.add(fill)
  }
 }
 const unit=new T.BoxGeometry(),m=new T.Object3D()
 for(const [mat,rows] of boxes){
  const inst=new T.InstancedMesh(unit,mat,rows.length)
  rows.forEach(([x,y,z,w,h,d],j)=>{m.position.set(x,y,z);m.scale.set(w,h,d);m.updateMatrix();inst.setMatrixAt(j,m.matrix)})
  inst.receiveShadow=inst.castShadow=true;stage.add(inst)
 }
}

// The existing ground raster ends at the front terrace. Match the new short stair flights.
export function courtLevel41(x,z){
 if(Math.abs(x-328)>37||Math.abs(z+221)>46)return null
 const c=Math.cos(.94),s=Math.sin(.94)
 const along=(x-328)*c-(z+221)*s,u=Math.abs(along),v=(x-328)*s+(z+221)*c
 if(along>23.8&&along<51.2&&v> -5.3&&v<3.1){
  if(along>27&&along<47&&Math.abs(v+1.1)<1.54)return 0
  return 104
 }
 if(v< -5.24||v>2.68||u>22.544)return null
 if(u>=17.74&&v> -2.06&&v< -.11){
  const step=Math.max(0,Math.min(12,Math.floor((u-18.47)/.337)))
  return 101+Math.round((12-step)*107.5/12)
 }
 // Keep the side landings connected to the open part of the upper terrace.
 if(u>18.1||v< -4.76)return 0
 if(v<= -2.06)return along> -17.02&&along< -1.88?0:209
 return null
}
