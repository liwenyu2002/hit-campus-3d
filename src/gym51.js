// Main gym beside Zhengxin. Reference for the playing surface and grandstands
// math.hit.edu.cn/2026/0514/c10222a391851/page.htm. Seating blocks and the
// court count are approximate. Local coordinates start at the platform centre.
const X=529,Z=-163,H=5.4
const columns=[-19.25,-11.55,-3.85,3.85,11.55,19.25]
const rows=[-8.3,8.3],signs=[-1,1]
function openDoor(T,g){
 // Remove the two middle leaves and their opaque backing. Preserve the side
 // pairs, canopy, original window axes and the other three elevations.
 const p=g.attributes.position.array,ix=g.index.array
 let end=0
 for(let i=0;i<ix.length;i+=3){
  const a=3*ix[i],b=3*ix[i+1],c=3*ix[i+2]
  if(p[a+2]<-190.93&&p[a+2]>-192.36&&p[a]>524.9&&p[a]<533.1&&
     Math.min(p[a+2],p[b+2],p[c+2])> -192.36&&Math.max(p[a+2],p[b+2],p[c+2])< -190.93&&
     Math.min(p[a+1],p[b+1],p[c+1])>5.31&&Math.min(p[a+1],p[b+1],p[c+1])<7.91&&
     Math.min(p[a],p[b],p[c])<530.08&&Math.max(p[a],p[b],p[c])>527.92)continue
  ix[end++]=ix[i];ix[end++]=ix[i+1];ix[end++]=ix[i+2]
 }
 g.setIndex(new T.BufferAttribute(ix.subarray(0,end),1))
}
function floor(x,z){
 if(x<500.9||x>557.1||z< -193.04||z> -134.9)return null
 const u=Math.abs(x-X),v=z-Z
 if(v< -27.3){
  if(v< -27.78&&u>4.02)return null
  if(v< -29.67)return 366
  if(u>.68)return 0
  return v< -29.22?366:371
 }
 if(v< -17.78)return u<2.04?371:0
 if(u>23.52||v>18.56)return 0
 if(Math.abs(Math.abs(v)-8.3)<.46&&Math.abs((u%7.7)-3.85)<3.45)return 0
 return 371
}
// Use the court's own surface for the painted lines, planks and soft shadows.
// Filtering the stripe widths avoids fine distant lines breaking into dots.
function surface(T){
 const m=new T.MeshBasicMaterial({side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 parquet;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n parquet=position.xz;')
  s.fragmentShader=`
  varying vec2 parquet;
  float paintGym(float x,float f){
   return clamp((.02+.5*f-abs(x))/f,0.,1.)*min(1.,.04/f);
  }`+s.fragmentShader.replace('#include <color_fragment>',`
   vec2 q=parquet;
   vec2 p=abs(mod(q+vec2(23.1,16.6),vec2(7.7,16.6))-vec2(3.85,8.3));
   vec2 f=max(fwidth(q),vec2(.001));
   vec2 tile=q/vec2(.105,1.9);
   tile.y+=fract(floor(tile.x)*.618);
   vec2 ends=abs(fract(tile)-.5);
   float plank=fract(dot(floor(tile),vec2(.311,.427)));
   float grain=(1.-smoothstep(.025,.17,f.x))*(.08*(plank-.5)-.084*smoothstep(.46,.5,max(ends.x,ends.y)));
   vec3 base=vec3(.63,.385,.155)+grain;
   float side=max(paintGym(p.x-3.03,f.x),paintGym(p.x-2.57,f.x));
   float endline=max(max(paintGym(p.y-6.68,f.y),paintGym(p.y-5.92,f.y)),paintGym(p.y-1.98,f.y));
   float stripe=max(side,max(endline,step(1.98,p.y)*paintGym(p.x,f.x)));
   stripe*=step(p.x,3.05+.5*f.x)*step(p.y,6.70+.5*f.y);
   vec2 mat=1.-smoothstep(vec2(3.56,7.91)-.5*f,vec2(3.56,7.91)+.5*f,p);
   vec2 edge=abs(q);
   float court=mat.x*mat.y*step(edge.x,23.1)*step(edge.y,16.6);
   vec3 green=mix(vec3(.052,.338,.219),vec3(.88,.925,.846),stripe);
   vec3 c=mix(base,green,court);
   float shadow=1.-.26*exp(-p.y*4.)*court-.27*exp(-6.*length(vec2(p.x-3.14,p.y)));
   float falloff=clamp(min(24.-edge.x,19.-edge.y),0.,4.);
   c*=shadow*(.66+.083*falloff);
   vec2 spec=fract((q+vec2(0.,2.))/vec2(7.7,5.2))-.5;
   c+=vec3(.055,.062,.07)*exp(-dot(spec,spec)*11.);
   diffuseColor.rgb=c;
  `)
 }
 return m
}
function netting(T){
 const m=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,color:0x263539})
 m.forceSinglePass=true
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 meshGrid;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n meshGrid=position.xy/.019;')
  s.fragmentShader='varying vec2 meshGrid;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   vec2 f=max(fwidth(meshGrid),vec2(.001));
   vec2 grid=abs(fract(meshGrid)-.5);
   vec2 mask=mix(clamp((.065+.5*f-grid)/f,0.,1.),vec2(.13),smoothstep(.14,.92,f));
   diffuseColor.a=.067+.82*max(mask.x,mask.y);
  `)
 }
 return m
}

export function gym51(T,root,i,nav){
 if(i!==0)return
 const gym=root.children.find(o=>o.userData.label==='体育馆')
 if(!gym||gym.userData.gym51)return
 const shell=gym.isMesh?gym:gym.children.find(o=>o.material?.name==='建筑与景观')
 if(!shell?.geometry.index)return
 gym.userData.gym51=true
 openDoor(T,shell.geometry)
 const level=nav.level
 nav.level=(x,z)=>floor(x,z)??level(x,z)
 const portal=new T.Group(),hall=new T.Group(),lod=new T.LOD()
 portal.position.set(X,H,Z)
 lod.position.copy(portal.position)
 lod.addLevel(hall,0);lod.addLevel(new T.Group(),96,.12)
 gym.add(portal,lod)
 const xyz=[],rgb=[],idx=[],tint=new T.Color()
 function quad(a,b,c,d,color,lit=1){
  const k=xyz.length/3
  tint.setHex(color).multiplyScalar(lit)
  for(const v of [a,b,c,d]){xyz.push(...v);rgb.push(tint.r,tint.g,tint.b)}
  idx.push(k,k+1,k+2,k,k+2,k+3)
 }
 function triangle(a,b,c,color,lit=1){
  const k=xyz.length/3
  tint.setHex(color).multiplyScalar(lit)
  for(const v of [a,b,c]){xyz.push(...v);rgb.push(tint.r,tint.g,tint.b)}
  idx.push(k,k+1,k+2)
 }
 function box(x,y,z,w,h,d,color){
  const l=x-w/2,r=x+w/2,j=z+d/2,k=z-d/2
  const b=[[l,y,j],[r,y,j],[r,y,k],[l,y,k]],t=b.map(v=>[v[0],y+h,v[2]])
  for(let i=0;i<4;i++){const n=(i+1)%4;quad(b[i],b[n],t[n],t[i],color,i%2?.73:.91)}
  quad(...b.reverse(),color,.56);quad(...t,color)
 }
 function line(a,b,r,color,n=4){
  const dir=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize()
  const x=new T.Vector3(Math.abs(dir.y)>.91?1:0,Math.abs(dir.y)>.91?0:1,0).cross(dir).normalize()
  const y=new T.Vector3().crossVectors(x,dir)
  const offset=(p,j)=>{
   const t=Math.PI*2*j/n
   return new T.Vector3().fromArray(p).addScaledVector(x,r*Math.cos(t)).addScaledVector(y,r*Math.sin(t)).toArray()
  }
  for(let j=0;j<n;j++)quad(offset(a,j),offset(a,j+1),offset(b,j+1),offset(b,j),color,.78+.18*Math.cos(2*Math.PI*(j+.5)/n))
 }
 function mesh(name,mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),parent=hall){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  if(mat.vertexColors)g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(idx.slice());g.computeBoundingSphere()
  const obj=new T.Mesh(g,mat)
  obj.name='体育馆 · '+name;parent.add(obj)
  xyz.length=rgb.length=idx.length=0
  return obj
 }
 const silver=0xb4bfbd,slate=0x3e515d,white=0xe1e5dd,blue=0x235e9a
 // Central doors are hinged back inside the existing six-leaf vestibule.
 for(const s of signs){
  box(s*2.54,-.1,-27.91,2.94,3.1,.19,slate)
  box(s*2.245,-.1,-28.5,2.3,2.62,1.04,0x263944)
  box(s*1.065,-.04,-28.55,.066,2.6,1.11,silver)
  box(s*.991,.03,-28.63,.055,2.45,1.04,0x799196)
  box(s*.967,.25,-28.63,.031,1.93,.93,0x466170)
  box(s*.939,1.292,-28.63,.035,.062,.94,0xaa4740)
  box(s*.89,.78,-28.26,.042,.68,.043,0xddd5c0)
  box(s*.926,1.08,-28.26,.07,.043,.042,0xa5b5b9)
  box(s*2.48,0,-23, .24,3.14,9.8,0xc8cdc8)
  box(s*2.335,0,-23,.06,.18,9.68,0x596269)
  box(s*2.33,.18,-23,.08,1.12,9.68,0x74b69e)
  for(let z=-26;z< -18;z+=2.5)box(s*2.28,.19,z,.07,2.63,.098,silver)
 }
 box(0,2.49,-28.54,6.77,.528,1.096,slate)
 box(0,2.475,-29.12,6.78,.072,.12,silver)
 box(0,2.93,-22.97,5.2,.25,9.97,0xc6c7bf)
 box(0,-.127,-28.665,2.15,.129,1.154,0x9d9d99)
 box(0,-.114,-23.344,4.94,.114,9.488,0xadaaa5)
 for(let j=0;j<3;j++){
  box(0,2.89,-26.5+3*j,1.73,.059,.41,0xeffcff)
  box(0,-.003,-26.5+3*j,4.58,.009,.034,0x707776)
 }
 mesh('北门与入口通道',undefined,portal)
 quad([-24,0,-18.6],[24,0,-18.6],[24,0,19.2],[-24,0,19.2],0xffffff)
 mesh('羽毛球场与木地板',surface(T))
 const nets=[]
 for(const x of columns)for(const z of rows){
  for(const s of signs){
   const u=x+s*3.107
   box(u,0,z,.234,.176,.48,0x20487b)
   box(u,.171,z,.106,.317,.197,blue)
   box(u,.46,z,.07,1.099,.068,0x337bb3)
   box(u,1.552,z,.073,.023,.071,0xd7e6ed)
  }
  for(let j=-3;j<3;j++){
   const a=j*1.027,b=(j+1)*1.027,ha=1.524+.00275*a*a,hb=1.524+.00275*b*b
   quad([x+a,ha,z],[x+b,hb,z],[x+b,hb-.068,z],[x+a,ha-.068,z],0xf8f8ea)
   quad([x+a,ha-.754,z],[x+b,hb-.754,z],[x+b,hb-.77,z],[x+a,ha-.77,z],0x394452)
   nets.push([[x+a,ha-.068,z],[x+b,hb-.068,z],[x+b,hb-.754,z],[x+a,ha-.754,z]])
  }
 }
 // Folded roof. The higher east and west panels admit daylight through the
 // triangular strip above the two lower panels. Truss chords follow the folds.
 const chairs=[]
 for(let face=0;face<4;face++){
  const side=face%2,front=face===2
  const pt=(u,h,v)=>[[u,h,v],[-v,h,u],[-u,h,-v],[v,h,-u]][face]
  const block=(u,h,v,w,b,d,c)=>box(...pt(u,h,v),side?d:w,b,side?w:d,c)
  const pane=(l,r,h,b,v,c,t=1)=>quad(pt(l,h,v),pt(r,h,v),pt(r,b,v),pt(l,b,v),c,t)
  const crown=side?21.4:17.06
  const slope=(x,t)=> (15.14+t*(crown-15.14))*(1-Math.abs(x)/27.5)+4.79*Math.abs(x)/27.5
  const roof=(x,t,off=0)=>pt(x,slope(x,t)+off,27.5-(27.5-Math.abs(x))*t)
  const gap=front?2.37:0
  for(const s of signs){
   const k=s*27.5
   quad(pt(s*gap,-.1,27.5),pt(k,-.1,27.5),pt(k,4.8,27.5),pt(s*gap,slope(gap,0),27.5),0x88bba9)
   triangle(roof(0,0),roof(k,0),roof(0,1),side?0xa7adaa:0x949d9c,.85)
   if(!side){
    const a=roof(0,1),b=pt(0,21.4,0),c=roof(k,0)
    triangle(a,b,c,0xd8f2f7)
    for(let j=1;j<14;j++){
     const x=k*j/14
     line(roof(x,1),pt(x,slope(x,1)+4.34*(1-j/14),Math.abs(x)),.072,silver)
    }
   }
   for(let j=0;j<10;j++){
    const t=j/10
    line(roof(0,t,-.1),roof(k,t,-.1),.069,0xc5ccca)
    if(j%2)continue
    line(roof(0,t,-.86),roof(k,t,-.16),.086,white)
    for(let w=0;w<12;w++){
     const v=w/12,r=(w+1)/12
     line(roof(v*k,t,w%2?-.1:-.86+.7*v),roof(r*k,t,w%2?-.86+.7*r:-.1),.052,white)
    }
   }
   line(roof(0,1,-.17),roof(k,1,-.17),.145,white,6)
   for(let j=0;j<4;j++){
    const u=3.28+j*6.18,t=(13.4-u*.49)/(27.5-u)
    const p=roof(u*s,t,-.17)
    line(p,pt(u*s,p[1]-.91,27.5-(27.5-u)*t),.038,slate)
    block(u*s,p[1]-1.01,27.5-(27.5-u)*t,1.38,.17,.52,0x697676)
    block(u*s,p[1]-1.05,27.5-(27.5-u)*t,1.31,.06,.47,0xf8fcfc)
   }
  }
  if(front)pane(-2.4,2.4,3,15.14,27.495,0xb4cec6)
  for(let j=-10;j<=10;j++){
   const u=j*2.12,high=14.93-(Math.abs(u)+1.06)*.379
   if(high<6)continue
   pane(u-1.04,u+1.04,5.62,high,27.37,0xb8dfe4,.9+.1*Math.sin(j*2.6))
   block(u,5.67,27.33,.068,high-5.65,.083,0x91a4ad)
   for(let k=0;k<5;k++){
    const a=u-1.06+k*.424,b=a+.212
    quad(pt(a,5.24,27.2),pt(b,5.24,27.07),pt(b,Math.min(7.66,high),27.07),pt(a,Math.min(7.66,high),27.2),0x407397)
    quad(pt(b,5.24,27.07),pt(b+.212,5.24,27.2),pt(b+.212,Math.min(7.66,high),27.2),pt(b,Math.min(7.66,high),27.07),0x244d79)
   }
  }
  for(let j=-4;j<=4;j++){
   const u=j*4.96
   line(pt(u,4.65,26.75),pt(u,15.05-Math.abs(u)*.379,26.75),.23,white,9)
  }
  block(0,4.97,26.79,46,.54,1.37,white)
  block(0,5.43,26.14,45.92,.086,.125,0x728c99)
  const n=side?4:front?6:10,back=side?24:19.1
  const width=side?8:10,pitch=side?5.4:6.93
  // Tiered stands, with twin half-height treads at each cross aisle.
  for(let r=0;r<n;r++){
   const z=back+.37+r*.74,y=.21+.367*r
   for(let s of signs){
    const start=front?2.55:0,half=side?18.85:22.2
    block(s*(half+start)*.5,0,z,half-start,y,.74,0xa9b3af)
    if(front)block(s*2.53,0,z,.13,3.33,.74,0x9baea9)
   }
   for(let j=-3;j<=3;j++){
    const u=j*pitch
    if(front&&!j)continue
    for(let m=0;m<width;m++){
     const l=u+.543*(m-(width-1)/2)
     if(Math.abs(l)>(side?18.48:21.97))continue
     chairs.push([pt(l,y,z+.028),face,side?0xc94543:front?0x3274b3:0xe4ac37])
    }
   }
   for(let j=-3;j<3;j++){
    const u=(j+.5)*pitch
    block(u,y,z+.18,1.11,.183,.37,0xc9c8ba)
    if(!r){
     for(const k of [0,n-1]){
      const a=k*.74+back+.27,h=k*.367+.21
      line(pt(u,h,a),pt(u,h+.86,a),.043,blue)
     }
     line(pt(u,1.07,back+.27),pt(u,1.07+(n-1)*.367,back+.27+(n-1)*.74),.051,blue)
    }
   }
  }
  if(front){
   block(0,3.1,23.3,5.12,1.87,8.35,0x93b29f)
   block(0,2.9,18.92,5.26,.42,.57,white)
   block(0,7.3,25.36,13.7,3.6,.52,0x343737)
   pane(-6.58,6.58,7.57,10.63,25.08,0xa42527)
  }
 }
 // Dial and lettering are drawn locally, independent of source photography.
 box(0,7.03,25.79,17.5,1.59,.41,0x234572)
 for(let j=0;j<36;j++){
  const a=j*Math.PI/18,b=(j+1)*Math.PI/18
  const p=(t,r,z)=>[r*Math.cos(t),9.95+r*Math.sin(t),z]
  quad(p(a,1.04,25.61),p(b,1.04,25.61),p(b,1.17,25.61),p(a,1.17,25.61),0x273c48)
  quad(p(a,1.04,25.62),p(b,1.04,25.62),p(b,.042,25.62),p(a,.042,25.62),0xe6e6d8)
  if(j%3===0)line(p(a,.87,25.59),p(a,1.02,25.59),.037,slate)
 }
 line([0,9.95,25.56],[.19,10.68,25.56],.038,slate)
 line([0,9.95,25.54],[-.47,10.17,25.54],.053,slate)
 mesh('折顶与看台')
 for(const v of nets)quad(...v,0xffffff)
 mesh('球网',netting(T))
 // A single instanced batch for all four banks of moulded seats.
 quad([-.23,.36,-.222],[.23,.36,-.222],[.23,.34,.155],[-.23,.34,.155],0xffffff)
 quad([-.23,.34,.155],[.23,.34,.155],[.215,.724,.246],[-.215,.724,.246],0xf4f5ef)
 quad([-.215,.724,.246],[.215,.724,.246],[.174,.792,.237],[-.174,.792,.237],0xffffff)
 quad([-.23,.36,-.222],[.23,.36,-.222],[.226,.284,-.19],[-.226,.284,-.19],0xc6c6bb)
 quad([-.15,0,.05],[.15,0,.05],[.174,.35,.048],[-.174,.35,.048],0x575855)
 const seat=mesh('座椅样件')
 hall.remove(seat)
 const seats=new T.InstancedMesh(seat.geometry,seat.material,chairs.length)
 seats.name='体育馆 · 三色座椅'
 const transform=new T.Matrix4()
 chairs.forEach(([p,i,color],j)=>{
  seats.setMatrixAt(j,transform.makeRotationY(-i*Math.PI/2).setPosition(...p))
  seats.setColorAt(j,tint.setHex(color))
 })
 seats.computeBoundingSphere()
 hall.add(seats)
 if(typeof document!=='undefined'){
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=128
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#234572';ctx.fillRect(0,0,1024,128)
  ctx.fillStyle='#f2f1dc';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='82px CampusBrush,CampusSans,CampusSong,sans-serif';ctx.fillText('规格严格　功夫到家',512,67)
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace
  const plate=new T.Mesh(new T.PlaneGeometry(16.9,1.54),new T.MeshBasicMaterial({map:tex}))
  plate.name='体育馆 · 校训';plate.rotation.y=Math.PI;plate.position.set(0,7.82,25.56)
  hall.add(plate)
 }
}
