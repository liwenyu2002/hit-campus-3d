import {outward,inward} from './alignment.js'
import park from './park.json'

const norm = Math.hypot
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v))
const lerp = (a,b,t)=>a+(b-a)*t
const length = (p,q)=>norm(p[0]-q[0],p[1]-q[1])
const mix = (p,q,t)=>[lerp(p[0],q[0],t),lerp(p[1],q[1],t)]

// Cut through corners with tangent quadratics. Resample straight stretches
// too, so the speed envelope can accelerate and brake in physical units.
function makeRun(area,points){
 const samples=[], stops=[]
 let metres=0
 function add([x,z,name]){
  const p=samples[samples.length-1]
  const d=p?norm(p.x-x,p.z-z):0
  const count=Math.ceil(d/.65)
  for(let i=1;i<count;i++){
   samples.push({x:lerp(p.x,x,i/count),z:lerp(p.z,z,i/count),s:metres+d*i/count})
  }
  metres+=d
  const stop=name?{name,x,z,s:metres,area}:null
  if(stop)stops.push(stop)
  samples.push({x,z,s:metres,stop})
 }
 add(points[0])
 for(let i=1;i<points.length-1;i++){
  const p=points[i-1],q=points[i],r=points[i+1]
  if(q[2]){add(q);continue}
  const a=length(p,q),b=length(q,r)
  const cut=Math.min(7,a*.46,b*.46)
  const u=mix(q,p,cut/a),v=mix(q,r,cut/b)
  add(u)
  const count=Math.ceil(cut*4)
  for(let j=1;j<=count;j++){
   const k=j/count
   add(mix(mix(u,q,k),mix(q,v,k),k))
  }
 }
 add(points[points.length-1])
 function segment(key,v){
  let l=0,r=samples.length-1
  while(l+1<r){
   const m=(l+r)>>>1
   if(samples[m][key]>v)r=m
   else l=m
  }
  return l
 }
 function point(s){
  const i=segment('s',s),a=samples[i],b=samples[i+1]
  const t=clamp((s-a.s)/(b.s-a.s),0,1)
  return {x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t)}
 }
 function pose(s){
  const p=point(s),a=point(s-1.37),b=point(s+1.37)
  p.s=s;p.yaw=Math.atan2(a.x-b.x,a.z-b.z)
  return p
 }
 let prev
 for(const p of samples){
  const a=pose(p.s-1.2),b=pose(p.s+1.2)
  const bend=Math.abs(Math.sin(b.yaw-a.yaw))/2.4
  p.v=p.stop?0:Math.min(5.45,Math.sqrt(1.49/Math.max(.01,bend)))
  if(prev)p.v=Math.min(p.v,Math.sqrt(prev.v**2+2*1.17*(p.s-prev.s)))
  prev=p
 }
 // Smooth deceleration to stops and lower speeds before entering a bend.
 for(let j=samples.length-2;j>=0;j--){
  const p=samples[j],q=samples[j+1]
  p.v=Math.min(p.v,Math.sqrt(q.v**2+2*1.41*(q.s-p.s)))
 }
 let time=0
 for(let i=0;i<samples.length;i++){
  const p=samples[i],q=samples[i+1]
  p.time=time
  if(p.stop){
   Object.assign(p.stop,pose(p.s),{arrival:time})
   time+=p.stop.name==='机械楼'?6:4
  }
  p.departure=time
  if(q)time+=2*(q.s-p.s)/(p.v+q.v)
 }
 function at(t){
  const i=segment('time',t),p=samples[i],q=samples[i+1]
  const dt=Math.max(0,t-p.departure)
  const v=lerp(p.v,q.v,dt/(q.time-p.departure))
  const s=p.s+(v+p.v)*.5*dt
  const dwell=t<p.departure?p.stop:null
  return {...pose(s),area,v,dwell,run:api,remain:metres-s}
 }
 const api={pose,area,stops,metres,time,at}
 return api
}

export function service(){
 const runs=[makeRun(0,outward),makeRun(2,park),makeRun(0,inward)]
 const stops=[]
 let period=0
 for(const run of runs){
  run.start=period
  for(const p of run.stops){
   p.t=period+p.arrival
   p.id=stops.length
   stops.push(p)
  }
  period+=run.time
 }
 function at(t){
  t=((t%period)+period)%period
  const run=t<runs[1].start?runs[0]:t<runs[2].start?runs[1]:runs[2]
  const p=run.at(t-run.start)
  p.t=t
  p.next=stops.find(s=>s.t>t+.001)||stops[0]
  return p
 }
 return {period,runs,stops,at}
}

