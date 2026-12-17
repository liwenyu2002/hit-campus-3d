// 学苑楼 • the first floor public dining area. Building frame, 15 granite
// risers, four door bays and side lights match district0. The HIT catering
// guide lists the counters and the automatic service area. Layout estimated.
const X=309.86,Z=-202.325,C=-Math.sin(.01208),S=Math.cos(.01208),H=2.36

// The legacy west wall is one quad behind all the windows. Remove only that
// quad, the inset entrance assembly and the opaque panes behind eight bays.
// Retain the original side window frames, granite, railings and gold sign.
function cutWest(g){
 const p=g?.attributes.position,idx=g?.index?.array
 if(!p||!idx)return false
 const bits=new Uint8Array(p.count)
 for(let k=0;k<p.count;k++){
  const x=p.getX(k)-X,z=p.getZ(k)-Z,y=p.getY(k)
  if(Math.abs(x)>1.31)continue
  const u=Math.abs(C*x+S*z),v=C*z-S*x
  if(Math.abs(v)<.01&&(Math.abs(y-2.29)<.001||Math.abs(y-17.987)<.001))bits[k]=1
  if(u<4.756&&v>.30&&v<.88&&y>=2.35&&y<7.97)bits[k]=2
  if(u>5.34&&u<22.47&&(Math.abs(v-.027)<.001||Math.abs(v-.139)<.001)
    &&(Math.abs(y-2.34)<.001||Math.abs(y-7.687)<.001))bits[k]=4
 }
 const keep=[]
 let walls=0,center=0
 for(let i=0;i<idx.length;i+=3){
  const a=idx[i],b=idx[i+1],c=idx[i+2],q=bits[a]&bits[b]&bits[c]
  if(q===1)walls++
  if(q===2)center++
  if(!q)keep.push(a,b,c)
 }
 if(walls!==2||center<100)return false
 g.setIndex(keep)
 return true
}

