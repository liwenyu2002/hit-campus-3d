// Local coordinates seen from 繁荣街. u runs right across the gable, d outwards.
// Footprint inferred from the 2026 works plan. Glazing and landings follow
// the street photograph, with estimated depths and roof profile.
const X=314.5375,Z=-437.727,front=6.18,lobby=3.47,top=23.56
const landing=1.07,tread=.315,rise=landing/7,edge=5.05
export function liftHeight(x,z){
 const u=X-x,d=Z-z
 if(d<-.12||u< -2.54||u>2.57)return 0
 if(d<=lobby+.18)return 22.46
 return u<.62&&d<front+.18?top:0
}
export function liftLevel(x,z){
 if(liftHeight(x,z))return 0
 const u=X-x,d=Z-z
 if(u<.4||u>2.54||d<lobby||d>edge+6*tread)return null
 return 101+Math.round(rise*Math.min(7,Math.ceil((edge+6*tread-d)/tread))*50)
}
export function chenyiLift(T,b,material,glass,weather){
 const group=new T.Group()
 group.name='诚意楼 · 玻璃外挂电梯'
 group.position.set(X,0,Z);group.rotation.y=Math.PI
 b.add(group)
 // Batch opaque trim and outward-facing glass separately. The three
 // enclosures share one depth-tested pane mesh, with no interior duplicates.
 const xyz=[],rgb=[],norm=[],ids=[],tint=new T.Color()
 function face(points,n,c,scale){
  const i=xyz.length/3
  tint.setHex(c).multiplyScalar(scale)
  for(const p of points){xyz.push(...p);norm.push(...n);rgb.push(tint.r,tint.g,tint.b)}
  ids.push(i,i+1,i+2,i,i+2,i+3)
 }
 function rect(x0,x1,y0,y1,z0,z1,c){
  const A=[x0,y0,z1],B=[x1,y0,z1],C=[x1,y1,z1],D=[x0,y1,z1],
        E=[x0,y0,z0],F=[x1,y0,z0],G=[x1,y1,z0],H=[x0,y1,z0]
  face([A,B,C,D],[0,0,1],c,1);face([F,E,H,G],[0,0,-1],c,.89)
  face([E,A,D,H],[-1,0,0],c,.91);face([B,F,G,C],[1,0,0],c,.97)
  face([D,C,G,H],[0,1,0],c,1.08);face([A,E,F,B],[0,-1,0],c,.61)
 }
 function mesh(name,mat,opaque){
  const g=new T.BufferGeometry()
  for(const [key,data] of [['position',xyz],['normal',norm],['color',rgb]]){
   g.setAttribute(key,new T.Float32BufferAttribute(data,3));data.length=0
  }
  g.setIndex(ids.slice());ids.length=0;g.computeBoundingSphere()
  const o=new T.Mesh(g,mat);o.name=name;o.castShadow=opaque;o.receiveShadow=true;group.add(o)
 }
 const steel=0x36464c,trim=0x62737a,seal=0x202a30,rail=0xc1c6c2,stone=0x887b71
 const left=-2.32,right=2.32,shaft=.39,deck=21.89
 const post=(u,d,y,h,w,c)=>rect(u-w,u+w,y,h,d-w,d+w,c)
 // Recessed landing doors, slab edges and stainless balusters behind the glass.
 for(let j=0;j<6;j++){
  const h=landing+j*3.596
  rect(-1.18,1.18,h,h+2.73,.03,.20,seal)
  for(const s of [-1,1]){
   rect(.53*s-.51,.53*s+.51,h+.04,h+2.53,.20,.23,0x687275)
   rect(.53*s-.36,.53*s+.36,h+.54,h+2.27,.23,.25,0x33464d)
  }
  rect(left+.036,right-.036,h-.245,h,-.03,lobby-.044,trim)
  rect(left+.057,right-.057,h-.22,h-.068,lobby-.042,lobby-.012,steel)
  for(const s of [-1,1]){
   const x=s*2.115
   for(let k=0;k<12;k++)post(x,.25+.269*k,h,h+1.01,k%4?.013:.024,rail)
   rect(x-.032,x+.032,h+.979,h+1.034,.106,3.27,rail)
  }
  if(j){
   for(let k=0;k<7;k++)post(.55+.258*k,3.225,h,h+.997,.016,rail)
   rect(.47,2.15,h+.975,h+1.032,3.19,3.26,rail)
  }
 }
 // Four guide lines, a car between levels and dark steel inside the shaft.
 for(const x of [-2.08,.15])for(const d of [3.76,5.91])post(x,d,.18,23.24,.074,trim)
 for(let k=0;k<5;k++)post(-1.33+k*.139,3.74,.22,23.24,.019,seal)
 rect(-1.99,.035,8.19,10.92,3.89,5.83,0x48616a)
 rect(-1.91,-.04,8.59,10.63,5.83,5.86,0x21434c)
 for(const h of [8.22,10.84])rect(-2.04,.082,h,h+.08,3.85,5.87,0xb8c3c2)
 // Stone plinth, front landing and stairs. The door opens beside the lift.
 rect(-2.4,2.4,.01,.88,0,3.56,stone)
 rect(-2.4,.45,.01,1.05,3.56,front+.054,stone)
 rect(.45,2.39,.01,1.016,3.56,edge,stone)
 rect(.43,2.44,1.016,landing,3.47,edge+.03,0xb8afa0)
 for(let j=0;j<6;j++){
  const y=landing-rise*(j+1),d=edge+tread*j
   rect(.42,2.41,0,y,d,d+tread,0x9d948b)
   rect(.405,2.425,y-.04,y+.005,d+.022,d+tread+.024,0xc5bdb2)
 }
 for(const x of [.55,2.284]){
  for(let j=0;j<=6;j++){
   const y=landing-rise*j,d=edge+tread*j
   post(x,d,y-.15,y+.938,j%3?.015:.033,rail)
  }
  for(const offset of [.31,.924]){
   const y=landing+offset
   const pts=(u,t)=>[[u,y+t,edge],[u,y+t-6*rise,edge+6*tread]]
   const [a,b]=pts(x-.033,0),[c,d]=pts(x+.033,0),[e,f]=pts(x-.033,.057),[g,h]=pts(x+.033,.057)
   face([a,b,f,e],[-1,0,0],rail,.91);face([d,c,g,h],[1,0,0],rail,1)
   face([e,f,h,g],[0,.899,.437],rail,1.1);face([b,d,h,f],[0,0,1],rail,.97)
  }
 }
 for(let j=0;j<6;j++)post(2.284,3.62+j*.24,landing,2.01,.019,rail)
 rect(2.255,2.313,1.994,2.051,lobby,edge,rail)
 rect(.56,2.16,1.07,3.58,lobby-.12,lobby+.036,seal)
 for(const u of [1.025,1.706]){
  rect(u-.322,u+.322,1.105,3.45,lobby+.037,lobby+.054,0x537079)
  rect(u-.284,u+.284,1.33,3.39,lobby+.054,lobby+.07,0x283a43)
 }
 for(const x of [1.29,1.44])post(x,lobby+.124,1.81,2.51,.021,rail)
 // Flush panel joints and round-looking point clamps at the seam intersections.
 const spans=[[left,0,left,lobby,3],[left,lobby,left,front,2],[left,front,shaft,front,3],[shaft,front,shaft,lobby,2],
              [shaft,lobby,right,lobby,2],[right,lobby,right,0,3]]
 const layers=[1.07]
 for(let k=1;k<=11;k++)layers.push(landing+1.798*k)
 for(const [a,b,c,d,n] of spans){
  const end=b===front||d===front?top:deck
  const row=(h,t,color)=>rect(Math.min(a,c)-t,Math.max(a,c)+t,h-t,h+t,Math.min(b,d)-t,Math.max(b,d)+t,color)
  for(let j=0;j<=n;j++){
   let x=a+(c-a)*j/n,z=b+(d-b)*j/n
   const start=b===lobby&&d===lobby&&j===1?3.58:1.055
   if(j<n)post(x,z,start,end,j===0?.047:.021,j===0?steel:seal)
   for(const y of layers){
    if(y<start||j===n)continue
    for(const sign of j===0?[1]:[-1,1]){
     const u=x+Math.sign(c-a)*sign*.078,v=z+Math.sign(d-b)*sign*.078
     post(u,v,y+.057,y+.107,.039,0x96a1a4)
    }
   }
  }
  for(const [i,y] of layers.entries())if(!(b===lobby&&d===lobby&&y<3.58))row(y,i%2?.019:.042,i%2?seal:steel)
  if(end===top)row(22.31,.048,steel)
 }
 rect(left-.055,right+.055,deck-.19,deck,-.035,lobby+.035,steel)
 rect(left-.11,right+.11,deck,deck+.078,-.036,lobby+.06,0x97a6a8)
 rect(left-.06,shaft+.06,top-.242,top-.09,lobby-.06,front+.06,steel)
 rect(left-.092,shaft+.092,top-.09,top,lobby-.097,front+.093,0x9ba9a9)
 rect(left+.12,shaft-.12,top,top+.024,lobby+.12,front-.12,0x72838b)
 // Threshold, direction marker and a paved apron that reaches the sidewalk.
 rect(-2.41,.469,.06,.925,front+.055,front+.082,0xd2cbc1)
 rect(-2.425,.48,.921,1.068,front+.054,front+.093,steel)
 rect(-1.23,-.81,.924,1.064,front+.094,front+.105,0x2889ac)
 rect(-1.116,-.864,.983,1.008,front+.106,front+.119,0xf5fdff)
 face([[-1.17,.995,front+.12],[-1.078,.942,front+.12],[-1.078,1.048,front+.12],[-1.17,.995,front+.12]],[0,0,1],0xffffff,1)
 for(let j=0;j<9;j++)for(let k=0;k<12;k++){
  const u=-4.91+k*.796,d=4.8+j*.533
  if(d<6.04&&u> -3.1&&u<1.9)continue
  rect(u,u+.793,.014,.113,d,d+.529,[0xafa89f,0xb6afa5,0xb0aaa5,0xaaa7a2][(k*15+j*j+j*k)%4])
 }
 // Parked bicycles on either side, kept clear of the steps.
 function bike(u,d,angle,paint){
  const cs=Math.cos(angle),sn=Math.sin(angle)
  function pt(x,y,z=0){return new T.Vector3(u+x*cs-z*sn,.115+y,d+x*sn+z*cs)}
  function rod(A,B,r,c){
   const axis=B.clone().sub(A).normalize()
   const v=new T.Vector3().crossVectors(axis,Math.abs(axis.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize()
   const w=new T.Vector3().crossVectors(axis,v)
   for(let j=0;j<5;j++){
    const dir=k=>v.clone().multiplyScalar(Math.cos(k*1.256637)).addScaledVector(w,Math.sin(k*1.256637))
    const a=dir(j).multiplyScalar(r),b=dir(j+1).multiplyScalar(r)
    face([A.clone().add(a),A.clone().add(b),B.clone().add(b),B.clone().add(a)],dir(j+.5).toArray(),c,1)
   }
  }
  for(const x of [-.51,.51]){
   const wheel=j=>pt(x+.315*Math.cos(j*Math.PI/10),.34+.315*Math.sin(j*Math.PI/10))
   for(let j=0;j<20;j++){
    rod(wheel(j),wheel(j+1),.021,0x242327)
    if(j%2===0)rod(pt(x,.34),wheel(j),.005,trim)
   }
  }
  const a=pt(-.51,.34),b=pt(-.177,.85),c=pt(-.056,.284),e=pt(.352,.846)
  for(const [l,r] of [[a,b],[b,c],[c,a],[c,e],[b,e],[e,pt(.51,.34)]])rod(l,r,.019,paint)
  rod(b,pt(-.21,.97),.024,steel);rod(pt(-.326,.98),pt(-.092,.98),.047,seal)
  rod(e,pt(.285,1.055),.018,trim);rod(pt(.285,1.055,-.233),pt(.285,1.055,.233),.021,steel)
 }
 bike(-3.71,6.5,1.07,0x52636b);bike(-2.9,6.98,1.31,0x9e3822)
 bike(3.42,6.24,1.27,0x334957);bike(4.01,6.48,1.07,0x88372d)
 // Short return above the low roof.
 for(let j=0;j<=3;j++)post(left+j*(shaft-left)/3,lobby,deck,top,.028,trim)
 mesh('诚意楼 · 井道与六层候梯厅',material,true)
 function panel(a,b,c,d,y,h){
  const l=Math.hypot(c-a,d-b)
  face([[a,y,b],[c,y,d],[c,h,d],[a,h,b]],[(b-d)/l,0,(c-a)/l],0xffffff,1)
 }
 for(const [a,b,c,d] of spans)panel(a,b,c,d,b===lobby&&d===lobby?3.58:1.05,b===front||d===front?top-.24:deck-.19)
 panel(shaft,lobby,left,lobby,deck+.08,top-.24)
 mesh('诚意楼 · 点支式玻璃',glass,false)
 addIvy(T,group,weather)
}

// One cut-out sheet wrapped round the corner. Build the leaf atlas once,
// leaving the actual windows visible. Retain bare stems in snow.
function addIvy(T,group,weather){
 const c=document.createElement('canvas');c.width=768;c.height=1024
 const ctx=c.getContext('2d'),s=54
 let seed=42
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const branches=[]
 for(let j=0;j<94;j++){
  let x=2.4+rand()*13.65,y=.78+rand()*.54
  const h=7.5+Math.min(7,x*.62)+rand()*4.2-Math.max(0,x-13)*2.9
  ctx.beginPath();ctx.moveTo((x-2.3)*s,1024-y*s)
  for(;y<h;y+=.14){
   x+=rand()*.214-.107
   if(x<2.43||x>16.18)break
   ctx.lineTo((x-2.3)*s,1024-y*s)
   branches.push([x,y])
  }
  ctx.lineWidth=.55+rand()*1.6;ctx.strokeStyle='#563626';ctx.stroke()
 }
 const colors=['#584027','#89301b','#ae4821','#bd6528','#772919','#b9762a','#9a3d21','#7d5324','#613124']
 for(const [x,y] of branches){
  if(rand()<.13)continue
  for(let j=0;j<4;j++){
   const u=x+rand()*.56-.28,v=y+rand()*.53-.27,r=3.4+rand()*4.7
   if(u<2.37||v<.78)continue
   const a=(rand()-.5)*2.2,t=Math.sin(a),k=Math.cos(a)
   ctx.setTransform(k,t,-t,k,(u-2.3)*s,1024-v*s)
   ctx.fillStyle=colors[Math.floor(rand()*colors.length)]
   ctx.beginPath();ctx.moveTo(0,r);ctx.lineTo(-r*.88,-r*.3);ctx.lineTo(-r*.3,-r*.23)
   ctx.lineTo(0,-r*.75);ctx.lineTo(.31*r,-.29*r);ctx.lineTo(.92*r,-.44*r);ctx.fill()
  }
 }
 ctx.resetTransform()
 for(const x of [3.31,5.82,8.27])for(let j=0;j<5;j++){
  const y=j?1.321+3.596*j:1.172,h=j?1.926:2.415
  ctx.clearRect((x-3.12)*s,1024-(y+h-.085)*s,1.64*s,(h-.16)*s)
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mat=new T.MeshLambertMaterial({map,alphaTest:.4,side:T.DoubleSide})
 const g=new T.BufferGeometry(),end=2.3+768/s,corner=13.92,h=1024/s,f=(corner-2.3)*s/768
 g.setAttribute('position',new T.Float32BufferAttribute([2.3,0,.19,corner,0,.19,corner,0,.19-end+corner,2.3,h,.19,corner,h,.19,corner,h,.19-end+corner],3))
 g.setAttribute('uv',new T.Float32BufferAttribute([0,0,f,0,1,0,0,1,f,1,1,1],2))
 g.setIndex([0,1,4,0,4,3,1,2,5,1,5,4]);g.computeVertexNormals()
 const ivy=new T.Mesh(g,mat);ivy.name='诚意楼 · 转角爬山虎';ivy.receiveShadow=true
 mat.onBeforeCompile=shader=>{
  shader.uniforms.icy=weather
  shader.fragmentShader='uniform float icy;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>',`
   if(icy>.5 && diffuseColor.r>.116)discard;
   #include <alphatest_fragment>
  `)
 }
 group.add(ivy)
}
