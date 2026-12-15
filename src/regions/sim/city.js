// Neighbourhood geometry simplified from © OpenStreetMap contributors (ODbL)
// via OpenFreeMap. Heights, landscape detail and facade treatments are estimates.
const roadGrey = '#646968', chalk = '#e0ded1'
const east = [[-1270,230],[-590,230],[-344,229],[-120,233],[-65,234],[0,239],[128,253],[195,261],[332,283],[590,325],[675,340],[1270,433]]
const west = [[-1270,-207],[-862,-211],[-590,-213],[-344,-214],[-120,-218],[112,-220],[194,-218],[281,-214],[332,-210],[590,-176],[781,-146],[1270,-73]]
const north = [[-1270,-467],[-901,-406],[-716,-384],[-580,-372],[-361,-355],[-214,-344],[229,-344],[580,-342],[1270,-340]]
const south = [[-1270,156],[-860,223],[-720,254],[-580,285],[-446,315],[-336,327],[-210,331],[283,332],[580,334],[1270,334]]
const mix = (a,b,t) => a+(b-a)*t
const tau = Math.PI*2

// Evaluate curved road edges and strips in a common station coordinate.
function street(k,path,horizontal,halfMedian,lanes,sections,step,rnd){
  const pt=(s,offset=0)=>{
    let i=1
    while(i<path.length-1 && path[i][0]<s) i++
    const [a,u]=path[i-1],[b,v]=path[i], cross=mix(u,v,(s-a)/(b-a))+offset
    return horizontal ? [s,cross] : [cross,s]
  }
  const route=(a,b,q=0)=>[pt(a,q),...path.filter(([s])=>s>a && s<b).map(([s])=>pt(s,q)),pt(b,q)]
  const half=lanes*3.55+halfMedian, major=lanes===3
  const p=route(path[0][0],path[path.length-1][0])
  k.road(p,half*2+15,'#bbb5a9',.034)
  if(major) k.road(p,half*2+7,'#738248',.038)
  if(major) k.road(p,half*2+.56,'#bfbeb1',.041)
  k.road(p,half*2,roadGrey,.045)
  for(const [a,b] of sections){
    if(major) k.road(route(a,b),halfMedian*2+.44,'#c7c5b7',.055)
    k.road(route(a,b),halfMedian*2,major?'#637e3d':'#788d4c',.063)
    for(const dir of [-1,1]){
      const q=dir*(half+1.9)
      if(!horizontal) k.road(route(a,b,dir*(half-.34)),.15,chalk,.054)
      if(major) k.road(route(a,b,dir*(halfMedian+.56)),.14,'#e1c273',.054)
      const spacing = b<-350||a>350 ? step*2 : step
      for(let s=a+5;s<b-3;s+=spacing) {
        const [x,z]=pt(s,q)
        k.tree(x,z,7+rnd()*3,horizontal&&rnd()<.3?'pine':'leaf')
      }
      for(let s=a+9;s<b;s+=horizontal?154:major?55:78) k.lamp(...pt(s,dir*(half+.56)),major?9.5:7.6)
      for(let lane=1;lane<lanes;lane++){
        const d=dir*(halfMedian+lane*3.55)
        for(let s=a+3;s<b-5;s+=major?16:24) if(Math.abs(s)<350)
          k.road([pt(s,d),pt(s+4.8,d)],.15,chalk,.054)
      }
    }
    if(major) for(let s=a+6;s<b-5;s+=17)
      k.tree(...pt(s),4.6+rnd()*1.5,'pine')
  }
  // Keep the avenue continuous as detailed road markings give way to the
  // distant skyline. Use wider spacing for the outermost avenue trees.
  for(const [a,b] of [[path[0][0],sections[0][0]],[sections.at(-1)[1],path.at(-1)[0]]]) {
    k.road(route(a,b),2*halfMedian,'#788d4c',.063)
    for (let t=Math.max(-815,a)+16;t<Math.min(b,818);t+=36) {
      for (const dir of [-1,1]) {
        const [x,z]=pt(t,dir*(half+2))
        if(Math.max(Math.abs(x),Math.abs(z))<825) k.tree(x,z,8.5+dir*Math.sin(t),t%3?'leaf':'pine')
      }
    }
  }
  return pt
}

