import {boardwalkCurve53} from './boardwalk53.js'

// Science Park. The two stands either side of the cross street are based on
// the university's 2025-10-19 aerial survey at 17.68 s and 24.04 s.
// u follows the avenue, v points across it. Coordinates are survey-local.
const C=.97647,S=.21559
function span53(x,z,line){
 let best=Infinity
 for(let j=1;j<line.length;j++){
  const [a,b]=line[j-1],dx=line[j][0]-a,dz=line[j][1]-b
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  best=Math.min(best,(x-a-dx*t)**2+(z-b-dz*t)**2)
 }
 return Math.sqrt(best)
}

// Retain the shared leaf texture, dithered coverage, terrain and snow shader.
// Larches lose the bright autumn needles as the surviving twigs collect snow.
function larch53(source,amber){
 const m=source.clone()
 m.customProgramCacheKey=()=>source.customProgramCacheKey()+'-larch53'
 m.onBeforeCompile=(s,r)=>{
  source.onBeforeCompile.call(m,s,r)
  // The film supplies its seasonal clock. In free roam only dusk has amber light.
  s.uniforms.larchSeason53=s.uniforms.autumn38||amber
  // A denser needle silhouette keeps small backlit pinholes from flashing
  // overhead. Retain the filtered coverage transition in the distance.
  s.fragmentShader=s.fragmentShader
   .replace('cut51+=.63*','cut51+=.34*')
   .replace('vec3(.137,.164,.086)','vec3(.18,.195,.112)')
  s.fragmentShader='uniform float larchSeason53;\n'+s.fragmentShader.replace('float snow27=',`
   float gold53=smoothstep(.04+.25*hue27.y,.85+.14*hue27.y,larchSeason53);
   vec3 tint53=mix(vec3(2.47,.94,.068),vec3(3.21,1.94,.16),
    smoothstep(.08,.9,hue27.x+.17*branch27.y+.18*gap51));
   vec3 frost53=mix(tint53,vec3(.86,.64,.41),smoothstep(.33,.96,winterTime));
   diffuseColor.rgb=mix(diffuseColor.rgb,frost53*dot(diffuseColor.rgb,vec3(.26,.66,.08))*1.56,gold53*.98);
   float snow27=`)
 }
 return m
}

// The original fir has four straight, capped root struts. Reuse those
// vertices for a continuous fluted collar that widens below the litter.
// The top ring follows the existing stem exactly, even on its narrow side.
function rootFlare53(g,id){
 const {position:p,color:c}=g.attributes,ring=new Map(),spare=[]
 for(let j=0;j<p.count;j++){
  const y=p.getY(j)
  if(y===0){
   const x=p.getX(j),z=p.getZ(j)
   ring.set(Math.round(x*1000)+Math.round(z*1000)*1000,j)
  }else if(y>0&&y<.64)spare.push(j)
 }
 const n=ring.size
 if(n<6||spare.length<n*3||!g.index)return
 const angle=j=>Math.atan2(p.getZ(j),p.getX(j))
 const base=[...ring.values()].sort((a,b)=>angle(a)-angle(b))
 const roots=new Set(spare),idx=g.index.array,faces=[]
 for(let k=0;k<idx.length;k+=3)
  if(!roots.has(idx[k]))faces.push(idx[k],idx[k+1],idx[k+2])
 const width=[0,0,.91,1.08,.97][id]
 for(let j=0;j<p.count;j++){
  if(p.getY(j)!==0)continue
  const a=angle(j),r=width*(1+.043*Math.sin(3*a+id))
  p.setXYZ(j,p.getX(j)*r,.207+.048*Math.cos(2*a-id),p.getZ(j)*r)
 }
 for(let i=0;i<n;i++){
  const j=base[i],a=angle(j),lobe=.5+.3*Math.cos(4*a+id)+.2*Math.sin(3*a-2*id)
  for(let k=0;k<3;k++){
   const v=spare[i+k*n],r=k===0?1:k===1?1.06+.19*lobe:1.26+.54*lobe
   const y=k===0?p.getY(j):k===1?.06+.044*lobe:-.066
   p.setXYZ(v,r*p.getX(j),y,r*p.getZ(j))
   if(c){
    const light=1-k*.19
    c.setXYZ(v,c.getX(j)*light,c.getY(j)*light,c.getZ(j)*light)
   }
   if(k===2)continue
   const h=(i+1)%n+k*n
   faces.push(v,spare[h],spare[h+n],v,spare[h+n],spare[i+(k+1)*n])
  }
 }
 g.setIndex(faces)
}

