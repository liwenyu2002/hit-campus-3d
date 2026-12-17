import {roomShader} from './finishes.js'
// 诚意楼. First floor and AED photographs from the campus map, 20200514093307809151230
// and 20220512153504. Plan depths and the connecting corridor are estimates.
// The exterior stairs, thresholds, shaft and bridge sockets retain their survey positions.
const axis=-413.085, north=-437.727, liftX=314.5375
function floor(x,z){
 if(x<299.42||x>318.84||z< -445.25||z>axis+3.59)return null
 const v=z-axis,w=Math.abs(v),d=north-z,u=liftX-x
 // The shaft is on the east side of the lift lobby. Leave clearance
 // for the entrance steps and block the rails and the lift car itself.
 if(d>-.61){
  if(Math.abs(u)>2.58)return null
  if(d>=6.964)return u>.84&&u<1.95?107:null
  if(d>=3.05){
   if(u<.86||u>1.91)return 0
   return d<5.08?155:101+Math.round(1.07/7*50*Math.ceil((6.964-d)/.315))
  }
  if(d<.53)return Math.abs(u)<.68?154:0
  return Math.abs(u)<1.78?154:0
 }
 if(v< -2.94){
  if(x<312.67||x>316.41)return null
  return Math.abs(u)<1.134?154:0
 }
 if(x<303.01){
  if(w>3.1)return null
  if(w>2.36)return x>299.54?0:null
  if(x<299.815)return 101
  return 101+Math.round(7.5*Math.min(7,1+Math.floor((x-299.815)/.323)))
 }
 if(x<305.51)return w<.7?154:0
 if(x>=318.16||w>2.95)return 0
 if(x<306.57&&w>1.55||x>306.88&&x<309.73&&w>1.86)return 0
 return 154
}

// Cut only two wall quads and the obsolete door inserts. Interpolate the
// original attributes for the lower returns to preserve brick UVs and shading.
function cutWalls(T,g){
 const p=g.attributes.position,a=g.index.array,extra=[],out=[]
 const near=(x,v)=>Math.abs(x-v)<.002
 for(let k=0;k<a.length;k+=3){
  const i=a[k],j=a[k+1],m=a[k+2],x=p.getX(i),z=p.getZ(i)
  if(near(p.getY(i),.964)&&near(p.getY(j),.964)&&near(p.getY(m),15.021)){
   const west=near(x,303.418)&&near(z,-429.798)&&near(p.getZ(j),-396.372)
   const end=near(z,north)&&near(x,328.187)&&near(p.getX(j),300.888)
   if(west||end){
    const n=a[k+5],t=((west?4.245:3.79)-.964)/(15.021-.964)
    const side=west?2.02/33.426:1.16/27.299
    const v=(r,h)=>{
     extra.push([i,j,m,n,r,h])
     return p.count+extra.length-1
    }
    const A=v(0,t),B=v(1,t),C=v(.5-side,0),D=v(.5+side,0),E=v(.5-side,t),F=v(.5+side,t)
    out.push(i,C,E,i,E,A,D,j,B,D,B,F,A,B,m,A,m,n)
    k+=3
    continue
   }
  }
  // The dark plate behind the doors belongs to the canopy. Its bottom
  // and top are outside the leaf bounds, so remove it independently.
  if((near(x,303.349)||near(x,303.421))&&Math.abs(z-axis)<2.92&&
     (near(p.getY(i),.7)||near(p.getY(i),4.443)))continue
  if(x>303.13&&x<303.41&&Math.abs(z-axis)<2.02&&p.getY(i)>1.04&&p.getY(i)<4.29){
   const inDoor=id=>p.getX(id)>303.13&&p.getX(id)<303.41&&Math.abs(p.getZ(id)-axis)<2.02&&p.getY(id)>1.04&&p.getY(id)<4.29
   if(inDoor(j)&&inDoor(m))continue
  }
  out.push(i,j,m)
 }
 if(extra.length!==12)return false
 for(const [key,attr] of Object.entries(g.attributes)){
  const a=attr.array,s=attr.itemSize,r=new a.constructor(a.length+s*extra.length)
  r.set(a)
  let end=a.length
  for(const [i,j,m,n,u,v] of extra)for(let l=0;l<s;l++)
   r[end++]=(a[i*s+l]*(1-u)+a[j*s+l]*u)*(1-v)+(a[n*s+l]*(1-u)+a[m*s+l]*u)*v
  g.setAttribute(key,new T.BufferAttribute(r,s,attr.normalized))
 }
 g.setIndex(out)
 return true
}
function unsealLift(T,g){
 const p=g.attributes.position,idx=g.index.array
 let end=0
 const door=j=>{
  const x=p.getX(j),z=p.getZ(j),y=p.getY(j)
  if(y<1.069||y>3.81)return false
  return Math.abs(x)<1.19&&z>.02&&z<.26||x>.55&&x<2.17&&z>3.34&&z<3.63
 }
 for(let k=0;k<idx.length;k+=3){
  if(door(idx[k])&&door(idx[k+1])&&door(idx[k+2]))continue
  idx[end++]=idx[k];idx[end++]=idx[k+1];idx[end++]=idx[k+2]
 }
 g.setIndex(new T.BufferAttribute(idx.subarray(0,end),1))
}

