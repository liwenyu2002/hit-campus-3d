// Activity Centre, before the November 2026 temporary closure.
// The existing court hoarding is retained. The entrance frame, stair edges
// and N1 landing follow district0. Internal dimensions are estimates.
const X=807.025,Z=-464.137,C=Math.cos(.012),S=Math.sin(.012)
const L=.93,H=4.712,N=30.985
const point=(u,d)=>[X+C*d-S*u,Z+S*d+C*u]
const rect=(a,b,c,d)=>[point(a,c),point(b,c),point(b,d),point(a,d)]
const tables=[[-11.8,4.7],[-8,5.2],[-11.8,8.4],[-7.8,9.1],[-11.8,12.1],[-7.8,12.9],[-11.8,15.8],[-7.8,16.7]]
const pillars=[[-5.25,7.1],[5.25,7.1],[-5.25,15.3],[5.25,15.3]]
const cuts=(a,b,c,d)=>rect(a-.29,b+.29,c-.29,d+.29)
export function unionRoute51(levels,close){
 const add=(name,y,outer,holes=[],link={})=>levels[0].push({name:'活动中心 · '+name,y,outer,holes,...link})
 // Treat the upper porch as a deck so both storeys can occupy the same plan.
 // The slope begins below the automatic first-step threshold in trial().
 add('门前台阶',0,rect(-6.76,6.76,-4.87,-2.28),[],{from:point(0,-4.87),to:point(0,-2.46),endY:L})
 add('门廊',L,rect(-6.76,6.76,-2.34,-1.35),[cuts(-1.04,-.77,-1.94,-.83),cuts(.77,1.04,-1.94,-.83)])
 add('玻璃门厅',L,rect(-.54,.54,-2.27,3.54))
 add('玻璃门厅',L,rect(-5.5,5.5,.38,1.29))
 const holes=[cuts(-2.12,2.12,10.3,17.77),cuts(-4.9,-2.42,18.68,19.89),
  cuts(7.13,12.8,11.72,15.71),cuts(7.25,12.65,18.98,20),
  ...pillars.map(([u,d])=>cuts(u-.32,u+.32,d-.32,d+.32)),
  ...tables.map(([u,d])=>cuts(u-1.09,u+1.09,d-1.07,d+1.07))]
 add('一楼大厅',L,rect(-14.24,14.24,2.98,19.52),holes)
 add('中央楼梯',L,rect(-1.71,1.71,9.99,17.65),[],{from:point(0,10.24),to:point(0,17.44),endY:H})
 add('二楼平台',H,rect(-3.49,9.22,17.53,20.2))
 add('二楼走廊',H,rect(4.2,9.22,4.82,17.77))
 add('二楼走廊',H,rect(7.15,14.04,4.82,9.15))
 add('二楼走廊',H,rect(8.9,32.91,4.2,7.57))
 add('N1 接厅',H,rect(N-1.88,N+1.88,2.12,4.66))
 add('N1 接厅',H,rect(N-.673,N+.673,-.036,2.48))
 if(close)close[0].push(['活动中心 · 改造前门廊',793,1.71,-464.3,-90.69,9,74])
}

