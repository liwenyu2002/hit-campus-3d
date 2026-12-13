import * as T from 'three'

// Local coordinates in metres. The two profiles follow the November aerial
// and December ground shot. Their offsets, radii and step heights are estimates.
const cx=215.35, end=262.45, curb=-38.44
const clamp=x=>Math.max(0,Math.min(1,x))
// A broad bow in front of the doors turns much more quickly into the east
// path. The old symmetric parabola would hit the library at the east end.
const westCurve=.01655,eastCurve=.0042,bend=.000212,turn=227
const toe=x=>-48.37-(x<cx?westCurve:eastCurve)*(x-cx)**2-bend*Math.max(0,x-turn)**3
const nose=x=>-61.8-.0168*(x-cx)**2
const run=x=>{
 const slope=2*(x<cx?westCurve:eastCurve)*(x-cx)+3*bend*Math.max(0,x-turn)**2
 return (.462+.17*clamp((x-232)/23))*Math.hypot(1,slope)
}
// Both shaders use the geometry coefficients, including the widening treads.
const contour34=point=>`
 float dx34=${point}.x-${cx};
 float curve34=dx34<0. ? ${westCurve}:${eastCurve};
 float east34=max(0.,${point}.x-${turn}.);
 float toe34=${point}.z+48.37+curve34*dx34*dx34+${bend}*east34*east34*east34;
`
const fade=x=>Math.min(clamp((x-201.65)/5.35),clamp((end-x)/3.65))
const crest=x=>toe(x)+5*run(x)
const lip=x=>.8*fade(x)
const ground=(x,z)=>lip(x)*clamp((curb-z)/(curb-crest(x)))

// The December walking shot still shows the west stair between the motto
// stone and the older west bed. Feather the landing into the mapped footpath.
const westFade=z=>clamp(Math.min(z+64.88,-57.45-z)/.24)
const westFloor=(x,z)=>.141*westFade(z)*Math.max(0,Math.min(5*clamp((x-182.76)/3.98),Math.ceil((189.19-x)/.49)))
const lamps=[205.1,220.06,226.1,232.22,238.51,244.72,250.55].map(x=>[x,crest(x)+1.234])
const lawnFirs=[[222.47,1.94,.278],[232.94,3.34,.226],[239.91,2.49,.254],[248.43,4.16,.293]]
const saplings=[[224.97,-41.27,.511],[237.48,-41.81,.52],[245.12,-42.46,.481],[250.21,-43.65,.561]]
const pines=lawnFirs.map(([x,d,s])=>[x,crest(x)+d,s])
// The east planter runs alongside the angled wall. Its street-facing
// corner has a much longer return than the corner beside the entrance.
function bedDepth(x,z){
 if(x<228.46||x>253.04||z< -75.22||z> -64.77)return -1
 const wall=Math.max(-75.22,-69.93-Math.max(0,x-232.84))
 return Math.min(z-wall,x-228.46,253.04-x,-64.77-z,
  1.18-Math.hypot(Math.max(0,229.64-x),Math.max(0,z+65.95)),
  6.12-Math.hypot(Math.max(0,x-246.92),Math.max(0,z+70.89)))
}
export function plazaFloor(x,z){
 if(x<190&&z< -57.45&&z> -64.88)return westFloor(x,z)
 if(z< -64.77&&x>228.45&&bedDepth(x,z)>=0)return .348
 if(x<201.65||x>end||z< -68.57||z>curb)return 0
 if(Math.abs(x-cx)<=11.14&&z<nose(x))return z<nose(x)-.51?.164:.083
 const d=z-toe(x)
 if(d<0)return 0
 return d>=5*run(x)?ground(x,z):Math.min(5,1+Math.floor(d/run(x)))*.16*fade(x)
}

// Place both existing columns in the verge, ahead of the light-map bake.
// Their former centres cut the new steps or stood in the pedestrian apron.
const columns=[[229,-41.92],[248,-42.33]]
export function alignCourtLights(root){
 for(const g of root.children){
  if(g.userData.reuse!=='@路灯')continue
  for(const {position:p,matrixWorld:m} of g.transforms26){
   if(Math.abs(p.z+52)>.01)continue
   const q=columns.find(([x])=>Math.abs(x-p.x)<.01)
   if(!q)continue
   p.z=q[1];p.y=ground(p.x,p.z)+.013
   m.elements[13]=p.y
   m.elements[14]=p.z
  }
 }
}

