// Science Park. In terrain30 the shore is the only grass/water boundary.
// The red channel is a point-sampled ID at 49 cm per pixel. Use it only
// to find the reach. Blue already carries the metric distance to the turf,
// from a denser survey, filtered before downsampling. It follows the coves.
const classify = `
  float bankD51=signed30.y;
  float reach51=water&&bankD51>-.84?1.:0.;
  if(layer==2.&&abs(bankD51)<.74&&place.z<111.&&place.z> -360.&&abs(place.x)<403.){
    // A four-corner lookup sees around the stepped red-channel contour.
    // Brick is 160/255. Only water reaches the upper threshold.
    vec2 p51=1.39/res30;
    vec2 q51=vec2(p51.x,-p51.y);
    float near51=max(max(textureLod(surfaceIndex,vMapUv+p51,0.).r,
                         textureLod(surfaceIndex,vMapUv-p51,0.).r),
                     max(textureLod(surfaceIndex,vMapUv+q51,0.).r,
                         textureLod(surfaceIndex,vMapUv-q51,0.).r));
    reach51=smoothstep(.635,.706,near51);
  }
  bool bankEdge51=reach51>.0;
  // Let the existing river shader continue under the wet lip of the bank.
  // This shares the exact same sun, moving reflection and ice in either frame.
  if(bankEdge51)water=bankD51<.091&&reach51>.99;
`

// Worn fieldstone below a narrow grass margin. Key the individual stones
// to the survey, with filtered aggregate and a broad submerged edge. No
// extra geometry, texture or depth bias is needed at the water plane.
const finish = `
  float openWater51=water?1.:0.;
  if(bankEdge51){
    float fade51=1.-smoothstep(.028,.158,fp27);
    float grit51=dust27*sharp27;
    float relief51=clamp(.062*broad27+.037*grit51,-.037,.037);
    float d51=bankD51+relief51;
    float aa51=clamp(.67*fp27,.009,.087);
    openWater51=1.-smoothstep(-.078-aa51,-.038+aa51,d51);
    float shallows51=smoothstep(-.82,-.058,d51);
    float taper51=reach51*(1.-smoothstep(.32,.716,bankD51));
    float wet51=1.-smoothstep(-.046,.186,d51);
    float moss51=smoothstep(.123,.395,d51+.113*grit51+.134*broad27);
    float face51=.86,tint51=.5;
    vec2 fall51=vec2(.0);
    if(fade51>.0&&d51>-.54&&d51<.45){
      vec2 q51=mat2(3.42,1.87,-1.39,4.6)*place.xz+(grit27.rg-.5)*(.131*sharp27);
      vec2 f51=fract(q51),cell51=floor(q51);
      vec2 best51=vec2(5.);
      for(int j51=-1;j51<=1;j51++)for(int i51=-1;i51<=1;i51++){
        vec2 o51=vec2(float(i51),float(j51)),site51=cell51+o51;
        vec2 delta51=f51-o51-.18-.64*vec2(hashRoom(site51),hashRoom(site51+31.5));
        float dist51=dot(delta51,delta51);
        if(dist51<best51.x){
          best51=vec2(dist51,best51.x);
          fall51=delta51;
          tint51=hashRoom(site51+17.1);
        }else best51.y=min(best51.y,dist51);
      }
      vec2 rad51=sqrt(best51);
      float seam51=rad51.y-rad51.x-.037-.041*grit51;
      float filter51=.025+5.*aa51;
      float show51=fade51*smoothstep(-.54,-.25,d51)*(1.-smoothstep(.35,.45,d51));
      face51=mix(.86,smoothstep(-filter51,filter51,seam51),show51);
      tint51=mix(.5,tint51,show51);
      fall51*=show51*face51*(1.-.42*wet51);
    }
    float damp51=clamp(.824+.393*tint51+.27*broad27+.53*grit51,.49,1.41);
    vec3 stones51=mix(vec3(.136,.124,.104),vec3(.26,.235,.194),tint51);
    vec3 soil51=mix(vec3(.085,.072,.051),stones51,face51)*damp51;
    soil51*=mix(vec3(1.),vec3(.311,.402,.376),wet51);
    vec3 edge51=mix(soil51,vec3(.066,.107,.032)*damp51,moss51);
    float contact51=1.-smoothstep(.0,.075,abs(d51+.039));
    edge51*=1.-.35*contact51;
    float paint51=taper51*mix(1.,.49*shallows51,openWater51);
    diffuseColor.rgb=mix(diffuseColor.rgb,edge51,paint51);
    reflectAmt*=openWater51*(1.-.55*shallows51);
    roughnessFactor=mix(roughnessFactor,.865-.332*wet51,taper51*(1.-openWater51));
    vec2 grain51=(grit27.rg-.5)*vec2(.314,-.314)*sharp27;
    vec2 stoneN51=mat2(.191,.054,.071,-.183)*fall51;
    bump=mix(bump,grain51+stoneN51,taper51*(1.-openWater51));
  }
`

