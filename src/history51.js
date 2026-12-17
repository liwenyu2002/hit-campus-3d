// 公司街 59 号 · 1906 年老校舍。门厅、序厅和第一展厅按校方全景顺序布置。
// https://spacemuseum.hit.edu.cn/show/bwg/   scenes 2070, 2071, 2072, 2063–2068
// https://museum.hit.edu.cn/447/list.htm
// Local +X points to one's right on entry, +Z towards Gongsi Street.
const X=-611.71,Z=-56,F=1.56

// Cut through the original masonry, fan window and closed door together.
// Keep the two existing jambs and transom and interpolate every GLB channel.
function cutEntry(T,g){
 const idx=g.index.array,p=g.attributes.position,A=Object.entries(g.attributes)
 const out=[],extra=A.map(()=>[])
 let next=p.count
 for(let j=0;j<idx.length;j+=3){
  const a=idx[j],b=idx[j+1],c=idx[j+2]
  if(Math.min(p.getX(a),p.getX(b),p.getX(c))<X-.1||
     Math.max(p.getX(a),p.getX(b),p.getX(c))>X+1.88||
     Math.min(p.getZ(a),p.getZ(b),p.getZ(c))>=Z+.962||
     Math.max(p.getZ(a),p.getZ(b),p.getZ(c))<=Z-.962||
     Math.min(p.getY(a),p.getY(b),p.getY(c))>=4.952||
     Math.max(p.getY(a),p.getY(b),p.getY(c))<=1.346){
   out.push(a,b,c)
   continue
  }
  let poly=[a,b,c].map((k,r)=>[p.getZ(k)-Z,p.getY(k),+(r===0),+(r===1),+(r===2)])
  for(const [d,v,s] of [[0,-.962,1],[0,.962,-1],[1,1.346,1],[1,4.952,-1]]){
   const keep=[],rest=[]
   for(let h=0;h<poly.length;h++){
    const q=poly[h],r=poly[(h+1)%poly.length],l=(q[d]-v)*s,m=(r[d]-v)*s
    if(l>0)rest.push(q)
    else keep.push(q)
    if(l*m<0){
     const cross=q.map((x,i)=>x+(r[i]-x)*l/(l-m))
     rest.push(cross);keep.push(cross)
    }
   }
   if(keep.length>=3){
    const start=next
    for(const q of keep){
     for(let i=0;i<A.length;i++){
      const {array,itemSize:n}=A[i][1]
      for(let k=0;k<n;k++)extra[i].push(array[a*n+k]*q[2]+array[b*n+k]*q[3]+array[c*n+k]*q[4])
     }
     if(next>=start+2)out.push(start,next-1,next)
     next++
    }
   }
   poly=rest
   if(poly.length<3)break
  }
 }
 if(next<=p.count)return false
 for(const [i,[key,attr]] of A.entries()){
  const array=new attr.array.constructor(next*attr.itemSize)
  array.set(attr.array);array.set(extra[i],attr.array.length)
  g.setAttribute(key,new T.BufferAttribute(array,attr.itemSize,attr.normalized))
 }
 g.setIndex(out)
 return true
}