// Re-use both bark and cutout foliage from the campus instances. Previous
// canopies at (251,-60) and (260,-60) stood on the paving and the new steps.
// Match specific old centres so unrelated plantings remain untouched.
function courtPlanting(root,nav){
 const moves=[
  [239.254,-63.711,233.02,-66.43,.302,.365],
  [240.391,-69.09,237.45,-66.86,.333,.411],
  [243.812,-69.158,242.39,-66.79,.374,.442],
  [251,-60,247.34,-67.31,.348,.421],
  [260,-60,250.95,-70.45,.316,.462]
 ]
 const solid=[...lamps,...pines,...columns,...saplings]
 const beds=[[242.2,-72.83,.91],[243.44,-73.69,1.01],[247.8,-72.89,.68],[249.8,-73.35,.71],[250.9,-73.11,.87],[250.91,-68.77,.76],[247.31,-69.93,.8]]
 const shrubs=[[236.56,-44.06,.847],[241.81,-46.11,1.09],[243.21,-46.79,1.02],[244.23,-45.59,.84],[245.91,-46.49,1.08],[248.42,-45.19,.875],[250.17,-47.33,1.12],[250.01,-49.33,.947],[246.17,-48.5,.73]]
 const extra=new Map([['乔木6',pines],['乔木2',saplings],['灌木',beds.concat(shrubs)]])
 const mat=new T.Matrix4(),scale=new T.Vector3(),pos=new T.Vector3(),rot=new T.Quaternion()
 const owners=new Map()
 for(const q of root.children){
  if(!q.isInstancedMesh||!extra.has(q.name))continue
  const sphere=q.boundingSphere
  const distance=sphere?Math.hypot(sphere.center.x-233,sphere.center.z+48):0
  const previous=owners.get(q.geometry)
  if(!previous||distance<previous.distance)owners.set(q.geometry,{q,distance})
 }
 for(const q of root.children){
  if(!q.isInstancedMesh||!/^(乔木|灌木)/.test(q.name))continue
  const mm=q.instanceMatrix.array
  let changed=false
  for(let i=0;i<q.count;i++){
   const x=mm[i*16+12],z=mm[i*16+14]
   if(q.name==='灌木'&&x>186.76&&x<201&&Math.abs(z+65.483)<.02){
    mm[16*i+14]-=.452;changed=true
   }
   if(x<224||x>261||z< -71.4||z> -51.9)continue
   let row
   if(q.name.startsWith('乔木')){
    row=moves.find(r=>Math.abs(r[0]-x)<.025&&Math.abs(r[1]-z)<.025)
   }else if(q.name==='灌木'&&x>229&&x<244&&Math.abs(z+66.355)<.88){
    // The dense hedge becomes groups of low shrubs around the young trees.
    const front=z> -66,idx=Math.round((x-(front?229.844:232.423))/(front?1.071:1.461))
    const u=front?230.31+idx*1.482:232.16+idx*2.843
    const v=front?-66.17-.48*Math.sin(idx*2.63)**2-.082*Math.max(0,u-246)**2:-68.76-.39*Math.sin(idx*1.77)
    row=[x,z,u,v,.61+.23*Math.cos(idx*1.41),.53+.18*Math.cos(idx*1.41)]
   }
   if(row){
    mat.fromArray(mm,i*16).decompose(pos,rot,scale)
    scale.set(row[4],row[5],row[4]);pos.set(row[2],.328,row[3])
    q.setMatrixAt(i,mat.compose(pos,rot,scale));changed=true
   }
  }
  // Extend the nearest existing foliage and trunk batches instead of
  // enlarging the culling bounds of a remote tree cell.
  if(owners.get(q.geometry)?.q===q){
   const plants=extra.get(q.name)
   const rows=new Float32Array((q.count+plants.length)*16)
   rows.set(mm.subarray(0,q.count*16))
   for(const [x,z,s] of plants){
    const ratio=q.name==='乔木6'?1.32:q.name==='乔木2'?.81:1.
    mat.makeRotationY(x*1.743).scale(scale.set(ratio*s,s,ratio*s))
    mat.setPosition(x,z< -64?.335:ground(x,z)-.018,z).toArray(rows,16*q.count)
    q.count++
   }
   q.instanceMatrix=new T.InstancedBufferAttribute(rows,16)
   changed=true
  }
  if(changed){
   q.instanceMatrix.needsUpdate=true
   q.computeBoundingSphere()
   if(q.boundingBox)q.computeBoundingBox()
  }
 }
 if(nav){
  const level=nav.level,obstacle=nav.obstacle
  // Clear only the old footprints in the open plaza. Keep the original
  // library wall and the commemorative stone untouched.
  const sample=(x,z,read,clear,held)=>{
   if(x<204||x>261||z< -75.3||z> -39)return read(x,z)
   if(bedDepth(x,z)>=-.022)return held
   for(const [u,v] of solid){
    const d=(x-u)**2+(z-v)**2
    if(d<.111)return held
   }
   if(Math.abs(z+52)<1&&(Math.abs(x-229)<1||Math.abs(x-248)<1)||
      Math.abs(z+60)<1.07&&(Math.abs(x-251)<1.04||Math.abs(x-260)<1.04)||
      z> -64.77&&Math.abs(z+63.711)<1.06&&Math.abs(x-239.254)<1.05)return clear
   return read(x,z)
  }
  nav.level=(x,z)=>sample(x,z,level,101,0)
  nav.obstacle=(x,z)=>sample(x,z,obstacle,0,1)
 }
}

// Vertex colours carry the individual stones, the last component is a
// material selector. Both sides of every riser are joined to the same knots.
function batch(){
 const p=[],rgb=[],id=[],ii=[],temp=new T.Color()
 function quad(a,b,c,d,color,kind=0){
  const n=p.length/3
  temp.set(color)
  for(const v of (c===d?[a,b,c]:[a,b,c,d])){p.push(...v);rgb.push(temp.r,temp.g,temp.b);id.push(kind)}
  ii.push(n,n+1,n+2);if(c!==d)ii.push(n,n+2,n+3)
 }
 function block(x,y,z,w,h,d,c,kind=0){
  const a=x-w/2,b=x+w/2,u=z-d/2,v=z+d/2,t=y+h
  quad([a,y,v],[b,y,v],[b,t,v],[a,t,v],c,kind)
  quad([b,y,u],[a,y,u],[a,t,u],[b,t,u],c,kind)
  quad([a,y,u],[a,y,v],[a,t,v],[a,t,u],c,kind)
  quad([b,y,v],[b,y,u],[b,t,u],[b,t,v],c,kind)
  quad([a,t,v],[b,t,v],[b,t,u],[a,t,u],c,kind)
  quad([a,y,u],[b,y,u],[b,y,v],[a,y,v],c,kind)
 }
 function finish(name){
  const g=new T.BufferGeometry()
  for(const [key,data,size] of [['position',p,3],['color',rgb,3],['finish34',id,1]])g.setAttribute(key,new T.Float32BufferAttribute(data,size))
  g.setIndex(ii);g.computeVertexNormals()
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.79,side:T.DoubleSide})
  m.onBeforeCompile=s=>{
   const both='varying float f34;varying vec3 w34;\n'
   s.vertexShader=both+'attribute float finish34;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    f34=finish34;w34=(modelMatrix*vec4(position,1.)).xyz;
   `)
   s.fragmentShader=both+`float rnd34(vec2 v){
     vec3 p=fract(v.xyx*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);
     return fract((p.x+p.y)*p.z);
   }
   `+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 a34=w34.xz+vec2(0.,w34.y*.863);
    float pix34=max(.0001,max(length(dFdx(a34)),length(dFdy(a34))));
    float grit34=(rnd34(floor(a34*75.))-.5)*(1.-smoothstep(.008,.046,pix34));
    float stone34=(rnd34(floor(a34*15.))-.5)*(1.-smoothstep(.03,.15,pix34));
    if(f34>.5&&f34<1.5){
     vec2 p34=a34/vec2(.911,.459);
     p34.x+=.5*mod(floor(p34.y),2.);
     vec2 edge34=(.5-abs(fract(p34)-.5))*vec2(.911,.459);
     float aa34=clamp(.5*pix34,.001,.046);
     float joint34=(1.-smoothstep(.0038-aa34,.0038+aa34,min(edge34.x,edge34.y)))*min(1.,.0038/aa34);
     diffuseColor.rgb*=.928+.144*rnd34(floor(p34))-.426*joint34+.211*grit34+.063*stone34;
    }else if(f34>1.5&&f34<2.5){
     float turf34=rnd34(floor(a34*5.))-.5;
     diffuseColor.rgb*=1.+.31*turf34+.59*stone34+.85*grit34+.082*sin(dot(a34,vec2(.98,2.14)));
    }else diffuseColor.rgb*=1.+.093*grit34+.042*stone34;
   `).replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    if(f34>2.5)roughnessFactor=.316;
   `).replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    if(f34>3.5)totalEmissiveRadiance+=vec3(.155,.144,.119);
   `)
  }
  const mesh=new T.Mesh(g,m)
  mesh.name=name;mesh.castShadow=mesh.receiveShadow=true
  return mesh
 }
 return {block,quad,finish}
}


