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
export function forest53(T,root,i,nav=null,amber={value:0}){
 if(i!==2||root.userData.forest53)return
 const batches=root.children.filter(o=>o.isInstancedMesh&&o.userData.treeStyle!==undefined)
 const stock=k=>[...new Map(batches.filter(o=>o.userData.treeStyle===k).map(o=>[o.geometry,o])).values()]
 const spruce=stock(6),larch=stock(7)
 if(!spruce.length||!larch.length)return
 const remove=[],keep=[],plants=[],rows=[[],[]]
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
 function plant(u,v,tall,spacing,edge=false){
  const x=8+C*u+S*v,z=-111-S*u+C*v
  const h=edge?12.4+rand()*3.6:tall?11.2+rand()*4.8:6.25+rand()*2.68
  const w=edge?.83+rand()*.19:tall?.88+rand()*.28:.64+rand()*.15
  const yaw=rand()*Math.PI*2
  if(span53(x,z,crossing)<5.35||span53(x,z,road)<6.65||span53(x,z,walk)<(edge?4.8:5.7)||
     lamp(x,z)||span53(x,z,approach)<7.6||span53(x,z,exit)<(tall?6.6:5.8)||
     keep.some(([a,b])=>(a-x)**2+(b-z)**2<spacing**2))return
  const mat=new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(w,h/13.23,w))
  mat.setPosition(x,0,z)
  rows[tall?1:0].push(mat)
  keep.push([x,z]);plants.push([x,z,tall?.58:w*3.1,h])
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
 function grove(u,v,edge){
  if(u<7.3||u>69.7)return
  const west=v>7.5&&v<38.3&&!(u<11&&v>23&&v<34)&&!(u>39&&u<52&&v<13)
  const east=v>52&&v<66&&u>23&&!(u>56&&v<59.4)
  if(west||east)plant(u,v,true,4.05,edge)
 }
 // Stagger the nearest trunks along the bends. The inner crowns are
 // narrower, with enough space beneath and between their lower whorls.
 const length=curve.getLength()
 for(const side of [-1,1]){
  for(let d=3+rand()*3;d<length;d+=4.65+rand()*1.7){
   const p=curve.getPointAt(d/length),t=curve.getTangentAt(d/length)
   const offset=side*(4.96+rand()*1.08)
   const x=p.x-8+t.z*offset,z=p.z+111-t.x*offset
   grove(C*x-S*z,S*x+C*z,true)
  }
 }
 // At the river, narrow grass islands frame the lamp and bridge landing.
 for(const [u,v] of [[69.1,56.8],[62.5,66],[84.3,57.6],[84.7,62.2],[84.2,66.8]])
  plant(u,v,true,4.05,true)
 for(let j=0;j<2;j++)for(let k=0;k<4;k++)
  plant(59.3+k*4.85+1.87*j+rand(),80.7+5.1*j+rand()*1.13,true,4.3)
 // Fill behind the trail with uneven, offset rows of gold larches.
 for(let j=0;j<14;j++)for(let k=0;k<13;k++){
  const u=8.1+4.62*j+rand()*1.19
  const v=7.6+4.52*k+2.26*(j%2)+rand()*1.33
  grove(u,v,false)
 }
 for(const [id,parts] of [spruce,larch].entries())for(const source of parts){
  if(!rows[id].length)continue
  let g=source.geometry,m=source.material
  if(id===1){
   // Lift the larch whorls above the understory while retaining the bole
   // and the unmodified root flare. Keep the same crown apex and silhouette.
   const needles=m.name.startsWith('枝叶')
   g=g.clone()
   const p=g.attributes.position
   for(let j=0;j<p.count;j++){
    const y=p.getY(j)
    if(needles||y>.64)p.setY(j,3.54+.7324*y)
   }
   p.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere()
   if(needles)m=larch53(m,amber)
  }
  const o=new T.InstancedMesh(g,m,rows[id].length)
  rows[id].forEach((a,j)=>o.setMatrixAt(j,a))
  o.name=source.name;o.userData.treeStyle=source.userData.treeStyle
  o.castShadow=source.castShadow;o.receiveShadow=source.receiveShadow
  o.computeBoundingSphere();root.add(o)
 }
 root.userData.forest53={replaced:remove.length,spruce:rows[0].length,larch:rows[1].length}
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
  if(near(x,z))for(const [a,b,,h] of plants)if((a-x)**2+(b-z)**2<20)top=Math.max(h,top)
  return top
 }
}
