import * as T from 'three'
import {dx,dz} from './world.js'

// Edge buildings are map footprints. Keep trim inside the surveyed envelope
// except for the drip edge, pipework and projecting window sills.
export function skylineTrim(i,group,blocks){
 if(i===1)return
 const list=[]
 const X=dx(0,i),Z=dz(0,i)
 const within=(x,z)=>Math.hypot(x-X-886,z-Z+893)
 for(const [h,seed,x,z,,ring] of blocks){
  if(h<6||within(x,z)>183)continue
  let cross=0
  for(let j=0;j<ring.length;j++){
   const [a,b]=ring[j],[c,d]=ring[(j+1)%ring.length];cross+=a*d-b*c
  }
  for(let j=0;j<ring.length;j++){
   const [a,b]=ring[j],[c,d]=ring[(j+1)%ring.length]
   const L=Math.hypot(a-c,b-d)
   if(L<.8)continue
   const u=(c-a)/L,v=(d-b)/L,ox=v*Math.sign(cross),oz=-u*Math.sign(cross)
   const add=(r,y,t,w,H,D,tone)=>{
    const transform=new T.Matrix4().makeRotationY(-Math.atan2(v,u))
    transform.scale(new T.Vector3(w,H,D))
    transform.setPosition(a+u*r+ox*t,y,b+v*r+oz*t)
    list.push([transform,tone])
   }
   const cap=(seed%3===1)?0x87847e:0x777976
   add(L*.5,h+.167,-.079,L+.157,.34,.193,cap)
   add(L*.5,h+.367,-.068,L+.223,.092,.312,0x454644)
   add(L*.5,h-.13,.028,L+.17,.131,.216,0xb3aba1)
   if(within(.5*(a+c),.5*(b+d))>120||L<3.1)continue
   add(.5*L,.269,.028,L,.81,.142,0x756f64)
   add(.5*L,.68,.025,L,.073,.216,0xa39d91)
   const count=Math.min(36,Math.max(1,Math.round(h/3.247)))
   const cols=Math.max(1,Math.round(L/(3.18+.153*(seed%5))))
   for(let col=0;col<cols;col++){
    const width=L/cols,step=(h+.179)/count
    const m=width*(col+.5)
    if(within(a+m*u,b+m*v)>114)continue
    if(col%5===0){
     add(.122+width*col,h*.486,.088,.095,h*.965,.103,0x787675)
     for(let k=1;k<count;k+=2)add(.122+width*col,step*k,.087,.116,.084,.136,0x535451)
    }
    for(let n=0;n<count;n++){
     const y=(n+.255)*step-.18
     add(m,y,.055,width*.625,.084,.206,0xb6afa2)
     add(m,y-.058,.015,width*.607,.043,.099,0x625f54)
     if((col*23+seed+n*11)%13===1&&width>2.78&&n>0){
      const offset=m+.389*width
      add(offset,y+.263,.247,.627,.455,.475,0xbab9b2)
      add(offset,y+.263,.49,.407,.351,.025,0x545a5b)
      add(offset,y+.276,.504,.337,.017,.036,0xb8b6ac)
      add(offset,y+.037,.247,.681,.046,.538,0x585858)
     }
    }
   }
  }
 }
 if(!list.length)return
 const mat=new T.MeshStandardMaterial({roughness:.68})
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),mat,list.length)
 list.forEach(([m,c],k)=>{mesh.setMatrixAt(k,m);mesh.setColorAt(k,new T.Color(c))})
 mesh.receiveShadow=mesh.castShadow=true
 mesh.name='沿河街区 · 窗台与压檐'
 mesh.computeBoundingSphere();group.add(mesh)
}

