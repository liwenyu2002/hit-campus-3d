import * as T from 'three'
import {dx,dz} from './world.js'

// Sum a small, periodic capillary wave spectrum into a mipmapped slope field.
// Static in world coordinates, so there is no timer waking the renderer at rest.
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
const bend=[[827,-849],[844,-854],[859,-858],[875,-868],[885,-881],[890,-898],[894,-919],[906,-937],[923,-946],[941,-966]]
const point=new T.Vector3()
export function seesRiver(area,cam){
 if(area===1||cam.position.y>32)return false
 const x=cam.position.x+dx(area,0),z=cam.position.z+dz(area,0)
 if(x<780||x>977||z> -809||z< -1009)return false
 return bend.some(([u,v])=>{
  if((x-u)**2+(z-v)**2>51*51)return false
  point.set(u+dx(0,area),0,v+dz(0,area)).project(cam)
  return Math.abs(point.x)<1.32&&Math.abs(point.y)<1.37&&point.z<1&&point.z>0
 })
}
export function stream(root,env){
 const water=root.getObjectByName('马家沟河 · 文景头道街至一匡桥')
 if(!water)return
 const m=water.material
 m.roughness=.34;m.metalness=.012
 m.customProgramCacheKey=()=> 'majia34'
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,env,{wave34:{value:slopes()}})
  const vary='varying vec3 point34;varying vec2 bed34;\n'
  s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   bed34=position.xz;point34=(modelMatrix*vec4(transformed,1.)).xyz;
  `)
  s.fragmentShader=vary+`
   uniform samplerCube waterCube;
   uniform sampler2D wave34,waterMap;
   uniform mat4 waterCam;
   uniform float mirrorY,waterShine,waterIce,waterNight;
   uniform vec3 solar34;
   `+s.fragmentShader.replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec3 incl34=texture2D(wave34,bed34*.175).rgb-.5;
    vec3 small34=texture2D(wave34,bed34.yx*vec2(.374,.31)).rgb-.5;
    vec2 tilt34=(incl34.xy+.48*small34.xy)*(.166-.136*waterIce);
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