function marker(k,x,z,yaw,title){
  const y=k.h(x,z)
  k.cyl(x,y+1.74,z,.055,.09,3.48,'#737d80',8)
  k.box(x,y+3.23,z,3.22,.84,.12,'#e1e2d9',yaw)
  for(const sign of [-1,1]) k.sign(title,x+Math.sin(yaw)*.073*sign,y+3.23,z+Math.cos(yaw)*.073*sign,
    3.13,.77,yaw+(sign===1?0:Math.PI),'#ffffff','#205b8d')
  k.block(x,z,.22,.22,y,y+3.65)
}

export function sedan(k,p,s,dir,d,paint){
  const [x,z]=p(s,dir*d), [xx,zz]=p(s+1,dir*d), yaw=Math.atan2(xx-x,zz-z)+(dir>0?Math.PI:0)
  const y=k.h(x,z)+.055, cos=Math.cos(yaw), sin=Math.sin(yaw)
  const at=(u,h,v)=>[x+cos*u+sin*v,y+h,z+cos*v-sin*u]
  const part=(u,h,v,w,t,l,c)=>k.box(...at(u,h,v),w,t,l,c,yaw)
  part(0,.54,0,1.81,.59,4.52,paint)
  part(0,.84,0,1.76,.14,4.28,paint)
  part(0,1.08,-.14,1.65,.43,2.77,'#394d59')
  part(0,1.31,-.13,1.6,.09,2.44,paint)
  part(0,1.09,-.24,1.675,.43,.115,paint)
  part(0,.44,2.27,.85,.23,.04,'#27353e')
  for(const i of [-1,1]){
    k.beam(at(-.96,.31,i*1.43),at(.96,.31,i*1.43),.31,'#282d34',10)
    k.beam(at(-.97,.31,i*1.43),at(.97,.31,i*1.43),.17,'#bcbebf',10)
    part(i*.64,.65,2.27,.43,.16,.03,'#e8e8d9')
    part(i*.64,.65,-2.27,.44,.17,.03,'#af4639')
    part(i*.93,1,.77,.24,.1,.14,paint)
  }
  k.block(x,z,1.94,4.56,y-.2,y+1.4,yaw)
}

