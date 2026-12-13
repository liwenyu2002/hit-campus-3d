// Metric surface shaders. Each district compiles only the local streets it uses.
export const surfaceFunctions30 = `
// Material distances are in campus metres. Negative is outside.
float band30(float d, float halfwidth, float aa){
 return 1.-smoothstep(halfwidth-aa,halfwidth+aa,abs(d));
}
float joint30(vec2 p, vec2 unit, float stagger, float edge, float width, out float seed){
 vec2 f=p/unit;
 f.x+=stagger*mod(floor(f.y),2.);
 vec2 d=(.5-abs(fract(f)-.5))*unit;
 float fade=1.-smoothstep(.085*unit.y,.84*unit.y,width);
 seed=(hashRoom(floor(f)+vec2(41.61,72.83))-.5)*fade;
 float aa=clamp(width*.46,.00057,edge*4.);
 return band30(min(d.x,d.y),edge,aa)*min(1.,edge/aa)*fade;
}
float rect30(vec2 p, vec2 extent, float aa){
 vec2 d=abs(p)-extent;
 return 1.-smoothstep(-aa,aa,max(d.x,d.y));
}
vec3 finished30(vec3 col, float high, float broad, float noise, float gutter, float wheel) {
 float chips=clamp(1.+.17*broad+.276*high*noise-.126*wheel-.283*gutter,.53,1.44);
 return col*chips;
}
`

export const pavement30 = `
  // Darken the contact seam under curb stones and keep the traffic wear on the pavement.
  if(!water&&site30<.999){
   float near30=1.-smoothstep(33.,132.,rangeM);
   float gutter30=1.-smoothstep(.04,.67,abs(signed30.x));
   float shoulder30=band30(signed30.x-.054,.034,aa30);
   float roll30=band30(signed30.x-1.202,.309+.028*dust27,.202);
   vec3 clean30=diffuseColor.rgb;
   if(road){
    float stones30=clamp(1.+(anti.r-.47)*.77+.224*dust27*sharp27+.122*broad27,.51,1.46);
    float contact30=clamp(.47+4.95*lum(base),.53,1.);
    float stripe30=smoothstep(.313,.613,lum(base))*smoothstep(.32,.82,signed30.x);
    vec3 basalt30=vec3(.106,.111,.118)*stones30*contact30;
    basalt30=finished30(basalt30,sharp27,broad27,dust27,gutter30,roll30);
    vec3 line30=mix(vec3(.659,.673,.652),vec3(.652,.507,.213),smoothstep(.068,.285,base.r-base.b));
    float worn30=clamp(.821+(anti.g-.5)*1.44+.23*sharp27*dust27,.08,.99);
    clean30=mix(mix(clean30,basalt30,.73),line30,stripe30*worn30);
    clean30*=1.-.27*shoulder30*near30;
    bump*=.71+.18*sharp27-.28*roll30;
    roughnessFactor=clamp(.795+.122*broad27+.12*dust27-.137*roll30,.51,.93);
    reflectAmt*=.66;
   }else if(tile||brick){
    float seam30=brick?0.:bond30;
    float tint=brick?0.:seed30;
    clean30*=(1.+.16*tint+.16*broad27+.173*dust27*sharp27)*(1.-.269*seam30);
    roughnessFactor=clamp(.715+.089*broad27+.094*tint+.064*seam30,.46,.931);
    float scuff=1.-smoothstep(.025,.234,abs(signed30.x));
    clean30*=1.-.226*scuff*near30;
    bump*=.73;
   }
   // Hide the half-texel colour fringe from the old overhead map.
   if(abs(signed30.x)<.64&&sod30<.001){
    float stone=1.-smoothstep(.014,.548,-signed30.x);
    vec3 dark=vec3(.08,.083,.085)*(1.+.36*sharp27*dust27+.18*broad27);
    vec3 edge=mix(clean30,vec3(.309,.301,.279)*(1.+.12*dust27-.21*bond30),stone);
    vec3 strip=mix(edge,mix(clean30,dark,1.-smoothstep(.075,.58,signed30.x)),rd30);
    clean30=mix(clean30,strip,near30);
   }
   if(abs(signed30.y)<.518&&rd30<.001){
    float dark=1.-smoothstep(.033,.424,abs(signed30.y));
    vec3 turf=mix(vec3(.104,.134,.041)*(1.+.328*dust27+.24*broad27),clean30,smoothstep(.034,.476,signed30.y));
    vec3 path=mix(vec3(.296,.277,.238)*(1.+.17*dust27-.22*bond30),clean30,smoothstep(.04,.47,-signed30.y));
    clean30=mix(clean30,mix(path,turf,sod30)*(1.-.26*dark),near30);
   }
   diffuseColor.rgb=mix(diffuseColor.rgb,clean30,1.-site30);
  }
`

