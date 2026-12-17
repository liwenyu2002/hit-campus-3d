import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const {PI,cos,sin}=Math, V=(...p)=>new T.Vector3(...p)
const rgb=(c)=>new T.Color(c)
const Q=(r)=>r?.isQuaternion?r:new T.Quaternion().setFromEuler(new T.Euler(...r))

// Small repeating material scans made procedurally. World-scale UVs are applied
// before the vehicle transform, so fibres stay attached while cornering.
function surface(w,h,paint){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 paint(canvas.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.anisotropy=4
 return tex
}
function grain(kind){
 let seed=416
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 return surface(256,256,(c,w,h)=>{
  const a=c.createImageData(w,h)
  for(let y=0;y<h;y++){
   const line=rand()*20-10
   for(let x=0;x<w;x++){
    let n=229+rand()*25
    if(kind==='metal') n=232+line+rand()*11
    if(kind==='cloth'){
     const stitch=cos((x+2*y)*PI/4)*cos(y*PI/2)
     const dot=(x%16===((y>>4)&1)*8+3&&y%16<5)
     n=215+stitch*24+rand()*31-(dot?83:0)
    }
    const i=(y*w+x)*4
    a.data[i]=a.data[i+1]=a.data[i+2]=n
    a.data[i+3]=255
   }
  }
  c.putImageData(a,0,0)
 })
}

// All self-lit instruments, punched vent patterns and grip stitching share a map.
function markings(){
 return surface(1024,512,c=>{
  const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  const text=(t,x,y,n,col)=>{c.fillStyle=col;c.font='600 '+n+'px CampusSans,CampusSong,Arial, "PingFang SC", sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y)}
  function arc(x,y,r,a,b,d,col){
   c.beginPath();c.strokeStyle=col;c.lineWidth=d;c.arc(x,y,r,a,b);c.stroke()
  }
  fill(0,0,1024,512,'#101820')
  const ice='#bdefff',blue='#31c7f0',hot='#ff7851'
  for(const j of [0,1]){
   const x=160+320*j,y=159,a=.75*PI,b=2.25*PI
   const g=c.createLinearGradient(0,0,0,316)
   g.addColorStop(0,'#253c52');g.addColorStop(.55,'#101925');g.addColorStop(1,'#1f3244')
   fill(x-160,0,320,320,g)
   arc(x,y,146,a,b,5,'#48758e')
   arc(x,y,139,a,b,5,blue)
   arc(x,y,139,j?a:1.96*PI,j?1.035*PI:b,5,hot)
   for(let i=0;i<=50;i++){
    const t=a+i*(b-a)/50,d=i%5?1.8:4.4,r=i%5?123:110
    c.beginPath(); c.strokeStyle=ice;c.lineWidth=d;c.moveTo(x+r*cos(t),y+r*sin(t));c.lineTo(x+134*cos(t),y+134*sin(t));c.stroke()
    if(i%5===0)text(String(j?i*2:i),x+91*cos(t),y+91*sin(t),21,'#e5f8fe')
   }
   text(j?'SOC':'km/h',x,y+56,20,ice)
   if(j){
    fill(x-45,245,90,29,'#adc8db');fill(x-40,250,80,19,'#193045')
    for(let k=0;k<6;k++)fill(x-38+k*10,252,7,15,'#65ddb4')
    c.save();c.translate(x,y);c.rotate(-.32);fill(-12,-2,127,5,'#ff9559');c.restore()
   }else text('READY',x,259,19,'#66e3a6')
  }
  fill(648,0,376,320,'#0d1824')
  fill(660,20,352,74,'#204860')
  text('校园巴士',836,57,42,'#d5f6ff')
  text('C A M P U S    S H U T T L E',836,124,18,'#9bcadc')
  for(let i=0;i<8;i++)fill(678+43*i,168,27,9,i<6?'#49cdb5':'#2b5063')
  text('N     D     R',836,227,42,ice)
  fill(655,330,360,120,'#0c141a')
  for(let i=0;i<9;i++)for(let j=0;j<32;j++){
   const x=663+j*11+(i%2)*5,y=337+i*13
   arc(x,y,4,0,PI*2,2,'#53606a')
   arc(x,y,3.2,0,PI*2,4,'#080c12')
  }
  fill(0,326,640,114,'#303a43')
  for(let j=0;j<5;j++){
   fill(0,328+22*j,640,13,'#070c11')
   fill(0,342+22*j,640,3,'#59646b')
  }
  fill(0,460,1024,52,'#304b60')
  for(let k=0;k<128;k++){
   fill(8*k,462,4,51,'#1c344b')
   fill(8*k+1,462,1,51,'#76899b')
  }
 })
}

export function passengerCabin(probe={value:null},period={value:0}){
 const cabin=new T.Group()
 cabin.name='校园巴士 · 前排右座'
 const packs={}
 const hard='内衬',leather='软包',chrome='拉丝金属',cloth='织物',led='照明',atlas='仪表',mirror='镜面',glass='侧窗'
 const dark=0x192029,black=0x10151b,ash=0x384451,slate=0x343f4c,steel=0xb4bec7,grey=0xd7d7cf,gold=0xeba937
 const mesh=(g,x,y,z,c,k=hard,rot,area)=>{
  const a=packs[k]??={p:[],n:[],uv:[],c:[],idx:[]}
  const base=a.p.length/3,col=rgb(c),q=rot&&Q(rot)
  const {position:p,normal:n,uv}=g.attributes
  const scale=k===cloth?5.8:k===chrome?8:4
  for(let i=0;i<p.count;i++){
   const w=V().fromBufferAttribute(p,i),nn=V().fromBufferAttribute(n,i)
   if(area){
    const [l,t,r,b]=area
    a.uv.push((l+(r-l)*uv.getX(i))/1024,1-(b+(t-b)*uv.getY(i))/512)
   }else if(k===mirror)a.uv.push(uv.getX(i),uv.getY(i))
   else{
    const u=Math.abs(nn.x)>.7?w.z:w.x,v=Math.abs(nn.y)>.7?w.z:w.y
    a.uv.push(u*scale,v*scale)
   }
   if(q){w.applyQuaternion(q);nn.applyQuaternion(q)}
   a.p.push(w.x+x,w.y+y,w.z+z)
   a.n.push(...nn)
   const ao=k===atlas||k===led||k===mirror?1:(.9+.1*nn.y)*(k===cloth?1.21:1)
   a.c.push(col.r*ao,col.g*ao,col.b*ao)
  }
  if(g.index)for(const i of g.index.array)a.idx.push(base+i)
  else for(let i=0;i<p.count;i++)a.idx.push(base+i)
  g.dispose()
 }
 const box=(x,y,z,w,h,d,c,r=0,k=hard,rot,n=1)=>mesh(r?new RoundedBoxGeometry(w,h,d,n,r):new T.BoxGeometry(w,h,d),x,y,z,c,k,rot)
 const bar=(p,q,r,c,k=hard,n=12)=>{
  const a=V(...p),b=V(...q),dir=b.clone().sub(a)
  mesh(new T.CylinderGeometry(r,r,dir.length(),n,1,r<.0041),...a.lerp(b,.5),c,k,new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()))
 }
 const tube=(points,r,c,k=hard,n=20,m=8)=>mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),n,r,m,false),0,0,0,c,k)
 const torus=(p,r,t,c,k=chrome,rot=[0,0,0],n=48)=>mesh(new T.TorusGeometry(r,t,8,n),...p,c,k,rot)
 const sign=(p,w,h,rect,rot,c=0xffffff)=>mesh(new T.PlaneGeometry(w,h),...p,c,atlas,rot,rect)
 const move=(p,q,a)=>V(...a).applyQuaternion(Q(q)).add(V(...p)).toArray()
 const plate=(p,w,h,d,c,rot,r,k=hard,n=1)=>box(...p,w,h,d,c,r,k,rot,n)
 const glow=(p,w,h,d,c,rad=0)=>box(...p,w,h,d,c,rad,led)

 // A continuous headliner and sill overlap the rounded end caps, including
 // the two previously open rear corners. The rear quarter lights stay clear.
 box(0,.425,0,1.88,.125,5.024,0x292f35,0,leather)
 for(let j=-12;j<=12;j++)box(j*.071,.488,.01,.002,.0026,4.813,0x474d52)
 box(0,2.377,0,1.918,.158,5.073,0xc3c6c5)
 box(0,2.284,0,.89,.081,4.978,0xe8e5db,.034)
 for(const z of [-1.593,-.155,1.283]) {
  box(0,2.238,z,.797,.012,.008,0x878e91)
  for(const s of [-1,1])box(.372*s,2.231,z,.021,.006,.023,steel,.002,chrome)
 }
 box(0,2.205,2.403,1.914,.246,.274,0xbec3c2,.058)
 box(0,2.128,2.277,1.78,.097,.091,ash,.028)
 box(0,.854,2.408,1.898,.787,.219,0x858e94,.027)
 box(0,1.208,2.327,1.849,.107,.124,dark,.03)
 box(0,1.676,2.449,1.775,1.07,.009,0x87b2be,0,glass)
 for(let i=0;i<13;i++)box(0,1.289+.064*i,2.439,1.71,.0021,.0016,0x80614c)
 box(0,2.114,2.244,.453,.065,.138,black,.026)
 for(let j=0;j<3;j++)box(.249*(j-1),2.23,1.948,.197,.028,.206,0x9aa0a3,.013)
 for(const s of [-1,1]){
  box(.865*s,1.432,2.396,.19,1.966,.252,0x939ea7,.063)
  box(.784*s,1.68,2.425,.057,1.002,.075,black,.015)
  box(.908*s,1.73,0,.007,1.058,4.866,0x9bb1c2,0,glass)
  box(.895*s,2.299,0,.154,.225,4.987,0x7e8990,.039)
  box(.854*s,2.191,0,.107,.051,4.953,black,.014)
  box(.917*s,.822,0,.092,.794,4.922,0x84909b)
  box(.902*s,1.189,0,.107,.079,4.876,0x1c2730,.023)
  box(.846*s,1.185,0,.006,.012,4.771,steel,0,chrome)
  box(.867*s,.57,0,.031,.15,4.783,ash)
  for(const z of [-1.94,-1.019,-.072,.894,1.849]){
   if(z<0&&z>-1.3&&s===1) continue
   box(.866*s,.887,z,.02,.43,.829,0x515c66,.009,leather)
   box(.854*s,1.087,z,.009,.018,.758,0x7b8996,.003,chrome)
   for(let j=0;j<3;j++)box(.854*s,.72+j*.021,z,.008,.006,.72,0x364350)
  }
  // Inside strips and short sliding vent in the forward window.
  box(.881*s,1.448,-1.944,.029,.017,.829,black,.006)
  box(.883*s,1.815,-2.032,.028,.731,.021,black,.005)
  box(.861*s,1.796,-2.032,.012,.138,.029,0x37424c,.005)
  box(.852*s,1.791,-2.028,.009,.082,.018,steel,.004,chrome)
  for(const z of [-2.384,-1.515,-.554,.414,1.394,2.38]){
   box(s*.907,1.709,z,.072,1.02,.054,black,.008)
   box(s*.873,1.703,z,.023,1.038,.037,0x495461,.007)
   for(const y of [1.25,2.15])box(s*.86,y,z,.008,.058,.046,dark,.003)
  }
  // Ceiling ducts, perforated return grilles, diffuse light strips and rails.
  box(.636*s,2.284,0,.361,.079,4.898,grey,.024)
  box(.543*s,2.239,0,.102,.023,4.713,0x929b9c,.01)
  for(const z of [-1.792,-.613,.566,1.745]){
   glow([.543*s,2.224,z],.067,.01,1.153,0xfff2d6,.004)
   for(const d of [-.206,.206]){
    const p=[.72*s,2.242,z+d]
    box(...p,.151,.015,.286,0x868d91,.006)
    sign([p[0],2.233,p[2]],.272,.121,[661,335,1008,445],[PI/2,0,PI/2],0xd1d9db)
   }
  }
  bar([s*.65,2.069,-1.142],[s*.65,2.069,2.215],.015,steel,chrome,18)
  for(const z of [-1.111,.091,1.349,2.193]){
   bar([s*.65,2.072,z],[s*.65,2.265,z],.012,steel,chrome)
   bar([s*.65,2.069,z-.026],[s*.65,2.069,z+.026],.022,ash)
   bar([s*.65,2.228,z],[s*.65,2.245,z],.033,ash)
  }
  for(const z of [.483,1.827]){
   box(.65*s,2.017,z,.027,.11,.016,ash,.006)
   tube([[.65*s,1.894,z],[.65*s,1.909,z-.085],[.65*s,1.981,z],[.65*s,1.909,z+.085],[.65*s,1.894,z]],.011,gold)
  }
 }
 // Rubber door seals and safety edges; the grab rail does not cross the opening.
 for(const z of [-1.032,-.593,-.154]){
  box(.857,1.346,z,.058,1.767,.056,black,.012)
  box(.826,1.336,z,.009,1.642,.021,steel,.003,chrome)
 }
 for(const z of [-.811,-.373]){
  box(.856,.85,z,.036,.668,.382,0x283a47,.016)
  box(.83,.625,z,.013,.169,.367,steel,.006,chrome)
  box(.84,1.197,z,.036,.052,.382,black,.009)
  box(.844,1.269,z,.01,.019,.378,gold)
 }
 for(let i=0;i<2;i++)box(.784-.033*i,.491,-.592,.017,.005,.834,gold)
 bar([.733,.49,-.099],[.733,2.254,-.099],.018,gold)
 for(const y of [.53,1.182,2.217]){
  bar([.733,y-.027,-.099],[.733,y+.027,-.099],.024,ash)
  bar([.733,y,-.099],[.873,y,-.099],.014,steel,chrome)
 }
 // Moulded individual shells with indigo woven inserts, piping and sewn panels.
 // The seat supporting the eye is set further back to keep the camera clear.
 function seat(x,z,back=false) {
  const r=[-.099,0,0],o=[x,1.178,z+.049]
  const at=(...p)=>move(o,r,p)
  const edge=0x243646,blue=0x395f81,thread=0x97aebf
  box(x,.663,z-.158,.155,.347,.168,ash,.016)
  box(x,.515,z-.158,.249,.058,.285,dark,.016)
  box(x,.842,z-.161,.427,.044,.407,edge,.018)
  box(x,.904,z-.18,.442,.104,.45,0x2b455d,.049,leather,null,2)
  box(x,.946,z-.189,.334,.061,.408,blue,.027,cloth)
  plate(o,.454,.638,.105,edge,r,.051,leather,2)
  plate(at(0,0,-.046),.434,.603,.092,0x2c4963,r,.043,leather,2)
  plate(at(0,-.061,-.084),.327,.407,.054,blue,r,.025,cloth,2)
  plate(at(0,.196,-.095),.392,.163,.087,0x446b88,r,.041,cloth,2)
  for(const s of [-1,1]){
   const a=.163*s
   bar(at(a,-.225,-.104),at(a,.11,-.104),.0021,thread,cloth,6)
   
   for(let i=0;i<16;i++) {
    const u=s*(.004+i*.009)
    mesh(new T.PlaneGeometry(.0058,.0013),...at(u,.236,-.1393),thread,cloth,[-.099,PI,0])
   }
   bar([x+a,.959,z-.355],[x+a,.959,z-.029],.002,thread,cloth,6)
   for(let i=0;i<3;i++){
    const y=-.165+i*.102
    bar(at(.008*s,y,-.111),at(s*.143,y+.035,-.111),.0017,0x243d5a,cloth,5)
   }
   bar(at(s*.13,.193,.041),at(s*.13,.193,.059),.016,black)
   bar(at(s*.13,.193,.058),at(s*.13,.193,.062),.009,steel,chrome)
   if(back)continue
   bar(at(s*.116,.279,0),at(s*.116,.331,0),.018,black,hard,22)
   bar(at(s*.116,.322,0),at(s*.116,.33,0),.020,0x414d58,hard,22)
   bar(at(s*.116,.322,0),at(s*.116,.368,0),.014,steel,chrome,22)
  }
  for(let i=0;i<3;i++){
   const y=-.124+i*.05
   plate(at(0,y,.054),.252,.014,.006,0x111e29,r,.002)
  }
  if(!back){
   tube([at(-.116,.357,0),at(-.108,.385,0),at(-.065,.392,0),at(.065,.392,0),at(.108,.385,0),at(.116,.357,0)],.016,gold,hard,31,20)
   bar(at(-.075,.393,0),at(.075,.393,0),.0185,0xf2af39,leather,22)
   for(const d of [-1,1])bar(at(d*.069,.393,0),at(d*.073,.393,0),.0189,0xe2a044,hard,22)
  }
 }
 for(const x of [-.534,.534]){
  for(const z of [.008,.701,1.399])if(z!==.008||x<0)seat(x,z)
  seat(x,2.093,true)
 }
 seat(0,2.093,true)
 seat(-.463,-1.107)
 seat(.405,-1.056)

 // Dashboard formed in three layers. The soft coaming and separate aluminium
 // edge leave a shallow shadow gap beneath the windscreen.
 box(0,.851,-2.376,1.901,.728,.271,ash,.038)
 box(0,1.043,-2.297,1.829,.15,.537,0x303843,.059,leather,null,2)
 box(0,1.135,-2.329,1.841,.124,.413,0x303c46,.056,leather,null,3)
 box(0,1.16,-2.492,1.74,.118,.156,0x222c35,.04,leather)
 box(0,.985,-2.053,1.706,.054,.063,0x171d27,.019)
 box(0,.982,-2.019,1.686,.021,.021,0x8e9aa6,.008,chrome)
 box(.472,.817,-2.167,.751,.341,.221,0x2c363e,.047)
 box(.472,.822,-2.05,.692,.251,.034,0x111820,.014)
 box(.472,.823,-2.037,.676,.234,.043,0x48525c,.017,leather)
 box(.46,.897,-2.009,.159,.046,.03,black,.014)
 box(.46,.905,-1.994,.136,.02,.014,steel,.006,chrome)
 // Double seams across the front bolster, and a row of recessed demister slots.
 for(let i=0;i<2;i++){
  bar([-.067,1.189,-2.155-i*.008],[.838,1.189,-2.155-i*.008],.0017,0x141b21,hard,6)
  for(let j=0;j<46;j++){
   const x=-.056+j*.0194
   box(x,1.191,-2.155-i*.008,.012,.0019,.0013,0x869198)
  }
 }
 for(const s of [-1,1]){
  const x=.42*s
  box(x,1.217,-2.385,.604,.014,.078,0x151b22,.006)
  for(let j=0;j<2;j++){
   const z=-2.399+j*.029
   box(x,1.225,z,.584,.005,.015,0x070c12)
   for(let b=0;b<19;b++)box(x-.276+.0306*b,1.227,z,.004,.007,.015,0x414850)
  }
  box(s*.78,1.198,-2.317,.105,.012,.165,0x181e26,.005)
  sign([s*.78,1.205,-2.317],.144,.087,[660,332,1008,445],[-PI/2,0,PI/2])
 }
 // Two side vents and the upper speaker grille.
 for(const x of [-.768,.76]){
  const r=[-.27,0,0],p=[x,1.078,-2.024]
  plate(p,.143,.085,.053,black,r,.015)
  sign(move(p,r,[0,0,.027]),.117,.054,[5,326,639,435],r)
  plate(move(p,r,[0,0,.031]),.024,.011,.006,steel,r,.003,chrome)
 }
 box(.359,1.197,-2.272,.298,.008,.074,black,.004)
 sign([.359,1.202,-2.272],.289,.068,[660,332,1008,445],[-PI/2,0,0])
 // The front speaker insert has a raised bezel rolled under the dash.
 for(const d of [-1,1])bar([.213,1.201,-2.272+.035*d],[.505,1.201,-2.272+.035*d],.0017,0x6b747d,chrome,8)

 // Curved passenger grab handle with crimped collars and mounting bolts.
 for(const x of [.239,.671]){
  box(x,1.183,-2.197,.066,.043,.077,black,.018)
  bar([x,1.201,-2.197],[x,1.221,-2.197],.022,steel,chrome,20)
  bar([x,1.218,-2.197],[x,1.239,-2.197],.017,0x38414b,hard,20)
 }
 tube([[.239,1.234,-2.197],[.251,1.257,-2.197],[.288,1.263,-2.197],[.621,1.263,-2.197],[.66,1.257,-2.197],[.671,1.234,-2.197]],.0144,gold,hard,33,16)
 bar([.295,1.265,-2.197],[.615,1.265,-2.197],.016,0xf1ad39,leather,24)
 for(const x of [.294,.616])bar([x-.005,1.265,-2.197],[x+.005,1.265,-2.197],.017,steel,chrome,18)
 // Angled centre console, status LCD, switch bank and round climate controls.
 const cr=[-.268,.15,0],cp=[.035,.89,-2.005],centre=(...p)=>move(cp,cr,p)
 plate(cp,.272,.476,.138,0x222933,cr,.035,hard,2)
 plate(centre(0,.079,.062),.219,.185,.026,0x0d1218,cr,.012)
 sign(centre(0,.079,.076),.191,.155,[649,0,1018,312],cr)
 for(const j of [-1,0,1]){
  const x=.073*j
  plate(centre(x,-.056,.072),.058,.031,.021,j===0?0xa94233:0x3e4751,cr,.008)
  plate(centre(x,-.054,.083),.019,.003,.002,j===0?0xffb694:0xbdd9dc,cr,0,led)
  bar(centre(x,-.139,.067),centre(x,-.139,.104),.028,dark,hard,24)
  torus(centre(x,-.139,.102),.025,.0028,steel,chrome,cr,20)
  plate(centre(x,-.122,.106),.002,.01,.002,0xe9fbfd,cr,0,led)
 }
 // Recessed driving instruments. Needle pivot is in the plane of the sloped dial.
 const ir=[-.436,.059,0],ip=[-.378,1.265,-2.182],dial=(...p)=>move(ip,ir,p)
 plate(dial(0,0,-.076),.522,.228,.224,0x202933,ir,.065,leather,3)
 plate(dial(0,-.106,-.024),.492,.047,.133,0x222937,ir,.023,leather,2)
 plate(dial(0,.006,.03),.49,.208,.049,0x101720,ir,.022,leather,2)
 for(const side of [-1,1]){
  const x=side*.213
  for(const y of [-.054,.061])bar(dial(x,y,.054),dial(x,y,.057),.004,0x787e82,chrome)
  plate(dial(x,0,.054),.012,.037,.002,0x273445,ir,0)
 }
 plate(dial(0,.108,.023),.468,.022,.104,0x293440,ir,.01,leather,2)
 plate(dial(0,.097,.065),.436,.009,.018,dark,ir,.004)
 plate(dial(0,.091,.065),.379,.003,.007,0x778a97,ir,0,chrome)
 for(let j=0;j<2;j++){
  const x=j?.11:-.11
  const g=new T.CircleGeometry(.081,56)
  mesh(g,...dial(x,0,.057),0xf7ffff,atlas,ir,[320*j+2,2,320*j+318,318])
  torus(dial(x,0,.055),.086,.006,0x879aae,chrome,ir)
  torus(dial(x,0,.059),.079,.002,0x283441,hard,ir)
  bar(dial(x,0,.059),dial(x,0,.071),.009,steel,chrome,20)
  bar(dial(x,0,.069),dial(x,0,.073),.006,black)
 }
 for(let j=-1;j<=1;j++)plate(dial(0,j*.017,.058),.019,.007,.002,j===1?0x62ddaa:0x586879,ir,0,led)
 const pointer=new T.Mesh(new T.BoxGeometry(.071,.0036,.0018).translate(.034,0,0),new T.MeshBasicMaterial({color:0xff5a31}))
 pointer.name='速度指针'
 pointer.position.set(...dial(-.11,0,.063))
 cabin.userData.setSpeed=kph=>pointer.quaternion.copy(Q(ir)).multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),-PI*(.75+1.5*T.MathUtils.clamp(kph/50,0,1))))
 cabin.userData.setSpeed(0)
 cabin.add(pointer)

 // Wrapped steering wheel, brushed spoke inlays, moulded horn and two stalks.
 const wr=[-.966,.027,0],wp=[-.422,1.128,-1.888],wheel=(...p)=>move(wp,wr,p)
 bar([-.437,.519,-2.177],wheel(0,0,0),.044,dark,hard,20)
 bar(wheel(0,0,-.168),wheel(0,0,-.015),.066,0x212832,hard,24)
 torus(wp,.187,.019,0x232b33,leather,wr,64)
 torus(wheel(0,0,.009),.172,.0016,0x8d969e,hard,wr,64)
 for(const s of [-1,1]){
  const p=[-.966,.027,s*.13]
  plate(wheel(s*.119,.009,-.001),.122,.043,.025,0x2b333b,p,.011,leather)
  plate(wheel(s*.125,.004,.013),.076,.015,.007,steel,p,.003,chrome)
  for(let i=0;i<3;i++)plate(wheel(s*(.091+.018*i),.018,.014),.012,.008,.006,black,p,.002)
  bar(wheel(s*.059,0,-.103),wheel(s*.218,.063,-.081),.008,dark)
  bar(wheel(s*.197,.056,-.084),wheel(s*.253,.071,-.08),.015,0x202832)
 }
 plate(wheel(0,-.12,-.005),.043,.123,.018,steel,wr,.009,chrome)
 plate(wp,.168,.131,.079,0x2b3541,wr,.037,leather,3)
 torus(wheel(0,.004,.041),.024,.0028,steel,chrome,wr,32)
 bar(wheel(0,.004,.039),wheel(0,.004,.043),.019,0x152331,hard,24)
 for(const x of [-.54,-.363])box(x,.59,-2.16,.061,.018,.113,black,.007,hard,[-.48,0,0])
 // Continuous A pillar seals, narrow header and hinged wiper arms.
 // No opaque or tinted surface sits in the forward field of view.
 box(0,2.276,-2.439,1.901,.226,.195,0x313c46,.046,leather)
 box(0,2.166,-2.443,1.808,.051,.099,black,.02)
 box(0,2.24,-2.338,1.022,.095,.051,0x1c2430,.023)
 sign([0,2.234,-2.311],.813,.058,[0,326,639,434])
 for(const s of [-1,1]){
  bar([.86*s,1.07,-2.459],[.86*s,2.301,-2.389],.073,0x303945,leather,24)
  bar([.799*s,1.097,-2.46],[.799*s,2.218,-2.397],.022,black)
  bar([.866*s,1.142,-2.391],[.866*s,2.267,-2.328],.018,0x6a737a,hard)
  for(const y of [1.285,2.115])bar([s*.86,y,-2.365],[s*.86,y,-2.352],.012,0x192029)
  const x=.387*s,zf=t=>-2.6+.098*t*t
  bar([x-.209,1.151,-2.539],[x-.209,1.194,-2.597],.018,black)
  bar([x-.209,1.19,-2.591],[x+.027,1.226,zf(x+.027)],.007,0x222930)
  box(x+.027,1.225,zf(x+.027),.077,.019,.027,black,.007)
  for(const d of [-.153,.197]){
   const a=x+d
   bar([x+.028,1.228,zf(x+.028)],[a,1.232,zf(a)],.0041,ash,hard,8)
   box(a,1.226,zf(a),.025,.018,.016,dark,.004)
  }
  for(const [y,r,c] of [[1.222,.0051,black],[1.229,.0029,0x4c555c]]){
   tube([-.36,-.181,0,.181,.36].map(d=>[x+d,y-.012*d,zf(x+d)]),r,c,hard,13,6)
  }
 }
 // Three separate silvered faces share the existing campus reflection probe.
 function lookingGlass(p,rot,w,h,interior){
  plate(p,w,h,.047,black,rot,.022,leather,3)
  plate(move(p,rot,[0,0,.021]),w-.011,h-.011,.02,0x384654,rot,.01,hard,2)
  mesh(new T.PlaneGeometry(w-.021,h-.021),...move(p,rot,[0,0,.032]),interior?0xffffff:0x104c71,mirror,rot)
 }
 bar([-.19,2.239,-2.342],[-.19,2.032,-2.292],.012,dark)
 bar([-.19,2.028,-2.299],[-.19,2.026,-2.276],.024,black)
 lookingGlass([-.19,2.048,-2.286],[.167,.213,0],.353,.109,true)
 for(const s of [-1,1]){
  bar([.861*s,1.357,-2.417],[1.106*s,1.415,-2.581],.016,black)
  bar([1.106*s,1.401,-2.581],[1.111*s,1.618,-2.592],.0175,dark)
  bar([1.107*s,1.403,-2.582],[1.106*s,1.46,-2.582],.022,black)
  lookingGlass([1.111*s,1.634,-2.562],[.007,-s*.128,0],.172,.302,false)
 }
 const instruments=markings()
 const metalMap=grain('metal'),weave=grain('cloth'),pebble=grain('leather')
 for(const [key,a] of Object.entries(packs)){
  const g=new T.BufferGeometry()
  for(const [name,data,n] of [['position',a.p,3],['normal',a.n,3],['color',a.c,3],['uv',a.uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,n))
  g.setIndex(a.idx);g.computeBoundingSphere()
  let m
  if(key===atlas||key===led)m=new T.MeshBasicMaterial({vertexColors:true,map:key===atlas?instruments:null})
  else if(key===glass)m=new T.MeshBasicMaterial({vertexColors:true,opacity:.064,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  else if(key===mirror)m=reflectiveGlass(probe,period)
  else {
   const metal=key===chrome,soft=key===cloth,vinyl=key===leather
   const map=metal?metalMap:soft?weave:vinyl?pebble:null
   m=new T.MeshStandardMaterial({vertexColors:true,roughness:metal?.29:soft?.89:vinyl?.61:.49,
    metalness:metal?.61:.034,map,bumpMap:map,bumpScale:metal?.23:soft?.47:.26})
   m.customProgramCacheKey=()=>key
   m.onBeforeCompile=s=>{
    s.uniforms.timeOfDay31=period
    if(metal)s.uniforms.roadMirror31=probe
    s.fragmentShader='uniform float timeOfDay31; uniform samplerCube roadMirror31;\n'+s.fragmentShader
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     float evening=1.-step(.5,abs(timeOfDay31-2.));
     outgoingLight=outgoingLight*.72+diffuseColor.rgb*mix(vec3(.115,.135,.153),vec3(.194,.161,.121),evening);
     ${metal?`
      vec3 refl=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      vec3 outside=textureLod(roadMirror31,refl,2.35).rgb;
      float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.0);
      outgoingLight+=outside*.24+vec3(.74,.813,.934)*(.054+.141*rim);
     `:''}
     #include <opaque_fragment>
    `)
   }
  }
  const batch=new T.Mesh(g,m)
  batch.name='校园巴士 · '+key
  cabin.add(batch)
 }
 return cabin
}

function reflectiveGlass(probe,period){
 return new T.ShaderMaterial({
  uniforms:{trafficReflection:probe,timeOfDay:period},
  vertexShader:`
   attribute vec3 color;
   varying vec2 coords;
   varying vec3 eyeV,normalV;
   varying float rear;
   void main(){
    coords=uv;rear=color.r;
    vec4 p=modelViewMatrix*vec4(position,1.);
    eyeV=-p.xyz;
    normalV=normalMatrix*normal;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   uniform samplerCube trafficReflection;
   uniform float timeOfDay;
   varying vec3 eyeV,normalV;
   varying vec2 coords;
   varying float rear;
   void main(){
    vec2 q=coords*2.-1.;
    vec2 scale=rear>.5?vec2(3.83,1.):vec2(1.,1.81);
    vec2 corner=(abs(q)-1.)*scale+.157;
    if(length(max(corner,0.))>.157)discard;
    vec3 r=reflect(-normalize(eyeV),normalize(normalV+vec3(q*(rear>.5?.115:.131),0.)));
    vec3 d=normalize((vec4(r,0.)*viewMatrix).xyz);
    vec3 light=textureLod(trafficReflection,d,.17).rgb;
    float night=1.-step(.5,abs(timeOfDay-2.));
    float horizon=smoothstep(-.19,.33,d.y);
    vec3 ambient=mix(vec3(.117,.128,.136),vec3(.44,.649,.864),horizon)*(1.-night*.86);
    light=mix(ambient,light,.898);
    // Sample the actual rear half-space, including rear glazing and seats
    // when they are present in the viewer's shared reflection cube.
    if(rear>.5)light*=.91-.16*dot(q,q);
    else light*=.99-.09*dot(q,q);
    light+=vec3(.064,.082,.103)*smoothstep(.68,1.,q.y);
    float f=pow(1.-abs(dot(normalize(eyeV),normalV)),2.);
    gl_FragColor=vec4(light*vec3(.83,.934,1.)+.016+f*.16,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
}
