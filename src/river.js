import * as T from 'three'
import {dx,dz} from './world.js'

// Sum a small, periodic capillary wave spectrum into a mipmapped slope field.
// The two flowing layers share this texture across the whole river.
let ripple
function slopes(){
 if(ripple)return ripple
 const w=256,bytes=new Uint8Array(4*w*w)
 let seed=21138
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const bands=Array.from({length:31},(_,k)=>{
  const angle=.45+(rng()-.5)*1.9,r=3.4*Math.pow(25,k/31)
  return [Math.round(r*Math.cos(angle)),Math.round(r*Math.sin(angle)),rng(),Math.pow(1.6,-k/30)]
 })
 for(let j=0;j<w;j++)for(let i=0;i<w;i++){
  let x=0,y=0
  for(const [a,b,s,k] of bands){
   const m=k*Math.cos(Math.PI*2*((a*i+b*j)/w+s))/Math.sqrt(a*a+b*b)
   x+=m*a;y+=m*b
  }
  const index=4*(i+w*j)
  bytes[index]=T.MathUtils.clamp(128+x*14,0,255)
  bytes[index+1]=T.MathUtils.clamp(128+y*19,0,255)
  bytes[index+2]=Math.round(rng()*255)
  bytes[index+3]=255
 }
 const t=ripple=new T.DataTexture(bytes,w,w)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true
 return t
}
// Survey-space centreline, downstream. Simplified from OpenStreetMap
// way 337969539 (© OpenStreetMap contributors). Half widths and current
// speeds are visual estimates. Station order is independent of the camera.
const axis=[
 [1775,-1431,6],[1743,-1422,5],[1730,-1414,5],[1649,-1294,5],[1636,-1280,5],
 [1619,-1266,5],[1579,-1241,5],[1475,-1152,5],[1470,-1140,6],[1483,-1093,13],
 [1484,-1081,13],[1482,-1071,13],[1477,-1060,13],[1385,-983,13],[1358,-973,7],
 [1327,-974,7],[1019,-1043,7],[998,-1041,5],[987,-1034,5],[952,-974,10],
 [910,-946,10],[899,-934,10],[887,-888,10],[880,-871,10],[868,-862,8],
 [791,-847,8],[701,-809,8],[614,-753,8],[465,-694,8],[453,-694,8],
 [437,-700,8],[420,-703,8],[331,-714,8],[295,-715,8],[190,-714,8],
 [148,-710,8],[132,-703,8],[117,-694,8],[-13,-558,8],[-27,-548,8],
 [-101,-512,8],[-137,-508,8],[-184,-513,8],[-308,-537,8],[-328,-543,8],
 [-349,-555,8],[-407,-595,8],[-494,-639,8],[-511,-652,8],[-561,-728,8],
 [-573,-736,8],[-684,-755,8],[-717,-758,8]
]
const cell=3,originX=-765,originZ=-1485,cols=864,rows=344
const stations=[]
let current
function field(){
 if(current)return current
 const pixels=new Uint8Array(cols*rows*2).fill(128)
 const nearest=new Float32Array(cols*rows).fill(Infinity)
 for(let i=1;i<axis.length;i++){
  const [x,z,w]=axis[i-1],[X,Z,W]=axis[i]
  const d=Math.hypot(X-x,Z-z),u=(X-x)/d,v=(Z-z)/d
  const n=Math.ceil(d/6)
  for(let j=0;j<n;j++)stations.push([x+(X-x)*j/n,z+(Z-z)*j/n,w+(W-w)*j/n])
  // Interpolate headings across each bend. Store the velocity in m/s in
  // a single, bilinear RG lookup shared by the banks and the two surveys.
  const dir=k=>{
   const [a,b]=axis[Math.max(0,k-1)],[c,e]=axis[Math.min(axis.length-1,k+1)]
   const len=Math.hypot(c-a,e-b)
   return [(c-a)/len,(e-b)/len]
  }
  const [ax,az]=dir(i-1),[bx,bz]=dir(i)
  const pad=w>11||W>11?46:25
  const r0=Math.max(0,Math.floor((Math.min(z,Z)-pad-originZ)/cell)),r1=Math.min(rows,Math.ceil((Math.max(z,Z)+pad-originZ)/cell))
  const c0=Math.max(0,Math.floor((Math.min(x,X)-pad-originX)/cell)),c1=Math.min(cols,Math.ceil((Math.max(x,X)+pad-originX)/cell))
  for(let r=r0;r<r1;r++)for(let c=c0;c<c1;c++){
   const p=c+r*cols,rx=originX+(c+.5)*cell-x,rz=originZ+(r+.5)*cell-z
   const s=T.MathUtils.clamp(rx*u+rz*v,0,d)
   const away=(rx-s*u)**2+(rz-s*v)**2
   if(away>=nearest[p])continue
   nearest[p]=away
   const radius=w+(W-w)*s/d
   const mid=1-T.MathUtils.smoothstep(Math.sqrt(away)/radius,.22,1.13)
   const speed=(.17+.335*mid)*Math.min(1.12,Math.sqrt(8/radius))
   const fade=Math.min(14,d*.5),a=1-T.MathUtils.smoothstep(s,0,fade),b=1-T.MathUtils.smoothstep(d-s,0,fade)
   pixels[2*p]=128+Math.round(198*speed*(u+(ax-u)*a+(bx-u)*b))
   pixels[2*p+1]=128+Math.round(198*speed*(v+(az-v)*a+(bz-v)*b))
  }
 }
 const t=current=new T.DataTexture(pixels,cols,rows,T.RGFormat)
 t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true
 return t
}
export const riverTime={value:0}
export function waterUniforms(){
 return {drift35:riverTime,flow35:{value:field()},wave34:{value:slopes()}}
}

