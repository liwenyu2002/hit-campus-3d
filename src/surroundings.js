import {east51} from './east51.js'
import {schoolHeight51} from './school51.js'
import {frontages46,facade46,keepTree46} from './exterior46.js'
const prepared=new WeakSet(),stats={}
 const walls=`
     // Metric facade accents and individual glazing, tied to footprint seed.
     float zone35=hashTown(vec2(key*.73,1.1));
     float accent35=hashTown(vec2(floor((q.x+.1)*.2),key));
     float flavor35=hashTown(vec2(key,13.61));
     vec3 col35=mix(vec3(.52,.445,.37),vec3(.378,.392,.374),zone35);
     if(zone35<.21)col35=mix(vec3(.28,.144,.099),vec3(.424,.218,.14),flavor35);
     if(zone35>.76)col35=mix(vec3(.342,.382,.425),vec3(.533,.552,.56),flavor35);
     float corner35=smoothstep(.15,.34,abs(fract(q.x/5.)-.5));
     vec3 field35=mix(col35,vec3(.197,.203,.209),step(.763,accent35)*corner35*.52);
     pigment*=mix(vec3(1.),field35/max(vec3(.19),stone),.86);
     float band35=1.-smoothstep(.026,.06+w.y,abs(fract(q.y+.14)-.5));
     pigment*=1.-.227*band35*step(.44,flavor35)-.18*step(q.y,.91);
     float blind35=smoothstep(.24,.29+w.y,t.y+.42*rng-.135);
     inside=mix(inside*.771,vec3(.295,.283,.255),.48*blind35*step(.58,rng));
     inside+=vec3(.026,.047,.067)*smoothstep(.0,.79,1.-abs(dot(normalize(vViewPosition),normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))))));
     pane*=mix(.88,1.,accent35);
 `
 const roofs=`
     float roofKey35=hashTown(vec2(key,88.129));
     float flock35=hashTown(floor(q*vec2(.435,.183))+key);
     float st35=smoothstep(.42,.57,roofKey35);
     vec3 zinc35=mix(vec3(.118,.135,.14),vec3(.312,.294,.267),roofKey35);
     if(hue>.78)zinc35=mix(vec3(.187,.081,.05),vec3(.359,.155,.08),roofKey35);
     if(kind<.134)zinc35=vec3(.106,.15,.179);
     vec2 seam35=min(fract(q*.875),1.-fract(q*.875));
     float f35=1.-smoothstep(.001,.03+.51*max(w.x,w.y),min(seam35.x,seam35.y));
     float panel35=1.-.177*f35*fine+.115*(flock35-.5)+.048*(rng-.5);
     diffuseColor.rgb=mix(zinc35*panel35,vec3(.591,.653,.721),.868*winterBlock);
     if(layoutTown.z>1.5){
      // Meter-space metalwork, painted masonry and balcony glazing.
      float tag37=layoutTown.z;
      vec3 render37=mix(vec3(.279,.253,.222),vec3(.519,.486,.436),roofKey35);
      float grain37=hashTown(floor(townPoint.xz*.73+townPoint.y*1.83));
      float lintel37=1.-smoothstep(.014,.067+w.y,abs(fract(q.y*.86)-.5));
      if(tag37<2.5){
       render37*=1.-.087*lintel37*fine;
      }else if(tag37<3.5){
       render37=vec3(.072,.081,.09);
      }else if(tag37<4.5){
       render37=mix(vec3(.236,.264,.275),vec3(.492,.491,.458),roofKey35);
      }else if(tag37<5.5){
       float blades37=.5+.5*cos(q.y*76.);
       render37=vec3(.114,.124,.13)*(.89+.28*(1.-smoothstep(.004,.039,w.y))*blades37);
      }else if(tag37<6.5){
       float rotor37=1.-smoothstep(.23,.34+max(w.x,w.y),length(t));
       render37=mix(vec3(.344,.348,.34),vec3(.046,.054,.059),rotor37*fine);
      }else if(tag37<8.5){
       render37=tag37<7.5?mix(vec3(.183,.065,.049),vec3(.367,.15,.079),hue):mix(vec3(.095,.137,.168),vec3(.295,.301,.282),hue);
       float folded37=(1.-smoothstep(.011,.04+w.y,abs(fract(q.y*1.38)-.5)))*(1.-smoothstep(.08,.26,w.y));
       float panel37=hashTown(vec2(floor(q.y*.79),key));
       render37*=.957+.086*panel37-.267*folded37;
      }else{
       vec2 floor37=vec2(q.x*1.136,(townPoint.y+.179)/3.3);
       vec2 fw37=min(.39*vec2(1.),.54*fwidth(floor37));
       vec2 cell37=fract(floor37)-.5;
       float light37=hashTown(floor(floor37)+key);
       vec3 glass37=mix(vec3(.039,.059,.085),vec3(.185,.244,.284),light37);
       glass37=mix(glass37,vec3(.252,.229,.194),step(.78,light37)*smoothstep(.086,.242,cell37.y+.12));
       float sash37=roomRect(cell37-vec2(0.,.031),vec2(.437,.339),fw37+.001);
       float sill37=1.-smoothstep(.01,.051+fw37.y,abs(cell37.y+.33));
       render37=mix(render37*(.831-.329*sill37),glass37,sash37);
       glassMask=sash37;
      }
      diffuseColor.rgb=mix(render37*(.958+.084*grain37),vec3(.635,.73,.818),winterBlock*.66);
     }

 `
 const beds=`
    // Restrict planted courts to tan bare ground outside the campus polygons.
    float empty35=smoothstep(.177,.249,diffuseColor.r)*(1.-smoothstep(.396,.51,diffuseColor.r));
    empty35*=(1.-smoothstep(.008,.052,abs(diffuseColor.g-diffuseColor.r)))*smoothstep(.015,.063,diffuseColor.r-diffuseColor.b);
    vec2 blocks35=mat2(.977,-.213,.213,.977)*townPoint.xz;
    vec2 lawn35=blocks35/vec2(34.,23.);
    vec2 stripe35=min(fract(lawn35),1.-fract(lawn35));
    float lawnKey35=hashTown(floor(lawn35));
    float grove35=smoothstep(.061,.084,min(stripe35.x,stripe35.y))*smoothstep(.112,.321,lawnKey35);
    float grit35=hashTown(floor(blocks35*.378));
    float field35=hashTown(floor(blocks35*.12));
    float root35=hashTown(floor(lawn35*vec2(5.,3.)));
    vec2 bulb35=fract(lawn35*vec2(5.,3.))-.5;
    float planting35=(1.-smoothstep(.185,.52,length(bulb35)))*smoothstep(.32,.66,root35);
    vec3 lawnColor35=mix(vec3(.13,.161,.084),vec3(.223,.232,.154),lawnKey35);
    lawnColor35*=.759+.193*grit35+.169*field35-.363*planting35;
    vec3 depot35=mix(diffuseColor.rgb*(.785+.156*field35+.051*grit35),lawnColor35,grove35);
    diffuseColor.rgb=mix(diffuseColor.rgb,depot35,empty35*.9);
 `
 function exterior(o,first){
  const m=o.material
  if(!m||prepared.has(m))return
  const b=o.name.startsWith('校外建筑轮廓'),r=o.name.startsWith('校外道路与绿地')
  if(!b&&!r)return
  prepared.add(m)
  const fn=m.onBeforeCompile,key=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>key+'-horizon35-'+(b?(first?'front46':'block'):'road')
  m.onBeforeCompile=function(s,renderer){
   fn.call(this,s,renderer)
   s.vertexShader='varying float range35;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n range35=length(mvPosition.xyz);')
   let f='varying float range35;\n'+s.fragmentShader
   if(b){
    if(first)f=f.replace('if(layoutTown.z>.5){',facade46+' if(layoutTown.z>.5){')
    f=f.replace('diffuseColor.rgb=mix(pigment,inside,pane);',walls+'\n diffuseColor.rgb=mix(pigment,inside,pane);')
    f=f.replace(/diffuseColor\.rgb=mix\(roof\*[^;]+;/,roofs)
   }else f=f.replace('float snow=smoothstep(.088,.202,diffuseColor.r);',beds+'\nfloat snow=smoothstep(.088,.202,diffuseColor.r);')
   // Aerial perspective runs in camera range, softened by the distance
   // from the surveyed perimeter. Avoid contour bands at district rims.
   f=f.replace('float fog=smoothstep(147.,771.,z);','float fog=.089*smoothstep(125.,755.,z)+.911*smoothstep(99.,1100.,range35);')
    .replace('float air=clamp(.008+fog*.976+blue*(1.-.872*walk),0.,1.);','float air=clamp(.019+fog*.513+blue,0.,.862);')
   s.fragmentShader=f
  }
  m.needsUpdate=true
 }
 // A second batch per district shares the same depth material, light and haze.
 // Footprints are the original survey. Roof types and services are inferred.
 // Centreline sampled every 1/4 s; maintain 24m lateral / 14m overhead buffer.
 const flight37=[[[-84,4,98],[-78,4,98],[-72,4,98],[-66,4,98],[-60,4,98],[-53,5,98],[-44,6,97],[-33,8,96],[-21,11,95],[-9,12,93],[3,14,91],[14,14,89],[26,15,85],[38,17,83],[50,21,82],[62,26,85],[74,33,90],[87,38,95],[102,41,98],[118,41,98],[132,39,93],[144,34,84],[152,29,72],[157,25,59],[158,20,45],[159,16,32],[159,12,18],[159,9,5],[159,7,-8],[159,6,-20],[161,6,-31],[166,7,-40],[172,8,-47],[181,8,-52],[190,7,-54],[199,5,-55],[209,4,-55],[219,4,-55],[230,5,-55],[242,8,-54],[254,13,-52],[266,20,-51],[278,27,-51],[293,36,-54],[312,48,-62],[330,58,-81],[342,64,-107],[349,66,-136],[350,66,-165],[347,65,-194],[337,62,-222],[321,57,-246],[300,53,-266],[273,53,-277],[244,60,-279],[216,65,-272],[190,62,-259],[173,50,-243],[163,38,-230],[158,28,-218],[157,20,-206],[156,13,-194],[157,8,-183],[157,5,-173],[157,4,-163],[157,3,-155],[157,3,-147],[157,3,-139],[158,4,-131],[159,4,-122],[159,4,-114],[160,5,-104],[160,8,-94],[158,13,-84],[155,19,-75],[150,26,-67],[145,33,-60],[137,41,-54],[127,49,-50],[111,59,-47],[89,70,-49],[62,80,-57],[37,86,-70],[16,87,-90],[1,83,-115],[-6,76,-143],[-5,67,-171],[3,60,-199],[17,55,-224],[36,52,-247],[56,50,-268],[79,49,-287],[104,50,-303],[130,53,-315],[158,58,-323],[187,63,-327],[216,69,-330],[245,73,-332],[274,76,-335],[304,76,-336],[333,75,-333],[360,71,-322],[384,66,-309],[404,61,-298],[422,55,-291],[439,48,-295],[451,42,-310],[459,37,-328],[469,33,-348],[484,31,-366],[502,31,-381],[522,32,-396],[541,35,-413],[559,40,-433],[576,48,-454],[592,60,-476],[608,72,-498],[624,81,-521],[641,83,-545],[658,78,-568],[675,68,-590],[693,56,-610],[710,44,-629],[725,33,-647],[737,24,-665],[746,18,-683],[750,14,-699],[749,11,-713],[745,9,-725],[738,9,-735],[730,8,-741],[720,8,-742],[709,8,-739],[697,8,-733],[683,8,-725],[669,8,-717],[657,8,-709],[645,9,-699],[637,9,-688],[630,11,-676],[626,13,-662],[626,16,-648],[630,21,-634],[640,27,-623],[656,36,-613],[680,45,-608],[707,52,-610],[734,56,-619],[757,57,-637],[773,57,-662],[782,55,-690],[782,52,-719],[778,46,-747],[774,39,-774],[775,32,-798],[779,25,-816],[785,19,-830],[792,13,-839],[800,8,-845],[807,4,-849],[815,3,-852],[823,2,-853],[831,2,-855],[839,2,-857],[847,3,-859],[855,3,-861],[863,3,-863],[871,3,-866],[877,2,-870],[882,2,-875],[886,2,-882],[888,2,-889],[890,2,-898],[892,2,-907],[894,2,-915],[897,2,-923],[901,2,-930],[906,3,-937],[913,3,-941],[919,3,-946],[926,3,-950],[933,3,-954],[940,3,-959],[947,3,-965],[953,4,-972],[959,7,-981],[965,10,-991],[972,15,-1003],[982,20,-1018],[995,22,-1030],[1011,24,-1039],[1028,25,-1041],[1047,25,-1038],[1068,25,-1033],[1090,25,-1027],[1112,24,-1021],[1135,24,-1017],[1158,25,-1012],[1180,26,-1007],[1204,28,-1001],[1227,30,-995],[1252,32,-988],[1277,32,-982],[1302,31,-978],[1326,28,-975],[1347,26,-975],[1368,24,-979],[1388,23,-986],[1407,24,-997],[1424,25,-1009],[1441,28,-1024],[1455,32,-1042],[1467,39,-1064],[1475,47,-1088],[1479,56,-1114],[1484,64,-1142],[1493,69,-1170],[1506,74,-1196],[1525,76,-1218],[1548,75,-1237],[1574,69,-1250],[1600,59,-1260],[1627,52,-1270],[1652,48,-1281],[1673,46,-1292],[1690,45,-1304],[1704,47,-1316],[1711,51,-1330],[1707,59,-1344],[1696,66,-1353],[1683,74,-1359],[1668,81,-1362],[1653,88,-1360],[1638,94,-1353],[1625,99,-1342],[1613,103,-1328],[1605,105,-1311],[1599,106,-1293],[1595,106,-1274],[1595,105,-1255],[1597,104,-1235],[1601,104,-1216],[1608,103,-1197],[1619,101,-1179],[1632,99,-1163],[1649,96,-1149],[1667,93,-1137],[1688,89,-1128],[1711,85,-1123],[1737,81,-1121],[1765,77,-1124],[1794,75,-1130],[1821,73,-1140],[1847,74,-1154],[1871,75,-1172],[1890,77,-1191],[1905,80,-1209],[1917,84,-1226],[1926,87,-1241],[1934,91,-1256],[1940,94,-1270],[1945,96,-1282],[1950,98,-1294],[1953,99,-1305],[1956,100,-1314],[1959,100,-1322],[1961,101,-1328],[1963,102,-1333],[1964,102,-1335]],[[-16,61,226],[-14,51,203],[-11,42,181],[-9,34,159],[-6,28,139],[-4,23,121],[-2,19,107],[-1,16,92],[0,14,78],[0,15,62],[0,19,49],[0,25,38],[0,34,28],[1,48,16],[3,60,-5],[5,61,-30],[7,56,-54],[7,48,-77],[6,40,-100],[5,35,-122],[5,36,-145],[8,40,-168],[13,46,-189],[22,51,-211],[35,54,-232],[51,52,-251],[70,48,-267],[90,43,-279],[110,38,-289],[125,31,-299],[135,24,-310],[142,17,-322],[146,13,-335],[149,10,-348],[151,8,-362],[151,7,-375],[151,7,-388],[150,6,-401],[147,6,-412],[142,6,-422],[136,6,-430],[129,6,-437],[121,7,-440],[113,7,-440],[105,8,-436],[98,8,-429],[93,8,-420],[90,8,-409],[89,9,-397],[89,9,-384],[89,11,-370],[89,13,-355],[88,16,-339],[86,19,-324],[82,23,-308],[76,28,-291],[66,34,-275],[52,40,-259],[35,44,-244],[15,47,-231],[-7,48,-219],[-30,47,-210],[-52,45,-200],[-71,43,-187],[-86,41,-171],[-96,40,-153],[-99,40,-134],[-97,40,-114],[-92,40,-93],[-90,39,-70],[-91,38,-48],[-95,36,-25],[-100,34,-3],[-104,33,18],[-104,32,37],[-100,31,54],[-92,29,70],[-83,24,86],[-74,18,98],[-63,12,102],[-52,8,102],[-42,6,102],[-33,5,102],[-25,4,102],[-18,4,102],[-12,4,102],[-6,4,102],[0,4,102],[5,4,102],[10,4,102],[15,4,102],[20,4,102],[25,4,102]]]
 function roofs37(city,o,i,detail){
  if(!o)return
  const S=o.geometry.attributes, pos=S.position.array,plan=S.sectionPlan.array
  const path=flight37[+(i===1)],X=i===2?1350:0,Z=i===2?-1070:0
  const p=[],uv=[],outline=[],spec=[]
  let seed=0,edge=null,h=0,tier=0,count=0,gables=0,caps=0,spines=0
  function vertex([x,y,z],a,b,kind){
   p.push(x,y,z);uv.push(a,b);outline.push(...edge);spec.push(seed,1,kind,0)
  }
  function quad(a,b,c,d,m=2,w=1,H=1){
   if(m>=20){w=H=1}
   if(m===14.25){w=Math.max(1,Math.round(w/2.78));H=1}
   vertex(a,0,0,m);vertex(b,w,0,m);vertex(c,w,H,m)
   vertex(a,0,0,m);vertex(c,w,H,m);vertex(d,0,H,m)
  }
  function triangle(a,b,c,m){
   vertex(a,0,0,m);vertex(b,1,0,m);vertex(c,.5,1,m)
  }
  function orient(x,z,u,v){
   return (s,t,y)=>[x+u*s-v*t,y,z+v*s+u*t]
  }
  // All boxes are fixed to a wall, slab or roof. No hidden interior faces.
  function box(x,z,u,v,w,d,lo,hi,m,cap=m,soffit=false){
   const at=orient(x,z,u,v),s=w/2,t=d/2
   const A=at(-s,-t,lo),B=at(-s,t,lo),C=at(s,t,lo),D=at(s,-t,lo)
   const a=at(-s,-t,hi),b=at(-s,t,hi),c=at(s,t,hi),e=at(s,-t,hi)
   quad(A,B,b,a,m,d,hi-lo);quad(B,C,c,b,m,w,hi-lo);quad(C,D,e,c,m,d,hi-lo);quad(D,A,a,e,m,w,hi-lo)
   quad(a,b,c,e,cap,d,w)
   if(soffit)quad(D,C,B,A,3)
  }
  function model(ring){
   const [cx,cz,r,margin]=edge
   if(h<5.8||ring.length<3)return
   let along=1e6
   for(const [a,y,b] of path){
    const d=Math.hypot(a-X-cx,b-Z-cz)-r

    along=Math.min(along,d)
   }
   if(along>786)return
   let A=0,long=0,u=0,v=0,x=0,z=0
   const sides=[]
   for(let k=0;k<ring.length;k++){
    const [a,b]=ring[k],[c,d]=ring[(k+1)%ring.length],L=Math.hypot(c-a,d-b)
    if(L<.09)continue
    A+=a*d-c*b
    if(L>long){x=a;z=b;long=L;u=(c-a)/L;v=(d-b)/L}
    sides.push([a,b,(c-a)/L,(d-b)/L,L])
   }
   if(!long||Math.abs(A)<62)return
   const sign=Math.sign(A),at=orient(x,z,u,v)
   const U=ring.map(([a,b])=>u*(a-x)+v*(b-z)),V=ring.map(([a,b])=>u*(b-z)-v*(a-x))
   const xmin=Math.min(...U),xmax=Math.max(...U),zmin=Math.min(...V),zmax=Math.max(...V)
   const W=xmax-xmin,D=zmax-zmin
   if(W<4||D<4)return
   count++
   let rand=(seed*811+1181)>>>0
   const random=()=>((rand=Math.imul(rand,1664525)+1013904223>>>0)/4294967296)
   const gable=h<=29.8&&D<27&&W>1.22*D&&Math.abs(A)>.939*2*W*D&&random()<.53
   if(gable){
    const mid=(zmin+zmax)*.5,rise=Math.min(4.9,1.42+D*(.052+.111*random()))
    const a=at(xmin-.25,zmin-.23,h+.04),b=at(xmin-.25,zmax+.23,h+.04)
    const c=at(xmax+.25,zmax+.23,h+.04),d=at(xmax+.25,zmin-.23,h+.04)
    const ridge=at(xmin-.25,mid,h+rise),crest=at(xmax+.25,mid,h+rise)
    const cladding=random()<.31?7:8
    quad(a,ridge,crest,d,cladding,D/2,W);quad(ridge,b,c,crest,cladding,D/2,W)
    triangle(b,ridge,a,2);triangle(d,crest,c,2)
    const [ax,ay,az]=at((xmin+xmax)*.5,mid,h+rise)
    box(ax,az,u,v,W+.64,.41,ay-.103,ay+.086,3,4)
    const vents=Math.min(4,Math.floor(W/16))
    for(let j=0;j<vents;j++){
     const [px,,pz]=at(xmin+W*(j+.45)/vents,mid+.148*D,0)
     box(px,pz,u,v,.96,.82,h,h+rise+.42,2,3)
     box(px,pz,u,v,1.21,1.03,h+rise+.41,h+rise+.62,3,4)
    }
    gables++
   }else{
    // Parapets and metal coping; original riverside trim already includes these.
    if((i===1||Math.hypot(cx+X-886,cz+Z+893)>184)&&(along<296||h>34)){
     for(const [a,b,tx,tz,L] of sides){
      if(L<1.6)continue
      const px=a+tx*.5*L-tz*.096*sign,pz=b+tz*.5*L+tx*.096*sign
      box(px,pz,tx,tz,L+.096,.266,h-.19,h+.51,2,4)
      if(along<137)box(px,pz,tx,tz,L+.131,.398,h+.503,h+.6,3,4)
      caps++
     }
    }
    function inside(s,t){
     let yes=false
     for(let j=0,k=U.length-1;j<U.length;k=j++)
      if((V[j]>t)!==(V[k]>t)&&s<(U[k]-U[j])*(t-V[j])/(V[k]-V[j])+U[j])yes=!yes
     return yes
    }
    const rooms=[]
    const target=Math.min(along<285?5:2,1+Math.floor(Math.abs(A)/1610))
    for(let j=0;j<target*9&&rooms.length<target;j++){
     const s=xmin+W*(.15+.7*random()),t=zmin+D*(.15+.7*random())
     const large=!rooms.length&&h>13&&W>=13&&D>=9&&j<4
     const w=large?4.8+random()*3.1:1.22+random()*2.6,d=large?3.91:1.23+random()*.81
     const a=w*.5+.62,b=d*.5+.62
     if(rooms.some(([q,r,c,e])=>Math.abs(q-s)<a+c&&Math.abs(r-t)<b+e))continue
     if(!inside(s,t)||!inside(s-a,t-b)||!inside(s+a,t-b)||!inside(s-a,t+b)||!inside(s+a,t+b))continue
     const [px,,pz]=at(s,t,0),Y=h+(large?2.63+random()*.72:.81+random()*.61)
     rooms.push([s,t,a,b])
     box(px,pz,u,v,w,d,h-.024,Y,large?2:5,3)
     box(px,pz,u,v,w+.34,d+.29,Y-.018,Y+.17,3,large?4:6)
     if(large&&along<321){
      const [rx,,rz]=at(s-w*.27,t,0)
      box(rx,rz,u,v,.64,.83,Y+.14,Y+1.06,5,3)
      const [lx,,lz]=at(s+w*.13,t-d*.5,0)
      box(lx,lz,u,v,w*.43,.11,Y-1.14,Y-.35,5,3)
     }
     spines++
    }
   }
   // Projecting cornices, enclosed balcony spines and masonry returns.
   if(along>229)return
   for(const [a,b,tx,tz,L] of sides){
    if(L<7)continue
    const add=(s,t,w,d,lo,hi,m,cap=m)=>box(a+tx*s+tz*t*sign,b+tz*s-tx*t*sign,tx,tz,w,d,lo,hi,m,cap,true)
    add(L*.5,.031,L+.08,.337,h-.61,h-.367,3,4)
    if(L<13||tier<4)continue
    const n=Math.max(1,Math.round(L/(3.18+.153*(seed%5)))),step=L/n,deck=(h+.179)/tier
    if(step<2.7||random()<.33)continue
    for(let j=1+(seed%2);j<n-1;j+=3+seed%3){
     const middle=(j+.5)*step
     add(middle,.259,.864*step,.625,deck-.09,h-.78,9,4)
     if(along<128){
      for(let y=1;y<tier;y++)add(middle,.35,.939*step,.87,y*deck-.146,y*deck+.132,2,4)
     }
    }
   }
  }
  if(i===0){
   const group=(id,x,z,r)=>{seed=id;edge=[x,z,r,Math.max(1,z-136)]}
   frontages46({group,quad,triangle,box},detail)
   // Preserve the mapped base. Replace the generic residential window grid.
   for(let j=0;j<plan.length;j+=4){
    if(plan[j]===7595&&plan[j+2]<.5)plan[j+2]=13
   }
  }
  if(detail)for(let n=0;n<pos.length/3;){
   let k=n+1
   while(k<pos.length/3&&plan[k*4]===plan[n*4]&&S.outline.array[k*4]===S.outline.array[n*4]&&S.outline.array[k*4+1]===S.outline.array[n*4+1])k++
   seed=plan[n*4];tier=plan[n*4+1];h=pos[n*3+7];edge=S.outline.array.subarray(n*4,n*4+4)
   const ring=[]
   for(let j=n;j+5<k&&plan[j*4+2]<.5;j+=6)ring.push([pos[j*3],pos[j*3+2]])
   if(i!==0||seed!==7595)model(ring)
   n=k
  }
  if(!p.length)return
  const g=new o.geometry.constructor()
  for(const [attr,data] of [['position',p],['uv',uv],['outline',outline],['sectionPlan',spec]]){
   const a=S[attr];g.setAttribute(attr,new a.constructor(new Float32Array(data),a.itemSize))
  }
  g.computeVertexNormals();g.computeBoundingSphere()
  const m=new o.constructor(g,o.material)
  m.name='外围建筑 · 屋面、窗廊与设备（推定）'
  m.customDepthMaterial=o.customDepthMaterial;m.castShadow=m.receiveShadow=true
  city.add(m);mapRoof(i,p);(stats.detail37??=[]).push({i,count,gables,caps,spines,triangles:p.length/9})
 }


