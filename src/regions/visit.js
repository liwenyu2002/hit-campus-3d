import {boundaryPlan} from '../perimeter.js'
import {prepareMaterials,weather} from './materials.js'
import {surveyDepth,contactPass,sunlight,reflection,windowView} from './optics.js'
import * as T from 'three'
import {sky} from './sky.js'
import {buildKit} from './kit.js'
import {build as wh} from './wh/index.js'
import {build as sz} from './sz/index.js'
import {build as sim} from './sim/index.js'
import {shoreX} from './wh/terrain.js'
import {riverAxis} from './sz/water.js'
import {lakes} from './sz/town.js'
import {S} from './sz/precinct.js'
const D=Math.PI/180,clamp=T.MathUtils.clamp
export const sites={wh:'威海校区',sz:'深圳校区',sim:'松北 · 空间环境地面模拟装置'}
export const inside={
 wh:[6,9,12,13,14,17],sz:[2,5,6,7,11,13,16,20,42],sim:[6,7,16,17]
}
// Scene content only. The common viewer owns the renderer, navigation,
// gestures, performance controls, timeline, map and the animation loop.
export function createRegion(code,renderer,small,env){
 const previous=[renderer.toneMapping,renderer.toneMappingExposure]
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.0
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false
 renderer.shadowMap.needsUpdate=true
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(63,1,.2,8500)
 const root=new T.Group()
 scene.add(root)
 scene.fog=new T.FogExp2(0xc7d7e2,code==='sz'?.000437:.00041)
 const skyTime=sky(scene,code,env)
 const world=buildKit(root,code,{wh,sz,sim}[code])
 const {stops,bounds:[x0,z0,x1,z1],floor,blocked}=world
 const sun=new T.DirectionalLight(0xffe6c7,3.31)
 const mid=new T.Vector3((x0+x1)/2,0,(z0+z1)/2)
 sun.position.set(-.52,.83,.43).multiplyScalar(1450).add(mid)
 sun.target.position.copy(mid)
 sun.castShadow=true
 const span={wh:825,sz:850,sim:555}[code]
 Object.assign(sun.shadow.camera,{near:20,far:3000,left:-span,right:span,bottom:-span,top:span})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.setScalar(Math.min(small?2048:4096,renderer.capabilities.maxTextureSize))
 sun.shadow.normalBias=.29;sun.shadow.bias=-.000047
 const hemi=new T.HemisphereLight()
 scene.add(sun,sun.target,hemi)
 function illuminate(n,[,dir,color,power,top,ground,fill,haze]){
  const light=new T.Vector3(...dir).normalize()
  sun.position.copy(mid).addScaledVector(light,1450)
  sun.color.set(color);sun.intensity=power*.685
  hemi.color.set(top);hemi.groundColor.set(ground);hemi.intensity=fill*1.055
  scene.fog.color.set(haze)
  weather.value=n
  skyTime(n,light)
  for(const o of root.children)o.userData.sunlight?.(light,n)
  sun.shadow.needsUpdate=renderer.shadowMap.needsUpdate=true
 }
 const focus=sunlight(renderer,scene,sun,small),draw=contactPass(renderer,small)
 const reflect=reflection(renderer,scene,small),glass=windowView(renderer,scene,root,small)
 surveyDepth(root)
 const eye=camera.position,subject=new T.Vector3()
 let index=0,walking=false
 const base=document.createElement('canvas')
 const W=base.width=850,H=base.height=660
 const north=code==='wh'?-30:0
 const indoor=i=>inside[code].includes(i)
 const air=i=>{
  const [x,y,z]=stops[i].eye
  return !indoor(i)&&y-floor(x,z,y-1.7)>9
 }
 const lamps=Array.from({length:small?2:4},()=>new T.PointLight(0xffe6c7,0,15,2))
 scene.add(...lamps)
 // Fixed fixtures are placed in the room's local frame. They stay put as
 // visitors turn or walk away. Fade to zero before crossing the exterior.
 const rooms=inside[code].map(i=>{
  const {eye,target,name}=stops[i],p=new T.Vector3(...eye)
  const f=new T.Vector3(...target).sub(p);f.y=0;f.normalize()
  const side=new T.Vector3(-f.z,0,f.x)
  const dark=/极光|极夜/.test(name),tall=/中庭|礼堂|报告|大厅/.test(name)
  const h=tall?3.55:1.72,w=tall?3.75:2.26
  const nodes=lamps.map((_,j)=>p.clone().addScaledVector(f,(j<2?3.3:8.3)*(tall?1.55:1)).addScaledVector(side,(j%2?1:-1)*w).add(new T.Vector3(0,h,0)))
  return {center:p.addScaledVector(f,4),nodes,dark,tall}
 })
 function roomLight(){
  let nearest=Infinity,room
  for(const r of rooms){const d=r.center.distanceTo(eye);if(d<nearest){nearest=d;room=r}}
  const {dark,tall,nodes}=room
  lamps.forEach((l,j)=>{
   l.position.copy(nodes[j])
   l.distance=tall?18:11
   l.color.set(dark?(j%2?0x48d8dd:0x698eff):j<2?0xffe5c2:0xffeddb)
   l.intensity=(tall?32:dark?9:10.4)*(1-T.MathUtils.smoothstep(nearest,tall?13:8,tall?21:13))
  })
 }
 const scale=Math.min((W-52)/(x1-x0),(H-52)/(z1-z0))
 const X=x=>W/2+(x-mid.x)*scale,Z=z=>H/2+(z-mid.z)*scale
 function makePlan(){
  const c=base.getContext('2d')
  c.fillStyle='#e7ede9';c.fillRect(0,0,W,H)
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
   c.fillStyle='#87b9ca'
   for(const [x,z,w,d] of lakes){
    c.beginPath();c.ellipse(X(x*S),Z(z*S),w*S*scale,d*S*scale,0,0,Math.PI*2);c.fill()
   }
   for(const [x,z,u,v,width] of [[153,341,153,402,23],[413,340,413,406,14],[671,261,671,329,14],[853,298,832,350,8]]){
    c.strokeStyle='#fffef6';c.lineWidth=Math.max(2,width*scale);c.beginPath()
    c.moveTo(X(x*S),Z(z*S));c.lineTo(X(u*S),Z(v*S));c.stroke()
   }
  }
  c.lineJoin='round'
  for(const [pts,w] of world.roads){
   if(w<1.6)continue
   c.strokeStyle='#fffef6';c.lineWidth=Math.max(2,w*scale)
   c.beginPath();for(const [x,z] of pts)c.lineTo(X(x),Z(z));c.stroke()
  }
  boundaryPlan(c,code,X(0),Z(0),scale,2.5)
  c.fillStyle='#98a8a4'
  for(const [x,z,w,d,a] of world.mapBlocks){
   c.save();c.translate(X(x),Z(z));c.rotate(-a);c.fillRect(-w*scale/2,-d*scale/2,w*scale,d*scale);c.restore()
  }
  c.fillStyle='#1f4452';c.font='bold 34px CampusSans,CampusSong,sans-serif';c.save();c.translate(W-52,47);c.rotate(code==='wh'?-Math.PI/6:0);c.fillText('N',-13,12);c.restore()
  for(const {eye:[x,,z]} of stops){
   c.beginPath();c.arc(X(x),Z(z),8,0,Math.PI*2);c.fillStyle='#b51d33';c.fill()
   c.lineWidth=2;c.strokeStyle='#fff';c.stroke()
  }
 }
 makePlan()
 let tags=[]
 function plan(map,expanded,pointer){
  const r=map.getBoundingClientRect()
  if(!r.width||!r.height)return
  const k=Math.min(devicePixelRatio,2)
  const w=Math.round(r.width*k),h=Math.round(r.height*k)
  if(map.width!==w||map.height!==h){map.width=w;map.height=h}
  const ctx=map.getContext('2d')
  ctx.setTransform(w/W,0,0,h/H,0,0)
  ctx.drawImage(base,0,0)
  ctx.setTransform(k,0,0,k,0,0)
  const cx=X(eye.x)*r.width/W,cy=Z(eye.z)*r.height/H
  ctx.font='600 '+(small?10:11)+'px CampusSans,CampusSong,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
  tags=[]
  stops.forEach(({name,eye:[x,,z]},i)=>{
   if(!expanded&&(indoor(i)||air(i)))return
   const label=code==='sz'&&i===25?'清华深圳':code==='sz'&&i===32?'北大深圳':name.split(' · ').pop()
   const px=X(x)*r.width/W,py=Z(z)*r.height/H
   const width=ctx.measureText(label).width+8,tx=clamp(px,width/2+2,r.width-width/2-2),ty=py>24?py-14:py+14
   if(width>r.width-4||Math.hypot(tx-cx,ty-cy)<24)return
   if(tags.some(([a,b,u])=>Math.abs(a-tx)<(u+width)/2+4&&Math.abs(b-ty)<19))return
   tags.push([tx,ty,width,i])
   ctx.fillStyle='#fffefbe8';ctx.fillRect(tx-width/2,ty-8,width,16)
   ctx.fillStyle='#273e4b';ctx.fillText(label,tx,ty)
  })
  pointer(ctx,cx,cy,-camera.rotation.y)
 }
 function nearest(e){
  const r=e.currentTarget.getBoundingClientRect(),u=e.clientX-r.left,v=e.clientY-r.top
  const tag=tags.find(([a,b,w])=>Math.abs(u-a)<w/2&&Math.abs(v-b)<10)
  if(tag)return tag[3]
  const x=u*W/r.width,z=v*H/r.height
  let near=Infinity,best=0
  stops.forEach(({eye:[a,,b]},j)=>{const d=Math.hypot(X(a)-x,Z(b)-z);if(d<near){best=j;near=d}})
  return best
 }
 function pose(i){
  index=(i+stops.length)%stops.length
  const stop=stops[index]
  eye.fromArray(stop.eye)
  const target=new T.Vector3().fromArray(stop.target)
  // Compose the tower below the map, the lake between the banks, and the
  // PHBS galleries clear of the entrance soffit on narrow screens.
  if(code==='sz'&&innerWidth<innerHeight){
   if(index===43){
    eye.x=854.2;eye.z=1299.6
    target.x=871;target.z=1289.84
   }else if(index===3){
    eye.set(481*S-7,eye.y+.15,701*S+30)
    target.set(481*S-11.3,target.y+.53,701*S)
   }else if(index===4){
    // Face the full inscription from the far end of the stepping stones.
    const angle=Math.atan2(60,43)
    eye.set(target.x+11.38*Math.sin(angle),eye.y,target.z+11.38*Math.cos(angle))
    target.y+=.06
   }else if(index===33){
    eye.set(717.98*S,2.74,268.54*S)
    target.set(714*S,8.06,246*S)
   }else if(index===27){
    target.set(261*S,31,201*S)
   }else if(index===35){
    eye.set(894*S,1.84,264.95*S)
    target.set(888.55*S,6.1,224*S)
   }else if(index===42){
    eye.x-=5.4*Math.sin(Math.PI/9);eye.z-=5.4*Math.cos(Math.PI/9)
    target.x+=3.4*Math.cos(Math.PI/9)
    target.z-=3.4*Math.sin(Math.PI/9)
    target.y=8.65
   }
  }
  if(code==='wh'&&index===1&&innerWidth<innerHeight){
   eye.set(1.75,world.surface(1.75,407.8)+1.81,407.8)
  }
  if(code==='sim'&&index===21&&innerWidth<innerHeight){
   const a=-14*D,c=Math.cos(a),s=Math.sin(a)
   eye.set(-134*c-144*s,1.76,-144*c+134*s)
   target.set(-131*c-163*s,5.32,-163*c+131*s)
  }
  const f=target.sub(eye).normalize()
  walking=Math.abs(eye.y-floor(eye.x,eye.z,eye.y-1.68)-1.7)<.39
  const portrait=innerWidth<innerHeight
  let fov=portrait?79:code==='wh'&&index===17?71:indoor(index)?58:63
  if(portrait){
   const fit=ratio=>clamp(2*Math.atan(ratio*innerHeight/innerWidth)/D,69,103)
   if(code==='sz'&&index===43)fov=fit(.431)
   if(code==='sz'&&index===4)fov=clamp(2*Math.atan(6.38/11.38*innerHeight/innerWidth)/D,63,112)
   if(code==='wh'&&index===1)fov=fit(.487)
   if(code==='sim'&&index===21)fov=fit(.615)
  }
  if(code==='sz'&&index===27)fov=portrait?49:39
  if(code==='sz'&&portrait&&(index===33||index===35))fov=83
  return [...eye.toArray(),1,Math.atan2(-f.x,-f.z)/D,Math.asin(f.y)/D,fov]
 }
 function move(state,dt,f,r,y,fast){
  const yaw=-state[4]*D
  eye.fromArray(state)
  const alt=eye.y-floor(eye.x,eye.z,eye.y-1.7)-1.7
  const v=walking?(fast?10.2:3.55):Math.min(49,8.2+.33*Math.max(0,alt))*(fast?2.1:1)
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
  eye.toArray(state)
 }
 function render(state,full,w,h,splats,moving){
  eye.fromArray(state)
  camera.rotation.set(state[5]*D,state[4]*D,0,'YXZ')
  camera.aspect=innerWidth/innerHeight;camera.fov=state[6];camera.updateProjectionMatrix()
  roomLight()
  const current=stops[index]
  const focusRange=eye.distanceToSquared(subject.fromArray(current.eye))<256?eye.distanceTo(subject.fromArray(current.target)):0
  focus(camera,focusRange,moving)
  glass(camera,weather.value,indoor(index))
  if(reflect)reflect(camera,code==='wh'?Math.hypot(eye.x,eye.z-119):Math.abs(eye.z-riverAxis(eye.x)),weather.value)
  draw(scene,camera,full,w,h,splats,moving,code+weather.value)
 }
 function dispose(){
  draw.dispose()
  root.userData.shelter.map.dispose()
  const items=new Set()
  scene.traverse(o=>{
   if(o.isInstancedMesh)items.add(o)
   if(o.geometry)items.add(o.geometry)
   if(o.shadow)items.add(o.shadow)
   for(const mat of [o.material].flat())if(mat){
    items.add(mat)
    for(const tex of Object.values(mat))if(tex?.isTexture&&tex!==env)items.add(tex)
   }
  })
  for(const item of items)item.dispose()
  scene.clear()
  renderer.renderLists.dispose()
  ;[renderer.toneMapping,renderer.toneMappingExposure]=previous
  renderer.shadowMap.needsUpdate=true
 }
 return {code,scene,renderer,camera,world,north,air,indoor,pose,render,present:draw.present,plan,nearest,move,illuminate,dispose,
  view:()=>index,flying:()=>!walking,alt:()=>Math.max(0,eye.y-floor(eye.x,eye.z,eye.y-1.7)-1.7)}
}
export {prepareMaterials}
