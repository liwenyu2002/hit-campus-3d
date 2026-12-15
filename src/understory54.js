import {boardwalkCurve53} from './boardwalk53.js'

// Survey coordinates of the lawns on either side of the service lane.
// Inset the turf contours by the reach of the outermost blade, including
// the curved pavement returns at the junction and the bridge approach.
function onTurf(x,z,r){
 const u=.9764845*(x-8)-.2155876*(z+111),v=.2155876*(x-8)+.9764845*(z+111)
 if(u<7+r||u>70-r||v<6+r||v>67-r)return false
 if(Math.abs(.23162*(x-100)+.97281*(z+86))<5.35+r)return false
 if(v<45)return !(u<11+r&&v>23-r||u>39-r&&v<12+r)
 return u<57-r||v>57.9+r
}

// Metre-scale templates. Each strip has a narrow base, a bent joint and a
// shared tip. Linear colour gradients darken the crown where blades overlap.
function specimen(T,kind,rand){
 const p=[],summer=[],fall=[],index=[]
 let radius=0
 function point(x,y,z,tone,green,dry){
  p.push(x,y,z)
  for(let k=0;k<3;k++){
   summer.push(green[k]*tone)
   fall.push(dry[k]*tone)
  }
  radius=Math.max(radius,Math.hypot(x,z))
 }
 function strip(a,x,z,rows,green,dry){
  const c=Math.cos(a),s=Math.sin(a)
  for(let j=0;j<rows.length;j++){
   const [d,y,w,tone]=rows[j],k=p.length/3
   if(j&&rows[j-1][2])index.push(k-2,k-1,k)
   if(j&&w)index.push(k,k-1,k+1)
   if(w){
    point(x+c*d+s*w,y,z+s*d-c*w,tone*.83,green,dry)
    point(x+c*d-s*w,y,z+s*d+c*w,tone,green,dry)
   }else point(x+c*d,y,z+s*d,tone,green,dry)
  }
 }
 if(kind==='grass'){
  for(let j=0;j<12;j++){
   const a=j*2.39996+rand()*.45,t=j/12,d=.039+.17*t,h=.334-.19*t+.075*rand()
   const w=.004+.005*rand(),x=.031*Math.cos(a),z=.031*Math.sin(a)
   const blade=[.116+.066*rand(),.202+.083*rand(),.041]
   const straw=[.256+.18*rand(),.19+.078*rand(),.062]
   const base=[0,-.013,w,.27],tip=[d,h*(1-.28*t),0,1.26]
   strip(a,x,z,j<8?[base,[.28*d,h*.74,w*.75,.94],tip]:[base,tip],blade,straw)
  }
  // A single fine seed spike above the outer, drooping leaves.
  strip(.7,0,0,[[0,-.01,.003,.4],[.024,.28,.0024,.92],[.05,.362,.002,1],
   [.059,.399,.007,1.25],[.088,.464,0,1.46]],[.222,.247,.086],[.45,.319,.136])
 }else if(kind==='fern'){
  // Each pair of pinnae follows the arch of its own frond. Broader
  // leaflets at mid-stem curl down and taper towards the growing tip.
  for(let j=0;j<5;j++){
   const a=j*2.39996+.36*rand(),c=Math.cos(a),s=Math.sin(a)
   const len=.21+.177*rand(),h=.18+.115*rand()
   const blade=[.048+.036*rand(),.142+.083*rand(),.026]
   const dry=[.122+.154*rand(),.131+.063*rand(),.034]
   const stem=[0,.25,.5,.75,1].map(f=>[len*f,h*f*(3.28-2.66*f)-.009,.005-.003*f,.42+f])
   strip(a,0,0,stem,blade,dry)
   for(let b=0;b<6;b++)for(const side of [-1,1]){
    const f=.24+.123*b+.019*side,l=.088*Math.sin(2.94*f)*(.81+.24*rand())
    const w=l*.17,tilt=a+side*(1.17-.44*f),light=.64+.46*f+.12*rand()
    const m=Math.floor(f*4),y=T.MathUtils.lerp(stem[m][1],stem[m+1][1],f*4-m)
    strip(tilt,c*f*len,s*f*len,[[0,y,0,.67*light],
     [l*.42,y+.006,w,light],[l,y-.009,0,1.24*light]],blade,dry)
   }
  }
 }else{
  // A forked twig, shed needles and two curled leaves resting on the thatch.
  const bark=[.104,.056,.027]
  strip(0,-.14,0,[[0,.013,.008,.65],[.145,.024,.006,1],[.32,.014,0,.92]],bark,bark)
  strip(-.74,.005,0,[[0,.024,.005,.78],[.109,.035,0,1]],bark,bark)
  for(let j=0;j<14;j++){
   const a=rand()*6.283,x=rand()*.52-.26,z=rand()*.38-.19
   strip(a,x,z,[[0,.015,.0024,.68],[.036+rand()*.034,.023,0,1.14]],
    [.138,.094,.038],[.39,.19,.032])
  }
  for(const [a,x,z] of [[.9,-.08,.04],[-.61,.12,-.097]]){
   strip(a,x,z,[[0,.018,.003,.73],[.036,.013,.023,.99],[.072,.022,.017,1.12],[.098,.041,0,.81]],
    [.165,.095,.037],a<0?[.47,.172,.028]:[.588,.346,.046])
  }
 }
 const g=new T.BufferGeometry()
 for(const [name,data] of [['position',p],['color',summer],['dry54',fall]])
  g.setAttribute(name,new T.Float32BufferAttribute(data,3))
 g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere()
 return {g,radius}
}