// Index the upper envelope of the new meshes in two-metre cells for free flight.
const extra=[new Map(),new Map(),new Map()]
function key(x,z){return x+4096*z}
function mapRoof(i,a){
 const map=extra[i]; map.clear()
 for(let k=0;k<a.length;k+=9){
  let x=a[k]/2,z=a[k+2]/2,bx=a[k+3]/2,bz=a[k+5]/2,cx=a[k+6]/2,cz=a[k+8]/2
  let y=Math.max(a[k+1],a[k+4],a[k+7])
  let X=bx-x,Z=bz-z,U=cx-x,V=cz-z,D=X*V-Z*U
  if(Math.abs(D)<.00001)continue
  let lx=Math.floor(Math.min(x,bx,cx)),hx=Math.floor(Math.max(x,bx,cx))
  let lz=Math.floor(Math.min(z,bz,cz)),hz=Math.floor(Math.max(z,bz,cz))
  for(let r=lx;r<=hx;r++)for(let s=lz;s<=hz;s++){
   if(hx-lx>3&&hz-lz>3){
    let u=((r+.5-x)*V-(s+.5-z)*U)/D,v=(X*(s+.5-z)-Z*(r+.5-x))/D
    let fu=(Math.abs(V)+Math.abs(U))*.5/Math.abs(D),fv=(Math.abs(X)+Math.abs(Z))*.5/Math.abs(D)
    if(u< -fu||v< -fv||u+v>1+fu+fv)continue
   }
   const n=key(r,s)
   if((map.get(n)||0)<y)map.set(n,y)
  }
 }
}
export const ceiling37=(i,x,z)=>Math.max(extra[i].get(key(Math.floor(x*.5),Math.floor(z*.5)))||0,schoolHeight51(i,x,z))
export function enhance37(city,blocks,i,detailed,data){
 for(const mesh of city.children)exterior(mesh,i===0)
 if(i===0&&data)data.trees=data.trees.filter(keepTree46)
 if(detailed||i===0)roofs37(city,blocks,i,detailed)
 if(i===1)east51(city,blocks,mapRoof)
}
