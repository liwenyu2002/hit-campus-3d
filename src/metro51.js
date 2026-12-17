// Jasonjiang.1998, 28 Oct 2024, reference for the facade, not a texture.
// https://commons.wikimedia.org/wiki/File:Exit_2,_Harbin_Institute_of_Technology_Station,_Harbin_Metro_20241028.jpg
// The survey projection of OSM 8302050421 puts the doorway at (378.58,76.14)
// in the model's service lane. Keep its chainage and fit the width between
// that lane and Xidazhi Street. Local +x goes inside, +z is street-side.
const X=378.58,Z=84.10, length=13.92
const apron=[-6.6,15.6,-4.34,8.32]

function surroundings(root,nav){
 const [left,right,back,front]=apron
 // Only take out the two trees in the footprint, matching trunk and crown.
 for(const o of root.children){
  if(o.userData.treeStyle!==undefined&&o.isInstancedMesh){
   const m=o.instanceMatrix.array
   let n=0
   for(let k=0;k<o.count;k++){
    const a=16*k,x=m[a+12]-X,z=m[a+14]-Z
    if(x>left&&x<right&&z>back&&z<front)continue
    if(n!==k)m.copyWithin(n*16,a,a+16)
    n++
   }
   if(n!==o.count){
    o.count=n;o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere()
   }
  }
  if(o.userData.clusters&&o.geometry.attributes.tile32){
   const mat=o.material,compile=mat.onBeforeCompile,key=mat.customProgramCacheKey()
   mat.customProgramCacheKey=()=>key+'-metro51'
   mat.onBeforeCompile=function(s,...args){
    compile.call(this,s,...args)
    s.vertexShader=s.vertexShader.replace('float rise27=.0;',`
     if(site.x>${(X+left-.04).toFixed(3)}&&site.x<${(X+right+.04).toFixed(3)}
        &&site.y>${(Z+back-.04).toFixed(3)}&&site.y<${(Z+front+.04).toFixed(3)})alive=0.;
     float rise27=.0;`)
   }
   mat.needsUpdate=true
  }
 }
 if(!nav)return
 const ground=nav.level,air=nav.obstacle
 nav.level=(u,v)=>{
  const x=u-X,z=v-Z
  if((Math.abs(x+6.6)<.25||Math.abs(x-13.96)<.25)&&z> -4.12&&z< -2.49)return 0
  if(x<left||x>right||z<back||z>front)return ground(u,v)
  const a=Math.abs(z)
  if(z< -3.47&&x<length+.32)return 0
  if(x>=-.28&&x<length+.35&&a<3.85){
   if(a>.7||x>1.68)return 0
   return 129
  }
  if(x>=-1.31&&x<-.28&&Math.abs(a-1.005)<.301)return 0
  if(x>=-2.83&&x<-.28){
   if(a<3.50){
    if(x< -2.48||a>3.22)return 115
    if(x< -2.13||a>2.94)return 122
    return 129
   }
  }
  return 108
 }
 nav.obstacle=(u,v)=>{
  const x=u-X,z=v-Z
  if(x<left||x>right||z<back||z>front)return air(u,v)
  if(x<=length+.44&&Math.abs(z)<4.02&&(x>=.23||((x-.23)/3.7)**2+(z/4.02)**2<1))return 4.9
  if(z< -3.47&&x<length+.32)return 2.25
  return .14
 }
}

