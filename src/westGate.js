import {furniture} from './streetscape.js'
import {west,outdatedEdge,secondEdge,secondRoads} from './secondRoads.js'

const iron='#334046',stone='#d7ccba',cap='#eee4d4',base='#867e72',steel='#9eabb0'
const pane='#456073',ink='#163759',ivory='#faf3d9',red='#ba4737'
const sides=[-1,1],half=Math.PI/2

// u increases south, v points out from the campus. Keep the two walkways
// free below the canopies. Closed footprints only, no invisible gate plane.
export function westHeight(x,z){
 if(x< -227||x> -183||z> -257||z< -363)return 0
 if(z> -361&&z< -283.45&&Math.abs(x+215.6-.02829*(z+284))<7.96)return 1.07
 const u=z-west[1],v=west[0]-x
 if(Math.abs(u+9.04)<2.84&&Math.abs(v+1.1)<2.98)return 3.89
 if(Math.abs(Math.abs(u)-3.78)<.37&&Math.abs(v)<1.48)return 1.25
 if(Math.abs(Math.abs(u)-4.165)<.19&&Math.abs(v)<.918)return 1.22
 if(Math.abs(Math.abs(u)-5.949)<.19&&Math.abs(v)<.918)return 1.22
 if(Math.abs(Math.abs(u)-6.35)<.44&&Math.abs(v)<.58)return 2.95
 if(Math.abs(u-9.12)<.47&&Math.abs(v+3.7)<.48)return 3.27
 return 0
}
function removeEdges(T,root){
 const g=root.getObjectByName('路缘石')?.geometry
 if(!g?.index)return
 const p=g.attributes.position,idx=g.index.array
 let end=0
 // Each surveyed block is stored as four wall quads and a top.
 for(let k=0;k<idx.length;k+=30){
  const a=idx[k],b=idx[k+12]
  const x=(p.getX(a)+p.getX(b))*.5,z=(p.getZ(a)+p.getZ(b))*.5
  if(outdatedEdge(x,z))continue
  if(end!==k)idx.copyWithin(end,k,k+30)
  end+=30
 }
 if(end<idx.length)g.setIndex(new T.BufferAttribute(idx.slice(0,end),1))
}
// Put solid kerbs on the new edges. Drop them at side roads, gate walks,
// pedestrian crossings, building approaches and the entrance plaza.
function kerbs(frame){
 for(const {path,half:w,paint} of secondRoads){
  if(!paint)continue
  for(let j=1;j<path.length;j++){
   const [x,z]=path[j-1],[X,Z]=path[j],dx=X-x,dz=Z-z
   const d=Math.hypot(dx,dz),bays=Math.ceil(d/2.28),step=d/bays
   const f=frame(x,z,Math.atan2(-dz,dx),0)
   for(const s of sides)for(let k=0;k<bays;k++){
    const a=step*(k+.5),b=s*(w+.093)
    const px=x+(a*dx-b*dz)/d,pz=z+(a*dz+b*dx)/d
    if(px< -197||pz>67||Math.min(a,d-a)<1.4)continue
    const meetsRoad=t=>secondEdge(px+t*dx/d,pz+t*dz/d)<.057
    if(meetsRoad(0)||meetsRoad(-.5*step)||meetsRoad(.5*step))continue
    if(Math.abs(pz+268.8)<7&&[-194,-178.8,-142,-114.8,-91,-51,-8,41,115].some(v=>Math.abs(px-v)<3.68))continue
    if(Math.abs(px+106)<8&&[-466,-373,-329,-289,-277,-261,-163,-58,26].some(v=>Math.abs(pz-v)<3.52))continue
    const shade=(k+2*j)%5===0?'#d8a545':'#ebbb55'
    f.box(a,.046,b,step-.013,.126,.179,shade)
   }
  }
 }
}