export function understory54(T,root,i,winter={value:0},amber={value:0},surface){
 if(i!==2||root.userData.understory54)return
 const path=boardwalkCurve53(T),length=path.getLength()
 let seed=54731
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 mat.customProgramCacheKey=()=>'understory54'
 mat.onBeforeCompile=s=>{
  s.uniforms.snow54=winter;s.uniforms.fall54=amber
  s.vertexShader='uniform float snow54,fall54;attribute vec3 dry54;\n'+s.vertexShader
   .replace('#include <color_vertex>',`
    #include <color_vertex>
    float gold54=smoothstep(.03,.89,fall54);
    vColor.rgb=mix(vColor.rgb,dry54*instanceColor,gold54);
    vColor.rgb=mix(vColor.rgb,vec3(.57,.615,.654),snow54*.84);
   `)
   .replace('#include <begin_vertex>',`
    #include <begin_vertex>
    // Snow presses the fronds and litter beneath the surface. Only the
    // pale tips of the tallest stems remain above the winter ground.
    transformed.y=mix(position.y,.46*position.y-.188,snow54);
   `)
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`
   #include <normal_fragment_begin>
   normal=normalize(normal*faceDirection+mat3(viewMatrix)[1]*.54);
  `)
 }
 const lod=new T.LOD(),bed=new T.Group(),counts={}
 lod.name='科学园 · 松林地被'
 lod.position.copy(path.getPointAt(.44))
 for(const [kind,name,patches,reach] of [['grass','草穗',106,5.6],['fern','蕨丛',21,4.9],['litter','松针与落叶',77,3.8]]){
  const {g,radius}=specimen(T,kind,rand),rows=[]
  for(const side of [-1,1])for(let n=0;n<patches;n++){
   const center=2+rand()*83,depth=1.36+(reach-1.36)*rand()**1.7
   const count=1+Math.floor(rand()*(kind==='grass'?4:3))
   for(let j=0;j<count;j++){
    const d=(center+(rand()-.5)*2.8)/length
    const p=path.getPointAt(d),t=path.getTangentAt(d)
    const spread=depth+(rand()-.5)*1.32
    const w=.57+.65*rand(),h=w*(.78+.45*rand()),r=radius*w
    const x=p.x+side*spread*t.z,z=p.z-side*spread*t.x
    if(spread<1.07+r||!onTurf(x,z,r))continue
    const y=surface?surface(x,z,false):0
    if(!Number.isFinite(y))continue
    const matrix=new T.Matrix4().makeRotationY(rand()*Math.PI*2).scale(new T.Vector3(w,h,w))
    matrix.setPosition(x-lod.position.x,y,z-lod.position.z)
    const tint=new T.Color(.84+.29*rand(),.95+.13*rand(),.86+.25*rand()).multiplyScalar(.73+.42*rand())
    rows.push([matrix,tint])
   }
  }
  counts[kind]=rows.length
  if(!rows.length)continue
  const o=new T.InstancedMesh(g,mat,rows.length)
  o.name='科学园 · '+name;o.receiveShadow=true
  rows.forEach(([m,tint],k)=>{o.setMatrixAt(k,m);o.setColorAt(k,tint)})
  o.computeBoundingSphere();o.boundingSphere.radius+=20
  bed.add(o)
 }
 lod.addLevel(bed,0);lod.addLevel(new T.Group(),83,.08)
 root.add(lod);root.userData.understory54=counts
}