// One lit material for masonry, metal, turf and the open lattice lamps.
// position is already in campus coordinates; the parent's district transform
// moves the entire batch, leaving paving, joints and light pools registered.
function shadeCourt(mesh,period){
 const geo=mesh.geometry,xyz=geo.getAttribute('position'),pool=new Float32Array(xyz.count)
 for(let i=0;i<xyz.count;i++){
  const x=xyz.getX(i),z=xyz.getZ(i)
  let d=100
  for(const [u,v] of lamps)d=Math.min(d,(x-u)**2+(z-v)**2)
  pool[i]=Math.max(0,1/(1+1.14*d)-.054)
 }
 geo.setAttribute('pool34',new T.BufferAttribute(pool,1))
 mesh.material.customProgramCacheKey=()=>'siminStair35'
 mesh.material.onBeforeCompile=s=>{
  s.uniforms.period34=period
  const common='varying vec3 w34; varying vec3 state34;\n'
  s.vertexShader=common+'attribute float finish34,pool34;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   w34=position;state34=vec3(finish34,normal.y,pool34);
  `)
  s.fragmentShader=common+`
   uniform float period34;
   float hash34(vec2 v){
    vec3 q=fract(v.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
   }
   float mottling34(vec2 uv){
    vec2 v=floor(uv),b=fract(uv);b*=b*(3.-2.*b);
    return mix(mix(hash34(v),hash34(v+vec2(1.,0.)),b.x),
               mix(hash34(v+vec2(0.,1.)),hash34(v+1.),b.x),b.y);
   }
  `+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float mat34=state34.x;
   float cold34=step(2.5,period34);
   float dim34=period34>1.5&&period34<2.5?1.:period34>.5&&period34<1.5?.18:.0;
   float flat34=smoothstep(.4,.93,abs(state34.y));
   vec2 uv34=w34.xz+(1.-flat34)*w34.y*vec2(.589,.813);
   float pixel34=max(.0004,max(length(dFdx(uv34)),length(dFdy(uv34))));
   float aa34=clamp(.49*pixel34,.0007,.07);
   float fine34=1.-smoothstep(.008,.053,pixel34);
   vec2 cell34a=mat2(.86,.51,-.51,.86)*uv34;
   vec2 face34=floor(cell34a*173.);
   float grain34=(hash34(face34)-.5)*fine34;
   float chip34=(mottling34(cell34a*63.7)-.5)*(1.-smoothstep(.016,.074,pixel34));
   float wear34=mottling34(uv34*1.521)-.5;
   float split34=0.,shine34=.743;
   float pool34v=state34.z;
   float accumulate34=.6;
   if(mat34>5.5&&mat34<6.5){
    ${contour34('w34')}
    float slope34=2.*curve34*dx34+3.*${bend}*east34*east34;
    float rim34=toe34-(2.31+.85*clamp((w34.x-232.)/23.,0.,1.))*length(vec2(1.,slope34));
    float side34=min(min(w34.x-203.04,252.38-w34.x),abs(dx34)-3.64);
    float zone34=min(rim34-.64,-39.48-w34.z);
    vec2 e34=vec2(side34,zone34)-.56;
    float edge34=.56-length(min(e34,vec2(0.)))+max(0.,min(e34.x,e34.y));
    mat34=1.;
    diffuseColor.rgb=vec3(.341,.327,.299);
    if(edge34>-.191){
     mat34=0.;
     diffuseColor.rgb=vec3(.206,.198,.179)*(1.-.321*(1.-smoothstep(.001,.016,abs(edge34+.162))));
    }
    if(edge34>0.){
     mat34=2.;
     diffuseColor.rgb=mix(vec3(.093,.144,.029),vec3(.151,.178,.047),wear34+.5)
       *(1.-.421*(1.-smoothstep(0.,.264,edge34)));
    }
   }
   if(mat34<1.5){
    if(mat34>.5){
     vec2 slab34=vec2(.936,.468);
     vec2 cell34=uv34/slab34;
     cell34.x+=.5*mod(floor(cell34.y),2.);
     vec2 margin34=(.5-abs(fract(cell34)-.5))*slab34;
     float seam34=min(margin34.x,margin34.y)+.0011*grain34;
     split34=(1.-smoothstep(.0032-aa34,.0032+aa34,seam34))*min(1.,.0032/aa34);
     float salt34=hash34(floor(cell34))-.5;
     diffuseColor.rgb*=1.+vec3(.148,.131,.12)*salt34-.524*split34;
     shine34+=.101*salt34+.093*split34;
    }
    diffuseColor.rgb*=1.+.24*grain34+.116*chip34+.114*wear34;
    shine34+=.176*grain34+.104*chip34;
   }else if(mat34<2.5){
    float straw34=(mottling34(uv34*vec2(87.,25.))-.5)*fine34;
    diffuseColor.rgb*=1.+.34*wear34+.61*grain34+.39*chip34+.24*(mottling34(uv34*7.43)-.5)+.52*straw34;
    shine34=.949;accumulate34=.935;
   }else if(mat34<4.5){
    shine34=.317+.098*grain34;accumulate34=.66;
   }else if(mat34<5.5){
    diffuseColor.rgb*=1.+.302*grain34+.154*chip34+.095*wear34;
    shine34=.657+.138*grain34+.089*wear34;
    accumulate34=.476;
   }else{
    shine34=.914;accumulate34=.881;
   }
   if(cold34>.5){
    float cover34=clamp(accumulate34+.342*wear34+.234*chip34+.101*grain34,.0,.978)*flat34;
    if(mat34>6.5)cover34=.81;
    vec3 snow34=vec3(.722,.784,.857)*(.911+.129*grain34+.094*wear34);
    diffuseColor.rgb=mix(diffuseColor.rgb,snow34,cover34);
    shine34=mix(shine34,.892,cover34);
   }
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=clamp(shine34,.221,.973);
  `).replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   vec2 noise34=vec2(grain34,(hash34(face34+13.87)-.5)*fine34);
   float magnitude34=mat34<1.5?.089:mat34<2.5?.18:mat34>4.5?.072:.011;
   normal=normalize(normal+mat3(viewMatrix)*vec3(noise34.x,0.,noise34.y)*magnitude34);
  `).replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   if(mat34>3.5&&mat34<4.5)totalEmissiveRadiance+=vec3(1.,.742,.372)*(.028+2.061*dim34);
   else totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.69,.39)*pool34v*.89*dim34;
  `)
 }
}

