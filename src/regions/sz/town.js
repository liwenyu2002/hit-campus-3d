import * as T from 'three'
import {S,frame,wing,link,avenue,chalk,zinc,glass,iron,purple} from './precinct.js'
import {crossing,ripples} from './water.js'
import {tsinghua} from './tsinghua.js'
import {peking,business} from './peking.js'

// The two small lakes are carved from the same terrain the walking solver
// samples. Their water intersects the sloped banks below the path surface.
export const lakes=[[326,255,37,35],[894,246,29,19]]
export function lakeBed(u,v){
  if(v<202||v>299)return 0
  for(const [x,z,w,d] of lakes){
    const y=(v-z)/d,b=(u-x)/w-.12*y-.095*Math.sin(4*y)
    const r=b*b+y*y
    if(r<1)return -1.84*Math.min(1,(1-r)*3.2)
  }
  return 0
}
// Broken granite revetment. Each stone has a tilted top, a water-stained
// band and a tapered toe. A single batch keeps the rough edges inexpensive.
function riprap(k){
  const pos=[],rgb=[],idx=[],col=new T.Color()
  function stone(x,z,size,rand){
    const phi=rand()*6.28,n=5+Math.floor(rand()*4)
    const length=size*(1+rand()),height=size*(.43+.4*rand())
    const c=Math.cos(phi),s=Math.sin(phi),base=pos.length/3
    col.set(['#968a79','#72716b','#6c6862','#888074','#756f60'][Math.floor(rand()*5)])
    const caps=[]
    for(let i=0;i<n;i++){
      const a=i*6.2832/n,r=.77+rand()*.28
      const u=Math.cos(a)*length*r,v=Math.sin(a)*size*r
      const gain=.87+.21*rand()
      const vertex=(t,y,tint)=>{
        pos.push(x+t*(u*c-v*s),y,z+t*(u*s+v*c))
        rgb.push(col.r*gain*tint,col.g*gain*tint,col.b*gain*tint)
      }
      vertex(.77,-1.23,.32)
      vertex(1,-.28+rand()*.052,.51)
      vertex(.84+rand()*.14,-.17+height*.31,.92)
      vertex(.52+rand()*.25,-.21+height*(.84+.24*Math.cos(a)+rand()*.12),1.12)
      const l=base+i*4,m=base+(i+1)%n*4
      for(let j=0;j<3;j++)idx.push(l+j,l+j+1,m+j,m+j,l+j+1,m+j+1)
      caps.push(l+3)
    }
    for(let j=2;j<n;j++)idx.push(caps[0],caps[j],caps[j-1])
  }
  function finish(){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    geo.setIndex(idx)
    const g=geo.toNonIndexed()
    geo.dispose()
    g.computeVertexNormals()
    const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.89}))
    mesh.castShadow=mesh.receiveShadow=true
    mesh.name='大学城 · 驳岸块石'
    k.mesh(mesh)
  }
  return {stone,finish}
}
function lakeside(k){
  const {stone,finish}=riprap(k)
  const normalMap=ripples()
  normalMap.repeat.set(8,6)
  for(const [x,z,w,d] of lakes){
    const geo=new T.PlaneGeometry(w*2.56*S,d*2.3*S).rotateX(-Math.PI/2)
    const mat=new T.MeshStandardMaterial({color:'#3a6058',roughness:.39,metalness:.16,envMapIntensity:.5,
      normalMap,normalScale:new T.Vector2(.29,.32)})
    const pool=new T.Mesh(geo,mat)
    pool.name='大学城 · 湖面'
    pool.onBeforeRender=()=>{
      const t=performance.now()*.001
      normalMap.offset.set((t/127)%1,(t/536)%1)
    }
    pool.position.set(x*S,-.33,z*S)
    pool.receiveShadow=true
    k.mesh(pool)
    for(let i=-14;i<=14;i++){
      const b=i/15,c=b*.12+.095*Math.sin(4*b)
      k.block((x+c*w)*S,(z+b*d)*S,1.87*S*w*Math.sqrt(1-b*b),d*S/14,-3,.65)
    }
    const deck=frame(k,x,z+d+.49)
    deck.pave(0,0,29,6.6,'#ac8c68',.126)
    for(const j of [-1,1]){
      deck.box(7.7*j,.36,.78,6,.26,.56,'#775036',0)
      for(const q of [-1,1])deck.box(7.7*j+2.6*q,.21,.78,.28,.4,.61,iron)
    }
    // Follow the same warped ellipse as the bed. Gaps preserve the landing,
    // paths to the south and the view from the east end of the boardwalk.
    const treeLake=x<500
    let seed=29819+x
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    for(let i=0;i<126;i++){
      const a=i/126*Math.PI*2+.013*rnd(),t=Math.cos(a),q=Math.sin(a)
      const point=r=>{
        const b=t*r
        return [(x+w*(q*r+.12*b+.095*Math.sin(4*b)))*S,(z+b*d)*S]
      }
      const [u,v]=point(1.038+.061*rnd())
      if(t>.72||!treeLake&&t<-.74&&q>-.26&&q<.25)continue
      const group=Math.sin(a*7)+.77*Math.sin(18*a+1)
      if(group>-.5&&i%2===0&&treeLake&&t<.53){
        const clearing=q<-.43&&q>-.79&&t<-.48
        k.tree(u,v,(6.6+rnd()*7.2+(q<0?2.45:0))*(clearing?.46:1))
        if(i%4===0)k.tree(u+1.6,v-3,3.8+rnd()*3.4)
      }else if(!treeLake&&i%5===0&&t<.33&&t>-.74)k.tree(u+Math.sin(i*37)*2.3,v+.96*Math.cos(i),3.7+rnd()*6.8)
      if(group>-.53)for(let j=0;j<7;j++){
        const [X,Z]=point(.966+.066*rnd())
        k.tree(X+rnd()*1.7,Z+rnd()*1.4,.69+.92*rnd(),'herb')
      }
    }
    if(treeLake){
      for(const [u,v,h] of [[308,288.8,14.7],[311,289,12],[302,284,14],[347,289,16],[345,291,10],[292,238,15],[289,230,9],[298,223,13],[280,240,12]])k.tree(u*S,v*S,h)
    }
    for(let i=0;i<54;i++){
      const a=(i+rnd()*.8)*6.2832/54
      if(Math.cos(a)>.81||rnd()<.28)continue
      const count=3+Math.floor(9*rnd())
      for(let j=0;j<count;j++){
        const theta=a+j*.011+rnd()*.018,r=.957+.029*rnd(),b=r*Math.cos(theta)
        const u=x+w*(r*Math.sin(theta)+b*.12+.095*Math.sin(4*b)),v=z+b*d
        stone(u*S,v*S,.18+.78*rnd()**2,rnd)
      }
    }
  }
  finish()
}

