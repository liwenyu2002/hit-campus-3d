// The two front banks share a map. Reserve its first rows for cut granite so
// the steps, curbs and the planted faces can use the same opaque draw.
function paving(T){
 const w=2048,h=416,rgba=new Uint8ClampedArray(w*h*4)
 let seed=2386
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const cells=Float32Array.from({length:4096},()=>random()-.5)
 const pitch=19,dx=pitch*Math.sqrt(.75)
 for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k+=4){
  const grain=(random()-.5)*25
  if(j<64){
   const t=195+grain+cells[(i>>3)+(j>>3)*256]*9-(i%144<2?38:0)
   rgba[k]=t+2;rgba[k+1]=t;rgba[k+2]=t-6;rgba[k+3]=255
   continue
  }
  // Locate the nearest cell on the staggered, flat-topped hexagonal grid.
  let col=Math.round(i/dx),x=i/dx-col
  let y=(j-64)/pitch-(col&1)*.5
  if(.75*Math.abs(x)+.5*Math.abs(y-Math.round(y))>.5){
   const side=x<0?-1:1
   x-=side;col+=side;y=(j-64)/pitch-(col&1)*.5
  }
  const row=Math.round(y),id=(col+row*149)&4095
  y-=row
  const d=Math.max(Math.abs(y),.75*Math.abs(x)+.5*Math.abs(y))
  const patch=cells[((col>>2)+83*(row>>2))&4095]
  const growth=cells[id]*.73+patch*.78+grain*.008
  const rim=.326+growth*.045
  if(d<rim){
   // Shade under the upper lip. A few pockets expose the soil underneath.
   const shadow=Math.max(0,d-rim+.10)*(165+240*y)
   const t=88+growth*39+grain*1.6-shadow
   rgba[k]=t+7;rgba[k+1]=t+(growth<-.38?0:24);rgba[k+2]=t-28
   rgba[k+3]=130+growth*78
  }else{
   const t=183+grain+cells[(id+161)&4095]*16+patch*9
     -(d>.477?30:0)-(d<rim+.05?18+86*y:0)
   rgba[k]=t+3;rgba[k+1]=t+4;rgba[k+2]=t-4;rgba[k+3]=255
  }
 }
 const map=new T.DataTexture(new Uint8Array(rgba.buffer),w,h)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 map.generateMipmaps=true;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.needsUpdate=true
 return map
}

// The original district mesh combines the steps, turf, raised parallel ribs
// and rails with the platform and unrelated furniture. Keep its front wall.
function clearFront(T,root){
 const plaza=root.children.find(o=>o.userData.label==='卧震苍穹广场'||o.name==='卧震苍穹广场')
 const g=plaza?.children.find(o=>o.material?.name==='建筑与景观')?.geometry
 if(!g?.index)return false
 const c=Math.cos(.94),s=Math.sin(.94),p=g.attributes.position,idx=g.index.array
 const mask=new Uint8Array(p.count),keep=[]
 for(let j=0;j<p.count;j++){
  const X=p.getX(j)-328,Z=p.getZ(j)+221,x=X*c-Z*s,z=X*s+Z*c
  if(Math.abs(x)>18.6||z<2.56||z>7.56)continue
  if(x>.85&&x<9.16&&z>6.63&&z<7.4)continue // back of the inscription plinth
  mask[j]=Math.abs(z-2.685)<.001?2:1
 }
 for(let j=0;j<idx.length;j+=3){
  const a=idx[j],b=idx[j+1],d=idx[j+2]
  if(mask[a]&&mask[b]&&mask[d]&&mask[a]+mask[b]+mask[d]!==6)continue
  keep.push(a,b,d)
 }
 if(keep.length===idx.length)return false
 g.setIndex(new T.BufferAttribute(new idx.constructor(keep),1))
 return true
}