// A dark toe course, ash-grey fascia and pale coping follow the same two
// arcs. Soil caps the former rectangular edging but stays below the cap.
function eastBed({quad,block},random){
 const ring=[]
 function straight(x,z,nx,nz,n){
  const a=ring.at(-1)
  for(let j=1;j<=n;j++){
   const t=j/n
   ring.push([a[0]+(x-a[0])*t,a[1]+(z-a[1])*t,nx,nz])
  }
 }
 function arc(x,z,r,a,b,n){
  for(let i=1;i<=n;i++){
   const u=(a+(b-a)*i/n)*Math.PI/180,c=Math.cos(u),s=Math.sin(u)
   ring.push([x+r*c,z+r*s,-c,-s])
  }
 }
 ring.push([228.46,-69.93,1,1])
 straight(228.46,-65.95,1,0,5)
 arc(229.64,-65.95,1.18,180,90,10)
 straight(246.92,-64.77,0,-1,19)
 arc(246.92,-70.89,6.12,90,0,30)
 straight(253.04,-74.39,-1,0,4)
 arc(252.21,-74.39,.83,0,-90,6)
 straight(238.13,-75.22,.4142,1,16)
 straight(232.84,-69.93,.4142,1,9)
 straight(228.46,-69.93,1,1,5)
 const pt=(q,d,h)=>[q[0]+d*q[2],h,q[1]+d*q[3]]
 const center=[241,.35,-68]
 const sections=[
  [.015,.001,.015,.041,0x4a4642],[.015,.041,.0,.062,0x78726a],
  [.0,.062,.0,.287,0x746f69],[.0,.287,.009,.305,0x433e39],
  [.009,.305,-.027,.311,0x5c5650],[-.027,.311,-.027,.383,0x8f887d],
  [-.027,.383,-.013,.397,0xc3bbad],[-.013,.397,.277,.397,0xb5ada1],
  [.277,.397,.291,.383,0xc2bdb3],[.291,.383,.291,.35,0x52493a]
 ]
 const tint=new T.Color()
 for(let i=1;i<ring.length;i++){
  const a=ring[i-1],b=ring[i],l=Math.hypot(a[0]-b[0],a[1]-b[1])
  const cut=(l>.46||i%3===0)?.007/l:0
  const e=a.map((v,j)=>v*cut+b[j]*(1-cut)),tone=.935+.129*random()
  for(const [d,h,w,y,c] of sections){
   quad(pt(a,d,h),pt(e,d,h),pt(e,w,y),pt(a,w,y),tint.set(c).multiplyScalar(tone),5)
   if(cut)quad(pt(e,d,h),pt(b,d,h),pt(b,w,y),pt(e,w,y),0x4b4743,5)
  }
  quad(pt(a,.291,.35),pt(b,.291,.35),center,center,0x53402a,2)
 }
 // A restrained understory. Keep the paths and granite coping clear.
 for(let n=0;n<430;n++){
  const x=228.55+24.39*random(),z=-64.78-10.45*random()
  if(bedDepth(x,z)<.43)continue
  const w=.032+.092*random(),v=.029+.062*random()
  const c=[0x675d32,0x5b6527,0x83813d,0x504424][n%4]
  quad([x-w,.352,z],[x,.353,z-v],[x+w,.352,z],[x,.366,z+v],c,7)
 }
 // Low square landscape lights also occur in the planter on the ground photo.
 for(const x of [231.53,238.91,245.96])gardenLight({block,quad},x,.35,-65.46,.777)
}

function gardenLight({block,quad},x,y,z,k=1){
 const piece=(u,v,w,a,b,c,ink,t=3)=>block(x+k*u,y+k*v,z+k*w,a*k,b*k,c*k,ink,t)
 piece(0,-.074,0,.482,.111,.482,0x5a5450,0)
 piece(0,.036,0,.397,.039,.397,0x1e2120)
 piece(0,.074,0,.339,.298,.339,0xc1b79e,4)
 piece(0,.371,0,.425,.044,.425,0x242524)
 piece(0,.415,0,.398,.014,.398,0x454642)
 for(const a of [-1,1])for(const b of [-1,1])piece(.189*a,.073,.189*b,.032,.301,.032,0x222524)
 // Four small chevrons on each face, backed by a recessed warm diffuser.
 for(let j=0;j<4;j++){
  const angle=j*Math.PI/2,c=Math.cos(angle),s=Math.sin(angle)
  const p=(u,v,d=.184)=>[x+k*(c*u-s*d),y+k*(.223+v),z+k*(s*u+c*d)]
  for(let t=0;t<4;t++){
   const u=Math.cos(t*Math.PI/2),v=Math.sin(t*Math.PI/2)
   const chevron=(a,b)=>p((u*a-v*b)*1.09,u*b+v*a)
   for(let i=0;i<6;i++){
    const d=.013+.049*i,l=-d/2,r=.148-d
    // Each successive vane turns at the diagonal of the inner frame.
    quad(chevron(l,l+d),chevron(r,.148),chevron(r-.021,.148),chevron(l-.0105,l+d+.0105),0x202321,3)
   }
  }
 }
}

function westSteps({block,quad}){
 // Retain the old west bed and hedge, adding the jointed cap at the front.
 for(let k=0;k<20;k++){
  const x=186.23+(k+.5)*.811
  block(x,.002,-64.934,.804,.273,.173,0x777168)
  block(x,.275,-64.955,.806,.063,.236,0xa6a095,5)
 }
 const steps=5
 for(const z of [-64.764,-57.567]){
  for(let j=0;j<5;j++){
   const x=189.19-(j+.5)*.49
   block(x,.006,z,.49,.141*(j+1),.227,0x736e67,5)
   block(x,.006+.141*(j+1),z,.484,.057,.246,0xbab4a5,5)
  }
 }
 const cuts=[-64.88,-64.64,...Array.from({length:15},(_,i)=>-64.64+6.95*(i+1)/15),-57.45]
 for(let i=1;i<cuts.length;i++){
  const z=cuts[i-1],Z=cuts[i]
  const p=(x,v,h)=>[x,.013+.141*h*westFade(v),v]
  for(let j=0;j<steps;j++){
   const x=189.19-j*.49,w=j+1
   quad(p(x,z,j),p(x,Z,j),p(x,Z,w-.055),p(x,z,w-.055),0x827c76,5)
   quad(p(x,z,w-.055),p(x,Z,w-.055),p(x-.013,Z,w),p(x-.013,z,w),0xc0b9ae,5)
   quad(p(x-.013,z,w),p(x-.013,Z,w),p(x-.49,Z,w),p(x-.49,z,w),0xb4afa5,5)
   quad(p(x-.064,z,w+.014),p(x-.064,Z,w+.014),p(x-.083,Z,w+.014),p(x-.083,z,w+.014),0x686562)
  }
  for(let u=0;u<6;u++){
   const x=186.74-3.98*u/6,X=x-3.98/6
   quad(p(x,z,5*(1-u/6)),p(x,Z,5*(1-u/6)),p(X,Z,5*(1-(u+1)/6)),p(X,z,5*(1-(u+1)/6)),0xb1aba1,1)
  }
 }
}