export function food51(T,root,i,nav,winter){
 if(i!==0||root.userData.food51)return
 const building=root.children.find(o=>(o.userData.label||o.name)==='学苑楼')
 const facade=building?.isMesh?building:building?.children.find(o=>o.isMesh)
 if(!cutWest(facade?.geometry))return
 const hall=new T.Group(),shell=[],detail=[],glass=[],blocked=[],signs=[]
 hall.position.set(X,H,Z)
 hall.rotation.y=-Math.atan2(S,C)
 hall.name='学苑楼 · 一层学苑餐厅'
 const box=(u,h,d,w,b,l,c,t=0)=>shell.push([u,h,d,w,b,l,c,t])
 const add=(u,h,d,w,b,l,c,t=0)=>detail.push([u,h,d,w,b,l,c,t])
 const pane=(u,h,d,w,b,a=0)=>glass.push([u,h,d,w,b,1,0x91bed1,a])
 const stop=(u,d,w,b)=>blocked.push([u,d,w/2+.285,b/2+.285])
 const steel=0x939fa1,ink=0x344348,brass=0xcab17e,wood=0xc58f58,ivory=0xe7e4d8,white=0xfffcf1
 // Close the upper stories, the outer bays and the spandrel above the doors.
 box(0,10.34,.052,66.29,10.585,.106,0xd9d7ce)
 box(0,4.8,.11,9.55,.85,.211,ink)
 box(0,4.52,-.38,9.52,1.025,.086,0x354952)
 for(const s of [-1,1]){
  box(s*27.82,2.47,.043,10.68,5.08,.095,0xd9d7ce)
  for(let k=0;k<4;k++){
   const u=s*(7.355+k*4.361)
   pane(u,2.29,-.095,3.98,4.58)
   box(u,4.895,.016,3.982,.743,.082,0x36565d)
   box(u,.073,.015,3.96,.151,.087,0x495959)
  }
  box(s*4.359,1.518,-.615,.82,3.035,.126,0x314c54)
  for(const u of [3.934,4.715])box(s*u,1.558,-.696,.083,3.125,.16,steel)
 }
 // Four pairs of hinged doors. Both middle pairs stand open on the terrace.
 box(0,3.667,-.44,9.45,1.327,.117,0x36525e)
 box(0,3.055,-.666,9.485,.121,.245,steel)
 for(let k=-4;k<=4;k++)box(k*.9835,3.664,-.542,.058,1.148,.128,steel)
 for(const k of [-2,-1,0,1,2])box(k*1.967,1.52,-.663,.103,3.04,.165,steel)
 for(const s of [-1,1]){
  pane(2.95*s,1.52,-.641,1.836,2.88)
  box(2.95*s,1.52,-.684,.065,2.91,.091,steel)
  for(const h of [.105,1.038,2.947])box(2.95*s,h,-.679,1.86,h===1.038?.051:.123,.101,steel)
  for(const a of [-1,1]){
   const x=s*(.117+(1+a)*.869)
   pane(x,1.513,-1.138,.93,2.864,Math.PI/2)
   for(const d of [-.721,-1.575])box(x,1.514,d,.066,2.972,.059,steel)
   for(const h of [.106,1.038,2.947])box(x,h,-1.14,.078,h===1.038?.051:.12,.842,steel)
   box(x-a*s*.081,1.381,-1.455,.037,.807,.042,brass)
   box(2.95*s+a*.155,1.381,-.822,.032,.806,.042,brass)
   for(const h of [1.026,1.739]){
    box(x-a*s*.052,h,-1.455,.066,.031,.036,brass)
    box(2.95*s+a*.155,h,-.775,.034,.032,.083,brass)
   }
  }
 }
 // Small slabs also follow the same interpolated terrain as the stairs.
 for(let j=0;j<8;j++)for(let k=0;k<6;k++){
  const u=-19.6875+j*5.625,d=(k+.5)*5.25
  box(u,-.072,d,5.625,.144,5.25,0xcdc9be)
  box(u,4.625,d,5.625,.22,5.25,ivory)
 }
 box(0,4.547,-.27,9.49,.223,.551,ink)
 box(0,2.246,31.448,45,4.538,.079,0x898379)
 for(const s of [-1,1]){
  box(22.41*s,2.263,15.72,.174,4.56,31.48,ivory)
  add(22.279*s,.105,15.72,.093,.207,31.38,ink)
  add(22.275*s,1.053,15.72,.108,.051,31.38,wood)
 }
 // The second batch contains the public seating, service equipment and lights.
 // Keep the shell when the camera is too far away to see individual seats.
 for(const u of [-14.45,-4.45,4.45,14.45]){
  for(const d of [5.9,15.07,24.24]){
   box(u,2.25,d,.627,4.513,.627,ivory)
   add(u,.558,d,.672,1.116,.672,0xcca579)
   add(u,.113,d,.704,.223,.704,ink)
   add(u,1.128,d,.697,.077,.697,wood)
   add(u,4.135,d,.816,.264,.816,ivory)
   stop(u,d,.712,.712)
  }
 }
 for(let n=0;n<8;n++){
  const d=5.9+n*2.45+(n>=4?1.19:0)
  for(let k=0;k<7;k++)for(const s of [-1,1]){
   const u=s*(3.2+2.5*k)
   const seat=(k+n)%4===1?0x9db8ad:0xc49464
   add(u,.752,d,.778,.061,1.351,0xf2ede3)
   add(u,.705,d,.739,.039,1.299,wood)
   for(const side of [-1,1]){
    const z=d+side*.387
    add(u,.351,z,.084,.702,.075,ink)
    add(u,.171,z,1.232,.066,.068,steel)
    for(const a of [-1,1]){
     const x=u+a*.61
     add(x,.221,z,.052,.441,.079,steel)
     add(x,.446,z,.396,.055,.398,seat)
     add(x+a*.188,.612,z,.048,.33,.336,seat,.099*a)
    }
   }
   stop(u,d,1.701,1.361)
  }
 }
 for(const d of [2.39,5.9,10.49,15.07,19.66,24.24,28.57]){
  add(0,4.385,d,44.67,.267,.44,ivory)
  for(let n=-5;n<=5;n++){
   add(4*n,4.229,d,1.907,.06,.503,0xbcbfba)
   add(4*n,4.186,d,1.814,.038,.416,white)
  }
 }
 const foods=['真味汤包','生煎包','重庆小面','铁锅焖面','特价菜','套餐','烤盘饭','烤鸭饭','铁板厨房','鲜鱼粉','减脂餐']
 add(0,3.748,29.555,44.6,1.566,.42,ivory)
 add(0,.462,29.89,44.6,.924,.961,0xb7ada0)
 add(0,.965,29.835,44.619,.095,1.391,steel)
 add(0,.103,29.363,44.63,.198,.119,ink)
 add(0,2.917,29.222,44.59,.147,.289,wood)
 for(let k=0;k<foods.length;k++){
  const u=(k-5)*4
  add(u,2.506,29.46,3.95,.669,.33,0x4f5550)
  add(u,2.137,29.517,3.78,.043,.295,white)
  signs.push([foods[k],u,2.509,29.283,3.847,.613,k===4?1:0])
  add(u-1.986,1.633,29.53,.073,1.299,.094,steel)
  add(u-1.38,1.126,29.348,.337,.214,.156,ink)
  add(u-1.38,1.145,29.26,.267,.121,.027,0x81c5c1)
  add(u,1.792,30.733,3.936,.049,.432,0x666e6b)
  for(let n=0;n<5;n++){
   const x=u-.936+n*.55
   add(x,1.056,29.921,.49,.097,.611,0xbfc0b8)
   add(x,1.111,29.921,.435,.035,.547,[0xdfad66,0x69844c,0x994e30,0xe5cf97,0xbe7244][(k+n)%5])
  }
 }
 // Future Food Space. The operator lists automated noodles, coffee and tea.
 const machines=['机器人售面','咖啡','奶茶']
 signs.push(['未来“食”空',-14.45,2.819,1.519,5.621,.59,2,true])
 add(-14.45,2.807,1.238,5.823,.714,.523,ink)
 stop(-14.45,.822,5.88,1.69)
 for(let k=0;k<3;k++){
  const x=-16.35+k*1.9
  add(x,1.227,.905,1.871,2.438,1.271,ivory)
  add(x,1.495,1.558,1.703,1.585,.078,ink)
  add(x+.55,1.482,1.603,.412,.556,.042,0x95e2eb)
  add(x-.288,1.418,1.605,.937,.777,.049,0x151f25)
  add(x-.278,1.018,1.659,.953,.064,.166,steel)
  add(x-.279,1.766,1.637,.871,.053,.089,white)
  add(x-.278,1.157,1.652,.159,.216,.145,ivory)
  add(x-.278,1.569,1.653,.083,.299,.126,steel)
  signs.push([machines[k],x,2.085,1.609,1.532,.35,2,true])
 }
 const fine=new T.Group(),lod=new T.LOD()
 lod.addLevel(fine,0)
 lod.addLevel(new T.Group(),79,.12)
 hall.add(lod)
 const solids=new T.MeshBasicMaterial(),unit=new T.BoxGeometry()
 const glazing=new T.MeshBasicMaterial({transparent:true,opacity:.25,depthWrite:false,side:T.DoubleSide})
 glazing.forceSinglePass=true
 shade(solids)
 function draw(group,name,rows,geo,material){
  const m=new T.InstancedMesh(geo,material,rows.length),mat=new T.Matrix4(),rgb=new T.Color(),size=new T.Vector3()
  rows.forEach(([u,h,d,w,b,l,c,t],k)=>{
   if(geo===unit)mat.makeRotationZ(-t)
   else mat.makeRotationY(t)
   m.setMatrixAt(k,mat.scale(size.set(w,b,l)).setPosition(u,h,-d))
   m.setColorAt(k,rgb.setHex(c))
  })
  m.name=name
  m.computeBoundingSphere()
  group.add(m)
 }
 draw(hall,'学苑餐厅 · 入口与厅堂',shell,unit,solids)
 draw(hall,'学苑餐厅 · 玻璃',glass,new T.PlaneGeometry(),glazing)
 draw(fine,'学苑餐厅 · 就餐区与供餐台',detail,unit,solids)
 menus(T,fine,signs)
 root.add(hall)
 root.userData.food51=true
 if(nav)walking(nav,blocked)
}

