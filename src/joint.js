// The existing iron gate faces +Z. Coordinates below are metres from its
// centre on X, and stay in the main survey on Z. See docs/中俄联合校园.md.
import {furniture} from './streetscape.js'

const X=-805.5,pi=Math.PI,sides=[-1,1]
const ivory=0xf4ebd6,yellow=0xe7ba63,ochre=0xeac780,brick=0xad5c40
const slate=0x484e4d,red=0x973e34,green=0x23463e,stone=0xaca99f,ink=0x263932

// Retained houses, the five larger teaching / service volumes and the hall.
// The B block across Lianfa Street already has its own surveyed A24 model.
const buildings=[
 [-47,69,40,13,1,'old'],[36,69,24,13,1,'old'],
 [-27,29,25,16,2,'twin'],[22,29,21,16,2,'tower'],
 [-36,-6,34,14,3,'court'],[-36,-41,14,56,3,'link'],[-36,-76,34,14,3,'court'],
 [20,-16,21,53,4,'glass'],[20,-88,21,65,4,'north'],
 [-62,21,11,27,1,'red'],[-62,-18,11,23,1,'old'],[-62,-55,11,26,1,'red'],
 [43,21,10,27,1,'old'],[43,-17,10,29,1,'red'],[43,-56,10,24,1,'old'],
 [43,-91,10,25,1,'red'],[27,-138,25,11,1,'lodge'],
 [-24,-213,40,33,3,'hall'],
 // OSM 338084340 belongs to the museum on Lianfa Street, outside A.
 [-50.4,-111.86,13,37.2,2,'museum'],[-62.56,-99.84,11.35,13,1,'museum'],
 [-39.7,-139.01,11.8,18,2,'museum'],[-20.7,-138,9.73,19.38,1,'museum'],
 [-29.86,-125.21,28,6.2,1,'museum']
]
const crossing=(x,z)=>x<2&&z< -149&&z> -176&&(x> -5||z< -166&&x> -29)
const museum=(x,z)=>z< -92&&z> -152&&x> -69.7&&x<Math.min(-12,-41-z-92)
const museumWalk=(x,z)=>x> -56&&x<= -5&&z> -164&&z<= -152
const A=(x,z)=>x> -71.7&&x<52.5&&z> -151.2&&z<81.5&&
 (z> -86||x> -10||(z> -119&&x> -41+(-z-90)))
const plaza=(x,z)=>x> -46.4&&x< -2&&z> -232&&z< -172
const height=(floors,type)=>type==='hall'?14.6:type==='glass'?16.8:floors*3.64+.96
const ridge=(w,d,type)=>type==='glass'?1.28:Math.min(8,Math.min(w,d)*.265)
const lawns=[[-42,50,21,11],[27.5,50,23,11],[-10,11,5,38],[4,11,4,38],
 [-11,-33,8,39],[-11,-69,7,24],[4,-63,4,68],[4,-112,5,22],[27,-128,35,6],
 [-53,-34,5,44],[34,-42,3,109],[-32,-92,30,9],[-42,-182,6,14],[-6,-182,6,14]]
export function jointPlan(ctx){
 ctx.save();ctx.translate(X,0)
 ctx.fillStyle='#dbd7c7'
 ctx.beginPath()
 for(const [x,z] of [[-71,81],[52,81],[52,-151],[-10,-151],[-10,-119],[-41,-86],[-71,-86]])ctx.lineTo(x,z)
 ctx.closePath();ctx.fill();ctx.fillRect(-46,-232,44,60)
 ctx.fillRect(-5,-174,7,24);ctx.fillRect(-29,-174,31,8)
 ctx.fillRect(-69,-152,57,31);ctx.fillRect(-69,-121,26,29)
 ctx.fillStyle='#98b377'
 for(const [x,z,w,d] of lawns)ctx.fillRect(x-w/2,z-d/2,w,d)
 ctx.lineWidth=1.1;ctx.strokeStyle='#884738'
 for(const [x,z,w,d,,type] of buildings){
  ctx.fillStyle=type==='glass'?'#729e9c':type==='lodge'||type==='museum'?'#648579':'#c2755d'
  ctx.fillRect(x-w/2,z-d/2,w,d);ctx.strokeRect(x-w/2,z-d/2,w,d)
 }
 ctx.fillStyle='#6b914e';ctx.beginPath();ctx.arc(0,53,4,0,2*pi);ctx.fill()
 ctx.restore()
}

