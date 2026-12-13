import * as T from 'three'
// Local perimeter, after the swim-hall lane correction. Z in the third
// component is the lateral distance from the long axis in the source mesh.
const contour=[[783.101,-696.223,48.264],[780.406,-696.548,46.23],[780.858,-701.09,42.95],[781.171,-708.158,37.587],[780.328,-717.245,29.87],[777.77,-726.753,20.69],[775.689,-733.267,14.185],[771.799,-741.249,5.329],[766.583,-749.597,-4.689],[761.073,-756.933,-14.104],[754.071,-762.994,-23.498],[747.068,-767.158,-31.398],[737.971,-771.786,-41.044],[730.546,-773.71,-47.457],[723.128,-773.744,-52.376],[717.479,-773.782,-56.132],[707.504,-771.615,-61.003],[699.24,-769.033,-64.419],[692.83,-765.401,-65.785],[623.838,-706.011,-64.487],[618.757,-700.13,-63.204],[613.985,-693.376,-61.029],[610.924,-686.208,-57.4],[608.384,-678.362,-52.892],[607.251,-670.967,-47.813],[606.937,-663.899,-42.45],[607.439,-655.267,-35.317],[609.231,-645.858,-26.721],[611.142,-637.69,-19.024],[613.137,-632.23,-13.406],[616.756,-625.532,-5.741],[621.149,-618.742,2.507],[626.964,-612.417,11.326],[631.602,-608.104,17.784],[638.181,-603.565,25.7],[645.815,-599.944,33.588],[654.66,-596.607,42.051],[663.57,-595.971,48.428],[662.382,-593.81,49.347],[673.145,-592.124,57.774],[686.551,-593.802,65.294],[699.826,-595.457,72.746],[710.44,-601.579,74.922],[728.171,-611.81,78.553],[741.066,-619.258,81.19],[752.463,-631.184,79.308],[766.592,-645.963,76.981],[775.709,-655.498,75.48],[780.757,-668.908,68.242],[783.716,-682.776,59.266],[783.101,-696.223,48.264]]

// One opaque draw. Recesses, mullions and sloping concrete struts have real
// depth so that they read from the bus, the near pavement and the pitch.
export function firstTrack(root){
 const xyz=[],rgb=[],idx=[]
 const unit=new T.BoxGeometry(),p=unit.attributes.position,colors=new Map()
 const base=0x777371,wall=0xd9c5a6,frame=0xe7e0cf,shadow=0x44494b,cap=0xa5a5a0
 for(let k=0;k+1<contour.length;k++){
  const [x,z,v]=contour[k],[X,Z,V]=contour[k+1]
  const L=Math.hypot(X-x,Z-z),c=(X-x)/L,s=(Z-z)/L
  function box(u,y,d,w,h,t,col,lean=0){
   const start=xyz.length/3
   if(!colors.has(col))colors.set(col,new T.Color(col))
   const C=colors.get(col)
   for(let j=0;j<p.count;j++){
    const a=p.getX(j)*w+u+p.getY(j)*lean,b=d+p.getZ(j)*t
    xyz.push(x+c*a-s*b,y+p.getY(j)*h,z+s*a+c*b)
    const f=.913+.087*p.getY(j)
    rgb.push(C.r*f,C.g*f,C.b*f)
   }
   for(const j of unit.index.array)idx.push(start+j)
  }
  const rear=k>=40&&k<=47
  const opening=k===7||k===30
  // Preserve both full-width approaches, including the near-tangent joint.
  if(opening){
   const mid=L*(-v)/(V-v)
   const w=L*2.72/Math.abs(V-v)
   const lo=Math.max(0,mid-w),hi=Math.min(L,mid+w)
   for(const [u,W] of [[lo/2,lo],[(L+hi)/2,L-hi]]){
    if(W<.03)continue
    box(u,2.55,.09,W,5.1,.22,wall)
   }
   for(const t of [lo,hi])box(t,2.54,.23,.42,5.08,.62,frame)
   box(L/2,4.74,.13,L,.89,.52,wall)
   box(L/2,4.23,.4,L,.16,.44,cap)
   box(L/2,5.2,.11,L+.16,.16,.46,frame)
   continue
  }
  let n=Math.max(1,Math.round(L/(rear?5.8:4.65)))
  const w=L/n
  box(L*.5,2.67,.058,L+.07,5.31,.154,wall)
  box(L*.5,.365,.131,L+.06,.73,.195,base)
  box(L*.5,.773,.18,L+.09,.104,.221,frame)
  box(L*.5,3.89,.125,L+.1,.162,.245,cap)
  box(L*.5,5.232,.138,L+.14,.24,.378,frame)
  box(L*.5,5.398,.107,L+.16,.105,.46,cap)
  for(let j=0;j<n;j++){
   const u=(j+.5)*w
   box(j*w,2.85,.175,.238,4.78,.263,frame)
   if(w<2.28)continue
   const wide=w*.698
   const glass=[0x41525f,0x344550,0x475964,0x37444b][(k+j)%4]
   box(u,2.392,.153,wide+.18,1.81,.055,shadow)
   box(u,2.389,.191,wide,1.67,.045,glass)
   box(u,2.965,.221,wide,.059,.061,frame)
   for(let t=-2;t<=2;t++)box(u+wide*t/4,2.392,.224,.047,1.73,.072,frame)
   box(u,1.471,.216,wide+.32,.126,.283,cap)
   box(u,3.334,.21,wide+.26,.112,.231,frame)
   if(!rear){
    for(let m=0;m<3;m++)box(u,4.437+m*.086,.151,wide*.59,.046,.074,shadow)
    continue
   }
   // Back of the principal stand, visible beyond A15. The dark band is
   // broken up by pairs of forked concrete supports under the blue fascia.
   box(u,6.91,.026,w+.025,3.21,.261,0x666866)
   box(u,6.87,.194,w*.716,2.05,.098,glass)
   for(let q=-1;q<=1;q++)box(u+q*w*.253,6.87,.263,.062,2.12,.072,cap)
   box(u,5.607,.18,w+.08,.306,.36,shadow)
   box(u,8.589,.193,w+.05,.215,.425,frame)
   box(u,9.038,.105,w+.06,.712,.48,0x76b6c2)
   box(u,9.43,.197,w+.05,.097,.52,0xc6d3cf)
   for(const sign of [-1,1]){
    box(u+sign*w*.223,7.048,.449,.37,3.08,.442,frame,sign*w*.446)
    box(u+sign*w*.226,8.078,.677,.13,1.03,.126,cap,-sign*w*.374)
   }
   box(u,5.228,.368,.476,.93,.613,frame)
   box(u,4.727,.269,w+.037,.162,.353,shadow)
  }
 }
 unit.dispose()
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(idx);g.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.81})
 mat.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 m33=(vec4(-vViewPosition,1.)*viewMatrix).xyz;
   float q33=fract(52.982*fract(dot(floor(m33*60.),vec3(.0671,.00584,.0375))));
   diffuseColor.rgb*=.965+.07*q33*(1.-smoothstep(6.,33.,length(vViewPosition)));
  `)
 }
 const mesh=new T.Mesh(g,mat)
 mesh.name='一校区体育场 · 看台外立面'
 mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)
}