// The map shows a low flat roof on the north side. Its fenestration,
// cladding, names and access-control equipment are interpretive details.
function lodge(gate){
 const f=gate.shift(-9.04,-1.1)
 f.box(0,.117,0,5.63,.265,5.93,base)
 f.box(0,1.773,0,5.41,3.153,5.73,stone)
 for(let j=0;j<4;j++){
  const face=f.shift(0,0,j*half),r=j%2?2.705:2.865
  const door=j===1
  const span=door?3.29:4.52,u=door?-.89:0
  face.box(u,1.849,r+.036,span+.15,1.724,.104,iron)
  face.box(u,1.852,r+.111,span,1.604,.065,pane)
  for(let t=0;t<5;t++)face.box(u+span*(t/4-.5),1.853,r+.166,.049,1.632,.061,steel)
  face.box(u,2.241,r+.168,span+.077,.046,.051,steel)
  face.box(u,.971,r+.104,span+.32,.086,.286,cap)
  face.box(u,.9,r+.055,span+.26,.061,.157,base)
  for(let k=0;k<3;k++){
   const m=u+span*(k-1)/3
   face.box(m,2.431,r+.149,span/3-.065,.312,.022,'#69808a')
   face.box(m,1.136,r+.15,span/3-.082,.135,.021,'#354b56')
  }
  if(door){
   face.box(1.771,1.423,r+.054,1.25,2.518,.106,iron)
   face.box(1.771,1.424,r+.12,1.071,2.34,.046,pane)
   face.box(1.771,.624,r+.16,1.065,.682,.046,steel)
   face.rod([2.103,1.145,r+.24],[2.103,1.682,r+.24],.026)
  }
  for(const side of sides)face.box(side*(j%2?2.759:2.599),1.788,r+.059,.204,3.09,.124,cap)
 }
 f.box(0,3.01,2.931,4.856,.513,.13,ink)
 f.sign('哈尔滨工业大学',-.497,3.014,3.009,3.261,.377,ivory)
 f.box(1.345,3.01,3.008,.022,.337,.018,'#bda66d')
 f.sign('西门',1.847,3.01,3.018,.693,.319,ivory)
 f.box(0,3.403,0,6.254,.156,6.607,iron)
 f.box(0,3.614,0,6.351,.308,6.696,cap)
 f.box(0,3.794,0,6.412,.066,6.767,steel)
 f.box(0,3.843,0,6.075,.055,6.43,'#99968a')
 for(const side of sides){
  f.box(side*3.063,3.931,0,.143,.195,6.477,stone)
  f.box(0,3.931,side*3.19,6.03,.195,.138,stone)
 }
 f.box(-1.811,4.153,-1.866,1.26,.563,.685,steel)
 for(let k=0;k<9;k++)f.box(-2.321+k*.126,4.16,-1.516,.067,.424,.028,iron)
}
function passages(g){
 for(const s of sides){
  const edge=s*3.78
  g.box(edge,.071,0,.564,.183,2.75,base)
  g.box(edge,.161,0,.515,.076,2.722,cap)
  g.box(edge,.669,.389,.381,1.002,.516,steel)
  g.box(edge,1.138,.389,.401,.119,.534,iron)
  g.box(edge,.978,.653,.281,.136,.031,ink)
  // Raised arms point up, away from the two unobstructed traffic lanes.
  for(let j=0;j<8;j++){
   const a=j*.362
   g.rod([edge-s*.052,1.102+a,.369-.091*a],[edge-s*.052,1.466+a,.336-.091*a],.043,j%2?red:ivory)
  }
  g.box(edge,1.453,-.791,.176,2.838,.205,iron)
  g.box(s*6.35,1.412,0,.468,2.88,.616,stone)
  g.box(s*6.35,.215,0,.544,.486,.704,base)
  g.box(s*5.087,2.821,0,2.925,.153,2.61,iron)
  g.box(s*5.087,2.953,0,2.984,.15,2.659,steel)
  g.box(s*5.087,2.72,.58,1.179,.047,.097,ivory)
  for(const t of sides){
   const u=s*5.057+.892*t
   g.box(u,.483,.027,.176,.962,1.57,steel)
   g.box(u,.987,.027,.19,.062,1.587,iron)
   g.box(u,.92,.823,.109,.042,.025,'#80b5a5')
   for(const v of [-.58,.56])g.pole(u,.62,v,.041,1.18,steel)
  }
 }
 const plate=g.shift(9.12,-3.7)
 plate.pole(0,1.611,0,.059,3.264,steel)
 for(const a of [0,Math.PI]){
  const p=plate.shift(0,0,a)
  p.box(0,2.853,.066,2.307,.762,.086,ivory)
  p.box(0,2.853,.12,2.244,.706,.036,'#1e548d')
  p.sign('碧水路',0,2.952,.152,1.337,.371,ivory)
  p.sign('BISHUI LU',0,2.622,.151,1.414,.134,ivory)
 }
}