// Heights are shared by walking, flight clearance and the radar.
export function jointHeight(x,z){
 x-=X
 if(!A(x,z)&&!plaza(x,z)&&!crossing(x,z)&&!museum(x,z)&&!museumWalk(x,z))return null
 if(Math.abs(x+52)<2.75&&Math.abs(z+130.6)<2.9)return 13.4
 if(x< -56&&x> -63&&Math.abs(z+119)<11)return 8.39
 if(Math.abs(z+149)<.56&&x< -13&&Math.abs(x+52)>2.25)return 2.66
 if(Math.abs(x-27)<2.76&&Math.abs(z+138)<2.76)return 10.94
 if(Math.abs(x-14.8)<2.44&&Math.abs(z-37.5)<2.45)return 15.57
 if(Math.abs(x-25)<6.8&&Math.abs(z-38.07)<1.42)return 7.65
 if(Math.abs(x+10)<3.7&&Math.abs(z-42.3)<.64)return 1.9
 for(const [cx,cz,w,d,n,k] of buildings){
  if(Math.abs(x-cx)<w*.5+.29&&Math.abs(z-cz)<d*.5+.29)return height(n,k)+ridge(w,d,k)+.48
 }
 if(Math.abs(z-76.5)<2.26){
  if(Math.abs(x)<14.55)return 11
  if(Math.abs(Math.abs(x)-23.5)<2.18)return 8
 }
 if(Math.hypot(x,z-53)<3.5)return 9

 if(z> -196.5&&z< -191.8&&Math.abs(x+24)<10.6)return 1.86
 return .14
}

