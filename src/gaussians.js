import * as T from 'three'

// Mesh-derived 3D Gaussian splatting. Each new RGB-D observation produces a
// world-space cloud. Projection consumes the cloud independently of its source
// camera. Only an explicit .splat download reads anything back from the GPU.
const depth=/* glsl */`
 float distanceAt(float d,vec2 range){
  return range.x<0.?exp2(d*14.)-1.:range.x/(1.-d*range.y);
 }
`
const buildCloud=/* glsl */`
 layout(location=0) out highp uvec4 centres;
 layout(location=1) out highp uvec4 attributes;
 uniform sampler2D field,colour;
 uniform mat4 toWorld;
 uniform vec4 lens;
 uniform vec2 range,grid;
 uniform float spread;
 ${depth}

 // Quaternion (real part first). Start with the largest component, including
 // for half turns, so that rounding cannot collapse an entire orientation.
 vec4 orientation(mat3 r){
  vec3 a=r[0],b=r[1],c=r[2];
  vec3 dif=vec3(b.z-c.y,c.x-a.z,a.y-b.x);
  vec3 sum=vec3(b.z+c.y,c.x+a.z,a.y+b.x);
  float tr=a.x+b.y+c.z;
  if(tr>0.)return normalize(vec4(1.+tr,dif));
  if(a.x>=b.y&&a.x>=c.z)return normalize(vec4(dif.x,1.+2.*a.x-tr,sum.z,sum.y));
  if(b.y>=c.z)return normalize(vec4(dif.y,sum.z,1.+2.*b.y-tr,sum.x));
  return normalize(vec4(dif.z,sum.y,sum.x,1.+2.*c.z-tr));
 }
 // One-sided derivatives prevent an edge from tilting the whole ellipsoid
 // towards an unrelated building behind it.
 float slope(vec2 uv,vec2 stepUV,float z){
  float a=distanceAt(textureLod(field,uv+stepUV,0.).x,range)-z;
  float b=z-distanceAt(textureLod(field,uv-stepUV,0.).x,range);
  return abs(a)<abs(b)?a:b;
 }
 void main(){
  vec2 cell=floor(gl_FragCoord.xy);
  vec2 size=vec2(textureSize(field,0));
  vec3 seed=fract(cell.xyx*vec3(.1031,.1030,.0973));
  seed+=dot(seed,seed.yzx+33.33);
  vec2 noise=fract((seed.xx+seed.yz)*seed.zy)-.5;
  vec2 uv=(cell+.5+.67*noise)/grid;
  ivec2 texel=ivec2(uv*size);
  float d=texelFetch(field,texel,0).r;
  if(d>=1.){centres=uvec4(0);attributes=uvec4(0);return;}
  float z=distanceAt(d,range);
  vec3 rgb=textureLod(colour,uv,0.).rgb;
  // Keep a thin foreground edge on its own surface, away from the sky.
  vec2 corner=(vec2(texel)+.5)/size;
  float adjacent=textureLod(field,corner+sign(uv-corner)/size,0.).r;
  if(abs(distanceAt(adjacent,range)-z)>3.*lens.y*z/size.y){
   uv=corner;
   rgb=texelFetch(colour,texel,0).rgb;
  }
  vec3 ray=vec3((2.*uv-1.+lens.zw)*lens.xy,-1.);
  vec3 centre=(toWorld*vec4(z*ray,1.)).xyz;
  vec2 pixel=2.*lens.xy*z/size;
  float dzX=slope(uv,vec2(1./size.x,0.),z);
  float dzY=slope(uv,vec2(0.,1./size.y),z);
  vec2 grad=clamp(vec2(dzX,dzY)/pixel,vec2(-8.),vec2(8.));
  vec3 n=normalize(cross(vec3(1.,0.,0.)+grad.x*ray,vec3(0.,1.,0.)+grad.y*ray));
  vec3 v=normalize(ray);
  vec3 a=cross(n,v);
  if(dot(a,a)<.00001)a=cross(n,vec3(0.,1.,0.));
  a=normalize(a);
  float sigma=2.*lens.y*z/grid.y*spread;
  float stretch=clamp(inversesqrt(max(.01,abs(dot(n,v)))),1.,2.9);
  vec4 rot=orientation(mat3(toWorld)*mat3(a,cross(n,a),n));
  centres=uvec4(floatBitsToUint(centre),packHalf2x16(vec2(sigma,stretch)));
  attributes=uvec4(packSnorm2x16(rot.xy),packSnorm2x16(rot.zw),
                   packHalf2x16(rgb.rg),packHalf2x16(vec2(rgb.b,.97)));
 }
`
// One wave for both the ellipsoid arrivals and the recovery of fine edges.
// Centre it a little below the horizon. Use the corrected projection so that
// the wave stays on the subject with off-axis lenses and on portrait screens.
export const formation=/* glsl */`
 uniform float progress;
 float arrival(vec2 uv){
  vec2 p=uv-vec2(.5,.44);
  return progress*(1.57+.17*progress)-.72*length(p*vec2(1.25,1.36))+.14;
 }
`
const project=/* glsl */`
 ${formation}
 uniform highp usampler2D means,params;
 flat varying float airborne;
 uniform vec2 viewport;
 uniform float previous;
 uniform int stride;
 flat varying vec4 tint;
 varying vec2 plane;
 varying vec2 q;

 mat3 axes(vec4 r){
  float w=r.x,x=r.y,y=r.z,z=r.w;
  return mat3(1.-2.*(y*y+z*z),2.*(x*y+z*w),2.*(x*z-y*w),
              2.*(x*y-z*w),1.-2.*(x*x+z*z),2.*(y*z+x*w),
              2.*(x*z+y*w),2.*(y*z-x*w),1.-2.*(x*x+y*y));
 }
 void main(){
  int width=textureSize(means,0).x;
  // For the supplementary, reprojected layer sample alternating columns
  // per row. The current observation retains full coverage at silhouettes.
  int across=width/stride,row=gl_InstanceID/across;
  ivec2 cell=ivec2((gl_InstanceID%across)*stride+row%stride,row);
  uvec4 pos=texelFetch(means,cell,0);
  gl_Position=vec4(2.,2.,2.,1.);
  if(pos.w==0u)return;
  vec3 centre=(viewMatrix*vec4(uintBitsToFloat(pos.xyz),1.)).xyz;
  if(centre.z>=-.001)return;
  vec4 clip=projectionMatrix*vec4(centre,1.);
  uvec4 info=texelFetch(params,cell,0);
  vec2 scale=unpackHalf2x16(pos.w);
  float sigma=scale.x;
  tint=vec4(unpackHalf2x16(info.z),unpackHalf2x16(info.w));
  tint.a*=previous;
  airborne=0.;
  if(progress<1.){
   // The seed belongs to a Gaussian, not to a fragment or a frame.
   vec3 seed=fract(vec3(cell.xyx)*vec3(.11369,.13787,.17331));
   seed+=dot(seed,seed.yzx+19.19);
   seed=fract((seed.xxy+seed.yzz)*seed.zyx);
   vec2 uv=.5+.5*clip.xy/clip.w;
   float t=arrival(uv)-.22*seed.z;
   float gather=smoothstep(-.04,.855,t);
   float dense=smoothstep(.47,.99,t);
   float amount=.016+.108*gather+.88*dense;
   if(seed.x>amount)return;
   airborne=1.-smoothstep(.61,.95,t);
   if(airborne>0.){
    // Move the actual 3D mean along a curved path before projecting its
    // covariance. The same path spans an indoor table or a whole campus.
    float turn=seed.y*6.2831853+gather*1.98+uv.y*2.6+progress*.63;
    vec2 dir=vec2(cos(turn),sin(turn));
    float span=-centre.z*2./max(projectionMatrix[0].x,projectionMatrix[1].y);
    float loose=1.-gather;
    centre.xy+=span*loose*(dir*(.076+.36*seed.z)+vec2(.13-.28*uv.y,.17));
    centre.z+=(-centre.z)*loose*(.51*seed.z-.19);
    clip=projectionMatrix*vec4(centre,1.);
    sigma*=mix(1.,.75+1.35*seed.y,loose);
    vec3 light=mix(vec3(.28,.64,1.05),vec3(1.12,.72,.34),smoothstep(.31,.87,seed.z));
    float spark=.16+.84*pow(seed.y,4.);
    tint.rgb=mix(tint.rgb,light*(spark+.55*sqrt(max(0.,tint.g))),airborne*.85);
    tint.a*=smoothstep(0.,min(amount,.028),amount-seed.x);
   }
  }
  if(any(greaterThan(abs(clip.xyz),clip.www*1.08)))return;
  vec4 rot=normalize(vec4(unpackSnorm2x16(info.x),unpackSnorm2x16(info.y)));
  mat3 rotation=mat3(viewMatrix)*axes(rot);
  // Sigma = B B^T. Give the normal a smaller, non-zero thickness.
  mat3 B=mat3(rotation[0],rotation[1]*scale.y,rotation[2]*.15)*sigma;
  vec2 focus=.5*viewport*vec2(projectionMatrix[0].x,projectionMatrix[1].y);
  float r=-1./centre.z;
  vec3 x=vec3(1.,0.,centre.x*r)*B*(focus.x*r);
  vec3 y=vec3(0.,1.,centre.y*r)*B*(focus.y*r);
  // Cholesky factor of J Sigma J^T plus a subpixel reconstruction kernel.
  float xx=sqrt(dot(x,x)+.13);
  float xy=dot(x,y)/xx;
  float yy=sqrt(max(.13,dot(y,y)+.13-xy*xy));
  q=position.xy*2.65;
  vec2 delta=mat2(xx,xy,0.,yy)*q;
  if(max(xx,yy)>22.)return;
  clip.xy+=2.*delta/viewport*clip.w;
  gl_Position=clip;
  vec3 normal=rotation[2];
  float side=dot(normal,centre)*r;
  vec2 dz=normal.xy*centre.z/(focus*(side<0.?min(side,-.1):max(side,.1)));
  plane=vec2(-centre.z+dot(dz,delta),sigma);
 }
`
const scatter=/* glsl */`
 flat varying float airborne;
 uniform sampler2D visible;
 uniform vec2 range;
 uniform float gain;
 varying vec2 q;
 flat varying vec4 tint;
 varying vec2 plane;
 ${depth}
 void main(){
  float r=dot(q,q);
  if(r>7.)discard;
  float d=texelFetch(visible,ivec2(gl_FragCoord.xy),0).r;
  if(d>=1.&&airborne<=0.)discard;
  float z=distanceAt(d,range);
  float gap=abs(plane.x-z);
  float band=plane.y*2.5+z*.00018;
  float visibility=1.-smoothstep(.45,1.65,gap/band);
  float weight=gain*mix(visibility,1.,airborne)*exp(-.5*r)*tint.a;
  gl_FragColor=vec4(tint.rgb,1.)*weight;
 }
`