function bridges(k){
  crossing(k,671,12)
  // Two independent steel arches over the diagonal pedestrian crossing.
  const f=frame(k,842.5,324,22,0),L=51.72
  f.pave(0,0,7.44,2*L,'#ad866e',.144)
  for(let i=-6;i<=6;i++){
    f.box(0,.15,i*8,6.83,.019,.069,'#5e5853',9)
    for(const s of [-1,1])f.box(s*3.1,.148,i*8+1, .14,.014,7.84,'#cec3b1',4)
  }
  f.box(0,-.44,0,7.68,.74,2*L,'#707a79',9)
  for(const s of [-1,1]){
    const x=3.48*s
    f.block(x,0,.145,2*L-8,.12,1.36)
    f.box(x,.244,0,.14,.192,2*L-8,'#696860',9)
    for(let j=0;j<6;j++)f.box(x,.427+j*.137,0,.022,.023,2*L-8,'#89908d',9)
    f.box(x,1.36,0,.19,.12,2*L-8,chalk,9)
    f.box(x,-.37,0,.56,.92,2*L,'#c65f41',9)
    const top=v=>[x+.48*s,.16+10.82*(1-(v/44)**2),v]
    for(let i=-22;i<22;i++){
      const a=i*2
      f.beam(top(a),top(a+2),.262,'#b65138',18)
      if(i%2===0){
        f.beam(top(a),top(a+.105),.283,'#8e402f',18)
        f.box(x,.215,a,.27,.15,.25,'#6a7471',9)
        f.box(x,1.26,a,.224,.081,.127,'#748380',9)
        if(i!==-22){
          f.beam(top(a),[x+.45*s,top(a)[1]-.31,a],.106,'#754232',10)
          f.beam([x,.32,a],[x,.63,a],.087,iron,10)
        }
      }
      if(i%2===0&&i!==-22)f.beam(top(a),[x,.16,a],.043,zinc)
      f.box(x,.72,a,.094,1.21,.085,chalk)
    }
    f.post(x,14,4.14,.82,'#a5a9a2',-4.92)
    f.post(x,-14,4.14,.82,'#a5a9a2',-4.92)
  }
  avenue(k,[[832,350],[824,371],[821,397],[838,438],[859,457]],5,true)
  avenue(k,[[671,327],[659,355],[642,403],[618,438],[599,499]],8.8)
}