export function jointCampus(T,root,nav,{probe,intensity,winter,blueHour}){
 const old=root.children.find(q=>q.userData.label==='中俄联合校园院落'||q.name==='中俄联合校园院落')
 if(old)root.remove(old)
 // Discard only the old window inserts on this parcel. The same instance
 // buffers also serve dormitories elsewhere on campus.
 const matrix=new T.Matrix4()
 const wells=new Map()
 for(const o of root.children){
  if(!o.isInstancedMesh)continue
  const tree=o.userData.treeStyle!==undefined
  if(!tree&&!o.name.startsWith('窗框·dorm·'))continue
  let n=0
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,matrix)
   const e=matrix.elements,x=e[12]-X,z=e[14]
   if(x> -72&&x<53&&z> -152&&z<82){
    if(!tree)continue
    // Remove trees embedded in new eaves, the entry sightline and the
    // continuous footpath. Each retained tree gets just one iron grate.
    if(buildings.some(([cx,cz,w,d])=>Math.abs(x-cx)<w/2+2.9&&Math.abs(z-cz)<d/2+3))continue
    if(jointHeight(e[12],z)>1||Math.abs(x)<5||z>36&&z<56&&x> -37&&x<18)continue
    if(A(x,z))wells.set(x+','+z,[x,z])
   }
   if(n!==i)o.setMatrixAt(n,matrix)
   n++
  }
  if(n!==o.count){o.count=n;o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere()}
 }
 const group=new T.Group()
 group.name='中俄联合校园 · 花园街'
 root.add(group)
 const shell=furniture(T,group),details=furniture(T,group),masonry=furniture(T,group)
 const local=(kit,x=0,z=0,a=0)=>kit.frame(X+x,z,a,0)
 const base=local(shell),fine=local(details),ground=furniture(T,group),paving=local(ground)
 const panes=furniture(T,group),glass=local(panes)
 const {box,rod,pole}=base
 const pos=[],col=[],pigment=new T.Color()
 function tri(a,b,c,color){
  pos.push(...a,...b,...c)
  pigment.set(color)
  for(let j=0;j<3;j++)pigment.toArray(col,col.length)
 }
 function panel(a,b,c,d,tone){tri(a,b,c,tone);tri(c,d,a,tone)}
 function gable(f,w,d,h,r,wall,top=red){
  const P=f.xyz
  for(const s of sides){
   const a=P(-w/2-.24,h,s*(d/2+.32)),b=P(w/2+.24,h,s*(d/2+.32))
   const u=P(-w/2-.24,h+r,0),v=P(w/2+.24,h+r,0)
   panel(a,b,v,u,top)
   f.rod([-w/2-.24,h,s*(d/2+.32)],[w/2+.24,h,s*(d/2+.32)],.092,green)
   const x=s*w/2
   tri(P(x,h,-d/2),P(x,h,d/2),P(x,h+r,0),wall)
   for(const j of sides)f.rod([x+s*.1,h+r,0],[x+s*.1,h,j*(d/2+.3)],.145,ivory)
   f.box(x+s*.034,h+r*.34,0,.08,r*.39,1.02,green)
  }
  f.rod([-w/2-.27,h+r,0],[w/2+.27,h+r,0],.094,top)
 }
 function frame(x,z,a=0){
  const f=local(shell,x,z,a),c=Math.cos(a),s=Math.sin(a)
  f.xyz=(u,y,v)=>[X+x+c*u+s*v,y,z+c*v-s*u]
  return f
 }
 function arch(f,x,y,z,r,color){
  let prev=[x-r,y,z]
  for(let j=1;j<=12;j++){
   const t=pi*j/12,next=[x-r*Math.cos(t),y+r*Math.sin(t),z]
   f.rod(prev,next,.095,color)
   tri(f.xyz(x,y,z),f.xyz(...prev),f.xyz(...next),0x355060)
   prev=next
  }
 }
 function windows(x,z,a,w,h,n,k,entrance){
  const f=frame(x,z,a),p=local(details,x,z,a),old=n===1,loft=k==='hall',high=k==='glass'||loft
  const pane=local(panes,x,z,a)
  const row=old?3.34:high?4.03:3.08,count=2*Math.floor(w/row/2)+1,pitch=(w-1.65)/count
  const wall=k==='red'?0xca7556:ivory
  const layers=loft?1:n
  for(let j=0;j<count;j++){
   const u=(j-(count-1)/2)*pitch
   const width=Math.min(pitch*.61,old?1.37:high?2.2:1.72)
   const port=entrance&&Math.abs(u)<(high?pitch*1.35:.1)
   const tall=high&&(!port||loft)
   if(high||j===0||j===count-1)f.box(u-pitch/2+.1,h*.5,0,.37,h-.29,.27,wall)
   for(let i=0;i<layers;i++){
    const entry=port&&i===0
    const bottom=entry?.61:1.17+i*(h-.79)/layers
    const lens=loft?9.02:entry?2.82:old?2.3:high?2.83:2.17
    const cy=bottom+lens/2
    const c=entry?green:[0x415865,0x344753,0x546873,0x384e57][(i*7+j*3)%4]
    f.box(u,cy,.036,width+.23,lens+.23,.14,wall)
    f.box(u,cy,.109,width+.06,lens+.06,.093,green)
    pane.box(u,cy,.154,width-.11,lens-.105,.04,c)
    p.box(u,cy,.198,.065,lens,.066,green)
    p.box(u,bottom+lens*.72,.202,width,.071,.06,green)
    p.box(u,bottom-.102,.12,width+.44,.14,.39,stone)
    if(entry||loft||tall&&i===layers-1)arch(f,u,bottom+lens,.18,width*.49,wall)
    else if(old||i===layers-1){
     p.box(u,bottom+lens+.175,.084,width+.52,.125,.25,wall)
     p.box(u,bottom+lens+.29,.085,width+.31,.12,.19,wall)
    }
    if(loft){
     for(let y=bottom+1;y<bottom+lens-.1;y+=1.18)p.box(u,y,.201,width,.06,.07,green)
    }
   }
  }
  if(!entrance)return
  const width=loft?20:high?11:old?2.72:5.2
  for(let i=0;i<4;i++)f.box(0,.201+i*.12,.19+(3-i)*.29,width,.174,.61+(3-i)*.58,stone)
  if(!loft){
   f.box(0,3.63,.793,width,.156,1.86,green)
   for(const s of sides)f.pole(s*(width/2-.19),1.981,1.493,.056,3.22,green)
  }
 }


 // Rear and side elevations use the same bay rhythm, with a deep entrance
 // reveal only on the side facing the pedestrian route.
 for(const [x,z,w,d,n,k] of buildings){
  const h=height(n,k),r=ridge(w,d,k)
  const wall=k==='red'?brick:k==='north'?0xd7c4a0:n===1?yellow:ochre
  const long=d>w,f=frame(x,z,long?pi/2:0),width=long?d:w,depth=long?w:d
  const trim=k==='red'?0xc0704f:ivory
  local(masonry,x,z).box(0,h/2,0,w,h,d,wall)
  box(x,.417,z,w+.29,.7,d+.29,0x8a8379)
  for(let i=1;i<n;i++)if(k!=='hall')box(x,.686+(h-.72)*i/n,z,w+.21,.163,d+.21,trim)
  box(x,h-.21,z,w+.41,.26,d+.41,trim)
  box(x,h+.013,z,w+.59,.14,d+.59,green)
  for(const s of sides){
   windows(x,z+s*d/2,s===1?0:pi,w,h,n,k,s===1&&!long||s===1&&k==='glass')
   windows(x+s*w/2,z,s*pi/2,d,h,n,k,long&&s*x<0)
   for(const t of sides){
    const u=x+s*(w/2-.25),v=z+t*(d/2-.25)
    box(u,h/2,v,.77,h-.32,.77,trim)
    for(let j=1;j<h-.55;j+=.84)fine.box(u,j,v,.92,.324,.92,trim)
    fine.pole(u-s*.49,h/2,v+t*.37,.065,h-.6,green)
   }
  }
  if(k==='museum'){
   const u=width*.27
   f.box(u,h+r-.31,.78,1.16,3.16,.88,yellow)
   f.box(u,h+r+1.3,.78,1.3,.21,1.06,green)
   f.box(u,h+r+1.55,.78,1.04,.29,.79,brick)
  }
  if(k==='glass'){
   // High windows, recessed top storey and longitudinal rooflight.
   box(x,h+.1,z,w-.2,.28,d-.2,0x817b71)
   box(x,h+.59,z,4.3,.92,d*.7,0x698d8b)
   for(let j=-17;j<=17;j+=2)fine.box(x,h+1.07,z+j,4.46,.095,.1,0xd0d5c3)
   for(const t of sides){
    box(x+t*(w/2+.28),h-2,z,w*.014,3.53,d-.22,0x34444a)
    for(let v=-d/2+.4;v<d/2;v+=.59)fine.box(x+t*(w/2+.43),h-2,z+v,.23,3.61,.121,0x9e7f56)
   }
   for(let u=-4;u<=4;u+=2){
    glass.box(x+u,4.39,z+d/2+.369,1.945,7.62,.25,0x476879)
    fine.box(x+u,4.39,z+d/2+.528,.084,7.63,.092,slate)
   }
   box(x,3.57,z+d/2+1.17,11.1,.213,2.89,ink)
  }else{
   const color=k==='lodge'||k==='museum'?green:k==='red'&&z<0?slate:red
   gable(f,width,depth,h,r,wall,color)
   for(let j=-width/2+.49;j<width/2;j+=.84)
    for(const s of sides)f.rod([j,h+.03,s*(depth/2+.32)],[j,h+r+.03,0],.028,color===red?0xb15a4c:0x55635c)
   if(n>1&&k!=='hall'){
    for(const t of sides){
     const count=k==='twin'?3:Math.floor(width/5.8)
     for(let j=0;j<count;j++){
      const u=(j-(count-1)/2)*width/(count+1),v=t*depth*.386
      f.box(u,h+.89,v-t*.92,1.93,1.71,2.16,ivory)
      f.box(u,h+.977,v+t*.201,1.17,1.16,.128,green)
      f.box(u,h+.977,v+t*.282,.08,1.14,.064,ivory)
      f.box(u,h+1.734,v-t*.84,2.25,.121,2.68,red)
      for(let l=0;l<8;l++){
       const P=j=>[u+Math.cos(j*pi/8)*1.06,h+1.655+Math.sin(j*pi/8)*.695,v+t*.324]
       f.rod(P(l),P(l+1),.12,ivory)
       tri(f.xyz(u,h+1.65,v+t*.278),f.xyz(...P(l)),f.xyz(...P(l+1)),0x314641)
      }
     }
    }
   }
   if(n===1||k==='twin')for(const a of [-.31,.24]){
    const u=a*width
    f.box(u,h+r-.24,.8,.77,2.67,.87,wall)
    f.box(u,h+r+1.06,.8,.89,.16,.99,slate)
   }
  }
 }
 // Two distinct pavilions: a steep red cap above a glazed green porch,
 // and a low green belvedere at the end of the garden.
 for(const [u,v,b,y,r] of [[14.8,37.5,4.54,10.5,4.26],[27,-138,5.06,8.49,1.72]]){
  box(u,y/2,v,b,y,b,ochre)
  box(u,y-1.55,v,b+.12,2.42,b+.12,green)
  box(u,.54,v,b+.23,.86,b+.23,stone)
  for(const h of [1.04,4.1,y-2.81])box(u,h,v,b+.28,.19,b+.28,ivory)
  if(u===14.8)for(const i of [-1,0,1]){
   const x=u+i*1.09
   for(const h of [2.55,5.76]){
    box(x,h,v+b*.5+.047,.985,2.28,.189,ivory)
    box(x,h,v+b*.5+.151,.81,2.116,.112,green)
    glass.box(x,h,v+b*.5+.232,.68,1.947,.066,0x486172)
    fine.box(x,h+.37,v+b*.5+.28,.71,.064,.068,green)
   }
  }
  for(const s of sides){
   for(let j=-2;j<=2;j++){
    glass.box(u+j*.795,y-1.55,v+s*(b/2+.076),.64,1.961,.06,0x58767a)
    glass.box(u+s*(b/2+.076),y-1.55,v+j*.795,.06,1.961,.64,0x58767a)
   }
  }
  box(u,y-.024,v,b+.85,.35,b+.85,ivory)
  for(let j=0;j<4;j++){
   const P=i=>[X+u+(b+.99)*[1,1,-1,-1][i%4]/2,y+.158,v+(b+.99)*[1,-1,-1,1][i%4]/2]
   tri(P(j),P(j+1),[X+u,y+r,v],u===27?green:red)
  }
  pole(u,y+r+.34,v,.048,.924,slate)
 }
 // Deep timber veranda and a band of transoms.
 box(25,4.03,38.07,13.1,6.72,2.31,green)
 for(const y of [2.36,5.83])for(let j=-6;j<=6;j++){
  glass.box(25+j*.969,y,39.25,.807,2.32,.11,0x4d666f)
  fine.box(25+j*.969,y+.37,39.34,.807,.066,.073,ivory)
 }
 for(const y of [.68,4.12,7.422])box(25,y,38.15,13.73,.22,2.86,y<1?stone:green)
 for(const x of [-34.9,-19.1]){
  const f=frame(x,37.38,pi/2),pane=local(panes,x,37.38,pi/2)
  f.box(0,4.22,0,1.48,7.95,5.91,ochre)
  gable(f,1.48,5.91,8.08,2.19,ivory)
  for(const v of [-1.73,0,1.73]){
   f.box(-.8,4.38,v,.15,5.657,1.22,green)
   pane.box(-.91,4.38,v,.06,5.557,.91,0x4e6b73)
   for(let i=0;i<4;i++)f.box(-.98,2.5+i*1.3,v,.095,.063,.98,ivory)
  }
 }
 // Lianfa Street 1, looking inward (+Z). The timber portal stands on
 // its own in front of the square stair tower. See the two walk reports.
 {
  const f=frame(-52,-149,pi)
  const pine=0x234d48,oak=0x432e24,gold=0xf4ce82
  const tower=frame(-52,-130.6,pi)
  tower.box(0,5.5,0,5.1,11,5.25,yellow)
  tower.box(0,1,0,5.38,1.86,5.53,0x81796f)
  tower.box(0,10,0,5.32,1.68,5.42,pine)
  tower.box(0,10.97,0,6.2,.29,6.35,green)
  gable(tower,5.4,5.86,11.1,1.87,ochre,green)
  for(let j=-2;j<=2;j++){
   tower.box(j*.88,9.99,2.736,.73,1.18,.09,0x344756)
   if(Math.abs(j)<2){
    tower.box(j*1.11,6.72,2.73,.91,3.85,.23,ivory)
    tower.box(j*1.11,6.72,2.85,.724,3.64,.11,pine)
    for(let k=-2;k<=2;k++)tower.box(j*1.11,6.72+k*.69,2.93,.608,.61,.081,0x536e75)
   }
  }
  tower.box(0,2.7,2.94,3.32,3.27,.34,pine)
  for(const s of sides)tower.box(s*.686,2.73,3.15,1.16,2.61,.11,0x425963)
  for(let j=0;j<7;j++)tower.box(0,.212+j*.151,4.08-j*.176,4.3,.17,2.61-j*.352,stone)
  // Glazed projection at the side of the older facade.
  box(-59.81,3.67,-118.68,5.96,6.72,20.32,pine)
  for(const y of [2.39,5.45]){
   for(let j=-2;j<=2;j++)glass.box(-59.81+j*1.074,y,-128.91,.92,2.48,.18,0x496972)
   for(let j=0;j<16;j++)glass.box(-62.84,y,-128+j*1.237,.138,2.48,1.12,0x49646a)
   box(-59.81,y+1.44,-118.68,6.53,.19,20.76,green)
  }
  gable(frame(-59.81,-118.68,pi/2),20.62,6.07,7.09,1.19,green,green)
  // Larch gate, open leaves with crossed braces and two lamps.
  gable(frame(-52,-149,pi/2),2.16,6.86,4.05,2.51,pine,green)
  f.box(0,4,0,7.33,.31,2.52,pine)
  f.box(0,3.81,1.312,5.14,.862,.181,oak)
  f.sign('南岗博物馆',0,3.8,1.418,3.66,.613,gold)
  f.box(0,5.23,1.175,.204,2.37,.2,pine)
  for(const s of sides){
   f.rod([0,4.16,1.178],[s*1.76,5.14,1.178],.098,pine)
   f.box(s*2.71,2.17,0,1.11,3.78,1.99,pine)
   for(let j=0;j<15;j++)f.box(s*2.71,.47+j*.23,1.007,1.18,.192,.06,green)
   f.box(s*2.71,1.85,1.059,.76,.978,.066,s<0?0x215d52:0x286386)
   f.box(s*2.71,2.93,1.172,.323,.482,.287,0xffedb8)
   f.box(s*2.71,3.19,1.172,.46,.088,.46,ink)
   const door=f.shift(s*2.17,-.69,s*pi*.47)
   door.box(1.055*s,1.739,0,2.16,2.894,.138,pine)
   for(const t of sides)door.rod([0,1.74+t*1.35,.092],[s*2.1,1.74-t*1.35,.092],.085,green)
  }
  f.sign('免费开放',-2.71,1.96,1.101,.69,.167,ivory)
  f.sign('No Charge',-2.71,1.727,1.101,.68,.104,ivory)
  for(const [a,b] of [[-69.3,-55.21],[-48.79,-12.63]]){
   box((a+b)/2,.62,-149,b-a,.96,.59,yellow)
   box((a+b)/2,1.116,-149,b-a,.126,.71,stone)
   for(let u=a;u<b;u+=.174)box(u,1.77,-149,.114,1.26,.14,pine)
   box((a+b)/2,2.18,-149,b-a,.126,.2,pine)
  }
  paving.box(-52,.033,-140.5,8,.212,23,0xb9b4a8)
  paving.box(-52,.033,-154.15,8,.212,4.3,0xb9b4a8)
  for(let j=0;j<2;j++)f.box(0,.168+j*.09,1.7-j*.21,6.93,.126,1.25-j*.42,stone)
 }
 // Flagstone court, tree ring and branch paths.
 for(const [x,z,w,d] of [[-9.5,2,122,159],[20.5,-114.45,62,73.7],[-24.4,-90.04,27.6,24],[-24,-201.93,44.8,59.8]]){
  paving.box(x,.033,z,w,.212,d,0xb9b6ac)
 }
 box(-1.5,.033,-158.65,7,.212,14.7,0x777979)
 paving.box(-13.5,.033,-169,31,.212,6,0xb9b6ac)
 paving.box(0,.033,-174,4,.212,4,0xb9b6ac)
 for(let j=0;j<12;j++)fine.box(-1.5,.15,-152.55-j*1.13,4.56,.017,.48,0xe4dcc6)
 for(const [x,z,w,d] of lawns){
  box(x,.156,z,w+.45,.076,d+.45,0xd5d0bc)
  paving.box(x,.207,z,w,.061,d,0x6f9144)
 }
 // Retain the tree centres on either side of A24's Lianfa Street
 // entrance. The model's planting row lies on a strip of paved ground.
 for(const s of sides)for(let j=0;j<5;j++){
  const u=7.33+6.45*j
  if(Math.abs(u-18)>2.25)wells.set('B'+s+':'+j,[-669.12-X+s*u,-206.73])
 }
 // A low-contrast slab pattern is projected in metres so that separate
 // paths keep their joints aligned. Filter joints at grazing angles.
 const stonework=ground.finish()
 stonework.customProgramCacheKey=()=> 'jointPaving'
 stonework.onBeforeCompile=shader=>{
  shader.uniforms.yardSnow=winter
  shader.vertexShader='varying vec3 yardP;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    yardP=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
    #include <project_vertex>`)
  shader.fragmentShader='uniform float yardSnow; varying vec3 yardP;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 q=(yardP.xz+vec2(805.5,-53.))/vec2(.74,.49);
    vec2 aa=max(fwidth(q),vec2(.001));
    vec2 seam=abs(fract(q+.5)-.5);
    vec2 lines=(1.-smoothstep(vec2(.003),vec2(.009)+aa*.4,seam))*(1.-smoothstep(vec2(.016),vec2(.28),aa));
    float grain=fract(52.982*fract(dot(floor(q),vec2(.06711056,.00583715))))-.5;
    float lawn=step(.19,yardP.y);
    float hue=sin(q.x*1.8+sin(q.y*.69))*sin(q.y*.48);
    float fade=1.-smoothstep(.17,.76,max(aa.x,aa.y));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.75,.8,.83),yardSnow*mix(.37,.91,lawn));
    diffuseColor.rgb*=1.+fade*mix(.076*grain-.164*max(lines.x,lines.y),.13*hue+.11*grain,lawn);
    diffuseColor.rgb*=1.-.26*(1.-smoothstep(3.19,3.87,length(yardP.xz+vec2(805.5,-53.))));
  `)
 }
 for(let j=-73;j<40;j++){
  fine.box(-2.1,.147,1+j*2,4.87,.012,.022,0x8b877f)
 }
 for(let j=-4;j<=4;j++)fine.box(-2.1+j*.56,.146,-34,.017,.008,221,0x99958d)
 for(const [x,z,r] of [[0,53,3.31],[-20,-40,1.92],[-11,-95,2.97]]){
  base.object('post',x,.25,z,r,.302,r,stone)
  base.object('post',x,.421,z,r+.13,.124,r+.13,0xddd9cd)
  base.object('post',x,.494,z,r-.25,.075,r-.25,0x63523c)
 }
 for(const s of sides){
  // The public entrance has an iron centre gate. The two passages beside
  // it stay clear for pedestrians, including navigation through the wall.
  const x=s*18
  for(const z of [75.1,77.88]){
   for(const j of [-1,1])box(x+j*2.91,2.27,z,.294,4.37,.25,green)
   box(x,4.41,z,6.13,.23,.22,green)
  }
  box(x,4.64,76.5,6.28,.218,3.55,slate)
  for(const [k,h] of [[12.5,11],[23.5,8]]){
   for(let j=.88;j<h-.1;j+=.214)fine.box(s*k,j,78.32,3.37,.024,.055,0x75392b)
   for(const u of [-.48,0,.48])fine.box(s*k+u,4.97,78.676,.083,4.09,.102,green)
   for(let j=0;j<3;j++)box(s*k,h-.53+j*.187,76.5,3.74-.18*j,.133,3.95-.18*j,brick)
  }
 }
 // A central flowerbed separates two walking lanes.
 for(let n=-10;n<=10;n++){
  base.object('leaf',-2,.42,12+n*.66,.93,.344,.56,0x4d7133)
  fine.object('leaf',-2+.24*Math.sin(n),.656,12+n*.66,.54,.19,.37,n%3?0xb52d2d:0xdc6548)
 }
 for(const z of [46,32,16,-4,-22,-45,-70,-96,-121]){
  for(const s of sides){
   const x=s===1?5.67:z===46?-5.83:-9.37
   pole(x,2.24,z,.072,4.32,ink);pole(x,.616,z,.193,.935,green)
   for(const j of sides){
    rod([x,3.78,z],[x+j*.583,4.07,z],.047,green)
    base.object('leaf',x+j*.573,4.311,z,.215,.302,.215,0xffedbe)
    pole(x+j*.573,4.59,z,.284,.091,ink)
   }
   if(z===46||z===-4||z===-45||z===-96){
    const f=base.shift(x-s*.59,z-3,-s*pi/2)
    for(const j of [-1,1])f.box(j*1.1,.43,0,.081,.59,.473,ink)
    for(let j=0;j<4;j++)f.box(0,.67+j*.12,-.16,2.53,.086,.053,green)
    f.box(0,.628,.018,2.63,.13,.58,green)
   }
  }
 }


 // Share the campus reflection probe. No extra scene capture for glazing.
 const windowsMat=panes.finish()
 windowsMat.roughness=.26
 windowsMat.customProgramCacheKey=()=> 'gardenGlass'
 windowsMat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{gardenEnv:probe,gardenShine:intensity,gardenDusk:blueHour})
  shader.fragmentShader='uniform samplerCube gardenEnv; uniform float gardenShine,gardenDusk;\n'+
   shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 v=normalize(vViewPosition);
    vec3 R=inverseTransformDirection(reflect(-v,normal),viewMatrix);
    float rim=1.-clamp(dot(v,normal),0.,1.);
    vec3 refl=textureLod(gardenEnv,R,1.64).rgb;
    float warm=smoothstep(.052,.11,diffuseColor.r);
    outgoingLight+=vec3(.69,.39,.16)*gardenDusk*warm*.48;
    outgoingLight=mix(outgoingLight,refl, (.17+.38*rim*rim)*gardenShine);
    #include <opaque_fragment>`)
 }
 // Pattern only on the masonry itself. A filtered running bond avoids
 // crawling brick joints when viewing the roofs from across the street.
 const wall=masonry.finish()
 wall.customProgramCacheKey=()=> 'jointBrick'
 wall.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 jointP;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    jointP=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
    #include <project_vertex>`)
  shader.fragmentShader='varying vec3 jointP;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 q=vec2((jointP.x+jointP.z)/.264,jointP.y/.092);
    vec2 aa=max(fwidth(q),vec2(.01));
    q.x+=.5*mod(floor(q.y),2.);
    vec2 joint=abs(fract(q+.5)-.5);
    vec2 grout=1.-smoothstep(vec2(.012,.026),vec2(.034,.072)+aa*.22,joint);
    float grain=fract(52.982*fract(dot(floor(q),vec2(.06711056,.00583715))));
    float visible=1.-smoothstep(.24,.98,max(aa.x,aa.y));
    diffuseColor.rgb*=1.+visible*(.064*(grain-.5)-.128*max(grout.x,grout.y));
   `)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.setIndex(Array.from({length:pos.length/3},(_,i)=>i))
 g.computeVertexNormals()
 const roof=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.67}))
 roof.material.customProgramCacheKey=()=> 'gardenSnow'
 roof.material.onBeforeCompile=shader=>{
  shader.uniforms.roofSnow=winter
  shader.fragmentShader='uniform float roofSnow;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    float cap=smoothstep(.42,.83,inverseTransformDirection(normal,viewMatrix).y);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.77,.81,.84),cap*roofSnow*.92);`)
 }
 roof.castShadow=roof.receiveShadow=true
 roof.name='花园街 · 山墙、金属屋面与拱券'
 group.add(roof)
 // Three lines on a blue-grey stone blade, seen on the winter walk.
 // The translations are typeset anew. Spacing and position are approximate.
 box(-10,.313,42.3,7.34,.35,1.09,0x535855)
 box(-10,1.12,42.3,7.12,1.43,.64,0x525f68)
 box(-10,1.856,42.3,7.16,.065,.69,0x78838c)
 const seal=frame(-12.83,42.655)
 for(let j=0;j<24;j++){
  const P=i=>[.412*Math.cos(i*pi/12),1.193+.412*Math.sin(i*pi/12),0]
  seal.rod(P(j),P(j+1),.048,0x9d3339)
 }
 base.sign('HIT',-12.83,1.19,42.699,.64,.266,0xe34c43)
 base.sign('哈尔滨工业大学圣大联合学院',-9.52,1.471,42.649,5.22,.38,ivory)
 base.sign('HIT–SPbU Joint Institute',-9.52,1.083,42.649,4.06,.208,ivory)
 base.sign('Совместный институт ХПУ и СПбГУ',-9.52,.774,42.649,4.64,.194,ivory)
 // Direction signs are schematic, distinct from the original gate lettering.
 for(const [u,v,name,w] of [[4,-37,'教学区',2.3],[-11,-193,'师生活动中心',4.5]]){
  box(u,1.15,v,w,.766,.142,green)
  for(const s of sides)pole(u+s*(w/2-.18),.61,v,.042,1.04,ink)
  base.sign(name,u,1.15,v+.083,w*.87,.38,0xffebbd)
 }
 for(const [x,z] of wells.values()){
  if(lawns.some(([u,v,w,d])=>Math.abs(x-u)<w/2&&Math.abs(z-v)<d/2))continue
  box(x,.17,z,1.9,.086,1.9,stone)
  box(x,.222,z,1.58,.035,1.58,0x453f37)
  for(let j=-5;j<=5;j++)fine.box(x+j*.14,.248,z,.061,.028,1.56,ink)
 }
 shell.finish()
 details.finish()
 const trim=group.children.at(-1)
 trim.name='花园街 · 细部'
 trim.traverse(o=>{if(o.isMesh){o.userData.jointTrim=true;o.castShadow=false}})
 // Reuse the campus's mature tree meshes and seasonal leaf materials.
 const trees=[[0,53,1.33],[-20,-40,1.05],[-11,-95,1.17],[-42,50,1.19],[30,50,1.08],
  [-53,-32,.94],[-12,-22,.92],[4,26,1.16],[4,-12,.91],[4,-49,.86],[4,-80,1.14],
  [-41,-182,.96],[-6,-182,1.1],[39,-128,.85],[35,-29,.91],[-11,-72,.95]]
 const seen=new Set()
 for(const o of root.children.slice()){
  if(o.userData.treeStyle!==1||seen.has(o.geometry))continue
  seen.add(o.geometry)
  const q=new T.InstancedMesh(o.geometry,o.material,trees.length)
  q.name='花园街 · 乔木';q.userData.treeStyle=1
  trees.forEach(([x,z,size],i)=>{
   matrix.makeRotationY(i*2.4).scale(new T.Vector3(size,size,size)).setPosition(X+x,0,z)
   q.setMatrixAt(i,matrix)
  })
  q.castShadow=q.receiveShadow=true
  root.add(q)
 }
 if(nav.joint)return
 nav.joint=true
 const {level,obstacle}=nav
 nav.level=(x,z)=>{
  const h=jointHeight(x,z)
  if(h==null)return level(x,z)
  if(h>1||Math.abs(x-X+2)<1.1&&Math.abs(z-12)<7.18)return 0
  return 108
 }
 nav.obstacle=(x,z)=>jointHeight(x,z)??obstacle(x,z)
}