function neighbourhood(k,rnd){
  // West and south street elevations. Each footprint is independent, including
  // the low bar between the two matching office towers on the west side.
  const buildings=[
    [-267,-70,32,35,17,1],[-259,-11,17,80,5,1],[-268,47,33,34,15,1],
    [-333,-77,46,12,9,1],[-324,48,38,12,9,1],[-350,110,45,13,16],
    [-284,149,58,15,22],[-279,228,60,15,24],[-284,290,40,15,19],
    [-155,371,29,11,7],[-83,369,29,11,7],[-22,372,29,11,7],
    [-113,397,29,11,9],[-52,400,29,11,9],[-148,431,39,12,11],[-15,432,38,11,11],
    [-76,462,51,13,17],[-25,486,44,13,17],[-127,486,44,13,17],
    [69,378,34,31,20,1],[134,378,34,31,21,1],[199,378,34,31,20,1],
    [50,430,36,14,9],[92,428,36,14,9],[132,427,36,14,9],
    [53,459,36,14,11],[95,459,36,14,11],[138,459,36,14,11],
    [58,487,36,14,11],[101,487,36,14,11],[143,487,36,14,11],
    [181,424,45,14,14],[186,454,44,13,14],[190,483,44,13,14],[233,446,13,33,16]
  ]
  const warm=['#c7bca9','#e1d7c6','#cec2ad','#d5d1c7']
  for(const [x,z,w,d,n,office] of buildings){
    const base=k.h(x,z), h=n*(office?3.9:3.1)+1.4, top=base+h
    const wall=office?'#d8d8d2':warm[Math.floor(rnd()*4)]
    const pane=office?'#607786':'#697c83', trim=office?'#a1aeb3':'#ab9b88'
    k.box(x,base+h*.5-.52,z,w,h+1.04,d,wall)
    k.block(x,z,w+.8,d+.8,base-1.2,top+1.8)
    k.box(x,base+1.38,z,w+.56,4.5,d+.56,trim)
    k.box(x,top-.12,z,w+.7,.48,d+.7,wall)
    k.box(x,top+.13,z,w-1,.17,d-1,'#939896')
    k.box(x,top+1.28,z,w*.32,2.25,d*.44,wall)
    k.box(x,top+2.42,z,w*.32+.5,.18,d*.44+.5,trim)
    k.road([[x-w*.5-2,z],[x+w*.5+2,z]],d+4,'#aaa799',.028)
    for(const dir of [-1,1]){
      const yf=base+h/2+1.3, edge=z+dir*(d/2+.1)
      const az=dir===1?0:Math.PI
      if(!(dir<0 && z>350 && z<390 || office && x<0 && z<110)) {
        const strips=w<24?3:5
        for(let j=0;j<strips;j++) k.box(x+w*((j+.5)/strips-.5)*.8,yf,edge,w*.51/strips,h-4,.24,pane)
        for(let j=3;j<n-1;j+=3)
          k.box(x,base+h*j/n,edge,w-.8,1.08,.38,wall)
      } else {
        k.windows(x,yf,edge,w-3,h-4,Math.max(3,Math.round((w-3)/3.8)),n-1,az,pane,office?.74:.59,office?.77:.58)
      }
      for(const size of [-1,1]){
        k.box(x+size*(w/2-.65),yf,edge,1.24,h-3,.46,trim)
        if(office) k.box(x+size*w*.24,yf,edge,.43,h-3,.55,wall)
      }
      if(z<400 && (x<0 && z<300 || dir<0)) {
        k.windows(x,base+1.84,z+dir*(d/2+.39),w-1,2.82,Math.ceil(w/4),1,az,'#384a53',.91,.89)
      } else {
        k.box(x,base+1.66,z+dir*(d/2+.27),w*.88,2.34,.32,'#637580')
      }
      const end=x+dir*(w/2+.1)
      if(office && x<0 && dir>0)
        k.windows(end,yf,z,d-3,h-4,Math.floor(d/3.3),n-1,dir*Math.PI/2,pane,.7,.74)
      else k.box(end,yf,z,.3,h-3,2.5,'#86969a')
    }
    if(n>11) k.road([[x-w*.56,z-d*.5-4],[x+w*.56,z-d*.5-4]],4.7,'#888884',.033)
  }
  // Bands of contrasting glazing give distant blocks a readable rhythm.
  for(const [x,z,w,d,h] of [
    [-424,127,45,19,64],[-455,201,40,21,67],[-390,208,46,19,71],[-377,275,37,18,57],
    [-428,-62,43,23,48],[-501,-102,36,22,57],[-470,-157,48,27,42],
    [395,421,41,20,56],[450,421,41,20,66],[507,421,41,20,70],
    [412,491,34,19,80],[474,491,34,19,87],[533,491,34,19,87],
    [501,-448,43,19,57],[432,-448,43,19,63],[357,-448,43,19,57]
  ]){
    const y=k.h(x,z)
    k.box(x,y+h/2-.5,z,w,h+1,d,'#c5c6bf')
    k.box(x,y+h+1,z,w*.51,2,d*.57,'#a4a9a9')
    k.block(x,z,w+1,d+1,y-1,y+h+2)
    for(const i of [-1,1]){
      for(let j=-2;j<=2;j++) k.box(x+w*j*.185,y+h*.51,z+i*d/2,w*.11,h*.91,.42,'#81929b')
      for(let j=1;j<=6;j++) k.box(x,y+h*j/7,z+i*d/2,w+.4,1.23,.56,'#c3c6c3')
      k.box(x+i*w/2,y+h*.48,z,.6,h*.95,d*.29,'#8997a0')
    }
  }
  for(const points of [
    [[-1270,-150],[-500,39],[-325,80],[-220,104]], [[-500,39],[-552,266],[-525,487],[-477,752],[-510,1270]],
    [[10,332],[26,511],[48,719],[113,1270]], [[-187,511],[26,511]], [[-240,-139],[-240,81]],
    [[-344,-35],[-292,-35],[-292,55]], [[-238,117],[-234,309]],
    [[-179,383],[7,384]], [[-169,414],[4,414]], [[27,406],[254,406]],
    [[35,445],[154,445]], [[38,473],[154,473]], [[155,405],[163,495]]
  ]) k.road(points,5.6,'#888985',.039)
}

