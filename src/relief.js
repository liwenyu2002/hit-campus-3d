// Relative terrain from AWS Terrain Tiles, Terrarium z12/3488–3489/1461.
// Filtered and fitted to the river and level fields. Values are estimates.
// Preserve the survey-space placement used by the pavement and facade shaders.
import * as T from 'three'
import rows from './data/relief.json'
const width=181,height=212
const atlas=new Uint8Array(width*height*2)
const clip=(n,m)=>Math.max(0,Math.min(n,m))
const frame=new Float32Array(4)
for(let j=0;j<2;j++){
 const r=rows[j]
 for(let y=0;y<r.length;y++){
  let h=1600
  for(let x=0;x<r[y].length;x++){
   const k=2*((y+121*j)*width+x)
   h+=r[y][x];atlas[k]=h>>8;atlas[k+1]=h&255
  }
 }
}
// One texel per cell, containing all four elevations. Decode the signed
// centimetres once and match the shader's original float32 scale exactly.
// Each survey has an independent final row, so no cell crosses a district.
const corners=new Float32Array(width*height*4)
const metres=k=>(atlas[k*2]*256+atlas[k*2+1]-1600)*Math.fround(.01)
for(const [start,cols,rows] of [[0,180,120],[121,90,90]]){
 for(let y=start;y<start+rows;y++)for(let x=0;x<cols;x++){
  const i=y*width+x
  corners[i*4]=metres(i)
  corners[i*4+1]=metres(i+1)
  corners[i*4+2]=metres(i+width)
  corners[i*4+3]=metres(i+width+1)
 }
}
const surface=new T.DataTexture(corners,width,height,T.RGBAFormat,T.FloatType)
surface.magFilter=surface.minFilter=T.NearestFilter
surface.needsUpdate=true
const sample=k=>(atlas[k*2]*256+atlas[k*2+1]-1600)*.01
export function relief(i,x,z){
 const second=i===1
 const u=clip((x+(i===2?2550:second?900:1200))*.05,second?90:180)
 const v=clip((z+(i===2?730:second?1200:1800))*.05,second?90:120)
 const a=Math.min(Math.floor(u),second?89:179),b=Math.min(Math.floor(v),second?89:119)
 const n=(b+(second?121:0))*width+a
 const row=k=>sample(k)*(1-u+a)+sample(k+1)*(u-a)
 return row(n)*(1-v+b)+row(n+width)*(v-b)
}
export function terrainView(i,x,z){
 // Other sites provide absolute elevations for both meshes and camera.
 // Bypass this survey for their colour, shadow and reflection passes.
 if(i<0){frame.set([0,0,-1,0]);return}
 frame[0]=i===2?2550:i===1?900:1200
 frame[1]=i===2?730:i===1?1200:1800
 frame[2]=i===1?1:0
 frame[3]=relief(i,x,z)
}
// The camera and navigation heights stay relative to the terrain. The depth
// pass is absolute so its cached shadow map is valid as the observer climbs.
const decl=`
uniform highp sampler2D reliefGrid;
uniform vec4 reliefFrame;
float terrainY43(vec2 p){
 if(reliefFrame.z<0.)return 0.;
 vec2 limit=mix(vec2(180.,120.),vec2(90.),reliefFrame.z);
 vec2 cell=clamp((p+reliefFrame.xy)*.05,vec2(0.),limit);
 vec2 corner=min(floor(cell),limit-1.);
 vec2 t=cell-corner;
 ivec2 i=ivec2(corner)+ivec2(0,int(121.*reliefFrame.z));
 vec4 taps=texelFetch(reliefGrid,i,0);
 vec2 rows=mix(taps.xz,taps.yw,t.x);
 return mix(rows.x,rows.y,t.y);
}
`
// The street sign atlas uses its own shader, outside ShaderLib.
export function groundSigns(root){
 for(const {material:m} of root.children)if(m?.uniforms?.lettering){
  m.uniforms.reliefGrid={value:surface}
  m.uniforms.reliefFrame={value:frame}
  m.vertexShader=decl+m.vertexShader.replace('vec4 mvPosition = modelViewMatrix * vec4(position,1.);',
   'vec3 transformed=position;\n#include <project_vertex>\n')
 }
}
for(const [key,lib] of Object.entries(T.ShaderLib)){
 if(!lib.vertexShader.includes('#include <project_vertex>'))continue
 lib.uniforms.reliefGrid={value:surface}
 lib.uniforms.reliefFrame={value:frame}
 lib.vertexShader=decl+(key==='depth'||key==='distanceRGBA'?'#define TERRAIN_DEPTH43\n':'')+lib.vertexShader
}
T.ShaderChunk.project_vertex=T.ShaderChunk.project_vertex.replace('mvPosition = modelViewMatrix * mvPosition;',`
 float rise43=terrainY43((modelMatrix*mvPosition).xz);
 mvPosition = modelViewMatrix * mvPosition;
 #ifdef TERRAIN_DEPTH43
   mvPosition.xyz+=viewMatrix[1].xyz*rise43;
 #else
   mvPosition.xyz+=viewMatrix[1].xyz*(rise43-reliefFrame.w);
 #endif
`)
T.ShaderChunk.worldpos_vertex=T.ShaderChunk.worldpos_vertex.replace('worldPosition = modelMatrix * worldPosition;',`
 worldPosition = modelMatrix * worldPosition;
 worldPosition.y+=rise43;
`)