export const localStreet30 = [
`
  // Xidazhi Street: resolve both carriageways and the junction from the
  // same distance function. The zebra stripes no longer cut across islands.
  {
   float x30=place.x-151.,z30=place.z;
   if(abs(x30)<418.&&z30>85.6&&z30<124.4){
    float north30=place.x< -139.3?98.3+.006*(place.x+139.3):place.x< -78.1?98.3+.02451*(place.x+139.3):place.x<59.5?96.7+.02253*(59.5-place.x):96.7+.01184*max(.0,place.x-131.6);
    float south30=place.x< -154.5?111.9+.00214*(place.x+154.5):place.x<131.2?111.9+.01505*(place.x+154.5):place.x<202.9?116.2-.00976*(place.x-131.2):115.5+.01759*(place.x-202.9);
    float across30=abs(z30-north30)<abs(z30-south30)?z30-north30:z30-south30;
    float branch30=abs(x30);
    float half30=4.61;
    float lane30=band30(across30,half30,aa30);
    float junction30=rect30(vec2(x30,z30-103.),vec2(26.11,15.53),aa30);
    float width30=max(junction30,lane30);
    float mix30=max(1.-smoothstep(26.2,29.9,branch30),lane30);
    mix30*=1.-smoothstep(380.,418.,branch30);
    float outside30=abs(across30);
    float worn30=clamp(.871+.53*dust27*sharp27+.13*broad27,.16,1.);
    float flank30=smoothstep(25.9,27.2,branch30);
    float dash30=band30(mod(x30+4.,8.)-4.,1.887,aa30)*band30(across30,.074,aa30);
    float rims30=band30(outside30-4.36,.072,aa30)*lane30;
    float stop30=band30(branch30-27.32,.127,aa30)*lane30;
    float crossing30=rect30(vec2(x30,z30-98.66),vec2(22.3,10.73),aa30);
    float zebra30=band30(mod(x30+.983,1.966)-.983,.449,aa30)*crossing30;
    float track30=band30(abs(outside30-2.14)-.814,.223+.041*dust27,.245);
    float edge30=smoothstep(3.85,4.59,outside30)*flank30;
    float coarse30=textureGrad(clay,vec3(place.xz*.248,0.),gx27*.248,gz27*.248).r;
    vec3 stone30=finished30(vec3(.107,.111,.119)*(.63+.76*coarse30),sharp27,broad27,dust27,edge30,track30);
    float line30=max(stop30,max(rims30,dash30)*flank30);
    line30=max(zebra30,line30)*(1.-smoothstep(.328,.92,px30));
    stone30=mix(stone30,vec3(.671,.674,.632),line30*worn30*(1.-.093*track30));
    vec3 brim30=vec3(.323,.314,.286)*(.985+.25*dust27-.148*bond30);
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(brim30,stone30,width30),mix30);
    rd30=mix(rd30,width30,mix30);sod30*=1.-mix30;
    roughnessFactor=mix(roughnessFactor,.772-.097*track30+.049*broad27,mix30);
    bump*=1.-.31*mix30;
   }
   if(z30>118.1&&abs(x30)<78.){
    avenue30(place.xz,aa30,diffuseColor.rgb);
    float repaired=smoothstep(118.1,121.,z30)*(1.-smoothstep(65.,78.,abs(x30)));
    float blend=smoothstep(121.,135.82,z30)*repaired;
    microAO=mix(microAO,.962,repaired);
    bump*=1.-.74*repaired;
    diffuseColor.rgb*=1.-.112*blend;
    roughnessFactor=mix(roughnessFactor,.797,repaired);
    reflectAmt*=1.-repaired;
   }
   // Granite apron and tactile bands. Repeat the stone pattern in the direction of the gate.
   if(abs(x30)<26.6&&z30>=73.928&&z30<87.53){
    float border=rect30(vec2(x30,z30-80.717),vec2(26.25,6.805),aa30);
    float variation;
    float gap=joint30(vec2(x30,z30-75.1),vec2(.791,.55),.5,.0044,px30,variation);
    float stripe=band30(mod(z30-75.1+.55,1.1)-.55,.049,aa30)*band30(x30,23.45,aa30);
    vec3 stone=mix(vec3(.415,.352,.289),vec3(.272,.242,.216),stripe);
    stone*=1.+.14*variation-.251*gap+.183*dust27*sharp27+.153*broad27;
    diffuseColor.rgb=mix(diffuseColor.rgb,stone,border);
    rd30*=1.-border;sod30*=1.-border;
   }
   // Running bond in the red brick walks next to the motto stone.
   if(brick&&place.x>182.9&&place.x<265.1&&z30> -156.&&z30< -39.){
    vec2 axis=place.z< -73.?place.zx:place.xz;
    float fromEdge=abs(signed30.y);
    if(fromEdge<.226)axis=axis.yx;
    float seed;
    float joint=joint30(axis,vec2(.225,.11),.5,.0039,px30,seed);
    vec3 clay30=mix(vec3(.251,.111,.074),vec3(.389,.186,.113),seed+.5);
    float shade=clamp(lum(base)*3.56,.526,1.11);
    diffuseColor.rgb=clay30*(1.+.264*dust27+.19*broad27-.35*joint)*shade;
    roughnessFactor=.824-.09*seed;
   }
  }
`,
`
  // The walk around the geodesic dome has a continuous buff mineral top coat.
  {
   vec2 xy=place.xz-vec2(-4.,-116.);
   if(brick&&dot(xy/vec2(23.24,33.57),xy/vec2(23.24,33.57))<1.){
    float grain=clamp(.978+.28*dust27+.212*broad27,.612,1.284);
    diffuseColor.rgb=vec3(.443,.36,.241)*grain*clamp(.51+lum(base)*1.51,.5,1.);
    roughnessFactor=.809;
    bump*=.61;
   }
  }
`,
`
  // Keep the 2A stop pavement consistent through the shadow from the shelter.
  if(place.x> -137.&&place.x<60.&&place.z>80.&&place.z<178.&&!water&&!road&&!grass){
    float verge=1.-smoothstep(1.85,2.14,-signed30.x);
    float exposure=clamp(.657+.915*lum(base),.62,1.);
    float rim=1.-smoothstep(.021,.176,-signed30.x);
    vec3 path=vec3(.321,.312,.29)*exposure*(1.+.23*dust27*sharp27+.164*broad27-.242*bond30+.147*seed30-.285*rim);
    float reach=clamp(.16*min(min(place.x+137.,60.-place.x),min(place.z-80.,178.-place.z)),0.,1.);
    diffuseColor.rgb=mix(diffuseColor.rgb,path,verge*reach);
  }
  // Hexing Road's stone portals already have geometric slab joints.
  // Give the two drives a single asphalt surface over the old map seams.
  if(U27> -32.51&&U27<30.25&&V27> -10.85&&V27< -5.64){
   float d=abs(U27+10.655)-4.445;
   float entry=(1.-smoothstep(-aa30,aa30,d));
   float rim=band30(d,.105,aa30);
   float footing=1.-smoothstep(.0,.687,abs(V27+5.91));
   vec3 granite=vec3(.335,.322,.299)*(1.+.15*broad27+.197*sharp27*dust27-.29*footing);
   vec3 paving=finished30(vec3(.109,.112,.123),sharp27,broad27,dust27,rim,.0);
   float visible=rect30(area27-vec2(-1.21,-8.177),vec2(30.52,2.539),aa30);
   diffuseColor.rgb=mix(diffuseColor.rgb,mix(granite,paving,entry),visible);
   rd30=mix(rd30,entry,visible);sod30*=1.-visible;
   bump*=.61;
  }
  {
   vec2 nt=mat2(.7960838,-.6051864,.6051864,.7960838)*(place.xz-vec2(254.,-157.));
   vec2 stg=mat2(.589788,.807558,-.807558,.589788)*(place.xz-vec2(328.,-221.));
   vec2 stale=mat2(.847255,-.531186,.531186,.847255)*(place.xz-vec2(255.947,-158.56));
   float clearSite=rect30(stale-vec2(0.,4.59),vec2(22.88,9.33),.284);
   float grassEdge=1.-rect30(nt,vec2(12.43,4.71),aa30);
   float entry=rect30(nt-vec2(0.,9.),vec2(1.68,7.7),aa30);
   float apron=rect30(stg-vec2(0.,5.74),vec2(20.938,10.757),aa30);
   float front=rect30(stg-vec2(0.,18.04),vec2(11.96,3.839),aa30);
   float pave=max(1.-grassEdge,entry);
   if(clearSite>0.&&rd30<.01&&!water){
    vec3 turf=vec3(.109,.152,.044)*clamp(.52+.912*textureGrad(clay,vec3(place.xz*.478,4.),gx27*.478,gz27*.478).g+.26*dust27+.37*broad27,.38,1.35);
    diffuseColor.rgb=mix(diffuseColor.rgb,turf,clearSite);sod30=mix(sod30,1.,clearSite);
   }
   float festival=max(max(apron,front),pave);
   if(festival>0.){
    vec2 matUV=pave>.001?nt:stg;
    float tint;
    float line=joint30(matUV,pave>.001?vec2(.358):vec2(.651,.451),.0,.0044,px30,tint);
    vec3 stone=mix(vec3(.363,.354,.326),vec3(.419,.397,.371),pave);
    float stones=band30(stg.x,15.58,aa30)*apron;
    stone=mix(stone,vec3(.193,.206,.215),stones*band30(stg.y,10.34,aa30));
    float frame=band30(abs(stg.x)-15.571,.237,aa30)*apron;
    float group=1.-smoothstep(.02,.4,abs(abs(nt.y)-1.31));
    float support=1.-smoothstep(.55,1.18,abs(mod(nt.x+2.369,4.766)-2.383));
    float shadow=.237*group*support*band30(nt.x,9.6,aa30)*pave;
    shadow+=.308*rect30(stg-vec2(5.,7.56),vec2(4.01,1.024),.392)*apron;
    stone*=clamp(1.+.136*tint-.285*line+.187*dust27*sharp27+.154*broad27-.161*frame-shadow,.39,1.26);
    diffuseColor.rgb=mix(diffuseColor.rgb,stone,festival);
    roughnessFactor=.728+.123*tint+.061*line;reflectAmt*=.31;
    microAO=mix(microAO,clamp(.953+.105*sharp27*dust27,.89,1.),festival);
    bump=mix(bump,(grit27.rg-.5)*.385,festival);rd30*=1.-festival;sod30*=1.-festival;
   }
  }
  if(place.x>298.&&place.x<389.&&place.z> -283.&&place.z< -143.){
    // Curvilinear coordinates of the drive from the gate to bridge four.
    // Use arc length along the shared polyline for paint, wheel paths and kerb alignment.
    const vec2 points[10]=vec2[10](
      vec2(370.2,-280.),vec2(369.22,-256.),vec2(369.09,-246.2),vec2(369.09,-242.25),
      vec2(369.38,-238.35),vec2(368.75,-234.25),vec2(352.49,-208.36),vec2(332.16,-178.3),
      vec2(316.42,-157.8),vec2(309.,-153.4));
    float length30=.0, along30=.0, nearest30=9999.,side30=.0;
    for(int k=0;k<9;k++){
     vec2 d=points[k+1]-points[k],p=place.xz-points[k];
     float l=length(d);d/=l;
     float u=clamp(dot(p,d),0.,l);
     vec2 off=p-d*u;
     float d2=dot(off,off);
     if(d2<nearest30){
      nearest30=d2;along30=length30+u;side30=dot(off,vec2(d.y,-d.x));
     }
     length30+=l;
    }
    float lateral=sqrt(nearest30);
    float limit=(side30>0.&&along30>39.4&&along30<134.)?12.71:6.24;
    float bend=(1.-smoothstep(limit-.98,limit,lateral))*smoothstep(0.,3.53,along30)*(1.-smoothstep(length30-4.34,length30,along30));
    if(bend>.0){
     vec2 q=vec2(along30,side30);
     float shoulder=band30(lateral-3.637,.078,aa30);
     float ash=1.-smoothstep(3.8-aa30,3.8+aa30,lateral);
     float filter30=1.-smoothstep(.144,.514,px30);
     float tarmac=textureGrad(clay,vec3(place.xz*.258,0.),gx27*.258,gz27*.258).r;
     float tyre=band30(abs(lateral-1.896)-.811,.247+.027*dust27,.19);
     float curb=1.-smoothstep(.0,.632,abs(lateral-3.803));
     float paint=clamp(.86+(tarmac-.5)*1.36+.151*dust27,.172,.969);
     float centre=band30(lateral,.071,aa30)*(1.-smoothstep(29.5,29.6,along30));
     float dash=band30(mod(along30+.42,8.)-4.,1.74,aa30)*band30(lateral,.075,aa30)*smoothstep(51.,52.,along30);
     vec3 street=finished30(vec3(.11,.114,.119)*(.63+.732*tarmac),sharp27,broad27,dust27,curb,tyre);
     street=mix(street,vec3(.694,.664,.583),max(shoulder,dash)*paint*filter30);
     street=mix(street,vec3(.655,.411,.076),centre*paint*filter30);
     float drain=band30(along30-30.60,.238,aa30);
     if(drain>.0){
      float slot=band30(mod(side30+.043,.086)-.043,.014,.003+min(.04,aa30));
      float cross=band30(mod(along30+.056,.112)-.056,.014,aa30);
      float end=band30(mod(side30+.215,.43)-.215,.019,aa30);
      vec3 grate=mix(vec3(.084,.08,.074),vec3(.014,.017,.018),slot*(1.-cross));
      street=mix(street,mix(grate,vec3(.142,.14,.134),end),drain);
     }
     float variation;
     float gap=joint30(q,vec2(.601,.323),.5,.004,px30,variation);
     vec3 footway=vec3(.326,.315,.291)*(.998+.16*variation-.34*gap+.16*broad27+.201*sharp27*dust27-.23*curb);
     float edge=band30(lateral-3.924,.119,aa30);
     footway=mix(footway,vec3(.472,.456,.423)*(.961+.16*dust27-.243*band30(mod(along30+.611,1.222)-.611,.009,aa30)*filter30),edge);
     diffuseColor.rgb=mix(diffuseColor.rgb,mix(footway,street,ash),bend);
     rd30=mix(rd30,ash,bend);sod30*=1.-bend;
     microAO=mix(microAO,.97+.065*dust27,bend);
     bump=mix(bump,(grit27.rg-.5)*.57,bend);roughnessFactor=mix(roughnessFactor,.786+.082*dust27-.069*tyre,bend);
    }
  }
`
]

