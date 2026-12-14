import {ShapeUtils,Vector2} from 'three'

// 西大直街南侧。沿街三处轮廓被早期边界过滤剔除。平台沿用 OSM 轮廓，
// 上部建筑按临街照片拆分。高度、退台和背立面为估计，见 docs/街区参考.md。
const podium=[[305.1,237.7],[329.9,205.4],[342.2,173],[345.3,133.6],[253.2,132.7],[226.3,162.9],[254.4,190.6],[267.5,176.3],[262.8,167.8],[263.3,163.1],[266.8,158.2],[291.5,159.7],[293.9,167.4],[292.6,177.6],[286.3,189.1],[272,205.9]]
const east=[[71.8,138.5],[67,126.4],[9.7,127.6],[9.3,169.1],[12.3,172.8],[22.5,167.1],[23.5,138.6],[36.1,138.3],[43.3,154.1]]
const west=[[-10.8,144.9],[-10.4,129.9],[-32.2,130],[-31.7,144.6]]
const footprints=[podium,east,west]
export function keepTree46([x,z]){
 if(x< -35||x>348||z<124||z>240)return true
 for(const ring of footprints){
  let inside=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const [a,b]=ring[i],[c,d]=ring[j]
   if((z<b)!=(z<d)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside
  }
  if(inside)return false
 }
 return true
}

// Continuous panel and floor coordinates around curved glazing. Shares the
// district material and depth pass. No synchronous textures or per-frame work.
export const facade46=`
 if(layoutTown.z>9.5){
   float style=layoutTown.z;
   float frame=1.-smoothstep(.015,.047+w.x,abs(abs(t.x)-.46));
   float row=smoothstep(.31-w.y,.35+w.y,abs(t.y));
   float sash=1.-smoothstep(.008,.016+w.x,abs(t.x));
   vec3 glass=mix(vec3(.056,.081,.108),vec3(.204,.242,.263),rng);
   glass+=vec3(.086,.071,.049)*step(.66,rng);
   vec3 tile=vec3(.57,.394,.271);
   float mask=0.;
   if(style<10.5){
     // Enclosed loggias and projecting window bays.
     float pier=smoothstep(.348-w.x,.407+w.x,abs(t.x));
     float sill=smoothstep(.38-w.y,.425+w.y,abs(t.y));
     mask=(1.-pier)*(1.-row)*(.91-.68*sash*fine);
     tile*=.66+.34*sill;
     tile*=1.-.52*fine*(1.-smoothstep(.019,.076+w.y,abs(t.y-.362)));
   }else if(style<11.5){
     mask=(1.-row)*(.987-.85*frame*fine);
     tile*=.82;
   }else if(style<12.5){
     // The white ribbons of the electronics market wrap its rounded corner.
     mask=(1.-row)*(.994-.292*frame*fine);
     glass=mix(vec3(.036,.055,.076),vec3(.084,.106,.124),.64*rng+.36*kind);
     tile=vec3(.717,.707,.652)*(1.-.16*frame*fine);
   }else if(style<13.5){
     mask=roomRect(t,vec2(.394,.327),w)*(.91-.54*sash*fine);
     tile=vec3(.645,.561,.442);
   }else if(style<14.5){
     // Storefront glazing and fascia; no obsolete brand ads.
     mask=roomRect(t-vec2(0.,-.09),vec2(.457,.295),w)*(.85-.63*sash*fine);
     tile=mix(vec3(.055,.097,.152),vec3(.334,.039,.023),step(.54,rng));
   }else if(style<15.5)tile=vec3(.632,.482,.342);
   else if(style<16.5)tile=vec3(.665,.673,.668);
   else if(style<17.5)tile=vec3(.107,.091,.083);
   else if(style<18.5)tile=vec3(.705,.422,.135);
   else if(style>19.5){
     // Tall recesses under the office tower. The tenants change frequently.
     tile=mix(vec3(.056,.114,.185),vec3(.384,.149,.079),step(20.16,style));
     tile=mix(tile,vec3(.54,.545,.51),step(.28,t.y));
     tile*=1.-.54*frame*fine;
     tile*=1.-.49*step(.397,t.y);
   }else{
     tile=vec3(.481,.419,.338);
     mask=roomRect(t,vec2(.289,.288),w)*(.96-.78*sash*fine);
   }
   float frost=smoothstep(.13,.53,abs(dot(normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))),viewMatrix[1].xyz)));
   diffuseColor.rgb=mix(tile,glass,mask)*(.974+.046*rng);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.699,.752,.821),winterBlock*.12*frost);
   glassMask=mask;
   emissionTown=mask*step(.692,rng)*vec3(.612,.358,.16)*(skyBlue+.18*duskBlock);
 }else`

