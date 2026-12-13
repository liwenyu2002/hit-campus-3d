// 2A, science park. East elevation: https://map.hit.edu.cn/photos/large/20240701173215.jpg
// Ground plan: https://hqjt.hit.edu.cn/_t785/2025/0715/c7764a373568/pagem.htm
// The west elevation, terrace equipment, finishes and individual room details are inferred.
export function twoa41(T,root,i){
 if(i!==2||root.userData.twoa41)return
 const old=root.children.find(g=>g.userData.label==='2A 栋'||g.name==='2A_栋')
 if(!old)return
 const trim=old.children.find(o=>o.material?.name==='建筑与景观')
 if(!trim)return
 const mat=trim.material
 // The original bus stop signs share this group. Keep their shaft, panels and text.
 const src=trim.geometry,idx=src.index?.array,po=src.attributes.position,sign=[]
 for(let j=0;j<(idx?.length||po.count);j+=3){
  const a=idx?idx[j]:j
  if(po.getZ(a)<132&&po.getX(a)<-46)sign.push(a,idx?idx[j+1]:j+1,idx?idx[j+2]:j+2)
 }
 if(sign.length)src.setIndex(sign)
 else old.remove(trim)
 for(const o of [...old.children])if(/^(flatccd0d2|tallbbbfc1)$/.test(o.material?.name))old.remove(o)
 const rad=34*Math.PI/180,C=Math.cos(rad),S=Math.sin(rad)
 // Remove only the old 2A bays, including the two bins split by the x=0 boundary.
 for(const o of [...root.children]){
  if(!o.isInstancedMesh||!/^窗框·(flat·12|tall·3)$/.test(o.name))continue
  const m=o.instanceMatrix.array;let n=0
  for(let j=0;j<o.count;j++){
   const x=m[16*j+12]+4,y=m[16*j+13],z=m[16*j+14]-208,u=x*C-z*S,v=x*S+z*C
   if(u<38&&u> -38&&v> -84&&v<1&&((o.name.includes('flat')&&Math.abs(y-13.18)<.05)||o.name.includes('tall')))continue
   if(j!==n)m.copyWithin(16*n,16*j,16*j+16)
   n++
  }
  if(n===o.count)continue
  o.count=n;o.instanceMatrix.needsUpdate=true
  if(n)o.computeBoundingSphere()
  else root.remove(o)
 }
 const bulk=[],details=[],color=new T.Color(),matrix=new T.Matrix4()
 // Each façade is drawn in tangent coordinates. Depth is measured outwards.
 function face(u,v,U,V){
  const dx=U-u,dz=V-v,len=Math.hypot(dx,dz),c=dx/len,s=dz/len
  const x=C*c+S*s,z=C*s-S*c
  const b=(h,y,q,w,H,d,tone,f=1,cast=false)=>{
   const X=u+h*c-q*s,Z=v+h*s+q*c
   matrix.set(w*x,0,-d*z,C*X+S*Z-4,0,H,0,y,w*z,0,d*x,C*Z-S*X+208,0,0,0,1)
   color.setHex(tone).multiplyScalar(f)
   const a=cast?bulk:details
   a.push(...matrix.elements,color.r,color.g,color.b)
  }
  b.w=len
  return b
 }
 const B=face(0,0,1,0),gray=0xbebfc0,silver=0xd9dad9,bright=0xe6e5e2,edge=0xa7a9ab,
 joint=0x66696e,black=0x363a40,glaze=0x577286,sash=0x9ba2a6,slate=0x3c5364
 let seed=71002
 const dice=()=>((seed=1664525*seed+1013904223>>>0)/4294967296)
 const h=3.79,top=14*h,cap=top+1.87
 // Recessed window reveals. Cornices and air-conditioner brackets are actual geometry.
 function ac(b,u,y,d){
  b(u,y,d+.19,.92,.615,.41,0x95999c)
  b(u,y,d+.408,.866,.541,.038,0xc2c2bc)
  b(u-.122,y,d+.434,.402,.402,.03,0x454849)
  for(let j=-1;j<=1;j++)b(u-.122,y+j*.112,d+.458,.433,.029,.023,0xa5a5a1)
  b(u,y-.35,d+.24,1.04,.074,.596,joint)
 }
 function pane(b,u,y,w,d,k,tall=false){
  const Y=y+(tall?1.94:1.955),H=tall?3.09:2.16
  b(u,Y,d+.034,w+.21,H+.18,.114,joint)
  b(u,Y,d+.1,w,H,.051,dice()<.29?0x455a6b:glaze,.71+.43*dice())
  b(u,Y+.55,d+.15,w+.071,.084,.089,bright)
  b(u,Y-.29,d+.163,.064,H-.56,.093,silver)
  b(u,Y-H*.5-.048,d+.126,w+.29,.088,.292,edge)
  if(k%5===1)b(u+.21*w,Y+.86,d+.176,.44*w,.405,.079,slate)
 }
 function strip(b,L,R,y,d){
  const n=Math.max(2,Math.round((R-L)/1.41)),w=(R-L)/n
  b((R+L)/2,y+h*.52,d+.07,R-L,h*.87,.167,0x627f94)
  for(let k=0;k<n;k++){
   const x=L+(k+.5)*w
   b(x,y+h*.58,d+.159,w-.038,h*.712,.033,dice()<.21?0x778fa2:glaze,.85+dice()*.32)
   b(x-w*.5,y+h*.535,d+.193,.058,h*.84,.081,sash)
  }
  b((L+R)/2,y+.598,d+.173,R-L,.58,.084,edge)
  b((L+R)/2,y+3.59,d+.216,R-L,.35,.313,0xc0c2c2)
  b((L+R)/2,y+3.397,d+.197,R-L,.077,.201,joint)
 }
 // Continuous research slab. The east staircase formerly stood six metres clear of it.
 B(.035,cap*.5,-13.21,74.1,cap,26.72,gray,1,true)
 const E=face(37.085,.15,37.085,-26.57),W=face(-37.015,-26.57,-37.015,.15)
 const south=face(-37.015,.15,37.085,.15),north=face(37.085,-26.57,-37.015,-26.57)
 for(const [b,east] of [[E,true],[W,false]]){
  const mid=east?12.87:13.45,w=east?8.37:7.72,l=mid-.5*w,r=mid+.5*w
  for(let j=0;j<14;j++){
   const y=j*h
   if(j>=10){
    strip(b,.02,l-.82,y,.035,j);strip(b,r+.82,b.w-.02,y,.035,j)
   }else{
    b(b.w/2,y+.07,.039,b.w,.125,.076,silver)
    pane(b,r+2.43,y,1.52,.015,j)
    if(j>1&&j%4!==0)ac(b,r+2.47,y+.479,.046)
    if(!east)pane(b,l-2.49,y,1.69,.009,j)
   }
  }
  // Twin silver fins enclose the dark stair glazing and its projecting vent lights.
  const q=east?4.06:2.52,peak=east?61.6:58.5
  b(mid,(peak-2.08)/2,q*.43,w+.276,peak-2.08,q*.98,black,1,true)
  for(const t of [l-.445,r+.445]){
   b(t,peak/2,q*.5,1.01,peak,q+.13,silver,1,true)
   for(let y=1.34;y<peak-.08;y+=1.34)b(t,y,q+.076,1.011,.046,.043,0x8a8c8f)
   b(t,peak+.041,q/2,1.074,.1,q+.23,bright)
  }
  for(let j=0;j<14;j++){
   const y=h*j
   b(mid,y+h/2,q-.198,w-.08,h-.19,.245,0x6f94a9,.86+.14*dice())
   for(let s=1;s<7;s++)b(l+w*s/7,y+h/2,q-.056,.045,h-.15,.048,sash)
   b(mid,y+1.27,q-.056,w-.1,.049,.062,sash)
   b(mid,y+.086,q+.019,w+.179,.33,.587,0x8c9196)
   b(mid,y-.105,q-.035,w-.031,.081,.265,black)
   for(let s of [-1,1]){
    const x=mid+s*w*2.5/7
    if(j>0&&dice()>.22){
     b(x,y+1.68,q-.005,w/7-.068,.78,.064,0x283745)
     b(x,y+2.105,q+.178,w/7,.095,.489,0xabb1b4)
    }
   }
  }
  b(mid,top+2.95,q*.81,w,6.09,q*.279,black)
  for(let j=0;j<6;j++)b(mid,top+.413+j*1.085,q+.006,w+.062,.434,.565,0xc1c4c6)
  for(const [a,z] of [[.023,l-.9],[r+.9,b.w-.023]]){
   b((a+z)/2,top+.925,.178,z-a,1.856,.365,silver)
   for(let t=a+1.33;t<z;t+=1.33)b(t,top+.92,.367,.038,1.79,.046,edge)
  }
 }
 // Narrow mullions and projecting silver piers break the two long façades into paired bays.
 for(const b of [south,north]){
  const w=b.w/18
  for(let j=0;j<14;j++){
   const y=j*h
   if(j>=10)strip(b,.015,b.w-.015,y,.031,j)
   else b(b.w/2,y+.03,.033,b.w,.138,.108,silver)
   for(let k=0;k<18;k++){
    const u=(k+.5)*w,back=b===north
    if(back&&((k>3&&k<15&&j<4)||(k>=11&&k<=16)))continue
    if(j<10)pane(b,u,y,2.135,.025,j+k)
    if(j>0&&j<13&&dice()<.46)ac(b,u-.525,y+.442,j<10?.06:.229)
    if(j>0&&k%2){
     b(u-w/2,y+.692,.441,.764,.109,.989,0x91969c)
     b(u-w/2,y+1.064,.441,.764,.086,.989,0x91969c)
    }
   }
  }
  for(let k=1;k<18;k+=2){
   const u=k*w
   if(b===north&&k>=11&&k<=16)continue
   b(u,cap/2,.281,.757,cap,.679,edge,1,true)
   b(u,cap/2,.646,.536,cap+.043,.088,silver)
   b(u+.241,cap/2,.733,.091,cap+.14,.217,bright)
   b(u-.241,cap/2,.733,.091,cap+.14,.217,bright)
  }
  b(b.w/2,top+.875,.186,b.w,1.829,.452,silver)
  for(let j=0;j<54;j++)b((j+.5)*b.w/54,top+.883,.421,.047,1.805,.039,edge)
  b(b.w/2,.302,.063,b.w,.555,.116,0x939595)
 }
 // Stair return at the west end, behind the entrance court.
 B(-23.1,cap*.5,-31.496,27.76,cap,10.029,gray,.94,true)
 for(const b of [face(-9.22,-26.56,-9.22,-36.52),face(-9.22,-36.52,-37,-36.52)]){
  for(let j=0;j<14;j++){
   if(j>=10)strip(b,0,b.w,j*h,.072,j)
   else if(j>2)for(let k=2.43;k<b.w;k+=4.46)pane(b,k,j*h,1.976,.065,j)
  }
  b(b.w/2,top+.943,.164,b.w,1.834,.35,silver)
 }
 // Set-back parapet, raised firewalls, lift headhouses and screened roof exhausts.
 B(.03,cap+.024,-13.21,73.84,.105,26.271,0x898e91)
 for(const b of [south,north,E,W]){
  b(b.w/2,cap+.273,-.059,b.w+.025,.56,.44,edge,1,true)
  b(b.w/2,cap+.602,-.037,b.w+.128,.107,.591,bright)
 }
 for(const x of [-25,-11,3,16,29])B(x,cap+.096,-13.3,.125,.064,25.48,0xb9bbba)
 for(const x of [-18.1,11.3]){
  B(x,cap+1.543,-13.84,9.43,2.97,5.38,0xa3a6a9,1,true)
  B(x,cap+3.083,-13.84,9.83,.278,5.86,silver)
  for(let j=-1;j<=1;j++){
   B(x+2.53*j,cap+1.52,-11.109,2.13,1.42,.115,joint)
   for(let k=0;k<5;k++)B(x+2.53*j,cap+1.031+.236*k,-11.013,2.184,.086,.168,edge)
  }
  for(let k=-1;k<=1;k++){
   B(x+2.44*k,cap+.614,-6.56,1.97,1.039,1.38,0xb3b5b6,1,true)
   B(x+2.44*k,cap+1.153,-6.56,1.172,.077,.943,joint)
  }
 }
 // Curved lobby on the river approach. The straight rear follows the existing survey.
 const pl=12.81,roof=new T.Shape(rim.map(([u,v])=>new T.Vector2(u,-v)))
 const roofMesh=new T.Mesh(new T.ShapeGeometry(roof),new T.MeshStandardMaterial({roughness:.919,color:0xa4a6a7}))
 roofMesh.rotation.order='YXZ';roofMesh.rotation.set(-Math.PI/2,rad,0)
 roofMesh.position.set(-4,pl-.039,208);roofMesh.receiveShadow=roofMesh.castShadow=true
 roofMesh.name='2A · 低翼屋面';old.add(roofMesh)
 for(let j=0;j<rim.length-1;j++){
  const b=face(...rim[j],...rim[j+1]),w=b.w,x=w/2,door=j>=2&&j<=10
  b(x,pl*.5,-.373,w+.039,pl,.715,0xb2b3b1,1,true)
  b(x,pl+.164,-.128,w+.087,.64,.654,joint)
  b(x,pl+.522,-.122,w+.114,.133,.852,silver)
  b(x,pl-.815,.062,w,1.185,.351,0x858a8d)
  if(j<14){
   b(x,10.66,.087,w,2.15,.284,0x526b77)
   b(0,6.44,.302,.256,12.53,.464,silver)
   b(x,9.415,.237,w,.314,.394,edge)
   b(x,11.656,.231,w,.109,.388,silver)
   b(x,10.66,.249,.065,2.21,.082,0xb4bbc0)
  }
  if(door){
   b(x,4.069,.18,w+.069,8.074,.414,0x324e53)
   b(x,4.052,.419,.115,8.1,.219,0x919999)
   for(const y of [2.42,4.75,7.186])b(x,y,.389,w,.107,.149,joint)
   b(x,7.848,2.157,w+.18,.154,3.61,0x80999c)
   b(x,7.739,3.911,w+.15,.333,.241,0xc7cfca)
   for(const k of [0,x])b(k,7.958,2.168,.103,.232,3.668,silver)
   if(j>=5&&j<=7){
    b(x,1.346,.548,w-.039,2.608,.197,slate)
    for(const k of [.108,x,w-.108])b(k,1.28,.684,.105,2.585,.178,silver)
    b(x,2.564,.685,w,.163,.194,silver)
    b(x,.101,1.526,w+.091,.202,2.068,0xa3a6a5)
   }
  }else{
   for(let k=0;k<(j<14?2:3);k++)for(let u=1.772;u<w-.51;u+=3.63)pane(b,u,.28+k*4.009,1.991,.027,k,true)
  }
 }
 // A narrow paved apron joins the curved entrance to the existing walk.
 // Step the edge back as the lobby narrows. Preserve the existing spruce.
 const tiles=(u0,u1,v0,v1)=>{
  const n=Math.ceil((u1-u0)/2.7),m=Math.ceil((v1-v0)/2.31),w=(u1-u0)/n,d=(v1-v0)/m
  B((u0+u1)/2,.068,(v0+v1)/2,u1-u0,.135,v1-v0,0x777673)
  for(let j=0;j<n;j++)for(let k=0;k<m;k++)
   B(u0+(j+.5)*w,.138,v0+(k+.5)*d,w-.018,.038,d-.018,0xaaa8a1,.917+dice()*.087)
 }
 tiles(34.03,54,-36.7,-26.22)
 tiles(29.1,54,-47.57,-36.7)
 tiles(26.4,38.14,-53.72,-47.57)
 tiles(40.71,54,-53.72,-47.57)
 tiles(38.14,40.71,-53.72,-50.15)
 for(const s of [-1,1]){
  B(39.425+s*1.24,.151,-48.86,.17,.213,2.6,0xb2b0a6)
  B(39.425,.151,-48.86+s*1.235,2.32,.213,.167,0xb2b0a6)
 }
 for(let j=0;j<6;j++)B(53.802,.162,-27.98-j*4.6,.34,.083,4.53,0xb6b4ae)
 for(const x of [45.27,47.95,50.62,53.22])B(x,.169,-50.86,.078,.017,5.12,0xd7d7c6)
 // A shared material gives the new glazing the same moving sky, weather and night light.
 function finish(rows,cast,name){
  const box=new T.BoxGeometry(),o=new T.InstancedMesh(box,mat,rows.length/19)
  box.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(box.attributes.position.count*3).fill(1),3))
  box.setAttribute('paneClass27',new T.InstancedBufferAttribute(new Uint8Array([0]),1,false,1048576))
  for(let j=0;j<o.count;j++){
   o.setMatrixAt(j,matrix.fromArray(rows,j*19))
   o.setColorAt(j,color.fromArray(rows,j*19+16))
  }
  o.computeBoundingSphere();o.castShadow=cast;o.receiveShadow=true
  o.name='2A · '+name;old.add(o)
 }
 finish(bulk,true,'高翼与裙房')
 finish(details,false,'玻璃、竖翼与百叶')
 root.userData.twoa41={elements:(bulk.length+details.length)/19}
}

const arc=t=>[37.048-19.15*t*t-1.103*Math.sin(t*Math.PI),-26.617-45.566*t]
const rim=Array.from({length:15},(_,j)=>arc(j/14))
rim.push([3.82,-82.61],[-20.69,-82.71],[-20.87,-36.13],[-9.24,-36.13],[-9.24,-26.545])

// Return a height only inside the revised footprint, keeping the old raster for adjacent streets.
export function twoaHeight41(x,z){
 if(x< -73||x>39||z<114||z>231)return 0
 const angle=34*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle)
 const u=(x+4)*c-(z-208)*s,v=(x+4)*s+(z-208)*c
 if(u> -40.1&&u<41.9&&v> -18.7&&v< -7.2)return 61.6
 if(u> -37.4&&u<37.5&&v> -26.9&&v<.56)return 58.1
 if(u> -37.3&&u< -9&&v> -36.7&&v< -26.4)return 55.3
 let inside=false
 for(let i=0,j=rim.length-1;i<rim.length;j=i++){
  const [a,b]=rim[i],[d,e]=rim[j]
  if((b>v)!==(e>v)&&u<(d-a)*(v-b)/(e-b)+a)inside=!inside
 }
 return inside?13.46:0
}