export function history51(T,root,i,nav,winter){
 if(i!==0)return
 const hall=root.children.find(o=>o.userData.label==='博物馆'||o.name==='博物馆')
 const shell=hall?.children.find(o=>o.material?.name==='建筑与景观')
 if(!shell?.geometry.index||hall.userData.history51||!cutEntry(T,shell.geometry))return
 hall.userData.history51=true
 const lod=new T.LOD(),scene=new T.Group()
 lod.name='博物馆 · 门厅与校史陈列'
 lod.position.set(X,F,Z);lod.rotation.y=Math.PI/2
 lod.addLevel(scene,0);lod.addLevel(new T.Group(),120,.12);hall.add(lod)

 // Bake the shading of the cornice, panels and glazed cases into the batch.
 const paint=new T.Color(),v=[],colors=[],uv=[],tri=[]
 function quad(a,b,c,d,col,light=1){
  const k=v.length/3
  paint.setHex(col)
  for(const q of [a,b,c,d]){
   const f=light*(q[3]??1)
   v.push(q[0],q[1],q[2]);colors.push(f*paint.r,f*paint.g,f*paint.b)
  }
  tri.push(k,k+1,k+2,k,k+2,k+3)
 }
 function box(x,y,z,w,h,d,col){
  const l=x-w/2,r=x+w/2,b=z-d/2,a=z+d/2
  const p=[[l,y,a],[r,y,a],[r,y,b],[l,y,b]],q=p.map(([u,,s])=>[u,y+h,s])
  for(let j=0;j<4;j++){
   const k=(j+1)%4
   quad(p[j],p[k],q[k],q[j],col,[.87,.77,.93,.67][j])
  }
  quad(...q,col,1.06)
  quad(...p.reverse(),col,.65)
 }
 function finish(name,mat){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(v,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  if(uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(tri.slice())
  const mesh=new T.Mesh(g,mat)
  mesh.name=name;scene.add(mesh)
  v.length=colors.length=tri.length=uv.length=0
 }
 const walnut=0x542d20,oak=0x895239,honey=0xa17950,brass=0xd2ac65,ink=0x38281f
 const white=0xfffdf2,plaster=0xf4e5ce
 // Fold both leaves open. The brass ellipse is split across the two leaves.
 box(0,-.204,1.509,1.98,.204,.662,0x847366)
 box(0,3.388,-.191,2.22,.614,.191,walnut)
 box(0,3.324,.824,2.04,.126,1.98,walnut)
 for(const s of [-1,1]){
  box(s*.997,0,.819,.108,3.36,1.82,oak)
  for(const z of [.07,1.642])box(s*.953,0,z,.124,3.37,.127,walnut)
  box(s*.923,-.152,2.234,.094,3.514,.944,walnut)
  box(s*.92,.708,2.234,.116,2.26,.76,0x3d4b55)
  box(s*.923,.058,2.234,.134,.5,.7,oak)
  for(let k=0;k<18;k++){
   const point=(j,t)=>{
    const theta=Math.PI*j/18
    return [s*.852,1.914+(1.04+t)*Math.cos(theta),2.641-(.714+t)*Math.sin(theta)]
   }
   const a=point(k,0),b=point(k+1,0),c=point(k+1,.048),d=point(k,.048)
   s<0?quad(a,b,c,d,honey):quad(d,c,b,a,honey)
  }
  box(s*.804,1.134,2.558,.042,.522,.046,brass)
  for(const y of [1.159,1.616])box(s*.861,y,2.558,.113,.034,.038,brass)
 }

 const solid=[],glass=[],signs=[]
 function block(x,z,w,d){solid.push([x,z,w*.5+.303,d*.5+.303])}
 function wall(x,z,w,d){
  block(x,z,w,d)
  box(x,0,z,w,4.03,d,plaster)
  box(x,0,z,w+.042,1.11,d+.042,walnut)
  box(x,.09,z,w+.059,.936,d+.059,oak)
  for(const [y,h,r,c] of [[.02,.11,.09,ink],[1.05,.055,.08,walnut],[1.126,.044,.13,honey],[3.692,.052,.063,0xc0a778],[3.752,.125,.14,0xfff2d7],[3.874,.126,.24,0xf2dbb7]])
   box(x,y,z,w+r,h,d+r,c)
  const n=Math.floor(Math.max(w,d)/.62)
  for(let k=1;k<n;k++){
   const t=k/n-.5
   if(w>d)box(x+t*w,.145,z,.049,.899,d+.078,walnut)
   else box(x,.145,z+t*d,w+.078,.899,.049,walnut)
  }
 }
 function arch(x,z,w){
  const a=w/2
  box(x,2.96,z,w+.08,1.04,.22,plaster)
  for(const s of [-1,1]){
   box(x+s*a,.001,z,.16,2.98,.398,walnut)
   box(x+s*(a-.039),.166,z,.028,2.63,.423,honey)
   box(x+s*a,2.81,z,.236,.2,.446,oak)
   block(x+s*a,z,.17,.428)
  }
  box(x,2.987,z,w+.348,.137,.415,walnut)
  box(x,3.14,z,w+.417,.067,.452,honey)
 }
 // Stair landing, vestibule and paired passages into the cross hall.
 wall(0,-8,4.56,.22)
 for(const s of [-1,1]){
  wall(s*3.337,-.224,4.58,.225)
  wall(s*5.614,-4.1,.225,7.79)
  wall(s*5.25,-8,.72,.22)
  arch(s*3.586,-8,2.61)
  box(s*1.68,0,-.974,.137,3.42,1.52,walnut)
  box(s*1.463,0,-1.72,.351,3.06,.148,oak)
  box(s*1.27,0,-1.737,.196,3.07,.28,walnut)
  block(s*1.488,-1.02,.628,1.73)
  for(const h of [.17,.76,2.55,2.77])box(s*1.616,h,-.988,.046,.049,1.21,honey)
 }
 arch(0,-1.72,2.52)
 wall(-6.72,-8,2.21,.22)
 wall(6.72,-8,2.21,.22)
 wall(-7.81,-10.52,.22,5.12)
 wall(7.81,-10.52,.22,5.12)
 wall(1.395,-13,12.85,.22)
 wall(-14.435,-13,13.21,.22)
 arch(-6.43,-13,2.8)
 wall(-21,-17.856,.22,9.87)
 wall(-5.04,-17.856,.22,9.87)
 wall(-13.02,-22.727,16.18,.22)

 const old=nav.level
 nav.level=(u,v)=>{
  if(u<X-23.16||u>X+6.8||v<Z-8.4||v>Z+21.41)return old(u,v)
  const x=Z-v,z=u-X,a=Math.abs(x)
  if(z>1.84){
   if(a>7.27)return old(u,v)
   if(z<3.035&&Math.abs(a-.893)<.439)return 0
   if(z<5.71&&a>5.48+.094*(z-1.84)**2)return 0
   const steps=Math.min(9,1+Math.floor((6.8-z)/.388))
   if(a>7.14-.095*(steps-1))return old(u,v)
   return 101+Math.round((steps*.15+(a<3.265?.022:0))*50)
  }
  if(z>-.465)return a<.563?179:0
  if(!(a<=5.62&&z>=-8||a<=7.81&&z<=-8&&z>=-13||x<=-5.04&&x>=-21&&z<=-13&&z>=-22.727))return 0
  for(const [cx,cz,w,d] of solid)if(Math.abs(x-cx)<w&&Math.abs(z-cz)<d)return 0
  return 179
 }

 // Subtle falloff at the skirting boards, warm pools beneath the pendants.
 function tileFloor(l,r,b,a){
  const n=Math.ceil((r-l)/.83),m=Math.ceil((a-b)/.83)
  const pt=(i,j)=>{
   const x=l+i*(r-l)/n,z=b+j*(a-b)/m
   const edge=i===0||j===0||i===n||j===m
   let f=.90+.087*Math.cos(x*1.46)*Math.cos(z*1.64)
   if(edge)f*=.68
   if(Math.abs(x)<2&&z< -5.4&&z> -8||x< -10.9&&x> -15.1&&z< -16.4&&z> -19.4)f*=.62
   return [x,0,z,f]
  }
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)
   quad(pt(i,j+1),pt(i+1,j+1),pt(i+1,j),pt(i,j),0xc9beaa,.97+.04*Math.cos(i*51+j*43))
  box((l+r)/2,4,(a+b)/2,r-l,.063,a-b,0xfffbed)
 }
 tileFloor(-5.69,5.69,-8,0)
 tileFloor(-7.86,7.86,-13,-8)
 tileFloor(-21.08,-4.97,-22.8,-13)
 box(0,-.038,.589,2.07,.038,1.178,0x7b5838)
 for(let j=0;j<8;j++)box(0,.001,.09+j*.14,1.76,.005,.012,honey)
 function pendant(x,z){
  box(x,3.941,z,.492,.061,.492,0xffefcf)
  box(x,3.516,z,.025,.461,.025,0x896e43)
  const profile=[[3.257,.041,brass],[3.31,.161,white],[3.47,.197,white],[3.516,.166,brass],[3.539,.132,oak],[3.61,.012,brass]]
  const p=(j,k)=>[x+profile[k][1]*Math.cos(j*Math.PI/5),profile[k][0],z+profile[k][1]*Math.sin(j*Math.PI/5)]
  for(let k=1;k<profile.length;k++)for(let j=0;j<10;j++)quad(p(j,k-1),p(j,k),p(j+1,k),p(j+1,k-1),profile[k][2],k<3?2:.96)
 }
 for(const x of [-3.582,0,3.582])for(const z of [-3.264,-6.27,-10.43])pendant(x,z)
 for(const z of [-14.84,-20.992]){
  box(-13,3.81,z,14.836,.056,.056,ink)
  for(let k=0;k<9;k++){
   const x=-19.67+1.666*k
   box(x,3.654,z,.122,.171,.14,ink)
   box(x,3.641,z,.089,.015,.102,white)
  }
 }

 // Arched sidelights, cast-iron radiators and the dark reception counter
 // on the visitor's right when entering. Retain clear passage to both doors.
 const arc=(x,y,z,r,h,w,n,col)=>{
  function p(k,q){
   const t=Math.PI*k/n
   return [x+(r+q)*Math.cos(t),y+(h+q)*Math.sin(t),z]
  }
  for(let j=0;j<n;j++)quad(p(j,0),p(j+1,0),p(j+1,w),p(j,w),col)
 }
 for(const s of [-1,1]){
  const x=s*3.542
  box(x,1.202,-.47,2.678,1.194,.121,0xb1c1c5)
  for(let j=0;j<17;j++){
   const a=(j-8)*.156
   box(x+a,2.39,-.47,.156,.058+.953*Math.sqrt(1-(a/1.364)**2),.116,0xb1c1c5)
  }
  for(let j=-2;j<=2;j++)box(x+j*.647,1.205,-.38,j%2?.048:.083,1.20+Math.sqrt(1-(j*.474)**2),.099,walnut)
  for(const y of [1.242,1.841,2.433])box(x,y,-.353,2.764,.058,.119,walnut)
  arc(x,2.436,-.317,1.33,.932,-.088,16,walnut)
  box(x,1.125,-.446,2.95,.097,.345,oak)
  for(let j=-7;j<=7;j++)box(x+j*.109,.2,-.541,.088,.81,.192,0xe7dfce)
  for(const y of [.296,.891])box(x,y,-.534,1.787,.067,.101,0xa5a49a)
  block(x,-.528,2.889,.34)
 }
 box(-3.533,.431,-1.246,2.488,.082,.493,oak)
 for(const x of [-4.544,-2.511])box(x,0,-1.246,.15,.431,.401,walnut)
 block(-3.533,-1.246,2.5,.524)
 box(4.224,0,-1.527,2.05,.966,.712,walnut)
 box(4.224,.962,-1.527,2.156,.07,.781,oak)
 box(4.224,.183,-1.897,1.811,.606,.031,oak)
 block(4.224,-1.527,2.16,.796)
 for(const x of [1.86,2.265]){
  box(x,0,-7.273,.29,.053,.29,brass)
  box(x,.052,-7.273,.031,2.605,.031,brass)
  box(x+.094,1.04,-7.272,.163,1.519,.022,white)
  block(x,-7.273,.306,.32)
 }

 // Freestanding miniature of the old school at the centre of the entrance.
 function cabinet(x,z,w,d,h,top){
  block(x,z,w+.04,d+.04)
  box(x,0,z,w-.24,h-.07,d-.24,ink)
  box(x,.129,z,w-.19,h-.203,d-.19,oak)
  box(x,h-.081,z,w,.081,d,walnut)
  box(x,h,z,w-.084,.021,d-.084,0xd8c399)
  for(const s of [-1,1]){
   for(const t of [-1,1])box(x+s*(w/2-.027),h,z+t*(d/2-.027),.027,top,.027,brass)
   box(x,h+top,z+s*(d/2-.027),w,.019,.024,honey)
   box(x+s*(w/2-.027),h+top,z,.024,.019,d-.089,honey)
  }
  glass.push([x,z,w-.064,d-.064,h+.01,top-.019])
 }
 cabinet(0,-6.225,3.18,1.69,.751,.606)
 for(const s of [-1,1]){
  box(s*1.081,.769,-6.342,.285,.243,.818,0xe5c8a4)
  box(s*1.081,1.008,-6.342,.312,.079,.841,0x61706e)
  for(let k=-2;k<=2;k++)box(s*1.081+.048*k,.849,-5.926,.03,.092,.025,0x533526)
 }
 box(0,.77,-6.416,2.492,.249,.418,0xeddbc0)
 box(0,1.017,-6.416,2.52,.098,.453,0x576969)
 for(let k=0;k<23;k++){
  if(k>9&&k<13)continue
  for(const y of [.808,.916])box(.085*(k-11),y,-6.201,.039,.074,.018,0x775d49)
 }
 box(0,.792,-6.164,.395,.307,.091,0xd2b38e)
 box(0,.811,-6.104,.177,.142,.061,walnut)
 for(let k=0;k<4;k++)box(0,.773,-6.054+.027*k,.313,.041-.009*k,.028,0x958365)

 // A single shared atlas for the far-facing plaques and dated panels.
 function sign(x,z,y,w,h,k,side=0){
  const u=Math.sin(side),v=Math.cos(side)
  const at=(r,t,d)=>[x+r*v+d*u,y+t,z-r*u+d*v]
  const depth=Math.abs(v)>.5
  box(x,y-.076,z,depth?w+.14:.106,h+.152,depth?.106:w+.14,walnut)
  box(x-.115*u,y+.046,z-.115*v,depth?w-.057:.169,h-.092,depth?.169:w-.057,ink)
  for(const t of [-.04,h+.018])box(x,y+t,z,depth?w+.11:.135,.018,depth?.135:w+.11,brass)
  signs.push([k,at(-w/2,0,.056),at(w/2,0,.056),at(w/2,h,.056),at(-w/2,h,.056)])
 }
 sign(0,-7.78,1.44,4.02,1.86,0)
 sign(5.37,-4.181,1.44,5.69,1.936,1,-Math.PI/2)
 sign(-5.37,-4.181,1.44,5.69,1.936,2,Math.PI/2)
 sign(0,-8.249,1.139,3.825,1.862,3,Math.PI)
 // The arched white relief opposite the rear of the central partition is
 // represented in low relief. No identities are assigned to the figures.
 const stone=0xe7dcce
 for(let j=-13;j<=13;j++){
  const x=j*.236
  box(1+x,.22,-12.656,.236,1.823+1.324*Math.sqrt(1-(x/3.19)**2),.22,stone)
 }
 arc(1,2.018,-12.488,3.154,1.35,-.102,36,white)
 box(1,0,-12.36,6.58,.458,.882,0xbcb5ad)
 box(1,.459,-12.36,6.658,.117,.97,stone)
 // Convex sections with a folded tunic, neck and rounded head.
 function profile(x,y,z,rings,col,n=7){
  const pos=(j,k)=>{
   const [dy,w,bias=0]=rings[k],a=j*2*Math.PI/n
   return [x+w*Math.cos(a)+bias,y+dy,z+w*.748*Math.sin(a),.94+.24*Math.cos(a-1.155)]
  }
  for(let k=1;k<rings.length;k++)for(let j=0;j<n;j++)quad(pos(j,k-1),pos(j,k),pos(j+1,k),pos(j+1,k-1),col)
 }
 for(let j=-4;j<=4;j++){
  const x=1+j*.581,y=.578,z=-12.416+(j%2===0?.16:0),h=1.879-.089*Math.abs(j),s=j>0?1:-1
  profile(x,y,z,[[0,.231],[.52,.203,.046*s],[h-.58,.198],[h-.419,.284],[h-.373,.262],[h-.346,.077],[h-.298,.078],[h-.222,.128],[h-.117,.143,.022*s],[h-.039,.112,.022*s],[h,.001,.025*s]],0xf1ebe1)
 }
 for(let j=0;j<5;j++){
  const x=-2.351+j*1.675
  profile(x,0,-11.63,[[0,.155],[.05,.135],[.09,.018],[.89,.018],[.921,.056],[.962,.053],[.998,.004]],brass)
  if(j===4)break
  const pt=(k,r)=>[x+k*1.675/8,.91+r-.164*Math.sin(Math.PI*k/8),-11.626]
  for(let k=0;k<8;k++)quad(pt(k,0),pt(k+1,0),pt(k+1,.031),pt(k,.031),0xc22119)
 }
 block(1,-12.193,7.016,1.388)
 for(const x of [-3.196,5.266]){
  const z=-12.212
  profile(x,0,z,[[0,.154],[.418,.232],[.487,.252],[.53,.25],[.54,.01]],0x9e5840)
  for(let k=0;k<12;k++){
   const t=2.4*k,dx=Math.cos(t),dz=Math.sin(t)
   const p=(r,w,h)=>[x+dx*r-dz*w,h,z+dz*r+dx*w]
   quad(p(0,0,.516),p(.23,-.069,.916),p(.35,0,1.11+.269*Math.cos(k)),p(.23,.063,.94),k%2?0x5b7e43:0x355e37)
  }
  block(x,z,.713,.725)
 }

 sign(-6.4,-13.261,3.268,2.391,.361,4,Math.PI)
 sign(-6.4,-12.757,3.263,2.391,.361,4)
 for(let k=0;k<4;k++){
  const x=-7.387-3.751*k,z=-22.441
  sign(x,z,1.335,3.431,1.971,5+k)
  cabinet(x,-21.672,3.484,1.156,.769,.405)
  for(let j=0;j<4;j++){
   const p=x-1.23+j*.803
   const c=[0x573423,0x685333,0x344947,0x74433b][(k+j)%4]
   box(p,.798,-21.694,.531,.092,.729,c)
   box(p,.887,-21.694,.51,.013,.701,0xf2e0b8)
   box(p,.903,-21.694,.03,.011,.708,honey)
   for(let t=0;t<6;t++)box(p-.119,.904,-21.892+t*.069,.17,.004,.009,0xa99372)
   box(p+.132,.904,-21.783,.144,.004,.268,0xa99b7a)
  }
 }
 for(let k=0;k<3;k++)sign(-10.19-4.148*k,-13.269,1.331,3.736,1.951,9+k,Math.PI)
 // First-room cases contain, among other exhibits, early floor tiles and
 // door hardware. Keep an uninterrupted path on all four sides.
 cabinet(-13,-17.88,4.526,1.757,.846,.504)
 for(let j=0;j<4;j++)for(let k=0;k<3;k++){
  const x=-14.91+.431*j,z=-18.304+.436*k
  box(x,.879,z,.411,.061,.412,0x7d5d47)
  box(x,.94,z,.398,.012,.397,(j+k)%2?0xd8b883:0x617479)
  box(x,.955,z,.147,.005,.146,0xe3d0ac)
 }
 for(let j=0;j<2;j++){
  const x=-12.487+j*.87
  box(x,.889,-17.891,.412,.054,.896,ink)
  box(x,.943,-17.891,.137,.034,.715,honey)
  for(const z of [-18.089,-17.692])box(x,.978,z,.049,.115,.052,brass)
  box(x,1.093,-17.891,.075,.052,.47,brass)
 }
 box(-13,1.341,-17.882,4.44,1.702,.182,0xe1d1af)
 sign(-13,-17.718,1.511,4.219,1.364,8)
 sign(-13,-18.046,1.511,4.219,1.364,9,Math.PI)
 // Draped gallery windows and wall-facing reading lights.
 for(const x of [-20.711,-5.344]){
  const z=x<-10?-17.911:-18.644
  box(x,1.201,z,.136,1.99,3.45,0x9facab)
  for(const side of [-1,1])for(let k=0;k<6;k++){
   box(x,.126,z+side*(1.105+.145*k),.228+(k%2)*.115,3.152,.145,k%2?0x594331:0x785741)
  }
  box(x,3.265,z,.274,.289,4.125,walnut)
  block(x,z,.421,4.091)
 }
 for(const x of [-8.35,-13,-17.65])pendant(x,-17.832)
 finish('博物馆 · 木门斗、墙裙、老校舍模型与第一展厅',new T.MeshBasicMaterial({vertexColors:true}))
 for(const [x,z,w,d,y,h] of glass)box(x,y,z,w,h,d,0xdff6fa)
 finish('博物馆 · 玻璃罩',new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.128,depthWrite:false}))

 const canvas=document.createElement('canvas')
 canvas.width=1536;canvas.height=1024
 const ctx=canvas.getContext('2d')
 const text=(s,x,y,size,c='#532e20',family='serif')=>{
  ctx.fillStyle=c;ctx.font=size+'px CampusSong,CampusSans,"Songti SC", "Noto Serif CJK SC", '+family
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s,x,y,478)
 }
 const captions=[
 ['哈尔滨工业大学博物馆','HARBIN INSTITUTE OF TECHNOLOGY MUSEUM'],
 ['哈尔滨工业大学','规格严格，功夫到家'],
 ['一九二〇  ·  二〇二〇','哈尔滨工业大学建校一百周年'],
 ['序  厅','一条铁路与一所大学的诞生'],
 ['第一展厅    建校早期的办学历程    1920—1949'],
 ['1920','哈尔滨中俄工业学校','10 月 17 日开学','铁路建筑和电气机械工程两科'],
 ['1924','第一届毕业生','从入学到毕业，学制四年','建校初期采用俄语授课'],
 ['1931','研究生教育','学校开始招收研究生','首批中国籍研究生三人'],
 ['1906','建校校舍','早期门把手与地砖','新艺术运动风格的老校舍'],
 ['1920','校令簿','记录学校早期的管理制度','建校之初的档案'],
 ['二十世纪二三十年代','课堂与考试','成绩册、分数簿和考试科目表','学生的学习记录'],
 ['1920—1949','建校早期的办学历程','第一展厅','哈尔滨工业大学博物馆']
 ]
 captions.forEach(([a,b,c,d],k)=>{
  ctx.save();ctx.translate(k%3*512,Math.floor(k/3)*256)
  ctx.fillStyle=k===4?'#4a3024':k===2?'#95251c':'#f3e3bf';ctx.fillRect(0,0,512,256)
  ctx.strokeStyle=k===2?'#ffd39a':'#b1884b';ctx.lineWidth=2
  ctx.strokeRect(10,10,492,236)
  if(k===4)text(a,256,128,66,'#ffe0a7')
  else if(k<4){
   const col=k===2?'#ffdb97':'#674322'
   if(k===0){
    ctx.strokeStyle=col;ctx.lineWidth=4
    for(const r of [35,44]){ctx.beginPath();ctx.arc(256,73,r,0,Math.PI*2);ctx.stroke()}
    for(let i=-3;i<=3;i++)ctx.strokeRect(253+i*7,63+(i?7:0),6,22-(i?7:0))
    text('1920',256,97,12,col)
   }
   text(a,256,k===0?162:101,k===0?39:47,col)
   text(b,256,k===0?213:176,k===0?16:32,col)
  }else{
   text(a,256,49,36,'#a16b39')
   text(b,256,108,38)
   ctx.fillStyle='#c5a572';ctx.fillRect(62,143,388,2)
   text(c,256,174,22);text(d,256,212,22)
  }
  ctx.restore()
 })
 for(const [k,a,b,c,d] of signs){
  const l=(512*(k%3)+2)/1536,r=l+508/1536,t=1-(Math.floor(k/3)*256+2)/1024,h=t-252/1024
  quad(a,b,c,d,0xffffff);uv.push(l,h,r,h,r,t,l,t)
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 finish('博物馆 · 校史展板',new T.MeshBasicMaterial({map,vertexColors:true}))
}
