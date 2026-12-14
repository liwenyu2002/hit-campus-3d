// Ground detail shares the colour, height, roughness and normal arrays used
// by the campus. Dimensions and cutoffs are in metres. Keep special hardscape
// (gate, sculpture pads, playing fields, bridges) out of the running bond.
export function campusFinishes(i){
 const keep=[
  '((abs(place.x-151.)<27.&&place.z>73.8&&place.z<87.7)||(place.x>605.91&&place.x<671.923&&place.z> -427.937&&place.z< -373.316))',
  'dot((place.xz-vec2(-4.,-116.))/vec2(23.24,33.57),(place.xz-vec2(-4.,-116.))/vec2(23.24,33.57))<1.',
  '((place.x>290.&&place.x<370.&&place.z< -184.&&place.z> -264.)||(U27> -32.51&&U27<30.25&&V27> -10.85&&V27< -5.64))'
 ][i]
 return `
  if(!water&&layer<4.5&&site30<.98&&fp27<.214&&rangeM<87.){
   float close31=(1.-smoothstep(20.,87.,rangeM))*(1.-smoothstep(.039,.214,fp27))*(1.-site30);
   float fine31=(1.-smoothstep(.005,.043,fp27))*close31;
   bool tar=rd30>.5;
   bool lawn=sod30>.5;
   // Cross the original grain at a second angle. Scale the gradients, too.
   mat2 turn31=mat2(.859,.512,-.512,.859)*(lawn?.806:1.146);
   vec2 uv31=turn31*place.xz;
   vec2 ax31=turn31*gx27,az31=turn31*gz27;
   float rock31=lawn?4.:0.;
   vec4 face31=textureGrad(clay,vec3(uv31,rock31),ax31,az31);
   vec4 relief31=textureGrad(grain,vec3(uv31,rock31),ax31,az31);
   vec2 grain31=relief31.rg-.5;
   float chip31=clamp((face31.g-(lawn?.389:.473))*3.7+.7*grain31.y,-.65,.72);
   float sand31=clamp(2.64*(anti.r-.47)+.58*broad27,-.46,.54);
   float cut31=clamp(1.85*(grit27.r-.47)+broad27+.21*chip31,-.54,.5);
   vec2 incline31=vec2(.859*grain31.x-.512*grain31.y,.512*grain31.x+.859*grain31.y);
   if(tar){
    float paint=smoothstep(.181,.49,lum(diffuseColor.rgb));
    float loose=1.-smoothstep(.04,.69,signed30.x);
    float load=smoothstep(.22,1.79,signed30.x);
    float rut=band30(signed30.x-1.341-.096*broad27,.211,.32);
    float pits=smoothstep(.195,.55,-chip31-.28*cut31);
    // The coarse aggregate remains legible at walking height. Small stones
    // recede before their projected size falls below one pixel.
    vec2 aggregate=place.xz*90.;
    float stone=hashRoom(floor(aggregate))-.5;
    float resolve=1.-smoothstep(.003,.011,fp27);
    float rock=mix(chip31,stone,.36*resolve);
    float chips=.57*rock+.29*sand31+.204*cut31+.11*(relief31.a-.93);
    vec3 body=vec3(.939,.959,.972)*(1.+chips-.13*pits-.065*rut);
    body*=mix(vec3(1.),vec3(.971,.911,.836),loose*.43);
    float flake=smoothstep(.21,.49,-rock+.64*stone*resolve);
    vec3 marking=vec3(.882,.864,.838)*(1.+.35*chips-.52*flake);
    diffuseColor.rgb*=mix(vec3(1.),mix(body,marking,paint),close31);
    bump+=incline31*(1.84-.7*paint)*fine31;
    roughnessFactor=clamp(roughnessFactor+(.135*cut31-.085*rut+.16*rock-.063*load)*close31,.38,.954);
   }else if(lawn){
    // Lower, drier grass by the edge, with small breaks in the sod line.
    float edge=1.-smoothstep(.018,.237+.087*cut31,signed30.y+.109*chip31);
    float dry=smoothstep(-.09,.459,broad27+.38*dust27+.31*chip31);
    vec3 hue=mix(vec3(.784,.898,.884),vec3(1.198,1.066,.853),dry);
    vec3 turf=diffuseColor.rgb*hue*(1.+.53*chip31+.28*cut31);
    vec3 soil=vec3(.087,.062,.036)*(1.+.58*chip31+.226*cut31);
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(turf,soil,.71*edge),close31);
    bump+=incline31*1.57*fine31;
   }else if((tile||brick)&&!(${keep})){
    vec2 coord=grainAxes30;
    ${i===0?'if(brick&&place.x>182.9&&place.x<265.1&&place.z> -156.&&place.z< -39.){coord=place.z< -73.?place.zx:place.xz;if(abs(signed30.y)<.226)coord=coord.yx;}':''}
    vec2 unit=brick?vec2(.225,.11):slab30;
    vec2 grid=coord/unit;
    grid.x+=mod(floor(grid.y),2.)*.5;
    vec2 local=(fract(grid)-.5)*unit;
    vec2 edge=unit*.5-abs(local);
    float noise=hashRoom(floor(grid)+vec2(41.61,72.83))-.5;
    vec2 bevel=edge.x<edge.y?vec2(sign(local.x),0.):vec2(0.,-sign(local.y));
    float d=min(edge.x,edge.y)+chip31*.0028;
    float aa=clamp(.45*fp27,.00066,.029);
    float reveal=1.-smoothstep(.18*unit.y,.61*unit.y,fp27);
    float bed=brick?.00283:.00346;
    float split=band30(d,bed,aa)*min(1.,bed/aa);
    float slope=band30(d-bed-.003,.00273,aa)*min(1.,.00273/aa);
    float aged=1.-smoothstep(.001,.023+.007*cut31,d);
    float dust=1.-smoothstep(.005,.205,min(-signed30.y,-signed30.x));
    float joint=clamp(.59*split+.128*aged-.107*slope,0.,.72);
    vec3 tint=vec3(1.)+vec3(.165,.135,.09)*noise;
    vec3 slab=tint*(1.+.357*chip31+.173*cut31-.139*dust)*(1.-joint*reveal);
    diffuseColor.rgb*=mix(vec3(1.),slab,close31);
    bump+=(bevel*.61*slope+.94*incline31)*fine31;
    roughnessFactor=clamp(roughnessFactor+(.124*noise+.132*joint+.11*chip31)*close31,.413,.947);
   }
  }
 `
}
