import * as T from 'three'
import {sky} from './sky.js'
import {buildKit} from './kit.js'
import {build as wh} from './wh/index.js'
import {build as sz} from './sz/index.js'
import {build as sim} from './sim/index.js'
import {shoreX} from './wh/terrain.js'
import {riverAxis} from './sz/water.js'
import css from './visit.css'

const code=location.hash.split('-')[1]
const names={wh:'威海校区',sz:'深圳校区',sim:'空间环境地面模拟装置'}
const $=id=>document.getElementById(id)
const clamp=T.MathUtils.clamp
const glyph=path=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>'
const button=(id,label,path,caption='')=>'<button id="'+id+'" aria-label="'+label+'" title="'+label+'">'+glyph(path)+(caption?'<span>'+caption+'</span>':'')+'</button>'

function start(){
 document.title='哈尔滨工业大学 · '+names[code]
 const style=document.createElement('style');style.textContent=css;document.head.append(style)
 const el=document.createElement('div')
 el.id='tour52'
 el.innerHTML=`
 <div class="head52">
  <label class="pick52">${glyph('M3 20h18M5 18V8h14v10M3 8l9-5 9 5M9 11v6m6-6v6')}
   <select id="area52" aria-label="切换地区">
    <option value="main">哈尔滨本部</option><option value="wh">威海校区</option><option value="sz">深圳校区</option><option value="sim">空间环境地面模拟装置</option>
   </select>
  </label>
  ${button('browse52','选择机位','M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11','机位')}
  ${button('home52','返回起点','M3 10V4m0 6h6M4 9a9 9 0 1 1 1 9')}
  ${button('quality52','原画分辨率','M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5M8 12h8','原画')}
  ${button('snap52','保存画面','M3 7h5l2-3h4l2 3h5v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0')}
 </div>
 <div class="map52" id="map52"><canvas width="744" height="600" id="plan52" aria-label="机位地图，点击放大" role="button" tabindex="0"></canvas></div>
 <div class="places52" id="places52" hidden>
  <div class="filter52"><input type="search" id="search52" aria-label="搜索机位" placeholder="查找建筑或机位">${button('close52','关闭','M6 6l12 12M6 18 18 6')}</div>
  <div class="list52" id="list52"></div>
 </div>
 <div class="pad52" id="pad52"><i></i></div>
 <div class="moves52">${button('up52','上升','M6 15l6-6 6 6')}${button('down52','下降','M6 9l6 6 6-6')}</div>
 <div class="dock52">
  ${button('prev52','上一机位','M15 5l-7 7 7 7')}
  <div class="text52"><div><strong id="name52"></strong><small id="count52"></small></div><p id="note52"></p></div>
  ${button('next52','下一机位','M9 5l7 7-7 7')}
 </div>
 <div class="msg52" id="msg52" hidden></div>
 <div class="help52">拖动转向　WASD 移动　空格上升　Shift 下降　R 加速　H 隐藏界面</div>
 <div class="credit52">实景参考 · 局部推估　<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a></div>`
 const loading=$('loading')
 document.body.replaceChildren(el,loading)
 $('area52').value=code
 if(smallScreen())$('area52').options[3].textContent='松北 · 地面空间站'
 function smallScreen(){return window.innerWidth<=760||matchMedia('(pointer:coarse)').matches}
 $('area52').onchange=e=>{
  location.hash=e.target.value==='main'?'#view-0-0-0':'#region-'+e.target.value+'-0'
  location.reload()
 }
 const small=matchMedia('(pointer:coarse),(max-width:760px)').matches
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false})
 const canvas=renderer.domElement
 canvas.className='frame52'
 el.prepend(canvas)
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.02
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 renderer.shadowMap.needsUpdate=true
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(63,1,.2,8500)
 const root=new T.Group()
 scene.add(root)
 scene.fog=new T.FogExp2(0xc7d7e2,.00055)
 sky(scene,code)
 const world=buildKit(root,code,{wh,sz,sim}[code])
 const {stops,bounds:[x0,z0,x1,z1],floor,blocked}=world
 const sun=new T.DirectionalLight(0xfff0d7,2.45)
 const mid=new T.Vector3((x0+x1)/2,0,(z0+z1)/2)
 sun.position.set(-.52,.83,.43).multiplyScalar(1450).add(mid)
 sun.target.position.copy(mid)
 sun.castShadow=true
 const span={wh:825,sz:850,sim:555}[code]
 Object.assign(sun.shadow.camera,{near:20,far:3000,left:-span,right:span,bottom:-span,top:span})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.setScalar(Math.min(small?2048:4096,renderer.capabilities.maxTextureSize))
 sun.shadow.normalBias=.29;sun.shadow.bias=-.000047
 scene.add(sun,sun.target,new T.HemisphereLight(0xe4f0ff,0xd4c5ac,1.52))
 const menu=$('places52'),keys=new Set(),eye=camera.position
 let view=0,yaw=0,pitch=0,dirty=true,full=!small,walking=false,joyX=0,joyZ=0,last=0,request=0
 const flush=()=>{dirty=true;if(!request)request=requestAnimationFrame(frame)}
 function resize(){
  const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight)
  renderer.setPixelRatio(full?devicePixelRatio:Math.min(devicePixelRatio,small?1.35:1))
  renderer.setSize(w,h,false)
  camera.aspect=w/h;camera.updateProjectionMatrix()
  $('quality52').setAttribute('aria-pressed',String(full))
  flush()
 }
 const map=$('plan52'),ctx=map.getContext('2d')
 const base=document.createElement('canvas')
 const W=base.width=map.width,H=base.height=map.height
 const scale=Math.min((W-52)/(x1-x0),(H-52)/(z1-z0))
 const X=x=>W/2+(x-mid.x)*scale,Z=z=>H/2+(z-mid.z)*scale
 function makePlan(){
  const c=base.getContext('2d')
  c.fillStyle='#e2ebd8';c.fillRect(0,0,W,H)
  if(code==='wh'){
   c.fillStyle='#87b9ca'
   c.beginPath();c.moveTo(0,0)
   for(let z=z0;z<=z1;z+=10)c.lineTo(X(shoreX(z)),Z(z))
   c.lineTo(X(shoreX(z1)),H);c.lineTo(0,H);c.fill()
   for(const x of [-40,51]){c.beginPath();c.ellipse(X(x),Z(124),scale*35,scale*37,0,0,Math.PI*2);c.fill()}
  }else if(code==='sz'){
   c.beginPath();c.lineWidth=37*scale;c.strokeStyle='#87b9ca'
   for(let x=x0;x<=x1;x+=8)c.lineTo(X(x),Z(riverAxis(x)))
   c.stroke()
  }
  c.lineJoin='round'
  for(const [pts,w] of world.roads){
   if(w<1.6)continue
   c.strokeStyle='#fffef6';c.lineWidth=Math.max(2,w*scale)
   c.beginPath();for(const [x,z] of pts)c.lineTo(X(x),Z(z));c.stroke()
  }
  c.fillStyle='#98a8a4'
  for(const [x,z,w,d,a] of world.mapBlocks){
   c.save();c.translate(X(x),Z(z));c.rotate(-a);c.fillRect(-w*scale/2,-d*scale/2,w*scale,d*scale);c.restore()
  }
  c.fillStyle='#1f4452';c.font='bold 34px sans-serif';c.save();c.translate(W-52,47);c.rotate(code==='wh'?-Math.PI/6:0);c.fillText('N',-13,12);c.restore()
  for(const {eye:[x,,z]} of stops){
   c.beginPath();c.arc(X(x),Z(z),8,0,Math.PI*2);c.fillStyle='#96384b';c.fill()
   c.lineWidth=2;c.strokeStyle='#fff';c.stroke()
  }
 }
 function updatePlan(){
  ctx.drawImage(base,0,0);ctx.save();ctx.translate(X(eye.x),Z(eye.z));ctx.rotate(yaw)
  ctx.beginPath();ctx.moveTo(0,-29);ctx.lineTo(20,21);ctx.lineTo(0,14);ctx.lineTo(-20,21);ctx.closePath()
  ctx.strokeStyle='#fff';ctx.lineWidth=7;ctx.stroke();ctx.fillStyle='#036779';ctx.fill();ctx.restore()
 }
 function toggleMap(){map.parentElement.classList.toggle('big52')}
 map.onclick=e=>{
  if(map.parentElement.classList.contains('big52')){
   const r=map.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,z=(e.clientY-r.top)*H/r.height
   let near=30,best=-1
   stops.forEach(({eye:[a,,b]},j)=>{const d=Math.hypot(X(a)-x,Z(b)-z);if(d<near){best=j;near=d}})
   if(best>=0)go(best)
  }
  toggleMap()
 }
 map.onkeydown=e=>{if(e.key==='Enter')toggleMap()}
 function go(index,sync=true){
  view=(index+stops.length)%stops.length
  const stop=stops[view]
  eye.fromArray(stop.eye)
  const f=new T.Vector3().fromArray(stop.target).sub(eye).normalize()
  yaw=Math.atan2(f.x,-f.z);pitch=Math.asin(f.y)
  walking=Math.abs(eye.y-floor(eye.x,eye.z,eye.y-1.68)-1.7)<.39
  camera.fov=innerWidth<innerHeight?79:63;camera.updateProjectionMatrix()
  $('name52').textContent=stop.name
  $('note52').textContent=stop.note||'按实景和校图估算，部分空间为示意。'
  $('count52').textContent=String(view+1).padStart(2,'0')+' / '+stops.length
  menu.hidden=true
  keys.clear();joyX=joyZ=0
  if(sync)location.hash='#region-'+code+'-'+view
  flush()
 }
 function list(){
  const text=$('search52').value.trim().toLowerCase()
  $('list52').replaceChildren()
  stops.forEach(({name},i)=>{
   if(!name.toLowerCase().includes(text))return
   const b=document.createElement('button'),n=document.createElement('small')
   n.textContent=String(i+1).padStart(2,'0')
   b.append(n,name);b.onclick=()=>go(i)
   if(i===view)b.className='here52'
   $('list52').append(b)
  })
  if(!$('list52').childElementCount)$('list52').textContent='没有匹配的机位'
 }
 $('browse52').onclick=()=>{
  menu.hidden=!menu.hidden
  if(!menu.hidden){keys.clear();$('search52').value='';list();if(!small)$('search52').focus()}
 }
 $('close52').onclick=()=>menu.hidden=true
 $('search52').oninput=list
 $('prev52').onclick=()=>go(view-1)
 $('next52').onclick=()=>go(view+1)
 $('home52').onclick=()=>go(0)
 $('quality52').onclick=()=>{full=!full;resize()}
 $('snap52').onclick=()=>{
  renderer.render(scene,camera)
  const a=document.createElement('a')
  a.href=canvas.toDataURL('image/jpeg',.97);a.download=stops[view].name+'.jpg';a.click()
 }
 function move(dt){
  const key=name=>Number(keys.has(name))
  const turn=key('KeyE')-key('KeyQ')
  yaw+=turn*dt*1.65
  const y=key('Space')-Math.max(key('ShiftLeft'),key('ShiftRight'))
  const f=key('KeyW')-key('KeyS')+joyZ,r=key('KeyD')-key('KeyA')+joyX
  if(!(y||f||r))return !!turn
  const alt=eye.y-floor(eye.x,eye.z,eye.y-1.7)-1.7
  const v=(walking?4.7:Math.min(51,11+Math.max(0,alt)*.47))*(keys.has('KeyR')?3.6:1)
  const gain=v*dt/Math.max(1,Math.hypot(f,r))
  const dx=(f*Math.sin(yaw)+r*Math.cos(yaw))*gain,dz=(-f*Math.cos(yaw)+r*Math.sin(yaw))*gain
  const dy=y*dt*Math.max(10,v*.64)
  const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dy),Math.hypot(dx,dz))/.22))
  function traverse(x,z){
   if(x<x0||x>x1||z<z0||z>z1)return false
   const ground=floor(x,z,eye.y-1.7)+1.7
   if(ground>eye.y+.48)return false
   const height=walking?ground:Math.max(eye.y,ground)
   if(blocked(x,height,z))return false
   eye.set(x,height,z);return true
  }
  for(let i=0;i<steps;i++){
   if(dy){
    const ground=floor(eye.x,eye.z,eye.y-1.7)+1.7
    const h=clamp(eye.y+dy/steps,ground,580)
    if(!blocked(eye.x,h,eye.z)){eye.y=h;walking=h<=ground+.001}
   }
   if((dx||dz)&&!traverse(eye.x+dx/steps,eye.z+dz/steps)){
    if(dx)traverse(eye.x+dx/steps,eye.z)
    if(dz)traverse(eye.x,eye.z+dz/steps)
   }
  }
  return true
 }
 function frame(now){
  request=0
  const moved=move(Math.min(.06,(now-last)/1000))
  last=now
  if(dirty||moved){
   camera.rotation.set(pitch,-yaw,0,'YXZ')
   renderer.render(scene,camera);updatePlan()
   dirty=false
  }
  if(moved)request=requestAnimationFrame(frame)
 }
 let drag=null
 canvas.onpointerdown=e=>{
  menu.hidden=true;map.parentElement.classList.remove('big52')
  if(drag)return
  canvas.setPointerCapture(e.pointerId);drag=[e.pointerId,e.clientX,e.clientY]
 }
 canvas.onpointermove=e=>{
  if(drag?.[0]!==e.pointerId)return
  const g=camera.fov*.019/Math.max(310,innerHeight)
  yaw-=(e.clientX-drag[1])*g;pitch=clamp(pitch+(e.clientY-drag[2])*g,-1.55,1.55)
  drag[1]=e.clientX;drag[2]=e.clientY;flush()
 }
 canvas.onlostpointercapture=()=>drag=null
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onwheel=e=>{e.preventDefault();camera.fov=clamp(camera.fov+e.deltaY*.034,22,93);camera.updateProjectionMatrix();flush()}
 const pad=$('pad52')
 function stick(e){
  if(!pad.hasPointerCapture(e.pointerId))return
  const rect=pad.getBoundingClientRect(),x=e.clientX-rect.x-rect.width*.5,y=e.clientY-rect.y-rect.height*.5
  const norm=Math.max(34,Math.hypot(x,y))
  joyX=x/norm;joyZ=-y/norm
  pad.firstChild.style.transform='translate('+34*joyX+'px,'+(-34*joyZ)+'px)';flush()
 }
 pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);stick(e)}
 pad.onpointermove=stick
 pad.onlostpointercapture=()=>{joyX=joyZ=0;pad.firstChild.style.transform=''}
 for(const [id,key] of [['up52','Space'],['down52','ShiftLeft']]){
  $(id).onpointerdown=e=>{e.preventDefault();$(id).setPointerCapture(e.pointerId);keys.add(key);flush()}
  $(id).onlostpointercapture=()=>keys.delete(key)
 }
 addEventListener('keydown',e=>{
  if(e.code==='Escape'){menu.hidden=true;el.classList.remove('clean52');map.parentElement.classList.remove('big52');return}
  if(!menu.hidden||e.ctrlKey||e.altKey||e.metaKey||e.target.tagName==='INPUT')return
  if(['KeyW','KeyS','KeyA','KeyD','KeyR','KeyQ','KeyE','ShiftLeft','ShiftRight','Space'].includes(e.code)){
   e.preventDefault();keys.add(e.code);flush()
  }else if(!e.repeat&&e.code==='KeyH')el.classList.toggle('clean52')
  else if(e.code==='ArrowRight')go(view+1)
  else if(e.code==='ArrowLeft')go(view-1)
 })
 addEventListener('keyup',e=>keys.delete(e.code))
 addEventListener('blur',()=>{keys.clear();joyX=joyZ=0;drag=null})
 addEventListener('resize',resize)
 addEventListener('hashchange',()=>{
  const [,dest,index]=location.hash.split('-')
  if(dest!==code){location.reload();return}
  const i=Number(index)||0
  if(i!==view)go(i,false)
 })
 makePlan();resize();go(Number(location.hash.split('-')[2])||0,false)
 frame(performance.now())
 loading.remove()
 window.region52={world,region:code,scene,renderer,camera,go,frame,view:()=>view}
}

try{start()}catch(e){
 console.error(e)
 const msg=document.createElement('div')
 msg.textContent='暂时无法打开此场景，请确认浏览器已启用硬件加速。'
 const a=document.createElement('a');a.textContent='返回哈尔滨本部';a.href='#view-0-0-0'
 a.onclick=e=>{e.preventDefault();location.hash='#view-0-0-0';location.reload()}
 msg.append(document.createElement('br'),a)
 $('loading')?.replaceChildren(msg)
}