function south(k){
  const f=frame(k,570,469,-19)
  wing(f,0,0,46,36,21,'blue','能源环境大楼',0,4.25)
  for(const s of [-1,1]){
    f.box(s*20,44.4,18.86,3.8,89.3,1.67,chalk)
    f.box(s*22.48,46,0,2.1,92,9.3,'#c1caca')
    for(let i=-3;i<=3;i++)f.box(i*4.85,45.1,s*18.72,.46,88,1.07,chalk)
  }
  f.box(0,90.34,0,45,2.51,37.4,'#c6cdcb')
  f.sign('清华大学',0,86.65,19.36,11.76,2.1,purple,chalk)
  // International Phase I beside the municipal athletics grounds.
  for(const [id,x,z,w,d,n] of [['A',1026,572,14,48,6],['B',1053,621,66,12,24],
    ['C',1075,569,18,55,24],['D',1050,570,30,13,8]]){
    const q=frame(k,x,z)
    wing(q,0,0,w*S,d*S,n,n>10?'home':'white','国际一期 '+id,0,3.62)
    for(const s of [-1,1]){
      q.box(0,2.84,s*(d*S/2+.92),w*S+.42,.49,2.5,'#aa6953',8)
      if(n>10)q.box(s*(w*S/2-.95),43.4,0,2.08,86.7,d*S+.62,'#be8269',8)
    }
  }
  link(k,1026,595,1026,617)
  link(k,1075,596,1075,617)
  // Donghe Road and the pedestrian loop between the public sports venues.
  for(const path of [
    [[858,358],[850,409],[857,460],[861,505],[857,601],[880,645],[891,706]],
    [[858,462],[957,463],[959,391]],[[857,601],[881,614],[963,611],[1001,608],[1091,604]],
    [[1001,390],[969,402],[969,470],[990,515],[1093,515],[1101,689],[997,690],[997,515]],
    [[442,477],[469,470],[494,464],[537,453],[556,489],[580,503]],
    [[435,406],[463,413],[487,424],[492,457]],
    [[575,206],[565,258],[607,265],[659,261],[671,269]]
  ])avenue(k,path,8)
  for(const path of [
    [[858,410],[897,394],[939,410],[952,472],[938,489]],
    [[957,463],[956,572],[954,622],[952,631]],[[856,485],[911,486],[958,485]],[[999,648],[1056,653],[1098,641]],
    [[862,616],[867,646],[924,646],[925,698],[925,722]],[[697,328],[685,396],[670,438],[636,501],[607,562]],
    [[507,389],[495,405],[491,447],[509,462],[529,458],[548,444]],
    [[578,395],[558,398],[555,429],[580,446]],[[545,499],[568,503],[613,475]]
  ])avenue(k,path,4.1,true)
  const court=frame(k,881,667)
  for(const u of [0,20,40,60]){
    court.pave(u,0,18.9,37,'#46766c')
    court.box(u,.114,0,11.21,.02,23.98,'#507d91')
    for(const x of [-5.46,-4.13,4.13,5.46])court.box(u+x,.132,0,.069,.011,23.8,chalk)
    for(const z of [-11.9,-6.37,6.37,11.9])court.box(u,.134,z,10.94,.008,.075,chalk)
    for(const s of [-1,1])court.post(u+s*6.12,0,1.2,.051,iron)
    for(let j=0;j<8;j++)court.box(u,.28+j*.12,0,12.21,.033,.031,j===7?chalk:iron)
  }
}

