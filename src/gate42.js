// West Dazhi entrance. The official flat map fixes the turning loop, offset
// east lane and parking row. Dimensions are approximated from the adjacent
// 106 installation and name stone. References: https://map.hit.edu.cn/
// https://tv.hit.edu.cn/2026/0814/c32a2067/page.htm
const X=151,yDeck=.16,half=18.85,radius=12,back=55.2,front=82.68
const outer=(x,z)=>Math.max(z-front,x-half,back-z,
 Math.hypot(Math.max(0,x-half+radius),Math.max(0,back+radius-z))-radius)

export function gateLevel42(x,z){
 const a=Math.abs(x-X)
 if(z<=45||z>86||x<122||x>271)return null
 if(z>77.68&&z<79.73&&[19.21,20.72,22.23].some(q=>Math.abs(q-a)<.205))return 0
 if(Math.abs(x-267.39)<.45&&Math.abs(z-52.33)<.45)return 0
 if(a<14.81&&z>69.03&&z<74.12)return 0
 if(Math.abs(a-18.3)<.4&&Math.abs(z-68.7)<.4)return 0
 if(Math.abs(a-26.48)<1.29&&Math.abs(z-78.7)<2.47)return 0
 if(outer(a,z)<=0)return 109
 if((a<26.4&&z>46)||(x>176&&z<70))return 101
 return null
}
export function gateAir42(x,z){
 const a=Math.abs(x-X)
 if(a>31||z<67||z>85)return null
 if(Math.abs(a-23.85)<7.35&&Math.abs(z-78.7)<2.63)return 4.51
 if(a<14.77&&z>69.03&&z<74.12)return 4.19
 if(Math.abs(a-18.3)<1.97&&Math.abs(z-68.7)<.44)return 6.49
 return outer(a,z)<0?yDeck:0
}

export function gatePlan42(c){
 c.save()
 c.fillStyle='#50555a';c.fillRect(124.6,46.8,53.7,36.3)
 c.lineWidth=8;c.strokeStyle='#50555a';c.beginPath()
 c.moveTo(176,52);c.lineTo(199,52);c.bezierCurveTo(207,52,207,60,215,60);c.lineTo(277,60);c.stroke()
 c.fillStyle='#dac4a6';c.beginPath();c.roundRect(X-half,back,half*2,front-back,[radius,radius,0,0]);c.fill()
 c.fillStyle='#403d39';c.fillRect(137,69.8,28,2.4)
 c.fillStyle='#727e88';for(const x of [127.15,174.85])c.fillRect(x-7.2,76.22,14.4,4.96)
 c.fillStyle='#a58073';c.fillRect(204,64.5,62,5.8)
 c.restore()
}