// Normalised, depth-gated contributions. Holes on subpixel geometry, the
// photographic sky and alpha outside the district retain their source colour.
const resolve=/* glsl */`
 ${formation}
 uniform sampler2D lit,weight,visible;
 uniform float gain,points;
 varying vec2 uv0;
 void main(){
  vec4 base=texture2D(lit,uv0);
  vec4 sum=texture2D(weight,uv0);
  bool sky=texture2D(visible,uv0).x>=1.;
  vec3 splat=sum.rgb/max(.00001,sum.a);
  float density=sum.a/gain;
  vec3 delta=base.rgb-splat;
  // Keep the high frequencies of small type in the integrated view.
  float line=smoothstep(.026,.24,max(max(abs(delta.x),abs(delta.y)),abs(delta.z)));
  vec3 photo=mix(base.rgb,splat,smoothstep(.12,.55,density)*(1.-.78*line));
  vec3 grain=mix(vec3(.019,.032,.045),splat,smoothstep(.015,.66,density));
  vec3 result=sky?base.rgb:mix(photo,grain,points);
  if(progress<1.){
   float phase=arrival(uv0);
   vec2 p=uv0-vec2(.5,.46);
   vec3 backdrop=mix(vec3(.004,.008,.021),vec3(.022,.057,.097),exp(-6.8*dot(p,p)));
   vec3 cloud=mix(backdrop,splat,1.-exp(-2.7*density));
   float finish=smoothstep(.73,1.15,phase);
   // Spread daylight across the sky without drawing a hard ring
   // around the last few particles in the upper corners.
   if(sky)finish=mix(.64,1.,finish)*smoothstep(.38,.96,progress);
   result=mix(cloud,result,finish);
  }
  gl_FragColor=vec4(result,base.a);
 }
`

