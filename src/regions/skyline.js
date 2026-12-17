import * as T from 'three'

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
 const p=[],rgb=[],idx=[],color=new T.Color()
 const cx=(x+X)/2,cz=(z+Z)/2,sides=[[x,z],[x,Z],[X,Z],[X,z]],n=92
 const radii=[-.9,0,14,40,78,115,157,204,262,330,406,491,590,700,822,961,1120,1300,1500,1750,2000,2340,2720,3160,3700]
 for(const [j,r] of radii.entries())for(let s=0;s<4;s++)for(let i=0;i<n;i++){
   const t=i/n,[a,b]=sides[s],[c,d]=sides[(s+1)%4]
   const u=a+t*(c-a),v=b+t*(d-b)
   const x=cx+(u-cx)*(1+r/958),z=cz+(v-cz)*(1+r/958)
   const north=T.MathUtils.smoothstep(530-z,250,595),east=T.MathUtils.smoothstep(x,2350,2920)
   const range=.58+.22*Math.sin(.0064*x+.0037*z)+.115*Math.sin(.015*x-.009*z)+.054*Math.cos(.023*x+.019*z)+.024*rnd()
   const fade=T.MathUtils.smoothstep(r,0,337),outer=T.MathUtils.smoothstep(r,460,2150)
   const h=T.MathUtils.lerp(k.h(u,v),range*(115+194*north),fade*north)+
     (east*.58+1)*outer*range*220
   p.push(x,h-(j===0?6:.38),z)
   color.set(north>.5?'#527557':'#799351').multiplyScalar(.69+.19*rnd()+.25*range)
   rgb.push(color.r,color.g,color.b)
   if(j){
     const l=4*n,A=j*l+s*n+i,B=j*l+(s*n+i+1)%l
     idx.push(A-l,A,B,B,B-l,A-l)
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(idx);geo.computeVertexNormals()
 const obj=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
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
     const x=cx+(i-n/2+.5)*79,z=cz+(j-m/2+.5)*58
     if(Math.abs(x)<375&&Math.abs(z)<528||Math.abs(z-333)<39||Math.abs(z+344)<39)continue
     block(x,z,-.48,tall?14+Math.round(rnd()*15)*3.1:7+12*rnd(),34+22*rnd(),tall?14+8*rnd():22+12*rnd())
     if(Math.abs(x)<702&&Math.abs(z)<694){
       k.road([[x-31,z+22],[x+49,z+22]],6.8,'#80817a',.023)
       for(let l=-2;l<=2;l++)k.tree(x+l*12+rnd()*3,z-22,5+5*rnd(),rnd()<.3?'pine':'leaf')
     }
   }
 }
 finish()
}
