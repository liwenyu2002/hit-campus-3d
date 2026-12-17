import * as T from 'three'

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
    float closeShadow=(1.-smoothstep(42.,79.,length(geometryPosition)))*(1.-smoothstep(.387,.492,max(edge.x,edge.y)));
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
 return camera=>{
  camera.getWorldDirection(p).multiplyScalar(13).add(camera.position)
  if(last.distanceToSquared(p)<95&&!main.shadow.needsUpdate)return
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
 const u={contact:{value:1},pic:{value:null},depthTex:{value:null},lens:{value:new T.Vector4()},pixel:{value:new T.Vector2()}}
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:u,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:/* glsl */`
   varying vec2 st;
   uniform sampler2D pic,depthTex;
   uniform vec4 lens;
   uniform float contact;
   uniform vec2 pixel;
   vec3 pointAt(vec2 p) {
    float d=texture2D(depthTex,p).x;
    float z=exp2(d*14.)-1.;
    return vec3((p*2.-1.)*z*lens.zw,-z);
   }
   void main(){
    vec3 rgb=texture2D(pic,st).rgb,p=pointAt(st);
    float dist=-p.z;
    if(contact>0.&&dist<325.){
     vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
     vec3 a=pointAt(st+dx)-p,b=p-pointAt(st-dx);
     vec3 c=pointAt(st+dy)-p,d=p-pointAt(st-dy);
     vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d)+vec3(0.,0.,1.e-12));
     float radius=clamp(.53+.024*dist,.53,3.7);
     float seed=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
     float angle=6.283185*seed;
     vec2 v=vec2(cos(angle),sin(angle));
     float occ=0.;
     for(int i=0;i<16;i++){
      float r=(float(i)+.52+.37*seed)/16.;
      vec2 q=st+v*min(vec2(.155),vec2(radius)/(.00001+2.*dist*lens.zw))*(r*r*.89+.07);
      vec3 diff=pointAt(clamp(q,pixel,1.-pixel))-p;
      float len=length(diff);
      float vn=(dot(n,diff)-(.0023+.00012*dist))/max(.001,len);
      occ+=max(vn-.075,0.)*(1.-smoothstep(.0,radius,len));
      v=mat2(-.737369,.67549,-.67549,-.737369)*v;
     }
     rgb*=1.-vec3(.713,.683,.645)*min(.872,occ*.356)*(1.-smoothstep(78.,325.,dist));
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
 let target
 const size=new T.Vector2(),hdr=renderer.extensions.has('EXT_color_buffer_float')
 const draw=(world,eye,full,width,height)=>{
  renderer.getDrawingBufferSize(size)
  if(!hdr||size.x*size.y>8700000||(small&&!full&&(!width||width>=size.x))){
   if(target){target.dispose();target=null}
   renderer.render(world,eye)
   return
  }
  u.contact.value=full||!small?1:0
  const w=width||size.x,h=height||size.y
  if(!target){
   target=new T.WebGLRenderTarget(w,h,{
    type:T.HalfFloatType,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType),
    samples:Math.min(small||size.x*size.y>3300000?2:4,renderer.capabilities.maxSamples)
   })
  }
  target.setSize(w,h)
  u.pic.value=target.texture;u.depthTex.value=target.depthTexture
  const f=Math.tan(eye.fov*Math.PI/360)
  u.pixel.value.set(1/w,1/h);u.lens.value.set(eye.near,eye.far,f*eye.aspect,f)
  renderer.setRenderTarget(target)
  try{renderer.render(world,eye)}finally{renderer.setRenderTarget(null)}
  renderer.render(scene,camera)
 }
 draw.dispose=()=>{target?.dispose();quad.geometry.dispose();quad.material.dispose()}
 return draw
}

// The two waters are level, with the model's local Y as the waterline.
// Reflect only nearby banks, and use the light-weight original normal-map
// shader alone for distant views and on devices without enough GPU memory.
export function reflection(renderer,scene,small){
 if(small)return
 const mesh=scene.getObjectByName('日月湖 • 水面')||scene.getObjectByName('大沙河 · 水面')
 if(!mesh)return
 const water=mesh.material,previous=water.onBeforeCompile,geometry=mesh.geometry
 const h=geometry.attributes.position.getY(0)
 const target=new T.WebGLRenderTarget(768,432,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType})
 const mirror=new T.PerspectiveCamera(),plane=new T.Plane(),q=new T.Vector4(),c=new T.Vector4()
 const cameraDirection=new T.Vector3(),clip=new T.Matrix4(),frustum=new T.Frustum()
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
    float fade=smoothstep(.0,.046,min(margin.x,margin.y));
    vec2 wave=(normal-nonPerturbedNormal).xy*vec2(.051,.114);
    wave.y+=.00135*sin(shoreUV.x*3.7+sin(shoreUV.y*5.2));
    float angle=1.-max(0.,dot(normal,normalize(vViewPosition)));
    vec3 coast=texture2D(shoreline,st+wave).rgb;
    outgoingLight=mix(outgoingLight,coast*vec3(.83,.925,.978),fade*waterBlend*(.245+.51*angle*angle));
   }
   #include <opaque_fragment>
  `)
 }
 water.customProgramCacheKey=()=>mesh.name
 water.addEventListener('dispose',()=>target.dispose())
 return (camera,distance)=>{
  uniforms.waterBlend.value=0
  if(distance>245||camera.position.y<h+.13||camera.position.y>h+116)return
  camera.updateMatrixWorld()
  if(!frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)).intersectsObject(mesh))return
  mirror.copy(camera)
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
  mesh.visible=false
  const prev=renderer.getRenderTarget()
  try{
   renderer.setRenderTarget(target)
   renderer.render(scene,mirror)
  }finally{mesh.visible=true;renderer.setRenderTarget(prev)}
  uniforms.waterBlend.value=1-T.MathUtils.smoothstep(distance,135,245)
 }
}
