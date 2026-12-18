// Metric surface shaders. Each district compiles only the local streets it uses.
export const metricLines30 = `
// Local road paint is evaluated in world metres, independent of the atlas.
// path31.x is squared distance to the nearest segment, .y is arc length.
void segment31(vec2 p, vec2 a, vec2 b, float offset31, inout vec2 path31){
 vec2 v=b-a;
 float t=clamp(dot(p-a,v)/dot(v,v),0.,1.);
 vec2 d=p-(a+t*v);
 float d2=dot(d,d);
 if(d2<path31.x)path31=vec2(d2,offset31+t*length(v));
}

// Material distances are in campus metres. Negative is outside.
float band30(float d, float halfwidth, float aa){
 return 1.-smoothstep(halfwidth-aa,halfwidth+aa,abs(d));
}
`
export const surfaceFunctions30 = metricLines30+`
float joint30(vec2 p, vec2 unit, float stagger, float edge, float width, out float seed){
 vec2 f=p/unit;
 f.x+=stagger*mod(floor(f.y),2.);
 vec2 d=(.5-abs(fract(f)-.5))*unit;
 float fade=1.-smoothstep(.085*unit.y,.84*unit.y,width);
 seed=(hashRoom(floor(f)+vec2(41.61,72.83))-.5)*fade;
 float aa=max(width*.5,.00057);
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

  if(!water){
   vec4 pick31=vec4(0.);
   float rim31=0.;

  // Mechanical Engineering / Fuhua Street
  if(place.x>-144.28&&place.x<-122.37&&place.z>-141.33&&place.z<91.33){
   vec2 wp31=vec2(1e8,0.);
   segment31(place.xz,vec2(-132.7,-131.),vec2(-133.16,-42.),0.,wp31);
   segment31(place.xz,vec2(-133.16,-42.),vec2(-133.78,51.),89.0012,wp31);
   segment31(place.xz,vec2(-133.78,51.),vec2(-133.95,81.),182.0033,wp31);
   float side31=sqrt(wp31.x),along31=wp31.y,ends31=min(along31,212.0037-along31);
   if(side31<9.59){
   float ink31=band30(mod(along31+1.41,6.8)-3.4,1.42,aa30);
   ink31*=band30(side31,.064,aa30)*min(1.,.066/aa30)*smoothstep(2.2,5.6,ends31);
   float outer31=band30(side31-7.73,.052,aa30)*min(1.,.052/aa30);
   outer31*=smoothstep(4.2,8.8,ends31)*(1.-smoothstep(.18,1.21,abs(signed30.x-.57)));
   float desired31=rd30;
   float patch31=desired31*smoothstep(.0,6.,along31)*smoothstep(.0,6.,212.0037-along31);
   patch31*=1.-smoothstep(9.13,9.59,side31);
   float keep31=smoothstep(4.7,10.1,abs(place.z+109.7))*smoothstep(4.6,9.3,abs(place.z-52.6));
   ink31*=keep31;outer31*=keep31*smoothstep(10.,16.,abs(place.z+34.1));
   if(patch31>pick31.w)pick31=vec4(side31,8.31,ink31*0.86,patch31);
   rim31=max(rim31,outer31*patch31);
   }
  }

  // East residences, A08 and A01
  if(place.x>566.26&&place.x<585.91&&place.z>-579.71&&place.z<-6.09){
   vec2 wp31=vec2(1e8,0.);
   segment31(place.xz,vec2(574.17,-14.),vec2(574.17,-156.),0.,wp31);
   segment31(place.xz,vec2(574.17,-156.),vec2(575.34,-207.),142.,wp31);
   segment31(place.xz,vec2(575.34,-207.),vec2(576.04,-260.),193.0134,wp31);
   segment31(place.xz,vec2(576.04,-260.),vec2(576.04,-331.),246.018,wp31);
   segment31(place.xz,vec2(576.04,-331.),vec2(578.,-354.),317.018,wp31);
   segment31(place.xz,vec2(578.,-354.),vec2(578.,-571.8),340.1014,wp31);
   float side31=sqrt(wp31.x),along31=wp31.y,ends31=min(along31,557.9014-along31);
   if(side31<7.17){
   float ink31=band30(mod(along31+1.41,6.8)-3.4,1.42,aa30);
   ink31*=band30(side31,.064,aa30)*min(1.,.066/aa30)*smoothstep(2.2,5.6,ends31);
   float outer31=0.;
   float desired31=max(rd30,band30(side31,4.21,aa30));
   float patch31=desired31*smoothstep(.0,6.,along31)*smoothstep(.0,6.,557.9014-along31);
   patch31*=1.-smoothstep(6.71,7.17,side31);
   patch31=max(patch31,band30(place.z+270.,2.36,aa30)*band30(side31,6.42,aa30));
   ink31*=smoothstep(4.9,9.1,min(abs(place.z+34.3),min(abs(place.z+223.),abs(place.z+353.))));
   if(patch31>pick31.w)pick31=vec4(side31,4.21,ink31*0.86,patch31);
   rim31=max(rim31,outer31*patch31);
   }
  }

  // Campus track south lane
  if(place.x>561.48&&place.x<788.58&&place.z>-583.63&&place.z<-565.53){
   vec2 wp31=vec2(1e8,0.);
   segment31(place.xz,vec2(570.,-574.05),vec2(612.,-574.44),0.,wp31);
   segment31(place.xz,vec2(612.,-574.44),vec2(700.,-575.11),42.0018,wp31);
   segment31(place.xz,vec2(700.,-575.11),vec2(780.06,-574.87),130.0044,wp31);
   float side31=sqrt(wp31.x),along31=wp31.y,ends31=min(along31,210.0647-along31);
   if(side31<7.78){
   float ink31=band30(mod(along31+1.41,6.8)-3.4,1.42,aa30);
   ink31*=band30(side31,.064,aa30)*min(1.,.066/aa30)*smoothstep(2.2,5.6,ends31);
   float outer31=0.;
   float desired31=rd30;
   float patch31=desired31*smoothstep(.0,6.,along31)*smoothstep(.0,6.,210.0647-along31);
   patch31*=1.-smoothstep(7.32,7.78,side31);
   ink31*=smoothstep(5.,10.,abs(place.x-578.));
   if(patch31>pick31.w)pick31=vec4(side31,5.6,ink31*0.86,patch31);
   rim31=max(rim31,outer31*patch31);
   }
  }

  // Aquatics centre, stadium and south approach to Jiayuan
  if(place.x>752.27&&place.x<804.61&&place.z>-820.42&&place.z<-563.08){
   vec2 wp31=vec2(1e8,0.);
   segment31(place.xz,vec2(779.62,-569.1),vec2(779.91,-621.5),0.,wp31);
   segment31(place.xz,vec2(779.91,-621.5),vec2(782.96,-651.32),52.4008,wp31);
   segment31(place.xz,vec2(782.96,-651.32),vec2(787.82,-674.55),82.3764,wp31);
   segment31(place.xz,vec2(787.82,-674.55),vec2(798.52,-704.73),106.1093,wp31);
   segment31(place.xz,vec2(798.52,-704.73),vec2(798.59,-712.1),138.13,wp31);
   segment31(place.xz,vec2(798.59,-712.1),vec2(794.38,-729.27),145.5003,wp31);
   segment31(place.xz,vec2(794.38,-729.27),vec2(788.34,-741.99),163.1789,wp31);
   segment31(place.xz,vec2(788.34,-741.99),vec2(781.59,-751.52),177.2601,wp31);
   segment31(place.xz,vec2(781.59,-751.52),vec2(763.48,-772.55),188.9384,wp31);
   segment31(place.xz,vec2(763.48,-772.55),vec2(758.29,-791.4),216.6915,wp31);
   segment31(place.xz,vec2(758.29,-791.4),vec2(758.71,-802.51),236.2429,wp31);
   segment31(place.xz,vec2(758.71,-802.51),vec2(765.5,-814.4),247.3609,wp31);
   float side31=sqrt(wp31.x),along31=wp31.y,ends31=min(along31,261.0531-along31);
   if(side31<5.28){
   float ink31=band30(mod(along31+1.41,6.8)-3.4,1.42,aa30);
   ink31*=band30(side31,.064,aa30)*min(1.,.066/aa30)*smoothstep(2.2,5.6,ends31);
   float outer31=0.;
   float desired31=rd30;
   float patch31=desired31*smoothstep(.0,6.,along31)*smoothstep(.0,6.,261.0531-along31);
   patch31*=1.-smoothstep(4.82,5.28,side31);
   ink31*=smoothstep(3.,6.3,abs(place.z+771.8));
   if(patch31>pick31.w)pick31=vec4(side31,3.91,ink31*0.86,patch31);
   rim31=max(rim31,outer31*patch31);
   }
  }

  // Continuous paint on the riverside approaches, in metres.
  if(road&&place.x>454.0&&place.x<624.3&&place.z>-716.1&&place.z<-652.0){
   vec2 wp49=vec2(1.e8,0.);
   segment31(place.xz,vec2(459.00,-657.00),vec2(465.00,-664.20),0.000,wp49);
   segment31(place.xz,vec2(465.00,-664.20),vec2(471.00,-668.20),9.372,wp49);
   segment31(place.xz,vec2(471.00,-668.20),vec2(533.00,-693.50),16.583,wp49);
   segment31(place.xz,vec2(533.00,-693.50),vec2(574.00,-701.50),83.547,wp49);
   segment31(place.xz,vec2(574.00,-701.50),vec2(609.00,-708.70),125.320,wp49);
   segment31(place.xz,vec2(609.00,-708.70),vec2(619.28,-711.10),161.053,wp49);
   float side49=sqrt(wp49.x),s49=wp49.y;
   float fade49=smoothstep(0.,6.,min(s49,171.609-s49));
   float patch49=rd30*fade49*(1.-smoothstep(3.6,4.55,side49));
   float line49=band30(mod(s49+1.41,6.8)-3.4,1.42,aa30)*band30(side49,.064,aa30)*min(1.,.064/aa30);
   if(patch49>pick31.w)pick31=vec4(side49,3.15,line49*.86,patch49);
  }

  // Jiayuan crossing and the railway viaduct
  if(place.x>594.43&&place.x<846.57&&place.z>-848.57&&place.z<-702.43){
   vec2 wp31=vec2(1e8,0.);
   segment31(place.xz,vec2(600.,-708.),vec2(619.28,-711.1),0.,wp31);
   segment31(place.xz,vec2(619.28,-711.1),vec2(715.2,-782.3),19.5276,wp31);
   segment31(place.xz,vec2(715.2,-782.3),vec2(720.9,-785.7),138.9851,wp31);
   segment31(place.xz,vec2(720.9,-785.7),vec2(753.5,-809.2),145.6221,wp31);
   segment31(place.xz,vec2(753.5,-809.2),vec2(765.5,-814.4),185.8093,wp31);
   segment31(place.xz,vec2(765.5,-814.4),vec2(807.8,-823.5),198.8875,wp31);
   segment31(place.xz,vec2(807.8,-823.5),vec2(831.1,-841.9),242.1553,wp31);
   segment31(place.xz,vec2(831.1,-841.9),vec2(841.,-843.),271.8445,wp31);
   float side31=sqrt(wp31.x),along31=wp31.y,ends31=min(along31,281.8054-along31);
   if(side31<4.83){
   float ink31=band30(mod(along31+1.41,6.8)-3.4,1.42,aa30);
   ink31*=band30(side31,.064,aa30)*min(1.,.066/aa30)*smoothstep(2.2,5.6,ends31);
   float outer31=0.;
   float desired31=rd30;
   float patch31=desired31*smoothstep(.0,6.,along31)*smoothstep(.0,6.,281.8054-along31);
   patch31*=1.-smoothstep(4.37,4.83,side31);
   ink31*=smoothstep(4.,7.,abs(place.x-765.5));
   if(patch31>pick31.w)pick31=vec4(side31,3.8,ink31*0.86,patch31);
   rim31=max(rim31,outer31*patch31);
   }
  }

   if(pick31.w>.0001){
   float side31=pick31.x,patch31=pick31.w;
   float wheel31=band30(abs(side31-pick31.y*.48)-.77,.204,.33);
   float drain31=1.-smoothstep(.04,.614,abs(pick31.y-side31));
   float asphalt31=clamp(1.+.74*(anti.r-.47),.432,1.456);
   vec3 tar31=finished30(vec3(.106,.111,.117)*asphalt31,sharp27,broad27,dust27,drain31*.72,wheel31*.68);
   float fleck31=clamp(.86+.364*dust27*sharp27+.138*broad27,.28,1.)*(1.-smoothstep(.183,.76,px30));
   tar31=mix(tar31,vec3(.663,.658,.593),rim31*fleck31*.749);
   tar31=mix(tar31,vec3(.755,.514,.151),pick31.z*fleck31);
   diffuseColor.rgb=mix(diffuseColor.rgb,tar31,patch31);
   roughnessFactor=mix(roughnessFactor,.778-.083*wheel31+.096*broad27,patch31);
   bump*=1.-.339*patch31;
   reflectAmt*=1.-.51*patch31;
   sod30*=1.-patch31;rd30=max(rd30,patch31);
   }
  }

  // Xidazhi Street: resolve both carriageways and the junction from the
  // same distance function. The zebra stripes no longer cut across islands.
  {
   float x30=place.x-151.,z30=place.z;
   if(abs(x30)<418.&&z30>85.6&&z30<124.4){
    float north30=place.x< -139.3?98.3+.006*(place.x+139.3):place.x< -78.1?98.3+.02451*(place.x+139.3):place.x<59.5?96.7+.02253*(59.5-place.x):96.7+.01184*max(.0,place.x-131.6);
    float south30=place.x< -154.5?111.9+.00214*(place.x+154.5):place.x<131.2?111.9+.01505*(place.x+154.5):place.x<202.9?116.2-.00976*(place.x-131.2):115.5+.01759*(place.x-202.9);
    float across30=abs(z30-north30)<abs(z30-south30)?z30-north30:z30-south30;
    float branch30=abs(x30);
    float outside30=abs(across30);
    float width30=band30(across30,4.61,aa30);
    float mix30=width30*(1.-smoothstep(380.,418.,branch30));
    float dash30=band30(mod(x30+4.,8.)-4.,1.887,aa30);
    float line30=max(band30(outside30-4.36,.072,aa30)*width30,dash30*band30(across30,.074,aa30));
    float amber30=0.;
    float track30=band30(abs(outside30-2.14)-.814,.223+.041*dust27,.245);
    float edge30=smoothstep(3.85,4.59,outside30);
    float worn30=clamp(.871+.53*dust27*sharp27+.13*broad27,.16,1.);
    // Five lanes in each direction by the gate. The university map places
    // pedestrian stripes around the four sides of the junction.
    // Retain the two moving vehicle paths at N/S +/- 2 m as the road widens.
    if(branch30<118.&&z30>87.35){
     float mid=.5*(north30+south30),offset=z30-mid;
     float span=.5*(south30-north30);
     float fan=1.-smoothstep(67.,113.,branch30);
     float outer=span+4.61+1.21*fan;
     float centre=(span-4.61)*(1.-fan);
     float gap=outer-abs(offset);
     float corner=length(max(vec2(34.-branch30,z30-mid+outer+8.),0.));
     if(branch30<34.&&z30<mid)
      gap=max(gap,min(z30-87.44,branch30<26.?8.:corner-8.));
     float dist=min(gap,abs(offset)-centre+.54*fan);
     width30=smoothstep(-aa30,aa30,dist);
     float apron=1.-smoothstep(26.2,29.95,branch30);
     mix30=max(apron,max(width30,(1.-smoothstep(109.,118.,branch30))*smoothstep(-aa30,aa30,gap)));
     // The yellow lines converge onto the narrow centre reserve.
     float approach=smoothstep(31.35-aa30,31.35+aa30,branch30);
     float rail=abs(offset)-centre;
     float yellow=band30(rail-.32,.079,aa30);
     float wedge=1.25*smoothstep(47.,68.,branch30)*(1.-smoothstep(78.,105.,branch30));
     float hatch=band30(mod(branch30-abs(offset)*1.14+.93,1.86)-.93,.114,aa30*1.4);
     float diagonal=max(band30(rail-.32-wedge,.068,aa30),hatch*step(.32,rail)*step(rail,.32+wedge));
     amber30=max(yellow,diagonal)*approach*(1.-smoothstep(99.,113.,branch30));
     float incoming=step(x30*offset,0.);
     float solid=incoming*(1.-smoothstep(55.,56.,branch30));
     float stop=band30(branch30-31.35,.178,aa30)*incoming*step(.38,rail)*step(.23,gap);
     float laneWidth=(span-.44)/3.;
     float u=span-abs(offset);
     float spacing=u<0.?3.13:laneWidth;
     float d=u/spacing;
     float divider=abs(fract(d+.5)-.5)*spacing;
     float split=band30(divider,.076,aa30)*smoothstep(.9,1.52,gap)*smoothstep(.7,1.35,rail-wedge);
     // Fade only the auxiliary lane lines as the median opens up.
     if(abs(d)>.5)split*=smoothstep(.18,.76,fan);
     float side=band30(gap-.25,.071,aa30);
     // Leave clear openings at the two curved slip lanes and Songhuajiang Street.
     if(offset>0.)side*=smoothstep(4.8,8.3,min(abs(x30+65.),min(abs(x30+31.),abs(x30-41.))));
     float white=max(stop,max(side,split*max(solid,dash30))*approach);
     if(branch30<55.){
      float zebra=band30(mod(z30-106.4+.506,1.012)-.506,.242,aa30);
      float crossBars=band30(branch30-27.58,2.02,aa30)*zebra*step(.21,gap);
      float front=band30(z30-89.53,1.79,aa30)*band30(mod(x30+.506,1.012)-.506,.242,aa30);
      white=max(white,max(crossBars,front*band30(x30,25.16,aa30)));
      // Straight-ahead arrows share the exact lane coordinates of the stop line.
      if(incoming>.5&&abs(branch30-39.8)<3.5&&d> -1.&&d<2.){
       float s=39.8-branch30;
       float a=(fract(d)-.5)*spacing;
       float stem=band30(a,.138,aa30)*band30(s+.80,1.91,aa30);
       float head=band30(a,max(0.,.35*(2.81-s)),aa30)*band30(s-1.76,1.05,aa30);
       white=max(white,max(stem,head));
      }
     }
     float wheel=band30(abs((fract(d)-.5)*spacing)-.798,.23+.028*dust27,.243);
     track30=mix(track30,wheel*(.39+.61*approach),fan);
     edge30=mix(edge30,1.-smoothstep(.03,.53,abs(gap)),fan);
     float fresh=1.-smoothstep(106.,116.,branch30);
     line30=mix(line30,white,fresh);
     worn30=mix(worn30,clamp(.79+.67*dust27*sharp27+.221*broad27-.116*wheel,.12,1.),fresh);
     // The old stone median is now tarmac. Reuse the asphalt relief in
     // those cells instead of leaving the paver normals in the traffic.
     if(!road&&width30>.001){
      vec4 grit=textureGrad(grain,vec3(place.xz*.248,0.),gx27*.248,gz27*.248);
      bump=mix(bump,(grit.xy-.5)*2.,width30);
      microAO=mix(microAO,mix(1.,grit.a,.68),width30);
     }
    }
    float coarse30=textureGrad(clay,vec3(place.xz*.248,0.),gx27*.248,gz27*.248).r;
    vec3 stone30=finished30(vec3(.107,.111,.119)*(.63+.76*coarse30),sharp27,broad27,dust27,edge30,track30);
    float coverage30=worn30*(1.-smoothstep(.328,.92,px30))*(1.-.093*track30);
    stone30=mix(stone30,vec3(.671,.674,.632),line30*coverage30);
    stone30=mix(stone30,vec3(.751,.481,.084),amber30*coverage30);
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
    float road51=1.-smoothstep(26.03,26.48,abs(x30-.053*(z30-118.1)));
    rd30=mix(rd30,1.,road51*repaired);
    sod30*=1.-road51*repaired;
    microAO=mix(microAO,.962,repaired);
    bump*=1.-.74*repaired;
    // Match the colour of the Lambert road on the far side of the joint.
    vec3 jointTint=mix(vec3(.955,.974,1.011),vec3(1.023,1.058,1.123),road51);
    diffuseColor.rgb*=mix(vec3(1.),jointTint,blend);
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

  if(!water){
   vec4 pick31=vec4(0.);
   float rim31=0.;

  // Science Park western entry, signed centreline to No. 1 bridge
  if(place.x>-428.55&&place.x<-229.55&&place.z>47.73&&place.z<133.95){
   vec2 wp31=vec2(1e8,0.);
   segment31(place.xz,vec2(-423.,128.4),vec2(-418.06,124.94),0.,wp31);
   segment31(place.xz,vec2(-418.06,124.94),vec2(-379.91,97.81),6.0312,wp31);
   segment31(place.xz,vec2(-379.91,97.81),vec2(-371.44,89.84),52.8442,wp31);
   segment31(place.xz,vec2(-371.44,89.84),vec2(-351.7,67.),64.4744,wp31);
   segment31(place.xz,vec2(-351.7,67.),vec2(-341.99,58.98),94.6627,wp31);
   segment31(place.xz,vec2(-341.99,58.98),vec2(-331.,54.14),107.2565,wp31);
   segment31(place.xz,vec2(-331.,54.14),vec2(-317.44,53.28),119.2651,wp31);
   segment31(place.xz,vec2(-317.44,53.28),vec2(-299.,53.44),132.8524,wp31);
   segment31(place.xz,vec2(-299.,53.44),vec2(-271.94,59.5),151.2931,wp31);
   segment31(place.xz,vec2(-271.94,59.5),vec2(-241.,71.4),179.0233,wp31);
   segment31(place.xz,vec2(-241.,71.4),vec2(-235.1,74.8),212.1729,wp31);
   float side31=sqrt(wp31.x),along31=wp31.y,ends31=min(along31,218.9824-along31);
   if(side31<4.81){
   float ink31=band30(mod(along31+1.41,6.8)-3.4,1.42,aa30);
   ink31*=band30(side31,.064,aa30)*min(1.,.066/aa30)*smoothstep(2.2,5.6,ends31);
   float outer31=0.;
   float desired31=max(rd30,band30(side31,3.75,aa30));
   float patch31=desired31*smoothstep(.0,6.,along31)*smoothstep(.0,6.,218.9824-along31);
   patch31*=1.-smoothstep(4.35,4.81,side31);
   ink31*=smoothstep(-402.,-399.,place.x)*smoothstep(3.5,7.9,abs(place.x+240.));
   if(patch31>pick31.w)pick31=vec4(side31,3.75,ink31*0.86,patch31);
   rim31=max(rim31,outer31*patch31);
   }
  }

  // First bridge turning apron
  if(place.x>-244.47&&place.x<-230.79&&place.z>65.5&&place.z<89.96){
   vec2 wp31=vec2(1e8,0.);
   segment31(place.xz,vec2(-239.7,70.27),vec2(-235.56,76.8),0.,wp31);
   segment31(place.xz,vec2(-235.56,76.8),vec2(-237.1,85.19),7.7318,wp31);
   float side31=sqrt(wp31.x),along31=wp31.y,ends31=min(along31,16.2619-along31);
   if(side31<4.03){
   float ink31=0.;
   float outer31=0.;
   float desired31=max(rd30,band30(side31,3.57,aa30));
   float patch31=desired31*smoothstep(.0,4.,along31)*smoothstep(.0,3.,16.2619-along31);
   patch31*=1.-smoothstep(3.57,4.03,side31);
   
   if(patch31>pick31.w)pick31=vec4(side31,3.57,ink31*0.86,patch31);
   rim31=max(rim31,outer31*patch31);
   }
  }

  // Southern streets to A17
  if(place.x>-247.65&&place.x<-181.61&&place.z>69.47&&place.z<198.25){
   vec2 wp31=vec2(1e8,0.);
   segment31(place.xz,vec2(-236.8,74.2),vec2(-242.92,115.9),0.,wp31);
   segment31(place.xz,vec2(-242.92,115.9),vec2(-209.19,193.52),42.1467,wp31);
   segment31(place.xz,vec2(-209.19,193.52),vec2(-186.34,185.46),126.7787,wp31);
   float side31=sqrt(wp31.x),along31=wp31.y,ends31=min(along31,151.0086-along31);
   if(side31<3.99){
   float ink31=0.;
   float outer31=0.;
   float desired31=max(rd30,band30(side31,3.22,aa30));
   float patch31=desired31*smoothstep(.0,6.,along31)*smoothstep(.0,6.,151.0086-along31);
   patch31*=1.-smoothstep(3.53,3.99,side31);
   
   if(patch31>pick31.w)pick31=vec4(side31,3.22,ink31*0.86,patch31);
   rim31=max(rim31,outer31*patch31);
   }
  }

  // Boulevard seam, 2A
  if(place.x>-103.47&&place.x<-50.53&&place.z>128.06&&place.z<157.47){
   vec2 wp31=vec2(1e8,0.);
   segment31(place.xz,vec2(-99.,153.),vec2(-84.67,144.01),0.,wp31);
   segment31(place.xz,vec2(-84.67,144.01),vec2(-75.8,138.),16.9165,wp31);
   segment31(place.xz,vec2(-75.8,138.),vec2(-55.,132.53),27.6309,wp31);
   float side31=sqrt(wp31.x),along31=wp31.y,ends31=min(along31,49.1381-along31);
   if(side31<3.73){
   float ink31=0.;
   float outer31=0.;
   float desired31=max(rd30,band30(side31,3.27,aa30));
   float patch31=desired31*smoothstep(.0,6.,along31)*smoothstep(.0,6.,49.1381-along31);
   patch31*=1.-smoothstep(3.27,3.73,side31);
   
   if(patch31>pick31.w)pick31=vec4(side31,3.27,ink31*0.86,patch31);
   rim31=max(rim31,outer31*patch31);
   }
  }

  // Road beneath the service building gallery
  if(place.x>63.21&&place.x<268.66&&place.z>-243.88&&place.z<-181.37){
   vec2 wp31=vec2(1e8,0.);
   segment31(place.xz,vec2(264.,-213.71),vec2(258.28,-222.62),0.,wp31);
   segment31(place.xz,vec2(258.28,-222.62),vec2(250.23,-236.17),10.588,wp31);
   segment31(place.xz,vec2(250.23,-236.17),vec2(241.5,-239.22),26.3489,wp31);
   segment31(place.xz,vec2(241.5,-239.22),vec2(225.43,-236.31),35.5964,wp31);
   segment31(place.xz,vec2(225.43,-236.31),vec2(195.34,-228.2),51.9277,wp31);
   segment31(place.xz,vec2(195.34,-228.2),vec2(137.34,-214.84),83.0915,wp31);
   segment31(place.xz,vec2(137.34,-214.84),vec2(72.63,-200.43),142.6103,wp31);
   segment31(place.xz,vec2(72.63,-200.43),vec2(67.87,-197.41),208.9053,wp31);
   segment31(place.xz,vec2(67.87,-197.41),vec2(70.22,-186.03),214.5425,wp31);
   float side31=sqrt(wp31.x),along31=wp31.y,ends31=min(along31,226.1626-along31);
   if(side31<3.92){
   float ink31=0.;
   float outer31=0.;
   float desired31=max(rd30,band30(side31,3.46,aa30));
   float patch31=desired31*smoothstep(.0,6.,along31)*smoothstep(.0,6.,226.1626-along31);
   patch31*=1.-smoothstep(3.46,3.92,side31);
   
   if(patch31>pick31.w)pick31=vec4(side31,3.46,ink31*0.86,patch31);
   rim31=max(rim31,outer31*patch31);
   }
  }

  // 2A: continue the bus carriageway through the broken raster paint, then
  // keep the stone island and the riverside service lane separate.
  if(place.x>-70.&&place.x<166.&&place.z>-13.&&place.z<139.4){
   vec2 wp49=vec2(1.e8,0.);
   segment31(place.xz,vec2(-65.00,134.40),vec2(-25.00,126.10),0.000,wp49);
   segment31(place.xz,vec2(-25.00,126.10),vec2(5.00,119.60),40.852,wp49);
   segment31(place.xz,vec2(5.00,119.60),vec2(24.00,113.40),71.548,wp49);
   segment31(place.xz,vec2(24.00,113.40),vec2(35.00,109.80),91.534,wp49);
   segment31(place.xz,vec2(35.00,109.80),vec2(50.00,103.60),103.108,wp49);
   segment31(place.xz,vec2(50.00,103.60),vec2(60.00,98.10),119.339,wp49);
   segment31(place.xz,vec2(60.00,98.10),vec2(72.00,90.60),130.752,wp49);
   segment31(place.xz,vec2(72.00,90.60),vec2(85.00,81.10),144.903,wp49);
   segment31(place.xz,vec2(85.00,81.10),vec2(100.00,65.90),161.004,wp49);
   segment31(place.xz,vec2(100.00,65.90),vec2(110.00,60.00),182.359,wp49);
   segment31(place.xz,vec2(110.00,60.00),vec2(115.00,55.40),193.970,wp49);
   segment31(place.xz,vec2(115.00,55.40),vec2(145.00,14.50),200.764,wp49);
   segment31(place.xz,vec2(145.00,14.50),vec2(161.00,-8.00),251.487,wp49);
   float side49=sqrt(wp49.x),s49=wp49.y;
   float fade49=smoothstep(0.,6.,min(s49,279.096-s49));
   float full49=smoothstep(4.,17.,place.x)*(1.-smoothstep(52.,63.,place.x));
   float width49=3.16+.81*full49;
   float patch49=max(rd30,band30(side49,width49,aa30))*fade49*(1.-smoothstep(4.1,4.52,side49));
   float line49=band30(mod(s49+1.41,6.8)-3.4,1.42,aa30)*band30(side49,.064,aa30)*min(1.,.064/aa30);
   if(patch49>pick31.w)pick31=vec4(side49,width49,line49*.86,patch49);
   if(road&&place.x>48.&&place.x<116.){
    vec2 lane49=vec2(1.e8,0.);
   segment31(place.xz,vec2(49.00,97.90),vec2(55.00,94.40),0.000,lane49);
   segment31(place.xz,vec2(55.00,94.40),vec2(65.00,86.60),6.946,lane49);
   segment31(place.xz,vec2(65.00,86.60),vec2(80.00,78.20),19.628,lane49);
   segment31(place.xz,vec2(80.00,78.20),vec2(90.00,67.40),36.820,lane49);
   segment31(place.xz,vec2(90.00,67.40),vec2(105.00,52.00),51.539,lane49);
   segment31(place.xz,vec2(105.00,52.00),vec2(110.00,48.30),73.037,lane49);
   segment31(place.xz,vec2(110.00,48.30),vec2(115.00,44.70),79.257,lane49);
    float edge49=sqrt(lane49.x);
    float sideInk49=band30(mod(lane49.y+1.41,6.8)-3.4,1.42,aa30)*band30(edge49,.064,aa30)*min(1.,.064/aa30);
    float apron49=smoothstep(50.,55.,place.x)*(1.-smoothstep(109.,115.,place.x));
    sideInk49*=smoothstep(83.,90.,place.x)*(1.-smoothstep(104.,108.,place.x));
    float fill49=rd30*apron49*(1.-smoothstep(3.86,4.51,edge49));
    if(fill49>pick31.w)pick31=vec4(edge49,3.25,sideInk49*.86,fill49);
   }
  }

  // Eastern bend of the riverside road
  if(place.x>71.04&&place.x<97.18&&place.z>-149.36&&place.z<-77.){
   vec2 wp31=vec2(1e8,0.);
   segment31(place.xz,vec2(79.,-145.),vec2(90.42,-95.2),0.,wp31);
   segment31(place.xz,vec2(90.42,-95.2),vec2(92.82,-85.51),51.0926,wp31);
   segment31(place.xz,vec2(92.82,-85.51),vec2(75.4,-81.36),61.0754,wp31);
   float side31=sqrt(wp31.x),along31=wp31.y,ends31=min(along31,78.9829-along31);
   if(side31<3.62){
   float ink31=0.;
   float outer31=0.;
   float desired31=max(rd30,band30(side31,3.16,aa30));
   float patch31=desired31*smoothstep(.0,6.,along31)*smoothstep(.0,6.,78.9829-along31);
   patch31*=1.-smoothstep(3.16,3.62,side31);
   
   if(patch31>pick31.w)pick31=vec4(side31,3.16,ink31*0.86,patch31);
   rim31=max(rim31,outer31*patch31);
   }
  }

   if(pick31.w>.0001){
   float side31=pick31.x,patch31=pick31.w;
   float wheel31=band30(abs(side31-pick31.y*.48)-.77,.204,.33);
   float drain31=1.-smoothstep(.04,.614,abs(pick31.y-side31));
   float asphalt31=clamp(1.+.74*(anti.r-.47),.432,1.456);
   vec3 tar31=finished30(vec3(.106,.111,.117)*asphalt31,sharp27,broad27,dust27,drain31*.72,wheel31*.68);
   float fleck31=clamp(.86+.364*dust27*sharp27+.138*broad27,.28,1.)*(1.-smoothstep(.183,.76,px30));
   tar31=mix(tar31,vec3(.663,.658,.593),rim31*fleck31*.749);
   tar31=mix(tar31,vec3(.755,.514,.151),pick31.z*fleck31);
   diffuseColor.rgb=mix(diffuseColor.rgb,tar31,patch31);
   roughnessFactor=mix(roughnessFactor,.778-.083*wheel31+.096*broad27,patch31);
   bump*=1.-.339*patch31;
   reflectAmt*=1.-.51*patch31;
   sod30*=1.-patch31;rd30=max(rd30,patch31);
   }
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
// Both the campus surface and the distant Lambert road call this in local metres.
// The junction stops before the edge of the underpass. Slip road curves follow
// the local map and continue through the mesh boundary at z = 135.82.
float laneInk51(float d,float r,float aa){
 return 1.-smoothstep(r-aa,r+aa,abs(d));
}
float grit51(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
 q+=dot(q,q.yzx+19.19);
 return fract((q.x+q.y)*q.z)-.5;
}
void avenue30(vec2 w,float aa,inout vec3 color){
 if(w.y<118.1||w.y>311.||abs(w.x-151.)>78.)return;
 float z=w.y-118.1;
 float t=clamp(z-14.,0.,10.);
 float cx=151.+.053*z-.091*(.05*t*t+max(0.,z-24.));
 float x=abs(w.x-cx),halfway=26.08+1.31*smoothstep(.0,33.,z);
 if(x>halfway+5.14&&z>35.)return;
 float flare=1.-smoothstep(2.,14.,z);
 float edge=halfway-x+4.29*flare*flare;
 float nose=length(vec2(x,min(z-12.,0.)))-.64;
 float distance30=min(edge,nose);
 float surface=smoothstep(-aa,aa,distance30);
 float shade=1.-smoothstep(.04,.47+aa,abs(distance30));
 float lane=(halfway-.64)/6.;
 float ax=mod(x-.64,lane);
 float tyre=1.-smoothstep(.148,.464+aa,abs(abs(ax-.5*lane)-.798));
 float approach=smoothstep(10.55-aa,10.55+aa,z);
 float incoming=step(cx,w.x);
 float dash=laneInk51(mod(z-7.,8.)-4.,1.935,aa);
 float paint=laneInk51(min(ax,lane-ax),.075,aa)*step(2.,x)*step(1.,halfway-x);
 paint*=max(dash,incoming*(1.-smoothstep(36.,37.,z)));
 float rims=laneInk51(edge-.321,.073,aa);
 float stop=laneInk51(z-10.55,.177,aa)*incoming*step(.78,x)*step(.24,edge);
 float zebra=laneInk51(z-6.57,1.945,aa)*laneInk51(mod(w.x-151.+.506,1.012)-.506,.242,aa)*step(.22,edge);
 float detail=1.-smoothstep(.174,.572,aa);
 paint=max(zebra,max(stop,max(paint,rims)*approach))*detail;
 float fleck=0.;
 if(aa<.21){
  fleck=.112*grit51(floor(w*3.7))*(1.-smoothstep(.053,.21,aa));
  fleck+=.27*grit51(floor(w*24.))*(1.-smoothstep(.012,.039,aa));
 }
 float wear=clamp(.853+1.46*fleck-.123*tyre,.24,.99);
 vec2 tile=abs(fract(w/vec2(.754,.43))-.5);
 float seam=detail*smoothstep(.48-aa,.498+aa,max(tile.y,tile.x))*.164;
 vec3 asphalt=vec3(.104,.109,.118)*(1.+fleck-.088*tyre*approach-.259*shade);
 vec3 kerb=vec3(.286,.281,.258)*(1.+fleck-seam-.226*shade);
 vec3 median=mix(kerb,vec3(.092,.119,.049),1.-smoothstep(-.19-aa,-.19+aa,nose));
 vec3 laneColor=mix(asphalt,vec3(.656,.658,.621),paint*wear);
 laneColor=mix(laneColor,vec3(.726,.484,.098),laneInk51(nose-.31,.072,aa)*detail*wear);
 vec3 coat=mix(median,laneColor,surface);
 float mask=(1.-smoothstep(halfway+3.2,halfway+5.14,x))*(1.-smoothstep(149.,192.,z));
 float south=w.x<131.2?111.9+.01505*(w.x+154.5):w.x<202.9?116.2-.00976*(w.x-131.2):115.5+.01759*(w.x-202.9);
 float start=smoothstep(south+4.72,south+5.83,w.y);
 if(z<35.&&x>23.){
  float local=w.x-151.;
  float c1=-66.+.93*z-.0237*z*z;
  float c2=-29.5-1.292*z;
  float c3=42.1-.54*z+.0129*z*z;
  float spur=min(abs(local-c1)-2.61,abs(local-c3)-2.91);
  float ramp=max(.62*abs(local-c2)-3.66,z-23.1);
  float side=min(spur,ramp);
  float mark=laneInk51(side+.242,.071,aa)*smoothstep(3.6,6.1,z);
  float centre=laneInk51(local-c2,.107,aa)*laneInk51(mod(z,5.6)-2.8,1.28,aa);
  mark=max(mark,centre*smoothstep(3.6,6.2,z)*(1.-smoothstep(16.,19.,z)));
  vec3 slip=mix(asphalt,vec3(.625,.621,.565),wear*mark*detail);
  float handle=(1.-smoothstep(18.,35.,z))*(1.-smoothstep(65.,74.,x));
  float join30=1.-smoothstep(1.6,4.25,side);
  vec3 walk=mix(kerb,slip,1.-smoothstep(-aa,aa,side));
  float reach=smoothstep(1.8,6.3,z)*(1.-smoothstep(57.,65.,x));
  color=mix(color,walk,max(reach,join30)*handle*start);
  if(side<1.32)coat=mix(coat,slip,(1.-smoothstep(-aa,aa,side))*(1.-smoothstep(.0,1.35,edge)));
 }
 // Make the small change in grade read as a transverse deck joint.
 float joint=laneInk51(w.y-135.82,.059,aa)*detail;
 coat*=1.-.135*joint;
 color=mix(color,coat,mask*start);
}
`
