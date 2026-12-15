// 一匡桥下。沿工大嘉园连接路末段切线量里程，右为正，水在左。
// 两端坐标来自 link.js 和科学园地面、路缘网格。桥下断面和铺装为估计。
const X=931.865,Z=-945.05,c=.81525569822,t=-.57910115396
const pt=(s,d,y)=>[X+c*s-t*d,y,Z+t*s+c*d]
const local=(x,z)=>[(x-X)*c+(z-Z)*t,(z-Z)*c-(x-X)*t]
const smooth=(a,b,s)=>{
 const q=Math.max(0,Math.min(1,(s-a)/(b-a)))
 return q*q*(3-2*q)
}
// Gently fan the walk out into the existing riverside path at the bend.
const road=s=>-.138*Math.max(0,s-46.88)
const near=s=>-7.83-4.45*smooth(38,56,s)
const ease=(q,L)=>q<=0?0:q<L?q*q/(2*L):q-L/2
const far=s=>-20.696-.31*smooth(0,8,s)+2.16*smooth(6,28,s)
 -.322*ease(s-31,7)-.93*ease(s-44,3)
const walk=s=>near(s)+2.26+1.68*smooth(39,56,s)

// The baked kerb on the east edge of the elevated road runs through the
// river at grade, then veers across the lane used by the returning shuttle.
// Retain the upstream towpath kerbs and the outer sidewalk.
function clearChannel(root){
 root.traverse(o=>{
  const drain=o.name==='道路 · 铸铁篦子与井圈'
  if(!o.isMesh||(!drain&&(o.userData.label||o.name)!=='路缘石'))return
  const g=o.geometry,p=g.attributes.position,ix=g.index?.array
  if(!ix)return
  // Each kerbstone consists of four side quads and one cap. Test the
  // midpoint of its long side once, keeping the whole stone or none of it.
  const keep=[],step=drain?3:30
  for(let j=0;j<ix.length;j+=step){
   const k=ix[j],l=ix[j+1]
   const x=(p.getX(k)+p.getX(l))*.5+1350,z=(p.getZ(k)+p.getZ(l))*.5-1070
   if(x>925&&x<975&&z< -954&&z> -989){
    const [s,d]=local(x,z)
    // Two old iron grates share the projected street's footprint.
    if(drain){
     if(s>0&&s<44&&d>far(s)&&d<near(s))continue
    }else if(s>21&&s<56&&d<0&&d>(s<33?far(s)-1.65:near(s)-.46))continue
   }
   for(let q=j;q<j+step;q++)keep.push(ix[q])
  }
  if(keep.length!==ix.length)g.setIndex(keep)
 })
}
// The plan texture also contains the elevated carriageway. At grade use
// the original paving shader beneath it, preserving its joints, wear and snow.
function underpass(root){
 root.getObjectByName('场地基座')?.traverse(o=>{
  const m=o.material
  if(m?.name!=='校园地面')return
  const old=m.onBeforeCompile,key=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>key+'-underpass57'
  m.onBeforeCompile=(shader,renderer)=>{
   old.call(m,shader,renderer)
   shader.fragmentShader=shader.fragmentShader.replace('float rd30=',`
    if(place.x> -430.&&place.x< -398.&&place.z>40.&&place.z<205.&&layer!=5.){
     vec2 xy57=place.xz-vec2(-414.12,122.147);
     float u57=dot(xy57,vec2(.0192,.999816));
     float v57=dot(xy57,vec2(.999816,-.0192));
     float gap57=dot(place.xz-vec2(-418.135,124.95),vec2(.579101,.815256));
     float width57=1.-smoothstep(10.55,12.6,abs(v57));
     float apron57=width57*(1.-smoothstep(70.,78.,abs(u57)))*
       smoothstep(3.66,4.84,abs(gap57))*smoothstep(-.24,.07,signed30.x);
     if(apron57>.0){
      signed30.x=mix(signed30.x,-1.62,apron57);
      if(apron57>.5)layer=3.;
      base=mix(base,vec3(.262,.256,.231),apron57);
      diffuseColor.rgb=base;
     }
    }
    float rd30=`)
  }
  m.needsUpdate=true
 })
}
function passage(i,nav){
 if(!nav?.level)return
 const old=nav.level
 nav.level=(x,z)=>{
  const u=x+(i===2?1350:0),v=z-(i===2?1070:0)
  if(u<914||u>983||v< -1004||v> -939)return old(x,z)
  const [s,d]=local(u,v)
  if(s>=0&&s<=56){
   const a=near(s),b=far(s),r=road(s)
   if(d>b-1.22&&d<a+.49)return 0
   if(d>=a+.49&&d<walk(s))return 101+Math.round(7*(1-smooth(48,56,s)))
   if(d>=walk(s)&&d<r-3.66)return 101+Math.round(6*(1-smooth(48,56,s)))
   if(Math.abs(d-r)<3.66)return 102
   if(d>=r+3.66&&d<r+5.55&&s<20)return 107
  }
  return old(x,z)
 }
}