function pipeline(renderer,small){
 const hdr=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float')
 const type=hdr?T.HalfFloatType:T.UnsignedByteType
 const output=()=>new T.WebGLRenderTarget(1,1,{type,depthBuffer:false})
 const sum=output(),result=output()
 const gain=hdr?1:.095
 const uniforms={
  colour:{value:null},field:{value:null},visible:{value:null},lit:{value:null},weight:{value:sum.texture},
  toWorld:{value:null},grid:{value:new T.Vector2()},viewport:{value:new T.Vector2()},
  lens:{value:null},range:{value:new T.Vector2()},means:{value:null},params:{value:null},
  progress:{value:1},gain:{value:gain},previous:{value:1},stride:{value:1},spread:{value:0},points:{value:0}
 }
 const scene=new T.Scene(),screen=new T.Scene(),bake=new T.Scene()
 const encoder=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms,glslVersion:T.GLSL3,depthWrite:false,depthTest:false,fragmentShader:buildCloud,
  vertexShader:`void main(){gl_Position=vec4(position.xy,0.,1.);}`
 }))
 encoder.frustumCulled=false;bake.add(encoder)
 const geometry=new T.InstancedBufferGeometry()
 geometry.setIndex([0,1,2,2,1,3])
 geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3))
 const dots=new T.Mesh(geometry,new T.ShaderMaterial({
  uniforms,vertexShader:project,fragmentShader:scatter,
  transparent:true,depthWrite:false,depthTest:false,blending:T.CustomBlending,
  blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor
 }))
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms,depthWrite:false,depthTest:false,fragmentShader:resolve,
  vertexShader:`varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`
 }))
 dots.frustumCulled=quad.frustumCulled=false
 scene.add(dots);screen.add(quad)

 // Ping-pong only when moving. A reference cloud remains fixed in the
 // world through nearby views, with the live cloud filling disocclusions.
 // Two RGBA32UI texels per Gaussian: centre & scale, orientation & HDR colour.
 const capture=()=>({
  rt:new T.WebGLRenderTarget(1,1,{count:2,type:T.UnsignedIntType,format:T.RGBAIntegerFormat,
   minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:false}),
  pose:new T.Matrix4(),lens:new T.Vector4()
 })
 const source=new T.WebGLRenderTarget(1,1,{type,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)})
 const relative=new T.Matrix4()
 let live=capture(),anchor=null,age=0,last,stillFrame
 const colour=new T.Color()
 function draw(world,eye,w,h,regional,epoch,moving,points,still,time){
  const cap=small?(moving?620000:1250000):(moving?1650000:3300000)
  const k=Math.min(1,Math.sqrt(cap/(w*h)))
  w=Math.max(1,Math.round(w*k));h=Math.max(1,Math.round(h*k))
  const rt=!moving&&still?still:source
  rt.setSize(w,h);sum.setSize(w,h);result.setSize(w,h)
  const prev=renderer.getRenderTarget(),auto=renderer.autoClear,alpha=renderer.getClearAlpha()
  renderer.getClearColor(colour)
  try{
   renderer.autoClear=true
   renderer.setRenderTarget(rt)
   renderer.render(world,eye)
   const triangles=renderer.info.render.triangles
   const p=eye.projectionMatrix.elements
   live.lens.set(1/p[0],1/p[5],p[8],p[9])
   live.pose.copy(eye.matrixWorld)
   uniforms.range.value.set(regional?-1:eye.near,1-eye.near/eye.far)
   live.epoch=epoch
   uniforms.toWorld.value=live.pose
   uniforms.lens.value=live.lens
   uniforms.field.value=rt.depthTexture
   uniforms.colour.value=rt.texture
   uniforms.visible.value=rt.depthTexture
   uniforms.viewport.value.set(w,h)
   uniforms.spread.value=points ? .403 : .607
   uniforms.points.value=Number(points)
   uniforms.lit.value=rt.texture
   const step=points?3.85:moving?(small?2.85:2.6):1.43
   const pitch=Math.max(step,Math.sqrt(w*h/(small?287000:1160000)))
   const grid=uniforms.grid.value.set(Math.ceil(w/pitch),Math.ceil(h/pitch))
   live.rt.setSize(grid.x,grid.y)
   renderer.autoClear=false
   renderer.setRenderTarget(live.rt)
   renderer.render(bake,eye)
   last=live.rt
   const progress=time()
   const use=progress===1&&anchor&&anchor.epoch===epoch&&age<8&&moving&&anchor.rt.width===grid.x&&anchor.rt.height===grid.y
   const delta=relative.multiplyMatrices(eye.matrixWorldInverse,use?anchor.pose:live.pose).elements
   const reuse=use&&delta[10]>.987&&Math.hypot(delta[12],delta[13],delta[14])<4&&Math.abs(anchor.lens.y/live.lens.y-1)<.08
   const current={eye,rt,cloud:live,points}
   stillFrame=!moving&&progress<1?current:null
   const frame=projectView(current,progress,reuse?anchor:null)
   frame.triangles=triangles
   if(moving&&!reuse&&progress===1){
    const old=anchor
    anchor=live;live=old||capture()
    age=0
   }else if((!moving||progress<1)&&anchor){
    anchor.rt.dispose();anchor=null
   }else age++
   return frame
  }finally{
   renderer.setClearColor(colour,alpha);renderer.autoClear=auto;renderer.setRenderTarget(prev)
  }
 }
 // With a stationary eye only projection and compositing change. Avoid
 // resubmitting campus meshes and rebaking an identical cloud every frame.
 function projectView({eye,rt,cloud,points},progress,history){
  renderer.setRenderTarget(sum)
  renderer.setClearColor(0,0);renderer.clear(true,false,false)
  uniforms.progress.value=progress
  let count=0
  function splat({rt},opacity,stride=1){
   uniforms.stride.value=stride
   geometry.instanceCount=Math.floor(rt.width/stride)*rt.height
   count+=geometry.instanceCount
   uniforms.means.value=rt.textures[0]
   uniforms.params.value=rt.textures[1]
   uniforms.previous.value=opacity
   renderer.render(scene,eye)
  }
  splat(cloud,1)
  if(history)splat(history,points ? .72 : 1.04,points||history.rt.width<2?1:2)
  renderer.setRenderTarget(result)
  renderer.render(screen,eye)
  return {texture:result.texture,depthTexture:rt.depthTexture,width:rt.width,height:rt.height,count,reuse:!!history,progress}
 }
 function redraw(time){
  if(!stillFrame)return null
  const prev=renderer.getRenderTarget(),auto=renderer.autoClear,alpha=renderer.getClearAlpha()
  renderer.getClearColor(colour)
  try{
   renderer.autoClear=false
   const progress=time(),frame=projectView(stillFrame,progress,null)
   if(progress===1)stillFrame=null
   return frame
  }finally{
   renderer.setClearColor(colour,alpha);renderer.autoClear=auto;renderer.setRenderTarget(prev)
  }
 }
 function dispose(){
  for(const obj of [dots,quad,encoder]){obj.material.dispose();obj.geometry.dispose()}
  for(const rt of [live.rt,anchor?.rt,sum,result,source])rt?.dispose()
 }
 return {draw,redraw,dispose,exportView:()=>last&&writeSplats(renderer,last)}
}