function park(k,rnd){
  // Public park path loops and a stylised abstract nebula, facing the boulevard.
  function ring(x,z,r){
    const line=Array.from({length:25},(_,i)=>[x+Math.sin(tau*i/24)*r,z+Math.cos(tau*i/24)*r])
    k.road(line,4.5,'#ccb096',.047)
    k.road([[x-r*.76,z],[x+r*.76,z]],r*1.52,'#d7cbb4',.038)
    const y=k.h(x,z)
    k.cyl(x,y+.28,z,3.6,4,.72,'#b3b0a7',24)
    k.block(x,z,7,7,y-.18,y+9)
    k.ball(x,y+4.75,z,1.34,1.34,1.34,'#ca9660')
    for(let i=0;i<3;i++){
      const a=i*Math.PI/3
      const pt=t=>[x+Math.cos(a)*3.9*Math.cos(t)+Math.sin(a)*1.5*Math.sin(t),
        y+4.72+4.2*Math.sin(t),z+Math.sin(a)*3.9*Math.cos(t)-Math.cos(a)*1.5*Math.sin(t)]
      for(let j=0;j<24;j++) k.beam(pt(j*tau/24),pt((j+1)*tau/24),.135,'#ccd5d8',6)
    }
  }
  ring(392,175,15)
  ring(463,200,21)
  const paths=[
    [[271,147],[296,145],[315,151],[327,162],[340,186],[351,191],[365,188],[378,177]],
    [[287,225],[316,227],[335,223],[357,214],[371,197],[378,174]],
    [[288,253],[313,236],[333,231],[351,232],[367,248],[380,275],[396,284],[416,278],[436,251],[458,246],[490,266],[518,251]],
    [[355,215],[351,231]],[[405,184],[407,198],[417,206],[430,207],[442,198]],
    [[483,189],[505,169],[528,159],[550,158],[579,170]],
    [[398,318],[397,301],[407,282]],[[441,212],[455,237],[458,246]]
  ]
  for(const points of paths) k.road(points,3.5,'#b28972',.04)
  for(const [x,z] of [[315,119],[352,146],[385,225],[340,259],[424,159],[473,147],[510,219],[430,298],[548,185],[321,287],[483,56],[347,-84],[360,-213],[394,-295]]){
    for(let j=0;j<9;j++){
      const u=x+(rnd()-.5)*35,v=z+(rnd()-.5)*33
      if(Math.hypot(u-392,v-175)<23||Math.hypot(u-463,v-200)<29)continue
      const clear=paths.every(path=>path.slice(1).every(([bx,bz],i)=>{
        const [ax,az]=path[i], dx=bx-ax,dz=bz-az
        const t=Math.max(0,Math.min(1,((u-ax)*dx+(v-az)*dz)/(dx*dx+dz*dz)))
        return Math.hypot(u-ax-t*dx,v-az-t*dz)>4.4
      }))
      if(clear) k.tree(u,v,6.8+5*rnd(),rnd()<.42?'pine':'leaf')
    }
  }
  // Farmland and open grass strips north of Chengze Road.
  for(let i=0;i<13;i++){
    const x=-130+i*24
    k.road([[x,-407],[x,-531-Math.min(i,5)*11]],22,['#95a05a','#99a668','#889e52','#a8a95f'][i%4],.012)
  }
}