// The two central carriageways go under the junction. Only their north
// approach is visible. All below-grade coordinates are estimated.
function cutting(T,root,frame){
 const pos=[],color=[],idx=[],tint=new T.Color()
 function panel(a,b,c,d,hex){
  const i=pos.length/3
  tint.set(hex)
  for(const [u,v,dy] of [a,b,c,d]){
   pos.push(-215.6-.02829*v+u,dy-.018-5.38*(1-Math.min(1,v/77)),-284-v)
   const fade=.145+.855*Math.min(1,Math.max(.015,v/16))
   color.push(tint.r*fade,tint.g*fade,tint.b*fade)
  }
  idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 for(let n=0;n<40;n++){
  const a=2*n-2,b=a+2
  panel([-7.55,a,0],[7.55,a,0],[7.55,b,0],[-7.55,b,0],'#5b6167')
  for(const s of sides){
   const x=s*7.306
   panel([x,a,-.22],[x,a,5.46-.0698*a],[x,b,5.46-.0698*b],[x,b,-.22],n%3?'#ada99e':'#a7a295')
   if(n%4===1||n%4===2){
    const u=s*3.602
    panel([u-.07,a,.021],[u+.07,a,.021],[u+.07,b,.021],[u-.07,b,.021],'#d9d8ca')
   }
   const u=s*.126
   panel([u-.068,a,.024],[u+.068,a,.024],[u+.068,b,.024],[u-.068,b,.024],'#dfad53')
  }
 }
 panel([-7.55,-1,-1],[7.55,-1,-1],[7.55,-1,6.1],[-7.55,-1,6.1],'#11181e')
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.setIndex(idx);g.computeVertexNormals()
 const cut=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.91,side:T.DoubleSide}))
 cut.receiveShadow=true
 cut.name='华山路下穿 · 北坡道'
 root.add(cut)
 const f=frame(-215.6,-284,0,0)
 for(const s of sides){
  const side=f.shift(s*7.531,0,.02828)
  side.box(0,.104,-38.5,.526,.378,77.06,base)
  side.box(0,.319,-38.5,.452,.102,77.06,cap)
  for(const h of [.59,.934])side.box(0,h,-38.5,.107,.082,77,steel)
  for(let j=0;j<=31;j++)side.box(0,.664,-77*j/31,.123,.689,.117,iron)
 }
 f.box(0,-.235,-.012,15.597,.548,.72,base)
 f.box(0,.132,0,15.687,.304,.758,cap)
 f.box(0,.776,0,15.05,.08,.105,steel)
 f.box(0,1.057,0,15.14,.086,.113,iron)
 for(let k=-20;k<=20;k++)f.box(k*.37,.664,0,.04,.793,.065,iron)
 for(let k=-10;k<=10;k++)f.box(k*.721,-.211,-.38,.711,.262,.032,k%2?iron:'#e0aa4f')
}

// The original vertical skirt follows the old map boundary down to -8 m.
// It crosses the new trench. Move only that buried face behind the west
// retaining wall, after terrain subdivision has inserted the local vertices.
export function westSeam(root){
 const skirt=root.getObjectByName('场地基座_2')?.geometry.attributes.position
 if(!skirt)return
 for(let j=0;j<skirt.count;j++){
  const x=skirt.getX(j),z=skirt.getZ(j)
  if(z< -283.9&&z> -361.1&&Math.abs(x+221.7-.00714*(z+275.22))<.11){
   skirt.setX(j,-223.76+.02829*(z+284))
  }
 }
 skirt.needsUpdate=true
 // At the bend the street straddles two meshes. The context normally
 // sits 146 mm lower. Bring it up to the verge, leaving depth clearance.
 const yard=root.getObjectByName('校外道路与绿地 · 估计宽度')?.geometry.attributes.position
 if(yard){
  for(let j=0;j<yard.count;j++){
   const x=yard.getX(j),z=yard.getZ(j)
   if(x> -292&&x< -208&&z> -384&&z< -230)yard.setY(j,-.019)
  }
  yard.needsUpdate=true
 }
}

export function westGate(T,root){
 removeEdges(T,root)
 const {frame,finish}=furniture(T,root)
 const g=frame(...west,-half,0)
 lodge(g)
 passages(g)
 kerbs(frame)
 cutting(T,root,frame)
 const pole=frame(-113.1,-263.8,0,0)
 pole.pole(0,1.741,0,.063,3.491,steel)
 for(const [label,a,y] of [['学义路',0,3.164],['碧水路',-half,2.547]]){
  for(const angle of [a,a+Math.PI]){
   const f=pole.shift(0,0,angle)
   f.box(0,y,.093,1.869,.552,.079,ink)
   f.sign(label,0,y,.144,1.31,.347,ivory)
  }
 }
 finish()
 root.children.at(-1).name='二校区 · 西门与路缘'
}
