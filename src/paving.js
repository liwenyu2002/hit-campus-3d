// Ground detail shares the colour, height, roughness and normal arrays used
// by the campus. Dimensions and cutoffs are in metres. Keep special hardscape
// (gate, sculpture pads, playing fields, bridges) out of the running bond.
export function campusFinishes(i){
 const keep=[
  '((abs(place.x-151.)<27.&&place.z>73.8&&place.z<87.7)||(place.x>605.91&&place.x<671.923&&place.z> -427.937&&place.z< -373.316))',
  'dot((place.xz-vec2(-4.,-116.))/vec2(23.24,33.57),(place.xz-vec2(-4.,-116.))/vec2(23.24,33.57))<1.',
  '((place.x>290.&&place.x<370.&&place.z< -184.&&place.z> -264.)||(U27> -32.51&&U27<30.25&&V27> -10.85&&V27< -5.64)||(U27> -189.38&&U27<69.909&&V27> -70.002&&V27< -7.804)||(U27> -57.3&&U27< -.71&&V27< -68.1&&V27> -79.52))'
 ][i]
 // These are the rotations of grainAxes30 in the terrain shader. Derivatives
 // are taken there, before the material and the staggered row are selected.
 const frame=['mat2(1.)','mat2(.9999745,.00714,-.00714,.9999745)','mat2(.9764845,.21558755,-.21558755,.9764845)'][i]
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
   }${i===1?`else if(brick&&(${keep})){
    // The buff path around the red sphere is continuous. The original
    // cobblestone normal map would emboss a second pattern through it.
    bump=mix(bump,incline31*1.17,close31);
    microAO=mix(microAO,.895+.025*relief31.a,close31);
    diffuseColor.rgb*=1.+close31*(.29*chip31+.066*cut31);
   }`:''}else if((tile||brick)&&!(${keep})){
    vec2 coord=grainAxes30;
    mat2 axes=${frame};
    ${i===0?`
    bool motto=brick&&place.x>182.9&&place.x<265.1&&place.z> -156.&&place.z< -39.;
    if(motto&&((place.z< -73.)!=(abs(signed30.y)<.226))){
     coord=place.zx;
     axes=mat2(0.,1.,1.,0.);
    }`:'const bool motto=false;'}
    vec2 unit=brick?vec2(.225,.11):slab30;
    vec2 grid=coord/unit;
    grid.x+=mod(floor(grid.y),2.)*.5;
    vec2 local=(fract(grid)-.5)*unit;
    vec2 edge=unit*.5-abs(local);
    // Integrate both sides of each joint across the projected pixel.
    // Staggered end joints depend on row parity, so retire those too
    // when rows are too close together, even in a long grazing view.
    float border=min(-signed30.y,-signed30.x);
    // The pale edging has a larger stone course in pavement30. Taper the
    // small bricks into it before the nearest surface index changes.
    float course=brick&&!motto?smoothstep(.025,.245,border):1.;
    vec2 footprint=abs(axes*gx27)+abs(axes*gz27);
    vec2 aa=max(vec2(.00075),footprint*.69);
    vec2 resolved=1.-smoothstep(.18*unit,.65*unit,footprint);
    resolved.y*=course;
    resolved.x*=resolved.y;
    float bed=(brick?.0021:.00285)+.00136*chip31+.00094*cut31;
    vec2 gap=smoothstep(-aa,aa,bed-edge)-smoothstep(-aa,aa,-bed-edge);
    gap*=resolved;
    float split=gap.x+gap.y-gap.x*gap.y;
    vec2 ridge=(1.-smoothstep(-aa,aa,abs(edge-bed-.0028)-.0024))
               *min(vec2(1.),.0024/aa)*resolved;
    vec2 bevel=transpose(axes)*(sign(local)*ridge)*vec2(1.,-1.);
    float d=min(edge.x,edge.y);
    float worn=(1.-smoothstep(.002,.016+.008*cut31,d))*resolved.x;
    float dust=1.-smoothstep(.004,.21+.085*cut31,border+.021*chip31);
    float joint=(motto?.26:brick?.46:.33)*split+.108*worn;

    // Layers 1, 2 and 3 contain square tile or sett seams unrelated to
    // these courses. Keep their mean colour, the map's stains and edge
    // blends, but replace the scanned grid and normals with mineral grain.
    vec3 scan=brick?mix(vec3(1.),tone,.81):tone;
    vec3 mean=brick?vec3(1.018,.969,.919):id==1.?vec3(.902,.812,.739):vec3(1.05);
    float interior=motto?0.:smoothstep(.05,.53,border);
    vec3 body=diffuseColor.rgb*mix(vec3(1.),clamp(mean/scan,.56,1.85),interior);
    // Reuse the stone seed. The underlying tile material already varies
    // twice by this seed, while generic brick still needs its own colour.
    float seed=brick?hashRoom(floor(grid)+vec2(41.61,72.83))-.5:seed30;
    vec2 inside=smoothstep(vec2(0.),aa,edge);
    float solid=inside.x*inside.y*resolved.x;
    // Remove the existing variation with exactly the fade used by joint30.
    // Otherwise a second, inverted brick pattern emerges at a distance.
    if(motto)seed*=1.-smoothstep(.085*unit.y,.84*unit.y,px30);
    vec3 inherited=motto?vec3(.43,.50,.42):brick?vec3(0.):vec3(.30)*interior;
    vec3 tint=brick?vec3(.259,.204,.158):vec3(.188,.161,.126);
    vec3 stone=body*(1.+(tint*solid-inherited)*seed);
    stone*=1.+.39*chip31+.136*cut31-vec3(.092,.114,.142)*dust;
    diffuseColor.rgb=mix(diffuseColor.rgb,stone*(1.-joint),close31);
    microAO=mix(microAO,(id==3.?.97:.915)+.037*(relief31.a-.965),close31);
    bump=bump*(1.-.96*close31)+(bevel*.346+1.31*incline31)*fine31;
    roughnessFactor=clamp(roughnessFactor+(.096*seed*solid+.109*joint+.091*chip31+.043*dust)*close31,.49,.947);
   }
  }
 `
}