// Reuse all three connector materials and their UV frames, including the
// moving water's world coordinates. No additional draw calls or texture maps.
function extend(T,mesh,cut=0){
 const g=mesh.geometry,src=g.attributes,offset=src.position.count-cut
 const vertices=[],uv=[],rgb=[],color=new T.Color()
 function quad(a,b,c,d,tint,gain=1){
  for(const v of [a,b,c,a,c,d]){
   const [x,y,z,u,w]=v
   vertices.push(x,y,z)
   if(u===undefined)uv.push((x+z*.41)*.38,(y+z*.43)*.53)
   else uv.push(u,w)
   color.setHex(Array.isArray(tint)?(v===b||v===c?tint[1]:tint[0]):tint).multiplyScalar(gain)
   rgb.push(color.r,color.g,color.b)
  }
 }
 function finish(){
  for(const [name,values,n] of [['position',vertices,3],['color',rgb,3],['uv',uv,2]]){
   const out=new Float32Array(offset*n+values.length)
   out.set(src[name].array.subarray(0,offset*n))
   out.set(values,offset*n)
   g.setAttribute(name,new T.Float32BufferAttribute(out,n))
  }
  g.deleteAttribute('normal');g.computeVertexNormals()
  g.computeBoundingSphere();g.computeBoundingBox()
 }
 return {quad,finish}
}

// Restore the last few metres of the original opposite bank to full height.
// Its four bench edges are perpendicular to its own final straight segment.
const bankX=920.34,bankZ=-962.25
const len=Math.hypot(13.78,11.02),u=13.78/len,v=-11.02/len
const radii=[0,.131,.431,1.94,3.86,5.456],heights=[-.161,.489,.508,.649,.332,-.16]
function raiseBank(g){
 const p=g.attributes.position
 for(let j=0;j<p.count;j++){
  const x=p.getX(j)-bankX,z=p.getZ(j)-bankZ
  if(x< -14||x>.02||z< -5||z>10||p.getY(j)<0)continue
  const r=v*x-u*z
  for(let k=1;k<5;k++)if(Math.abs(r-radii[k])<.001)p.setY(j,heights[k])
 }
}
function left(s,r,y){
 const blend=1-smooth(0,10,s)
 const [x,,z]=pt(s,far(s)-r,y),[x0,,z0]=pt(0,far(0)-r,y)
 return [x+blend*(bankX+v*r-x0),y,z+blend*(bankZ-u*r-z0)]
}