export function frontages46({group,quad,triangle,box},detail){
 const rect=(w,d)=>[[-w,-d],[w,-d],[w,d],[-w,d]]
 const place=(x,z,a=0)=>{const u=Math.cos(a),v=Math.sin(a);return ([s,t])=>[x+s*u-t*v,z+s*v+t*u]}
 function shell(ring,y,Y,style,floors=1,bay=3.3,cap=3){
  const bottom=ring.map(([x,z])=>[x,y,z]),top=ring.map(([x,z])=>[x,Y,z])
  for(let k=0;k<ring.length;k++){
   const j=(k+1)%ring.length
   const L=Math.hypot(ring[k][0]-ring[j][0],ring[k][1]-ring[j][1])
   if(L>.001)quad(bottom[k],bottom[j],top[j],top[k],style,Math.max(1,Math.round(L/bay)),floors)
  }
  for(const [a,b,c] of ShapeUtils.triangulateShape(ring.map(([x,z])=>new Vector2(x,z)),[]))
   triangle(top[c],top[b],top[a],cap)
 }
 const block=(x,z,w,d,y,Y,m,cap=m)=>box(x,z,1,0,w,d,y,Y,m,cap)
 // Market podium already exists. Its front was assigned a residential facade.
 group(7595,94,193,63)
 // Four retail floors below the tower, with aluminium surrounds to vertical panels.
 function shop(x,z,X,Z){
  const L=Math.hypot(X-x,Z-z),u=(X-x)/L,v=(Z-z)/L,n=Math.round(L/5.7)
  function strip(a,b,w,d,low,high,m){box(x+a*u+b*v,z+a*v-b*u,u,v,w,d,low,high,m)}
  strip(L*.5,.22,L,.62,4.58,19.73,17)
  strip(L*.5,.17,L,.61,-.35,4.51,14.25)
  strip(L*.5,.39,L+.2,1.07,4.36,4.86,16)
  strip(L*.5,.34,L+.2,1.04,19.51,20.08,16)
  for(let j=0;j<n;j++){
   const a=L*(j+.5)/n
   strip(a,.53,L/n-.19,.32,5.13,19.34,20+(j%3===2?.25:0))
   strip(a,.71,L/n-.51,.14,16.8,17.27,16)
   strip(a,.58,.42,.55,-.38,4.46,16)
  }
 }
 shop(61.79,176.77,93.12,155.33)
 shop(93.12,155.33,114.66,156.22)
 shop(114.66,156.22,116.96,159.73)
 shop(116.96,159.73,116.69,211.84)
 const rounded=[]
 for(let k=0;k<=8;k++){
  const a=(k/8-1)*Math.PI/2
  rounded.push([108.5+7*Math.cos(a),166+7*Math.sin(a)])
 }
 const market=[[90.3,159],...rounded,[115.5,194],[79,194],[79,167]]
 shell(market,19.68,64.08,12,14,1.54)
 shell(market,64.08,68.36,16)
 shell(market,68.36,68.71,17)
 block(96,179,18,11,68.68,70.91,16,3)
 block(96,179,18.37,11.43,70.87,71.22,17)
 for(let k=0;k<6;k++){
  const z=169.3+4.13*k
  block(115.54,z,.16,3.45,64.61,67.9,5)
 }
 for(let k=0;k<4;k++)block(92.45+k*4.33,158.94,3.48,.18,64.61,67.9,5)
 if(detail)for(let k=0;k<=14;k++){
  const y=19.78+3.17*k
  block(115.56,179.85,.24,27.72,y,y+.135,16)
 }
 // Towers over a common retail base, with a deep cut-out towards the yard.
 group(8681,287,180,67)
 shell(podium,-.45,5.2,14,1,6.6)
 shell(podium,5.2,12.78,13,2,4.91)
 shell(podium,12.78,13.43,16)
 function tower(x,z,angle,w,d,count,cores){
  const at=place(x,z,angle),u=Math.cos(angle),v=Math.sin(angle)
  const Y=13.43+count*2.96
  function bar(s,t,l,b,y,h,m,c=m){
   const [a,f]=at([s,t]);box(a,f,u,v,l,b,y,h,m,c)
  }
  const line=[[-w,-d+.92]]
  for(let j=0;j<cores;j++){
   const span=w*2/cores,x=-w+span*j
   line.push([x+.72,-d+.92],[x+1.42,-d],[x+span*.35,-d-.37],
    [x+span*.5,-d],[x+span*.68,-d-.37],[x+span-1.42,-d],[x+span-.72,-d+.92])
  }
  line.push([w,-d+.92],[w,d-2],[w-1.7,d-2],[w-1.7,d],[-w+1.7,d],[-w+1.7,d-2],[-w,d-2])
  shell(line.map(at),13.38,Y,10,count,3.1)
  shell(line.map(at),Y,Y+.89,15)
  bar(0,1.7,w*1.37,d*.85,Y+.86,Y+3.06,15,3)
  bar(0,1.7,w*1.37+.41,d*.85+.46,Y+3.02,Y+3.38,17)
  for(let j=0;j<cores;j++){
   const span=w*2/cores,X=-w+(j+.5)*span
   bar(X,d-.3,span*.32,2.7,13.37,Y+2.13,15,17)
   for(const side of [-1,1]){
    const shift=side*(span*.5-2.19)+X
    bar(shift,-d+1.34,2.72,3.07,Y-.49,Y+4.53,15)
    for(const gap of [-.74,.74]){
     bar(shift+gap,-d+1.16,.57,.94,Y+4.5,Y+6.27,15)
     bar(shift+gap,-d+1.16,.29,.49,Y+6.24,Y+7.91,16)
    }
   }
   for(const offset of span>21?[-.147,.147]:[0]){
    const arc=[]
    for(let k=0;k<=8;k++){
     const a=Math.PI*k/8
     arc.push([X+offset*span-1.43*Math.cos(a),-d-.15-1.43*Math.sin(a)])
    }
    shell(arc.map(at),13.26,Y+.66,11,count,1.5,15)
   }
  }
  if(detail)for(let k=0;k<=count;k++){
   const y=13.42+k*2.96
   for(const side of [-1,1])bar((w-.11)*side,-.59,.52,d*2-2.63,y,y+.24,15)
  }
 }
 tower(315.6,146.75,.009,26.25,10.4,25,2)
 tower(266.15,145.68,.009,15.6,10.4,24,1)
 tower(308.25,201.78,-.9,17.1,10.35,15,1)
 for(let j=0;j<13;j++){
  const x=254.44+j*7.39
  block(x,132.51+(x-253)*.0098,.68,.8,-.23,13.5,15)
 }
 // OSM 337933520 / 338082282: footprints at the opposite end of the crossing.
 // Keep the axis of the narrow street facing the Main Building open.
 for(const [seed,x,z,r,levels] of [[7588,36,143,east,5],[17953,-21,138,west,4]]){
  group(seed,x,z,40)
  shell(r,-.48,4.1,14,1,5.88)
  shell(r,4.1,4.1+3.13*levels,19,levels)
  shell(r,4.1+3.13*levels,4.69+3.13*levels,15)
  block(x,133.18,6.15,4.1,4.66+3.13*levels,7.1+3.13*levels,2,3)
 }
}