// Replace the two cul-de-sacs and the old through median on the existing
// ground shader, retaining its normal, roughness, weather and distance LOD.
const layout=`
  float gateU42=place.x-151.,gateA42=abs(gateU42);
  float gateZ42=place.z;
  bool east42=place.x>177.94 && place.x<273.62 && gateZ42>36. && gateZ42<71.63;
  bool loop42=gateA42<=26.96 && gateZ42>46.77 && gateZ42<87.41;
  float gateCurve42=smoothstep(195.6,215.6,place.x);
  float gateLane42=gateZ42-52.-8.*gateCurve42;
  float gateArc42=length(max(vec2(gateA42-6.85,67.2-gateZ42),0.))-12.;
  bool parked42=place.x>203.1 && place.x<266.46 && gateZ42>64.6 && gateZ42<70.33;
  if(loop42||east42){
   float tar42=loop42?min(gateZ42-46.77,gateArc42):4.62-abs(gateLane42);
   if(loop42&&gateZ42>82.65)tar42=max(tar42,gateZ42-82.65);
   if(loop42&&gateU42< -18.85&&gateZ42>47.3&&gateZ42<54.96)tar42=1.;
   bool court42=place.x>=193.&&place.x<235.&&gateZ42<56. && gateZ42<47.38+8.*gateCurve42;
   float sod42=loop42||court42||parked42?-1.:min(abs(gateLane42)-6.26,abs(place.x-181.76)-1.9);
   if(court42)sod42=min(49.-gateZ42,min(abs(place.x-213.5)-7.1,min(place.x-194.,232.-place.x)));
   if(place.x>266.46&&gateZ42>54.5&&gateZ42<65.)tar42=max(tar42,place.x-266.47);
   signed30=vec2(tar42,sod42);
   layer=tar42>0.?0.:(sod42>0.?2.:(parked42?4.:3.));
   base=tar42>0.?vec3(.202,.202,.211):(sod42>0.?vec3(.181,.305,.078):
    (parked42?vec3(.412,.221,.174):vec3(.574,.514,.437)));
   diffuseColor.rgb=base;
  }
`
const markings=`
  if(loop42||east42){
   float sig42=max(.012,.59*px30);
   float white42=0.,yellow42=0.;
   if(east42){
    if(place.x<200.||place.x>213.){
     float dash42=place.x<200.?1.:band30(mod(place.x+.25,6.3)-3.15,1.58,sig42);
     yellow42=dash42*band30(gateLane42,.065,sig42);
    }else{
     yellow42=band30(gateLane42,.075,sig42)*band30(mod(place.x+.3,5.4)-2.7,1.53,sig42);
    }
    if(abs(gateLane42)<4.68){
     white42=band30(abs(gateLane42)-4.42,.079,sig42);
     if(place.x<181.58)white42=max(white42,band30(mod(gateZ42,.681)-.34,.203,sig42));
    }
    if(parked42){
     float sep42=mod(place.x-203.1,2.64);
     white42=max(white42,max(band30(min(sep42,2.64-sep42),.062,sig42),
      band30(abs(gateZ42-67.465)-2.762,.074,sig42)));
    }
    if(gateZ42<48.8&&gateZ42>36.1&&place.x>193.1&&place.x<233.){
     float slab42=min(abs(place.x-204.4),abs(place.x-222.1));
     float strip42=abs(gateZ42-41.4);
     if(slab42<2.88||strip42<2.48){
      diffuseColor.rgb=mix(vec3(.108,.11,.122),vec3(.359,.156,.114),step(1.81,slab42)*step(1.61,strip42))*(.91+.106*age-.17*bond30);
      white42=max(white42,max(band30(slab42-1.83,.07,sig42),band30(strip42-1.62,.07,sig42)));
     }
    }
   }
   if(loop42){
    float lane42=gateA42-22.87;
    if(gateZ42<63.){
     white42=max(white42,band30(lane42,.066,sig42)*band30(mod(gateZ42,6.)-3.,1.45,sig42));
     if(gateA42<21.&&gateZ42<58.4){
      vec2 q42=vec2(max(0.,gateA42-6.85),67.2-gateZ42);
      float s42=min(gateA42,6.85)+16.14*atan(q42.x,q42.y);
      white42=max(white42,band30(gateArc42-4.14,.078,sig42)*band30(mod(s42+2.8,5.6)-2.8,1.45,sig42));
     }
    }
    if(abs(lane42)<3.87&&abs(gateZ42-61.14)<1.78)
     white42=max(white42,band30(mod(gateA42,.72)-.36,.213,sig42));
    if(abs(lane42)<3.58&&abs(gateZ42-80.72)<.79)
     yellow42=max(yellow42,band30(mod(gateZ42,.46)-.23,.125,sig42));
   }
   float visibility42=(1.-smoothstep(.237,1.07,px30))*(.91+.08*age);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.832,.607,.149),visibility42*yellow42);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.808,.804,.732),visibility42*white42);
  }
`