// Crown footprints use the local tree matrices after treeClear51. Stems and
// crowns share coordinates, so keep the strongest contribution at each texel.
function groveMap(T,root){
 const n=1024,field=new Uint8Array(n*n)
 for(const o of root.children){
  if(!o.isInstancedMesh||o.userData.treeStyle===undefined)continue
  const m=o.instanceMatrix.array
  for(let k=0;k<16*o.count;k+=16){
   // Park survey frame, one metre per pixel, texel centres at half metres.
   const x=m[k+12]+431.5,z=m[k+14]+531.5
   const r=2.2+2.25*Math.hypot(m[k],m[k+2])
   for(let v=Math.max(0,Math.ceil(z-r));v<=Math.min(n-1,z+r);v++)
    for(let u=Math.max(0,Math.ceil(x-r));u<=Math.min(n-1,x+r);u++){
     const a=Math.max(0,1-((u-x)**2+(v-z)**2)/(r*r))
     const j=u+n*v
     field[j]=Math.max(field[j],Math.round(255*a*a))
    }
  }
 }
 const map=new T.DataTexture(field,n,n,T.RedFormat)
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 map.needsUpdate=true
 return map
}

// Keep the dry tufts and exposed loam in survey space. The coarse footprint
// and existing filtered grain share the ground's derivatives at grazing angles.
const undergrowth=`
  float grove51=.0;
  if(grass&&!water){
    vec2 uv51=(place.xz+vec2(432.,532.))/1024.;
    float crown51=textureGrad(groveMap51,uv51,gx27/1024.,gz27/1024.).r;
    float mulch51=.71*broad27+.48*dust27*sharp27;
    grove51=smoothstep(.04,.93,crown51*(1.+mulch51));
    float sparse51=smoothstep(.36,.98,crown51+mulch51);
    vec3 shade51=mix(vec3(.69,.85,.86),vec3(1.34,.77,.57),sparse51);
    diffuseColor.rgb*=mix(vec3(1.),shade51,grove51);
    vec3 soil51=vec3(.091,.059,.026)*(.94+mulch51);
    diffuseColor.rgb=mix(diffuseColor.rgb,soil51,.52*grove51*sparse51);
  }
`

function shoreShader(fragment){
 const begin='if(water){grass=false;',end='vec3 realN=planeNormal('
 if(!fragment.includes(begin)||!fragment.includes(end))return fragment
 return 'uniform sampler2D groveMap51;\n'+fragment.replace(begin,classify+begin)
   .replace(end,undergrowth+finish+end)
   .replace('vec3 frostColor=pow(',`
    if(bankEdge51)cover=mix(.967,.75,openWater51);
    else cover*=1.-grove51*(.16-.095*deposit);
    vec3 frostColor=pow(`)
   .replace('reflectAmt=water?.095*shine:.0;','reflectAmt=openWater51*.095*shine;')
}

// bank51 attaches the park planting to the connector in district zero.
// Keep its stem, vein UVs, per-instance tints and seasonal LOD. Split only
// the outer edge, leaving the eighteen vein roots and shared centre intact.
function softenLotus(T,root){
 const leaves=root.getObjectByName('马家沟河 · 荷花池 · 荷叶')
 if(!leaves?.isInstancedMesh)return
 const g=leaves.geometry,{position,color,uv}=g.attributes
 if(position.count!==43||g.index.count!==180)return
 const xyz=Array.from(position.array),rgb=Array.from(color.array),st=Array.from(uv.array)
 const idx=Array.from(g.index.array.slice(0,18)),tint=new T.Color()
 const point=(k,a,r,y,c,b)=>{
  const x=r*Math.cos(a),z=r*Math.sin(a)
  xyz.splice(k*3,3,x,y,z)
  tint.setHex(c).multiplyScalar(b).toArray(rgb,3*k)
  st.splice(k*2,2,.5+x/60,.5+z/60)
 }
 for(let j=0;j<36;j++){
  const a=j*Math.PI/18,p=7+2*Math.floor(j/2),q=p===41?7:p+2
  const h=43+Math.floor(j/2),outer=j%2?h:p+1
  const tilt=4.5*Math.cos(a+.61)
  const fold=1.55*Math.sin(3*a+.21)+.87*Math.cos(5*a)
  const light=1+.048*Math.cos(9*a)+.057*Math.sin(3*a+.65)
  const r=26+.61*Math.sin(5*a)+1.15*Math.cos(2*a)+.2*Math.sin(7*a+.6)
  point(outer,a,r,27.3+tilt+fold+.23*Math.cos(9*a),0x729955,light)
  if(j%2===0){
   point(p,a,13,24+.36*(tilt+fold),0x528552,light)
   idx.push(6,q,p,p,q,h,q,q+1,h,p,h,p+1)
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(st,2))
 g.setIndex(idx)
 g.deleteAttribute('normal')
 g.computeVertexNormals()
 g.computeBoundingSphere()
 leaves.computeBoundingSphere()
}

const dressed=new WeakSet()
export function coast51(THREE,root,i,nav,winter){
 if(i===0)return softenLotus(THREE,root)
 if(i!==2)return
 root.traverse(o=>{
  const m=o.material
  if(m?.name!=='校园地面'||dressed.has(m))return
  dressed.add(m)
  const grove=groveMap(THREE,root)
  m.addEventListener('dispose',()=>grove.dispose())
  const prepare=m.onBeforeCompile,key=m.customProgramCacheKey()
  m.onBeforeCompile=function(shader,renderer){
   prepare.call(this,shader,renderer)
   shader.uniforms.groveMap51={value:grove}
   shader.fragmentShader=shoreShader(shader.fragmentShader)
  }
  m.customProgramCacheKey=()=>key+'-coast51'
  m.needsUpdate=true
 })
}