export function riparian(root,group,far,at,run,linkClearance){
 const bank=[],edge=[],fixtures=[]
 let seed=6431
 const next=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const mat=(x,y,z,scale)=>{
  const q=new T.Matrix4().makeRotationY(next()*Math.PI*2)
  q.scale(new T.Vector3(scale,scale*(.68+.58*next()),scale))
  return q.setPosition(x,y,z)
 }
 for(let k=1;k<far.length;k++){
  const [,a,b]=far[k-1],[,c,d]=far[k],L=Math.hypot(a-c,b-d)
  for(let j=.25;j<L;j+=.53+next()*.73){
   const r=.83+next()*1.74
   const x=a+((c-a)*j+(d-b)*r)/L,z=b+((d-b)*j-(c-a)*r)/L
   if(!linkClearance(0,x,z)&&next()>.18)bank.push(mat(x,.312,z,.51+.71*next()))
  }
 }
 for(let s=8;s<run-7;s+=1.24+next()*.61){
  const {x,z,c,t}=at(s)
  const r=6.13+.71*next(),u=x-t*r,v=z+c*r
  if(!linkClearance(0,u,v)&&next()>.3)edge.push(mat(u,.013,v,.39+.58*next()))
 }
 // Place the lamps in the planted verge, outside the walking line.
 for(let s=8;s<run-7;s+=19.3){
  const {x,z,c,t}=at(s)
  const u=x-t*5.992,v=z+c*5.992
  if(!linkClearance(0,u,v))fixtures.push(new T.Matrix4().makeRotationY(-Math.atan2(t,c)).setPosition(u,.036,v))
 }
 for(const source of root.children){
  if(!source.isInstancedMesh||!['灌木','路灯'].includes(source.name))continue
  const lamp=source.name==='路灯'
  const poses=lamp?fixtures:bank.concat(edge)
  if(!poses.length)continue
  const m=new T.InstancedMesh(source.geometry,source.material,poses.length)
  m.name=lamp?'沿河步道 · 路灯':'沿河步道 · 绿篱'
  poses.forEach((q,k)=>m.setMatrixAt(k,q))
  m.receiveShadow=true;m.castShadow=true;m.computeBoundingSphere()
  m.userData.riverFoliage=!lamp&&m.material.name.startsWith('枝叶')
  group.add(m)
 }
}

// Material variation is driven by window and block coordinates, so shades,
// reflections and room colour always stay registered during camera movement.
export const wallFinish=`
 float close34=1.-smoothstep(68.,281.,length(vViewPosition));
 if(close34>.001){
   vec2 m34=w*1.25+.0001;
   vec2 cell34=q*vec2(3.,4.);
   vec2 dist34=abs(fract(cell34+.5)-.5);
   vec2 seam34=(1.-smoothstep(vec2(.004),vec2(.013)+m34*3.,dist34))*
    (1.-smoothstep(vec2(.011),vec2(.071),m34));
   float erode34=.034*hashTown(floor(cell34)+key);
   float plaster34=1.-.101*max(seam34.x,seam34.y)-erode34;
   float runoff34=hashTown(vec2(floor(q.x*48.),key));
   float streak34=(1.-smoothstep(.0,.29,fract(q.y+.237)))*smoothstep(.42,.98,runoff34);
   float drip34=(1.-smoothstep(.0,.018+m34.x,abs(abs(margin.x)-span.x)))*step(margin.y,-span.y);
   float apron34=(1.-smoothstep(.0,.084+m34.y,abs(margin.y+span.y+.058)))*step(abs(margin.x),span.x+.037);
   float base34=1.-smoothstep(.04,.98,townPoint.y);
   pigment*=mix(1.,plaster34*(1.-.072*streak34-.121*drip34-.164*apron34-.35*base34),close34);
   float reveal34=roomRect(margin+vec2(-.011,.022),span-.014,w)*walls;
   float top34=1.-smoothstep(.028,.092,span.y-margin.y);
   float slats34=step(.68,hashTown(grid+vec2(key,71.31)))*smoothstep(rng*.29-.184,rng*.29-.17,margin.y);
   float sl34=.787+.168*sin(q.y*182.)*(1.-smoothstep(.002,.021,m34.y));
   vec3 blind34=mix(vec3(.183,.184,.16),vec3(.265,.289,.305),rng)*sl34;
   inside=mix(inside*.523,blind34,slats34*.66);
   vec3 reflection34=mix(vec3(.021,.037,.053),vec3(.091,.166,.233),smoothstep(-.02,.53,-normalize(vViewPosition).y+.29));
   inside+=reflection34*(.116+.235*hashTown(grid+22.23));
   inside*=.47+.53*reveal34-.124*top34;
   float partition34=step(.578,hue)*(1.-smoothstep(.005,.011+w.x,abs(t.x-.119)))*fine;
   pane*=1.-.84*partition34;
 }
`

