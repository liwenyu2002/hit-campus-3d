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
 // Integer spatial frequencies make all four channels seamless. The
 // lookup saves two million trigonometric evaluations on first load.
 const phase=Float32Array.from({length:w},(_,i)=>Math.cos(i*2*Math.PI/w))
 const bands=Array.from({length:31},(_,k)=>{
  const angle=.45+(rng()-.5)*2.15,r=3.4*Math.pow(23,k/31)
  const a=Math.round(r*Math.cos(angle)),b=Math.round(r*Math.sin(angle))
  return [a,b,Math.floor(rng()*w),Math.pow(1.75,-k/30)/Math.hypot(a,b)]
 })
 // Accumulate a row at a time so the inner loop reads only the small
 // cosine table. Reuse the three buffers for the full texture.
 const xs=new Float32Array(w),ys=new Float32Array(w),hs=new Float32Array(w)
 for(let j=0;j<w;j++){
  xs.fill(0);ys.fill(0);hs.fill(0)
  for(const [a,b,s,k] of bands){
   const kx=k*a,ky=k*b
   for(let i=0,q=b*j+s;i<w;i++,q+=a){
    const m=phase[q&255]
    xs[i]+=kx*m;ys[i]+=ky*m;hs[i]+=k*phase[(q-64)&255]
   }
  }
  for(let i=0;i<w;i++){
   const index=4*(i+w*j)
   const u=T.MathUtils.clamp(xs[i]*.055,-.5,.5),v=T.MathUtils.clamp(ys[i]*.073,-.5,.5)
   bytes[index]=Math.round(255*(.5+u))
   bytes[index+1]=Math.round(255*(.5+v))
   bytes[index+2]=Math.round(T.MathUtils.clamp(127.5+hs[i]*99,0,255))
   // Filtering the second moment alongside the slope gives the unresolved
   // slope variance at any mip, without another sample or a screen derivative.
   bytes[index+3]=Math.round(510*(u*u+v*v))
  }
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
   const [x0,z0]=axis[k],l=Math.hypot(x0-a,z0-b)||1,r=Math.hypot(c-x0,e-z0)||1
   const tx=(x0-a)/l+(c-x0)/r,tz=(z0-b)/l+(e-z0)/r
   const len=Math.hypot(tx,tz)
   return [tx/len,tz/len]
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
 vec4 slopes51(vec2 p,float lod){
  vec4 q=textureLod(wave34,p,lod);
  q.xyz-=.5;
  q.w=max(0.,q.w*.5-dot(q.xy,q.xy));
  return q;
 }
 vec4 riverSurface51(vec2 p,float footprint,float ice){
  vec2 current35=(textureLod(flow35,(p-vec2(${originX}.,${originZ}.))/vec2(${cols*cell}.,${rows*cell}.),0.).rg*255.-128.)/198.;
  float t=mod(drift35,1024.)*(1.-ice);
  float lod=log2(max(1.,footprint*59.));
  // Stagger the handover along the channel. Both layers move downstream
  // during their visible window. The offset keeps consecutive waves distinct.
  vec2 k=fract(vec2(.0,.5)+t*.25+dot(p,vec2(.018,.011)))-.5;
  float a=.5+.5*cos(6.2831853*k.x);
  vec2 move=current35*.7;
  vec2 drift=p*.175+vec2(2.,-1.)*fract(t/1024.);
  vec4 A=slopes51(drift-move*k.x,lod);
  vec4 B=slopes51(drift-move*k.y+vec2(.527,.261),lod);
  float norm=1./(a*a+(1.-a)*(1.-a));
  vec3 broad=mix(B.xyz,A.xyz,a)*sqrt(norm);
  vec2 crossUV=p.yx*vec2(.374,.31)-vec2(21.,-17.)*fract(t/512.);
  vec4 fine=slopes51(crossUV+broad.yx*.013,lod+1.08);
  float run=smoothstep(.12,.49,length(current35));
  float strength=mix(.135,.197,run)*(1.-.814*ice);
  vec2 slope=(broad.xy+.41*fine.yx)*strength;
  float variance=((B.w*(1.-a)*(1.-a)+A.w*a*a)*norm+.168*fine.w)*strength*strength;
  return vec4(slope,.24*broad.z+.5-run,variance);
 }
 vec3 surface35(vec2 p,float footprint,float ice){
  return riverSurface51(p,footprint,ice).xyz;
 }
 vec3 riverBed51(float shallows){
  return mix(vec3(.032,.080,.061),vec3(.068,.091,.048),clamp(.50+shallows,0.,1.));
 }
 // Return reflected radiance and its Fresnel weight. Use the same angular
 // filter on the environment cube in flight and the still planar image.
 vec4 riverLight51(vec3 point,vec3 ray,vec4 wave,float footprint,
                   samplerCube probe51,sampler2D mirror51,mat4 deck51,float level51,
                   float shine51,float ice51,float night51,vec3 sun51){
  vec3 n=normalize(vec3(wave.x,1.,wave.y));
  vec3 r=reflect(ray,n);
  float facing=clamp(-dot(ray,n),0.,1.);
  float fresnel=.205+.679*pow(1.-facing,3.56);
  float far51=smoothstep(.035,.66,footprint);
  float spread=clamp(sqrt(wave.w)*29.,0.,1.);
  float blur=1.36+1.64*spread+.81*far51;
  vec3 sky=mix(vec3(.299,.435,.61),vec3(.048,.077,.139),night51);
  vec3 reflected=textureLod(probe51,r,blur).rgb;
  sky=mix(sky,reflected,shine51*(.985-.11*far51));
  if(abs(level51-.007)<.013&&ice51<.5){
   // Project the change in the reflected ray with the actual mirrored
   // camera. A fixed UV offset would rotate the ripples as the viewer turns.
   vec4 clip=deck51*vec4(point,1.);
   vec3 delta=r-vec3(ray.x,-ray.y,ray.z);
   float reach=clamp(12./max(1.,clip.w),.16,.69);
   clip+=deck51*vec4(delta*(clip.w*reach),0.);
   vec2 uv=clip.xy/max(.01,clip.w)*.5+.5;
   vec2 edge=min(uv,1.-uv);
   float weight=smoothstep(0.,.061,min(edge.x,edge.y))*(.965-.36*far51);
   vec3 planar=textureLod(mirror51,uv,.57+1.66*spread+.54*far51).rgb;
   sky=mix(sky,planar,weight);
  }
  // Convolve the sun lobe with the lost slope variance, trading peak
  // intensity for angular width instead of letting tiny highlights flicker.
  float peak=1./(1.+1330.*wave.w);
  float glint=peak*pow(clamp(dot(r,sun51),0.,1.),660.*peak);
  sky*=vec3(.895,.965,.945);
  sky+=vec3(1.,.889,.71)*glint*(1.-ice51)*(1.-night51)*1.92;
  return vec4(sky,fresnel*(1.-.865*ice51));
 }
`
// Ground meshes use local survey coordinates for the flow field. Project the
// mirror in the active world frame, including the other campus's translation.
export function groundWater51(i){
 return `
    vec4 moving51=riverSurface51(place.xz${i===2?'+vec2(1350.,-1070.)':''},fp27,frost);
    bump=moving51.xy*vec2(.88,-.88);
    diffuseColor.rgb=riverBed51(moving51.z);
    roughnessFactor=.278+min(.113,105.*moving51.w);
    vec4 light51=riverLight51(place+districtShift34,Vdir,moving51,fp27,
       localProbe,mirrorMap,deckView,levelY,shine,frost,night,sunDir);
    reflectAmt=light51.a;
    bounced=light51.rgb;
 `
}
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
 m.customProgramCacheKey=()=> 'majia51'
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
    vec4 incl34=riverSurface51(bed34,px35,waterIce);
    vec2 tilt34=incl34.xy;
    vec3 nw34=normalize(vec3(tilt34.x,1.,tilt34.y));
    normal=mat3(viewMatrix)*nw34;
    roughnessFactor=.278+min(.113,105.*incl34.w)+.465*waterIce;
    vec3 subsurface=riverBed51(incl34.z);
    diffuseColor.rgb=mix(diffuseColor.rgb*.53,subsurface,.82);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.51,.61,.74)*(.94+.12*incl34.z),waterIce);
   `).replace('#include <opaque_fragment>',`
    vec3 dir34=normalize(point34-cameraPosition);
    vec4 light51=riverLight51(point34,dir34,incl34,px35,
       waterCube,waterMap,waterCam,mirrorY,waterShine,waterIce,waterNight,solar34);
    outgoingLight=mix(outgoingLight,light51.rgb,light51.a);
    #include <opaque_fragment>
   `)
 }
}