// Trim the few facade and end-cap faces crossing the new door openings.
// Each intersection inherits all vertex attributes, including the original
// long wall's texture coordinates. Avoid changing the outer building bounds.
function trim(T,g,boxes){
 const p=g.attributes.position,idx=g.index.array,count=p.count
 const vertices=[],out=new Array(idx.length)
 let size=0
 const u=new Float32Array(count),d=new Float32Array(count)
 for(let j=0;j<count;j++){
  const x=p.getX(j)-X,z=p.getZ(j)-Z
  u[j]=C*z-S*x
  d[j]=C*x+S*z
 }
 const masks=boxes.map(([lo,hi,b,t,l,r])=>{
  const bits=new Uint8Array(count)
  for(let j=0;j<count;j++){
   const v=u[j],w=d[j],h=p.getY(j)
   bits[j]=(v<=lo?1:v>=hi?2:0)|(h<=b?4:h>=t?8:0)|(w<=l?16:w>=r?32:0)
  }
  return bits
 })
 const initial=j=>[u[j],p.getY(j),d[j],j]
 function split(poly,k,h,side){
  const outside=[],inside=[]
  let a=poly.at(-1),da=side*(a[k]-h)
  for(const b of poly){
   const db=side*(b[k]-h)
   if((da<0&&db>0)||(da>0&&db<0)){
    const t=da/(da-db),w=[0,1,2].map(q=>a[q]+(b[q]-a[q])*t)
    w.push(count+vertices.length)
    vertices.push([a[3],b[3],t])
    outside.push(w);inside.push(w)
   }
   if(db<=0)outside.push(b)
   if(db>=0)inside.push(b)
   a=b;da=db
  }
  return [outside,inside]
 }
 for(let j=0;j<idx.length;j+=3){
  const a=idx[j],b=idx[j+1],c=idx[j+2]
  let outside=true,inside=false
  for(let k=0;k<masks.length;k++){
   const m=masks[k]
   if(!(m[a]|m[b]|m[c])){inside=true;break}
   if(!(m[a]&m[b]&m[c]))outside=false
  }
  if(inside)continue
  if(outside){out[size++]=a;out[size++]=b;out[size++]=c;continue}
  let parts=[[initial(a),initial(b),initial(c)]]
  for(const box of boxes){
   const keep=[]
   for(let part of parts){
    if(box.some((v,k)=>part.every(pt=>k%2?pt[k>>1]>=v:pt[k>>1]<=v))){keep.push(part);continue}
    for(let k=0;k<6&&part.length>=3;k++){
     const [outside,inside]=split(part,k>>1,box[k],k%2?-1:1)
     if(outside.length>=3)keep.push(outside)
     part=inside
    }
   }
   parts=keep
  }
  for(const poly of parts)for(let k=2;k<poly.length;k++){out[size++]=poly[0][3];out[size++]=poly[k-1][3];out[size++]=poly[k][3]}
 }
 for(const [key,attr] of Object.entries(g.attributes)){
  const n=attr.itemSize,dst=new attr.array.constructor((count+vertices.length)*n)
  dst.set(attr.array)
  let i=count*n
  for(const [a,b,t] of vertices)for(let k=0;k<n;k++)dst[i++]=dst[n*a+k]*(1-t)+dst[n*b+k]*t
  g.setAttribute(key,new T.BufferAttribute(dst,n,attr.normalized))
 }
 out.length=size
 g.setIndex(out)
}
function openBuilding(T,root){
 const parent=name=>root.children.find(o=>(o.userData.label||o.name)===name)
 const body=parent('活动中心'),bridge=parent('生活区暖廊')
 if(!body?.children[1]?.geometry||!bridge?.children[0]?.geometry)return false
 const n1=[N-1.075,N+1.075,4.717,7.19,.12,2.07]
 const front=[-14.87,14.87,.942,4.37,-.241,2.07]
 trim(T,body.children[0].geometry,[front,[-6.28,6.28,.942,3.96,-1.21,-.24]])
 trim(T,body.children[1].geometry,[front,n1])
 trim(T,bridge.children[0].geometry,[n1])
 const matrix=new T.Matrix4()
 for(const o of root.children)if(o.isInstancedMesh&&o.name.includes('公寓端门')){
  for(let j=0;j<o.count;j++){
   o.getMatrixAt(j,matrix)
   const m=matrix.elements
   if(Math.abs(m[12]-807.653)>.01||Math.abs(m[14]+433.14)>.01)continue
   o.getMatrixAt(--o.count,matrix)
   if(j<o.count)o.setMatrixAt(j,matrix)
   o.instanceMatrix.needsUpdate=true
   break
  }
 }
 return true
}

