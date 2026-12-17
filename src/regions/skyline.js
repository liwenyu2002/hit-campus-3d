import * as T from 'three'
import {forestMap,treeLine,fringe} from './canopy.js'

// Scenery only, beyond the campus plans. Low-detail blocks use a single
// mipmapped facade, with no names, destinations or map footprints.
function neighbourhood(k,random){
 const p=[],uv=[],rgb=[],indices=[],tint=new T.Color()
 const tile=document.createElement('canvas'),c=tile.getContext('2d')
 tile.width=tile.height=256
 c.fillStyle='#eeeae4';c.fillRect(0,0,256,256)
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   const x=i*32,y=j*32
   c.fillStyle='#adaba5';c.fillRect(x,y,32,1)
   c.fillStyle='#344656';c.fillRect(x+4,y+6,24,18)
   c.fillStyle=['#536576','#8693a4','#596778','#97a4ad','#93a7b5'][Math.floor(random()*5)]
   c.fillRect(x+5,y+7,22,16)
   c.fillStyle='#cbcdcc';c.fillRect(x+15,y+6,2,18)
   c.fillStyle='#778383';c.fillRect(x+3,y+24,26,2)
 }
 const map=new T.CanvasTexture(tile)
 map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping
 function add(x,z,w,d,h,y,paint,bays=true){
   const f=[[x-w/2,z-d/2],[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2]]
   for(let j=0;j<5;j++){
     const n=p.length/3,roof=j===4
     tint.set(roof?'#a1a7aa':paint)
     const cells=Math.max(1,Math.round((j%2?w:d)/3.48))/8
     for(let i=0;i<4;i++){
       const high=i>1||roof,right=i===1||i===2
       const [u,v]=f[roof?i:(j+Number(right))%4]
       p.push(u,high?y+h:y,v)
       uv.push(right&&bays&&!roof?cells:0,high&&bays&&!roof?Math.max(1,Math.round(h/3.37))/8:0)
       const t=high?1:.53
       rgb.push(tint.r*t,tint.g*t,tint.b*t)
     }
     indices.push(n,n+1,n+2,n,n+2,n+3)
   }
 }
 function block(x,z,y,h,w,d){
   const color=['#c9bfaf','#e3dfd9','#c9d1da','#c4b8aa','#dddad1'][Math.floor(random()*5)]
   add(x,z,w,d,h+4,y-4,color)
   add(x-w*.19,z,w*.27,d*.51,2.7,y+h,'#a2a3a0',false)
   if(h>44)add(x+w*.33,z,w*.14,d+.92,h+3.4,y-2,'#acb7bd',false)
 }
 function finish(){
   const geo=new T.BufferGeometry()
   for(const [name,arr,size] of [['position',p,3],['uv',uv,2],['color',rgb,3]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,size))
   geo.setIndex(indices);geo.computeVertexNormals()
   const city=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,map}))
   city.name='城市背景 · 街坊天际线'
   k.mesh(city)
 }
 return {block,finish}
}

