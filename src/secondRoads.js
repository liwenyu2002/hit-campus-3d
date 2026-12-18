// Survey metres, X east, Z south. Campus map and © OpenStreetMap contributors
// (338594463–465, 338594653–654, 338594803–808, 393705247, 1057526081,
// 1082008587–589). Widths, bend fillets and markings are visual estimates.
export const west=[-193.7,-268.2]
const north=[-104,-497.5],bend=[185.4,-493.3]
const cross=[-107.5,-269.8],tee=[-1.5,-268.3],elbow=[186,-270.6]
const corner=[-203.5,-268],turn=[-226.9,-253.5]
const axis=(half,path,paint=true)=>({half,path,paint})
const outside=[
 axis(7.25,[[-436,-280.14],[-341.4,-268.1],turn,[-222.3,-253.45],[-218.6,-254.4],[-215.2,-257.1],[-208.2,-264.3],corner],false),
 axis(4.1,[[-205.5,-516.8],corner],false),
 axis(4.1,[[-227.8,-523.5],turn],false),
 axis(7.31,[[-218.95,-513],[-218.05,-370.6],[-215.6,-284]],false)
]
export const secondRoads=[
 ...outside,
 axis(3.55,[corner,west,cross,tee,elbow]),
 axis(3.45,[[-109.44,-546],[-109.44,-511],north,cross,[-103.1,31.4],[-102.9,81.8]]),
 axis(3.45,[north,[-3.8,-497],[67,-493.6],bend,[292,-493.3]]),
 axis(3.55,[bend,elbow,[186.9,32.1],[188.1,81.6]]),
 axis(2.75,[[-3.8,-497],tee],false),
 axis(2.97,[[-106,-162],[95,-161],[100,32.1],[100.4,80.9]],false),
 axis(3.05,[[-103.1,31.4],[-50.7,31.8],[-25,70.1]],false),
 axis(3.05,[[23.1,70.4],[43.3,32.1],[186.9,32.1]],false),
 axis(3.12,[[-193,69.3],[-159,75],[-102.9,81.8],[-64.9,81.5],[-49.7,79],[-25,70.1]],false),
 axis(3.12,[[23.1,70.4],[39,76.7],[53.4,80.6],[100.4,80.9],[188.1,81.6]],false)
]
// Clear the former offset axes, but leave buildings, courts, the front
// forecourt and perpendicular paths beyond the road shoulders untouched.
const legacy=[
 axis(5.15,[[-196,-261],[188,-268]]),
 axis(4.75,[[-102,66],[-102,-548]]),
 axis(4.95,[[187,16],[189,-487]]),
 axis(4.65,[[-108,-494],[293,-494]]),
 axis(3.97,[[-3.8,-497],[185.4,-496.1]]),
 axis(3.97,[[-104,-547],[-104,-497.5]]),
 axis(4,[[-4,-276],[-3,-501]]),
 axis(4.35,[[-118,34],[-47,34]]),
 axis(4.35,[[43,34],[193,34]]),
 axis(4.15,[[-199,69],[-95,74],[-54,74.4]]),
 axis(4.15,[[52,75],[192,76]])
]
function span([x,z],[X,Z]){
 const len=Math.hypot(X-x,Z-z)
 return {x,z,len,c:(X-x)/len,s:(Z-z)/len}
}
function runs({half,path}){
 return path.slice(1).map((end,j)=>({...span(path[j],end),half}))
}
const stretches=secondRoads.flatMap(runs),old=legacy.flatMap(runs)
function clearance(x,z,segments){
 let best=Infinity
 for(const a of segments){
  const u=x-a.x,v=z-a.z,t=Math.max(0,Math.min(a.len,u*a.c+v*a.s))
  const dx=u-t*a.c,dz=v-t*a.s,d=dx*dx+dz*dz
  if(d<256)best=Math.min(best,Math.sqrt(d)-a.half)
 }
 return best
}
export function secondEdge(x,z){
 return clearance(x,z,stretches)
}
export function outdatedEdge(x,z){
 return clearance(x,z,old)<.25||secondEdge(x,z)<2.09
}
export function westPlan(ctx){
 ctx.save()
 ctx.lineJoin=ctx.lineCap='round'
 function draw(lines,extra,color){
  ctx.strokeStyle=color
  for(const {path,half} of lines){
   ctx.beginPath()
   ctx.moveTo(...path[0])
   for(const pt of path.slice(1))ctx.lineTo(...pt)
   ctx.lineWidth=2*(half+extra)
   ctx.stroke()
  }
 }
 draw(legacy,.2,'#aec192')
 draw(secondRoads,1.92,'#cbb7a1')
 draw(secondRoads,0,'#747b81')
 ctx.setLineDash([3,4])
 draw(secondRoads.filter(a=>a.paint).map(a=>({...a,half:.29})),0,'#ebd696')
 ctx.setLineDash([])
 ctx.fillStyle='#49525a'
 ctx.beginPath()
 ctx.moveTo(-225.5,-361)
 ctx.lineTo(-210.2,-361)
 ctx.lineTo(-208.4,-284)
 ctx.lineTo(-222.8,-284)
 ctx.fill()
 ctx.fillStyle='#f1e3cd'
 ctx.fillRect(west[0]-1.92,west[1]-11.78,5.84,5.5)
 ctx.fillStyle='#354967'
 for(const v of [-6.22,3.72])ctx.fillRect(west[0]-.93,west[1]+v,2.3,2.5)
 ctx.restore()
}