export function metro51(T,root,i,nav,winter){
 if(i!==0||root.userData.metro51)return
 root.userData.metro51=true
 surroundings(root,nav)
 const solid={p:[],c:[],ix:[]},glass={p:[],c:[],ix:[]},col=new T.Color()
 const green=0x1f4946,edge=0x305a56,black=0x112e31,cream=0xf4dbac,
       ivory=0xf5e9cc,stone=0xa89c90,grey=0x837b72,steel=0xb6bdba,
       dark=0x202b2c,red=0xb52c37,light=0xfff3cc
 function face(pts,color,buf=solid){
  const k=buf.p.length/3
  col.setHex(color)
  for(const [x,y,z] of pts){
   buf.p.push(x,y,z)
   buf.c.push(col.r,col.g,col.b)
  }
  for(let j=2;j<pts.length;j++)buf.ix.push(k,k+j-1,k+j)
 }
 function box(x,y,z,w,h,d,c,top=c){
  const x1=x-w/2,x2=x+w/2,z1=z-d/2,z2=z+d/2,t=y+h
  const p=[[x1,y,z2],[x2,y,z2],[x2,y,z1],[x1,y,z1]],q=p.map(([u,,v])=>[u,t,v])
  for(let j=0;j<4;j++){
   const k=(j+1)%4
   face([p[j],p[k],q[k],q[j]],c)
  }
  face(q,top);face(p.reverse(),c)
 }
 // Circular section posts and rails, in the three local directions.
 function pipe(x,y,z,axis,l,r,c,n=8){
  function point(a,h){
   const u=r*Math.cos(a),v=r*Math.sin(a)
   return axis===0?[x+h,y+u,z+v]:axis===1?[x+v,y+h,z+u]:[x+u,y+v,z+h]
  }
  const ring=Array.from({length:n},(_,j)=>point(j*2*Math.PI/n,0))
  const end=ring.map(p=>{const q=p.slice();q[axis]+=l;return q})
  for(let j=0;j<n;j++){
   const k=(j+1)%n
   face([ring[j],ring[k],end[k],end[j]],c)
  }
  face(end,c);face(ring.reverse(),c)
 }
 // Square cut stone pavement, recesses, steps and a central scraper mat.
 const [l,r,b,f]=apron
 box((l+r)/2,-.03,(b+f)/2,r-l,.17,f-b,grey,0xb5ada2)
 for(let j=0;j<3;j++){
  const u=-2.83+.35*j
  box(u*.5+.16,.14+j*.14,0,.32-u,.14,7-.56*j,grey,0xb7ada2)
  box(u-.007,.236+j*.14,0,.026,.036,6.99-.56*j,0x9b9388)
 }
 box(-1.02,.56,0,2.14,.016,2.17,0x434147)
 box(1.193,.14,0,1.746,.42,6.48,grey,0x5c6564)
 box(1.035,.562,0,2.03,.008,2.11,0x434147)
 // Stone fence and narrow ironwork facing the campus driveway.
 box(3.68,.14,-3.89,20.56,.68,.26,0x936f5f,stone)
 for(const h of [.84,1.83,1.99])box(3.68,h,-3.89,20.56,.036,.048,black)
 for(let j=0;j<=11;j++)box(l+.04+j*1.858,.82,-3.89,.065,1.37,.065,green)
 for(let j=0;j<11;j++)for(let k=1;k<=8;k++){
  const x=l+.04+1.858*(j+k/9)
  box(x,.82,-3.89,.021,1.157,.023,black)
  if(j>=4)continue
  for(const s of [-1,1])face([[x,1.657,-3.876],[x+s*.102,1.797,-3.876],
   [x+s*.102,1.826,-3.876],[x,1.687,-3.876]],black)
 }
 // Short right-angle returns meet the longer Xidazhi bays and leave
 // the bus lane clear on the inner side of the station wall.
 for(const x of [-6.6,13.96]){
  box(x,.098,-3.34,.24,.618,1.12,0x936f5f,stone)
  for(const y of [.835,1.83,1.99])box(x,y,-3.34,.047,.038,1.136,black)
  for(let j=1;j<6;j++)box(x,.711,-3.89+j*.18,.03,1.347,.03,black)
 }
 // Profiled D-shaped canopy. Each course continues straight down both sides.
 const center=.24,tail=length+.18,N=30
 function rim(width,h){
  const pts=[[tail,h,-width]]
  for(let j=0;j<=N;j++){
   const a=Math.PI*(j/N-.5)
   pts.push([center-width*.918*Math.cos(a),h,width*Math.sin(a)])
  }
  pts.push([tail,h,width])
  return pts
 }
 let previous
 for(const [w,h,c] of [
  [2.84,3.849,ivory],[2.84,3.708,black],[3.16,3.708,green],[3.16,3.797,black],
  [3.142,3.797,green],[3.142,4.04,cream],[3.187,4.04,green],[3.187,4.076,black],
  [3.788,4.076,ivory],[3.788,4.159,green],[3.88,4.159,edge],[3.88,4.235,green],
  [3.825,4.26,black],[3.825,4.30,green],[3.89,4.328,edge],[3.89,4.399,green],
  [3.828,4.417,black],[3.828,4.46,green],[3.89,4.488,edge],[3.89,4.539,green],
  [3.83,4.561,black],[3.83,4.625,green],[3.93,4.625,black],[3.93,4.774,edge],
  [3.838,4.774,green],[3.838,4.71,black]
 ]){
  const line=rim(w,h)
  if(!previous){
   face(line.slice(1,-1).reverse(),0xd3c8af)
   face([line[0],line.at(-1),line.at(-2),line[1]],0xd3c8af)
  }
  else for(let j=0;j<line.length;j++){
   const k=(j+1)%line.length
   if(j===line.length-1&&line[j][1]===previous[j][1])continue
   face([previous[j],previous[k],line[k],line[j]],c)
  }
  previous=line
 }
 face(previous.slice(1,-1),0x697873)
 face([previous[0],previous[1],previous.at(-2),previous.at(-1)],0x697873)
 for(let j=-7;j<=7;j++)box(7.13,4.692,.48*j,13.78,.061,.034,0x8b9690)
 for(const s of [-1,1]){
  pipe(-1.05,3.817,s*1.76,1,.035,.112,green,12)
  pipe(-1.05,3.808,s*1.76,1,.01,.086,light,12)
 }
 // Lintel, contrasting sections of the three door pairs, two leaves held open.
 box(.163,3.022,0,.254,.657,6.5,green)
 box(.163,3.66,0,.32,.17,6.68,black)
 for(const s of [-1,1]){
  for(const a of [1.123,3.095])box(.117,.56,s*a,.267,2.55,.158,green)
  box(.025,2.932,1.992*s,.181,.09,1.816,black)
  for(const a of [.73,1.393,2.7])box(-.13,2.971,a*s,.223,.113,.396,cream,ivory)
  for(let j=0;j<3;j++){
   const opened=j===0,dir=j===1?-1:1
   const a=opened?-.461:.087,z=s*(opened?1.005:2.097+dir*.451)
   const w=opened?1.054:.89
   function part(t,h,o,l,v,d,color){
    if(opened)box(a+t,h,z+o*s,l,v,d,color)
    else box(a+o,h,z+t*s,d,v,l,color)
   }
   for(const t of [-1,1])part(t*(w/2-.03),.58,0,.06,2.35,.072,black)
   for(const y of [.58,2.823])part(0,y,0,w-.12,.107,.068,black)
   part(0,1.609,0,w-.12,.067,.012,red)
   const grip=opened?-.388:-dir*.341
   part(grip,1.156,-.084,.029,.794,.029,steel)
   for(const y of [1.17,1.94])part(grip,y,-.06,.034,.023,.103,steel)
   const win=(t,y)=>opened?[a+t,y,z]:[a,y,z+t]
   const e=w/2-.06
   face([win(-e,.68),win(e,.68),win(e,2.828),win(-e,2.828)],0x52828a,glass)
  }
  box(.23,.14,3.35*s, .58,.878,.32,stone)
  box(7.085,.14,3.35*s,13.13,.878,.32,stone)
  box(6.95,1.018,3.35*s,13.73,.101,.353,green)
  // Double-coloured arch mouldings and clerestory glass.
  for(let j=0;j<=6;j++){
   const x=.17+j*2.255
   box(x,1.119,s*3.35,.184,2.99,.193,green)
   box(x,1.119,s*3.35,.265,.127,.236,edge)
   box(x,3.58,s*3.5,.11,.11,.54,green)
   // Scrolled lamp bracket with an inset ring and a small projecting finial.
   box(x,3.34,s*3.55,.046,.038,.314,green)
   for(const side of [-1,1]){
    const arc=(a,r)=>[x+side*.026,3.444+r*Math.cos(a),s*3.564+r*Math.sin(a)]
    for(let k=0;k<12;k++){
     const a=k*Math.PI/6,d=(k+1)*Math.PI/6
     const p=[arc(a,.061),arc(a,.083),arc(d,.083),arc(d,.061)]
     face(s===side?p:p.reverse(),edge)
    }
   }
   box(x,3.141,s*3.712,.043,.51,.05,black)
   pipe(x,3.074,s*3.712,1,.18,.084,cream)
   pipe(x,3.218,s*3.712,1,.054,.126,green)
   pipe(x,3.052,s*3.712,1,.023,.095,black)
   if(j===6)break
   const mid=x+1.1275
   for(const side of [-1,1]){
    box(mid+side*.939,1.119,s*3.35,.193,1.541,.158,cream)
    box(mid+side*.939,2.49,s*3.35,.249,.111,.217,ivory)
    box(mid+side*.823,1.119,s*3.35,.055,1.405,.137,green)
   }
   const arc=(t,q,d)=>[mid+q*Math.cos(t),2.549+q*Math.sin(t),s*(3.35+d)]
   for(let k=0;k<12;k++){
    const t=k*Math.PI/12,u=(k+1)*Math.PI/12
    for(const [a,d,c] of [[.793,.85,green],[.85,.995,cream],[.995,1.037,ivory]]){
     const layer=[arc(t,a,.086),arc(t,d,.086),arc(u,d,.086),arc(u,a,.086)]
     face(s>0?layer:layer.reverse(),c)
     const rear=[arc(t,a,-.071),arc(t,d,-.071),arc(u,d,-.071),arc(u,a,-.071)]
     face(s<0?rear:rear.reverse(),c)
    }
    face([arc(t,.793,-.071),arc(t,.793,.086),arc(u,.793,.086),arc(u,.793,-.071)],cream)
   }
   face([[x+.092,1.12,s*3.35],[x+2.163,1.12,s*3.35],[x+2.163,3.75,s*3.35],[x+.092,3.75,s*3.35]],0x73a2a9,glass)
  }
  box(6.97,3.682,s*3.35,13.75,.188,.188,green)
 }
 // External rail bends around the street-side corner and returns to the wall.
 pipe(-.092,.759,3.414,2,.309,.039,green)
 pipe(-.092,.759,3.723,0,13.97,.039,edge)
 for(let j=0;j<9;j++){
  const x=-.092+1.744*j
  pipe(x,.31,3.723,1,.449,.027,green)
  pipe(x,.31,3.49,2,.233,.027,green)
 }
 box(length-.088,.14,0,.173,3.706,6.733,green)
 for(const z of [-2.19,0,2.19]){
  box(length-.18,1.035,z,.048,2.462,1.92,0x41575a)
  box(length-.216,1.043,z,.04,2.454,.078,green)
 }
 for(const h of [2.41,5.68,8.95,12.22]){
  box(h,3.751,0,.116,.098,6.58,green)
  for(const s of [-1,1]){
   box(h,3.69,s*1.983,.216,.073,1.068,green)
   box(h,3.671,s*1.983,.138,.02,.981,light)
  }
 }
 for(const z of [-2.19,0,2.19])box(length+.008,.98,z,.048,2.529,1.99,0x466268)
 // A short vestibule. The surface mesh below the pavilion stays untouched.
 // The first three descending treads are visible behind the access rails.
 for(let j=0;j<3;j++)box(2.227+j*.323,.14,0,.323,.31-j*.126,6.38,0x485355,0x77827f)
 box(8.386,.14,0,10.70,.03,6.39,0x1c292a)
 for(const z of [-2.86,-1.1,.91,2.88]){
  box(2.695,.192,z,2.694,1.099,.12,0x8e9c9f)
  for(const s of [-1,1]){
   box(2.695,.721,z+s*.063,2.638,.496,.013,0xb4c2be)
   box(2.695,1.217,z+s*.068,2.69,.044,.017,steel)
  }
  pipe(1.399,1.317,z,0,2.65,.056,dark)
  pipe(1.399,.56,z,1,.77,.054,dark)
 }
 // Ceiling camera and announcement board.
 pipe(-1.18,3.58,1.083,1,.27,.023,steel)
 pipe(-1.18,3.5,1.083,1,.102,.094,ivory)
 pipe(-1.18,3.43,1.083,1,.082,.075,dark)
 box(-.029,1.478,3.305,.096,1.038,.483,black)
 box(-.051,1.086,3.305,.065,.388,.402,cream)
 signs(T,root)
 function add(buf,name,mat,cast){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(buf.p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(buf.c,3))
  g.setIndex(buf.ix);g.computeVertexNormals();g.computeBoundingSphere()
  const o=new T.Mesh(g,mat)
  o.position.set(X,0,Z);o.name=name;o.castShadow=cast;o.receiveShadow=true;root.add(o)
 }
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.61,metalness:.105})
 mat.customProgramCacheKey=()=>'metro-cladding51'
 mat.onBeforeCompile=s=>{
  s.uniforms.metroSnow={value:0}
  if(winter)s.uniforms.metroSnow=winter
  s.vertexShader='varying vec3 exit51;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n exit51=position;')
  s.fragmentShader='varying vec3 exit51; uniform float metroSnow;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 m51=exit51;
   if(m51.y<.562&&diffuseColor.r>.23){
    vec2 uv=m51.xz/vec2(.78,.55);
    uv.x+=.5*mod(floor(uv.y),2.);
    vec2 gap=abs(fract(uv+.5)-.5);
    float slab=fract(sin(dot(floor(uv),vec2(53.487,112.49)))*1808.);
    float grain=fract(sin(dot(floor(m51.xz*226.),vec2(.873,2.321)))*887.);
    float near51=1.-smoothstep(.015,.067,length(fwidth(m51.xz)));
    diffuseColor.rgb*=.925+.12*slab+near51*(.10*grain-.19*(1.-smoothstep(.002,.014,min(gap.x,gap.y))));
   }
   if(m51.y>4.705&&inverseTransformDirection(vNormal,viewMatrix).y>.65)
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.92,.96),metroSnow*.96);
   if(diffuseColor.r>.97&&diffuseColor.b>.57)totalEmissiveRadiance+=vec3(.48,.39,.24);
  `)
 }
 add(solid,'哈工大站 2 号口 · 弧形檐口、门厅及街沿',mat,true)
 add(glass,'哈工大站 2 号口 · 拱窗与门玻璃',new T.MeshPhongMaterial({
  vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,
  forceSinglePass:true,opacity:.35,shininess:95,specular:0xb6d6de
 }),false)
}

function signs(T,root){
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=512
 const ctx=canvas.getContext('2d')
 ctx.textAlign='center';ctx.textBaseline='middle'
 function type(t,x,y,size,color,w){
  ctx.font='bold '+size+'px CampusSans,CampusSong,"PingFang SC","Microsoft YaHei",sans-serif'
  ctx.fillStyle=color;ctx.fillText(t,x,y,w)
 }
 ctx.save()
 ctx.beginPath();ctx.ellipse(256,129,248,121,0,0,Math.PI*2)
 ctx.fillStyle='#073935';ctx.fill()
 ctx.lineWidth=7;ctx.strokeStyle='#10292b';ctx.stroke()
 ctx.clip();ctx.fillStyle='#eee5d8';ctx.fillRect(0,0,512,95)
 type('2',181,60,66,'#171d22',57)
 type('号口',260,66,36,'#171d22',94)
 type('EXIT',261,37,17,'#171d22',63)
 ctx.beginPath();ctx.moveTo(326,71);ctx.lineTo(345,31);ctx.lineTo(359,61);ctx.lineTo(373,31)
 ctx.lineTo(393,71);ctx.lineWidth=10;ctx.strokeStyle='#b32d3b';ctx.stroke()
 type('哈 工 大',256,142,57,'#fffdf0',230)
 type('Harbin Institute of Technology',256,195,23,'#fffdf0',356)
 ctx.restore()
 // Small informational panel below the right-hand light. No invented timetable.
 ctx.fillStyle='#f6f2e7';ctx.fillRect(5,260,120,249)
 ctx.fillStyle='#2e3746';ctx.fillRect(5,260,120,24)
 type('乘 车 须 知',65,273,15,'white',91)
 ctx.fillStyle='#b65d5a';ctx.fillRect(8,288,114,9)
 for(let j=0;j<12;j++){
  ctx.fillStyle=j===5?'#b75550':'#899294'
  ctx.fillRect(11,303+j*9,j%5===4?83:107,3)
 }
 ctx.fillStyle='#d6e5d8';ctx.fillRect(10,417,110,86)
 for(const [a,b,c] of [[430,490,'#539780'],[474,444,'#ad5748'],[440,465,'#deae61']]){
  ctx.beginPath();ctx.moveTo(15,a);ctx.lineTo(66,(a+b)*.5+4);ctx.lineTo(113,b);ctx.lineWidth=4;ctx.strokeStyle=c;ctx.stroke()
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const p=[],uv=[],idx=[]
 function panel(x,y,z,w,h,x1,y1,x2,y2){
  const k=p.length/3
  p.push(x,y,z-w/2,x,y,z+w/2,x,y+h,z+w/2,x,y+h,z-w/2)
  uv.push(x1/512,1-y2/512,x2/512,1-y2/512,x2/512,1-y1/512,x1/512,1-y1/512)
  idx.push(k,k+1,k+2,k,k+2,k+3)
 }
 panel(-.158,2.988,0,1.46,.704,0,0,512,256)
 panel(-.081,1.501,3.305,.448,.986,5,260,125,509)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial({map,alphaTest:.48}))
 mesh.position.set(X,0,Z);mesh.name='哈工大站 · 椭圆站名与乘车告示'
 root.add(mesh)
}