export function union51(T,root,i,nav,winter){
 if(i!==0||root.userData.union51||!openBuilding(T,root))return
 const hall=new T.Group(),detail=new T.Group(),lod=new T.LOD()
 hall.name='活动中心 · 改造前公共区域'
 hall.position.set(X,0,Z)
 hall.rotation.y=-Math.PI/2-.012
 hall.add(lod)
 lod.addLevel(detail,0);lod.addLevel(new T.Group(),82,.12)
 const shell=[],fine=[],panes=[],labels=[]
 const stone=0xd6c9b5,cream=0xf6f1e2,iron=0x3e4a52,silver=0xb5b9b8,gold=0xc49b56
 const oak=0xb27a4a,wood=0x82523d,slate=0x5a5858,black=0x242328,ice=0xb8dbe2
 const box=(...row)=>shell.push(row),add=(...row)=>fine.push(row)
 function slab(a,b,c,d,y,h,color){
  const m=Math.ceil((b-a)/5),n=Math.ceil((d-c)/5),w=(b-a)/m,l=(d-c)/n
  for(let j=0;j<m;j++)for(let k=0;k<n;k++)box(a+w*(j+.5),y-h/2,c+l*(k+.5),w,h,l,color)
 }
 // Keep all floor joints over the existing west landing, not the tread faces.
 slab(-14.88,14.88,-.12,20.2,L,.14,stone)
 slab(-14.89,14.89,-.15,10.19,H,.264,cream)
 slab(-14.89,-2.16,10.19,17.44,H,.264,cream)
 slab(2.16,14.89,10.19,17.44,H,.264,cream)
 slab(-14.89,14.89,17.44,20.76,H,.264,cream)
 slab(-14.89,14.89,-.15,20.76,8.465,.174,cream)
 box(0,2.69,20.08,29.63,3.54,.15,stone)
 box(0,6.493,20.665,29.63,3.762,.152,stone)
 box(0,6.56,2.31,29.68,3.81,.17,stone)
 box(0,4.237,1.076,12.62,.49,2.548,iron)
 for(const s of [-1,1]){
  box(s*14.79,2.69,10.04,.175,3.54,20.25,cream)
  if(s<0)box(s*14.79,6.49,8.53,.175,3.74,12.26,stone)
  else {box(14.79,6.49,3.091,.175,3.74,1.43,stone);box(14.79,6.49,11.46,.175,3.74,6.43,stone)}
  box(s*14.79,6.49,17.66,.175,3.74,6.09,stone)
  add(s*14.666,1.014,10.1,.092,.168,20.09,slate)
  add(s*14.678,1.98,10.1,.07,.062,20.09,oak)
  box(s*6.29,2.689,1.137,.159,3.539,2.938,iron)
  box(s*5.39,2.461,-.87,1.49,3.045,.081,iron)
  box(s*5.41,2.469,2.546,1.483,3.062,.084,iron)
  // Side lights and silver mullions on the same 1.324 m grid as the existing facade.
  panes.push([s*10.613,2.655,-.055,8.464,3.48,1,ice])
  for(let j=5;j<11;j++)box(s*(j+.5)*1.324,2.653,-.122,.058,3.47,.135,silver)
  for(const y of [1.038,2.022,3.008,3.995])box(s*10.609,y,-.132,8.441,.052,.111,silver)
  for(const d of [-.94,2.54]){
   for(let k=1;k<=5;k++)box(s*k*.928,2.45,d,.083,3.039,.128,silver)
   panes.push([s*2.79,2.44,d,3.68,2.914,1,ice])
   for(const y of [1.105,2.011,3.118,3.869])box(s*2.789,y,d,3.68,y===2.011?.041:.119,.113,silver)
   for(let k=1;k<=2;k++)for(const dir of [-1,1])
    add(s*(1.856*k+.138*dir),2.12,d-.137,.031,.816,.042,gold)
   const center=d<0?d-.451:d-.45
   panes.push([s*.921,2.434,center,.907,2.944,1,ice,Math.PI/2])
   for(const y of [1.087,2.013,3.832])box(s*.92,y,center,.1,.09,.941,silver)
   box(s*.92,2.44,center-.444,.117,2.962,.067,silver)
   add(s*.805,2.14,center-.28,.038,.808,.038,gold)
   for(const y of [1.756,2.522])add(s*.853,y,center-.28,.142,.039,.039,gold)
  }
 }
 box(0,4.187,2.54,12.5,.471,.172,iron)
 for(const [u,d] of pillars){
  box(u,2.696,d,.598,3.555,.596,stone)
  for(const [y,h,w,col] of [[1.035,.207,.64,slate],[1.16,.032,.635,gold],[4.306,.181,.727,oak]])
   add(u,y,d,w,h,w,col)
 }
 // Two dozen treads and a continuous handrail. Retain the stair void above
 // the first riser so there is full clearance under the gallery soffit.
 const rise=(H-L)/24
 for(let k=0;k<24;k++){
  const d=10.24+k*.3,h=(k+1)*rise
  box(0,L+h*.5,d+.15,4.32,h,.3,stone)
  add(0,L+h-.028,d+.022,4.08,.023,.053,slate)
  for(const s of [-1,1])if(k%2===0)add(s*2.027,L+h+.46,d+.13,.045,.935,.044,silver)
 }
 for(const s of [-1,1]){
  const slope=Math.atan2(H-L,7.2)
  for(const h of [.36,.68,1.035])box(s*2.027,(L+H)*.5+h,13.84,.067,.063,7.998,h>1?wood:silver,0,slope)
  for(const d of [10.26,17.4])box(s*2.025,(d<12?L:H)+.53,d,.085,1.059,.085,wood)
  for(let k=0;k<=9;k++)add(s*2.229,H+.512,10.32+k*.789,.047,1.023,.046,silver)
  for(const y of [H+.186,H+.581,H+1.026])box(s*2.229,y,13.864,.073,.07,7.313,y>H+.8?wood:silver)
 }
 for(let j=-2;j<=2;j++)box(j*1.057,H+.518,10.091,.059,1.05,.06,silver)
 for(const y of [H+.186,H+.581,H+1.026])box(0,y,10.091,4.478,.063,.073,y>H+.8?wood:silver)
 // Upper gallery turns south into the lower landing of N1.
 slab(14.89,33.47,3.69,8.43,H,.259,cream)
 slab(14.89,33.47,3.69,8.43,8.465,.174,cream)
 for(const u of [-3.858,9.642])box(u,6.51,15.5,.16,3.642,10.36,cream)
 box(33.39,6.51,5.114,.16,3.642,6.43,cream)
 box(24.045,6.51,8.343,18.79,3.642,.162,cream)
 box(21.67,6.51,3.774,14.036,3.642,.161,cream)
 slab(N-2.35,N+2.35,1.501,3.69,H,.248,cream)
 slab(N-2.35,N+2.35,1.501,3.69,8.465,.174,cream)
 for(const s of [-1,1]){
  box(N+2.271*s,6.522,2.526,.161,3.658,2.569,cream)
  box(N+1.038*s,5.969,1.478,.13,2.537,.939,cream)
  box(N+.988*s,5.935,.984,.117,2.475,.131,silver)
  box(N+.973*s,5.932,1.98,.103,2.442,.073,silver)
  for(const h of [4.81,5.729,7.089])box(N+s*.976,h,1.511,.109,.095,.931,silver)
  panes.push([N+.974*s,5.944,1.51,.879,2.316,1,ice,Math.PI/2])
  box(N+1.303*s,5.96,.995,.52,2.526,.135,cream)
 }
 box(N,7.204,1.472,2.16,.126,1.036,iron)
 for(const u of [16.42,21.62,26.82,31.89]){
  box(u,H+1.173,8.196,2.046,2.353,.18,wood)
  for(const s of [-1,1]){
   box(u+s*.489,H+1.117,8.085,.93,2.223,.108,oak)
   add(u+s*.125,H+1.103,7.975,.04,.416,.081,gold)
   add(u+s*.489,H+1.583,8.023,.368,.616,.028,iron)
  }
 }
 // Café tables, bent-back chairs, cups, notebooks and a pair of vending machines.
 for(const [j,[u,d]] of tables.entries()){
  add(u,L+.737,d,1.276,.062,1.174,j%2?0xd7ac78:0xe1c396)
  add(u,L+.346,d,.11,.7,.106,iron)
  add(u,L+.035,d,.643,.062,.612,slate)
  for(let k=0;k<4;k++){
   if(j%3===1&&k===1)continue
   const a=k*Math.PI/2,x=Math.sin(a),z=Math.cos(a),col=[0x8f593c,0xa18453,0x577572,0x8d4441][(k+j)%4]
   add(u+x*.84,L+.452,d+z*.84,.452,.09,.453,col)
   add(u+x*1.055,L+.679,d+z*1.055,.457,.415,.066,col,a)
   for(const du of [-.163,.163])for(const dd of [-.158,.158])
    add(u+x*.84+du,L+.205,d+z*.84+dd,.038,.414,.037,iron)
  }
  add(u-.12,L+.785,d,.39,.03,.26,j%2?cream:0x424f61,.19*j)
  add(u+.38,L+.843,d+.262,.103,.146,.103,cream)
  add(u+.38,L+.916,d+.262,.115,.019,.115,wood)
 }
 for(const u of [-4.253,-3.086]){
  add(u,L+1.029,19.28,1.113,2.051,.941,iron)
  add(u,L+1.238,18.798,.947,1.331,.053,0x24303a)
  add(u,L+.327,18.768,.73,.239,.036,black)
  for(let j=0;j<4;j++){
   const h=L+.629+j*.302
   add(u-.078,h,18.737,.693,.047,.09,silver)
   for(let k=0;k<6;k++)add(u-.358+k*.112,h+.121,18.746,.083,.193,.073,[0xad4333,0xf8dea1,0x6b97ac,0x67937a][(k+j)%4])
  }
  add(u+.341,L+1.253,18.753,.126,.297,.059,0xaff2dd)
 }
 // Music corner. The instrument and stage layout are inferred.
 box(9.947,L+.092,13.706,5.648,.184,3.939,wood)
 for(let j=0;j<16;j++)add(9.947,L+.202,11.87+j*.243,5.613,.039,.239,j%2?0xbf905e:0xc2915f)
 const Y=L+.219
 add(10.31,Y+.641,14.407,1.53,1.289,.39,black)
 add(10.31,Y+1.302,14.407,1.581,.039,.426,0x403530)
 add(10.31,Y+.702,14.024,1.539,.135,.419,black)
 for(let k=0;k<52;k++){
  const u=9.634+k*.0265
  add(u,Y+.788,13.99,.025,.038,.259,cream)
  if(k!==51&&[0,2,3,5,6].includes(k%7))add(u+.013,Y+.82,14.053,.014,.028,.123,black)
 }
 for(const s of [-1,1]){
  add(10.31+s*.71,Y+.33,13.933,.088,.666,.095,black)
  add(10.31+s*.31,Y+.23,13.242,.052,.464,.325,black)
  add(10.31+s*.164,Y+.975,14.171,.309,.35,.027,cream)
  add(9.938+s*1.721,Y+.52,13.002,.027,1.046,.027,iron)
  add(9.938+s*1.721,Y+1.084,13.002,.462,.286,.045,iron)
  add(9.938+s*1.721,Y+.041,13.002,.453,.07,.352,iron)
 }
 add(10.31,Y+.476,13.242,.812,.09,.385,black)
 for(let j=0;j<31;j++)add(7.45+j*.168,L+1.701,19.78,.109,3.335,.217,j%2?wood:oak)
 // Recessed fixtures and edge coves use the normal colour pass.
 for(const [floor,y] of [[L,4.408],[H,8.258]])for(let j=-3;j<=3;j++){
  const u=j*4.11
  for(let k=0;k<5;k++){
   const d=4.303+k*3.478
   if(floor===L&&j===0&&d>10&&d<17.6)continue
   add(u,y,d,1.912,.067,.298,slate)
   add(u,y-.04,d,1.84,.021,.228,0xfff5cc)
  }
 }
 for(let k=0;k<6;k++)add(16.096+3.12*k,8.249,6.11,1.968,.075,.32,0xfff5cc)
 for(const s of [-1,1])for(let k=0;k<7;k++)add(5.25*s,4.317,3.287+k*2.412,.151,.11,2.41,0xfff3cd)
 labels.push(['时间家',-10.049,2.655,19.894,6.962,2.704],['音乐角',9.912,2.861,19.638,4.82,1.039],
  ['二楼   ↑',0,6.66,20.557,3.352,.731],['一楼大厅',0,6.62,2.414,-3.369,.733])
 for(const u of [-4.253,-3.086])labels.push([u===-4.253?'咖啡':'饮品',u,L+1.958,18.735,.937,.158])
 const solid=new T.MeshBasicMaterial(),glass=new T.MeshBasicMaterial({transparent:true,opacity:.245,side:T.DoubleSide,depthWrite:false})
 glass.forceSinglePass=true
 shade(solid)
 function draw(rows,group,geometry,mat,name){
  const obj=new T.InstancedMesh(geometry,mat,rows.length),m=new T.Matrix4(),size=new T.Vector3(),color=new T.Color()
  rows.forEach(([u,h,d,w,b,t,c,a=0,r=0],k)=>{
   if(r)m.makeRotationX(r)
   else m.makeRotationY(a)
   obj.setMatrixAt(k,m.scale(size.set(w,b,t)).setPosition(u,h,-d))
   obj.setColorAt(k,color.setHex(c))
  })
  obj.computeBoundingSphere();obj.name='活动中心 · '+name;group.add(obj)
 }
 const unit=new T.BoxGeometry()
 draw(shell,hall,unit,solid,'门厅与梯道')
 draw(fine,detail,unit,solid,'音乐角与时间家')
 draw(panes,hall,new T.PlaneGeometry(),glass,'玻璃门')
 signs(T,detail,labels)
 root.add(hall);root.userData.union51=true
 // This historical viewing position stays inside the perimeter. No ground
 // path crosses the corrugated panels, even at the corners.
 const old=nav.level
 nav.level=(x,z)=>{
  if(x>773.95&&x<803&&z>-480.24&&z< -449.29){
   const d=(x-X)*C+(z-Z)*S
   if(d< -4.69)return 101
   if(d< -4.01)return 0
  }
  return old(x,z)
 }
}

