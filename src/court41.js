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
 map.repeat.set(18,2.5);map.anisotropy=4
 const path=new T.Mesh(new T.PlaneGeometry(45,6.25).rotateX(-Math.PI/2),
  new T.MeshStandardMaterial({map,roughness:.92}))
 path.position.set(0,.016,10.475)
 path.receiveShadow=true;stage.add(path)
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
 if(Math.abs(x-328)>19||Math.abs(z+221)>23)return null
 const c=Math.cos(.94),s=Math.sin(.94)
 const along=(x-328)*c-(z+221)*s,u=Math.abs(along),v=(x-328)*s+(z+221)*c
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
