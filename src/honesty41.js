import {chenyiLift} from './chenyiLift.js'
// 诚意楼. HIT campus photo archive 202005260911031905351392 (north),
// 202005140933071356883617 (west), 202005140933062069178833 (return),
// panoramas Y47 / Y49. Offsets and obscured details estimated, metres.
// Keep the original footprint, arcade, green roof and three bridge sockets.
export function honesty41(T,root,i,winter){
 if(i!==0||root.getObjectByName('诚意楼 · 建筑复核'))return
 const b=root.children.find(q=>q.userData?.label==='诚意楼'||q.name==='诚意楼')
 const face=b?.children.find(q=>q.isMesh&&q.material?.name==='建筑与景观')
 const panes=root.children.filter(o=>o.isInstancedMesh&&o.name.startsWith('公寓窗·石窗2'))
 if(!face||!panes.length)return
 const near=(x,a)=>Math.abs(x-a)<.014
 const north=[-8.27,-5.82,-3.31,0,3.31,5.82,8.27]
 const west=[5.05,7.91,12.02,14.92]
 const a=new T.Matrix4(),V=new T.Vector3(),S=new T.Vector3(),Q=new T.Quaternion()
 const glass=[],count={north:0,west:0,return:0,slot:0,stair:0}
 // Never change the shared window templates. Edit only instances anchored
 // to the six measured wall planes, including their exact ground returns.
 for(const o of panes){
  let n=0,dirty=false
  for(let k=0;k<o.count;k++){
   o.getMatrixAt(k,a)
   const e=a.elements,x=e[12],y=e[13],z=e[14]
   if(x>=300&&x<=326&&z>=-438&&z<=-381.6){
    a.decompose(V,Q,S)
    let side=0
    if(near(z,-437.753)&&x>303.5&&x<325.5){
     if(near(x,314.5375)){dirty=true;continue}
     V.x=314.5375+north[Math.round((x-304.04)/3.50)]
     S.x=1.775;side=2;count.north++
    }else if(near(x,303.384)&&Math.abs(z+413.085)<15.13){
     const d=z+413.085
     if(Math.abs(d)>3){
      const j=Math.round((Math.abs(d)-4.925)/3.385)
      V.z=-413.085+Math.sign(d)*west[j];S.x=1.947
     }else S.x=1.89
     count.west++;side=1
    }else if(near(z,-386.231)&&x>302&&x<306){
     if(x<304){
      // A single broad sash on the south return, not two touching ones.
      V.x=304.888;S.x=2.479;count.return++;side=3
     }else{
      // The other openings are the slim stair lights on the next plane.
      const floor=y<2?0:Math.round((y-1.321)/3.596)
      if(floor>4){dirty=true;continue}
      V.set(306.995,floor?1.532+4.061*floor:1.15,-385.477)
      S.set(.838,floor?2.116:2.386,1)
      Q.setFromAxisAngle(new T.Vector3(0,1,0),-Math.PI/2)
      side=1;count.slot++
     }
    }else if(near(x,306.995)&&near(z,-383.965)){
     V.z=-383.181;S.x=2.007;side=1;count.stair++
    }
    if(side){
     a.compose(V,Q,S);dirty=true
     glass.push([side,V.x,V.y,V.z,S.x,S.y])
    }
   }
   if(dirty)o.setMatrixAt(n,a)
   n++
  }
  if(dirty){
   o.count=n;o.instanceMatrix.needsUpdate=true
   o.boundingBox=null;o.computeBoundingSphere()
  }
 }
 if(!glass.length)return
 // Move both parts of the tree out of the new stair footprint.
 for(const o of root.children)if(o.isInstancedMesh&&o.name==='乔木5'){
  for(let k=0;k<o.count;k++){
   o.getMatrixAt(k,a)
   if(!near(a.elements[12],312.279)||!near(a.elements[14],-444.731))continue
   a.elements[12]=307.62;o.setMatrixAt(k,a)
   o.instanceMatrix.needsUpdate=true;o.boundingBox=null;o.computeBoundingSphere()
  }
 }
 // Retain the original A/C units, registering the north units to the jambs.
 for(const o of root.children)if(o.isInstancedMesh&&o.name==='哈工大外机'){
  let changed=false
  for(let k=0;k<o.count;k++){
   o.getMatrixAt(k,a)
   const e=a.elements
   if(!near(e[14],-437.852)||e[12]<305||e[12]>325)continue
   const j=e[12]<310?1:e[12]<320?4:5
   e[12]=314.5375+north[j]+.416;o.setMatrixAt(k,a);changed=true
  }
  if(changed){o.instanceMatrix.needsUpdate=true;o.boundingBox=null;o.computeBoundingSphere()}
 }
 // The old ground bars and side door belong to the masonry mesh. Cull only
 // triangles entirely inside these strips, leaving the structural skin alone.
 const g=face.geometry,p=g.attributes.position
 const idx=g.index?.array||Uint32Array.from({length:p.count},(_,j)=>j)
 const cut=new Uint8Array(p.count)
 for(let j=0;j<p.count;j++){
  const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
  if(Math.abs(x-314.5375)<1.94&&z< -437.69&&z> -440.67&&y<3.86)cut[j]=1
  if(y>1.144&&y<3.615){
   if(z< -437.896&&z> -437.998&&x>302.76&&x<326.26)cut[j]=1
   if(x>303.12&&x<303.242&&Math.abs(z+413.085)>3.68&&Math.abs(z+413.085)<16.36)cut[j]=1
   if(z> -386.091&&z< -385.991&&x>301.53&&x<306.14)cut[j]=1
  }
  if(x>306.80&&x<307.14&&z> -385.79&&z< -382.14&&y>.432&&y<4.508)cut[j]=1
 }
 let n=0
 for(let j=0;j<idx.length;j+=3){
  if(cut[idx[j]]&&cut[idx[j+1]]&&cut[idx[j+2]])continue
  idx[n++]=idx[j];idx[n++]=idx[j+1];idx[n++]=idx[j+2]
 }
 if(n<idx.length)g.setIndex(new T.BufferAttribute(idx.slice(0,n),1))
 // A single indexed mesh in survey space shares the district shader, so
 // frost, sun and twilight follow the building on every platform.
 const xyz=[],rgb=[],norm=[],indices=[],col=new T.Color()
 let X=0,Z=0,tx=1,tz=0
 function wall(side,x,z){
  X=x;Z=z
  tx=side===1?0:side===2?-1:1
  tz=side===1?1:0
 }
 function quad(v,x,y,z,c,f=1){
  const at=xyz.length/3
  col.setHex(c).multiplyScalar(f)
  for(const [u,h,d] of v){
   xyz.push(X+u*tx-d*tz,h,Z+u*tz+d*tx)
   rgb.push(col.r,col.g,col.b)
   norm.push(tx*x-tz*z,y,tz*x+tx*z)
  }
  indices.push(at,at+1,at+2,at,at+2,at+3)
 }
 function box(u,y,d,w,h,t,c,back=false){
  const l=u-w*.5,r=u+w*.5,b0=y,a=y+h,f=d+t*.5,k=d-t*.5
  const A=[l,b0,f],B=[r,b0,f],C=[r,a,f],D=[l,a,f],E=[l,b0,k],F=[r,b0,k],G=[r,a,k],H=[l,a,k]
  quad([A,B,C,D],0,0,1,c)
  quad([E,A,D,H],-1,0,0,c,.89);quad([B,F,G,C],1,0,0,c,.93)
  quad([D,C,G,H],0,1,0,c,1.04);quad([A,E,F,B],0,-1,0,c,.69)
  if(back)quad([F,E,H,G],0,0,-1,c)
 }
 for(const [side,x,y,z,w,h] of glass){
  wall(side,x,z)
  const stone=side===2?0xb35a4c:0xb75a4b
  // Dark upper reveal, narrow raised return and a pale sloping drip edge.
  for(const sign of [-1,1]){
   box(sign*(w*.5+.029),y-.006,.05,.07,h+.056,.146,stone)
   box(sign*(w*.5-.018),y+.014,.103,.036,h-.034,.041,0xa89d8f)
  }
  box(0,y+h+.034,.077,w+.138,.087,.167,stone)
  box(0,y+h-.032,.085,w-.073,.065,.074,0x736961)
  box(0,y-.053,.197,w+.079,.083,.163,0xd3caba)
  if(y<1.3){
   const bars=w<1.2?4:Math.round(w/.25)
   for(let k=0;k<bars;k++)box(((k+.5)/bars-.5)*w,y+.047,.22,.023,h-.08,.022,0x696662,true)
   for(const b of [.077,h*.757,h-.06])box(0,y+b,.213,w,.039,.031,0x6a6560,true)
  }
 }
 // Dark green transom, glazed four-leaf entry below the original canopy.
 wall(1,307.119,-383.315)
 box(0,.445,.101,2.78,4.016,.111,0x4c403b)
 box(0,3.228,.166,2.595,1.083,.04,0x254943)
 for(let k=0;k<4;k++)box((k-1.5)*.636,.596,.157,.59,2.442,.04,0x30444c)
 for(let k=-2;k<=2;k++)box(.636*k,.505,.187,.059,2.641,.083,0xbcb9ae)
 for(const k of [.498,.81,2.814,3.109,4.311])box(0,k,.193,2.62,.072,.09,0xb1a998)
 for(const k of [-1,1])box(.168*k,1.372,.274,.034,.614,.084,0xd3c8b8,true)
 // Rainwater downpipes on the setback and the north gable.
 for(const [s,x,z] of [[1,307.119,-386.097],[2,303.02,-437.727],[2,326.675,-437.727]]){
  wall(s,x,z)
  box(0,.315,.117,.121,22.086,.131,0xaaa69c,true)
  for(let k=0;k<7;k++)box(0,.408+3.55*k,.119,.147,.051,.149,0x756d65,true)
 }
 // Brick border at the two existing planting beds. Real hedge gaps at both
 // entrances stay clear of the footways, stairs, and the A03 bridge pier.
 let seed=10410354
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 for(const [lo,hi] of [[-438.116,-419.627],[-406.733,-386.094]]){
  wall(1,298.143,lo)
  const L=hi-lo,m=Math.ceil(L/.56)
  for(let j=0;j<m;j++){
   const a=(j+.5)*L/m,h=.51+.056*rand()
   box(a,.375,.024*rand(),L/m+.008,h,1.044+.073*rand(),[0x505c2a,0x505c29,0x4e5926,0x4d5825][Math.floor(rand()*4)],true)
  }
 }
 const geo=new T.BufferGeometry()
 for(const [key,data] of [['position',xyz],['normal',norm],['color',rgb]])geo.setAttribute(key,new T.Float32BufferAttribute(data,3))
 geo.setIndex(indices);geo.computeBoundingSphere()
 const o=new T.Mesh(geo,face.material)
 o.name='诚意楼 · 建筑复核';o.userData={counts41:count,removed41:(idx.length-n)/3}
 o.receiveShadow=o.castShadow=true
 b.add(o)
 const pane=b.children.find(m=>m.material?.name==='暖廊透光玻璃')
 chenyiLift(T,b,face.material,pane.material,winter)
}