// Soft contact shading and a subdued tile grid. No new lights or shadow maps.
function shade(material){
 material.customProgramCacheKey=()=> 'union51'
 material.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 unionPos; varying float unionLux;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    unionPos=(instanceMatrix*vec4(transformed,1.)).xyz;
    unionLux=.794+.152*normal.y+.111*normal.z-.069*normal.x;
  `)
  s.fragmentShader='varying vec3 unionPos; varying float unionLux;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float u=unionPos.x,d=-unionPos.z,h=unionPos.y;
    bool lower=h<4.47;
    float intensity=unionLux*(.825+.16*smoothstep(.0,1.26,h-(lower?.93:4.712))+.231*(1.-smoothstep(-1.,8.,d)));
    vec2 cell=vec2(u,d)/.81;
    vec2 line=abs(fract(cell+.5)-.5);
    vec2 aa=fwidth(cell);
    if(min(abs(h-.93),abs(h-4.712))<.001){
      vec2 joint=(1.-smoothstep(vec2(.0),.003+aa,line))*(1.-smoothstep(vec2(.014),vec2(.23),aa));
      float shade=1.;
      if(lower){
        vec2 col=vec2(abs(u)-5.25,min(abs(d-7.1),abs(d-15.3)));
        shade*=.68+.32*smoothstep(.24,.99,length(col));
        vec2 side=vec2(abs(u)-2.16,max(10.24-d,d-17.44));
        shade*=.747+.253*smoothstep(.0,.95,length(max(side,vec2(0.))));
        vec2 stage=abs(vec2(u-9.947,d-13.706))-vec2(2.835,1.988);
        shade*=.734+.266*smoothstep(.0,.869,length(max(stage,vec2(0.))));
        if(u< -5.9){
          vec2 delta=vec2(u+11.8,d-4.7);
          delta-=clamp(floor((delta-vec2(0.,step(-9.9,u)*.63))/vec2(3.93,3.7)+.5),vec2(.0),vec2(1.,3.))*vec2(3.93,3.7);
          delta.y-=step(-9.9,u)*.699;
          shade*=.62+.38*smoothstep(.27,1.455,length(delta));
        }
        shade*=.705+.295*smoothstep(.0,.92,min(14.751-abs(u),20.03-d));
      }
      float border=abs(abs(u)-3.462);
      intensity*=shade*(1.-.225*max(joint.x,joint.y))*(.955-.381*(1.-smoothstep(.056,.072,border)));
    }
    if((h>4.33&&h<4.39||h>8.19&&h<8.247||h>4.25&&h<4.376)&&diffuseColor.r>.9)intensity*=2.35;
    diffuseColor.rgb*=intensity;
  `)
 }
}

