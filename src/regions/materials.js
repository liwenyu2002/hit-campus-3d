import {loadCanopy} from './canopy.js'
import * as T from 'three'
import {decodeFinishes,finishGLSL} from '../finishes.js'


export const weather={value:0}
let textures,loaded
export function prepareMaterials(small){
 return loaded??=load(small).catch(err=>{loaded=null;throw err})
}
async function load(small) {
 const outside=window.siteMaterials||JSON.parse(await parent.bundle28.raw('regionalFinishes'))
 const [tiles,sky]=await Promise.all([
  decodeFinishes(outside.tiles,small),
  new T.TextureLoader().loadAsync(outside.sky),
  loadCanopy(outside.canopy,small)
 ])
 textures={...tiles,siteWeather:weather}
 sky.colorSpace=T.SRGBColorSpace
 sky.mapping=T.EquirectangularReflectionMapping
 sky.wrapS=T.RepeatWrapping
 sky.needsUpdate=true
 return sky
}

// The existing kit stores hundreds of thousands of parts in cells. Preserve
// instancing by sending one surface ID per part and projecting in local metres.
// 0 oak, 1 marble, 2 terrazzo, 3 render, 4 granite, 5 lawn, 6 paving,
// 7 asphalt, 8 brick, 9 metal, 10 glass, 11 opal lights, 12 untextured.
export function classify(kind,c,w,h,d){
 const span=Math.max(w,d),width=Math.min(w,d)
 const {r,g,b}=c
 if(kind==='orb')return 12
 if(g>.78 && r>.89 && b>.43 && b<.94 && h<.2 && width<.68 && span<3.8)return 11
 if(b>r*1.37 && g>r*1.22 && g<.48 && h>.52 && width<.34 && span>.42)return 10
 if(kind!=='box')return width<.096?9:12
 if(r>g*1.26 && g>b*1.28 && g>.045 && r<.88){
  if(span>7 && h>3.6 && r>g*1.69)return 8
  if(span<7.5 || h<.48)return 0
 }
 if(Math.min(g,r,b)<.025 || g>1.18*r || b>r*1.3 || r>2.05*g)return 12
 if(width<.127 && span<.16)return 9
 if(span<.76)return 12
 if(span>2 && width>1 && h<=.43)return width>28?6:2
 if(span>1.2 && width>.16 && h<=.21)return 4
 if(span>1.4 && h>1.5)return r>.44?3:4
 return 12
}

const vs=`
 varying vec3 buildPos,buildN;
 flat varying float buildKind;
`
// Window and floor mouldings use a distance-filtered groove rather than
// extra strips of coplanar geometry. Slab joints respect the local axes.
const fs=vs+finishGLSL+`
 uniform float siteWeather;
 float seamWidth(vec2 uv,vec2 width){
   vec2 px=max(fwidth(uv),vec2(.0001));
   vec2 d=abs(fract(uv+.5)-.5);
   vec2 a=clamp((width-d)/px+.5,0.,1.)*min(vec2(1.),2.*width/px);
   return max(a.x,a.y);
 }
`
export function architecture(){
 const m=new T.MeshStandardMaterial({roughness:.8,metalness:.026})
 m.name='立面、石材与室内构件'
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,textures)
  s.vertexShader=vs+'attribute float surfaceType;\n'+s.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vec3 metric=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
   buildPos=position*metric;
   buildN=normal;
   buildKind=surfaceType;
  `)
  s.fragmentShader=fs+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 baseN=abs(buildN);
    vec2 plane=baseN.y>.67?buildPos.xz:(baseN.x>.64?buildPos.zy:buildPos.xy);
    // Diffuse sky exposure on painted panels and soffits. The tint remains
    // stable when a batched wall is viewed from the opposite side.
    if(buildKind==3.||buildKind==4.){
      float shade=1.-.15*max(buildN.y,0.)-.28*max(-buildN.y,0.);
      diffuseColor.rgb*=shade*.924;
    }
    if(buildKind==10.) {
     vec3 look=normalize(vViewPosition);
     float fres=pow(1.-abs(dot(look,normalize(vNormal))),3.);
     float density=.5+.5*sin(1.7*buildPos.y+.21*buildPos.x);
     diffuseColor.rgb*=mix(vec3(.71,.81,.82),vec3(.97,1.,1.05),density*.39+.47*fres);
    }
    bool timber=buildKind==0.;
    bool stone=buildKind==1.||buildKind==2.;
    float coverage=1.-smoothstep(68.,295.,length(vViewPosition));
    float scale=timber?.65:stone?.25:buildKind==3.?.24:buildKind==8.?.36:.325;
    vec2 tile=plane*scale;
    if(timber) tile*=vec2(.58,1.37);
    vec3 uvw=vec3(tile,min(buildKind,8.));
    vec3 relief=vec3(.5,.5,.68);
    float intensity=0.;
    if(buildKind<9. && coverage>0.){
      relief=texture(finishRelief,uvw).rgb;
      float amount=timber?.91:stone?.62:buildKind==3.?.63:.78;
      vec3 albedo=surfaceGrain(uvw);
      intensity=coverage*amount;
      diffuseColor.rgb*=mix(vec3(1.),albedo,intensity);
      if((stone&&baseN.y>.9) || buildKind==3. || buildKind==4.){
        vec2 grid=stone?plane/.89:plane/vec2(1.55,.82);
        float joint=seamWidth(grid,vec2(.0016,.0019));
        diffuseColor.rgb*=1.-coverage*joint*(stone?.28:.24);
      }
    }
   `).replace('#include <roughnessmap_fragment>',`
     #include <roughnessmap_fragment>
     float specFinish=timber?.416:stone?.332:buildKind==4.?.55:.79;
     roughnessFactor=clamp(specFinish+.28*(relief.b-.5),.26,.94);
     if(buildKind==9.)roughnessFactor=.284;
     if(buildKind==10.)roughnessFactor=.156;
   `).replace('#include <metalnessmap_fragment>',`
     #include <metalnessmap_fragment>
     if(buildKind==9.)metalnessFactor=.63;
     if(buildKind==10.)metalnessFactor=.58;
   `).replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    if(intensity>0.)normal=detailNormal(normal,-vViewPosition,tile,(relief.rg*2.-1.)*intensity*(stone?.23:.53));
   `).replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    if(buildKind==10. && siteWeather==2.)totalEmissiveRadiance+=vec3(.22,.122,.068);
    if(buildKind==11.)totalEmissiveRadiance+=vec3(.92,.76,.53);
   `)
 }
 return m
}