function raisedGardens({quad,block},random){
 // Narrow bare-earth watering rings sit flush with the inclined lawn.
 for(const [x,z] of [...saplings,...pines]){
  const center=[x,.021+ground(x,z),z]
  const outer=t=>{
   const a=t*Math.PI/9,r=.488+.035*Math.sin(a*3+x)+.027*Math.cos(a*5+z)
   const u=x+Math.cos(a)*r,v=z+Math.sin(a)*r
   return [u,.02+ground(u,v),v]
  }
  for(let j=0;j<18;j++)quad(outer(j),outer(j+1),center,center,0x49371e,2)
 }
 for(const [x,z] of lamps)gardenLight({quad,block},x,.015+ground(x,z),z)
 // Subtle low blades on both upper lawns. Their roots follow the actual
 // sloped surface rather than the flat campus height map.
 for(let k=0;k<3060;k++){
  const x=203.18+49.06*random(),z=-39.61-13.94*random()
  if(Math.abs(x-cx)<3.84||z<crest(x)+.87||saplings.some(([u,v])=>(u-x)**2+(v-z)**2<.27))continue
  const y=.012+ground(x,z)
  const shade=[0x828a39,0x718537,0x687634,0x859549,0x858840][k%5]
  const theta=6.283*random(),h=.022+.063*random(),u=Math.sin(theta),v=Math.cos(theta)
  for(let j=-1;j<=1;j++){
   const dx=.006*u+j*.006*v,dz=.006*v-j*.006*u
   const a=[x-dx,y,z-dz],b=[x+dx,y,z+dz],c=[x+h*(.31*u+.87*j*v),y+h*(1-.16*j*j),z+h*(.31*v-.87*j*u)]
   quad(a,b,c,c,shade,7)
  }
 }
}

export function southCourt(root,{period={value:0},nav}={}){
 courtPlanting(root,nav)
 let seed=0x12389
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const {block,quad,finish}=batch()
 const base=.015
 // A granite threshold and its two shallow, concentric steps.
 for(let i=0;i<64;i++){
  const a=cx-11.139+22.278*i/64,b=a+22.278/64
  for(let k=0;k<2;k++){
   const back=x=>k===0?-68.595:nose(x)-.51
   const front=x=>nose(x)+(k===0?-.51:0)
   const y=k===0?.166:.086
   quad([a,y,back(a)],[b,y,back(b)],[b,y,front(b)],[a,y,front(a)],0x96918c,1)
   quad([a,y,front(a)],[b,y,front(b)],[b,y-.083,front(b)],[a,y-.083,front(a)],0x575451)
   quad([a,y+.002,front(a)],[b,y+.002,front(b)],[b,y+.002,front(b)-.08],[a,y+.002,front(a)-.08],0xbeb7aa)
   if(i===0||i===63){
    const x=i===0?a:b
    quad([x,0,back(x)],[x,y,back(x)],[x,y,front(x)],[x,0,front(x)],0x655f57)
   }
  }
 }
 // The lower plaza stays flush with the vestibule. The upper approach
 // feathers into the existing pavement at both ends and the bus road.
 // Split the five risers into dressed blocks. The edge bevel and dark
 // non-slip inset are continuous strips, never coplanar overlays.
 const parts=196,stones=[0xb5b1ac,0xbcb6ae,0xb2ada4,0xb5b2aa,0xb7b2a8]
 for(let i=0;i<parts;i++){
  const x=201.65+(end-201.65)*i/parts,X=201.65+(end-201.65)*(i+1)/parts
  const point=(u,k,h)=>[u,base+.16*h*fade(u),toe(u)+k*run(u)]
  for(let j=0;j<5;j++){
   const h=j+1
   const seams=(i+2*(j%2))%4===0
   const stone=stones[(Math.floor((i+2*(j%2))/4)+j*3)%5]
   const strip=(a,b,d,e,c)=>{
    const p=point(x,j+a,j+b),q=point(X,j+a,j+b),r=point(X,j+d,j+e),s=point(x,j+d,j+e)
    if(seams){
     const t=.026,m=p.map((u,k)=>u+(q[k]-u)*t),n=s.map((u,k)=>u+(r[k]-u)*t)
     quad(p,m,n,s,0x67645e,5)
     quad(m,q,r,n,c,5)
    }else quad(p,q,r,s,c,5)
   }
   strip(0,0,0,.944,0x827d77)
   strip(0,.944,.024,1,0xd2cdc1)
   strip(.024,1,.127,1,0xc6c1b6)
   strip(.127,1,.164,1,0x76716a)
   strip(.164,1,1,1,stone)
   if([33,60,87,114,135,173].includes(i)&&j<4){
    // Small marker inserts follow the actual tangent of each course.
    const a=point(x,j,h),b=point(X,j,h)
    const badge=(t,d,v)=>[x+t*(X-x),a[1]-d,a[2]+t*(b[2]-a[2])-v]
    quad(badge(.12,.11,.005),badge(.88,.11,.005),badge(.88,.03,.005),badge(.12,.03,.005),0x44413c,3)
    quad(badge(.19,.083,.008),badge(.81,.083,.008),badge(.81,.053,.008),badge(.19,.053,.008),0xac9c79,4)
   }
  }
  for(let t=0;t<8;t++){
   const pt=(u,j)=>{const z=crest(u)+(curb-crest(u))*j/8;return [u,base+ground(u,z),z]}
   quad(pt(x,t),pt(X,t),pt(X,t+1),pt(x,t+1),0x858377,6)
  }
 }
 eastBed({block,quad},random)
 westSteps({quad,block})
 raisedGardens({block,quad},random)
 const mesh=finish('思民楼 · 弧形广场及踏步')
 shadeCourt(mesh,period)
 root.add(mesh)
}

