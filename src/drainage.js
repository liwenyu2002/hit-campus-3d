import * as T from 'three'
import {secondEdge,outdatedEdge} from './secondRoads.js'
import fixtures from './data/drainage.json'

// Centimetres in the three local road grids, milliradians along the kerb.
// These are decorative, not locations of surveyed assets. Samples are set
// back from straight, level road edges, outside junctions and bridge ramps.
// Use one colour/relief atlas and one indexed draw per district.
function castings(){
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=384
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 const disk=(x,y,r,c)=>{
  ctx.fillStyle=c
  ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill()
 }
 const bar=(x,y,w,h,r,c)=>{
  ctx.fillStyle=c
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
 }
 const rim=['#282621','#756e62','#48423c','#706961','#292521','#121417','#736f65','#504f4c']
 for(let k=0;k<8;k++){
  const r=[190,187,181,169,164,160,154,149][k]
  disk(192,192,r,rim[k])
  bar(576-r,192-r,r*2,r*2,16,rim[k])
 }
 ctx.save()
 ctx.translate(192,192)
 const relief=(x,y,w,h)=>{
  bar(x-w/2,y-h*.5+2,w+1,h,2,'#302e2b')
  bar(x-w/2,y-h*.5,w,h,2,'#827e77')
  bar(x-w/2,y-h*.5,w,2,1,'#a19a90')
 }
 for(let k=0;k<2;k++){
  ctx.save();ctx.rotate((k-.5)*Math.PI*.5)
  for(let x=-6;x<=6;x++)for(let z=-6;z<=6;z++){
   const u=x*23+11*k,v=z*23+11*k,d=Math.hypot(u,v)
   if(d>56&&d<139)relief(u,v,18,5.8)
  }
  ctx.restore()
 }
 for(const [r,c] of [[55,'#222121'],[52,'#87837b'],[48,'#464646']])disk(0,0,r,c)
 ctx.font='bold 58px CampusSans,CampusSong,"PingFang SC","Microsoft YaHei",sans-serif'
 ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.fillStyle='#25231e';ctx.fillText('雨',0,5)
 ctx.fillStyle='#959087';ctx.fillText('雨',0,1)
 for(const x of [-123,123]){
  bar(x-11,-23,22,46,8,'#6a655e');bar(x-8,-21,16,40,7,'#17181a')
 }
 ctx.restore()
 for(let j=0;j<12;j++){
  const x=434+j*24.06
  for(const y of [48,201]){
   bar(x-1,y-1,19,138,7,'#867d6e')
   bar(x,y,17,134,6,'#292623')
   bar(x+1,y+5,14,122,5,'#090b0c')
  }
 }
 for(const x of [409,743])for(const y of [34,350]){
  disk(x,y,8,'#27241f');disk(x,y,6,'#8c867c');bar(x-4,y-1,8,3,1,'#363531')
 }
 const pixels=ctx.getImageData(0,0,768,384),a=pixels.data
 // Casting pits and oxidised speckles. A fixed seed keeps the asset stable.
 let seed=71124
 for(let k=0;k<a.length;k+=4){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const r=seed/4294967296
  const d=(r-.5)*31
  a[k]+=d+(r>.946?13:0);a[k+1]+=d;a[k+2]+=d-(r>.946?14:0)
 }
 ctx.putImageData(pixels,0,0)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}
export function drainage(i){
 const map=castings()
 const mat=new T.MeshStandardMaterial({
  map,bumpMap:map,bumpScale:.007,roughness:.684,metalness:.27,
  vertexColors:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
 })
 const pos=[],uv=[],rgb=[],ix=[]
 // Build the annular joint, cast lip, recess and face with separate slopes.
 for(const [X,Z,A,slot] of fixtures[i]){
  const a=.001*A,x=X*.01,z=Z*.01
  if(i===1&&outdatedEdge(x,z)){
   if(z> -362&&z< -283&&Math.abs(x+215.6-.02829*(z+284))<7.95)continue
   const d=secondEdge(x,z)
   if(slot?Math.abs(d+.43)>.22:d>-.55)continue
  }
  const co=Math.cos(a),si=Math.sin(a),n=slot?4:24
  const w=slot?.367:.391,d=slot?.204:.391
  const tone=.72+.39*Math.abs(Math.sin(X*1.68+Z*.27))
  function vertex(u,v,y,shade){
   pos.push(x+w*u*co-d*v*si,y,z+w*u*si+d*v*co)
   uv.push((slot?.75:.25)+.244*u,.5-.487*v)
   const c=tone*shade
   rgb.push(c,c,c)
   return pos.length/3-1
  }
  const hub=vertex(0,0,.007,1)
  for(const [r,y,tint] of [[.81,.007,1],[.85,.003,.84],[.894,.012,1],[.977,.012,1],[1,.002,.65]]){
   for(let j=0;j<n;j++){
    const ang=j*2*Math.PI/n
    const u=slot?(j===0||j===3?1:-1):Math.cos(ang)
    const v=slot?(j<=1?1:-1):Math.sin(ang)
    const p=vertex(r*u,r*v,y,tint),q=p+(j===n-1?1-n:1)
    if(r===.81)ix.push(hub,q,p)
    else ix.push(p-n,q-n,p,q-n,q,p)
   }
  }
 }
 const g=new T.BufferGeometry()
 for(const [key,buf,len] of [['position',pos,3],['uv',uv,2],['color',rgb,3]]){
  g.setAttribute(key,new T.Float32BufferAttribute(buf,len))
 }
 g.setIndex(ix);g.computeVertexNormals()
 const mesh=new T.Mesh(g,mat)
 mesh.name='道路 · 铸铁篦子与井圈'
 mesh.receiveShadow=true
 return mesh
}
