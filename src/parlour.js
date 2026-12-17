// 瓦街 1 号. The doorway faces the street in the survey frame (-Z).
// The courtyard, six steps and reading room use the same origin and level.
import {furniture} from './streetscape.js'

const X=212.4,Z=144.25,pi=Math.PI
const ochre=0xe5bf75,cream=0xfff1d6,white=0xf4f0df,ash=0xa09b92,slate=0x495254
const iron=0x24282d,wood=0x582e20,oak=0x80492f,pane=0x344956,brass=0xc69953
const both=[-1,1]

export const atParlour=(x,z)=>x>X-9.1&&x<X+13&&z>=130&&z<Z+11.6

export function parlour(T,root,nav){
 const house=new T.Group()
 house.name='瓦街 1 号 · 珍妮咖啡 · 城市客厅'
 root.add(house)
 const {frame,finish}=furniture(T,house)
 const entry=frame(X,Z,pi,0)
 const {box,pole,rod,sign,shift,object}=entry
 const obstacles=[]
 function solid(x,y,z,w,h,d,color){
  box(x,y,z,w,h,d,color)
  obstacles.push([x,z,w/2+.18,d/2+.18])
 }
 const glass=[],lit=[]
 function sheet(list,u,y,v,w,h,color,angle=0){
  list.push([u,y,v,w,h,color,angle])
 }
 // Return walls and continuous skirt. Window openings are real gaps between piers.
 box(-2,-.11,1.4,22.6,.34,25.8,0xbab2a2)
 for(let k=-8;k<13;k++)box(k-.4,.063,7.43,.015,.006,13.6,ash)
 for(let k=0;k<11;k++)box(-2,.063,1+k*1.25,22,.006,.014,ash)
 box(-1.9,.454,-5.54,21.08,.912,12.06,ash)
 for(let i=0;i<25;i++)box(-1.9,.93,-11.21+i*.48,20.76,.06,.473,i%3?0xa26742:0x966040)
 box(-1.9,3.1,-11.28,21,4.42,.42,cream)
 box(-1.9,5.017,-5.54,20.95,.13,11.98,cream)
 for(const u of [-1.55,1.55])box(u,4.825,-5.53,.089,.073,11.15,0xffdfaf)
 box(5.33,5.445,-5.54,6.4,.76,11.44,ochre)
 box(2.27,3.016,-.18,.3,4.12,.69,cream)
 for(const u of [-12.18,8.32])box(u,3.05,-5.31,.4,4.39,11.86,ochre)

 function windowBay(f,w,n,h=2.32){
  const {box,rod}=f
  const sill=1.67,top=sill+h
  box(0,1.24,0,w+.19,.86,.39,ochre)
  box(0,top+.32,0,w+.2,.64,.39,ochre)
  for(const s of both)box(s*(w/2+.074),sill+h/2,.17,.148,h+.22,.24,white)
  for(const [y,b,d] of [[sill-.11,.18,.57],[top+.096,.19,.59],[top+.235,.095,.71]])
   box(0,y,.135,w+.51,b,d,cream)
  for(const v of [-.13,.13]){
   for(const y of [sill+.05,top-.05,top-.74])box(0,y,v,w,.09,.088,white)
   for(let j=1;j<n;j++)box(w*(j/n-.5),sill+(h-.74)/2,v,.054,h-.74,.076,white)
   if(n===3){
    box(0,top-.38,v,.057,.75,.087,white)
    box(0,top-1.37,v,w,.058,.082,white)
   }
  }
  for(const s of both){
   box(s*(w*.5-.09),sill+h/2,-.28,.18,h+.35,.11,0x215040)
   rod([s*w/2,.25,.23],[s*w/2,sill-.24,.23],.024,ash)
  }
 }
 function wing(lo,hi,v,windows,H){
  box((lo+hi)/2,.55,v,hi-lo,1,.59,ash)
  let edge=lo
  for(const [x,w,n] of windows){
   const a=x-w/2-.072
   box((edge+a)/2,(H+1)/2,v,a-edge,H-1,.395,ochre)
   edge=x+w/2+.072
   const h=n===3?2.91:2.32
   windowBay(shift(x,v),w,n,h)
   sheet(glass,x,1.67+h/2,v,w,h,pane)
   const low=1.67+h+.64
   if(H>low)box(x,(H+low)/2,v,w+.146,H-low,.39,ochre)
  }
  box((edge+hi)/2,(H+1)/2,v,hi-edge,H-1,.395,ochre)
  for(const [y,h,d,col] of [[1.03,.144,.68,cream],[H-.23,.16,.67,white],[H,.21,.86,cream]])
   box((lo+hi)/2,y,v,hi-lo+.19,h,d,col)
  for(const x of [lo+.21,hi-.21]){
   box(x,H/2+.51,v+.23,.37,H-1,.24,cream)
   for(let j=0;j<7;j++)box(x,1.3+j*.45,v+.39,.466,.358,.12,white)
  }
 }
 wing(-12.38,-2.14,-.42,[[-10.78,1.33,2],[-8.48,1.33,2],[-6.18,1.33,2],[-3.88,1.33,2]],5.11)
 wing(2.14,8.52,.27,[[5.33,2.52,3]],5.73)
 // Flat parapet over the four windows, gabled reading room at the other end.
 box(-5.12,5.17,-5.86,14.86,.24,11.66,slate)
 box(-7.29,5.47,-.42,10.26,.56,.44,ochre)
 box(-7.29,5.79,-.42,10.42,.108,.56,cream)
 function pediment(x,y,v,w,h,depth,tile){
  const shape=new T.Shape()
  shape.moveTo(-w/2,0);shape.lineTo(0,h);shape.lineTo(w/2,0)
  const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false})
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color:ochre}))
  mesh.rotation.y=pi
  mesh.position.set(X-x,y,Z-v+depth)
  mesh.receiveShadow=mesh.castShadow=true
  house.add(mesh)
  for(const s of both){
   const r=new T.Quaternion().setFromEuler(new T.Euler(0,pi,-s*Math.atan2(h,w/2),'YXZ'))
   const len=Math.hypot(w/2,h)
   object('box',x+s*w/4,y+h/2+.073,v-depth/2,len+.39,.236,depth+.62,tile,r)
   object('box',x+s*w/4,y+h/2-.08,v+.095,len+.22,.196,.21,white,r)
  }
 }
 pediment(5.33,5.82,.42,6.65,1.86,12,0x465050)
 for(let j=0;j<14;j++)box(2.45+.445*j,5.44,.65,.147,.23,.34,cream)
 box(5.33,6.36,.49,.73,.445,.14,white)
 for(let i=0;i<5;i++)box(5.33,6.24+i*.067,.579,.56,.038,.066,ash)

 // Open oak doors, narrow sidelights and a wrought iron fan truss.
 for(let i=0;i<6;i++){
  const h=.21+i*.15
  box(0,(h+.06)/2,3.07-i*.324,3.73,h-.06,.323,ash)
  box(0,h-.024,3.073-i*.324,3.76,.058,.34,0xd2cec0)
 }
 box(0,.51,.756,3.73,.9,1.1,ash)
 for(const s of both){
  box(s*1.96,2.74,.12,.54,5.42,1.16,cream)
  for(const y of [.28,.75,3.96,4.87])box(s*1.96,y,.12,.68,.14,1.33,white)
  box(s*1.97,2.33,.726,.38,.56,.061,0x423a30)
  box(s*1.33,2.3,.24,.65,2.76,.28,wood)
  sheet(glass,s*1.33,2.43,.394,.46,1.91,0x82979e)
  const leaf=shift(s*.994,.304,s*1.37).shift(-s*.491,0)
  for(const dx of [-.447,.447])leaf.box(dx,2.18,0,.094,2.46,.097,wood)
  for(const y of [1.15,3.34])leaf.box(0,y,0,.98,y<2?.4:.13,.092,wood)
  leaf.pole(-s*.321,2.08,.09,.024,.51,brass)
  sheet(glass,s*(.994-.491*Math.cos(1.37)),2.309,.304+.491*Math.sin(1.37),.818,1.946,0x8dabb4,s*1.37)
  for(let j=0;j<=8;j++){
   const a=j*pi/16
   rod([s*1.694,3.97,.63],[s*1.694,3.97-.92*Math.sin(a),.63+1.31*Math.cos(a)],.028,iron)
  }
 }
 box(0,4.41,.1,3.5,1.98,.94,ochre)
 box(0,3.64,.59,3.34,.424,.11,wood)
 for(let j=-2;j<=2;j++)box(.63*j,3.64,.66,.55,.31,.04,pane)
 box(0,4.04,1.34,4.09,.128,1.93,iron)
 box(0,4.27,.52,3.1,.15,.82,cream)
 pediment(0,4.314,.89,3,.566,.54,white)
 for(const [y,h,w] of [[5.07,.1,4.64],[5.35,.21,4.99],[5.54,.099,5.14]])box(0,y,.22,w,h,1.47,cream)
 for(let i=-2;i<=2;i++)box(i*1.095-6.47,6.23,-.39,.044,1.046,.063,iron)
 box(-6.5,5.88,-.39,5.17,.057,.09,iron)
 for(const x of [-10.53,-9.65])box(x,6.018,-.39,.039,.66,.046,iron)
 sign('城市客厅',-6.47,6.36,-.25,5.24,1.09,0x941d25)
 sign('City',-10.09,6.3,-.24,1.61,.85,0x932729)
 // Street fence, two leaves swung into the forecourt and trading hours.
 for(const s of both){
  const n=s<0?49:31
  const f=shift(s*2.82,13.34)
  for(const y of [.31,1.52,1.75])f.box(s*n*.097,y,0,n*.194,.043,.058,iron)
  for(let i=0;i<=n;i++){
   f.pole(s*i*.194,1.03,0,.019,1.89,iron)
   f.pole(s*i*.194,1.99,0,.047,.128,brass,'cone')
  }
  const end=s*n*.194
  const side=f.shift(end,0,pi/2)
  for(const y of [.31,1.52,1.75])side.box(6.93,y,0,13.86,.045,.065,iron)
  for(let i=1;i<=70;i++)side.pole(i*.198,1.03,0,.019,1.89,iron)
  f.box(0,1.26,0,.196,2.47,.22,iron)
  f.pole(0,2.549,0,.107,.2,brass,'leaf')
  const g=f.shift(0,0,s*-1.5)
  for(const y of [.31,.52,1.68])g.box(-s*1.365,y,0,2.72,.05,.07,iron)
  for(let j=0;j<4;j++)for(const t of both){
   const curl=a=>[-s*(.379+j*.642)+t*(.144+(.145-.079*a)*Math.cos(5.8*a)),.829+(.211-.091*a)*Math.sin(5.8*a),.044]
   for(let r=0;r<9;r++)g.rod(curl(r/9),curl((r+1)/9),.012,brass)
  }
  for(let i=0;i<=14;i++){
   const x=-s*i*.194,height=2.03+.36*Math.sin(i*pi/28)
   g.pole(x,(height+.25)/2,0,.024,height-.25,iron)
   g.pole(x,1.72,0,.042,.095,brass)
   if(i)g.rod([x,height,0],[x+s*.194,2.03+.36*Math.sin((i-1)*pi/28),0],.027,iron)
  }
 }
 box(-3.428,1.41,13.405,1.051,.718,.065,0x242124)
 for(const s of both){
  box(-3.428+s*.49,1.41,13.443,.012,.658,.008,brass)
  box(-3.428,1.41+s*.329,13.443,.997,.012,.008,brass)
 }
 sign('营业时间\nBUSINESS HOURS\n9:30 – 21:00',-3.428,1.41,13.453,.932,.611,0xffda9c)
 for(const x of [-10.7,-8.43,-3.8,4.25,6.56]){
  solid(x,.314,1.32,1.78,.51,.59,wood)
  for(let j=0;j<9;j++){
   const a=x+(j-4)*.17
   object('leaf',a,.67,1.32,.221,.2,.269,0x485d28)
   object('leaf',a,.84+Math.sin(j)*.059,1.38,.103,.112,.091,0xcf3040)
  }
 }
 // Two raised planters flank a pink swing hung from an A-frame.
 for(const s of both){
  for(const t of both)rod([-6.1+s*1.28,.08,2.48+t*.62],[-6.1+s*1.28,2.43,2.48],.047,iron)
  rod([-6.1+s*1.03,2.43,2.48],[-6.1+s*1.03,.7,2.48],.016,brass)
 }
 rod([-7.51,2.43,2.48],[-4.69,2.43,2.48],.047,iron)
 solid(-6.1,.71,2.49,2.16,.15,.683,0xbd6173)
 box(-6.1,1.05,2.19,2.16,.65,.115,0xdf94a1)

 // Gallery, bookcases and counter share the entrance floor.
 const glow=0xffd590
 for(const s of both){
  const x=s*1.7
  solid(x,2.95,-2.6,.17,4.06,5.18,cream)
  box(x-s*.12,1.63,-2.6,.09,1.31,5.2,wood)
  for(const h of [1.12,2.26,4.85])box(x-s*.206,h,-2.6,.13,.12,5.2,oak)
  for(let j=0;j<3;j++){
   const z=-1-j*1.56
   box(x-s*.141,3.16,z,.086,1.15,.91,wood)
   box(x-s*.19,3.16,z,.025,1,.794,0xf4daad)
   for(let i=0;i<9;i++)box(x-s*.212,3.49-i*.077,z,.015,.021,.54-.11*Math.sin(i*8),0x845d45)
  }
 }
 for(let j=0;j<4;j++){
  const z=-1.4-2.4*j
  pole(0,4.71,z,.023,.68,brass)
  pole(0,4.33,z,.367,.357,0xae6831,'planter')
  sheet(lit,0,4.25,z+.307,.388,.112,glow)
 }
 solid(0,1.51,-9.16,5.36,1.16,1.01,wood)
 box(0,2.132,-9.16,5.54,.089,1.16,white)
 box(-.83,2.48,-9.18,1.1,.611,.59,0xc3c7c8)
 for(const s of both)pole(-.83+s*.278,2.56,-8.86,.116,.28,iron)
 for(const h of [2.13,2.88,3.55]){
  box(0,h,-10.82,5.75,.095,.51,oak)
  for(let j=0;j<14;j++)pole(-2.6+j*.401,h+.175,-10.67,.077,.263,j%2?brass:cream)
 }
 box(0,4.24,-10.87,4.26,.868,.21,wood)
 sign('城市客厅',0,4.24,-10.735,3.49,.626,glow)
 sign('珍妮咖啡',0,1.58,-8.625,1.91,.442,glow)
 for(const x of [-9,-5,5]){
  solid(x,2.74,-10.81,3.91,3.61,.57,wood)
  for(let j=0;j<6;j++){
   const h=1.07+j*.539
   box(x,h,-10.48,3.88,.073,.143,oak)
   for(let i=0;i<24;i++)box(x-1.79+i*.155,h+.24,-10.47,.14,.36+.054*Math.sin(i*2+j),.11,[0x753c2f,0xb58962,0x475857,0xceb78b][(i+j)%4])
  }
  for(const z of [-3,-6]){
   pole(x,1.39,z,.066,.844,iron)
   pole(x,1.799,z,.69,.074,oak)
   for(const s of both){
    solid(x+s*1.03,1.32,z,.51,.75,.574,0x245044)
    box(x+s*1.25,1.99,z,.121,.699,.574,0x2b6155)
   }
  }
 }
 const material=finish()
 // Warm pools beneath the pendant lights and fine-grained oak. Keep this
 // shading on the house instances, without adding global point lights.
 material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 room;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    room=(instanceMatrix*vec4(transformed,1.)).xyz-vec3(212.4,0.,144.25);`)
  shader.fragmentShader='varying vec3 room;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float interior=smoothstep(-.24,.26,room.z);
    vec2 uv=vec2(room.x,room.z+room.y);
    float grain=sin(134.*uv.y+sin(uv.x*6.)+sin(uv.y*36.));
    float wood=step(diffuseColor.b*1.9,diffuseColor.r);
    vec2 pool=vec2(room.x,mod(room.z-.2,2.4)-1.2);
    float falloff=1./(1.+dot(pool,pool)*.37+(4.3-room.y)*(4.3-room.y)*.071);
    float bar=exp(-.15*dot(room.xz-vec2(0.,9.5),room.xz-vec2(0.,9.5)));
    float ao=smoothstep(.91,1.28,room.y);
    float side=exp(-.12*abs(abs(room.x)-6.4)-.42*abs(room.z-5.));
    float light=.23+.88*falloff+bar*.72+side*.49;
    outgoingLight+=diffuseColor.rgb*vec3(1.,.744,.474)*mix(.12,light*(.7+.3*ao),interior);
    outgoingLight*=1.+wood*.058*grain;
    #include <opaque_fragment>`)
 }

 for(const list of [lit,glass]){
  const m=list===glass?new T.MeshStandardMaterial({transparent:true,opacity:.54,roughness:.18,side:T.DoubleSide,depthWrite:false}):new T.MeshBasicMaterial()
  const o=new T.InstancedMesh(new T.PlaneGeometry(),m,list.length)
  list.forEach(([x,y,z,w,h,color,a],j)=>{
   o.setMatrixAt(j,new T.Matrix4().makeRotationY(pi+a).scale(new T.Vector3(w,h,1)).setPosition(X-x,y,Z-z))
   o.setColorAt(j,new T.Color(color))
  })
  house.add(o)
 }

 if(nav.parlour)return
 const {level,obstacle}=nav
 nav.parlour=true
 nav.level=(x,z)=>{
  if(!atParlour(x,z))return level(x,z)
  const a=X-x,d=Z-z,u=Math.abs(a)
  if(a< -12.05||a>8.02||d< -10.78)return 0
  if(d>10.36&&(Math.abs(u-2.73)<.34||d>13.01&&d<13.65&&u>2.49))return 0
  for(const [cx,cz,w,b] of obstacles)if(Math.abs(a-cx)<w&&Math.abs(d-cz)<b)return 0
  if(u>.61&&u<1.18&&d>.25&&d<1.39)return 0
  if(u<1.72&&d>=1.29&&d<=3.24)return 104+Math.min(45,Math.ceil((3.24-d)/.324)*7.5)
  if(u<1.72&&d<1.29&&d>-.24)return u<.77||d>.88?149:0
  const front=a< -2.19?-.42:a>2.19?.27:.59
  if(d>front+.38)return 104
  return d<front-.4&&(u<.77||u>2.19||d<-.3)?149:0
 }
 nav.obstacle=(x,z)=>{
  if(!atParlour(x,z))return obstacle(x,z)
  const a=X-x,d=Z-z
  if(d<1.47||d<2.66&&Math.abs(a)<2.22)return a>1.85?7.98:6.91
  return nav.level(x,z)?0:2.62
 }
}
