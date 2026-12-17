// Xidazhi St, no. 55. OSM ways 1092671166–71, HIT campus map and March
// 2025 oblique. The lane spacing, ironwork and gate depths are estimates.
const trees=[
 [-285,136],[-285,145],[-284,155],[-285,165],[-284,175],[-283,183],
 [-274,179],[-264,179],[-255,179],[-245,179],[-239,169],[-238,160],
 [-278,231],[-267,234],[-257,236],[-247,236],[-241,245],[-241,252],
 [-203,155],[-194,154],[-188,151],[-180,151],[-171,154],[-162,155],
 [-156,189],[-156,199],[-151,214],[-144,220],[-132,221],[-120,222],
 [-123,143],[-121,156],[-111,161],[-105.8,169],[-106,179],[-115,184],
 [-125,183],[-130,173],[-131,162],[-99,141],[-89,140],[-79,139],[-69,139],
 [-59,138],[-49,138],[-41,138],[-42,148],[-41,158],[-40,168]
]
export function yardTrees51(i){
 return i===0?trees.map(([x,z],k)=>[x,z,.84+(k*7%11)*.025,1+(k%2)]):[]
}

// Paint the markings into the same opaque surface as the rubber and turf.
// One atlas holds the track, a repeated court, and the two gate plaques.
function markings(T){
 const sheet=document.createElement('canvas')
 const scale=15
 sheet.width=86*scale;sheet.height=106*scale
 const p=sheet.getContext('2d')
 const red='#b65344',green='#277c60',chalk='#f4ebd7',tau=Math.PI*2
 p.scale(scale,scale)
 function rect(x,z,w,d,c){p.fillStyle=c;p.fillRect(x,z,w,d)}
 function line(x,z,X,Z){
  p.beginPath();p.moveTo(x,z);p.lineTo(X,Z);p.stroke()
 }
 function arc(x,z,r,a=0,b=tau){
  p.beginPath();p.arc(x,z,r,a,b);p.stroke()
 }
 rect(0,0,86,106,green)
 p.save();p.translate(30,51)
 function loop(r,fill){
  p.beginPath()
  p.arc(0,-10,r,Math.PI,tau)
  p.arc(0,10,r,0,Math.PI)
  p.closePath()
  if(fill){p.fillStyle=fill;p.fill()}else p.stroke()
 }
 p.lineWidth=.098;p.strokeStyle=chalk
 // Long sprint straight on the west, short jump runway opposite.
 rect(-27,-47,9.48,100,red);rect(17.52,-10,9.42,47,red)
 loop(26.5,red);loop(17.52,'#248867')
 for(let j=0;j<=8;j++){
  const r=17.52+j*1.1225
  loop(r)
  line(-r,-46,-r,-10);line(-r,10,-r,52)
  line(r,10,r,36)
 }
 p.fillStyle=chalk;p.textAlign='center';p.textBaseline='middle'
 p.font='bold 0.86px Arial, sans-serif'
 for(let sign of [1,-1]){
  for(let z of [-10,10,35])line(sign*17.52,z,sign*26.5,z)
  for(let k=0;k<8;k++){
   p.save();p.translate(sign*(18.08125+k*1.1225),-9*sign)
   if(sign>0)p.rotate(Math.PI)
   p.fillText(String(k+1),0,0);p.restore()
  }
 }
 rect(28,-37,3,26,'#a34437')
 for(let x of [28,29.5,31])line(x,-37,x,-11)
 line(28,-11,31,-11)
 p.lineWidth=.086;p.strokeStyle='#e2e9c4'
 p.strokeRect(-13.6,-20.7,27.2,41.4)
 line(-13.6,0,13.6,0);arc(0,0,3.45)
 arc(0,-20.7,8,0,Math.PI);arc(0,20.7,8,Math.PI,tau)
 p.rotate(Math.PI/2);p.font='900 6.4px Arial, sans-serif';p.fillStyle='#bf2936'
 Array.from('HITFZ').forEach((s,k)=>p.fillText(s,6*(k-2),0,5.5))
 p.restore()
 p.save();p.translate(75,17)
 rect(-10,-17,20,34,'#b55645');rect(-7.5,-14,15,28,'#337b6d')
 p.strokeStyle=chalk;p.lineWidth=.109
 for(let k=0;k<2;k++){
  p.rotate(Math.PI)
  rect(-2.45,-14,4.9,5.8,'#ba5c46')
  p.strokeRect(-2.45,-14,4.9,5.8)
  arc(0,-8.2,1.8)
  const a=Math.acos(6.6/6.75)
  arc(0,-12.425,6.75,a,Math.PI-a)
  for(const s of [-1,1])line(s*6.6,-14,s*6.6,-12.425+6.75*Math.sin(a))
 }
 line(-7.5,0,7.5,0);arc(0,0,1.8);p.strokeRect(-7.5,-14,15,28)
 p.restore()
 p.save();p.resetTransform()
 const plaque='哈尔滨工业大学附属中学校'
 rect(66*scale,36*scale,4*scale,49*scale,'#f3ead3')
 p.font='bold 51px CampusSong,CampusSans,"Songti SC", SimSun, serif';p.textAlign='center';p.textBaseline='middle'
 p.fillStyle='#26211d'
 Array.from(plaque).forEach((s,k)=>p.fillText(s,68*scale,(38.5+4*k)*scale,55))
 rect(71*scale,36*scale,6*scale,4*scale,'#144d84')
 p.fillStyle='#ffffff';p.font='bold 46px Arial, sans-serif';p.fillText('55',74*scale,38*scale)
 p.restore()
 const tex=new T.CanvasTexture(sheet)
 tex.colorSpace=T.SRGBColorSpace;tex.flipY=false;tex.anisotropy=4
 return tex
}