export const courtMaterial=`
 if(place.x>181.8&&place.x<264.&&place.z> -75.5&&place.z< -38.15&&!water){
  ${contour34('place')}
  float w34=smoothstep(182.75,184.,place.x)*(1.-smoothstep(261.,264.,place.x));
  float north34=mix(-70.18,-75.49,smoothstep(242.,247.,place.x));
  w34*=smoothstep(north34,north34+.46,place.z)*(1.-smoothstep(-38.92,-38.18,place.z));
  // The path turns obliquely and returns along the rounded planter.
  vec2 corner34=place.xz-vec2(246.92,-70.89);
  vec2 arch34=max(corner34,vec2(0.));
  float d34=length(arch34)-6.12;
  float angle34=atan(arch34.x+.001,arch34.y+.001);
  float turn34=angle34*6.12+min(corner34.x,0.)-min(corner34.y,0.);
  float margin34=smoothstep(228.24,229.03,place.x);
  float course34=1.-smoothstep(1.39,2.19,d34);
  float court34=smoothstep(198.21,201.84,place.x)*(1.-smoothstep(245.,254.,place.x));
  float s34=0.,v34=0.;
  float j34=joint30(place.xz-vec2(215.35,-68.585),vec2(.936,.468),.5,.0036,px30,s34);
  float c34=joint30(vec2(turn34,d34),vec2(.676,.341),.5,.0038,px30,v34);
  j34=mix(j34,c34,margin34*course34);s34=mix(s34,v34,margin34*course34);
  vec4 fleck34=textureGrad(grain,vec3(place.xz*.641,0.),gx27*.641,gz27*.641);
  float tint34=hashRoom(floor(place.xz*123.))-.5;
  float chip34=(1.-smoothstep(.009,.046,px30))*tint34;
  float tone34=.985+.129*s34+.194*dust27*sharp27+.118*broad27+.22*chip34-.536*j34;
  float ribbon34=band30(abs(dx34)-11.71,.092,aa30)*smoothstep(-67.,-64.,place.z);
  float line34=band30(toe34+.523,.081,aa30)*smoothstep(201.,204.,place.x);
  float reveal34=margin34*band30(d34-1.372,.058,aa30);
  float shadow34=max(1.-smoothstep(.0,.586,abs(toe34)),margin34*(1.-smoothstep(.0,.672,d34)));
  float nose34=abs(place.z+61.8+.0168*dx34*dx34);
  shadow34=max(shadow34,(1.-smoothstep(10.93,11.25,abs(dx34)))*(1.-smoothstep(.0,.413,nose34)));
  vec3 paving34=mix(vec3(.352,.243,.182),vec3(.247,.241,.229),court34);
  paving34=mix(paving34,vec3(.278,.252,.214),margin34*course34);
  paving34=mix(paving34,vec3(.421,.404,.374),max(max(line34,ribbon34),reveal34));
  paving34*=tone34*(1.-.327*shadow34);
  diffuseColor.rgb=mix(diffuseColor.rgb,paving34,w34);
  // Suppress the old red brick normal map wherever the larger slabs cover it.
  microAO=mix(microAO,.967+.033*fleck34.a,w34);
  vec2 cell34=(place.xz-vec2(215.35,-68.585))/vec2(.936,.468);
  cell34.x+=.5*mod(floor(cell34.y),2.);
  vec2 local34=(fract(cell34)-.5)*vec2(.936,.468);
  vec2 sides34=vec2(.468,.234)-abs(local34);
  vec2 cut34=sides34.x<sides34.y?vec2(sign(local34.x),0.):vec2(0.,-sign(local34.y));
  vec2 bevel34=cut34*band30(min(sides34.x,sides34.y)-.006,.0026,max(.001,.48*px30))*.181
    *(1.-smoothstep(.003,.032,px30))*(1.-margin34*course34);
  bump=mix(bump,(fleck34.rg-.5)*.812+bevel34,w34);
  roughnessFactor=mix(roughnessFactor,.696+.154*dust27+.154*j34+.136*chip34,w34);
  rd30=mix(rd30,.32+.231*(1.-smoothstep(1.,4.,abs(dx34))),w34);
  sod30*=1.-w34;
  float opening34=exp(-.012*dx34*dx34-.063*(place.z+68.)*(place.z+68.));
  painted+=vec3(1.,.803,.579)*paving34*w34*opening34*(.34*night+.075*twilight);
 }
`