// One distance field on the actual ground, including the off-campus mesh.
// No coplanar road decals. A shared arc length keeps paint in phase at bends.
const f=n=>n.toFixed(3)
const point=p=>'vec2('+p.map(f).join(',')+')'
function evaluate(lines,erase=false){
 return lines.map(({half,path,paint})=>{
  const margin=half+(erase?1:3.2)
  const bounds=[0,1].map(k=>path.map(p=>p[k]))
  const lo=point(bounds.map(a=>Math.min(...a)-margin)),hi=point(bounds.map(a=>Math.max(...a)+margin))
  let length=0
  const checks=path.slice(1).map((b,j)=>{
   const a=path[j],d=length
   length+=span(a,b).len
   return `segment31(p,${point(a)},${point(b)},${f(d)},hit);`
  }).join('\n')
  return `if(all(greaterThan(p,${lo}))&&all(lessThan(p,${hi}))){
    vec2 hit=vec2(999999.,0.);
    ${checks}
    float sd=sqrt(hit.x)-${f(half)};
    ${erase?'old=min(old,sd);':`
    next=min(next,max(best.x,sd));
    if(sd<best.x)best=vec4(sd,hit.y,${f(half)},${paint?'1.':'0.'});`}
  }`
 }).join('\n')
}
export function secondField(city=false){
 return `
 vec4 roads67(vec2 p,out float next,out float old){
   vec4 best=vec4(99.,0.,0.,0.);
   next=99.;old=99.;
   if(p.x< -194.&&p.y< -240.){
    ${evaluate(outside)}
   }
   ${city?'':`if(p.x> -209.&&p.x<301.&&p.y<89.&&p.y> -554.){
    ${evaluate(secondRoads.slice(outside.length))}
    ${evaluate(legacy,true)}
   }`}
   return best;
 }
 bool cutting67(vec2 p){
   return p.y> -361.&&p.y< -284.&&abs(p.x+215.6-.02829*(p.y+284.))<7.38;
 }
 float approach67(vec2 p,vec4 r,float aa){
   if(p.x> -198.||p.y> -241.)return 0.;
   float dash=band30(mod(r.y+1.,6.)-3.,1.39,aa);
   float side=r.x+r.z;
   float onRamp=smoothstep(-277.,-273.,p.y)*(1.-smoothstep(-211.,-206.,p.x));
   float turn=band30(side-3.28,.067,aa)*onRamp*step(7.,r.z);
   float link=band30(side,.067,aa)*step(4.,r.z)*(1.-step(5.,r.z));
   link*=1.-smoothstep(-282.,-276.,p.y);
   return max(turn,link)*dash*min(1.,.072/aa);
 }
 float streetPaint67(vec2 p,float aa){
   if(p.y< -285.&&p.y> -514.){
     float mid=p.y< -370.6?-218.05+.00632*(p.y+370.6):-215.6+.02829*(p.y+284.);
     float x=abs(p.x-mid);
     return band30(mod(p.y,8.)-4.,1.65,aa)*band30(x-3.59,.075,aa)*min(1.,.08/aa);
   }
   return 0.;
 }
 `
}
export const cityAsphalt=`
 if(townPoint.x< -194.&&townPoint.z< -240.){
   vec2 p=townPoint.xz;
   if(cutting67(p))discard;
   float n67,l67;
   vec4 r67=roads67(p,n67,l67);
   if(r67.x<2.03){
     float aa=.16;
     vec3 macadam=mix(vec3(.106,.111,.118),vec3(.65),max(streetPaint67(p,aa),approach67(p,r67,aa)));
     if(p.x< -235.&&r67.z>7.)macadam=mix(macadam,vec3(.884,.564,.105),band30(r67.x+r67.z,.091,aa)*.57*smoothstep(-334.,-330.,p.x));
     diffuseColor.rgb=mix(macadam,vec3(.277,.244,.206),smoothstep(-aa,aa,r67.x));
   }
 }
`

