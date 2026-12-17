import * as T from 'three'

// The same calibrated, photographed sky lights stone and reflects in the glazing.
export function sky(scene,region,env){
 const shade={wh:0xe8f4ff,sz:0xf1f8ff,sim:0xe7f1ff}
 scene.environment=env
 scene.environmentIntensity=.52
 const material=new T.ShaderMaterial({
  uniforms:{solar:{value:new T.Vector3()},skyPhoto:{value:env},horizon:{value:scene.fog.color},tint:{value:new T.Color(shade[region])}},
  side:T.BackSide,depthWrite:false,
  vertexShader:`
   varying vec3 ray;
   void main(){
    ray=position;
    vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
    gl_Position=clip.xyww;
   }`,
  fragmentShader:`
   uniform sampler2D skyPhoto;
   uniform vec3 horizon,tint,solar;
   varying vec3 ray;
   void main(){
    vec3 d=normalize(ray);
    vec2 uv=vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5);
    // Use a continuous derivative across the longitude seam.
    vec2 du=dFdx(uv),dv=dFdy(uv);
    du.x-=round(du.x);dv.x-=round(dv.x);
    vec3 cloudy=textureGrad(skyPhoto,uv,du,dv).rgb;
    float l=dot(cloudy,vec3(.21,.72,.07));
    vec3 col=cloudy*tint*vec3(.938,1.,1.061)*(1.065+.398*l);
    col=mix(col,tint*vec3(l*1.22),.54*smoothstep(.49,.91,l));
    float incidence=max(.0,dot(d,normalize(solar)));
    col+=tint*vec3(1.,.826,.61)*(.271*pow(incidence,36.)+1.9*pow(incidence,550.));
    gl_FragColor=vec4(mix(horizon,col,smoothstep(-.028,.175,d.y)),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const dome=new T.Mesh(new T.BoxGeometry(2,2,2),material)
 dome.frustumCulled=false;dome.renderOrder=10000;dome.raycast=()=>{}
 dome.name='云层与天空'
 scene.add(dome)
 return (n,dir)=>{
  material.uniforms.solar.value.copy(dir)
  material.uniforms.tint.value.set([shade[region],0xffd3ab,0x32496f,0xc6d3e4][n])
  scene.environmentIntensity=[.52,.425,.088,.56][n]
 }
}