function hills(k,[x,z,X,Z],rnd){
 const p=[],rgb=[],uv=[],idx=[],color=new T.Color()
 const cx=(x+X)/2,cz=(z+Z)/2,sides=[[x,z],[x,Z],[X,Z],[X,z]],n=183
 const radii=[-.9,0,...Array.from({length:39},(_,i)=>(i+1)**1.37*5.2),...Array.from({length:48},(_,i)=>821+i*61)]
 for(const [j,r] of radii.entries())for(let s=0;s<4;s++)for(let i=0;i<n;i++){
   const t=i/n,[a,b]=sides[s],[c,d]=sides[(s+1)%4]
   const u=a+t*(c-a),v=b+t*(d-b)
   const x=cx+(u-cx)*(1+r/958),z=cz+(v-cz)*(1+r/958)
   const north=T.MathUtils.smoothstep(530-z,250,595),east=T.MathUtils.smoothstep(x,2350,2920)
   // Short wavelengths disappear before the sample pitch becomes too wide.
   const rough=1-T.MathUtils.smoothstep(r,296,1050)
   const far=.531+.121*Math.sin(.0036*x+.0022*z)+.072*Math.cos(.005*x-.0041*z)
   const near=.58+.22*Math.sin(.0064*x+.0037*z)+.115*Math.sin(.015*x-.009*z)+.054*Math.cos(.023*x+.019*z)
     +.034*Math.cos(.047*x-.027*z)+.014*Math.sin(.096*x+.047*z)+.011*rnd()
   const range=T.MathUtils.lerp(far,near,rough)
   const fade=T.MathUtils.smoothstep(r,0,337),outer=T.MathUtils.smoothstep(r,460,2150)
   const h=T.MathUtils.lerp(k.h(u,v),range*(90+138*north),fade*north)+
     (east*.37+1)*outer*range*126
   p.push(x,h-(j===0?6:.38),z)
   uv.push((x*.81+z*.59)/217,(z*.81-x*.59+h*.47)/217)
   color.set(north>.5?'#b8c5c6':'#d7d9bb').multiplyScalar(.65+.26*rnd()+.28*range)
   rgb.push(color.r,color.g,color.b)
   if(j){
     const l=4*n,A=j*l+s*n+i,B=j*l+(s*n+i+1)%l
     idx.push(A-l,A,B,B,B-l,A-l)
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx);geo.computeVertexNormals()
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:forestMap(rnd)})
 mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
     vec3 smallCrowns=texture2D(map,vMapUv).rgb;
     vec3 stands=texture2D(map,mat2(.31,.18,-.18,.31)*vMapUv).rgb;
     diffuseColor.rgb*=mix(smallCrowns,stands,.41)*vec3(1.13,1.14,1.45);
   `).replace('#include <fog_fragment>',`
     #include <fog_fragment>
     #ifdef USE_FOG
       gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,.13*smoothstep(220.,880.,1./gl_FragCoord.w));
     #endif
   `)
 }
 treeLine(k,p,idx,rnd)
 const obj=new T.Mesh(geo,mat)
 obj.name='大学城 · 远山'
 k.mesh(obj)
}

export function skyline(k,region){
 let state=3098
 const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 const {block,finish}=neighbourhood(k,rnd)
 if(region==='sz'){
   hills(k,[55.2,82.8,2060.8,1692.8],rnd)
   for(let i=-9;i<33;i++)for(let j=0;j<9;j++){
     if(rnd()<.29)continue
     const x=83*i+19*rnd(),z=1766+j*71+16*rnd()
     block(x,z,k.h(x,1692.8),22+rnd()**2*105,34+22*rnd(),18+9*rnd())
   }
   for(const side of [-1,1])for(let i=0;i<8;i++)for(let j=0;j<19;j++){
     if(rnd()<.29)continue
     const x=(side<0?-5:2126)+side*(76*i+13*rnd()),z=498+j*67+11*rnd()
     block(x,z,k.h(side<0?55:2061,z),22+rnd()**2*101,29+27*rnd(),21+9*rnd())
   }
 }else if(region==='sim'){
   // Industrial roofs, lower apartment rows, and distant urban clusters.
   for(const [cx,cz,n,m,tall] of [
     [-599,-242,4,4,0],[635,-174,4,5,0],[397,488,5,4,1],[-522,501,5,5,1],
     [-409,-642,6,4,0],[470,-691,5,4,0],[32,-1065,7,5,1],
     [-989,-88,5,7,1],[979,279,5,7,1],[139,941,9,6,1],[-865,915,4,6,0]
   ])for(let i=0;i<n;i++)for(let j=0;j<m;j++){
     if(rnd()<.25)continue
     const x=cx+(i-n/2+.5)*79+21*(rnd()-.5),z=cz+(j-m/2+.5)*58+17*(rnd()-.5)
     if(Math.abs(x)<375&&Math.abs(z)<528||Math.abs(z-333)<39||Math.abs(z+344)<39)continue
     block(x,z,-.48,tall?14+Math.round(rnd()*18)*3.1:6+15*rnd(),34+22*rnd(),tall?14+8*rnd():22+12*rnd())
     if(Math.abs(x)<702&&Math.abs(z)<694){
       k.road([[x-31,z+22],[x+49,z+22]],6.8,'#80817a',.023)
       for(let l=-2;l<=2;l++)k.tree(x+l*12+rnd()*3,z-22,5+5*rnd(),rnd()<.3?'pine':'leaf')
     }
   }
   fringe(k,rnd,[
    [-21,-475,333,52,927],[-375,-418,145,38,311],[302,-517,169,44,453],
    [103,-751,241,92,836],[-799,-242,62,384,754],[-592,-532,129,57,478],
    [379,600,319,87,713],[-283,622,327,76,659],[620,226,83,100,258],
    [-406,-258,119,38,305],[-520,296,49,205,296],[790,-102,72,322,541]
   ],(x,z)=>Math.abs(z+344)>20&&Math.abs(z-335)>19&&Math.abs(x+217)>12&&Math.abs(x-223)>15)
 }
 finish()
}