// Local +U runs left across the street-facing elevation. See the oblique
// photo on med.hit.edu.cn (September 2021), the 2023 university photo
// and the road-side view. The sizes below are estimated from that facade.
export function hitWing(root,nav,{period={value:0},blueHour={value:0},winter={value:0}}={}){
 const {block,quad,finish}=batch()
 const c=Math.cos(77.55*Math.PI/180),s=Math.sin(77.55*Math.PI/180)
 const pi=Math.PI
 let seed=77977
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 // The scarlet panels sit behind the stone frame, with three projecting
 // ribs. Give each rib a bright bevel, a return around the corner and a
 // recessed line underneath. Stop before the opening in the original wall.
 const left=8.076,right=16.691,red=0xe42529
 block((left+right)/2,.008,-1.824,right-left,7.288,.426,0x9d2022,5)
 block(8.136,.008,.181,.12,7.288,3.65,0xd12227,5)
 const bands=[.0,.872,2.126,4.746,7.303]
 for(let j=0;j<4;j++){
  const a=bands[j]+(j?.098:.039),h=bands[j+1]-(j<3?.091:.026)-a
  const n=12,w=(right-left)/n
  for(let i=0;i<n;i++){
   const tint=new T.Color(red).multiplyScalar(.978+.044*random())
   block(left+(i+.5)*w,a,-2.05,w-.003,h,.034,tint,5)
  }
  for(let i=0;i<6;i++)block(8.067,a,-1.71+i*.676,.023,h,.665,0xdb2528,5)
  if(!j)continue
  const r=bands[j]
  block(12.38,r-.093,-2.129,8.643,.184,.147,0xb11b20,5)
  block(12.38,r-.058,-2.209,8.647,.121,.036,0xe52a2b,5)
  block(12.38,r+.063,-2.183,8.647,.028,.082,0xff4745,5)
  block(8.009,r-.09,-.101,.111,.179,4.19,0xce2223,5)
  block(7.945,r-.056,-.101,.031,.113,4.19,0xe42d2e,5)
 }
 // A continuous sheet-metal shell around each glyph, with a recessed
 // translucent white face. H and T have uninterrupted outer contours.
 const low=.141,top=9.644,stem=.421
 const centers=[13.239,12.166,11.291,9.765]
 function glyph(poly){
  const edges=poly.map(([x,y],i)=>{
   const [a,b]=poly[(i+1)%poly.length]
   return [Math.sign(y-b),Math.sign(a-x)]
  })
  const ring=(d,z)=>poly.map(([x,y],i)=>{
   const a=edges[(i+poly.length-1)%poly.length],b=edges[i]
   return [x+d*(a[0]+b[0]),y+d*(a[1]+b[1]),z]
  })
  const fill=(pts,col,k)=>{
   const contour=pts.map(([x,y])=>new T.Vector2(x,y))
   for(const [a,b,c] of T.ShapeUtils.triangulateShape(contour,[])){
    if(k===4)quad(pts[a],pts[c],pts[b],pts[b],col,k)
    else quad(pts[a],pts[b],pts[c],pts[c],col,k)
   }
  }
  let a=ring(.018,-2.286)
  fill(a,0x4a5155,3)
  for(const [d,z,col] of [[0,-2.31,0x62676a],[0,-2.903,0x565c60],[.008,-2.919,0xabb2b2],[.017,-2.922,0x787f80],[.026,-2.918,0x53585d]]){
   const b=ring(d,z)
   for(let i=0;i<a.length;i++){
    const j=(i+1)%a.length
    quad(a[i],b[i],b[j],a[j],col,3)
   }
   a=b
  }
  fill(a,0xdceaf1,4)
 }
 const [r,l,i,t]=centers,k=stem*.5,b=4.639,h=5.428
 glyph([[l-k,low],[l+k,low],[l+k,b],[r-k,b],[r-k,low],[r+k,low],[r+k,top],[r-k,top],[r-k,h],[l+k,h],[l+k,top],[l-k,top]])
 glyph([[i-k,low],[i+k,low],[i+k,top],[i-k,top]])
 glyph([[t-k,low],[t+k,low],[t+k,9.013],[t+.858,9.013],[t+.858,top],[t-.858,top],[t-.858,9.013],[t-k,9.013]])
 for(const u of centers){
  block(u,.025,-2.618,.623,.078,.871,0x605e57)
  block(u,.103,-2.61,.585,.038,.816,0x454a4c,3)
  for(const d of [-1,1]){
   block(u+.245*d,.141,-2.97,.048,.026,.054,0x868c8c,3)
   for(const level of [2.484,6.174,8.784]){
    block(u+.211*d,level,-2.594,.004,.008,.587,0x333d40,3)
    for(const z of [-2.83,-2.392])block(u+.214*d,level+.024,z,.006,.013,.014,0xa9adaf,3)
   }
  }
  for(const y of [7.817,9.246])block(u,y,-2.263,.261,.138,.079,0x414548,3)
 }
 // The 2023 photograph shows a narrow planted strip, confined to the
 // footprint of the red wing. Leave the foreground pavement uninterrupted.
 block(12.369,.024,-2.695,8.639,.06,1.224,0x41382e,8)
 block(12.369,.029,-3.313,8.639,.076,.025,0x5b544a,3)
 for(const u of [8.064,16.673])block(u,.029,-2.7,.029,.076,1.206,0x5a5650,3)
 for(let j=0;j<914;j++){
  const u=8.114+8.52*random(),v=-3.278+1.045*random()
  if(centers.some(x=>Math.abs(x-u)<.374)&&v> -3.145)continue
  const theta=random()*6.283,H=.064+.159*random(),L=.036+.073*random()
  for(let m=0;m<4;m++){
   const a=theta+m*1.571,x=Math.cos(a),z=Math.sin(a),w=.007+.011*random()
   const A=[u+w*z,.081,v-w*x],B=[u-w*z,.081,v+w*x]
   const height=H*(.71+.29*random())
   const C=[u+x*L*.265-w*z*.51,.083+height*.639,v+z*L*.265+w*x*.51]
   const D=[u+x*L*.265+w*z*.51,.083+height*.639,v+z*L*.265-w*x*.51]
   const E=[u+x*L,.083+height,v+z*L]
   const color=[0x546d26,0x779346,0x918439,0x607832][j%4]
   quad(A,B,C,D,color,9)
   quad(D,C,E,E,color,9)
  }
 }
 // Slim silver gate bars follow the existing closed short bay only.
 // Keep the open driveway, booth and central inscription exactly as built.
 for(let j=0;j<3;j++){
  const u=5.473+1.191*j
  block(u,.037,-1.466,.095,1.703,.097,0x495050,3)
  block(u,1.734,-1.466,.112,.042,.115,0x9ba09b,10)
  block(u,.04,-1.466,.142,.192,.155,0x434746,3)
  if(j===2)break
  for(const h of [.21,.364,1.514,1.665])block(u+.5955,h,-1.468,1.097,.049,.056,0x8c9292,10)
  for(let k=1;k<=10;k++)block(u+.024+k*.104,.256,-1.473,.021,1.409,.025,0x8b9394,10)
 }
 // Metric joints line up with the existing 1.26 m apron grid. The near
 // curb, traffic lanes, lettering wall and its planted ledge stay outside.
 const paving=(u,U,v,V,y,color,kind=7)=>{
  quad([u,y,v],[u,y,V],[U,y,V],[U,y,v],color,kind)
 }
 paving(6.356,18.045,-5.572,-2.22,.024,0xa39f96)
 paving(6.356,8.0,-2.22,-1.556,.024,0xa39f96)
 for(const [a,b,v] of [[6.356,18.045,-5.632],[6.356,18.045,-3.551]]){
  block((a+b)*.5,.022,v+.057,b-a,.008,.114,0x938e84,7)
  block((a+b)*.5,.025,v+.124,b-a,.006,.015,0x554f47,3)
 }
 block(6.432,.022,-3.895,.15,.009,3.357,0x9e9b90,7)
 const mesh=finish('和兴路校门 · 独立 HIT 字柱')
 mesh.position.set(405.212,0,-297.738);mesh.rotation.y=-77.55*pi/180
 shadeWing(mesh,period,blueHour,winter)
 root.add(mesh)
 const level=nav.level,obstacle=nav.obstacle
 function inside(x,z){
  const a=x-405.212,b=z+297.738,u=c*a+s*b,v=c*b-s*a
  return u>7.955&&u<16.699&&v> -3.336&&v< -1.57||u>7.917&&u<8.27&&v>=-1.57&&v<2.
 }
 nav.level=(x,z)=>inside(x,z)?0:level(x,z)
 nav.obstacle=(x,z)=>inside(x,z)?9.65:obstacle(x,z)
}