// The plank grain runs across the walkway, unlike the handrail above it.
export function timber(mesh,season){
 const m=mesh.material
 m.customProgramCacheKey=()=> 'boardwalk34'
 m.onBeforeCompile=s=>{
  s.uniforms.snowTown=season
  s.vertexShader='varying vec3 board34;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nboard34=position;')
  s.fragmentShader='varying vec3 board34;uniform float snowTown;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 xz34=board34.xz;
   float red34=smoothstep(1.36,1.84,diffuseColor.r/max(.003,diffuseColor.g));
   float dist34=1.-smoothstep(8.,36.,length(vViewPosition));
   float green34=smoothstep(1.15,1.58,diffuseColor.g/max(.002,diffuseColor.r));
   if(dist34>.001){
    vec2 path34=normalize(vec2(1.,-.211)-(vec2(.77,.81)*smoothstep(858.,905.,xz34.x))+
      vec2(.75,.39)*smoothstep(909.,947.,xz34.x));
    vec2 grain34=vec2(dot(path34,xz34),dot(vec2(-path34.y,path34.x),xz34));
    grain34=mix(grain34,grain34.yx,step(.85,board34.y));
    vec2 p34=grain34*vec2(7.1,.27)+.218*sin(xz34.yx*vec2(1.17,2.83));
    float rings34=texture2D(map,p34).r-.831;
    float fleck34=texture2D(map,xz34*.71).g-.814;
    float edge34=1.-smoothstep(.002,.012,abs(board34.y-1.264));
    diffuseColor.rgb*=1.+dist34*(red34*(.993*rings34+.481*fleck34+.312*edge34)+.223*fleck34);
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.89,.986,1.019),.42*red34);
    diffuseColor.rgb*=1.+green34*dist34*.441*fleck34;
   }
   float horizontal34=abs(normalize(cross(dFdx(board34),dFdy(board34))).y);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.661,.743,.827),snowTown*horizontal34*(.80-.27*red34));
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor-=red34*mix(.142,.392,step(.95,board34.y));
  `)
 }
}

// Use the ribbon's unwrapped metres, including the outer radius of the bends.
// Draw the lane paint in the asphalt pass so the two surfaces cannot fight.
export function laneFinish49(m,total){
 m.customProgramCacheKey=()=> 'riverLane49'
 m.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 metres49=(vMapUv-vec2(.5,0.))*vec2(18.,4.896);
   vec2 aa49=clamp(.56*fwidth(metres49),vec2(.001),vec2(.68));
   float d49=abs(metres49.x),s49=metres49.y;
   vec2 chip49=texture2D(map,vec2(.5,.0)+vec2(metres49.x*.039,s49*.051)).rg;
   float grit49=texture2D(map,vec2(.5,.0)+vec2(metres49.x*.049,s49*.672)).r;
   if(d49<3.46){
    float gutter49=smoothstep(2.92,3.46,d49);
    float tyre49=1.-smoothstep(.02,.26,abs(abs(d49-1.73)-.81));
    float dust49=.16*(chip49.r-.75)+.24*(grit49-.75);
    diffuseColor.rgb*=1.+dust49-.08*tyre49-.07*gutter49;
    float dash49=1.-smoothstep(1.42-aa49.y,1.42+aa49.y,abs(mod(s49+1.41,6.8)-3.4));
    float stripe49=(1.-smoothstep(.064-aa49.x,.064+aa49.x,d49))*min(1.,.064/aa49.x);
    float ink49=dash49*stripe49*smoothstep(1.,3.,s49)*smoothstep(1.,3.,${total.toFixed(3)}-s49);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.755,.514,.151),ink49*clamp(.76+.66*dust49,.55,.91));
   }else if(d49>3.855&&d49<5.57){
    float dirt49=1.-smoothstep(.0,.18,min(d49-3.855,5.57-d49));
    diffuseColor.rgb*=1.+.17*(grit49-.76)-.19*dirt49;
   }
  `)
 }
}
