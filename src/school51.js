import {yardTrees51} from './yard51.js'

// 西大直街 55–57 号。两座原商务学堂，依据 OSM 338082220 / 338082273。
// 2025-03-09 航拍核对沿街窗饰、金属屋面和小圆顶，背面开窗与标高为估计。
const east=[[-97,228],[-98,208],[-83,208],[-84,190],[-134,191],[-137,153],[-127,153],[-128,135],[-173,134],[-173,148],[-151,148],[-151,204],[-136,203],[-135,210],[-114,210],[-113,228]]
const west=[[-254,223],[-254,208],[-233,209],[-233,203],[-220,204],[-220,148],[-193,148],[-194,133],[-232,134],[-232,130],[-239,131],[-239,153],[-232,154],[-233,195],[-241,195],[-241,191],[-284,189],[-284,206],[-271,206],[-270,223]]

// Flight clearance includes the parapets and the narrow projections of the stairs.
export function schoolHeight51(i,x,z){
 if(i!==0||x< -289||x> -31||z<128||z>230)return 0
 // The low gatehouse, boundary and connecting hall are modelled by yard51.
 if(z<141){
  if(x>=-121&&x<=-105&&z<135)return 5.3
  if(z<130.5&&(x>=-289&&x< -239.9||x> -128.4&&x< -31.7))return 2.4
  if(z<135&&Math.abs(x+32.2)<.35)return 2.4
 }
 if(x< -286||x> -81)return 0
 const ring=x> -184?east:west
 let inside=false,near=false
 for(let j=0,k=ring.length-1;j<ring.length;k=j++){
  const [a,b]=ring[j],[c,d]=ring[k],u=c-a,v=d-b
  if((b>z)!==(d>z)&&x<a+(z-b)*u/v)inside=!inside
  const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v)))
  if((x-a-t*u)**2+(z-b-t*v)**2<.81)near=true
 }
 if(inside||near)return Math.abs(x+142.5)<3&&Math.abs(z-199)<3?16:14.8
 if(z<135&&Math.abs(x+127.8)<.35)return 2.4
 if(z>134&&z<141&&x>=-194&&x<=-173)return 4.1
 if(z>187.2&&z<191&&(Math.abs(x+111.1)<2.45||Math.abs(x+264.7)<2.45))return 5.2
 if(z>129&&z<135&&(Math.abs(x+196.1)<2.18||Math.abs(x+170.95)<2.18))return 1.6
 return 0
}