export function yard51(THREE,bld,i,nav,winter){
 if(i!==0||bld.userData.yard51)return
 bld.userData.yard51=true
 const T=THREE,parts=[],pts=[],uv=[],index=[]
 const top=-.039
 function box(x,y,z,w,h,d,c,angle=0){
  parts.push([x,y,z,w,h,d,c,angle])
 }
 function quad(a,b,c,d,u,v,w,h){
  const n=pts.length/3
  pts.push(...a,...b,...c,...d)
  index.push(n,n+1,n+2,n,n+2,n+3)
  for(let [x,z] of [[u,v],[u,v+h],[u+w,v+h],[u+w,v]])uv.push(x/86,z/106)
 }
 function pad(x,z,w,h,a,u,v){
  const cos=Math.cos(a),sin=Math.sin(a)
  const at=(s,t)=>[x+s*cos+t*sin,top,z-s*sin+t*cos]
  quad(at(-w/2,-h/2),at(-w/2,h/2),at(w/2,h/2),at(w/2,-h/2),u,v,w,h)
  // The district base is -0.146. Cover the reveal at low camera angles.
  for(let sign of [-1,1]){
   const edge=(s,t,W,H)=>{
    const [X,,Z]=at(s,t)
    box(X,-.129,Z,W,.17,H,0x554e45,a)
   }
   edge(0,sign*(h/2-.019),w,.038)
   edge(sign*(w/2-.019),0,.038,h-.076)
  }
 }
 // 53 × 73 m outside the lane lines. Continue only the west straight
 // past the northern bend, leaving the rear building and passages clear.
 pad(-185.5,194.5,63,88,0,.5,2)
 quad([-214.5,top,238.5],[-214.5,top,252],[-205.02,top,252],[-205.02,top,238.5],3,90,9.48,13.5)
 const teal=0x196558,white=0xede8d9,iron=0x313335,brass=0xb57e46
 function court(x,z,a){
  pad(x,z,16.4,31.5,a,66.8,1.25)
  for(let side of [-1,1]){
   const yaw=a+(side<0?Math.PI:0)
   const post=(s,y,t,w,h,d,c,b=0)=>box(x+s*Math.cos(yaw)+t*Math.sin(yaw),top+y,
    z-s*Math.sin(yaw)+t*Math.cos(yaw),w,h,d,c,yaw+b)
   post(0,.165,15,.77,.33,1.24,teal)
   post(0,1.72,15,.205,3.04,.214,teal)
   post(0,3.28,13.925,.16,.19,2.34,teal)
   post(0,3.445,12.84,1.8,1.06,.081,white)
   post(0,3.445,12.79,1.68,.94,.026,0x809b9c)
   for(let s of [-1,1]){
    post(.291*s,3.282,12.765,.038,.46,.036,white)
    post(0,3.282+.212*s,12.764,.56,.039,.04,white)
   }
   post(0,3.05,12.69,.095,.041,.194,0xcb4e25)
   for(let k=0;k<10;k++){
    const b=k*Math.PI/5
    post(.226*Math.sin(b),3.05,12.425+.226*Math.cos(b),.151,.03,.03,0xcb4e25,b)
   }
  }
 }
 for(let [x,z] of [[-270.8,149.8],[-251.3,149.2]])court(x,z,.018)
 for(let [x,z] of [[-91.36,169.96],[-74.79,168.51],[-58.22,167.06]])court(x,z,.0873)

 // View from the street faces +z. The gap in the historical facade is
 // bridged by a low, dark flat roof. The entrance is beside the east wing.
 const ochre=0xd9a151,stone=0x827971,glass=0x3a4547
 box(-183.4,1.77,137.19,20.89,3.89,4.38,0x5d4d40)
 box(-183.4,3.81,137.19,20.96,.26,4.96,iron)
 for(let s of [-1,1]){
  for(let k=0;k<10;k++){
   let x=-192.4+2*k
   box(x,1.94,137.19+s*2.21,1.83,2.07,.066,glass)
   box(x,2.55,137.19+s*2.256,1.85,.061,.04,iron)
   box(x,1.94,137.19+s*2.26,.066,2.08,.043,iron)
  }
 }
 function fence(lo,hi,z){
  const n=Math.round((hi-lo)/4.4),pitch=(hi-lo)/n
  for(let k=0;k<=n;k++){
   const x=lo+k*pitch
   box(x,1,z,.46,2.35,.52,ochre)
   box(x,.18,z,.54,.66,.6,stone)
   box(x,2.23,z,.58,.15,.64,white)
   if(k===n)break
   box(x+pitch/2,.108,z,pitch-.44,.56,.36,stone)
   for(let y of [.49,1.86,2])box(x+pitch/2,y,z,pitch-.42,.052,.078,iron)
   for(let k=0;k<17;k++)box(x+.24+(k+.5)*(pitch-.48)/17,1.236,z,.042,1.73,.046,iron)
  }
 }
 fence(-288,-239.2,129.75)
 fence(-127.8,-125.56,129.65)
 fence(-110.75,-32.2,129.65)
 for(let x of [-127.8,-32.2])box(x,1,132.36,.34,2.34,5.1,ochre)
 for(let x of [-120.13,-111.47]){
  box(x,2.12,130,1.13,4.58,1.16,ochre)
  box(x,.127,130,1.37,.62,1.39,stone)
  box(x,4.42,130,1.38,.23,1.39,white)
  box(x,4.648,130,1.03,.237,1.03,ochre)
  box(x,4.81,130,.68,.115,.68,white)
  box(x,4.94,130,.32,.165,.32,stone)
  box(x,5.078,130,.47,.122,.47,white)
  box(x,5.21,130,.34,.147,.34,white)
  box(x,5.319,130,.21,.079,.21,white)
 }
 function plaque(x,y,w,h,u,v,W,H){
  quad([x+w/2,y+h/2,129.396],[x+w/2,y-h/2,129.396],
       [x-w/2,y-h/2,129.396],[x-w/2,y+h/2,129.396],u,v,W,H)
 }
 plaque(-120.13,2.348,.44,3.55,66,36,4,49)
 plaque(-111.47,2.84,.67,.45,71,36,6,4)
 for(let s of [-1,1]){
  const x=-115.8+s*1.872
  for(let y of [.12,.45,1.85,2.07])box(x,y,130,3.74,.069,.085,iron)
  for(let j=-10;j<=10;j++)box(x+.175*j,1.111,130,.052,2.239,.052,iron)
  box(x-s*1.812,1.08,130,.113,2.42,.116,iron)
  const seat=x-s*1.654
  box(seat,1.257,129.94,.21,.237,.096,brass)
  box(seat,1.257,129.877,.12,.107,.066,0x875233)
  // Bronze ring pulls on the two leaves.
  for(let k=0;k<12;k++){
   const a=k*Math.PI/6
   box(seat+.072*Math.cos(a),1.19+.072*Math.sin(a),129.83,.031,.031,.032,brass)
  }
 }
 // Guard booth, with projecting eaves and a white sill.
 box(-123.04,1.48,132.02,4.69,3.28,4.16,ochre)
 box(-123.04,3.16,132.02,5.09,.225,4.6,0x706251)
 box(-123.04,1.79,132.02,4.77,1.42,4.23,glass)
 box(-123.04,1.053,132.02,4.9,.106,4.36,white)
 for(let s of [-1,1]){
  for(let y of [2.2,2.52])box(-123.04,y,132.02+s*2.129,4.82,.089,.087,white)
  for(let k=-2;k<=2;k++)box(-123.04+k*1.161,1.8,132.02+s*2.126,.105,1.47,.09,white)
 }

 // The entrance markings stop at the curb line, outside the public sidewalk.
 for(let x of [-117.77,-113.83])box(x,-.109,142.83,.101,.119,23.6,0xd7b64b)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);g.computeVertexNormals()
 const mat=new T.MeshLambertMaterial({map:markings(T),polygonOffset:true,polygonOffsetFactor:-.28,polygonOffsetUnits:-2})
 mat.onBeforeCompile=s=>{
  s.uniforms.frost51=winter
  s.fragmentShader='uniform float frost51;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec2 cell=floor(vMapUv*963.);
   float q=fract(52.982*fract(dot(cell,vec2(.0671,.00584))));
   float ground51=1.-step(.76,vMapUv.x)*step(.336,vMapUv.y);
   diffuseColor.rgb*=1.+ground51*(q-.5)*.066*(1.-smoothstep(.7,2.,length(fwidth(vMapUv)*963.)));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.622,.706,.764),ground51*frost51*.615);`)
 }
 const fields=new T.Mesh(g,mat)
 fields.name='附中 · 八道操场与五片篮球场';fields.receiveShadow=true;bld.add(fields)
 const m=new T.Matrix4(),scale=new T.Vector3(),color=new T.Color()
 const fixtures=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),parts.length)
 parts.forEach(([x,y,z,w,h,d,c,angle],k)=>{
  m.makeRotationY(angle).scale(scale.set(w,h,d)).setPosition(x,y,z)
  fixtures.setMatrixAt(k,m);fixtures.setColorAt(k,color.setHex(c))
 })
 fixtures.name='附中 · 街门铁艺和球架';fixtures.castShadow=fixtures.receiveShadow=true
 fixtures.computeBoundingSphere();bld.add(fixtures)
}