// Binary .splat records (antimatter15). Read in strips to bound the transient
// memory on high DPI displays. Exclude empty cells, sky and the history cloud.
export function writeSplats(renderer,cloud){
 const {width,height}=cloud
 const rows=Math.min(64,height)
 const xyz=new Uint32Array(rows*width*4),attr=new Uint32Array(xyz.length)
 const quat=new Int16Array(attr.buffer),half=new Uint16Array(attr.buffer)
 const data=new ArrayBuffer(width*height*32)
 const bits=new Uint32Array(data),fp=new Float32Array(data),bytes=new Uint8ClampedArray(data)
 const unpack=T.DataUtils.fromHalfFloat
 const colour=new T.Color()
 let n=0
 for(let y=0;y<height;y+=rows){
  const h=Math.min(rows,height-y)
  renderer.readRenderTargetPixels(cloud,0,y,width,h,xyz,0,0)
  renderer.readRenderTargetPixels(cloud,0,y,width,h,attr,0,1)
  for(let i=0;i<width*h*4;i+=4){
   const packed=xyz[i+3]
   if(!packed)continue
   const sigma=unpack(packed&65535),j=n*8,k=i*2
   bits[j]=xyz[i];bits[j+1]=xyz[i+1];bits[j+2]=xyz[i+2]
   fp[j+3]=sigma;fp[j+4]=sigma*unpack(packed>>>16);fp[j+5]=sigma*.15
   colour.setRGB(unpack(half[k+4]),unpack(half[k+5]),unpack(half[k+6])).convertLinearToSRGB()
   const c=j*4+24
   bytes[c]=colour.r*255;bytes[c+1]=colour.g*255;bytes[c+2]=colour.b*255
   bytes[c+3]=unpack(half[k+7])*255
   for(let a=0;a<4;a++)bytes[c+4+a]=128+quat[k+a]/256
   n++
  }
 }
 return new Uint8Array(data,0,n*32)
}