// Select material before the normal/roughness lookup. The underlying atlas
// contains both the old manually drawn roads and the survey roads.
export const roadLayers=`
  if(cutting67(place.xz))discard;
  float next67,old67;
  vec4 r67=roads67(place.xz,next67,old67);
  bool edge67=r67.x<2.04;
  bool fill67=old67<.16&&signed30.y<.48;
  if(edge67||fill67){
    signed30=clamp(vec2(-r67.x,r67.x-2.04),vec2(-2.15,-1.36),vec2(2.15,1.36));
    layer=edge67?3.:2.;
    base=r67.x<0.?vec3(.159,.164,.176):edge67?vec3(.392,.287,.218):vec3(.181,.31,.068);
    diffuseColor.rgb=base;
  }
`
export const roadFinish=`
  if(edge67){
    vec2 p=place.xz;
    float dist67=r67.x+r67.z;
    float lane=abs(dist67-1.76);
    float tire=band30(lane-.818,.255,.21);
    float gutter=1.-smoothstep(.085,.51,abs(r67.x));
    float grain=clamp(.981+(anti.r-.48)*.54+.26*dust27*sharp27+.134*broad27,.651,1.42);
    vec3 asphalt=vec3(.104,.112,.123)*grain*(1.-.108*tire-.248*gutter);
    float ink=band30(dist67,.075,aa30)*band30(mod(r67.y+1.5,6.)-3.,1.48,aa30);
    ink*=min(1.,.081/aa30)*r67.w*smoothstep(.85,2.56,next67);
    float white=max(streetPaint67(p,aa30),approach67(p,r67,aa30));
    if(p.x< -99.&&p.y> -278.&&p.y< -259.){
      // Paired approaches to the first crossroads. No centre line through
      // crosswalks or through the forecourt between the two pedestrian exits.
      float walk=min(abs(p.x+178.8),abs(p.x+114.8));
      float stripe=band30(mod(p.y+.16,.92)-.46,.236,aa30)*min(1.,.25/aa30);
      float wide=band30(walk,1.58,aa30);
      white=max(white,wide*stripe*band30(dist67,3.06,aa30));
      ink*=smoothstep(1.68,2.18,walk)*smoothstep(-190.,-186.,p.x);
      float ahead=min(abs(p.x+167.3),abs(p.x+126.3));
      float diamond=abs(lane+.49*ahead-.596);
      white=max(white,band30(diamond,.071,aa30)*min(1.,.074/aa30));
    }
    if(p.x< -235.&&r67.z>7.){
      ink=band30(dist67,.091,aa30)*min(1.,.097/aa30)*smoothstep(-334.,-330.,p.x);
    }
    float paint=clamp(.91+(anti.g-.5)*.83+.212*sharp27*dust27,.44,1.);
    asphalt=mix(asphalt,vec3(.884,.564,.105),ink*paint);
    asphalt=mix(asphalt,vec3(.708,.71,.662),white*paint);
    float seed67;
    vec2 uv67=vec2(r67.y,r67.x);
    float grout=joint30(uv67,vec2(.225,.112),.5,.0048,px30,seed67);
    vec3 clay67=r67.w>.5?vec3(.356,.179,.118):vec3(.304,.268,.225);
    vec3 paving=clay67*(1.+.29*seed67+.128*broad27+.206*sharp27*dust27-.416*grout);
    float border=band30(r67.x-.087,.086,aa30)*min(1.,.092/aa30);
    vec3 curb67=r67.w>.5?vec3(.784,.495,.097):vec3(.426,.401,.342);
    diffuseColor.rgb=mix(mix(paving,asphalt,rd30),curb67*grain,border);
    roughnessFactor=clamp(.811-.133*tire*rd30+.151*dust27+.114*broad27,.47,.94);
    bump*=.768;
  }
`
