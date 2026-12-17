// https://spacemuseum.hit.edu.cn/htg/assets/images/cave1.jpg
// Gallery and exhibit photographs from the museum's 中国航天事业发展 collection.
// https://spacemuseum.hit.edu.cn/htg/pages/exhibitionhall.html?active=1&page=6
// All positions below use the same plaza-facing local frame as museum41.
const angle=77*Math.PI/180,C=Math.cos(angle),S=Math.sin(angle),tau=Math.PI*2

// Subtract only the open central leaves, including the wall planes behind
// them. Interpolate the source attributes on each clipped façade triangle.
function doorway(hall){
 hall.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh)return
  const g=o.geometry,p=g.attributes.position,t=g.index?.array
  if(!t)return
  const attrs=Object.values(g.attributes),extra=attrs.map(()=>[]),out=[]
  const u=new Float32Array(p.count),v=new Float32Array(p.count)
  for(let k=0;k<p.count;k++){
   const x=p.getX(k)-278,z=p.getZ(k)+109
   u[k]=C*x+S*z;v[k]=C*z-S*x
  }
  let n=p.count,changed=false
  const planes=[[0,7.13,1],[0,10.15,-1],[1,.882,1],[1,3.989,-1]]
  for(let j=0;j<t.length;j+=3){
   const a=t[j],b=t[j+1],c=t[j+2]
   // The original three-character door inscription spans leaves. Its final
   // character would otherwise remain isolated on the fixed right pane.
   if(u[a]>10.22&&u[a]<10.75&&v[a]>26.09&&v[a]<26.14&&p.getY(a)>2.96&&p.getY(a)<3.32&&
      u[b]>10.22&&u[b]<10.75&&u[c]>10.22&&u[c]<10.75){
    changed=true;continue
   }
   if(Math.min(v[a],v[b],v[c])<23.41||Math.max(v[a],v[b],v[c])>26.36||
     Math.max(u[a],u[b],u[c])<=7.13||Math.min(u[a],u[b],u[c])>=10.15||
     Math.max(p.getY(a),p.getY(b),p.getY(c))<=.882||Math.min(p.getY(a),p.getY(b),p.getY(c))>=3.989){
    out.push(a,b,c);continue
   }
   changed=true
   const ids=[a,b,c]
   let poly=ids.map((k,r)=>[u[k],p.getY(k),+(r===0),+(r===1),+(r===2)])
   for(const [axis,bound,sign] of planes){
    const inside=[],rest=[]
    for(let k=0;k<poly.length;k++){
     const l=poly[k],r=poly[(k+1)%poly.length],dl=(l[axis]-bound)*sign,dr=(r[axis]-bound)*sign
     if(dl>=0)inside.push(l)
     if(dl<=0)rest.push(l)
     if(dl*dr<0){
      const q=l.map((x,i)=>x+(r[i]-x)*dl/(dl-dr))
      rest.push(q);inside.push(q)
     }
    }
    if(rest.length>2){
     const first=n
     for(const q of rest){
      attrs.forEach((attr,i)=>{
       for(let h=0;h<attr.itemSize;h++){
        let value=0
        for(let r=0;r<3;r++)value+=attr.array[ids[r]*attr.itemSize+h]*q[r+2]
        extra[i].push(value)
       }
      })
      if(n>=first+2)out.push(first,n-1,n)
      n++
     }
    }
    poly=inside
    if(!poly.length)break
   }
  }
  if(!changed)return
  attrs.forEach((attr,i)=>{
   const data=new attr.array.constructor(n*attr.itemSize)
   data.set(attr.array);data.set(extra[i],attr.array.length)
   attr.array=data;attr.count=n
  })
  g.setIndex(out)
  if(!out.length)o.visible=false
 })
}

