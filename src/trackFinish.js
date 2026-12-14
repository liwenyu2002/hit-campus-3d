// The surveyed outline is skewed relative to the street grid. Recover the
// axes from the track straights, the centres of both bends and the goalposts.
// Paint is evaluated on the actual terrain triangles, so the sloped ground
// and the paint share every depth sample, including in the distance.
export function removeTrackPaint(root){
 const stadium=root.getObjectByName('一校区体育场')
 if(!stadium)return
 stadium.traverse(o=>{
  if(!o.isMesh||o.material?.name!=='建筑与景观')return
  const g=o.geometry,p=g.attributes.position,id=g.index?.array
  const kept=[]
  for(let i=0;i<(id?id.length:p.count);i+=3){
   const a=id?id[i]:i,b=id?id[i+1]:i+1,c=id?id[i+2]:i+2
   const y=p.getY(a),mm=Math.round(y*1000)
   if((mm===12||mm===17||mm===19||mm===23)&&
      Math.abs(y*1000-mm)<.05&&Math.abs(p.getY(b)-y)<.00005&&Math.abs(p.getY(c)-y)<.00005)continue
   kept.push(a,b,c)
  }
  if(kept.length<(id?id.length:p.count))g.setIndex(kept)
 })
}
export const trackHelpers=`
 // Pixel footprint integral of a painted stripe. Retain coverage on distant bends.
 float paint44(float d,float w,float pixel){
   float p=max(.002,pixel);
   return clamp((min(d+.5*p,w)-max(d-.5*p,-w))/p,0.,1.);
 }
 float box44(vec2 p,vec2 size){
   vec2 e=abs(p)-size;
   return max(e.x,e.y);
 }
 // White stencilled numbers on the home straight. Bits run clockwise from the top.
 float bib44(vec2 p,int lane,float aa){
   int bits=lane==1?6:lane==2?91:lane==3?79:lane==4?102:lane==5?109:lane==6?125:lane==7?7:127;
   p.x+=.105*p.y;
   float d=1.;
   if((bits&1)!=0)d=min(d,box44(p-vec2(0.,.52),vec2(.214,.049)));
   if((bits&2)!=0)d=min(d,box44(p-vec2(.204,.26),vec2(.049,.26)));
   if((bits&4)!=0)d=min(d,box44(p-vec2(.204,-.26),vec2(.049,.26)));
   if((bits&8)!=0)d=min(d,box44(p-vec2(0.,-.52),vec2(.214,.049)));
   if((bits&16)!=0)d=min(d,box44(p-vec2(-.204,-.26),vec2(.049,.26)));
   if((bits&32)!=0)d=min(d,box44(p-vec2(-.204,.26),vec2(.049,.26)));
   if((bits&64)!=0)d=min(d,box44(p,vec2(.21,.049)));
   return 1.-smoothstep(-aa,aa,d);
 }
`
export const trackFinish=`
 {
   vec2 uv44=mat2(.64278761,.76604444,.76604444,-.64278761)*(place.xz-vec2(692.928,-682.));
   uv44+=vec2(-.0016*uv44.y,.06784*uv44.x);
   vec2 bend44=vec2(uv44.x,max(0.,abs(uv44.y)-40.30)*1.012);
   float r44=length(bend44);
   vec2 dx44=dFdx(uv44),dy44=dFdy(uv44);
   float pixel44=max(.002,fwidth(r44));
   vec2 footprint44=max(vec2(.002),abs(dx44)+abs(dy44));
   if(r44<46.45){
     vec2 q=abs(uv44);
     float edge44=max(.002,.52*pixel44);
     float lane44=clamp((r44-33.09)/1.246,0.,8.);
     float laneX44=(fract(lane44)-.5)*1.246;
     float ink44=paint44((lane44-floor(lane44+.5))*1.246,.033,pixel44);
     ink44*=smoothstep(32.99,33.065,r44)*(1.-smoothstep(43.085,43.15,r44));
     float inner44=1.-smoothstep(32.87-edge44,32.87+edge44,r44);
     float band44=smoothstep(43.22-edge44,43.22+edge44,r44);
     mat2 turn44=mat2(.87,.49,-.49,.87);
     float mottling44=textureGrad(clay,vec3(turn44*uv44*.051,0.),turn44*dx44*.051,turn44*dy44*.051).r;
     vec3 surface44;
     vec4 pores44;
     if(r44<33.05){
       // Alternating pile direction, inlaid seams, light wear at the spot and mouths.
       vec2 tile44=vec2(.67,1.25);
       vec4 fibre44=textureGrad(clay,vec3(uv44*tile44,4.),dx44*tile44,dy44*tile44);
       pores44=textureGrad(grain,vec3(uv44*tile44,4.),dx44*tile44,dy44*tile44);
       float green44=textureGrad(clay,vec3(turn44*uv44*.18,4.),turn44*dx44*.18,turn44*dy44*.18).g;
       float stripe44=smoothstep(-.055-footprint44.y,.055+footprint44.y,sin(uv44.y*.392699));
       float fibreLevel44=clamp(.45+.93*fibre44.g+.53*green44+.11*mottling44,.61,1.38);
       float join44=paint44(abs(fract(uv44.y*.25+.5)-.5)*4.,.012,footprint44.y);
       float wear44=exp(-dot(uv44,uv44)*.048)+exp(-.048*q.x*q.x-.127*(q.y-46.)*(q.y-46.));
       vec3 tint44=mix(vec3(.045,.193,.059),vec3(.076,.253,.075),stripe44);
       surface44=mix(tint44,vec3(.155,.197,.069),wear44*.46)*fibreLevel44*(1.-.125*join44);
       // Align the goal line to the actual goal feet in the model.
       float border44=abs(box44(uv44,vec2(30.17,47.97)));
       float mid44=max(q.y,q.x-30.17);
       float circle44=abs(length(uv44)-8.32);
       float goal44=47.97-q.y;
       float boxD44=min(abs(box44(vec2(q.x,goal44-7.54),vec2(18.32,7.54))),
                        abs(box44(vec2(q.x,goal44-2.52),vec2(8.38,2.52))));
       float arc44=max(abs(length(vec2(q.x,goal44-10.05))-8.32),15.08-goal44);
       float spots44=min(length(uv44),length(vec2(q.x,goal44-10.05)));
       float corner44=max(abs(length(q-vec2(30.17,47.97))-.92),max(q.x-30.17,-goal44));
       float line44=min(min(border44,mid44),min(min(circle44,boxD44),min(arc44,corner44)));
       float fp44=max(.002,max(footprint44.x,footprint44.y)*.85);
       float paintF44=max(paint44(line44,.063,fp44),paint44(spots44,.127,fp44));
       surface44=mix(surface44,vec3(.763,.79,.696)*(.78+.24*fibreLevel44),paintF44);
       if(r44>32.6)surface44=mix(vec3(.241,.058,.046),surface44,inner44);
       grass=true;
     }else{
       vec4 rubber44=textureGrad(clay,vec3(place.xz*.5,11.),gradU13*.5,gradV13*.5);
       pores44=textureGrad(grain,vec3(place.xz*.5,11.),gradU13*.5,gradV13*.5);
       float chip44=textureGrad(clay,vec3(turn44*uv44*1.9,11.),turn44*dx44*1.9,turn44*dy44*1.9).r;
       float speck44=clamp(.25+.84*rubber44.r+.41*chip44+.34*mottling44,.64,1.21);
       float wear44=exp(-10.*laneX44*laneX44)*(1.-band44)*(.69+.31*cos(lane44*.86));
       surface44=mix(vec3(.402,.063,.046),vec3(.295,.054,.041),band44);
       surface44*=speck44*(1.-.119*wear44);
       if(lane44>0.&&lane44<8.){
         float straight44=uv44.x<0.?uv44.y:-uv44.y;
         float finish44=paint44(straight44-37.2,.039,footprint44.y);
         float cross44=paint44(straight44+37.2,.033,footprint44.y);
         float stag44=paint44(straight44+35.75-3.91*floor(lane44),.029,footprint44.y);
         float tick44=paint44(abs(mod(straight44+5.,10.)-5.),.024,footprint44.y);
         tick44*=smoothstep(.41,.5,abs(laneX44))*(1.-smoothstep(37.,39.,q.y));
         float dash44=max(finish44,max(cross44,max(tick44,stag44)));
         if(abs(straight44-36.)<.94){
           vec2 num44=vec2(-laneX44,straight44-36.);
           dash44=max(dash44,bib44(num44,1+int(floor(lane44)),max(.007,px30*.59)));
         }
         ink44=max(ink44,dash44);
         float flag44=box44(vec2(laneX44,straight44+22.5),vec2(.11,.072));
         surface44=mix(surface44,vec3(.76,.49,.065),1.-smoothstep(-edge44,edge44,flag44));
       }
       surface44=mix(surface44,vec3(.855,.809,.693)*(.78+.21*speck44),ink44);
       grass=false;
     }
     // Open drainage channel along the inside kerb and a concrete apron outside.
     float channel44=paint44(r44-32.925,.113,pixel44);
     float along44=q.y<=40.3?uv44.y:sign(uv44.y)*(40.30+33.*atan(bend44.y,max(.0001,q.x)));
     float grate44=1.-smoothstep(.13,.25,abs(fract(along44*12.)-.5));
     grate44=mix(grate44,.375,smoothstep(.015,.091,px30));
     surface44=mix(surface44,vec3(.30,.314,.304)*(.24+.76*grate44),channel44);
     float joint44=paint44(abs(fract(along44*.5+.5)-.5)*2.,.007,px30);
     vec3 concrete44=vec3(.295,.286,.264)*(.72+.61*mottling44)*(1.-.45*joint44);
     surface44=mix(surface44,concrete44,smoothstep(44.07-edge44,44.07+edge44,r44));
     diffuseColor.rgb=surface44*(.84+.16*pores44.a);
     bump=(pores44.xy-.5)*mix(1.88,1.22,inner44);
     roughnessFactor=.703+.185*pores44.b;
     reflectAmt=.0;
     tile=false;
   }
 }
`
