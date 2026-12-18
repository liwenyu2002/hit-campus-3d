import * as T from 'three'
import {formation} from '../gaussians.js'

// Use the same sun for the whole site and the window reveals. The second
// directional light has zero energy and supplies only a local depth map.
export function sunlight(renderer,scene,main,small){
 const dir=main.position.clone().sub(main.target.position).normalize()
 const axis=new T.Vector3(0,1,0).cross(dir).normalize(),vertical=dir.clone().cross(axis)
 const fine=new T.DirectionalLight(0xffffff,0)
 const useFine=!small&&renderer.capabilities.maxTextureSize>=4096
 if(!useFine)return ()=>{}
 const chunks=T.ShaderChunk,src=chunks.lights_fragment_begin
 const line=/directLight\.color \*= [^\n]*directionalShadowMap\[ i \][^\n]*;/
 if(!line.test(src))return ()=>{}
 if(!src.includes('float closeShadow='))chunks.lights_fragment_begin=src.replace(line,original=>`
 #if NUM_DIR_LIGHT_SHADOWS == 2 && UNROLLED_LOOP_INDEX == 0
  if (receiveShadow && directLight.visible) {
    vec2 edge=abs(vDirectionalShadowCoord[1].xy-.5);
    float closeShadow=(1.-smoothstep(248.,330.,length(geometryPosition)))*(1.-smoothstep(.387,.492,max(edge.x,edge.y)));
    float vis=1.;
    if(closeShadow<1.)
      vis=getShadow(directionalShadowMap[0],directionalLightShadow.shadowMapSize,directionalLightShadow.shadowIntensity,directionalLightShadow.shadowBias,directionalLightShadow.shadowRadius,vDirectionalShadowCoord[0]);
    if(closeShadow>0.){
      DirectionalLightShadow s=directionalLightShadows[1];
      vis=mix(vis,getShadow(directionalShadowMap[1],s.shadowMapSize,s.shadowIntensity,s.shadowBias,s.shadowRadius,vDirectionalShadowCoord[1]),closeShadow);
    }
    directLight.color*=vis;
  }
 #elif UNROLLED_LOOP_INDEX == 0
  ${original}
 #endif`)
 scene.add(fine,fine.target)
 main.shadow.autoUpdate=false
 main.shadow.needsUpdate=true
 const map=fine.shadow,r=75,size=3072,texel=2*r/size
 Object.assign(map.camera,{near:5,far:3000,left:-r,right:r,top:r,bottom:-r})
 map.camera.updateProjectionMatrix()
 map.mapSize.setScalar(size)
 map.bias=-.0000083
 map.normalBias=.027
 map.autoUpdate=false
 fine.castShadow=true
 const p=new T.Vector3(),last=new T.Vector3(Infinity,0,0)
 return (camera,distance,moving)=>{
  // Aim the high resolution shadow at the subject on long lake views.
  const offset=Math.min(218,Math.max(13,distance-18))
  camera.getWorldDirection(p).multiplyScalar(offset).add(camera.position)
  if(last.distanceToSquared(p)<(moving?324:95)&&!main.shadow.needsUpdate)return
  dir.copy(main.position).sub(main.target.position).normalize()
  axis.set(0,1,0).cross(dir).normalize()
  vertical.copy(dir).cross(axis)
  last.copy(p)
  for(const e of [axis,vertical]){
   const d=e.dot(p)
   p.addScaledVector(e,Math.round(d/texel)*texel-d)
  }
  fine.target.position.copy(p)
  fine.position.copy(p).addScaledVector(dir,1450)
  map.needsUpdate=renderer.shadowMap.needsUpdate=true
 }
}

// One depth scale for all regional colour draws, including custom glass,
// trees, water and sign shaders. Only the perspective views use it. Keeping
// this local leaves the shared renderer and orthographic shadow maps alone.
export function surveyDepth(root){
 const seen=new Set()
 root.traverse(obj=>{
  if(!obj.material)return
  for(const m of [].concat(obj.material)){
   if(seen.has(m))continue
   seen.add(m)
   const hook=m.onBeforeCompile,key=m.customProgramCacheKey()
   const layer=m.polygonOffset?m.polygonOffsetUnits:0
   m.customProgramCacheKey=()=>key+'/survey/'+layer
   m.onBeforeCompile=function(shader,renderer){
    hook.call(this,shader,renderer)
    shader.fragmentShader=shader.fragmentShader.replace(/void\s+main\s*\([^)]*\)\s*\{/,start=>start+`
     gl_FragDepth=log2(1.+1./max(gl_FragCoord.w,1.e-6))/14.+(${layer.toFixed(2)})*.00000031;
    `)
   }
  }
 })
}