export function space51(T,root,i,nav){
 if(i!==2||root.getObjectByName('航天馆 · 一层展厅'))return
 const hall=root.children.find(o=>o.name==='航天馆'||o.userData.label==='航天馆')
 if(!hall)return
 doorway(hall)
 const group=new T.LOD(),near=new T.Group()
 group.addLevel(near,0);group.addLevel(new T.Group(),175,.1)
 group.name='航天馆 · 一层展厅'
 group.position.set(278,.88,-109);group.rotation.y=-angle;root.add(group)
 function curve(x){return 16.23+.041*(x-10.55)**2}
 const barriers=[]
 const solid=(x,z,w,d)=>barriers.push([x,z,w*.5+.26,d*.5+.26])
 const base=nav.level
 nav.level=(x,z)=>{
  if(x<244||x>304||z< -132||z> -77)return base(x,z)
  const u=C*(x-278)+S*(z+109),v=C*(z+109)-S*(x-278)
  if(v>=26.36){
   if(v<31.60&&u>5.8&&u<11.45)
    return 101+Math.round(50*(.87-.145*Math.max(0,Math.min(6,Math.ceil((v-29.164)/.44)))))
   return base(x,z)
  }
  if(v>22.5&&u>5.45&&u<11.85)return u>7.48&&u<9.8?145:0
  if(u<=-14.5||u>=22||v<=-17||v>22.5)return base(x,z)
  if((u<2.2&&v< -3.58)||(u<4.5&&v>16.4)||(u>=4.5&&u<=17.18&&v>11.7&&v<curve(u)))return 0
  if(Math.hypot(u+5,v-8)<3.91)return 0
  for(const b of barriers)if(Math.abs(u-b[0])<b[2]&&Math.abs(v-b[1])<b[3])return 0
  return 145
 }
 // A few indexed batches with baked indoor light, independent of the outdoor
 // sun and snow. The ceiling and exhibit cases do not add shadow passes.
 const batch=()=>({p:[],c:[],t:[],uv:[]}),body=batch(),glass=batch(),art=batch()
 const cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(1,1,1,24)
 const temp=new T.Object3D(),pt=new T.Vector3(),up=new T.Vector3(0,1,0),col=new T.Color()
 const normal=new T.Vector3(),inv=new T.Matrix3()
 const longWall=new T.BoxGeometry(1,1,1,16,4,1)
 const ceiling=new T.BoxGeometry(1,1,1,12,1,26)
 const sideWall=new T.BoxGeometry(1,1,1,1,4,16)
 const blue=0x253344,steel=0x9da6ae,ice=0xd5e0ed,white=0xecebea,light=0xfffdf2,black=0x252734
 function shape(g,color,x,y,z,w=1,h=1,d=1,rot=0,b=body){
  temp.position.set(x,y,z);temp.scale.set(w,h,d)
  if(typeof rot==='number')temp.rotation.set(0,rot,0)
  else temp.quaternion.copy(rot)
  temp.updateMatrix();inv.getNormalMatrix(temp.matrix)
  const surface=g===sideWall||g===longWall
  const gloss=g===cylinder||g.type==='LatheGeometry'||g===stick
  const {position:p,normal:n}=g.attributes,off=b.p.length/3
  col.setHex(color)
  for(let j=0;j<p.count;j++){
   pt.fromBufferAttribute(p,j).applyMatrix4(temp.matrix)
   normal.fromBufferAttribute(n,j).applyMatrix3(inv).normalize()
   const shade=color===light?1.45:(.81+.19*normal.y+.13*normal.x-.12*normal.z)*(.78+.22*Math.min(1,Math.max(0,pt.y)*1.55))
   let spot=1,shine=0
   if(surface){
    const t=g===sideWall?pt.z:pt.x
    const wave=.5+.5*Math.cos(t*1.91)
    spot=.61+(.19+.64*wave)*Math.sin(Math.min(1,pt.y/4.42)*Math.PI*.87)
   }else if(g===ceiling){
    const tx=(pt.x+12)/4.1,tz=(pt.z+15.8)/3.3
    spot=.75+.7*(.5+.5*Math.cos(tz*tau))*(.7+.3*Math.cos(tx*tau))
   }else if(gloss&&Math.abs(normal.y)<.97){
    const strip=.5+.5*Math.cos(9*Math.atan2(normal.z,normal.x)+.38)
    shine=.27*strip**9
    spot=.9+.1*strip
   }
   b.p.push(pt.x,pt.y,pt.z)
   b.c.push(col.r*shade*spot+shine,col.g*shade*spot+shine,col.b*shade*spot+shine*1.08)
  }
  if(g.index)for(const k of g.index.array)b.t.push(off+k)
  else for(let j=0;j<p.count;j++)b.t.push(off+j)
 }
 const box=(color,...args)=>shape(cube,color,...args)
 const cyl=(color,x,y,z,r,h)=>shape(cylinder,color,x,y,z,r,h,r)
 const tube=(color,a,b,r)=>{
  const vec=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),h=vec.length()
  shape(stick,color,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,h,r,new T.Quaternion().setFromUnitVectors(up,vec.normalize()))
 }
 const stick=new T.CylinderGeometry(1,1,1,7)
 const ring=(color,x,y,z,r,t)=>shape(new T.TorusGeometry(r,t,5,48),color,x,y,z,1,1,1,new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2))
 const wall=(x,z,w,d,color=0x696970,h=4.42)=>{
  shape(w>d?longWall:sideWall,color,x,h/2,z,w,h,d);solid(x,z,w,d)
  box(blue,x,.068,z,w+.018,.134,d+.018)
 }
 // A shared painted atlas for the lobby lettering and the interpretation panels.
 const resolution=globalThis.matchMedia?.('(pointer:coarse), (max-width:700px)')?.matches ? .5 : 1
 const canvas=document.createElement('canvas');canvas.width=2048*resolution;canvas.height=2560*resolution
 const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
 ctx.scale(resolution,resolution)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 let seed=2107
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const type=(s,x,y,size,color='#fff',weight=500)=>{
  ctx.fillStyle=color;ctx.font=weight+' '+size+'px CampusSans,CampusSong,"PingFang SC","Microsoft YaHei",sans-serif';ctx.fillText(s,x,y)
 }
 function graphic(j,title,year,subtitle){
  ctx.save();ctx.translate(j%2*1024,Math.floor(j/2)*512)
  ctx.beginPath();ctx.rect(0,0,1024,512);ctx.clip()
  const sky=ctx.createLinearGradient(32,0,930,480)
  sky.addColorStop(0,j===1?'#343036':'#131522')
  sky.addColorStop(.7,['#143f70','#312b2e','#39333a','#172042','#2c2140','#193455','#242535','#422a2d'][j])
  sky.addColorStop(1,'#080d20')
  ctx.fillStyle=sky;ctx.fillRect(0,0,1024,512)
  for(let k=0;k<(j===3?1300:480);k++){
   ctx.fillStyle='rgba(217,236,255,'+rnd()+')'
   const r=rnd()**7*2+.5
   ctx.fillRect(rnd()*1024,rnd()*512,r,r)
  }
  if(j===3){
   // The navigation exhibit sits against three starfield panels.
   ctx.strokeStyle='#4778da';ctx.lineWidth=1
   for(const [x,y,w,h] of [[820,244,302,130],[820,244,511,215],[820,244,765,296]]){
    ctx.beginPath();ctx.ellipse(x,y,w,h,-.22,0,tau);ctx.stroke()
   }
   const glow=ctx.createRadialGradient(820,244,2,820,244,99)
   glow.addColorStop(0,'white');glow.addColorStop(.16,'#729cf7');glow.addColorStop(1,'rgba(90,73,252,0)')
   ctx.fillStyle=glow;ctx.fillRect(716,140,208,208);ctx.fillStyle='#e2eeff'
   for(let a=0;a<4;a++){
    ctx.save();ctx.translate(820,244);ctx.rotate(a*Math.PI/4)
    ctx.fillRect(-69,-1,138,2);ctx.restore()
   }
  }else{
   const X=j===2?493:853,Y=j===2?2070:485,R=j===2?1790:317
   const planet=ctx.createRadialGradient(X-R*.32,Y-R*.5,3,X,Y,R)
   const palette=j===7?['#bb734a','#662914','#c46631','#ffe5b2']:j===6?['#8d8d98','#393844','#ababaf','#e5e6ee']:['#406599','#121f3c','#386cac','#d1f1ff']
   ;[0,.88,.98,1].forEach((t,k)=>planet.addColorStop(t,palette[k]))
   ctx.save();ctx.beginPath();ctx.arc(X,Y,R,0,tau)
   ctx.shadowColor=j>=6?'#dca578':'#40aeff';ctx.shadowBlur=18*resolution
   ctx.fillStyle=planet;ctx.fill();ctx.clip();ctx.shadowBlur=0
   if(j>=6){
    // Small oblique crater rims, separate from the blue terrestrial cloud belts.
    for(let k=0;k<340;k++){
     const x=527+499*rnd(),y=159+370*rnd(),r=2+24*rnd()**4
     ctx.lineWidth=r*.12+.6;ctx.strokeStyle='rgba(235,224,213,.26)'
     ctx.fillStyle='rgba(24,19,31,.19)';ctx.beginPath()
     ctx.ellipse(x,y,r,r*(.4+.46*rnd()),-.4,0,tau);ctx.fill();ctx.stroke()
    }
   }else{
    const cloud=j===2
    // Polar weather imagery with a spiral cloud band across the lower panel.
    for(let k=0;k<(cloud?2400:780);k++){
     const r=7+rnd()*(cloud?462:277),a=cloud?2.4*Math.log(r)+(k%4)*Math.PI/2+rnd()**3*.89:rnd()*tau
     const x=(cloud?545:810)+r*Math.cos(a),y=cloud?400+r*.54*Math.sin(a)-r*Math.cos(a)*.19:428+Math.sin(x*.018)*40+Math.sin(a*2)*74-.22*(x-810)
     ctx.fillStyle='rgba(229,240,248,'+(rnd()*(cloud?.59:.42))+')'
     ctx.beginPath();ctx.ellipse(x,y,2+rnd()*(cloud?18:11),1+rnd()*4,cloud?a+.25:-.32+Math.sin(x*.018)*.3,0,tau);ctx.fill()
    }
   }
   ctx.restore()
   if(j===0||j===5){
    ctx.strokeStyle='#8ebada';ctx.lineWidth=1.35
    for(let k=0;k<3;k++){ctx.beginPath();ctx.ellipse(X,Y,560,81+k*40,-.43,0,tau);ctx.stroke()}
   }
  }
  if(j===2){
   type('中国气象卫星',65,105,53,'#fff',600)
   ctx.fillStyle='#8caddf';ctx.fillRect(69,128,887,5)
   type('风云一号',68,190,33,'#fff',600)
   type('我国第一代极轨气象卫星',68,233,23,'#e4e9f0')
   type('1988  年    A  星升空',606,190,24)
   type('1999  年    C  星升空',606,233,24)
  }else{
   // Keep text clear of the satellite and its mast in the centre of the bay.
   const x=j===1?418:64
   type(year,x+2,97,33,j===1?'#f0ce96':'#9ed6f6')
   type(title,x,184,j?55:71,'#fff',600)
   ctx.fillStyle=j===1?'#f0ce96':'#c7eaff';ctx.fillRect(x+5,216,72,4)
   subtitle.forEach((s,k)=>type(s,x+4,272+k*38,24,'#dcecff'))
  }
  ctx.restore()
 }
 graphic(0,'航 天 馆','哈尔滨工业大学',['HIT  SPACE  MUSEUM','中国航天事业发展     →'])
 graphic(1,'东方红一号','1970   /   04   /   24',['中国第一颗人造地球卫星','《东方红》乐曲从太空传回地球'])
 graphic(2)
 graphic(3,'北斗卫星导航系统','2020   /   07   /   31',['北斗三号全球卫星导航系统开通','从区域服务走向全球覆盖'])
 graphic(4,'神舟五号载人飞船','2003   /   10   /   15',['航天员杨利伟进入太空','中国首次载人航天飞行'])
 graphic(5,'中国航天事业发展','哈尔滨工业大学航天馆',['人造卫星     /     载人航天','探月工程     /     深空探测'])
 graphic(6,'嫦娥五号','2020   /   12   /   17',['中国首次地外天体采样返回','月球样品抵达地球'])
 graphic(7,'天问一号','2021   /   05   /   15',['着陆巡视器抵达火星','祝融号在乌托邦平原留下足迹'])
 // Compact captions, direction signs and globe share the bottom two rows.
 ctx.fillStyle='#163143';ctx.fillRect(0,2048,512,256)
 type('←   神舟五号载人飞船',30,2115,38)
 type('SHENZHOU  V',92,2151,19,'#badfff')
 type('出口   →',38,2243,38);type('EXIT',42,2279,19,'#badfff')
 const captions=[
  ['东方红一号','DFH-1','卫星看起来像个球，','铝合金外壳由 72 个面组成。','卫星质量   173 千克'],
  ['风云一号 C 星','FY-1C','两侧的太阳电池阵展开后，','从一端到另一端长 10.56 米。','发射时间   1999 年 5 月 10 日'],
  ['神舟五号','SHENZHOU V','从上到下依次为轨道舱、','返回舱和推进舱。','飞行时间   21 小时 23 分    /    14 圈'],
  ['北斗卫星导航系统','BDS','不同轨道上的卫星协同工作，','提供定位、导航和授时服务。','全球系统开通   2020 年 7 月 31 日'],
  ['嫦娥五号','CHANG’E 5','探测器用两种方式采集月壤，','从月表铲取，也向下钻取。','带回样品   1731 克'],
  ['祝融号火星车','ZHURONG','六个车轮支撑着车身。','四片太阳翼展开后形似蝴蝶。','着陆区   火星乌托邦平原']
 ]
 captions.forEach(([title,sub,a,b,c],k)=>{
  ctx.save();ctx.translate(((k+1)%4)*512,2048+256*Math.floor((k+1)/4))
  ctx.fillStyle='#e7e6e2';ctx.fillRect(0,0,512,256)
  ctx.fillStyle='#245278';ctx.fillRect(20,23,6,49)
  type(title,41,62,36,'#173249',600);type(sub,362,57,16,'#245278',600)
  type(a,39,122,24,'#293541');type(b,39,158,24,'#293541')
  ctx.fillStyle='#c8d1d8';ctx.fillRect(0,192,512,64)
  type(c,39,233,22,'#283d57',600);ctx.restore()
 })
 // Small equirectangular illustration for the globe in the Beidou alcove.
 ctx.save();ctx.translate(1536,2304)
 ctx.beginPath();ctx.rect(0,0,512,256);ctx.clip()
 ctx.fillStyle='#1260bc';ctx.fillRect(0,0,512,256)
 ctx.scale(512/360,-256/180);ctx.translate(180,-90)
 const coast=[
  [[-168,68],[-142,71],[-96,73],[-63,61],[-58,49],[-75,41],[-82,24],[-91,29],[-78,8],[-94,16],[-116,31],[-127,49],[-153,61],[-165,53]],
  [[-81,9],[-65,12],[-50,0],[-35,-7],[-44,-22],[-52,-28],[-68,-55],[-75,-45],[-71,-24],[-82,-6]],
  [[-18,16],[-7,35],[12,37],[31,31],[42,11],[51,11],[43,-2],[38,-12],[33,-24],[20,-35],[12,-20],[8,4],[-10,5]],
  [[-9,37],[-9,44],[8,56],[5,61],[24,71],[43,65],[92,78],[115,72],[145,74],[178,65],[161,52],[137,55],[130,42],[120,35],[122,25],[106,21],[105,9],[101,13],[104,2],[97,13],[89,23],[78,7],[68,24],[58,26],[56,17],[43,12],[34,32],[25,40],[9,44]],
  [[112,-22],[123,-14],[135,-15],[142,-10],[154,-27],[147,-39],[130,-32],[115,-35]],
  [[-56,60],[-72,76],[-43,84],[-20,80],[-25,66]]
 ]
 for(const pts of coast){
  ctx.beginPath();for(const [x,y] of pts)ctx.lineTo(x,y)
  ctx.closePath();ctx.strokeStyle='#5bb4af';ctx.lineWidth=2;ctx.stroke()
  ctx.fillStyle=pts===coast[5]?'#e5ffff':'#7dbd60';ctx.fill()
 }
 ctx.fillStyle='#dcf7ff';ctx.fillRect(-180,-90,360,19)
 ctx.fillStyle='rgba(240,251,255,.43)'
 for(let k=0;k<365;k++){
  const lat=56*Math.sin(k*.56)+5*rnd(),lon=175*Math.sin(k*.69)
  ctx.beginPath();ctx.ellipse(lon,lat,1+4*rnd(),.27+.7*rnd(),Math.sin(lon*.06)*.39,0,tau);ctx.fill()
 }
 ctx.fillStyle='rgba(226,253,255,.3)'
 for(let k=-180;k<=180;k+=20){ctx.fillRect(k,-90,.5,180);ctx.fillRect(-180,k,360,.5)}
 ctx.restore()
 function panel(j,x,y,z,w,h,a=0,start=0,end=1){
  const off=art.p.length/3
  const tx=j<8?j%2*1024:j<10?0:(j-9)%4*512
  const ty=j<8?Math.floor(j/2)*512:j<10?2048+(j-8)*128:2048+Math.floor((j-9)/4)*256
  const dw=j<8?1018:506,dh=j<8?506:j<10?122:250
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
   art.p.push(x+(u-.5)*w*Math.cos(a),y+(v-.5)*h,z-(u-.5)*w*Math.sin(a))
   art.uv.push((tx+3+dw*(u?end:start))/2048,1-(ty+3+dh*(1-v))/2560)
  }
  art.t.push(off,off+1,off+2,off,off+2,off+3)
 }
 // Two fixed leaves, two swung clear of the central route and a deep reveal.
 for(const s of [-1,1]){
  box(steel,8.64+s*1.54,1.56,24.54,.088,3.14,2.96)
  box(blue,8.64+s*2.83,2.08,23.16,2.66,4.26,.14)
  const x=8.64+s*1.424
  box(0x79bad0,x,1.52,25.2,.031,2.87,1.46,0,glass)
  for(const v of [24.48,25.93])box(steel,x,1.53,v,.062,3,.075)
  for(const h of [.12,1.31,2.98])box(steel,x,h,25.2,.06,.076,1.49)
  box(0xe1d5b7,x-s*.105,1.35,24.63,.033,.84,.04)
  for(const h of [.98,1.72])box(steel,x-s*.05,h,24.63,.112,.036,.036)
 }
 box(0x40464d,8.64,.002,24.27,3.29,.022,3.07)
 box(steel,8.64,3.135,24.62,3.06,.08,2.81)
 box(blue,8.64,3.77,23.19,3.22,1.34,.28)
 box(0x505461,8.64,4.34,23.04,4.06,.12,.8)
 box(light,8.64,3.08,24.68,1.63,.024,.12)
 // First floor. Leave the atrium open to the galleries above.
 // Bake the floor grid, pooled light and contact shadows into one small map.
 const paving=document.createElement('canvas')
 paving.width=paving.height=1024
 const paint=paving.getContext('2d')
 paint.scale(1024/37.34,1024/40.35);paint.translate(14.92,17.375)
 paint.fillStyle='#b6b8bb';paint.fillRect(-15,-18,38,42)
 function pool(x,z,w,d,rgb,alpha){
  paint.save();paint.translate(x,z);paint.scale(w,d)
  const brush=paint.createRadialGradient(0,0,0,0,0,1)
  brush.addColorStop(0,'rgba('+rgb+','+alpha+')');brush.addColorStop(1,'rgba('+rgb+',0)')
  paint.fillStyle=brush;paint.fillRect(-1,-1,2,2);paint.restore()
 }
 for(let x=-12;x<23;x+=4.1)for(let z=-15.8;z<23;z+=3.3)pool(x,z,4.4,3.6,'255,253,243',.53)
 pool(8.65,23.3,4.2,5,'237,245,255',.98)
 pool(-5,8,6.5,6.5,'31,44,64',.89)
 for(const [x,z,w,d] of [[4.1,20,.24,6],[8.65,11.7,16.8,.4],[10.75,5.74,10,.4],[10,-2.36,10,.4],[17.15,14.87,.34,6.4],[5.72,-2.35,.4,16.5],[10.3,4.29,6.7,2.1],[12,9.96,4.5,3],[18.46,-13.4,6.6,6.6]]){
  paint.save();paint.shadowColor='#2d344f';paint.shadowBlur=18;paint.fillStyle='#595d68';paint.fillRect(x-w/2,z-d/2,w,d);paint.restore()
 }
 for(let j=0;j<8;j++)pool(-5+7.5*Math.sin((j+.5)*tau/8),8+7.5*Math.cos((j+.5)*tau/8),1.33,1.33,'37,39,52',.81)
 paint.fillStyle='rgba(37,39,52,.26)'
 for(let k=-17;k<=23;k+=1.45){
  paint.fillRect(-15,k,38,.028);paint.fillRect(k,-18,.028,42)
 }
 // Pale terrazzo grain, painted once instead of sampling a second texture.
 for(let j=0;j<3200;j++){
  paint.fillStyle=j%2?'rgba(59,59,67,.068)':'rgba(255,255,247,.22)'
  paint.fillRect(rnd()*37.34-14.92,rnd()*40.35-17.375,.023+rnd()*.047,.031)
 }
 // Fixed contact shadows and bounced illumination belong to the floor itself.
 for(const [x,z,w,d] of [[12,9.96,4.55,2.98],[10.3,4.29,6.7,2.16],[18.46,-13.4,6.6,6.7]]){
  paint.fillStyle=x>17?'#595963':'#99acbc'
  paint.fillRect(x-w/2,z-d/2,w,d)
  pool(x,z,w*.6,d*.6,'234,239,244',.6)
  pool(x,z,1.22,.73,'20,31,43',.82)
 }
 pool(10.3,4.28,3.38,.26,'43,48,83',.49)
 for(const [x,z,w,d] of [[8.64,23,2.95,4],[19.66,7.54,2.63,15.72],[3.48,-7.6,1.43,5],[12,-12.2,4.82,2]]){
  pool(x,z,w,d,'219,240,255',.43)
 }
 for(const [x,z,w,d] of [[10.7,-.96,3.49,1.83],[9.45,-3.73,3.49,1.83],[12.42,-9.46,5.66,.33],[2.02,-6.29,.26,5.31]]){
  paint.shadowColor='#181932';paint.shadowBlur=23;paint.fillStyle='#222635'
  paint.fillRect(x-w/2,z-d/2,w,d)
 }
 paint.shadowBlur=0
 for(const [x,z,r] of [[-5,8,6.12],[18.46,-13.4,1.08],[18.46,-13.4,1.85],[18.46,-13.4,2.59]]){
  paint.strokeStyle='rgba(255,249,240,.23)'
  paint.beginPath();paint.arc(x,z,r,0,tau)
  for(const w of [.68,.33,.18,.09]){paint.lineWidth=w;paint.stroke()}
 }
 const pavingMap=new T.CanvasTexture(paving)
 pavingMap.colorSpace=T.SRGBColorSpace;pavingMap.anisotropy=4
 const tile=new T.Mesh(new T.PlaneGeometry(37.34,40.35,10,10).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:pavingMap,toneMapped:false}))
 tile.position.set(3.75,0,2.8);near.add(tile)
 wall(4.13,19.92,.22,6.32)
 wall(16.34,23,12.22,.21)
 wall(5.51,23,2.76,.21)
 wall(22.41,2.9,.22,40.27)
 solid(22.13,2.9,.18,40.27)
 wall(3.72,-17.32,37.52,.23)
 wall(-14.88,0,.22,34.8,0x474857,14.4)
 wall(-5.3,16.92,19,.27,0x393f4c,14.4)
 // The plan bends around the concave introductory wall to the right.
 for(let k=0;k<20;k++){
  const x=4.05+k*.659,x2=x+.659,m=(x+x2)/2,z=(curve(x)+curve(x2))/2
  const a=-Math.atan2(curve(x2)-curve(x),.659),w=.659/Math.cos(a)
  box(0x202b45,m,2.23,z,w+.021,4.46,.28,a);solid(m,z,w,.38)
  for(const y of [.32,3.87])box(light,m,y,z,w+.006,.047,.333,a)
  if(k>=4&&k<18)panel(0,m+.171*Math.sin(a),2.1,z+.171*Math.cos(a),w*.986,3.28,a,(k-4)/14,(k-3)/14)
 }
 wall(17.15,14.87,.34,6.54)
 panel(5,17.345,2.17,14.8,5.82,3.13,Math.PI/2)
 wall(10.62,11.7,12.82,.33)
 wall(4.26,14.89,.33,6.38)
 wall(5.72,-2.35,.4,16.55)
 wall(10.74,5.74,9.91,.38)
 wall(10.37,-2.36,9.36,.32)
 wall(12.42,-9.46,5.64,.3)
 // Panels outside the central partition follow the switchback on the plan.
 panel(6,10.7,2.08,-2.16,6.68,3.38)
 panel(7,9.45,2.08,-2.56,6.68,3.38,Math.PI)
 panel(4,-5,2.1,16.75,12.5,3.75,Math.PI)

 // Side light boxes and display bays turn the long walls into separate rooms.
 for(const z of [18.7,12.1,5.5,-1.1,-7.7,-14.3]){
  shape(sideWall,0x747887,22.23,2.19,z,.14,4.3,6.5)
  box(white,22.13,2.12,z-3.21,.11,4.24,.15)
  box(light,22.06,2.08,z-3.21,.031,3.72,.048)
  box(black,22.03,3.88,z,.4,.21,5.81)
  box(light,22.01,3.76,z,.22,.031,5.51)
 }
 panel(10,22.134,2.21,12.1,4.75,2.38,-Math.PI/2)
 panel(11,22.134,2.21,5.5,4.75,2.38,-Math.PI/2)
 panel(2,22.134,2.21,-1.1,5.74,2.93,-Math.PI/2)
 panel(5,22.134,2.21,18.7,5.74,2.93,-Math.PI/2)
 panel(9,22.134,3.23,-7.7,3.63,.914,-Math.PI/2)
 panel(4,-14.71,2.13,8,7.31,3.83,Math.PI/2)
 panel(15,5.49,2.15,-7.8,4.11,2.06,-Math.PI/2)
 panel(14,5.49,2.15,-1.9,4.11,2.06,-Math.PI/2)
 // Closed rear return below the balcony, facing the atrium.
 wall(-6.31,-3.63,16.9,.23)
 wall(-6.31,-9.02,16.9,.23)
 wall(-6.3,-12.98,16.87,8.2)
 panel(12,-5,2.13,-3.48,5.45,2.73)
 panel(8,11.55,3.49,-17.15,4.04,1.01)
 panel(8,2.18,2.95,-6.23,4.29,1.07,Math.PI/2)
 wall(2.02,-6.29,.21,5.31)
 // Keep the service bay behind the introduction wall enclosed.
 for(let j=0;j<8;j++){
  const x=5+j*2.21
  if(x>6.94&&x<10.28)continue
  box(steel,x,2.1,22.848,.084,4.2,.095)
 }
 // Backlit door surround, with the exit clearly visible on the return.
 for(const s of [-1,1]){
  box(steel,8.64+s*1.548,1.527,22.842,.094,3.075,.138)
  box(light,8.64+s*1.548,1.53,22.763,.033,2.963,.031)
 }
 box(blue,8.64,3.571,22.82,3.19,.932,.153)
 box(light,8.64,3.073,22.804,3.16,.035,.09)
 panel(9,8.64,3.569,22.731,.641,.657,Math.PI,.021,.257)
 // Exhibit plinths below the lunar and Mars panels.
 const gold=0xd8ac57
 function plinth(x,z,tone){
  solid(x,z,3.58,1.86)
  box(blue,x,.348,z,3.46,.68,1.77)
  box(light,x,.609,z,3.49,.038,1.8)
  box(tone,x,.715,z,3.55,.15,1.84)
  box(0x86accc,x,1.637,z,3.56,1.7,1.84,0,glass)
  for(const a of [-1,1])for(const b of [-1,1])box(steel,x+a*1.77,1.634,z+.909*b,.026,1.7,.026)
  for(const s of [-1,1]){
   box(blue,x+s*1.749,2.5,z,.071,.058,1.81)
   box(light,x+s*1.749,2.459,z,.048,.017,1.79)
  }
 }
 plinth(10.7,-.96,0x9c9b94)
 panel(14,10.7,.332,-.048,1.02,.51)
 for(const s of [-1,1]){
  for(const k of [-1,1]){
   const a=[10.7+.714*s,.82,-.96+.62*k]
   tube(steel,[10.7+.39*s,1.39,-.96+.28*k],a,.033)
   tube(gold,[10.7+.43*s,1.11,-.96+.31*k],a,.018)
   cyl(steel,a[0],.819,a[2],.104,.052)
  }
  box(0x24396d,10.7+s*.991,1.46,-.96,1.03,.046,.62)
  for(let j=0;j<5;j++)box(steel,10.7+s*(.52+.213*j),1.49,-.96,.012,.012,.62)
 }
 box(gold,10.7,1.35,-.96,1.08,.45,.91)
 for(const s of [-1,1]){
  for(let j=0;j<7;j++){
   const x=10.7+(j-3)*.149
   box(j%2?0xc79044:0xe4c171,x,1.354,-.96+s*.46,.142,.386,.021)
   for(const b of [-1,1])box(steel,x,1.351+b*.174,-.96+s*.477,.019,.019,.021)
  }
  box(steel,10.7,1.552,-.96+s*.476,1.077,.034,.021)
  box(steel,10.7,1.149,-.96+s*.476,1.077,.034,.021)
  for(let j=0;j<7;j++)box(0x4865a5,10.7+s*.991,1.489,-1.223+j*.087,1.003,.006,.005)
 }
 box(white,10.7,1.7,-.96,.64,.34,.68)
 cyl(gold,10.7,1.91,-.96,.27,.134)
 for(let k=0;k<7;k++)box(k%2?0xf6e6a1:0xbb8741,10.25+k*.148,1.37,-.496,.112,.33,.022)
 plinth(9.45,-3.73,0xad755a)
 panel(15,9.45,.332,-4.641,1.02,.51,Math.PI)
 for(const s of [-1,1]){
  for(let j=-1;j<=1;j++){
   const z=-3.73+.52*j
   tube(steel,[9.45+.26*s,1.17,z],[9.45+.53*s,.936,z],.037)
   tube(0x594d4a,[9.45+.46*s,.946,z],[9.45+.61*s,.946,z],.15)
  }
  for(const j of [-1,1]){
   box(0x29264b,9.45+s*.803,1.34,-3.73+.347*j,.815,.048,.64)
   for(let k=0;k<5;k++)box(steel,9.45+s*(.45+.173*k),1.368,-3.73+.347*j,.01,.013,.64)
  }
 }
 box(white,9.45,1.227,-3.73,.781,.261,1.354)
 cyl(white,9.45,1.65,-4.26,.041,.625)
 box(steel,9.45,1.968,-4.26,.36,.12,.168)
 for(const s of [-1,1])box(black,9.45+s*.091,1.966,-4.356,.069,.069,.052)
 const roof=0x606571
 shape(ceiling,roof,13.34,4.55,2.9,18.03,.35,40.32)
 shape(ceiling,roof,-5.3,4.55,-9.5,19.28,.35,15.78)
 box(roof,-5.3,4.55,19.94,19.28,.35,6.33)
 for(let x=-12;x<22;x+=4.1)for(let z=-15.8;z<22;z+=3.3){
  if((x<4.8&&z>-3&&z<17.6)||(x>14&&z< -9.1))continue
  box(black,x,4.36,z,2.76,.045,.185)
  box(light,x,4.326,z,2.62,.029,.094)
 }
 // Pair the wall washers with short black tracks. Keep the constellation
 // ceiling free of strip lights where its rings replace them.
 for(const [x,z,n] of [[11.9,10.18,6],[10.3,4.63,5],[10.7,-1.33,4],[9.45,-3.38,4],[12.4,-10.7,3]]){
  box(black,x,4.269,z,n*1.35,.052,.064)
  for(const s of [-1,1])box(black,x+s*n*.53,4.33,z,.06,.12,.053)
  for(let j=0;j<n;j++){
   const at=x+1.35*(j-(n-1)/2)
   shape(stick,black,at,4.159,z,.087,.19,.087)
   shape(stick,light,at,4.054,z,.067,.022,.067)
  }
 }
 // Glazed balustrades, projecting balcony rims and lit return soffits.
 const ax=-5,az=8
 function rail(r,y,n){
  const w=2*r*Math.tan(Math.PI/n)
  for(let j=0;j<n;j++){
   const a=j*tau/n,x=ax+r*Math.sin(a),z=az+r*Math.cos(a)
   box(0x92cde0,x,y+.52,z,w,.97,.019,a,glass)
   box(blue,x,y+1.02,z,w+.002,.048,.056,a)
   if(j%2===0)box(blue,x,y+.51,z,.037,1.02,.044,a)
  }
 }
 for(let j=0;j<8;j++){
  const a=(j+.5)*tau/8,x=ax+Math.sin(a)*7.5,z=az+Math.cos(a)*7.5
  cyl(white,x,7.12,z,.404,14.25);solid(x,z,.82,.82)
 }
 for(const y of [4.95,9.53]){
  const ringShape=new T.Shape()
  ringShape.moveTo(-9.78,-8.89);ringShape.lineTo(9.51,-8.89);ringShape.lineTo(9.51,9.83);ringShape.lineTo(-9.78,9.83)
  const cut=new T.Path();cut.absarc(0,0,6.23,0,tau,true);ringShape.holes.push(cut)
  const slab=new T.ExtrudeGeometry(ringShape,{depth:.64,bevelEnabled:false,curveSegments:32})
  shape(slab,0xe8e6e3,ax,y-.64,az,1,1,1,new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2))
  for(const dy of [-.24,-.43])ring(light,ax,y+dy,az,6.19,.026)
  rail(6.41,y,48)
  // The narrow polished soffit is visible from directly below the edge.
  const soffit=new T.RingGeometry(6.28,6.62,48).rotateX(Math.PI/2)
  shape(soffit,0x9da7b2,ax,y-.657,az)
  ring(light,ax,y-.682,az,6.91,.025)
 }
 box(roof,ax,14.31,az,19.5,.22,19.8)
 box(roof,4.34,9.28,7.61,.22,10,19.78)
 box(roof,-5.26,9.28,-1.78,19.38,10,.24)
 for(const y of [8.825,13.93]){
  for(const s of [-1,1]){
   for(let j=0;j<6;j++){
    const edge=7.6+j*.223
    box(0x3d414e,ax+s*edge,y,az,.058,.107,17.6)
    box(0x3d414e,ax,y,az+s*edge,15.14,.107,.058)
   }
   for(let j=-2;j<=2;j++){
    const t=j*2.79
    box(light,ax+7.26*s,y-.027,az+t,.071,.041,1.84)
    box(light,ax+t,y-.027,az+7.26*s,1.84,.041,.071)
   }
  }
 }
 for(let j=0;j<84;j++)box(black,ax-8.3+j*.2,14.13,az,.066,.15,16.84)
 for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++)
  for(const a of [-.32,0,.32])shape(stick,light,ax+2.25*j+a,14.02,az+2.2*k,.081,.085,.081)
 for(const y of [9.73,14.84])for(const s of [-1,1]){
  box(light,ax+s*7.85,y-1,az,.061,.044,15.64)
  box(light,ax,y-1,az+s*7.85,15.62,.044,.061)
 }
 // The Shenzhou display stands on a white drum under the circular opening.
 cyl(steel,ax,.047,az,3.64,.09);cyl(0xe2e7e7,ax,.103,az,3.58,.04)
 rail(3.55,.12,40)
 cyl(0x8e8e86,ax,.27,az,1.91,.31);cyl(0xe8e5d8,ax,.479,az,1.91,.14)
 function turn(color,profile){
  shape(new T.LatheGeometry(profile.map(([y,r])=>new T.Vector2(r,y)),48),color,ax,0,az)
 }
 turn(blue,[[.53,1.25],[1.03,1.25],[1.12,1.12]])
 turn(white,[[1,1.41],[1.39,1.29],[3.84,1.29],[4.13,1.21],[4.15,.88]])
 for(let j=0;j<7;j++)ring(ice,ax,1.82+.248*j,az,1.295,.036)
 turn(0x686a77,[[4.11,1.195],[4.75,1.198],[5.29,1.09],[5.81,.83],[5.95,.67]])
 for(let k=0;k<18;k++){
  const a=k*tau/18
  tube(steel,[ax+1.2*Math.cos(a),4.19,az+1.2*Math.sin(a)],[ax+1.207*Math.cos(a),4.88,az+1.207*Math.sin(a)],.012)
 }
 for(const a of [.03,.63,Math.PI]){
  const x=ax+1.19*Math.sin(a),z=az-1.19*Math.cos(a)
  for(let j=0;j<3;j++){
   const at=[x,4.314+.21*j,z],to=[x+.086*Math.sin(a),4.314+.21*j,z-.086*Math.cos(a)]
   tube(gold,at,to,.075)
   tube(0x424451,to,[to[0]+.025*Math.sin(a),to[1],to[2]-.025*Math.cos(a)],.042)
  }
 }
 for(const j of [-1.16,1.16,2.9]){
  const x=ax+1.209*Math.sin(j),z=az-1.209*Math.cos(j)
  box(0xc3a352,x,4.58,z,.155,.16,.06,-j)
 }
 turn(0xf2f2f1,[[5.94,.67],[6.04,.98],[6.35,1.17],[8.44,1.17],[8.78,.96],[8.97,.71],[9.04,.49],[9.35,.49],[9.35,0]])
 for(let j=0;j<8;j++){
  const a=j*tau/8
  cyl(steel,ax+Math.sin(a)*1.19,6.32,az+Math.cos(a)*1.19,.071,.38)
 }
 function solar(x,y,z,w,h,a){
  box(steel,x,y,z,w+.045,h+.06,.092,a)
  box(y<2?0x171d38:0x282664,x,y,z,w,h,.111,a)
  for(let i=1;i<9;i++)box(y<2?0x40475c:0x7773a8,x,y-h/2+i*h/9,z,w,.012,.115,a)
  for(let i=1;i<6;i++){
   const dx=w*(i/6-.5)
   box(y<2?0x40475c:0x878ac5,x+dx*Math.cos(a),y,z-dx*Math.sin(a),.009,h,.119,a)
  }
 }
 for(const s of [-1,1]){
  for(const y of [1.39,3.56])tube(blue,[ax+s*1.24,y,az],[ax+s*1.98,2.54,az],.064)
  for(let k=0;k<2;k++)solar(ax+s*(2.13+.81*k),2.53,az,.949,2.35,(k?-.53:.53)*s)
  box(steel,ax+.35*s,9.35,az,.694,.39,1.03)
 }
 solar(ax,7.49,az-1.16,1.09,1.51,0)
 for(const s of [-1,1]){
  for(let k=0;k<3;k++)cyl(steel,ax+s*.335,1.29+k*.115,az-1.275,.049,.075)
  for(const y of [1.61,3.61])box(steel,ax+s*.687,y,az-1.12,.076,.105,.083)
 }
 // Faceted aluminium satellite on its tubular support.
 const dx=12,dz=9.96
 solid(dx,dz,3.21,2.47)
 panel(1,10.03,2.19,11.5,7.52,3.95,Math.PI)
 solid(15.4,11.455,3.01,.375)
 // Folded light box and the small red star behind the first satellite.
 const star=(r,z,k)=>{
  const a=tau*k/10,l=k%2?r*.397:r
  return [15.4+Math.sin(a)*l,2.1+Math.cos(a)*l,z]
 }
 for(let k=0;k<10;k++){
  tube(light,star(1.55,11.437,k),star(1.55,11.437,k+1),.034)
  for(const [r,z,tip,color] of [[1.38,11.452,11.298,k%2?0x858997:0xbbbdc4],[.416,11.297,11.26,0xf22627]]){
   const v=body.p.length/3
   body.p.push(15.4,2.1,tip,...star(r,z,k),...star(r,z,k+1))
   col.setHex(color)
   for(let j=0;j<3;j++)body.c.push(col.r,col.g,col.b)
   body.t.push(v,v+1,v+2)
  }
 }
 const skin=new T.SphereGeometry(.735,12,6).toNonIndexed()
 skin.computeVertexNormals()
 const facet=body.c.length
 shape(skin,0xb0bdce,dx,1.63,dz)
 // Two rings of 12 triangular caps and four rings of 12 quadrilateral faces.
 // Give both triangles on each flat face the same reflection.
 let cursor=facet
 for(let band=0;band<6;band++){
  const count=band===0||band===5?9:18
  for(let face=0;face<12;face++){
   const reflection=.58+.97*rnd()
   for(let c=0;c<count;c++)body.c[cursor++]*=reflection
  }
 }
 for(let k=0;k<12;k++){
  const a=(k+.5)*tau/12
  box(k%2?ice:steel,dx+.715*Math.sin(a),1.64,dz+.715*Math.cos(a),.362,.187,.026,a)
 }
 ring(steel,dx,1.64,dz,.73,.021)
 cyl(ice,dx,2.596,dz,.011,.511)
 cyl(steel,dx,.913,dz,.154,.113)
 for(let j=0;j<12;j++){
  const a=(j+.5)*tau/12
  box(0x666975,dx+.738*Math.sin(a),1.64,dz+.738*Math.cos(a),.09,.032,.031,a)
 }
 for(let j=0;j<4;j++){
  const a=.6+j*Math.PI/2,cs=Math.sin(a),sn=Math.cos(a)
  const at=(r,h)=>[dx+cs*r,h,dz+sn*r]
  tube(steel,at(.69,1.63),at(1.43,.25),.014)
  tube(0xe0c585,at(.16,.92),at(.47,.022),.022)
  tube(0xe0c585,at(.47,.022),[dx+.47*sn,.022,dz-.47*cs],.022)
 }
 // Fengyun weather satellite.
 solid(10.3,4.29,6.2,1.78)
 panel(2,10.25,2.18,5.52,7.07,3.95,Math.PI)
 box(0xd3d4ce,10.3,1.77,4.29,1.02,.86,.85)
 for(const s of [-1,1]){
  for(let j=0;j<5;j++){
   box(j%2?0xca9d59:gold,10.3+s*.518,1.773,3.97+j*.16,.025,.729,.153)
   box(steel,10.3+s*.533,1.76,3.957+j*.16,.014,.645,.012)
  }
  box(0xb88a42,10.3,1.774+s*.402,3.844,1.011,.036,.049)
 }
 for(let i=0;i<4;i++)for(let k=0;k<5;k++)box(i===3?white:steel,9.978+.158*k,1.535+.139*i,3.85,.137,.116,.036)
 for(const s of [-1,1])box(white,10.3+.404*s,1.764,3.84,.058,.791,.047)
 cyl(steel,10.3,1.32,4.29,.29,.16);ring(steel,10.3,.035,4.29,.72,.035)
 for(let j=0;j<3;j++){
  const a=tau*j/3
  tube(steel,[10.3,1.31,4.29],[10.3+.72*Math.sin(a),.037,4.29+.72*Math.cos(a)],.025)
  cyl(white,10.12+.2*j,2.23,4.32,.06,.17)
 }
 for(const s of [-1,1])for(let j=0;j<5;j++)solar(10.3+s*(.79+j*.506),1.79,4.29,.489,.61,0)
 // Beidou constellation model with an illuminated globe and tilted orbital rings.
 const bx=18.46,bz=-13.4
 // Printed side return and reflective light coves along the rear wall.
 panel(3,22.12,2.06,-14.02,6.2,4.09,-Math.PI/2,.47,1)
 panel(3,bx,2.11,-17.144,7.24,4.19,0,.5,1)
 panel(3,12.43,2.03,-9.64,5.56,2.88,Math.PI)
 panel(13,12.43,1.63,-9.265,3.34,1.67)
 for(const x of [9.9,14.94])box(light,x,2.1,-9.29,.042,3.42,.051)

 box(0x252336,bx,4.303,bz,6.65,.07,6.64)
 solid(bx,bz,3.88,3.88)
 cyl(steel,bx,.95,bz,.052,1.85)
 const globe=new T.SphereGeometry(.57,36,20,2.89)
 const {position:geo,uv}=globe.attributes,offset=art.p.length/3
 for(let j=0;j<geo.count;j++){
  art.p.push(bx+geo.getX(j),2+geo.getY(j),bz+geo.getZ(j))
  art.uv.push((1539+506*uv.getX(j))/2048,(3+250*uv.getY(j))/2560)
 }
 for(const k of globe.index.array)art.t.push(offset+k)
 for(const a of [0,Math.PI/2])box(ice,bx,.083,bz,2.1,.17,.173,a)
 for(const s of [-1,1]){
  tube(steel,[bx+s*.99,.16,bz],[bx+s*1.58,1.42,bz],.023)
  tube(steel,[bx,.16,bz+s*.99],[bx,1.42,bz+s*1.58],.023)
 }
 for(const y of [.053,4.258])for(const r of [1.08,1.85,2.59])ring(light,bx,y,bz,r,.021)
 for(let j=0;j<5;j++){
  const q=new T.Quaternion().setFromEuler(new T.Euler(.52,j*.645,.32,'YXZ'))
  shape(new T.TorusGeometry(1.69,.014,5,48),0xe1ca96,bx,2,bz,1,1,1,q)
  for(let h=0;h<5;h++){
   const a=h*tau/5+j*.35,v=new T.Vector3(1.69*Math.sin(a),1.69*Math.cos(a),0).applyQuaternion(q)
   box(0xe7b548,bx+v.x,2+v.y,bz+v.z,.16,.17,.15,q)
   box(0x182040,bx+v.x,2+v.y,bz+v.z,.47,.106,.043,q)
  }
 }
 for(const [b,name,options] of [[body,'序厅、环廊及航天器模型',{vertexColors:true}],[glass,'展台与环廊玻璃',{vertexColors:true,transparent:true,opacity:.165,depthWrite:false}],[art,'中国航天事业发展',{map}]]){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
  if(b.c.length)g.setAttribute('color',new T.Float32BufferAttribute(b.c,3))
  if(b.uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
  g.setIndex(b.t)
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({...options,toneMapped:false}))
  mesh.name=name;near.add(mesh)
 }
}