function square(k){
  const p=frame(k,517,236,-22)
  p.pave(0,0,93,42)
  for(const s of [-1,1]){
    for(let j=-4;j<=4;j++){
      p.part(j*9,.31,s*15,4.32,.42,4.32,'#818482')
      p.tree(j*9,s*15,8.6+j*.29,'palm')
    }
    p.box(0,.115,9*s,92,.018,.44,iron)
    p.box(0,.114,10*s,92,.015,.11,iron)
  }
  for(const path of [
    [[153,128],[285,106],[330,111],[486,198],[579,198],[800,104],[1034,198],[1081,245],[1099,334]],
    [[474,192],[505,210],[512,240],[499,276],[461,325]],[[541,199],[552,242],[581,256],[617,264],[668,267]],
    [[671,267],[667,242],[641,172]]
  ])avenue(k,path,path[0][0]===153?17:8.4)
  for(const path of [
    [[541,199],[517,236],[485,277],[480,300]],[[524,258],[573,250],[602,235],[601,216]],
    [[490,249],[517,234],[557,218],[641,178]],[[490,249],[493,237]],[[455,312],[480,300],[503,280],[509,265]],
    [[477,267],[496,258],[516,260],[534,261],[557,258],[581,256]],[[581,256],[601,216],[636,181]],
    [[601,216],[618,210]],[[671,267],[638,255],[595,253],[565,244]]
  ])avenue(k,path,4.3,true)
}

export function build(k){
  bridges(k)
  lakeside(k)
  tsinghua(k)
  peking(k)
  south(k)
  square(k)
  // Append, never re-index the original 23 Shenzhen links.
  function view(name,x,z,h,X,Z,y,note){
    const at=(u,v,t)=>[u*S,k.h(u*S,v*S)+t,v*S]
    k.stop(name,at(x,z,h),at(X,Z,y),note)
  }
  view('深圳大学城 · 三校全景',584,745,424,555,345,0,'隔大沙河看三校，西北是清华，东北是北大，近处是哈工大。可沿春华路、秋实路和彩虹桥往返。')
  view('大学城 · 国际会议中心',481,479,13,453,453,9,'沿弧形立面走向东南侧门厅。西侧春华路向北接清华园区。')
  view('清华深圳国际研究生院 · 南入口',401,344,2.56,398,335,1.9,'从春华路跨河，西侧是 C 楼，东侧是 A、B 楼。')
  view('清华 · C 楼与水畔',312,236,36,357,299,7,'水边成排的是树状光伏架。C 楼沿广场转折，背后是大沙河。')
  view('清华 · 信息大楼',331.6,290.15,1.81,252,209,34,'从亲水平台望向信息大楼。题字墙和窗格之间是内凹的玻璃连廊，往西通向荷园。')
  view('清华 · 荷园与田径场',241,350,56,202,255,7,'从球场向北望荷园食堂和五栋公寓。')
  view('清华 · 学术长廊',329.55,185.66,1.77,375,213.3,2.81,'沿长廊向东南可至海洋大楼，向西通信息大楼。')
  view('清华 · 海洋大楼',459,294,26,473,243,26,'白色山墙上分布着圆窗，条状露台朝向大学城中心区。')
  view('大学城 · 联合广场',546,212,51,520,260,8,'图书馆桥廊横跨大沙河。沿北岸向东到秋实路。')
  view('北大深圳研究生院 · 秋实路',680,271,1.76,684,261,2.25,'从南岸经秋实路跨河，向东沿河走到国际法学院。')
  view('北大 · 国际法学院',714,250,1.83,713,233,6.8,'朝河岸敞开的庭院穿过架空连廊，与教学区相接。')
  view('北大 · 教学楼与校友林',814,265,54,791,182,6,'教学楼沿丽水路折转，校友林内步道通往镜湖。')
  view('北大 · 镜湖',894,264.95,1.83,894,226,4.6,'隔湖看健身中心，身后是学生活动中心和燕园生活区。')
  view('北大 · 燕园和运动场',1041,331,72,962,254,1,'向西可见燕园餐厅、学生宿舍和镜湖，南侧沿岸步道接彩虹桥。')
  view('大沙河 · 彩虹桥',834.4,344,2.65,852,300,3.8,'步行过桥通往北大生活区。桥拱、桥面材质与栏杆为估绘。')
  view('大学城 · 体育中心',841,603,113,923,539,1,'从西南侧俯瞰体育场、羽毛球馆、游泳馆和网球场。')
  view('清华 · 国际一期',970,659,92,1041,589,21,'体育中心以东为国际一期，北面是哈工大重点实验室集群。')
  view('清华 · 能源环境大楼',617,524,43,570,469,40,'从春华路看能源环境大楼，塔楼西北侧为北大汇丰商学院。')
  business(k)
}