// Deferred contact shading in camera space. Nearest one-sided derivatives
// avoid dark outlines on silhouettes. Keep all render targets off phones
// in standard mode and release them when switching out of high quality.
export function contactPass(renderer,small){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const u={aoSamples:{value:16},progress:{value:1},contact:{value:1},pic:{value:null},depthTex:{value:null},lens:{value:new T.Vector4()},pixel:{value:new T.Vector2()}}
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:u,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:/* glsl */`
   varying vec2 st;
   uniform sampler2D pic,depthTex;
   uniform vec4 lens;
   uniform int aoSamples;uniform float contact;
   ${formation}
   uniform vec2 pixel;
   vec3 pointAt(vec2 p) {
    float d=texture2D(depthTex,p).x;
    float z=exp2(d*14.)-1.;
    return vec3((p*2.-1.)*z*lens.zw,-z);
   }
   void main(){
    vec3 rgb=texture2D(pic,st).rgb,p=pointAt(st);
    float dist=-p.z;
    float surface=contact*smoothstep(.74,1.14,arrival(st));
    if(surface>0.&&dist<325.){
     vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
     vec3 a=pointAt(st+dx)-p,b=p-pointAt(st-dx);
     vec3 c=pointAt(st+dy)-p,d=p-pointAt(st-dy);
     vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d)+vec3(0.,0.,1.e-12));
     float radius=clamp(.58+.018*dist,.58,2.82);
     float seed=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
     float angle=6.283185*seed;
     vec2 v=vec2(cos(angle),sin(angle));
     float occ=0.;
     for(int i=0;i<aoSamples;i++){
      float r=(float(i)+.52+.37*seed)/float(aoSamples);
      vec2 q=st+v*min(vec2(.155),vec2(radius)/(.00001+2.*dist*lens.zw))*(r*r*.89+.07);
      vec3 diff=pointAt(clamp(q,pixel,1.-pixel))-p;
      float len=length(diff);
      float vn=(dot(n,diff)-(.0023+.00012*dist))/max(.001,len);
      occ+=max(vn-.075,0.)*(1.-smoothstep(.0,radius,len));
      v=mat2(-.737369,.67549,-.67549,-.737369)*v;
     }
     rgb*=1.-surface*vec3(.713,.683,.645)*min(.868,occ*(6.576/float(aoSamples)))*(1.-smoothstep(129.,325.,dist));
    }
    // Preserve the whites of the porticos and the cool fill under their eaves.
    float l=dot(rgb,vec3(.2126,.7152,.0722));
    rgb*=mix(vec3(.94,.988,1.048),vec3(1.025,1.006,.978),smoothstep(.04,.5,l));
    rgb*=1.022-.098*dot(st-.5,st-.5);
    gl_FragColor=vec4(rgb,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 scene.add(quad)
 let target,motion
 const size=new T.Vector2(),hdr=renderer.extensions.has('EXT_color_buffer_float')
 const draw=(world,eye,full,width,height,splats,moving,epoch)=>{
  renderer.getDrawingBufferSize(size)
  const direct=!hdr||size.x*size.y>8700000||(small&&!full&&(!width||width>=size.x))
  if(direct){
   if(target){target.dispose();target=null}
   if(!splats?.active){renderer.render(world,eye);return}
  }
  const single=moving&&(!full||size.y>=innerHeight*1.5)
  if(!direct&&!splats?.active&&single&&!motion)motion=new T.WebGLRenderTarget(1,1,{
   type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)
  })
  if(!direct&&!single&&!target)target=new T.WebGLRenderTarget(1,1,{
   type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),
   samples:Math.min(small||size.x*size.y>3300000?2:4,renderer.capabilities.maxSamples)
  })
  const frame=single?motion:target
  const cloud=splats?.draw(world,eye,width||size.x,height||size.y,true,epoch,moving,target)
  u.aoSamples.value=moving?6:16
  u.contact.value=full||!small?1:0
  const w=cloud?.width||width||size.x,h=cloud?.height||height||size.y
  const f=Math.tan(eye.fov*Math.PI/360)
  u.pixel.value.set(1/w,1/h);u.lens.value.set(eye.near,eye.far,f*eye.aspect,f)
  if(!cloud){
   frame.setSize(w,h)
   renderer.setRenderTarget(frame)
   try{renderer.render(world,eye)}finally{renderer.setRenderTarget(null)}
  }
  draw.present(cloud||frame)
 }
 draw.present=src=>{
  u.pic.value=src.texture;u.depthTex.value=src.depthTexture;u.progress.value=src.progress??1
  renderer.render(scene,camera)
  u.pic.value=u.depthTex.value=null
 }
 draw.dispose=()=>{target?.dispose();motion?.dispose();quad.geometry.dispose();quad.material.dispose()}
 return draw
}

// The campus lakes and river may be at different elevations. Render the
// nearest visible plane, sharing one color target across all bodies of water.
export function reflection(renderer,scene,small){
 const surfaces=[]
 scene.traverse(m=>{
  if(m.name==='日月湖 • 水面'||m.name==='大沙河 · 水面'||m.name==='大学城 · 湖面')surfaces.push(m)
 })
 if(!surfaces.length)return
 const target=new T.WebGLRenderTarget(small?384:960,small?240:576,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType})
 const mirror=new T.PerspectiveCamera(),plane=new T.Plane(),q=new T.Vector4(),c=new T.Vector4()
 const cameraDirection=new T.Vector3(),clip=new T.Matrix4(),frustum=new T.Frustum()
 // A mirror projection remains valid under pure rotation. Reuse its
 // original view-projection matrix inside the overscan margin only.
 const test=new T.Matrix4(),eye=new T.Vector3(),rotation=new T.Quaternion()
 let cached,lighting,fov,aspect
 const planes=surfaces.map(mesh=>{
  const water=mesh.material,previous=water.onBeforeCompile
  const h=mesh.position.y+mesh.geometry.attributes.position.getY(0)
  const uniforms={shoreline:{value:target.texture},mirrorPV:{value:clip},waterBlend:{value:0}}
  water.onBeforeCompile=function(shader,renderer){
   previous.call(this,shader,renderer)
   Object.assign(shader.uniforms,uniforms)
   shader.vertexShader='uniform mat4 mirrorPV;varying vec4 shoreUV;\n'+shader.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     shoreUV=mirrorPV*modelMatrix*vec4(transformed,1.);
   `)
   shader.fragmentShader='uniform sampler2D shoreline;uniform float waterBlend;varying vec4 shoreUV;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    if(waterBlend>0. && shoreUV.w>.05){
     vec2 st=shoreUV.xy/shoreUV.w*.5+.5;
     vec2 margin=min(st,1.-st);
     float fade=smoothstep(.0,.016,min(margin.x,margin.y));
     vec2 wave=(normal-nonPerturbedNormal).xy*vec2(.029,.063);
     // Secondary capillary waves in surface space, not screen coordinates.
     vec2 uv=mat2(1.61,.71,-.71,1.61)*vNormalMapUv;
     vec2 high=texture2D(normalMap,uv).rg-.5;
     wave+=high*vec2(.009,.015);
     wave.y+=.00051*sin(uv.y*63.1+sin(uv.x*21.2)+sin(uv.x*7.7));
     float angle=1.-max(0.,dot(normal,normalize(vViewPosition)));
     vec3 coast=texture2D(shoreline,st+wave).rgb;
     outgoingLight=mix(outgoingLight,coast*vec3(.83,.925,.978),fade*waterBlend*(.26+.58*angle*angle));
    }
    #include <opaque_fragment>
   `)
  }
  water.customProgramCacheKey=()=>mesh.name
  return {mesh,uniforms,h}
 })
 surfaces[0].material.addEventListener('dispose',()=>target.dispose())
 return (camera,bankDistance,mode)=>{
  camera.updateMatrixWorld()
  frustum.setFromProjectionMatrix(test.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  let chosen,distance=245
  const p=camera.position
  for(const entry of planes){
   const {mesh,h,uniforms}=entry
   uniforms.waterBlend.value=0
   if(p.y<h+.13||p.y>h+116)continue
   const d=mesh.name==='大学城 · 湖面'?Math.hypot(p.x-mesh.position.x,p.z-mesh.position.z):bankDistance
   if(d<distance&&frustum.intersectsObject(mesh)){chosen=entry;distance=d}
  }
  if(!chosen)return
  const {h,uniforms}=chosen
  const blend=1-T.MathUtils.smoothstep(distance,135,245)
  const margin=.052*Math.min(1,camera.aspect,1/camera.aspect,camera.fov/60)
  if(chosen===cached&&mode===lighting&&fov===camera.fov&&aspect===camera.aspect&&
     eye.equals(camera.position)&&rotation.angleTo(camera.quaternion)<margin){
   uniforms.waterBlend.value=blend
   return
  }
  mirror.copy(camera)
  // Overscan both axes, including portrait screens, so the water never
  // fades to the base material at the edges of the visible frame.
  mirror.zoom*=.863
  mirror.updateProjectionMatrix()
  const side=small?464:1056,short=small?290:662
  if(camera.aspect<1)target.setSize(short,side)
  else target.setSize(side,short)
  mirror.position.y=2*h-camera.position.y
  mirror.up.set(0,1,0).applyQuaternion(camera.quaternion);mirror.up.y*=-1
  camera.getWorldDirection(cameraDirection);cameraDirection.y*=-1
  mirror.lookAt(cameraDirection.add(mirror.position));mirror.updateMatrixWorld()
  // Transform the waterline into the mirror camera's oblique near plane.
  const P=mirror.projectionMatrix
  plane.setComponents(0,1,0,-h+.016).applyMatrix4(mirror.matrixWorldInverse)
  c.set(...plane.normal.toArray(),plane.constant)
  q.set(Math.sign(c.x),Math.sign(c.y),1,1).applyMatrix4(mirror.projectionMatrixInverse)
  if(Math.abs(c.dot(q))<1e-4)return
  c.multiplyScalar(2/c.dot(q))
  P.elements[2]=c.x;P.elements[6]=c.y;P.elements[10]=c.z+1;P.elements[14]=c.w
  mirror.projectionMatrixInverse.copy(P).invert()
  clip.multiplyMatrices(P,mirror.matrixWorldInverse)
  for(const m of surfaces)m.visible=false
  const prev=renderer.getRenderTarget()
  try{
   renderer.setRenderTarget(target)
   renderer.render(scene,mirror)
  }finally{for(const m of surfaces)m.visible=true;renderer.setRenderTarget(prev)}
  cached=chosen;lighting=mode;fov=camera.fov;aspect=camera.aspect
  eye.copy(p);rotation.copy(camera.quaternion)
  uniforms.waterBlend.value=blend
 }
}

// A low-resolution reverse view catches trees and buildings in windows.
// Keep it across frames and sample only near the horizon. Never use the
// attachment as a shader input while the renderer is writing to it.
export function windowView(renderer,scene,root,small){
 const mat=root.userData.glass
 if(!mat)return ()=>{}
 const {capture,surroundings,reverseProjection}=mat.uniforms
 const size=small?192:448
 const target=new T.WebGLRenderTarget(size,size,{
  generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
 })
 mat.addEventListener('dispose',()=>target.dispose())
 const probe=new T.PerspectiveCamera(136,1,.65,840)
 const heading=new T.Vector3(),axis=new T.Vector3()
 let lighting=-1
 return (camera,mode,inside)=>{
  capture.value=0
  if(inside||camera.position.y>115)return
  camera.getWorldDirection(heading)
  if(heading.y<-.78||heading.y>.89)return
  heading.y=0
  heading.normalize()
  if(mode!==lighting||axis.dot(heading)<.48||probe.position.distanceToSquared(camera.position)>2304){
   lighting=mode
   axis.copy(heading)
   probe.position.copy(camera.position)
   probe.lookAt(probe.position.clone().sub(axis))
   probe.updateMatrixWorld()
   reverseProjection.value.multiplyMatrices(probe.projectionMatrix,probe.matrixWorldInverse)
   const prev=renderer.getRenderTarget()
   surroundings.value=null
   mat.uniformsNeedUpdate=true
   try{
    renderer.setRenderTarget(target)
    renderer.render(scene,probe)
   }finally{
    renderer.setRenderTarget(prev)
    surroundings.value=target.texture
    mat.uniformsNeedUpdate=true
   }
  }
  capture.value=.85
 }
}