// Fraction of height below the living crown. The distant firs and larches
// retain their original profiles. The boardwalk uses three more.
const crownBase=[0,3.54/13.23,.158,.295,.418]
function shape53(source,needles,id){
 const g=source.clone(),{position:p,color:c}=g.attributes
 const lift=crownBase[id],lean=[0,0,.32,-.24,.19][id]
 for(let j=0;j<p.count;j++){
  const y=p.getY(j)
  // Keep the buttress roots planted. The stem and sprays above the root
  // flare move together, so no branch floats free when the crown rises.
  if(needles||y>.64)p.setY(j,id===1?3.54+.7324*y:13.23*lift+(1-lift)*y)
  if(id===1)continue
  const t=p.getY(j)/13.23,x=p.getX(j),z=p.getZ(j)
  // Vary the taper of each whorl and bend the leader slightly.
  const r=Math.hypot(x,z),canopy=Math.min(1,Math.max(0,(r-.23)*2))
  const spread=1+canopy*(.072*Math.sin(y*1.9+id)+.065*Math.sin(x*1.3-z*.72))
  p.setX(j,x*spread+lean*t*t)
  p.setZ(j,z*spread+.15*t)
  if(!needles&&c){
   // The original survey trees have whitewashed lower trunks. Seasoned
   // larch bark uses the viewer's bark normal map on a russet ground.
   const light=(.77+.13*Math.cos(5*Math.atan2(x,z)+id)+.052*id)*(y<.56?.76:1)
   const stem=r<.24||y<.56
   c.setXYZ(j,(stem?.218:.126)*light,(stem?.102:.062)*light,(stem?.046:.029)*light)
  }
 }
 if(id>1){
  if(!needles)rootFlare53(g,id)
  g.computeVertexNormals()
 }
 g.computeBoundingBox();g.computeBoundingSphere()
 return g
}