export function groundFinish(m,kind,shelter){
 const hook=m.onBeforeCompile
 const lawn=kind==='grass',road=kind==='aggregate'
 m.onBeforeCompile=s=>{
  hook(s)
  Object.assign(s.uniforms,textures)
  s.uniforms.shelterMask={value:shelter.map}
  s.uniforms.shelterUV={value:shelter.uv}
  const varying='uniform sampler2D shelterMask; uniform vec4 shelterUV; uniform float siteWeather; varying vec2 surveyXZ;\n'
  s.vertexShader=varying+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n surveyXZ=position.xz;')
  s.fragmentShader=varying+finishGLSL+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 plan=(surveyXZ-shelterUV.xy)*shelterUV.zw;
   float shade=.42*textureLod(shelterMask,plan,.45).a+.31*textureLod(shelterMask,plan,1.81).a+.24*textureLod(shelterMask,plan,3.54).a;
   diffuseColor.rgb*=1.-shade*vec3(.69,.63,.54);
   vec2 landUV=surveyXZ*${lawn?'.367':road?'.274':'.31'};
   float detail=1.-smoothstep(75.,364.,length(vViewPosition));
   vec3 coord=vec3(landUV,${lawn?'5.':road?'7.':'6.'});
   vec3 response=surfaceGrain(coord);
   if(siteWeather==3.) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.83,.89,.95),${lawn?'.93':road?'.155':'.61'});
   vec3 rough=texture(finishRelief,coord).rgb;
   ${lawn?`
     vec3 patches=surfaceGrain(vec3(mat2(.048,.061,-.061,.048)*surveyXZ,5.));
     vec3 field=surfaceGrain(vec3(mat2(.0071,.0084,-.0084,.0071)*surveyXZ,5.));
     vec2 farm=surveyXZ*.0053+.08*(field.gr-1.);
     vec3 meadow=surfaceGrain(vec3(farm*1.41+patches.br*.014,5.));
     float noise=texture(finishRelief,vec3(farm,5.)).b-.53;
     float variation=clamp(2.1*noise+.54*sin(farm.x*2.7+1.6*sin(farm.y*3.4))*cos(farm.y*6.2-farm.x*3.3),-1.,1.);
     diffuseColor.rgb*=mix(vec3(.72,.86,.946),vec3(1.186,1.057,.811),.5+.48*variation);
     float age=clamp(.51+(patches.g-.99)*.55+(field.g-1.)*.68,0.,1.);
     vec3 tint=mix(vec3(.67,.71,.67),vec3(1.09,1.015,.852),age);
     diffuseColor.rgb*=tint*mix(vec3(1.),response,.79*detail)*mix(vec3(1.),patches,.22);
     diffuseColor.rgb*=vec3(.87,.914,1.03)*clamp(.94+.33*(meadow.g-1.),.66,1.19);
   `:`
     diffuseColor.rgb*=mix(vec3(1.),response,.773*detail);
     diffuseColor.rgb*=.922+.23*(surfaceGrain(vec3(surveyXZ*.071,coord.z)).r-1.);
   `}
  `).replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    normal=detailNormal(normal,-vViewPosition,landUV,(rough.xy*2.-1.)*detail*${lawn?'.59':'.36'});
  `)
 }
 m.customProgramCacheKey=()=>kind+' with site texture'
}