// Only a distant backdrop. This remains below the sampled terrain and does
// not expand the navigable bounds or the minimap. Continue each boulevard
// along its last surveyed bearing so that it fades out in atmospheric haze.
function horizon(k) {
  const panel=(a,b,w,level,color)=>{
    const dx=b[0]-a[0], dz=b[1]-a[1]
    const scale=.5*w/Math.hypot(dx,dz), u=-dz*scale, v=dx*scale
    k.poly([[a[0]-u,a[1]-v],[a[0]+u,a[1]+v],[b[0]+u,b[1]+v],[b[0]-u,b[1]-v]],level,color)
  }
  // Split into tiles so that fog is evaluated at intermediate distances.
  for(let i=-6;i<6;i++) for(let j=-6;j<6;j++){
    if(i>=-1 && i<1 && j>=-1 && j<1) continue
    const x=i*640, z=(j+.5)*640
    panel([x,z],[x+640,z],640,-1.47,'#829856')
  }
  for(const [road,across,width] of [[north,true,17.4],[south,true,16.2],[east,false,25.3],[west,false,16]]){
    for(const dir of [-1,1]){
      const points=dir===1 ? road : [...road].reverse()
      const [a,u]=points.at(-2), [b,v]=points.at(-1)
      const cross=t=>u+(t-a)*(v-u)/(b-a)
      const point=t=>across?[t,cross(t)]:[cross(t),t]
      let prev=point(dir*800)
      // The sampled roads extend to the terrain edges. Their continuations
      // start slightly underneath to avoid a visible join in the distance.
      for(let d=1120;d<=3680;d+=320){
        const next=point(dir*d)
        panel(prev,next,width+12,-1.39,'#b0ad9f')
        panel(prev,next,width,-1.28,'#6a716c')
        prev=next
      }
    }
  }
}

export function city(k){
  horizon(k)
  let seed=437
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  neighbourhood(k,rnd)
  park(k,rnd)
  const ze=street(k,east,false,2,3,[[-580,-360],[-327,-141],[-99,315],[348,581]],14,rnd)
  const zw=street(k,west,false,.9,2,[[-580,-360],[-328,-141],[-99,87],[119,315],[347,581]],26,rnd)
  street(k,north,true,1.6,2,[[-566,-231],[-198,208],[250,565]],26,rnd)
  street(k,south,true,1,2,[[-564,-227],[-194,-3],[25,262],[306,564]],26,rnd)
  for(const [p,w] of [[ze,12],[zw,7.5]]){
    for(const s of [-135,-105]){
      for(let q=-w+.5;q<w;q+=1.02) k.road([p(s-1.95,q),p(s+1.95,q)],.49,chalk,.064)
    }
  }
  marker(k,...ze(-142,-15.8),-Math.PI/2,'智谷大街')
  marker(k,...zw(-142,10.8),Math.PI/2,'智谷三街')
  const paint=['#d9d9cf','#3a4b60','#aaafb1','#88433c','#424949','#bac3c4']
  const arterialTraffic=[-388,-245,-191,-75,-48,32,94,208,251,385]
  const localTraffic=[-277,-56,34,219]
  arterialTraffic.forEach((s,i)=>
    sedan(k,ze,s,i%2?1:-1,[3.8,7.3,10.8][i%3],paint[i%6]))
  localTraffic.forEach((s,i)=>sedan(k,zw,s,i%2?1:-1,6.22,paint[i]))
  k.stop('松北 · 智谷大街',[274,16,-81],[170,5,-137],
    '从松北科技创新城的林荫道上空望向校园，路网据公开地图定位，树木和街景为近似复原。')
  k.stop('航天公园 · 星云',[424,4.7,208],[392,4.2,175],
    '松北航天公园设有星云雕塑，环形步道参考公开地图，雕塑采用原创造型。')
}