export function forest53(T,root,i,nav=null,amber={value:0}){
 if(i!==2||root.userData.forest53)return
 const batches=root.children.filter(o=>o.isInstancedMesh&&o.userData.treeStyle!==undefined)
 const stock=k=>[...new Map(batches.filter(o=>o.userData.treeStyle===k).map(o=>[o.geometry,o])).values()]
 const spruce=stock(6),larch=stock(7)
 if(!spruce.length||!larch.length)return
 const remove=[],keep=[],plants=[],rows=crownBase.map(()=>[])
 const curve=boardwalkCurve53(T)
 const walk=curve.getSpacedPoints(128).map(p=>[p.x,p.z])
 // Carry the clearance beyond the deck, across the bridgehead and the
 // junction. The descending approach passes close to the riverside trees.
 const approach=[[126,19],[122.9,-11.6],[120.1,-23.9],[116.4,-33.9],[112,-42],
  [109,-46],walk[walk.length-5]]
 const exit=[walk[0],[5,-109],[-5,-110],[-16,-106],[-29,-101.47],[-43,-97],[-55,-90],[-67,-75],[-79,-55]]
 const lamp=(x,z)=>(x-102)**2+(z+55)**2<6.4**2
 const road=[[33.89,-185],[55.12,-110]],crossing=[[-215,-11],[100,-86]]
 const trunks=new Set()
 for(const mesh of batches){
  const m=mesh.instanceMatrix.array
  let n=0
  for(let j=0;j<mesh.count;j++){
   const k=16*j,x=m[k+12],z=m[k+14]
   const u=(x-8)*C-(z+111)*S,v=(x-8)*S+(z+111)*C
   const inside=v< -4&&v> -69&&Math.abs(u)<70&&Math.abs(u)>3.5
   // Leave the broadleaf fringe and the open view across the junction.
   const oldStand=inside&&!(u>52&&v> -17||u< -57&&v> -13||u< -62&&v< -45)
   const along=x>0&&x<122&&z> -131&&z< -35&&span53(x,z,walk)<19.5
   const clear=oldStand||along||lamp(x,z)||span53(x,z,approach)<7.6||span53(x,z,exit)<6.6
   const key=x+z*8192
   if(!trunks.has(key)){
    trunks.add(key)
    if(clear)remove.push([x,z,mesh.userData.treeStyle>=6?2.8:.94])
    else if(Math.abs(x)<138&&z<30&&z> -220)keep.push([x,z])
   }
   if(!clear){if(n!==j)m.copyWithin(n*16,k,k+16);n++}
  }
  if(n!==mesh.count){
   mesh.count=n;mesh.instanceMatrix.needsUpdate=true
   mesh.boundingBox=null;mesh.computeBoundingSphere()
  }
 }
 let seed=59831
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function place(x,z,id,w,h,depth,yaw,airRadiusSq){
  const mat=new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(w,h/13.23,depth))
  mat.setPosition(x,0,z)
  rows[id].push(mat)
  keep.push([x,z]);plants.push([x,z,id ? .58 : w*3.1,h,airRadiusSq])
 }
 function plant(u,v,tall,spacing){
  const x=8+C*u+S*v,z=-111-S*u+C*v
  const h=tall?11.2+rand()*4.8:6.25+rand()*2.68
  const w=tall?.88+rand()*.28:.64+rand()*.15
  const yaw=rand()*Math.PI*2
  if(span53(x,z,crossing)<5.35||span53(x,z,road)<6.65||span53(x,z,walk)<5.7||
     lamp(x,z)||span53(x,z,approach)<7.6||span53(x,z,exit)<(tall?6.6:5.8)||
     keep.some(([a,b])=>(a-x)**2+(b-z)**2<spacing**2))return
  // Carry the tall canopy across the road. Keep original trunk positions
  // and leave both the low spruce lawn and the far stand unchanged.
  if(tall&&(u<0||u<39&&v<0)){
   const height=17.2+(h-11.2)*1.43,breadth=1.16+(w-.88)*1.21
   place(x,z,h>13.3?3:2,breadth,height,1.29+.17*Math.sin(yaw),yaw,20)
  }else place(x,z,tall?1:0,w,h,w,yaw,20)
 }
 // Five offset rows with a lawn visible between the low skirts.
 for(let j=0;j<5;j++)for(let k=0;k<6;k++)
  plant(-61+j*11.87+rand()*1.28,-59.7+k*9.26+4.4*(j%2)+rand()*1.65,false,5.4)
 // Uneven upper canopy. Preserve a small proportion of green conifers.
 for(let j=0;j<10;j++)for(let k=0;k<10;k++)
  plant(7.6+j*6.37+rand()*2.1,-62.8+k*5.82+2.32*(j%2)+rand()*1.47,rand()>.09,4.7)
 for(let j=0;j<2;j++)for(let k=0;k<19;k++){
  const v=-64+k*7.18
  if(Math.abs(v)>8&&v<65&&v> -59)plant(-75.48+(j?7.84:-7.84),v,false,4.75)
 }
 // Keep the taller fringe west of the junction. The two eastern lawns
 // straddle the cross street, with recesses for paths and kerb returns.
 for(let u=-58;u< -6;u+=7.1)plant(u,10+rand()*4,true,4.7)
 // Film path in survey coordinates, with ground-relative height. Sample
 // the rising ends as well as the low central pass to lift only branches
 // within reach of the lens, leaving the background densely foliated.
 const flight=new T.CatmullRomCurve3([
  [5,8.71,-109.95],[19,7,-108.05],[28.6,5,-102.1],[42.7,4,-90.8],
  [64,3.5,-79.1],[80,4,-68.6],[98,5.5,-56.5],[109,7,-46],[116.4,9.7,-33.9]
 ].map(v=>new T.Vector3(...v))).getSpacedPoints(108)
 function grove(u,v,spacing,island=false){
  if(!island){
   if(u<7.2||u>69.7)return
   const west=v>7.3&&v<38.6&&!(u<11&&v>23&&v<34)&&!(u>39&&u<52&&v<13)
   const east=v>51.8&&v<66.2&&u>23&&!(u>56&&v<59.4)
   if(!west&&!east)return
  }
  const x=8+C*u+S*v,z=-111-S*u+C*v
  if(lamp(x,z)||span53(x,z,crossing)<5.25||
     keep.some(([a,b])=>(a-x)**2+(b-z)**2<spacing**2))return
  const d=span53(x,z,walk)
  if(d<2.28)return
  const w=1.18+rand()*.37,depth=1.17+rand()*.38
  const reach=4.6*Math.max(w,depth)+.96
  let headroom=0
  for(const p of flight)if((x-p.x)**2+(z-p.z)**2<reach*reach)
   headroom=Math.max(headroom,p.y+1.19)
  const h=Math.max(17+rand()*8,headroom/crownBase[4])
  if(h>25)return
  const id=headroom>crownBase[3]*h?4:(headroom||rand()<.37?3:2)
  // Navigation stores a single ceiling. Keep the two-metre deck free
  // below overhanging boughs, while blocking the actual trunks.
  place(x,z,id,w,h,depth,rand()*Math.PI*2,Math.min(4.8,d-1.08)**2)
 }
 // Alternate trunks just outside each verge. A second uneven rank closes
 // the gaps between them without a rigid avenue of matching pairs.
 const length=curve.getLength()
 for(const rank of [0,1])for(const side of [-1,1]){
  for(let d=1.6+rand()*3;d<length;d+=2.76+rand()*1.44){
   const p=curve.getPointAt(d/length),t=curve.getTangentAt(d/length)
   const offset=side*(2.34+2.99*rank+rand()*1.12)
   const x=p.x-8+t.z*offset,z=p.z+111-t.x*offset
   grove(C*x-S*z,S*x+C*z,2.52)
  }
 }
 // At the river, narrow grass islands frame the lamp and bridge landing.
 for(const [u,v] of [[69.1,56.8],[62.5,66],[84.3,57.6],[84.7,60.9],[84.3,63.9],[84.5,66.8]])
  grove(u,v,2.62,true)
 for(let j=0;j<3;j++)for(let k=0;k<6;k++)
  grove(58.1+k*3.39+1.27*(j%2)+rand(),80.1+3.46*j+rand(),2.73,true)
 // Rejection sampling produces irregular clumps behind the first ranks.
 for(let k=0;k<1800;k++)grove(7.2+62.5*rand(),7.3+58.9*rand(),2.58+.52*rand())
 // The corner opposite the exit is a separate stand between the two
 // roads. Fill the verge first, then thin toward the back of the stand.
 for(const [u,v] of [[6.75,-7.3],[9.85,-7.1],[6.83,-10.65],[10.35,-11.2]])
  grove(u,v,2.7,true)
 for(let k=0;k<1050;k++){
  const u=6.9+28.1*rand(),v=-7.2-53.6*rand()
  grove(u,v,2.63-v*.015+rand()*.32,true)
 }
 // Only the existing narrow fringe to the left of the departing lens.
 for(let k=0;k<180;k++){
  const u=-7.7-rand()*43.6,v=8.6+rand()*5.4
  if(span53(8+C*u+S*v,-111-S*u+C*v,exit)>8.1)grove(u,v,2.98,true)
 }
 for(const [id,instances] of rows.entries())for(const source of (id?larch:spruce)){
  if(!instances.length)continue
  let g=source.geometry,m=source.material
  if(id){
   const needles=m.name.startsWith('枝叶')
   g=shape53(g,needles,id)
   if(needles)m=larch53(m,amber)
  }
  const o=new T.InstancedMesh(g,m,instances.length)
  instances.forEach((a,j)=>o.setMatrixAt(j,a))
  o.name=source.name;o.userData.treeStyle=source.userData.treeStyle
  o.castShadow=source.castShadow;o.receiveShadow=source.receiveShadow
  o.computeBoundingSphere();root.add(o)
 }
 root.userData.forest53={replaced:remove.length,spruce:rows[0].length,larch:plants.length-rows[0].length}
 root.userData.larchPositions54=plants.map(([x,z])=>[x,z])
 if(!nav?.level)return
 const level=nav.level,air=nav.obstacle
 const near=(x,z)=>x> -108&&x<138&&z> -210&&z<30
 nav.level=(x,z)=>{
  const prior=level(x,z)
  if(!near(x,z))return prior
  for(const [a,b,r] of plants)if((a-x)**2+(b-z)**2<r*r)return 0
  if(!prior)for(const [a,b,r] of remove)if((a-x)**2+(b-z)**2<r*r)return 101
  return prior
 }
 if(air)nav.obstacle=(x,z)=>{
  let top=air(x,z)
  if(near(x,z))for(const [a,b,,h,r2] of plants)if((a-x)**2+(b-z)**2<r2)top=Math.max(h,top)
  return top
 }
}
