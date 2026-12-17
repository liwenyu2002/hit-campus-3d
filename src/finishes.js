import * as T from 'three'
let pack
function indoorSheet(){
 return window.roomMaterials || (pack??=parent.bundle28.raw('roomFinishes').then(JSON.parse).catch(e=>{pack=null;throw e}))
}

// Indices 0–2 are also used by the historic main building. Keep the indoor
// bundle separate so visiting Harbin does not decode any regional terrain.
export async function decodeFinishes(extra=[],small=false) {
 const sheets=[...await indoorSheet(),...extra], n=small?384:640, stride=n*n*4
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=n
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 const rgb=new Uint8Array(stride*sheets.length),surface=new Uint8Array(rgb.length)
 for(const [index,src] of sheets.entries()){
  await Promise.all(['rgb','surface'].map(async key=>{
   const im=new Image()
   im.src=src[key]
   await im.decode()
   ctx.drawImage(im,0,0,n,n)
   const pixels=ctx.getImageData(0,0,n,n).data
   // Keep the surveyed base colour of each building. The RGB layer carries
   // relative reflectance, the second carries the XY normal and roughness.
   if(key==='rgb')for(let p=0;p<pixels.length;p+=4){
    pixels[p]*=120/src.mean[0]
    pixels[p+1]*=120/src.mean[1]
    pixels[p+2]*=120/src.mean[2]
   }
   ;(key==='rgb'?rgb:surface).set(pixels,index*stride)
  }))
 }
 canvas.width=canvas.height=1
 function array(bytes){
  const tex=new T.DataArrayTexture(bytes,n,n,sheets.length)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.magFilter=T.LinearFilter
  tex.anisotropy=small?2:4
  tex.generateMipmaps=true
  tex.needsUpdate=true
  return {value:tex}
 }
 return {finishColor:array(rgb),finishRelief:array(surface)}
}

export const finishGLSL=/* glsl */`
 uniform highp sampler2DArray finishColor,finishRelief;
 vec3 surfaceGrain(vec3 uvw){
   vec3 relative=texture(finishColor,uvw).rgb*2.125;
   float y=dot(relative,vec3(.24,.69,.07));
   return clamp(mix(vec3(y),relative,.46),.37,1.72);
 }
 vec3 detailNormal(vec3 n,vec3 p,vec2 uv,vec2 slope){
   vec3 dx=dFdx(p),dy=dFdy(p);
   vec2 a=dFdx(uv),b=dFdy(uv);
   vec3 e=cross(dy,n),f=cross(n,dx);
   vec3 du=e*a.x+f*b.x,dv=e*a.y+f*b.y;
   float m=max(dot(du,du),dot(dv,dv));
   return normalize(n+(du*slope.x+dv*slope.y)*inversesqrt(max(1.e-18,m)));
 }
`

// The Harbin interiors use a metre-based projection in their original meshes.
// Reuse the array across both districts, including their shadow/light modes.
// Pages can paint a distant view before downloading indoor surface detail.
function flat(rgb){
 const tex=new T.DataArrayTexture(new Uint8Array([...rgb,...rgb,...rgb]),1,1,3)
 tex.needsUpdate=true
 return {value:tex}
}
let ready
const rooms={finishColor:flat([120,120,120,255]),finishRelief:flat([128,128,146,255])}
export function prepareRooms(small){
 return ready??=decodeFinishes([],small).then(maps=>{
  for(const key of Object.keys(rooms)){
   rooms[key].value.dispose()
   rooms[key].value=maps[key].value
  }
 }).catch(e=>{ready=null;throw e})
}
export function roomShader(shader){
 Object.assign(shader.uniforms,rooms)
 shader.fragmentShader=finishGLSL+shader.fragmentShader
}
