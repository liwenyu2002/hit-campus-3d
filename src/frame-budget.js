// Measure the browser's idle presentation cadence separately from render
// time. A stable 30 Hz browser can otherwise drive resolution all the way
// down, even if the GPU is finishing every frame within its deadline.
export function refreshClock(){
 let previous,rest=false,interval=1000/60,sample=0,count=0
 return {
  get ms(){return interval},
  observe(now,idle){
   const dt=now-previous
   previous=now
   const quiet=rest&&idle
   rest=idle
   // Some displays increase refresh as soon as the gesture starts.
   if(dt>4&&dt<interval*.78)interval=Math.max(1000/60,dt)
   if(!quiet||!(dt>3&&dt<46)){count=0;return}
   if(!count||Math.abs(dt-sample)>1.5){sample=dt;count=1;return}
   sample+=(dt-sample)/++count
   if(count>=9)interval=Math.max(1000/60,sample)
  }
 }
}
