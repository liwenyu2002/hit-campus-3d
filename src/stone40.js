// Red inscription traced from HIT's campus guide, 2024-01-03.
// https://finance.sina.com.cn/wm/2024-01-03/doc-inaafpka4486554.shtml
// Relief and bedding follow the visible face. The rear is an approximation.
export function stone40(T,root){
 if(root.getObjectByName('卧震苍穹 · 题石'))return
 const q=root.children.find(o=>o.userData?.label==='卧震苍穹广场'||o.name==='卧震苍穹广场')
 if(!q)return
 const c=Math.cos(.94),s=Math.sin(.94)
 let removed=0
 q.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh)return
  const g=o.geometry,p=g.attributes.position,idx=g.index?.array||Uint32Array.from({length:p.count},(_,j)=>j)
  const hit=new Uint8Array(p.count)
  for(let j=0;j<p.count;j++){
   const X=p.getX(j)-328,Z=p.getZ(j)+221,x=X*c-Z*s,z=X*s+Z*c
   if(x>.85&&x<9.16&&z>6.63&&z<8.64&&p.getY(j)<2.62)hit[j]=1
  }
  let n=0
  for(let j=0;j<idx.length;j+=3){
   if(hit[idx[j]]&&hit[idx[j+1]]&&hit[idx[j+2]])continue
   idx[n++]=idx[j];idx[n++]=idx[j+1];idx[n++]=idx[j+2]
  }
  if(n===idx.length)return
  removed+=(idx.length-n)/3
  g.setIndex(new T.BufferAttribute(idx.slice(0,n),1))
  if(n===0)o.visible=false
 })
 if(!removed)return
 const group=new T.Group()
 group.name='卧震苍穹 · 题石';group.userData.removed40=removed
 group.position.set(328+5*c+7.59*s,0,-221-5*s+7.59*c);group.rotation.y=.94;root.add(group)
 const add=(g,m,x=0,y=0,z=0)=>{
  const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;group.add(o);return o
 }
 const slab=(x,y,z,w,h,d,color)=>add(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:.46}),x,y,z)
 slab(0,.116,0,8.12,.223,1.83,0x242729)
 slab(0,.243,0,8.15,.033,1.86,0x4c4d4c)
 const ps=[],uv=[],tri=[],colors=[]
 let seed=19200607
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const W=1536,H=512,canvas=document.createElement('canvas')
 canvas.width=W;canvas.height=H
 const ctx=canvas.getContext('2d',{willReadFrequently:true}),img=ctx.createImageData(W,H)
 const mask=document.createElement('canvas')
 mask.width=W;mask.height=H
 const brush=mask.getContext('2d',{willReadFrequently:true})
 brush.translate(238,126);brush.scale(1.059,1.22)
 for(const contour of [[[[345,137],[340,136],[338,138],[339,148],[337,150],[326,153],[317,152],[313,156],[313,168],[309,172],[300,176],[295,173],[295,166],[299,153],[295,152],[290,155],[289,161],[287,163],[288,164],[286,166],[286,174],[288,176],[287,179],[292,186],[293,194],[298,197],[303,196],[307,187],[314,183],[322,171],[327,167],[334,168],[362,184],[366,182],[366,175],[361,167],[343,162],[338,158],[338,154],[340,152],[347,153],[350,150],[348,141]]],[[[529,130],[526,134],[526,140],[529,148],[526,153],[526,159],[520,168],[523,175],[523,191],[530,199],[531,198],[536,202],[547,204],[581,200],[585,196],[585,192],[578,186],[552,185],[550,187],[539,187],[528,179],[529,171],[536,165],[549,171],[552,171],[561,165],[574,140],[574,134],[572,131],[557,120],[545,121],[541,125]],[[560,134],[563,140],[548,157],[541,159],[538,156],[540,148],[554,134]]],[[[832,86],[825,93],[806,99],[800,99],[799,104],[804,108],[811,109],[827,100],[839,99],[841,101],[841,105],[834,112],[818,118],[810,118],[795,125],[790,121],[786,121],[785,124],[791,132],[788,138],[778,148],[776,155],[776,160],[784,165],[788,162],[795,162],[799,156],[805,154],[820,153],[834,149],[848,149],[850,151],[847,165],[849,178],[842,185],[821,186],[813,180],[809,181],[808,183],[810,187],[830,204],[840,200],[850,191],[866,166],[868,158],[868,152],[859,143],[848,140],[832,140],[805,148],[798,148],[795,145],[796,138],[801,134],[818,128],[847,125],[850,120],[848,115],[857,102],[858,97],[845,88],[835,88]]],[[[79,44],[70,44],[58,52],[56,55],[57,57],[62,59],[66,64],[63,70],[55,77],[51,75],[50,61],[48,57],[45,56],[45,61],[41,70],[42,75],[40,77],[39,93],[37,97],[39,107],[37,123],[38,129],[43,135],[40,143],[49,147],[53,140],[80,137],[87,133],[86,129],[79,124],[79,121],[85,114],[87,107],[80,96],[80,92],[86,83],[78,73],[78,69],[87,59],[88,55],[86,50]],[[70,111],[70,114],[62,122],[52,125],[48,123],[51,118],[68,109]],[[67,89],[67,91],[57,102],[52,105],[48,105],[46,103],[46,98],[50,94],[64,87]]],[[[758,101],[760,102],[762,100],[768,86],[776,76],[778,68],[784,64],[795,67],[805,66],[807,68],[799,82],[783,93],[783,97],[788,99],[794,96],[796,97],[807,90],[815,82],[817,77],[816,74],[809,66],[814,61],[818,60],[834,66],[845,84],[865,79],[865,74],[858,70],[851,71],[842,59],[844,55],[854,56],[858,54],[873,53],[884,54],[888,59],[871,71],[870,73],[872,74],[894,74],[900,71],[903,72],[908,67],[908,63],[893,48],[884,46],[845,46],[837,37],[829,34],[826,31],[821,29],[813,29],[809,33],[819,44],[821,49],[817,53],[791,54],[779,57],[772,56],[770,58],[772,62],[771,65],[759,76],[759,83],[757,87],[759,93]]],[[[339,28],[331,28],[304,35],[302,37],[302,41],[307,46],[304,49],[289,56],[299,57],[311,55],[313,57],[311,61],[290,66],[280,71],[275,71],[272,68],[270,63],[271,59],[266,58],[260,64],[261,80],[257,83],[249,96],[251,105],[256,108],[258,107],[263,99],[262,94],[265,91],[285,81],[289,81],[291,83],[291,86],[288,90],[289,95],[283,104],[275,107],[273,115],[278,123],[280,123],[287,115],[291,113],[294,113],[298,119],[279,141],[269,145],[266,150],[256,158],[254,164],[244,176],[244,180],[246,182],[251,183],[262,173],[271,160],[281,150],[282,144],[285,140],[288,139],[295,143],[301,142],[309,146],[313,146],[319,142],[328,142],[334,136],[337,129],[341,125],[341,117],[331,110],[320,118],[315,116],[318,110],[325,105],[328,100],[327,99],[334,91],[350,82],[358,82],[381,88],[385,85],[385,76],[383,72],[370,61],[365,59],[347,58],[339,55],[326,58],[322,54],[325,49],[336,47],[343,42],[343,34]],[[320,128],[322,130],[321,134],[314,142],[311,143],[305,138],[304,133],[307,130],[313,131]],[[295,101],[295,97],[299,94],[302,94],[305,97],[302,102],[297,103]],[[314,80],[317,83],[315,94],[311,97],[305,95],[301,89],[310,81]],[[304,72],[307,77],[304,80],[299,80],[297,77]],[[333,68],[335,70],[334,80],[329,85],[324,87],[322,85],[324,77],[327,72]],[[342,74],[342,71],[349,65],[358,65],[363,69],[356,75],[345,77]]],[[[114,28],[110,28],[108,30],[108,33],[113,40],[111,47],[112,58],[109,63],[109,73],[112,78],[112,84],[106,93],[106,97],[110,103],[109,115],[111,117],[107,145],[105,148],[106,163],[104,166],[108,182],[113,181],[118,166],[117,151],[118,140],[120,137],[121,112],[125,108],[130,107],[137,109],[142,113],[150,114],[155,109],[155,102],[150,95],[123,93],[120,90],[120,63],[127,39],[121,32]]],[[[586,33],[575,26],[568,27],[567,31],[572,39],[569,57],[566,60],[547,68],[542,68],[540,66],[542,57],[536,49],[522,41],[515,43],[514,49],[516,55],[524,63],[529,62],[531,64],[531,70],[529,72],[514,76],[503,76],[501,82],[503,88],[503,97],[507,98],[519,91],[522,92],[528,99],[516,117],[506,128],[501,141],[492,150],[489,158],[484,163],[473,166],[474,169],[489,168],[504,157],[520,134],[531,114],[544,108],[558,108],[562,110],[573,122],[579,126],[584,133],[588,135],[597,148],[604,152],[621,158],[645,158],[644,153],[637,146],[606,133],[560,99],[560,96],[574,80],[580,75],[597,67],[597,61],[593,59],[586,59],[581,52],[581,50],[588,46],[590,42]],[[547,72],[553,74],[556,77],[562,77],[564,79],[551,93],[547,93],[539,86],[540,78]]]]){
  brush.beginPath()
  for(const ring of contour){
   brush.moveTo(...ring[0])
   for(const pt of ring)brush.lineTo(...pt)
   brush.closePath()
  }
  brush.fill('evenodd')
 }
 const A=mask.getContext('2d').getImageData(0,0,W,H).data
 const ridge=(x,y)=>y+.088*Math.sin(3.89*x+1.54*y)+.056*Math.sin(6.52*x-.91*y)+.031*Math.sin(11.18*x+.6*y)+.048*Math.cos(3.46*y+2.33*x)
 const grain=Array.from({length:4096},()=>rnd()-.5)
 function noise(x,y){
  const i=Math.floor(x),j=Math.floor(y)
  x-=i;y-=j
  const a=i+j*97
  return (1-y)*((1-x)*grain[a&4095]+x*grain[(a+1)&4095])+y*((1-x)*grain[(a+97)&4095]+x*grain[(a+98)&4095])
 }
 const track=new Float32Array(H)
 for(let h=0;h<H;h++)track[h]=noise(h*.073,12)*12+noise(h*.48,90)*7
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const k=4*(j*W+i),x=(i/W-.5)*7.59,y=2.65-j/H*2.42
  const r=ridge(x,y),t=2.5*noise(i*.019,j*.024)+noise(i*.066,j*.082)
  const striation=track[(Math.floor(r*213+t*2)+1024)%H]
  const l=188+striation+noise(i*.012,j*.028)*18+noise(i*.002,j*.009)*31+noise(i*.123,j*.085)*15+(rnd()-.5)*23+Math.sin(r*19.1+t*.51)*9+Math.sin(49*r+.41*t)*4
  const ink=A[k+3]/255,bevel=(A[k+7]-A[k-1]+A[k+4*W+3]-A[k-4*W+3]||0)/255
  img.data[k]=(l+12)*(1-ink)+(190+8*t)*ink+bevel*23
  img.data[k+1]=(l+7)*(1-ink)+(16+4*t)*ink+bevel*24
  img.data[k+2]=(l-5)*(1-ink)+(29+3*t)*ink+bevel*25
  img.data[k+3]=255
 }
 ctx.putImageData(img,0,0)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const peaks=[.55,1.23,1.89,2.12,2.14,2.12,2.28,2.42,2.32,2.27,2.33,2.43,2.37,2.48,2.41,2.32,2.23,2.26,2.33,2.2,2.12,2.15,2.12,2.03,1.98,2.05,2.02,1.81,1.56,.89,.48]
 const N=168,M=54,row=N+1,side=row*(M+1)
 for(let f=0;f<2;f++)for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
  const u=i/N,v=j/M,h=u*(peaks.length-1),id=Math.min(peaks.length-2,Math.floor(h)),a=h-id
  const x=(u-.5)*7.58,y=.251+(peaks[id]*(1-a)+peaks[id+1]*a-.251)*v+.04*Math.sin(Math.PI*v)*Math.sin(x*6.53)
  const r=ridge(x,y)+.17*noise(x*1.55,y*1.09)
  const fold=(.039*Math.sin(r*15.77+.57*Math.cos(5.6*x))+.018*Math.cos(r*28-.8*x)+.023*noise(x*6,y*8))*(.68+.47*Math.sin(x*1.413+3.74*y))+.073*noise(x*1.75,y*2.74)+.015*noise(x*17,y*10)
  const lip=.327*Math.pow(v,9)+.192*Math.pow(1-v,9)+.22*Math.pow(Math.abs(u-.5)*2,8)
  const z=f?-.646+lip*.87+.069*Math.sin(x*3.21+y*4.2):.751+fold-lip+.043*Math.sin(x*4.2+.44*y)
  ps.push(x,y,z)
  uv.push(u,f?.075:(y-.23)/2.42)
  const o=1-.35*Math.pow(1-v,8)+fold*.47-(f?.13:0)
  colors.push(o,o,o)
  const b=ps.length/3-1
  if(i&&j){
   const l=b-row-1
   if(!f)tri.push(l,l+1,b,l,b,b-1)
   else tri.push(l,b,l+1,l,b-1,b)
  }
 }
 function join(a,b){tri.push(a,b,a+side,b,b+side,a+side)}
 for(let i=0;i<N;i++){join(i+1,i);join(M*row+i,M*row+i+1)}
 for(let j=0;j<M;j++){join(j*row,(j+1)*row);join((j+1)*row+N,j*row+N)}
 const geo=new T.BufferGeometry()
 for(const [name,arr,n] of [['position',ps,3],['color',colors,3],['uv',uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,n))
 geo.setIndex(tri);geo.computeVertexNormals()
 add(geo,new T.MeshStandardMaterial({map,vertexColors:true,bumpMap:map,bumpScale:.013,roughness:.81,emissive:0x7d6450,emissiveIntensity:.24,emissiveMap:map,side:T.DoubleSide}))
 // Perforated concrete grid on the planted apron immediately behind the stone.
 const bed=document.createElement('canvas');bed.width=512;bed.height=512
 const a=bed.getContext('2d')
 a.fillStyle='#989179';a.fillRect(0,0,512,512)
 for(let r=0;r<4;r++)for(let i=-1;i<5;i++){
  const mx=(i+.5*(r%2))*128,my=r*128+64
  a.fillStyle='#514d3e';a.beginPath();a.ellipse(mx,my,54,53,0,0,7);a.fill()
  a.fillStyle='#535932';a.beginPath();a.ellipse(mx,my+4,50,47,0,0,7);a.fill()
  for(let k=0;k<440;k++){
   let theta=rnd()*Math.PI*2,rad=Math.sqrt(rnd())*47
   a.fillStyle=['#7c903c','#9da957','#c6bc70','#5a782e','#5c6e24'][Math.floor(rnd()*5)]
   a.fillRect(mx+rad*Math.sin(theta),my+rad*Math.cos(theta),1+rnd()*2,2+rnd()*6)
  }
 }
 const turf=new T.CanvasTexture(bed)
 turf.colorSpace=T.SRGBColorSpace;turf.anisotropy=8;turf.wrapS=turf.wrapT=T.RepeatWrapping;turf.repeat.set(10,2.5)
 const strip=new T.PlaneGeometry(21.37,5.27).rotateX(-Math.atan2(4.838,2.088))
 const plant=add(strip,new T.MeshStandardMaterial({map:turf,roughness:1,side:T.DoubleSide}),2.71,1.19,-2.54)
 plant.castShadow=false
 const shade=new T.MeshBasicMaterial({color:0x261d11,transparent:true,opacity:.27,depthWrite:false})
 const base=add(new T.PlaneGeometry(8.34,2.09).rotateX(-Math.PI/2),shade,.02,.025,.028)
 base.castShadow=false
}