export function school51(THREE,root,i,nav,winter){
 if(i!==0)return
 const pos=[],rgb=[],uv=[],ix=[],paint=new THREE.Color()
 const gold=0xe6b359,shade=0xbc813a,cream=0xfff4d8,stone=0x796654,green=0x416565,roof=0x91a6b1
 const eaves=11.15
 function face(points,hue,kind=0){
  const k=pos.length/3
  paint.setHex(hue)
  for(let j=0;j<points.length;j++){
   const [x,y,z]=points[j]
   pos.push(x,y,z)
   rgb.push(paint.r,paint.g,paint.b)
   if(kind===1||kind===4)uv.push((kind===4?2:0)+(j===1||j===2?1:0),j>=2?1:0)
   else if(kind===5)uv.push(x,z-300)
   else if(kind>=2)uv.push(kind===2?x:z,-1)
   else uv.push(0,-2)
  }
  for(let j=2;j<points.length;j++)ix.push(k,k+j-1,k+j)
 }
 // Each wall has its own outward-facing frame, including the oblique end bays.
 function wall(a,b){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L
  const p=(x,y,t)=>[a[0]+dx*x-dz*t,y,a[1]+dz*x+dx*t]
  function panel(x,y,w,h,t,c,kind=0){
   const l=x-w/2,r=x+w/2
   face([p(l,y,t),p(r,y,t),p(r,y+h,t),p(l,y+h,t)],c,kind)
  }
  function ledge(x,y,w,h,t,c,back=0){
   const l=x-w/2,r=x+w/2,H=y+h
   const A=p(l,y,t),B=p(r,y,t),C=p(r,H,t),D=p(l,H,t)
   const E=p(l,y,back),F=p(r,y,back),G=p(r,H,back),I=p(l,H,back)
   face([A,B,C,D],c)
   face([B,F,G,C],c)
   face([E,A,D,I],c)
   face([D,C,G,I],c)
   face([E,F,B,A],c)
   if(back!==0)face([F,E,I,G],c)
  }
  return {L,p,panel,ledge}
 }
 function finial(x,z,H){
  const {ledge}=wall([x-1,z],[x+1,z])
  ledge(1,10.47,.72,H-10.47,.36,gold,-.36)
  ledge(1,H,.88,.18,.44,cream,-.44)
  ledge(1,H+.18,.62,.44,.31,cream,-.31)
  ledge(1,H+.62,.46,.19,.23,cream,-.23)
 }
 function facade(ring,j){
  const a=ring[j],b=ring[(j+1)%ring.length]
  const {L,p,panel,ledge}=wall(a,b)
  const street=j===7, eastSide=ring===east
  const inner=eastSide?j===10:j===4
  const end=eastSide?j===8:j===6
  const wing=eastSide?j===3:j===15
  const accent=street||inner||wing
  panel(L/2,-.35,L,eaves+.35,0,gold)
  ledge(L/2,-.27,L,.99,.12,stone)
  ledge(L/2,.72,L,.15,.18,0xb69770)
  ledge(L/2,10.31,L,.24,.16,shade)
  ledge(L/2,10.55,L,.34,.32,green)
  ledge(L/2,10.89,L,.85,.24,gold,-.24)
  ledge(L/2,11.74,L,.12,.28,0xc4ab88,-.28)
  if(L<5)return
  const start=end&&!eastSide?0:end?5:0
  const run=L-start-(end&&!eastSide?5:0)
  const count=street?(eastSide?11:9):Math.max(1,Math.round(run/(inner?4.6:4.3)))
  const pitch=run/count,main=street?(eastSide?7:3):Math.floor(count/2)
  for(let k=0;k<count;k++){
   const x=start+pitch*(k+.5)
   const ornate=street&&(k===main||k===0||k===count-1)
   const entry=street&&k===(eastSide?count-1:0)||wing&&k===main
   const w=Math.min(ornate?1.88:inner?2.51:2.22,pitch*.58)
   if(accent){
    if(k)ledge(x-pitch*.5,.9,inner?.62:.34,9.34,.14,inner?cream:shade)
    if(inner||street){
     panel(x,4.85,w+.12,.96,.072,cream)
     panel(x,4.86,w*.64,.94,.108,gold)
    }
   }
   for(let floor=0;floor<2;floor++){
    if(entry&&!floor){
     ledge(x,.78,2.87,3.91,.21,cream)
     panel(x,.83,2.44,3.62,.25,0x57352b)
     for(const sign of [-1,1]){
      const center=x+sign*.585
      panel(center,1.95,.93,1.95,.277,0x243744,1)
      panel(center,1.1,.84,.65,.278,0x895138)
     }
     if(wing){
      ledge(x,4.48,4.32,.26,1.96,green)
      ledge(x,4.74,4.4,.1,2.04,0x596564)
      for(const sign of [-1,1])ledge(x+1.52*sign,.12,.24,4.36,1.52,0x6c4b30,1.28)
     }else ledge(x,4.28,2.61,.46,.39,0x9d3024)
     for(let step=0;step<6;step++)ledge(x,step ? .04+step*.14 : -.19,3.85-step*.09,step ? .14 : .37,(wing?2.25:2.76)-.34*step,stone)
     continue
    }
    const y=1.36+4.51*floor,h=3.11+floor*.12
    const frame=inner?.3:.19
    // Recess shadow, sash and reveal are part of the same face. This avoids
    // overlapping dark and white layers when flying past a distant facade.
    const glass=[0x344955,0x48616e,0x3d5461,0x5b6c71][(k*7+j+floor)%4]
    panel(x,y-.12,w+frame*2,h+.31,.128,glass,4)
    if(accent)ledge(x,y-.2,w+.63,.16,.334,cream)
    else panel(x,y-.2,w+.55,.16,.222,cream)
    if(street&&floor&&!ornate)panel(x,9.34,w*.84,.53,.09,0x524b3b)
    if(ornate&&floor){
     const t=9.46
     ledge(x,t-.15,3.22,.16,.42,cream)
     face([p(x-1.68,t,.36),p(x+1.68,t,.36),p(x,t+.63,.36)],cream)
     face([p(x-1.22,t+.064,.39),p(x+1.22,t+.064,.39),p(x,t+.49,.39)],0xb7ad94)
     for(const s of [-1,1])ledge(x+s*1.39,7.1,.22,2.28,.22,cream)
     ledge(x,11.83,pitch*.94,.51,.23,gold,-.23)
     for(const s of [-1,1]){
      const [u,,v]=p(x+s*pitch*.432,0,0)
      finial(u,v,12.36)
     }
    }
   }
  }
  if(accent){
   for(let n=0;n<Math.floor(L/3.3);n++)panel((n+.5)*L/Math.floor(L/3.3),11.17,1.72,.22,.266,cream)
  }
 }
 // A strip of sloping sheet metal between each pair of perimeter chains.
 // Neighbouring roof pieces share eave vertices even at the indented returns.
 function hip(chain,spine,axis){
  const at=(q,h=eaves)=>[q[0],h,q[1]]
  const ridge=spine.map(p=>at(p,13.42))
  function tri(A,B,C){
   const n=(B[2]-A[2])*(C[0]-A[0])-(C[2]-A[2])*(B[0]-A[0])
   if(Math.abs(n)>.0001)face(n>0?[A,B,C]:[B,A,C],roof,axis)
  }
  for(let j=0;j<chain.length;j++){
   const [a,k]=chain[j],[b,l]=chain[(j+1)%chain.length]
   tri(at(a),at(b),ridge[k])
   if(k!==l)tri(at(b),ridge[l],ridge[k])
  }
 }
 for(const ring of [east,west])ring.forEach((_,j)=>facade(ring,j))
 const E=east,W=west,m=[-151,153],n=[-151,191],q=[-220,154]
 for(const [x,z] of [E[10],E[11],E[12],E[9],W[4],W[5],W[6],W[13]])finial(x,z,12.05)
 hip([[E[7],0],[E[8],1],[E[9],1],[E[10],0],[m,0],[E[5],0],[E[6],0]],[[-137,143],[-166,141]],2)
 hip([[E[5],0],[m,0],[n,1],[E[4],1]],[[-144,155],[-143,189]],3)
 hip([[E[4],0],[n,0],[E[11],0],[E[12],0],[E[13],0],[E[14],1],[E[1],1],[E[2],1],[E[3],1]],[[-134,198],[-92,199]],2)
 hip([[E[14],0],[E[15],1],[E[0],1],[E[1],0]],[[-106,210],[-105,220]],3)
 hip([[W[6],0],[W[7],0],[W[8],1],[W[9],1],[W[10],1],[W[11],1],[W[12],1],[q,1],[W[5],1]],[[-201,141],[-234,142]],2)
 hip([[W[12],0],[W[13],1],[W[3],1],[W[4],1],[q,0]],[[-226,156],[-226,201]],3)
 hip([[W[13],0],[W[14],0],[W[15],0],[W[16],1],[W[17],1],[W[18],1],[W[1],0],[W[2],0],[W[3],0]],[[-242,201],[-275,198]],2)
 hip([[W[1],0],[W[18],0],[W[19],1],[W[0],1]],[[-262,208.5],[-262,215]],3)
 // Low zinc cupola at the east return and capped chimney pots along the ridges.
 for(const [x,z] of [[-142,174],[-145,161],[-145,185],[-139,143],[-166,140],[-117,198],[-96,201],[-226,166],[-227,181],[-204,142],[-230,142],[-248,200],[-269,196]]){
  const {ledge}=wall([x-1,z],[x+1,z])
  ledge(1,11.94,.75,1.98,.39,0xb89971,-.39)
  ledge(1,13.92,.86,.14,.45,0x56463a,-.45)
  ledge(1,14.06,.65,.24,.33,0x695245,-.33)
 }
 const circle=(j,r,y)=>[-142.5+r*Math.cos(j*Math.PI/8),y,199+r*Math.sin(j*Math.PI/8)]
 const profile=[[1.85,11.68],[1.85,14.03],[2,14.06],[2,14.33],[1.8,14.36],[1.61,14.92],[1.19,15.33],[.65,15.58],[0,15.71]]
 for(let k=1;k<profile.length;k++)for(let j=0;j<16;j++){
  const p=profile[k-1],s=profile[k]
  const pts=[circle(j+1,...p),circle(j,...p),circle(j,...s)]
  if(s[0])pts.push(circle(j+1,...s))
  face(pts,k===1?gold:k<4?shade:green)
 }
 // The campus slab ends at z=136. The district below it is 14.6 cm lower.
 // Follow the south carriageway through its change of bearing, keeping a
 // clear shoulder beyond the outer paint. Split the curb at the gate.
 const curb=x=>117.6+(x+154.5)*(x< -154.5?.00214:.01505)
 const walk=.082,drive=-.098,edge=0x938f85,slab=0xb6b1a7
 function strip(a,b,z,Z,h,H,c,tiles=true){
  const at=(x,t,y)=>[x,y,typeof t==='function'?t(x):t]
  const A=at(a,z,h),B=at(a,Z,H),C=at(b,Z,H),D=at(b,z,h)
  face([A,B,C,D],c,tiles?5:0)
  if(tiles&&typeof z==='number'&&z>=129.35){
   face([A,at(a,z,-.18),at(a,Z,-.18),B],edge)
   face([D,C,at(b,Z,-.18),at(b,z,-.18)],edge)
  }
 }
 const cuts=[-288,-239,-206,-196,-171,-154.5,-120.8,-110.8,-79,-54,-32.2]
 for(let j=1;j<cuts.length;j++){
  const a=cuts[j-1],b=cuts[j],gate=a===-120.8
  const lip=gate?.023:walk
  strip(a,b,curb,curb,-.17,lip,edge,false)
  strip(a,b,curb,x=>curb(x)+.34,lip,lip,0xd3cbbc,false)
  strip(a,b,x=>curb(x)+.34,x=>curb(x)+1.55,lip,walk,gate?edge:slab)
  strip(a,b,x=>curb(x)+1.55,129.35,walk,walk,gate?0x9b948a:slab)
  strip(a,b,129.35,129.35,walk,-.18,edge,false)
 }
 // Two stair landings and the recessed lobby between the historic wings.
 strip(-202,-166,129.35,135,walk,walk,0xa69e90)
 strip(-119.5,-112.1,129.35,136.04,walk,walk,0x8e8b83)
 strip(-119.5,-112.1,136.04,137.75,walk,drive,0x8e8b83)
 strip(-119.5,-112.1,137.75,154.7,drive,drive,0x8e8b83)
 strip(-126.6,-102,154.7,158.9,drive,drive,slab)
 // Keep the walkways outside the five courts and the running track.
 strip(-119.5,-112.1,158.9,180.7,drive,drive,slab)
 strip(-119.5,-107.6,180.7,188.5,drive,drive,slab)
 strip(-269,-261,166,168,drive,drive,slab)
 strip(-280,-240,168,173,drive,drive,slab)
 strip(-269,-261,173,187.9,drive,drive,slab)
 strip(-219.9,-217.12,148,204,drive,drive,slab)
 strip(-153.88,-151.15,148,204,drive,drive,slab)
 strip(-217,-154,148,150.42,drive,drive,slab)
 // The street scene supplies both the trunks and crowns as coupled instances.
 // A stand-alone courtyard with proxy crowns needs its own tapered stems.
 for(const [x,z,s] of yardTrees51(i)){
  const onField=x>=-217&&x<=-154&&z>=150.5&&z<=238.5
  const top=z<=136?.037:onField?-.014:-.063
  const R=onField?.73:1.04
  const point=(k,r,y)=>[x+s*r*Math.cos(k*Math.PI/4),y,z+s*r*Math.sin(k*Math.PI/4)]
  for(let k=0;k<8;k++){
   face([[x,top+.018,z],point(k+1,R,top),point(k,R,top)],0x30271f)
   paint.setHex(onField?0x546144:0x797055)
   for(let j=rgb.length-6;j<rgb.length;j+=3)paint.toArray(rgb,j)
   face([point(k+1,R,-.18),point(k,R,-.18),point(k,R,top),point(k+1,R,top)],0x665d4e)
   if(!root.userData.city){
    face([point(k+1,.235,-.18),point(k,.235,-.18),
          point(k,.092,5.6*s),point(k+1,.092,5.6*s)],0x624b39)
   }
  }
 }
 const g=new THREE.BufferGeometry()
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3))
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
 g.setIndex(ix)
 g.computeVertexNormals()
 const mat=new THREE.MeshLambertMaterial({vertexColors:true})
 mat.name='附中 · 鹅黄粉墙与铁皮屋面'
 mat.onBeforeCompile=s=>{
  s.uniforms.winterSchool=winter
  s.vertexShader='varying vec2 schoolUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n schoolUV=uv;')
  s.fragmentShader='uniform float winterSchool; varying vec2 schoolUV;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 footprint=max(vec2(.001),fwidth(schoolUV));
    if(schoolUV.y>=0.){
      vec2 point=schoolUV-vec2(2.*step(1.5,schoolUV.x),0.);
      vec2 barDist=abs(point-vec2(.5,.708));
      vec2 bars=1.-smoothstep(vec2(.012),vec2(.012)+.68*footprint,barDist);
      vec2 visible=1.-smoothstep(vec2(.024),vec2(.136),footprint);
      diffuseColor.rgb*=.73+.47*point.y;
      float blind=step(.14,diffuseColor.g)*smoothstep(.59,.62,point.y);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.32,.24),.52*blind);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.034,.029,.023),max(bars.x*visible.x,bars.y*visible.y));
      if(schoolUV.x>1.5){
        vec2 edgeDist=abs(point-.5);
        vec2 blur=min(.21*vec2(1.),footprint*.54);
        vec2 frame=1.-smoothstep(vec2(.416,.445)-blur,vec2(.416,.445)+blur,edgeDist);
        vec2 glass=1.-smoothstep(vec2(.383,.42)-blur,vec2(.383,.42)+blur,edgeDist);
        diffuseColor.rgb=mix(vec3(.048,.039,.031),diffuseColor.rgb,glass.x*glass.y);
        diffuseColor.rgb=mix(vec3(.96,.901,.72),diffuseColor.rgb,frame.x*frame.y);
      }
    }else if(schoolUV.y< -3.){
      vec2 tile=schoolUV*vec2(1.25,2.);
      vec2 seam=abs(fract(tile+.5)-.5);
      vec2 aa=footprint*vec2(1.25,2.);
      vec2 line=(1.-smoothstep(vec2(.006),.008+.56*aa,seam))*(1.-smoothstep(vec2(.08),vec2(.52),aa));
      float stone=fract(dot(floor(tile),vec2(.3721,.8573)))-.5;
      diffuseColor.rgb*=1.-.28*max(line.x,line.y)+.076*stone*(1.-smoothstep(.2,.8,max(aa.x,aa.y)));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.69,.76),winterSchool*.67);
    }else if(schoolUV.y> -1.5){
      float seam=abs(fract(schoolUV.x*1.84)-.5);
      float line=(1.-smoothstep(.014,.055+footprint.x,seam))*(1.-smoothstep(.06,.35,footprint.x));
      diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.29*line),vec3(.65,.73,.8),winterSchool*.9);
    }`)
 }
 const mesh=new THREE.Mesh(g,mat)
 mesh.name='校外 · 哈工大附中 · 原商务学堂'
 mesh.castShadow=mesh.receiveShadow=true
 root.add(mesh)
}