export function terrace57(T,root,i,winter={value:0}){
 const name='卧震苍穹 · 植草护坡与正面石阶'
 if(i!==2||root.getObjectByName(name)||!clearFront(T,root))return
 const group=new T.Group()
 group.name=name;group.position.set(328,0,-221);group.rotation.y=.94;root.add(group)
 const pos=[],uv=[],color=[],index=[]
 function quad(a,b,c,d,tone,u0,u1,v0,v1){
  const k=pos.length/3
  pos.push(...a,...b,...c,...d)
  uv.push(u0,v0,u0,v1,u1,v1,u1,v0)
  for(let j=0;j<4;j++)color.push(tone,tone,tone)
  index.push(k,k+1,k+2,k,k+2,k+3)
 }
 function strip(l,r,y,z,h,end,tone,u=0){
  const t=(18+144*u)/2048
  quad([l,y,z],[l,h,end],[r,h,end],[r,y,z],tone,t,t+Math.min(.87,(r-l)*.122),.02,.13)
 }
 // Return the exposed ends down to the paving, including the sides facing
 // the steps. The top part of each cheek follows the handrail pitch.
 function curb(x,w,points){
  const l=x-w/2,r=x+w/2
  for(let j=1;j<points.length;j++){
   const [y,z]=points[j-1],[h,end]=points[j]
   strip(l,r,y,z,h,end,.99)
   for(const [a,b,d] of [[r,z,end],[l,end,z]]){
    const y0=a===r?y:h,y1=a===r?h:y
    quad([a,0,b],[a,y0,b],[a,y1,d],[a,0,d],.72,.05,.64,.01,.13)
   }
  }
  const [h,z]=points.at(-1)
  strip(l,r,h,z,0,z,.74)
  strip(l,r,2.15,2.685,points[0][0],2.685,.78)
 }
 for(const [l,r,u] of [[-18.415,-10.065,0],[-3.03,18.45,8.5]]){
  quad([l,2.15,2.685],[l,.074,7.39],[r,.074,7.39],[r,2.15,2.685],
   1,(u+.1)/30.3,(u+.1+r-l)/30.3,412/416,68/416)
  strip(l,r,.074,7.39,.074,7.48,.89)
  strip(l,r,.074,7.48,0,7.48,.68)
 }
 for(const x of [-18.495,18.53])curb(x,.16,[[2.19,2.685],[.112,7.48]])
 for(const x of [-9.985,-3.11])curb(x,.16,[[2.202,2.685],[2.202,3.16],[.124,7.48]])
 // Keep the twelve recorded walk heights and nosing positions. Extend the
 // upper tread to the landing and give each step a groove and a bevel.
 for(let k=0;k<12;k++){
  const y=(12-k)*.179,z=3.16+k*.37
  const tread=(a,b,c,d,tone)=>strip(-9.905,-3.19,a,b,c,d,tone,k%2?1.5:1)
  tread(k?y:2.15,k?z-.37:2.685,y,z-.086,.93)
  tread(y,z-.086,y,z-.065,.53)
  tread(y,z-.065,y,z-.012,1.03)
  tread(y,z-.012,y-.012,z,1.08)
  tread(y-.012,z,y-.043,z,.83)
  tread(y-.043,z,y-.179,z,.69)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.setIndex(index);g.computeVertexNormals()
 const stone=new T.MeshStandardMaterial({map:paving(T),vertexColors:true,roughness:.91})
 stone.customProgramCacheKey=()=>'terrace57'
 stone.onBeforeCompile=shader=>{
  shader.uniforms.snow57=winter
  shader.fragmentShader='uniform float snow57;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   float cover57 = vMapUv.y>.15 ? .46+.39*diffuseColor.a : .32;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.71,.76,.81),snow57*cover57);
   diffuseColor.a=1.;
  `)
 }
 const front=new T.Mesh(g,stone)
 front.castShadow=front.receiveShadow=true;group.add(front)

 // court41 supplies the major posts and the lower bar along the top edge.
 // Fill each bay independently, leaving the opening at the stair head clear.
 const bars=[]
 function bar(x,y,z,w,h,d,angle=0){bars.push([x,y,z,w,h,d,angle])}
 for(const [x,w,n] of [[-18.495,8.51,5],[-3.11,21.64,11]]){
  bar(x+w/2,3.09,2.64,w,.052,.052)
  const step=Math.round(w/n/.17)
  for(let j=1;j<n*step;j++)if(j%step)bar(x+w*j/(n*step),2.69,2.64,.022,.8,.022)
 }
 for(const x of [-9.985,-3.11]){
  const run=4.32,drop=2.078,angle=Math.atan2(drop,run)
  for(const [y,d] of [[3.09,.052],[2.29,.034]]){
   bar(x,y,2.90,d,d,.55)
   bar(x,y-drop/2,5.32,d,d,Math.hypot(run,drop)+.03,angle)
  }
  for(let k=1;k<3;k++)bar(x,2.69,2.64+k*.52/3,.022,.8,.022)
  for(let k=0;k<=24;k++){
   const post=k%8===0,w=post?.05:.022
   bar(x,(post?2.644:2.69)-drop*k/24,3.16+run*k/24,w,post?.896:.8,w)
  }
 }
 const rails=new T.InstancedMesh(new T.BoxGeometry(),
  new T.MeshStandardMaterial({color:0xb0b7bc,metalness:.37,roughness:.39}),bars.length)
 const m=new T.Object3D()
 bars.forEach(([x,y,z,w,h,d,angle],j)=>{
  m.position.set(x,y,z);m.rotation.x=angle;m.scale.set(w,h,d)
  m.updateMatrix();rails.setMatrixAt(j,m.matrix)
 })
 rails.castShadow=rails.receiveShadow=true;group.add(rails)
}