// The local positions hold the finishes fixed under the translated district.
// White lettering brightness at dusk is an estimate. No night exposure
// or lamp specifications are available from the daytime references.
function shadeWing(mesh,period,blueHour,winter){
 const m=mesh.material
 m.customProgramCacheKey=()=>'hexingWing35'
 m.onBeforeCompile=shader=>{
  shader.uniforms.late35=blueHour
  shader.uniforms.cold35=winter
  shader.uniforms.hour35=period
  const common='varying vec3 p35; varying float k35; varying vec3 n35;\n'
  shader.vertexShader=common+'attribute float finish34;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   p35=position;n35=normal;k35=finish34;
  `)
  shader.fragmentShader=common+`
   uniform float late35,cold35,hour35;
   float hash35(vec2 v){
    vec3 p=fract(v.xyx*vec3(.1031,.103,.0973));
    p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z);
   }
   float mottled35(vec2 p){
    vec2 f=fract(p),q=floor(p);f*=f*(3.-2.*f);
    return mix(mix(hash35(q),hash35(q+vec2(1.,0.)),f.x),
               mix(hash35(q+vec2(0.,1.)),hash35(q+1.),f.x),f.y);
   }
  `+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float u35=p35.x,v35=p35.z,height35=p35.y;
   float dusk35=hour35>.5&&hour35<1.5?.135:.0;
   vec2 uv35=abs(n35.y)>.6?p35.xz:vec2(abs(n35.x)>.6?v35:u35,height35);
   float pixel35=max(.0001,max(length(dFdx(uv35)),length(dFdy(uv35))));
   float fine35=1.-smoothstep(.003,.054,pixel35);
   vec2 detail35=mat2(.82,.57,-.57,.82)*uv35;
   float speck35=(hash35(floor(detail35*231.))-.5)*fine35;
   float dust35=mottled35(detail35*2.187)-.5;
   float shine35=.736;
   float grain35=0.;
   float steel35=0.;
   float uplight35=0.;
   float snow35=smoothstep(.58,.973,abs(n35.y));
   float post35=min(min(abs(u35-13.239),abs(u35-12.166)),min(abs(u35-11.291),abs(u35-9.765)));
   float near35=1.-smoothstep(.18,1.13,post35);
   if(k35>6.5&&k35<7.5){
    vec2 tile35=(p35.xz-vec2(6.534,-10.778))/vec2(.63,.426);
    vec2 uvTile35=(fract(tile35)-.5)*vec2(.63,.426);
    vec2 edge35=vec2(.315,.213)-abs(uvTile35);
    float line35=min(edge35.x,edge35.y)+.00127*speck35;
    float aa35=clamp(.448*pixel35,.00066,.035);
    float cut35=(1.-smoothstep(.00236-aa35,.00236+aa35,line35))*min(1.,.00236/aa35);
    float bevel35=1.-smoothstep(.001,.004+aa35,abs(line35-.0055));
    float slab35=(hash35(floor(tile35))-.5)*(1.-smoothstep(.1,.49,pixel35));
    float chips35=mottled35(uv35*82.62)-.5;
    float margin35=1.-smoothstep(-4.72,-3.23,v35);
    float shadow35=(1.-margin35)*smoothstep(7.533,8.11,u35)*(1.-smoothstep(16.71,17.51,u35));
    diffuseColor.rgb*=1.+slab35*vec3(.136,.15,.178)+.134*dust35+.197*speck35+.169*chips35
      -.68*cut35+.083*bevel35*fine35;
    diffuseColor.rgb*=1.-shadow35*.313;
    shine35=.707+.108*slab35+.112*cut35+.169*speck35;
    grain35=.072;
    uplight35=(1.-smoothstep(-6.33,-3.,v35))*.012+shadow35*(.167+.323*near35);
    snow35*=.59+.173*dust35;
   }else if(k35>4.5&&k35<5.5){
    // Baked enamel red, with dark returns and a soft contact strip.
    float shade35=1.-.431*(1.-smoothstep(.041,.563,height35))
      -.362*smoothstep(6.41,7.364,height35)-.216*near35;
    float pitch35=(16.691-8.076)/12.;
    float seam35=(.5-abs(fract((u35-8.076)/pitch35)-.5))*pitch35;
    float aa35=clamp(.48*pixel35,.00084,.028);
    float line35=(1.-smoothstep(.0051-aa35,.0051+aa35,seam35))*min(1.,.0051/aa35);
    float visible35=abs(v35+2.067)<.006?line35:.0;
    diffuseColor.rgb*=shade35*(1.+.039*speck35+.02*dust35-.314*visible35);
    shine35=.417+.063*dust35+.053*speck35;steel35=.102;
    uplight35=.064+.233*near35;
    snow35*=.77;
   }else if(k35>3.5&&k35<4.5){
    // The slight blue tint and satin highlight are visible even in full sun.
    float shade35=.79+.21*smoothstep(.08,1.212,height35);
    diffuseColor.rgb*=shade35*(1.+.011*dust35+.017*speck35);
    shine35=.289+.027*dust35;
    steel35=.028;
   }else if((k35>2.5&&k35<3.5)||k35>9.5){
    float brushed35=hash35(floor(uv35*vec2(249.,2.7)))-.5;
    diffuseColor.rgb*=1.+.139*brushed35*fine35+.097*dust35+.041*speck35;
    shine35=.343+.124*brushed35*fine35;
    steel35=.548;
    uplight35=.109*near35;
   }else{
    diffuseColor.rgb*=1.+.238*speck35+.277*dust35;
    if(k35>8.5){
     snow35=.326;
     diffuseColor.rgb*=.473+.829*smoothstep(.085,.207,height35);
    }
   }
   if(cold35>.5){
    float cover35=clamp(snow35*(.876+.168*dust35+.194*speck35),0.,1.);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.692,.756,.851)*(.961+.114*speck35+.15*dust35),cover35);
    shine35=mix(shine35,.868,cover35);
    steel35*=1.-cover35;
   }
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=clamp(shine35,.223,.965);
  `).replace('#include <metalnessmap_fragment>',`
   #include <metalnessmap_fragment>
   metalnessFactor=steel35;
  `).replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   normal=normalize(normal+grain35*mat3(viewMatrix)*vec3(speck35,0.,speck35*.739));
  `).replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   vec3 ray35=reflect(-normalize(vViewPosition),normal);
   float sky35=.5+.5*dot(ray35,mat3(viewMatrix)[1]);
   float fres35=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
   vec3 env35=mix(vec3(.142,.119,.104),vec3(.513,.703,.928),smoothstep(.265,.683,sky35));
   env35*=1.-.762*late35;
   if(k35>3.5&&k35<4.5){
    float face35=.757+.243*smoothstep(.14,1.187,height35);
    totalEmissiveRadiance+=vec3(.757,.886,1.)*face35*(.208+.681*late35+dusk35)+.168*fres35*env35;
   }else{
    totalEmissiveRadiance+=diffuseColor.rgb*uplight35*(late35+.59*dusk35);
    if(steel35>.01)totalEmissiveRadiance+=env35*(.064+.35*fres35)*steel35;
    if(k35>2.5&&k35<3.5&&height35<7.74&&height35>.12&&v35< -2.26&&u35>8.){
     float close35=smoothstep(-2.934,-2.267,v35)*(1.-smoothstep(6.572,7.74,height35));
     totalEmissiveRadiance+=vec3(.104,.006,.003)*close35*.351;
    }
   }
  `)
 }
}