// Cut long survey triangles on common metre lines. Independent interpolation
// keeps the original UVs, normals and material boundaries at every new edge.
const done=new WeakSet()
function subdivide(g,step){
 if(done.has(g)||g.groups.length||g.isInstancedBufferGeometry)return
 done.add(g)
 const p=g.attributes.position
 if(!p||p.isInterleavedBufferAttribute||g.morphAttributes.position)return
 if(!g.boundingBox)g.computeBoundingBox()
 const {min,max}=g.boundingBox
 if(Math.max(max.x-min.x,max.z-min.z)<step)return
 const idx=g.index?.array,N=idx?idx.length:p.count
 const edges=new Map(),cuts=[],faces=[],out=[]
 const coord=(i,k)=>i<p.count?p.array[i*3+k]:cuts[i-p.count][k]
 function edge(a,b,axis,t){
  if(a>b){const temp=a;a=b;b=temp}
  const key=a*16777216+b
  let j=edges.get(key)
  const A=coord(a,axis),r=(t-A)/(coord(b,axis)-A)
  if(j!==undefined&&Math.abs(coord(j,axis)-t)<1e-5)return j
  const v=[0,0,0,a,b,r]
  for(const k of [0,2])v[k]=coord(a,k)*(1-r)+coord(b,k)*r
  v[axis]=t;j=p.count+cuts.length;cuts.push(v);edges.set(key,j);return j
 }
 function split(poly){
  let x=Infinity,X=-Infinity,z=Infinity,Z=-Infinity
  for(const i of poly){
   const u=coord(i,0),v=coord(i,2)
   x=Math.min(x,u);X=Math.max(X,u);z=Math.min(z,v);Z=Math.max(Z,v)
  }
  const k=X-x>Z-z?0:2,l=k?z:x,h=k?Z:X
  if(h-l<=step+.001){
   for(let j=2;j<poly.length;j++)faces.push(poly[0],poly[j-1],poly[j])
   return
  }
  const t=Math.round((l+h)*.5/step)*step
  const low=[],high=[]
  let a=poly.at(-1)
  for(const b of poly){
   const aa=coord(a,k)-t,bb=coord(b,k)-t
   if(aa*bb<0){const u=edge(a,b,k,t);low.push(u);high.push(u)}
   if(bb<=0)low.push(b)
   if(bb>=0)high.push(b)
   a=b
  }
  split(low);split(high)
 }
 for(let j=0;j<N;j+=3){
  const a=idx?idx[j]:j,b=idx?idx[j+1]:j+1,c=idx?idx[j+2]:j+2
  const ax=p.getX(a),az=p.getZ(a)
  if(Math.max(Math.abs(ax-p.getX(b)),Math.abs(ax-p.getX(c)),Math.abs(az-p.getZ(b)),Math.abs(az-p.getZ(c)))<=step*.65)out.push(a,b,c)
  else split([a,b,c])
 }
 if(!cuts.length)return
 for(const [name,attr] of Object.entries(g.attributes)){
  const n=attr.itemSize,dst=new attr.array.constructor(n*(p.count+cuts.length))
  dst.set(attr.array)
  for(let i=0;i<cuts.length;i++){
   const [,, ,a,b,t]=cuts[i]
   for(let k=0;k<n;k++)dst[(p.count+i)*n+k]=dst[a*n+k]*(1-t)+dst[b*n+k]*t
  }
  g.setAttribute(name,new T.BufferAttribute(dst,n,attr.normalized))
 }
 g.setIndex(out.concat(faces))
}
export function terrainMeshes(root){
 root.traverse(o=>{
  if(!o.isMesh||!o.geometry?.attributes.position)return
  if(!o.isInstancedMesh)subdivide(o.geometry,o.material?.name==='校园地面'?12:o.name.startsWith('校外')?32:18)
  if(o.isInstancedMesh){if(!o.boundingSphere)o.computeBoundingSphere();o.boundingSphere.radius+=20}
  else if(!o.geometry.userData.terrainBounds){
   const g=o.geometry
   if(!g.boundingSphere)g.computeBoundingSphere()
   g.boundingSphere.radius+=20;g.userData.terrainBounds=true
  }
 })
}