// Time starts at the first visible cloud. Do not charge the viewer for
// asset downloads, tab suspension or a long first GPU compilation.
export function formationClock(duration=3400){
 let elapsed=duration,stamp=null
 return {
  get progress(){return elapsed/duration},
  setPlaying(on){elapsed=on?0:duration;stamp=null},
  advance(now,visible){
   if(visible&&stamp!=null)elapsed=Math.min(duration,elapsed+Math.max(0,Math.min(100,now-stamp)))
   stamp=visible?now:null
   return elapsed/duration
  }
 }
}

export function gaussianMode(renderer,small,refresh){
 const get=id=>document.getElementById(id)
 const toggle=get('splat'),controls=get('splatOptions')
 const options=[...controls.querySelectorAll('.p28choices button')]
 const host=location.protocol==='about:'?parent:window
 const arg=new URL(document.baseURI).searchParams.get('splat')
 let active=arg==='1'||arg==='points',points=arg==='points',gpu,stats
 const replay=get('splatReplay'),clock=formationClock()
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 function updatePlayback(){
  const playing=clock.progress<1
  replay.hidden=!active
  replay.dataset.playing=String(playing)
  replay.title=playing?'跳过生成动画':'重播生成动画'
  replay.setAttribute('aria-label',replay.title)
  replay.querySelector('span').textContent=playing?'跳过':'重播'
 }
 function start(){
  clock.setPlaying(active&&!reduce.matches)
  updatePlayback()
 }
 function time(){
  if(clock.progress===1)return 1
  const p=clock.advance(performance.now(),!document.hidden&&get('loading').hidden)
  if(p===1)updatePlayback()
  return p
 }
 replay.onclick=()=>{
  clock.setPlaying(clock.progress===1)
  updatePlayback();refresh()
 }
 reduce.addEventListener('change',()=>{
  if(reduce.matches&&clock.progress<1){start();refresh()}
 })
 document.addEventListener('visibilitychange',()=>clock.advance(0,false))
 function sync(share=false){
  toggle.setAttribute('aria-pressed',String(active))
  toggle.title=active?'返回常规模型 · G':'高斯泼溅 · G'
  controls.hidden=!active;message.textContent=''
  options.forEach((b,i)=>b.setAttribute('aria-pressed',String(!!i===points)))
  if(share)try{
   const url=new URL(host.location.href)
   if(active)url.searchParams.set('splat',points?'points':'1')
   else url.searchParams.delete('splat')
   host.history.replaceState(host.history.state,'',url)
  }catch{}
 }
 function flip(){
  active=!active
  if(!active){gpu?.dispose();gpu=stats=null}
  start();sync(true);refresh()
 }
 const save=get('saveSplat'),message=get('splatMessage')
 save.onclick=()=>{
  try{
   const data=gpu?.exportView()
   if(!data?.length){message.textContent='视野内没有可保存的点';return}
   const file=new Blob([data],{type:'application/octet-stream'})
   const link=document.createElement('a')
   link.href=URL.createObjectURL(file)
   link.download=get('local').textContent.replace(/[\\/:*?"<>|]/g,'-')+'.splat'
   link.click()
   setTimeout(()=>URL.revokeObjectURL(link.href),30000)
   message.textContent=(file.size/32).toLocaleString('zh-CN')+' 点 · '+(file.size/1e6).toFixed(1)+' MB'
  }catch{message.textContent='无法读取点云，请缩小窗口后重试'}
 }
 toggle.onclick=flip
 options.forEach((b,i)=>b.onclick=()=>{points=!!i;sync(true);refresh()})
 start();sync()
 return {
  get active(){return active},get stats(){return stats},flip,
  get progress(){return clock.progress},
  redraw(){
   if(active&&clock.progress<1&&!document.hidden&&get('loading').hidden)return gpu?.redraw(time)
  },
  draw(world,eye,w,h,regional,epoch,moving,still){
   if(!active)return null
   gpu??=pipeline(renderer,small)
   const frame=gpu.draw(world,eye,w,h,regional,epoch,moving,points,still,time)
   stats={samples:frame.count,reprojected:frame.reuse,width:frame.width,height:frame.height,points}
   return frame
  }
 }
}