function channel(T,mesh){
 // Four temporary end panels in link.js each have five colour bands.
 // End the new mesh inside the park water mask, beyond the last road texel.
 const {quad,finish}=extend(T,mesh,4*5*6)
 const bands=[0,.127,.313,.66,.863,1]
 const colors=[0x2d4b49,0x38635e,0x427076,0x467c84,0x3b615e,0x264442]
 const sample=(s,k)=>{
  const y=.007+.009*smooth(0,12,s)
  const a=pt(s,near(s),y),b=left(s,0,y)
  return [a[0]+(b[0]-a[0])*bands[k],y,a[2]+(b[2]-a[2])*bands[k]]
 }
 for(let s=0;s<44;s++)for(let k=0;k<5;k++){
  quad(sample(s,k),sample(s,k+1),sample(s+1,k+1),sample(s+1,k),
   [colors[k],colors[k+1]],1.08)
 }
 finish()
}
function stone(T,mesh){
 raiseBank(mesh.geometry)
 const {quad,finish}=extend(T,mesh)
 // Capstones, battered retaining face, bank and the towpath behind it.
 // The paving returns to the original level at the upstream footway.
 const bank=(s,k)=>{
  const h=1-smooth(36,51,s),r=radii[k]
  let y=heights[k]*h
  if(k===0)y=-.161
  if(k===4)y=.332*h*(1-smooth(0,5,s))+.092*h*smooth(0,5,s)
  if(k===5)y=-.16+(.16+.073*h)*smooth(0,5,s)
  return left(s,r,y)
 }
 for(let j=0;j<64;j++){
  const s=j*.8,S=Math.min(51,s+.8)
  const tint=[0x777265,0xb1aba1,0x63733f,0x5e723c,0xb8b4a9]
  for(let k=0;k<5;k++){
   quad(bank(s,k),bank(s,k+1),bank(S,k+1),bank(S,k),tint[k],1+.053*Math.sin(2.759*j))
  }
  const p=(s,r,y)=>left(s,r,y*(1-smooth(36,51,s)))
  // Submerged dark toe and a short projecting lip to shadow the stonework.
  quad(p(s,-.02,-.08),p(s,.053,.135),p(S,.053,.135),p(S,-.02,-.08),0x454841)
  quad(p(s,.044,.399),p(s,.044,.48),p(S,.044,.48),p(S,.044,.399),0xaaa397,.96+.07*Math.cos(j))
  quad(p(s,.044,.48),bank(s,1),bank(S,1),p(S,.044,.48),0xbdb7ad)
  // A kerb and a short shoulder close off the old underpass road paint.
  const outside=q=>left(q,5.68,(1-smooth(36,51,q))*(-.16+.26*smooth(0,5,q)))
  quad(bank(s,5),outside(s),outside(S),bank(S,5),0x98948a)
  quad(outside(s),left(s,6,-.19),left(S,6,-.19),outside(S),0x79736b)
 }
 // The deck and rails share stations, so the offset never cuts through a
 // bend. The rail ends at a post where the existing grass verge widens.
 const P=(s,d,y)=>pt(s,near(s)+d,y*(1-smooth(48,56,s)))
 function beam(a,b,r,R,y,Y,tint){
  const profile=s=>[P(s,r,y),P(s,R,y),P(s,R,Y),P(s,r,Y)]
  const A=profile(a),B=profile(b)
  for(let k=0;k<4;k++){
   const n=(k+1)%4
   quad(A[k],A[n],B[n],B[k],tint,k===2?1:.86)
  }
  quad(...A,tint,.9);quad(...B,tint,.9)
 }
 for(let j=0;j<28;j++){
  const s=j*2
  for(const a of [s,s+1]){
   const b=a+1
   const toe=q=>pt(q,near(q)-.009,-.16)
   const edge=q=>pt(q,walk(q),.133*(1-smooth(48,56,q)))
   quad(toe(a),P(a,-.009,.133),P(b,-.009,.133),toe(b),0x605a50)
   quad(P(a,-.009,.133),edge(a),edge(b),P(b,-.009,.133),0x605a50)
   for(let k=0;k<6;k++){
    const start=a+k/6+.005,end=a+(k+1)/6-.004
    const inner=q=>pt(q,walk(q)-.12,.14*(1-smooth(48,56,q)))
    quad(P(start,.06,.14),inner(start),inner(end),P(end,.06,.14),
     0x986c51,.87+.084*Math.sin(17.672*start))
   }
   if(b<=48){
    for(const y of [.423,.722,.973])beam(a,b,.15,.177,y,y+.022,0xaab3b1)
    beam(a,b,.087,.238,1.185,1.266,0x7e5942)
   }
  }
  if(s<=48){
   beam(s,s+.088,.129,.198,.134,1.186,0x364641)
   beam(s,s+.136,.086,.252,.142,.229,0x47514d)
  }
 }
 finish()
}
function approach(T,mesh){
 const {quad,finish}=extend(T,mesh)
 for(let j=0;j<112;j++){
  const s=j/2,S=s+.5
  const slab=(r,y,R,Y,tint,gain=1)=>{
   const p=(q,d,h)=>{
    const outside=d>=3.66&&h>.02
    const fade=outside?1-smooth(14,20,q):1-smooth(48,56,q)
    const offset=d===-5.57?walk(q):road(q)+d
    return [...pt(q,offset,h*fade),.5+d/18,(6.04+q)/4.896]
   }
   quad(p(s,r,y),p(s,R,Y),p(S,R,Y),p(S,r,y),tint,gain)
  }
  slab(-3.46,.012,3.46,.012,0x636569,1.29*(.84+.16*smooth(9,21,s)))
  for(const h of [-1,1]){
   slab(h*3.46,.012,h*3.66,.012,0x454749)
   if(h===1&&s>=20)continue
   slab(h*3.66,.012,h*3.66,.126,0x867f77)
   slab(h*3.66,.126,h*3.855,.132,0xb4afa4,j%2?.9:1)
   slab(h*3.855,.132,h*5.57,.13,0xa7a397,1.18)
  }
 }
 finish()
}
export function river57(T,root,i,nav,winter){
 if(i===1||root.userData.river57)return
 if(i===0){
  const link=root.getObjectByName('工大嘉园至科学园 · 衔接道路')
  if(!link)return
  channel(T,link.getObjectByName('马家沟河 · 文景头道街至一匡桥'))
  stone(T,link.getObjectByName('马家沟河 · 栈道与护栏'))
  approach(T,link.getObjectByName('衔接道路 · 行车道与步道'))
 }else{
  clearChannel(root)
  underpass(root)
 }
 passage(i,nav)
 root.userData.river57=true
}
