import {dx,dz} from '../world.js'
import * as T from 'three'
import {passengerCabin} from './cabin.js'
import {fleet} from './vehicle.js'
import {makeStops} from './stops.js'
import {service} from './line.js'
import {bridgeY} from './bridge.js'

const $=id=>document.getElementById(id)
const {sin,cos,atan2,PI,hypot}=Math
const clamp=T.MathUtils.clamp,deg=180/PI
const runs=service(),size=5
const offset=[4.92,3.26,3.9,2.14,4.82,3.14,3.95,3.05,3.06,3.36,3.61,3.35,3.12,3.14,3.14,3.76,4.37,2.33,3.05,2.38]
export function stationSigns(i){
 return makeStops(runs.stops.filter(p=>p.area===i).map(p=>{
  const x=p.x+offset[p.id]*cos(p.yaw),z=p.z-offset[p.id]*sin(p.yaw)
  return {...p,x,z,y:0}
 }))
}
function slope(p){
 const dx=1.5*sin(p.yaw),dz=1.5*cos(p.yaw)
 const front=p.area===2?bridgeY(p.x-dx,p.z-dz):0
 const back=p.area===2?bridgeY(p.x+dx,p.z+dz):0
 p.y=(front+back)*.5
 p.pitch=atan2(front-back,3)
 return p
}
export function traffic({sky,probe,period,weather,beam,cam,mobile,change,begin,drop,refresh,fail,cross,linked}){
 let vehicles,interior,ride=null,area=-1,prev=0,painted=0,checked=0,freeze=false,trip=0
 let clock=runs.stops[1].t+1,nearbyMoving=false
 const points=[],ndc=new T.Vector3()
 const menu=$('stop31'),view=$('seat31'),pause=$('pause31')
 const lastLabel={name:'',time:0}
 const active=()=>Boolean(ride)
 // A common clock drives both campuses. Positions are offset only for drawing.
 function use(i){
  area=i
  $('bus31').hidden=i===1
  if(i!==1&&!vehicles){
   vehicles=fleet(size,probe,period,weather,beam)
   vehicles.forEach(v=>{v.root.userData.mobility=true;sky.add(v.root)})
  }
  if(vehicles)vehicles.forEach(v=>v.root.visible=false)
  if(interior)interior.visible=false
  points.length=0;nearbyMoving=false;checked=prev=0
 }
 function label(p,now){
  const phase=p.dwell?'停靠 · '+p.dwell.name:'下一站 · '+p.next.name
  if(phase!==lastLabel.name||now-lastLabel.time>550){
   lastLabel.name=phase;lastLabel.time=now
   const k=p.dwell||p.next
   menu.value=String(k.id)
   $('next31').title='跳到下一站 · '+p.next.name
   $('local').textContent=phase
   $('where').textContent=(ride.inside?'前排右座':'车外跟拍')+' · '+Math.round(p.v*3.6)+' km/h'
   const former=p.dwell||runs.stops[(p.next.id+runs.stops.length-1)%runs.stops.length]
   const extent=(p.next.t||runs.period)-former.t
   $('ruler').style.transform='scaleX('+clamp((p.t-former.t)/extent,0,1)+')'
   $('ruler').hidden=false
  }
 }
 function resetSeat(inside){
  ride.inside=inside
  ride.pan=inside?4:-138
  ride.tilt=inside?-2.1:-7
  ride.zoom=1
  view.textContent=inside?'车外':'车内'
  view.title=inside?'切换到车外跟拍':'回到前排右座'
  lastLabel.name=''
  refresh()
 }
 function resume(){
  freeze=false;pause.textContent='暂停'
  pause.setAttribute('aria-pressed','false')
 }
 function detach(){
  if(!ride)return
  trip++;ride=null;resume()
  document.body.classList.remove('riding31')
  if(interior)interior.visible=false
  $('ruler').hidden=true
  checked=prev=0;refresh()
 }
 function exit(){
  if(!ride)return
  const p=slope(runs.at(clock))
  detach()
  if(area!==p.area)return
  const side=p.dwell?Math.max(2.1,offset[p.dwell.id]-.99):2.47
  const a=p.yaw,x=p.x+side*cos(a)-.97*sin(a),z=p.z-side*sin(a)-.97*cos(a)
  drop(x,z,atan2(x-p.x,z-p.z)*deg,-6)
 }
 // Camera offsets are local to the vehicle. Only the driver heading changes
 // on bends, user look angles are independent of the timetable.
 function camera(p,v){
  const a=p.yaw, ang=a+ride.pan/deg
  const seat=ride.inside
  const portrait=cam.aspect<.85
  if(seat&&!interior){
   interior=passengerCabin(probe,period)
   interior.userData.mobility=true
   sky.add(interior)
  }
  if(interior){
   interior.visible=seat;interior.userData.setSpeed?.(p.v*3.6)
   interior.position.copy(v.root.position);interior.quaternion.copy(v.root.quaternion)
  }
  v.root.children[0].visible=!seat
  if(seat){
   const eye=ndc.set(.291,1.675,-1.292).applyQuaternion(v.root.quaternion).add(v.root.position)
   return [eye.x,eye.y,eye.z,1,ang*deg,ride.tilt+p.pitch*deg*cos(ride.pan/deg),clamp((portrait?81:66)*ride.zoom,39,92)]
  }
  // Pull the camera in before it meets a wall. The house-side clearance
  // is deliberately smaller than the maximum viewing radius.
  const phi=ride.tilt/deg
  let range=(portrait?8.8:6.67)*ride.zoom
  const X=sin(ang)*cos(phi),Y=-sin(phi),Z=cos(ang)*cos(phi)
  const head=1.32+p.y
  for(let r=2.69;r<range;r+=.23){
   if(!clearRay(p.x+r*X,head+r*Y,p.z+r*Z)){range=Math.max(2.67,r-.23);break}
  }
  return [p.x+range*X,Math.max(.38,head+range*Y),p.z+range*Z,1,ang*deg,ride.tilt,portrait?72:53]
 }
 let clearRay=()=>true
 function show(p,now){
  const main=vehicles[0]
  main.root.visible=true
  main.update(slope(p));label(p,now)
  return camera(p,main)
 }
 async function start(t,inside=true,crossing=false){
  const pose=runs.at(t),next=pose.area
  const old=crossing&&ride?{...ride}:null
  detach()
  const serial=++trip
  if(next!==area){
   const notice=$('transfer31')
   notice.hidden=crossing
   notice.textContent=(crossing?'跨区转场 · ':'前往')+(next===2?'科学园':'一校区')
   try{await change(next,null,crossing?{join34:true}:null)}finally{if(serial===trip)notice.hidden=true}
   if(serial!==trip||area!==next)return
  }
  resume()
  begin()
  clock=pose.t;ride={};prev=0
  resetSeat(inside)
  if(old)Object.assign(ride,old)
  document.body.classList.add('riding31')
  sample(performance.now(),true)
  refresh()
 }
 function station(id,inside=true){
  const p=runs.stops[id]
  return p?start(p.t+.29,inside):Promise.resolve()
 }
 function play(i,local,inside){
  const list=runs.stops.filter(p=>p.area===i)
  return station((list[local]||list[0]||runs.stops[0]).id,inside)
 }
 function sample(now,force){
  if(!vehicles||area===1||area<0)return false
  // Use every animation frame for a moving bus in view. Retain idle throttling elsewhere.
  if(!ride&&!nearbyMoving&&now-checked<(mobile?54:33)&&!force)return false
  checked=now
  nearbyMoving=false
  let draw=false
  for(let j=0;j<size;j++){
   const v=vehicles[j],p=runs.at(clock+runs.period*j/size)
   const was=points[j]
   points[j]=p
   if(!j&&ride){
    if(p.area!==area){
     if(!cross(p.area)){
      start(clock,ride.inside,true).catch(fail)
      return false
     }
     area=p.area
    }
    const eye=show(p,now)
    ride.eye=eye
    if(force||!p.dwell||p.dwell!==was?.dwell)draw=true
    continue
   }
   v.root.children[0].visible=true
   if(p.area!==area&&!linked()){v.root.visible=false;continue}
   slope(p)
   if(p.area!==area){
    p.x+=dx(p.area,area);p.z+=dz(p.area,area)
   }
   const range=hypot(p.x-cam.position.x,p.z-cam.position.z,cam.position.y)
   const close=range<(mobile?84:142)
   v.root.visible=range<(mobile?285:435)
   if(!v.root.visible)continue
   if(close&&!freeze&&(!p.dwell||was?.dwell!==p.dwell)){
    ndc.set(p.x,1.4,p.z).project(cam)
    const extra=1+5/Math.max(1,range)
    if(ndc.z>0&&ndc.z<=1&&Math.abs(ndc.x)<extra&&Math.abs(ndc.y)<extra){draw=true;nearbyMoving=true}
   }
   v.update(p)
  }
  return draw
 }
 function frame(now,blocked,force){
  const dt=prev?clamp((now-prev)*.001,0,.13):0
  prev=now
  if(blocked||area===1||document.hidden||area<0)return false
  if(!freeze)clock=(clock+dt)%runs.period
  const draw=sample(now,force)
  if(draw&&!freeze){painted=now;return true}
  return false
 }
 function map(q,ox,oz,unit){
  if(area===1)return
  q.save()
  if(ride){
   q.strokeStyle='#11619f';q.lineWidth=2.6;q.lineJoin='round'
   for(const r of runs.runs){
    if(r.area!==area&&!linked())continue
    q.save();q.translate(dx(r.area,area)*unit,dz(r.area,area)*unit)
    q.beginPath()
    for(let s=0;s<=r.metres;s+=Math.max(3,6/unit)){
     const t=r.pose(s);q.lineTo(ox+unit*t.x,oz+unit*t.z)
    }
    q.stroke()
    for(const t of r.stops){
     q.beginPath();q.arc(ox+unit*t.x,oz+unit*t.z,3.5,0,PI*2)
     q.fillStyle='white';q.fill();q.lineWidth=1.66;q.stroke()
    }
    q.restore()
   }
  }
  points.forEach((p,i)=>{
   if(!p||p.area!==area&&!linked()||(ride&&!i))return
   const x=ox+p.x*unit,z=oz+p.z*unit
   q.fillStyle='#0e579a';q.strokeStyle='white';q.lineWidth=1.5
   q.beginPath();q.arc(x,z,4.35,0,PI*2);q.fill();q.stroke()
  })
  q.restore()
 }
 for(const p of runs.stops){
  const group=p.id<8?'去程':p.id>12?'回程':'科学园'
  menu.add(new Option(group+' · '+p.name,p.id))
 }
 $('bus31').onclick=()=>{
  const list=runs.stops.filter(p=>p.area===area)
  const p=cam.position.y>35?list[0]:list.reduce((a,b)=>{
   const d=q=>hypot(q.x-cam.position.x,q.z-cam.position.z)
   return d(a)<d(b)?a:b
  })
  if(p)station(p.id).catch(fail)
 }
 menu.onchange=()=>{menu.blur();station(+menu.value,ride.inside).catch(fail)}
 pause.onclick=()=>{
  if(freeze)resume()
  else{freeze=true;pause.textContent='继续';pause.setAttribute('aria-pressed','true')}
  refresh()
 }
 view.onclick=()=>resetSeat(!ride.inside)
 $('next31').onclick=()=>station(runs.at(clock).next.id,ride.inside).catch(fail)
 $('leave31').onclick=exit
 function look(dx,dy){
  ride.pan+=dx
  ride.tilt=clamp(ride.tilt+dy,ride.inside?-72:-51,ride.inside?72:1.8)
  refresh()
 }
 function zoom(f){ride.zoom=clamp(ride.zoom*Math.sqrt(f),.7,1.52);refresh()}
 function key(code){
  if(!ride)return false
  switch(code){
   case 'Escape':exit();return true
   case 'KeyC':view.click();return true
   case 'KeyF':case 'KeyV':case 'Home':resetSeat(ride.inside);return true
   case 'Space':pause.click();return true
   case 'KeyD':case 'ArrowRight':look(-9,0);return true
   case 'KeyA':case 'ArrowLeft':look(9,0);return true
   case 'KeyW':case 'ArrowUp':look(0,6);return true
   case 'KeyS':case 'ArrowDown':look(0,-6);return true
   default:return false
  }
 }
 return {frame,active,play,station,look,zoom,use,detach,exit,map,key,
   get eye(){return ride?.eye},get moving(){return painted>0&&performance.now()-painted<98&&!freeze},
   set clearance(fn){clearRay=fn},
   status(){const p=runs.at(clock);return {riding:!!ride,inside:!!ride?.inside,paused:freeze,t:clock,current:p.dwell?.name,next:p.next.name,x:p.x,z:p.z,v:p.v,area:p.area,period:runs.period}}
 }
}