function walking(nav,blocked){
 const base=nav.level
 nav.level=(x,z)=>{
  if(x<300||x>342||z< -226||z> -179)return base(x,z)
  const u=(x-X)*C+(z-Z)*S,d=(x-X)*S-(z-Z)*C,a=Math.abs(u)
  if(d< -8.68||a>22.53||d>31.5)return base(x,z)
  if(d< -1.914){
   if(a>6.5)return base(x,z)
   if(d<=-2.574&&Math.min(a,Math.abs(a-2.69),Math.abs(a-6.254))<.361)return 0
   const steps=Math.max(0,Math.min(15,1+Math.floor((8.456+d)/.379)))
   return 101+steps*.157*50
  }
  if(d<.587){
   if(a>.441&&a<1.54)return 219
   if(a<2.152||d> -1.343)return 0
   return base(x,z)
  }
  if(a>21.88||d>28.789)return 0
  if(a>1.91)for(const [mx,mz,hw,hd] of blocked){
   if(Math.abs(u-mx)<hw&&Math.abs(d-mz)<hd)return 0
  }
  return 219
 }
}

function shade(mat){
 mat.customProgramCacheKey=()=> 'xueyuan-51'
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 room51; varying float lit51;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   room51=(instanceMatrix*vec4(transformed,1.)).xyz;
   lit51=.764+.161*normal.y+.082*normal.z-.054*normal.x;
  `)
  s.fragmentShader='varying vec3 room51; varying float lit51;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float u=room51.x,d=-room51.z,h=room51.y;
   diffuseColor.rgb*=lit51*(.855+.14*smoothstep(-.3,1.18,h)+.19*(1.-smoothstep(.0,6.,d)));
   if(abs(h)<.001){
    vec2 q=vec2(u,d);
    vec2 edge=abs(fract(q/.75+.5)-.5);
    float grout=1.-smoothstep(.0,.009+fwidth(d),min(edge.x,edge.y));
    float tile=fract(sin(dot(floor(q/.75),vec2(11.083,19.715)))*538.292);
    float col=abs(u)-3.2,row=d-5.9-step(15.07,d)*1.19;
    vec2 off=vec2(col,row);
    vec2 pitch=vec2(2.5,2.45);
    vec2 nearest=clamp(floor(off/pitch+.5),vec2(0.),vec2(6.,7.))*pitch;
    float gap=length(max(abs(off-nearest)-vec2(.58,.5),0.));
    float shade=.721+.279*smoothstep(.0,.712,gap);
    float strip=1.-smoothstep(.0,.043,abs(abs(u)-1.754));
    diffuseColor.rgb*=shade*(.925+.09*tile-.136*grout-.345*strip)*(.72+.28*smoothstep(.0,.77,min(22.4-abs(u),29.25-d)));
   }
   if(h>4.505&&h<4.526){
    vec2 grid=abs(fract(vec2(u,d)/.6+.5)-.5);
    diffuseColor.rgb*=.94-.124*(1.-smoothstep(.0,.014,min(grid.x,grid.y)));
   }
   if(h>4.16&&h<4.21&&diffuseColor.r>.4)diffuseColor.rgb*=2.3;
  `)
 }
}

function menus(T,parent,labels){
 if(typeof document==='undefined')return
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=1280
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 const pos=[],uv=[],index=[]
 labels.forEach(([name,u,h,d,w,b,theme,flip],n)=>{
  ctx.fillStyle=['#475955','#964931','#203943'][theme]
  ctx.fillRect(0,n*80,512,80)
  ctx.fillStyle=theme===2?'#bdeaf4':'#fff3d8'
  ctx.font='600 51px CampusSans,CampusSong,"PingFang SC","Microsoft Yahei",sans-serif'
  ctx.textAlign='center'
  ctx.fillText(name,256,80*n+58,428)
  const j=4*n
  for(const [dx,dy] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   pos.push(u+dx*w*.5*(flip?-1:1),h+dy*b*.5,-d)
   uv.push(.5+dx*.496,1-(n*80+40-dy*38)/1280)
  }
  index.push(j,j+1,j+2,j,j+2,j+3)
 })
 const geo=new T.BufferGeometry(),map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(index)
 const p=new T.Mesh(geo,new T.MeshBasicMaterial({map}))
 p.name='学苑餐厅 · 供餐标识'
 parent.add(p)
}