// Advect two overlapping time windows through the varying velocity field.
// Fade out each before its UVs can stretch, then restart it invisibly.
// A second, shorter wind wave moves across the longer travelling ripples.
export const ripples=`
 uniform sampler2D flow35,wave34;
 uniform float drift35;
 vec3 slopes35(vec2 p, float lod) {
  return textureLod(wave34,p,lod).rgb-.5;
 }
 vec3 surface35(vec2 p,float footprint,float ice){
  vec2 current35=(textureLod(flow35,(p-vec2(${originX}.,${originZ}.))/vec2(${cols*cell}.,${rows*cell}.),0.).rg*255.-128.)/198.;
  float t=drift35*(1.-ice);
  float lod=log2(max(.85,footprint*44.8));
  vec2 k=fract(vec2(.0,.5)+t*.25)-.5;
  float a=.5+.5*cos(6.2831853*k.x);
  vec2 move=(current35+vec2(.045,-.023))*4.;
  vec2 drift=p*.175+vec2(9.,-5.)*(t/512.);
  vec3 A=slopes35(drift-move*(k.x*.175),lod);
  vec3 B=slopes35(drift-move*(k.y*.175)+vec2(.527,.261),lod);
  vec3 broad=mix(B,A,a)*inversesqrt(a*a+(1.-a)*(1.-a));
  vec2 crossUV=p.yx*vec2(.374,.31)-vec2(.041,-.033)*t;
  vec3 fine=slopes35(crossUV+broad.xy*.037,lod+1.);
  float calm=smoothstep(.10,.48,length(current35));
  vec2 ripple=(broad.xy+.45*fine.xy)*mix(.123,.18,calm);
  return vec3(ripple*(1.-.814*ice),broad.z);
 }
`
const point=new T.Vector3()
export function seesRiver(area,cam,range=64){
 if(area===1||cam.position.y>range)return false
 const x=cam.position.x+dx(area,0),z=cam.position.z+dz(area,0)
 if(z> -445||z< -1550)return false
 for(const [u,v,w] of stations){
  const d=(x-u)**2+(z-v)**2
  if(d>range*range)continue
  const m=Math.min(2,w/Math.max(2,Math.sqrt(d)*Math.tan(cam.fov*Math.PI/360)))
  point.set(u+dx(0,area),.007,v+dz(0,area)).project(cam)
  if(Math.abs(point.x)<1+m/cam.aspect&&Math.abs(point.y)<1+m&&point.z<1&&point.z>0)return true
 }
 return false
}
export function stream(root,env){
 const water=root.getObjectByName('马家沟河 · 文景头道街至一匡桥')
 if(!water)return
 const m=water.material
 m.roughness=.34;m.metalness=.012
 m.customProgramCacheKey=()=> 'majia35'
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,env,waterUniforms())
  const vary='varying vec3 point34;varying vec2 bed34;\n'
  s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   bed34=position.xz;point34=(modelMatrix*vec4(transformed,1.)).xyz;
  `)
  s.fragmentShader=vary+ripples+`
   uniform samplerCube waterCube;
   uniform sampler2D waterMap;
   uniform mat4 waterCam;
   uniform float mirrorY,waterShine,waterIce,waterNight;
   uniform vec3 solar34;
   `+s.fragmentShader.replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    float px35=max(length(dFdx(bed34)),length(dFdy(bed34)));
    vec3 incl34=surface35(bed34,px35,waterIce);
    vec2 tilt34=incl34.xy;
    vec3 nw34=normalize(vec3(tilt34.x,1.,tilt34.y));
    normal=mat3(viewMatrix)*nw34;
    roughnessFactor=.284+.465*waterIce;
    vec3 subsurface=vec3(.026,.075,.071)*(.93+.153*incl34.z);
    diffuseColor.rgb=mix(diffuseColor.rgb*.53,subsurface,.60);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.51,.61,.74)*(.94+.12*incl34.z),waterIce);
   `).replace('#include <opaque_fragment>',`
    vec3 dir34=normalize(point34-cameraPosition);
    vec3 bounce34=reflect(dir34,nw34);
    float angle34=clamp(-dot(dir34,nw34),0.,1.);
    float fres34=.102+.788*pow(1.-angle34,4.);
    vec3 sky34=mix(vec3(.299,.435,.61),vec3(.048,.077,.139),waterNight);
    sky34=mix(sky34,textureLod(waterCube,bounce34,1.88).rgb,waterShine*.96);
    float planar34=1.-smoothstep(.012,.026,abs(mirrorY-.007));
    if(planar34>.01){
     vec4 p34=waterCam*vec4(point34,1.);
     vec2 uv34=p34.xy/max(.01,p34.w)*.5+.5;
     uv34+=tilt34*vec2(.208,.423)*clamp(11./max(.51,p34.w),.27,1.);
     vec2 range34=min(uv34,1.-uv34);
     vec3 view34=textureLod(waterMap,uv34,.47).rgb;
     sky34=mix(sky34,view34,planar34*smoothstep(.0,.052,min(range34.x,range34.y)));
    }
    float glint34=pow(max(0.,dot(bounce34,solar34)),697.);
    outgoingLight=mix(outgoingLight,sky34*vec3(.86,.96,.995),(.247+.703*fres34)*(1.-.865*waterIce));
    outgoingLight+=vec3(1.,.889,.71)*glint34*(1.-waterIce)*(1.-waterNight)*1.24;
    #include <opaque_fragment>
   `)
 }
}