export function gate42(T,root,i){
 if(i!==0||root.getObjectByName('西大直街 · 校名平台'))return
 const stone=root.getObjectByName('西大直街校门')
 if(!stone?.isMesh)return
 const zone=new T.Group();zone.name='西大直街 · 校名平台';root.add(zone)
 function remove(o,hit){
  if(!o?.isMesh)return
  const g=o.geometry,p=g.attributes.position,k=g.index?.array||Uint32Array.from({length:p.count},(_,i)=>i)
  const out=[]
  for(let j=0;j<k.length;j+=3){
   const a=k[j],b=k[j+1],c=k[j+2]
   if(hit((p.getX(a)+p.getX(b)+p.getX(c))/3,(p.getZ(a)+p.getZ(b)+p.getZ(c))/3,(p.getY(a)+p.getY(b)+p.getY(c))/3))continue
   out.push(a,b,c)
  }
  if(out.length!==k.length)g.setIndex(out)
 }
 // The folding barriers stood in the middle of the two entry lanes.
 remove(stone,(x,z)=>Math.abs(z-71.33)<.45&&Math.abs(x-X)>20.1)
 const p=stone.geometry.attributes.position
 for(let j=0;j<p.count;j++)if(Math.abs(p.getX(j)-X)<20.13&&p.getZ(j)>67.6)p.setY(j,p.getY(j)+yDeck)
 p.needsUpdate=true;stone.geometry.computeBoundingSphere()
 remove(root.getObjectByName('路缘石'),(x,z)=>
   (x>124.3&&x<178.7&&z>46.4&&z<87.65)||(x>176&&x<273.87&&z>35.8&&z<71.97))
 const lawn=root.getObjectByName('电机楼广场_1')
 remove(lawn,(x,z,y)=>x>124&&x<178&&z>46.62&&z<67&&y<1)
 // Clip the long curb strips at the new end of the lawn rather than
 // discarding only their short end caps and leaving a lip on the road.
 const rail=lawn?.geometry.attributes.position
 if(rail){
  for(let j=0;j<rail.count;j++){
   if(Math.abs(rail.getX(j)-X)<20.12&&rail.getZ(j)>46.62&&rail.getZ(j)<66&&rail.getY(j)<1)
    rail.setZ(j,46.62)
  }
  rail.needsUpdate=true
 }
 for(const o of root.children){
  if(o.isInstancedMesh&&(o.name==='校门盆花'||o.userData.treeStyle!==undefined)){
   const a=o.instanceMatrix.array
   for(let j=0;j<o.count*16;j+=16){
    const x=a[j+12],z=a[j+14]
    if(o.name==='校门盆花'&&x>135&&x<167&&z>72&&z<74)a[j+13]+=yDeck
    if(Math.abs(x-178.8)<.02&&(Math.abs(z-47)<.01||Math.abs(z-58)<.01))a[j+12]=184.6
    if(Math.abs(x-126.8)<.02&&z>46&&z<60)a[j+12]=122.6
    if(Math.abs(x-193.198)<.02&&Math.abs(z-59.976)<.02)a[j+14]=63.53
    if(Math.abs(x-267.39)<.02&&Math.abs(z-60.038)<.02)a[j+14]=52.33
    if(Math.abs(x-208.015)<.02&&Math.abs(z-41.619)<.02){a[j+12]=212.1;a[j+14]=48.35}
    if(Math.abs(x-222.869)<.02&&Math.abs(z-37.717)<.02)a[j+12]=228.86
    if(Math.abs(x-200.328)<.02&&Math.abs(z-43.946)<.02)a[j+12]=190.64
   }
   o.instanceMatrix.needsUpdate=true;o.boundingBox=null;o.computeBoundingSphere()
  }
 }
 root.traverse(o=>{
  if(!o.isMesh||!o.material)return
  const m=o.material,field=o.name==='草叶'
  if(m.name!=='校园地面'&&!field||m.userData.gate42)return
  m.userData.gate42=true
  const old=m.onBeforeCompile,key=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>key+'-gate42'
  m.onBeforeCompile=function(shader,...args){
   old.call(this,shader,...args)
   if(field){
    const marker='float len=length(site-cameraPosition.xz);'
    shader.vertexShader=shader.vertexShader.replace(marker,`
     if(site.x>124.&&site.x<178.2&&site.y>46.6&&site.y<87.6)sel=-1.;
     if(site.x>177.9&&site.x<273.9&&site.y>35.95&&site.y<71.71)sel=-1.;
     `+marker)
   }else{
    const a='float px30=clamp(',end='vec2 f10=vec2((abs(place.x+99.75)'
    shader.fragmentShader=shader.fragmentShader.replace(a,layout+a)
     .replace('if(abs(x30)<26.6&&z30>=73.928','if(false&&abs(x30)<26.6&&z30>=73.928')
     .replace('if(night>.01){\n   '+end,markings+'if(night>.01){\n   '+end)
   }
  }
  m.needsUpdate=true
 })
 const xyz=[],rgb=[],idx=[],C=new T.Color()
 function quad(a,b,c,d,col){
  const k=xyz.length/3;C.setHex(col)
  for(const v of [a,b,c,d]){xyz.push(...v);rgb.push(C.r,C.g,C.b)}
  idx.push(k,k+1,k+2,k,k+2,k+3)
 }
 function box(x,z,w,d,y,h,c,rot=0){
  const cs=Math.cos(rot),sn=Math.sin(rot)
  const pt=(a,b,m)=>[x+(a*w*cs-b*d*sn)*.5,y+m*h,z+(a*w*sn+b*d*cs)*.5]
  const A=pt(-1,1,0),B=pt(1,1,0),D=pt(-1,1,1),F=pt(1,-1,0),
   E=pt(-1,-1,0),H=pt(-1,-1,1),G=pt(1,-1,1),K=pt(1,1,1)
  quad(A,B,K,D,c);quad(F,E,H,G,c);quad(E,A,D,H,c);quad(B,F,G,K,c);quad(D,K,G,H,c);quad(A,E,F,B,c)
 }
 function edge(a,b,w,y,h,c){
  const dx=b[0]-a[0],dz=b[1]-a[1]
  box((a[0]+b[0])*.5,(a[1]+b[1])*.5,Math.hypot(dx,dz),w,y,h,c,Math.atan2(dz,dx))
 }
 const stoneColor=0xc5b9aa,metal=0x69747a,frame=0x434b50,glass=0x455e70
 // Physical granite platform. Place the tile shader in metre coordinates so
 // the curved boundary clips the same continuous bond as the flat centre.
 const outline=[[X-half,front],[X-half,back+radius]]
 for(const sign of [-1,1])for(let j=0;j<=32;j++){
  const a=(j/32-(sign===-1?1:0))*Math.PI/2
  outline.push([X+sign*(half-radius)+radius*Math.sin(a),back+radius-radius*Math.cos(a)])
 }
 outline.push([X+half,front])
 const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))
 const geo=new T.ShapeGeometry(shape);geo.rotateX(-Math.PI/2);geo.translate(0,yDeck,0)
 const tile=new T.MeshStandardMaterial({color:0xe1c8ab,roughness:.84})
 tile.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 stone42;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstone42=position.xz;')
  s.fragmentShader='varying vec2 stone42;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 p42=stone42-vec2(151.,71.);
   float aa=max(.002,max(fwidth(p42.x),fwidth(p42.y))*.58);
   vec2 q=(p42+vec2(.44*mod(floor(p42.y/.55),2.),0.))/vec2(.88,.55);
   float grain=fract(sin(dot(floor(q),vec2(39.48,22.8)))*17215.);
   vec2 g=min(fract(q),1.-fract(q))*vec2(.88,.55);
   float gap=1.-smoothstep(.0,aa+.005,min(g.x,g.y));
   float edge=min(11.68-p42.y,12.-length(max(vec2(abs(p42.x)-6.85,-p42.y-3.8),0.)));
   float dark=1.-smoothstep(.074-aa,.074+aa,abs(edge-.6));
   float patina=fract(sin(dot(floor(p42*72.),vec2(18.4,91.331)))*3251.);
   float contact=max(abs(p42.x)-14.58,abs(p42.y-.57)-2.33);
   diffuseColor.rgb*=.92+.093*grain-.19*gap*min(1.,.011/aa)-.35*dark+.13*(patina-.5)*min(1.,.006/aa)-.25*exp(-max(contact,0.)*1.72);
  `)
 }
 const deck=new T.Mesh(geo,tile);deck.receiveShadow=true;deck.name='校名石 · 弧形花岗岩平台';zone.add(deck)
 for(let j=0;j<outline.length;j++){
  const a=outline[j],b=outline[(j+1)%outline.length]
  if(Math.hypot(a[0]-b[0],a[1]-b[1])>.001)edge(a,b,.21,.003,.164,stoneColor)
 }
 for(let side of [-1,1]){
  const u=X+23.85*side,x=X+26.48*side,z=78.7
  box(x,z,2.48,4.62,.012,.18,stoneColor)
  box(x,z,2.13,3.85,.18,.87,0x6a6864)
  box(x,z,2.08,3.78,1.05,1.89,glass)
  for(const h of [1.02,2.65,2.92])box(x,z,2.22,3.91,h,.076,frame)
  for(const s of [-1,1]){
   for(let j=0;j<5;j++)box(x+s*1.056,z+(j-2)*.944,.058,.072,1.02,1.92,metal)
   for(const t of [-1,0,1])box(x+.974*t,z+s*1.916,.057,.06,1.02,1.92,metal)
   box(x+s*.74,z, .22,4.08,2.94,.89,metal)
   box(u+6.32*s,z,.166,.164,.014,3.87,metal)
   for(const off of [-1.77,1.77])box(u+s*5.78,z+off,.148,.15,.014,3.91,metal)
  }
  box(u,z,14.38,4.96,3.7,.145,frame)
  box(u,z,14.44,5.03,3.848,.284,0x738492)
  box(u,z,14.53,5.13,4.132,.084,0xb4bec1)
  for(let j=-5;j<=5;j++)box(u+j*1.238,z,.048,4.98,4.212,.038,0x8e9da5)
  for(let k=-2;k<=2;k++){
   box(u+2.5*k,z,.097,4.93,3.598,.106,metal)
   box(u+2.5*k,z,.081,3.45,3.568,.023,0xf8ead0)
  }
  for(const t of [-1,1])box(u,z+t*2.23,14.25,.12,3.535,.166,frame)
  for(const t of [1.62,3.13,4.64]){
   const xt=u-side*t
   box(xt,z+.35,.16,1.33,.009,.16,frame)
   box(xt,z+.35,.155,1.31,.16,.86,0x989d9b)
   box(xt,z+.35,.178,1.36,1.02,.047,metal)
   box(xt,z+.87,.142,.26,1.067,.026,0x243137)
   box(xt,z+1.015,.104,.04,.904,.039,0x3ea57b)
  }
  box(X+side*19.4,46.77,.45,.19,.012,.14,stoneColor)
 }
 box(X,46.77,38.9,.222,.004,.157,stoneColor)
 for(let j=0;j<2;j++){
  for(let k=0;k<40;k++){
   const at=t=>[178+t*2.21,52+8*(t<8?0:t>17?1:(3-2*((t-8)/9))*((t-8)/9)**2)+(j?4.61:-4.61)]
   edge(at(k),at(k+1),.19,.014,.107,0xc1baaf)
  }
 }
 box(234.78,70.32,63.46,.165,.004,.108,stoneColor)
 for(let j=0;j<24;j++){
  const x=204.42+j*2.64
  for(const t of [-.73,.73])box(x+t,69.41,.47,.157,.017,.121,0x514f4a)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere()
 const fittings=new T.Mesh(g,stone.material);fittings.name='校门 · 双侧雨棚与停车带';fittings.receiveShadow=fittings.castShadow=true;zone.add(fittings)
}