function signs(T,parent,labels){
 if(typeof document==='undefined')return
 const atlas=document.createElement('canvas')
 atlas.width=768;atlas.height=1024
 const ctx=atlas.getContext('2d')
 if(!ctx)return
 const positions=[],tex=[],idx=[]
 labels.forEach(([title,u,h,d,w,height],j)=>{
  const y=j?321+(j-1)*140:0,b=j?138:318
  ctx.save();ctx.translate(0,y)
  ctx.fillStyle=['#ebe1cf','#543a30','#254357','#254357','#795343','#254357'][j]
  ctx.fillRect(0,0,768,b)
  ctx.textAlign='center';ctx.fillStyle=j?'#fff3cf':'#593f39'
  ctx.font='600 '+(j?86:82)+'px CampusSans,CampusSong,"PingFang SC","Microsoft YaHei",sans-serif'
  ctx.fillText(title,j?384:180,j?101:158,623)
  if(!j){
   ctx.font='34px Georgia,serif';ctx.fillText('TIME HOME',180,213)
   // Draw a line illustration of the HIT main building for the lounge panel.
   ctx.fillStyle='#af7856'
   for(let k=-8;k<=8;k++){
    const x=555+k*23,H=133+(Math.abs(k)<=1?66:Math.abs(k)===8?26:0)
    ctx.fillRect(x-11,272-H,22,H)
    ctx.fillStyle='#f4e7d5'
    for(let z=0;z<5;z++)ctx.fillRect(x-5,244-z*21,10,14)
    ctx.fillStyle='#af7856'
   }
   for(let j=0;j<3;j++)ctx.fillRect(514+j*9,69-j*10,82-j*18,7)
   ctx.fillRect(554,12,3,43);ctx.fillRect(365,274,383,6)
  }
  ctx.restore()
  for(const [x,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   positions.push(u+.5*x*w,h+.5*v*height,-d)
   tex.push(.5+.495*x,1-(y+b*(.5-.48*v))/1024)
  }
  const k=4*j
  idx.push(k,k+1,k+2,k,k+2,k+3)
 })
 const map=new T.CanvasTexture(atlas),g=new T.BufferGeometry()
 map.colorSpace=T.SRGBColorSpace
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));g.setIndex(idx)
 const signs=new T.Mesh(g,new T.MeshBasicMaterial({map}))
 signs.name='活动中心 · 导示与主楼图板';parent.add(signs)
}