// The fixed tile pitch, doorway and ceiling fixtures allow a soft reflection
// without capturing another scene. Filter fine joints at grazing angles.
function terrazzo(T){
 const mat=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
 mat.onBeforeCompile=shader=>{
    roomShader(shader)
  const decl='varying vec3 floorPoint51;\n'
  shader.vertexShader=decl+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n floorPoint51=position;')
  shader.fragmentShader=decl+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 p=floorPoint51-vec3(305.11,1.06,-413.085);
   vec3 ray=floorPoint51-cameraPosition;
   ray.y=max(.01,-ray.y);
   vec2 grid=p.xz/.77;
   vec2 pixel=max(vec2(.0001),fwidth(grid));
   vec2 seam=abs(fract(grid+.5)-.5);
   vec2 line=(1.-smoothstep(vec2(.001),pixel+.003,seam))*min(vec2(1.),.011/pixel);
   vec3 terrazzo=surfaceGrain(vec3(p.xz*.412,2.));
   diffuseColor.rgb*=mix(vec3(1.),terrazzo,.878)*(.96-.36*max(line.x,line.y));
   vec2 lamp=p.xz+ray.xz*3.06/ray.y;
   vec2 cell=vec2(abs(fract((lamp.x+1.16)/1.86+.5)-.5)*1.86,lamp.y);
   float shine=1.-smoothstep(.01,.44,length(cell));
   shine*=1.-smoothstep(6.4,7.38,abs(lamp.x-5.52));
   float t=-p.x/min(-.01,ray.x);
   vec2 door=p.yz+t*ray.yz;
   float frame=1.-smoothstep(1.63,2.29,abs(door.y));
   frame*=smoothstep(.03,.42,door.x)*(1.-smoothstep(2.35,3.3,door.x));
   frame*=.45+.55*smoothstep(.015,.12,abs(fract(door.y+.5)-.5));
   diffuseColor.rgb+=shine*.085+vec3(.055,.074,.085)*frame;
  `)
 }
 return mat
}

export function cheng51(T,root,i,nav,winter){
 if(i!==0)return
 const b=root.children.find(o=>o.userData.label==='诚意楼'||o.name==='诚意楼')
 const wall=b?.children.find(o=>o.material?.name==='建筑与景观')
 const lift=b?.getObjectByName('诚意楼 · 井道与六层候梯厅')
 if(!wall||!lift||b.userData.enter51||!cutWalls(T,wall.geometry))return
 b.userData.enter51=true
 unsealLift(T,lift.geometry)
 const old=nav.level
 nav.level=(x,z)=>floor(x,z)??old(x,z)

 // West entrance looks along +X. Local Z is measured from the central door.
 const xyz=[],rgb=[],idx=[],c=new T.Color(),glass=[]
 function face(points,color,f=1,g=f){
  const n=xyz.length/3
  c.setHex(color)
  for(let j=0;j<points.length;j++){
   const [x,y,z]=points[j],h=j<2?f:g
   xyz.push(x,y,z+axis)
   rgb.push(c.r*h,c.g*h,c.b*h)
  }
  for(let j=2;j<points.length;j++)idx.push(n,n+j-1,n+j)
 }
 function box(x,y,z,w,h,d,color){
  const l=x-w/2,r=x+w/2,a=z+d/2,b=z-d/2,t=y+h
  const p=[[l,y,a],[r,y,a],[r,y,b],[l,y,b]],q=p.map(([u,,v])=>[u,t,v])
  for(let j=0;j<4;j++){
   const k=(j+1)%4,light=[.81,.89,.98,.94][j]
   face([p[j],p[k],q[k],q[j]],color,light*.79,light*1.04)
  }
  face(q,color,1.05)
  face(p.reverse(),color,.6)
 }
 function plane(l,r,a,b,y,color,light=1){
  face([[l,y,b],[r,y,b],[r,y,a],[l,y,a]],color,light,light*.97)
 }
 function bake(label,mat){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(idx.slice())
  g.computeBoundingSphere()
  const m=new T.Mesh(g,mat)
  m.name='诚意楼 · '+label
  b.add(m)
  xyz.length=rgb.length=idx.length=0
 }
 const cream=0xe6c99f,white=0xe7e4da,joint=0x8b714f,base=0x433933,stone=0x20312e
 const steel=0xb6b6af,ink=0x353334,wood=0x9b6335,blue=0x594596
 const N=north-axis
 // Floor, borders and the stepped terracotta centre motif seen in the lobby.
 plane(303.418,318.56,-3.44,3.44,1.06,0xd1c7b6)
 plane(312.97,316.105,N,-3.44,1.06,0xd8cfc2)
 plane(303.22,303.418,-2.01,2.01,1.057,0xb6b2a6)
 function outline(l,r,a,b,w,color,y){
  plane(l,r,a,a+w,y,color);plane(l,r,b-w,b,y,color)
  plane(l,l+w,a+w,b-w,y,color);plane(r-w,r,a+w,b-w,y,color)
 }
 outline(305.22,309.11,-2.55,2.55,.105,0x604c43,1.067)
 outline(306.48,308.79,-1.17,1.17,.135,0x5c4745,1.069)
 plane(306.62,308.65,-.55,.55,1.07,0x9b6761)
 for(const sign of [-1,1])plane(307.1,308.19,sign*.55-.24,sign*.55+.24,1.072,0x9b6761)
 outline(309.82,317.9,-2.68,2.68,.116,0x67524a,1.067)
 for(const s of [-1,1])plane(liftX+s*1.185-.045,liftX+s*1.185+.045,N+.35,-3.44,1.067,0x64574f)
 bake('门厅拼花地砖',terrazzo(T))
 plane(305.27,306.31,-1.39,1.39,1.076,0x504f55)
 // Side walls, polished plinth and horizontal joints.
 function side(x,z,l,s){
  box(x,1.052,z+s*.055,l,3.175,.11,cream)
  box(x,1.055,z-s*.02,l,.129,.046,base)
  for(const y of [1.802,2.521,3.24])box(x,y,z-s*.004,l,.012,.011,joint)
  box(x,3.933,z-s*.039,l,.15,.084,white)
 }
 side(310.92,3.4,15.34,1)
 side(308.096,-3.4,9.808,-1)
 side(317.345,-3.4,2.49,-1)
 for(const [x,s] of [[313,-1],[316.1,1],[318.55,1]]){
  const rear=x>318,l=rear?6.8:-3.4-N,z=rear?0:(N-3.4)/2
  box(x+s*.062,1.048,z,.124,3.18,l,cream)
  box(x-s*.022,1.05,z,.049,.123,l,base)
  for(const y of [1.802,2.521,3.24])box(x-s*.005,y,z,.012,.012,l,joint)
 }
 for(const s of [-1,1]){
  box(303.373,.7,s*2.464,.077,3.743,.901,0x382a28)
  box(303.46,1.05,s*2.703,.08,3.18,1.369,cream)
  box(304.25,1.05,s*2.046,1.76,3.178,.09,cream)
  box(305.09,1.05,s*2.713,.128,3.18,1.42,cream)
  box(305.18,1.05,s*2.015,.162,3.18,.247,steel)
  for(const y of [1.71,3.61,3.79,3.97])box(305.18,y,s*2.015,.17,.066,.255,0x25385d)
 }
 // Recessed perimeter ceiling and small round downlights.
 box(310.92,4.213,0,15.25,.057,6.83,white)
 box(liftX,4.074,(N-3.38)*.5,3.1,.085,-N-3.38,white)
 function light(x,z,y,r){
  const points=[]
  for(let k=0;k<10;k++)points.push([x+r*Math.cos(k*.628319),y,z+r*Math.sin(k*.628319)])
  face(points,0xfaffff,1.23)
 }
 for(const s of [-1,1]){
  box(310.91,3.999,2.762*s,15.24,.222,1.294,white)
  box(310.91,4.027,2.099*s,15.24,.064,.055,0xfff1cc)
  for(let j=0;j<14;j++)light(303.98+j*1.06,2.61*s,3.988,.069)
 }
 for(let j=0;j<8;j++){
  const x=303.95+1.86*j
  box(x,4.165,0,.325,.064,.325,0xafada6)
  light(x,0,4.152,.127)
 }
 for(let k=0;k<7;k++){
  const z=-4.88-3.02*k
  box(liftX,4.031,z,1.216,.046,.245,0xbabab5)
  box(liftX,4.012,z,1.118,.02,.152,0xfaffff)
 }
 // Double vestibule with open central leaves and purple safety bands.
 function door(x){
  for(let k=-2;k<=2;k++){
   const y=k===0?3.5:1.058
   box(x,y,k,.084,4.249-y,.058,steel)
  }
  for(const h of [3.462,4.186])box(x,h,0,.109,.078,4.04,steel)
  glass.push([[x,3.54,-2],[x,3.54,2],[x,4.2,2],[x,4.2,-2]])
  for(const s of [-1,1]){
   for(const y of [1.07,1.202])box(x,y,s*1.5,.084,.07,1,steel)
   glass.push([[x,1.183,s],[x,1.183,2*s],[x,3.48,2*s],[x,3.48,s]])
   box(x,2.154,s*1.5,.027,.141,.954,blue)
   box(x,2.314,s*1.5,.026,.017,.954,blue)
   box(x+.061,1.928,s*1.087,.065,.562,.039,0xac363b)
   box(x-.061,1.928,s*1.087,.065,.562,.039,0xac363b)
  }
 }
 box(303.373,4.24,0,.077,.203,4.032,0x382a28)
 door(303.268);door(305.11)
 box(305.17,3.573,0,.354,.174,3.28,0x746c64)
 // A shallow pitched inner opening faced in dark green stone.
 for(const s of [-1,1]){
  box(309.397,1.048,s*2.88,.32,3.17,1.07,cream)
  box(309.397,1.054,s*2.254,.414,3.069,.385,stone)
  box(309.397,1.062,s*2.051,.396,2.676,.026,0x917963)
  for(const x of [309.19,309.604]){
   const points=[[x,3.885,0],[x,3.718,s*2.11],[x,4.122,s*2.11],[x,4.122,0]]
   face((x<309.3)===(s>0)?points:points.reverse(),stone)
  }
  const q=[[309.19,3.885,0],[309.19,3.718,s*2.11],[309.604,3.718,s*2.11],[309.604,3.885,0]]
  face(s>0?q.reverse():q,0x66554a)
 }
 box(309.4,4.123,0,.39,.109,6.79,white)
 // Vending pair, display board and the entrance-side AED cabinet.
 for(const [x,col] of [[307.94,0xe2e3de],[308.81,0xab2028]]){
  box(x,1.083,-2.98,.856,1.903,.769,col)
  box(x,1.598,-2.577,.711,1.202,.069,0x534e48)
  box(x,1.253,-2.576,.471,.147,.055,ink)
  for(let j=0;j<6;j++){
   const y=1.655+.186*j
   box(x,y,-2.526,.703,.033,.044,0xe0dbd0)
   for(let k=0;k<7;k++)box(x+(k-3)*.094,y+.034,-2.522,.069,.12,.028,[0xdbc49b,0xd89753,0xcbceb9,0xdcdede][(k+j)%4])
  }
 }
 box(308.124,1.763,2.798,1.76,1.082,.073,ink)
 box(308.124,1.791,2.75,1.698,1.027,.036,0xe2e3df)
 // Pinned notices sit forward of the enamel board, with metal clips.
 for(let i=0;i<4;i++){
  const x=307.519+i*.401
  box(x,1.93,2.722,.341,.703,.013,[0xeedaad,0xeef1f1,0xf1eee0,0xc9e2ec][i])
  box(x,2.479,2.713,.282,.059,.009,i%2?0x3b637b:0x925042)
  box(x,2.615,2.709,.089,.041,.024,steel)
  for(let j=0;j<6;j++)box(x-.012*(j%3),2.011+j*.066,2.712,.283-.024*(j%3),.01,.008,0x787f83)
 }
 for(const x of [307.464,308.784])box(x,1.063,2.907,.051,.925,.056,steel)
 box(305.43,1.06,2.377,.284,1.56,.411,white)
 box(305.58,2.077,2.377,.034,.498,.36,0x39786a)
 box(305.605,2.23,2.377,.02,.184,.21,0xc04830)
 box(305.621,2.253,2.377,.013,.138,.031,0xfffdf8)
 box(305.622,2.305,2.377,.014,.031,.142,0xfffdf8)
 box(305.25,1.854,2.96,.215,1.186,.811,wood)
 box(305.368,1.932,2.96,.052,1.032,.68,0x9ba998)
 box(305.87,1.066,2.648,.51,.839,1.325,0x2e3a36)
 box(305.87,1.905,2.648,.56,.048,1.38,0x40524b)
 box(305.88,1.954,2.278,.089,.138,.245,0xeae9db)
 box(309.208,2.636,2.871,.062,.72,.68,0x64a1b5)
 box(309.174,2.658,2.871,.014,.672,.635,0xb7d6db)
 for(let j=0;j<5;j++){
  box(309.16,2.751+.116*j,2.922,.018,.018,.41,0x45708d)
  box(309.16,2.746+.116*j,2.664,.018,.033,.065,0x46758f)
 }
 // Wood doors and narrow, glazed vision panels. Bay spacing is inferred.
 function leaf(x,z,across,s){
  const part=(u,y,h,w,t,d,col)=>across?box(x+u,y,z+d*s,w,h,t,col):box(x+d*s,y,z+u,t,h,w,col)
  part(0,1.057,2.374,1.176,.086,.04,0x653d28)
  part(0,1.063,2.296,1.065,.061,.094,wood)
  part(-.188,2.16,.738,.237,.019,.133,0xdbd4bc)
  part(-.188,2.192,.673,.18,.022,.148,0x687777)
  part(.391,2.036,.044,.186,.063,.155,steel)
 }
 for(const x of [310.52,311.984,317.45])leaf(x,-3.4,true,1)
 leaf(318.55,2.29,false,-1)
 for(const [x,s] of [[313,1],[316.1,-1]]){
  for(const z of [-6.07,-11.83,-17.59,-22.51])leaf(x,z,false,s)
 }
 // Open return from the corridor and a solid stainless landing door to
 // the shaft. Existing chenyiLift manages the car, exterior glass and rails.
 for(const s of [-1,1]){
  box(liftX+s*1.361,1.046,N+.034,.409,2.77,.081,cream)
  box(liftX+s*1.093,1.055,N-.061,.149,2.737,.242,steel)
  box(liftX+s*.969,1.065,N-.03,.103,2.52,.201,0x435055)
  box(liftX+s*.376+1.014,1.081,N-3.371,.737,2.28,.065,0xa1abad)
  box(liftX+s*.813+1.014,1.068,N-3.316,.119,2.423,.098,steel)
 }
 box(liftX,3.495,N-.012,2.1,.304,.243,0x54676b)
 box(liftX,3.78,N+.063,3.106,.294,.134,cream)
 box(liftX,3.794,N-.063,2.38,.585,.117,0x526465)
 box(liftX+1.014,3.353,N-3.357,1.726,.165,.193,steel)
 box(liftX+1.014,1.062,N-3.487,2.438,3.021,.083,0x344850)
 box(liftX-.085,1.857,N-3.39,.182,.424,.124,steel)
 box(liftX-.085,1.999,N-3.315,.061,.056,.029,0xeeac64)
 for(const u of [.51,2.205])box(liftX-u,1.07,N-3.47,.183,2.522,.178,0x43535a)
 box(liftX-1.36,3.425,N-3.47,1.834,.159,.172,0x45555b)
 box(liftX,4.378,N-1.692,3.91,.047,3.203,white)
 for(const u of [-1,1])light(liftX-u,N-1.692,4.36,.156)
 bake('首层门厅与北廊',new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}))
 for(const pane of glass)face(pane,0x72929e)
 const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide})
 mat.forceSinglePass=true
 bake('西门玻璃',mat)
}