export const streetJunction30 = `
// Continue the north-south carriageways across the two meshes at the front gate.
// Use the same world-space coordinates for the centre line and for lane changes.
void avenue30(vec2 w,float aa,inout vec3 color){
 if(w.y<118.1||w.y>311.||abs(w.x-151.)>78.)return;
 float z=w.y-118.1;
 float cx=151.+.053*min(19.,z)-.038*max(0.,z-19.);
 float x=abs(w.x-cx),halfway=26.08+1.31*smoothstep(.0,33.,z);
 // Shallow flares and a rounded median nose.
 float edge=halfway-x+4.29*pow(1.-smoothstep(2.,14.,z),2.);
 float nose=length(vec2(x,min(z-12.,0.)))-.64;
 float distance30=min(edge,nose);
 float surface=smoothstep(-aa,aa,distance30);
 float shade=1.-smoothstep(.04,.47+aa,abs(distance30));
 float lane=(halfway-.64)/6.;
 float shift=x-.64;
 float ax=mod(shift,lane);
 float tyre=1.-smoothstep(.148,.464+aa,abs(abs(ax-.5*lane)-.798));
 float paint=(1.-smoothstep(.073-aa,.073+aa,min(ax,lane-ax)))*step(1.4,shift)*step(1.,halfway-x);
 paint*=1.-smoothstep(1.935-aa,1.935+aa,abs(mod(z-7.,8.)-4.));
 float rims=1.-smoothstep(.065-aa,.065+aa,abs(distance30-.321));
 float stop=(1.-smoothstep(.141-aa,.141+aa,abs(z-6.15)))*step(.22,w.x-cx);
 float detail=1.-smoothstep(.174,.572,aa);
 paint=max(stop,max(paint,rims)*smoothstep(6.,8.,z))*detail;
 vec2 tile=abs(fract(w/vec2(.754,.43))-.5);
 float seam=detail*smoothstep(.48-aa,.498+aa,max(tile.y,tile.x))*.164;
 vec3 asphalt=vec3(.101,.105,.113)*(1.-.081*tyre-.259*shade);
 vec3 kerb=vec3(.286,.281,.258)*(1.-seam-.226*shade);
 vec3 median=mix(kerb,vec3(.092,.119,.049),1.-smoothstep(-.19-aa,-.19+aa,nose));
 vec3 coat=mix(median,mix(asphalt,vec3(.582,.579,.557),paint),surface);
 float mask=(1.-smoothstep(halfway+3.2,halfway+5.14,x))*(1.-smoothstep(149.,192.,z));
 // The slip roads cross the edge of the campus tiling at z = 135.82.
 if(z<42.&&x>23.){
  float local=w.x-151.;
  float c1=-66.+.93*z-.0237*z*z;
  float c2=-29.5-1.292*z;
  float c3=42.1-.54*z+.0129*z*z;
  float spur=min(abs(local-c1)-2.61,abs(local-c3)-2.91);
  float ramp=max(.62*abs(local-c2)-3.66,z-23.1);
  float side=min(spur,ramp);
  float mark=1.-smoothstep(.064-aa,.064+aa,abs(side+.242));
  vec3 slip=mix(asphalt,vec3(.478,.463,.403),.69*mark*detail);
  float handle=(1.-smoothstep(18.,35.,z))*(1.-smoothstep(65.,74.,x));
  float join30=1.-smoothstep(1.6,4.25,side);
  vec3 walk=mix(kerb,slip,1.-smoothstep(-aa,aa,side));
  float reach=smoothstep(1.8,6.3,z)*(1.-smoothstep(57.,65.,x));
  color=mix(color,walk,max(reach,join30)*handle);
  if(side<1.32)coat=mix(coat,slip,(1.-smoothstep(-aa,aa,side))*(1.-smoothstep(.0,1.35,edge)));
 }
 color=mix(color,coat,mask*smoothstep(0.,.38,z));
}
`
