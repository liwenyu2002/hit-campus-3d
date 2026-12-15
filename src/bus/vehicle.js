import {buildWheel} from './wheels.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {livery} from './paint.js'

const axles=[-1.496,1.482], radius=.347
const {sin,cos,PI}=Math
const vec=(...a)=>new T.Vector3(...a)
const blue=0x12233c,ink=0x10171e,rubber=0x1f2329,silver=0xc2c9d1,white=0xe6ebef
const uv=(x=1820,y=986)=>[x/2048,1-y/1024]

// Bake the shell, trim, lights, axles and wheel treads into one indexed buffer.
// The last attribute encodes the axle pivot or the optical material.
export function coach(){
 const xyz=[],vertices=[],normals=[],uvs=[],types=[],idx=[]
 function vertex(p,n,color,tag,tex=uv()){
  vertices.push(...color);xyz.push(...p);normals.push(...n);uvs.push(...tex);types.push(tag)
 }
 function stamp(g,x,y,z,col,tag=0,rot=null){
  const base=xyz.length/3,c=new T.Color(col)
  if(rot?.isQuaternion)g.applyQuaternion(rot)
  else if(rot)g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)))
  g.translate(x,y,z)
  const p=g.attributes.position,n=g.attributes.normal
  for(let i=0;i<p.count;i++)vertex([p.getX(i),p.getY(i),p.getZ(i)],[n.getX(i),n.getY(i),n.getZ(i)],c,tag)
  if(g.index)for(const j of g.index.array)idx.push(base+j)
  else for(let j=0;j<p.count;j++)idx.push(base+j)
  g.dispose()
 }
 const box=(x,y,z,w,h,d,c,t=0,r=0)=>stamp(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),x,y,z,c,t)
 const rod=(a,b,r,c,t=0)=>{
  const v=vec(...b).sub(vec(...a)),m=vec(...a).addScaledVector(v,.5)
  stamp(new T.CylinderGeometry(r,r,v.length(),8),...m,c,t,new T.Quaternion().setFromUnitVectors(vec(0,1,0),v.normalize()))
 }
 function disc(x,y,z,r,d,c,t=0,axis=2,n=20){
  stamp(new T.CylinderGeometry(r,r,d,n),x,y,z,c,t,axis===0?[0,0,PI/2]:axis===2?[PI/2,0,0]:null)
 }
 function sheet(grid,col=0xffffff,t=0){
  // Order rows from bottom to top. Normals provide a clean curve across the windshield.
  const off=xyz.length/3,w=grid[0].length,c=new T.Color(col)
  for(let j=0;j<grid.length;j++)for(let i=0;i<w;i++){
   const [p,n,tex]=grid[j][i]
   vertex(p,n,c,t,tex)
   const b=off+j*w+i
   if(j&&i)idx.push(b-w-1,b-w,b,b-w-1,b,b-1)
  }
 }
 function decal(x,y,z,w,h,area,sign=-1,tag=0){
  sheet([-1,1].map(v=>[-1,1].map(u=>[[x+sign*u*w/2,y+v*h/2,z],[0,0,sign],
   uv(area[u===-1?0:2],area[v===1?1:3])])),0xffffff,tag)
 }
 // The windscreen, bumper, bead and brow share one curved section. A S-shaped
 // waist line pulls the lower edge of the windscreen up around the A pillars.
 const steps=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
 const unit=t=>Math.max(0,Math.min(1,t)),lerp=(x,y,k)=>x+(y-x)*k
 const crown=t=>Math.max(0,Math.abs(t)-.78)/.22
 function nose(t,y,offset=0,top=0){
  const a=crown(t)*PI/2,sg=t<0?-1:1
  const x=Math.min(.78,Math.abs(t))+.179*sin(a)
  const lean=Math.max(0,y-1.17),basal=Math.max(0,.551-y)
  const dist=.082*x*x+.061*lean*lean-.055*basal
  const z=lerp(-2.595+dist,-2.342,1-cos(a))
  const n=vec(sg*(sin(a)+.164*x*cos(a)),.122*lean+top,-cos(a)).normalize()
  return [[sg*x+offset*n.x,y+offset*n.y,z+offset*n.z],n]
 }
 const bottom=t=>1.014+.035*t*t+.158*Math.pow(Math.abs(t),8)
 const lip=t=>2.405-.067*t*t
 function strip(lo,hi,col,kind=0,offset=0,side=1){
  const f=k=>steps(72,t=>{
   const u=(1-2*t)*side
   return nose(u,lerp(lo(u),hi(u),k),offset)
  })
  sheet(steps(4,f),col,kind)
 }
 const edge=t=>.548+.028*t*t
 strip(t=>.231+.033*t*t,edge,white,0,.014)
 strip(edge,t=>edge(t)+.008,0x586476)
 strip(t=>edge(t)+.008,bottom,white)
 strip(t=>bottom(t)-.002,t=>bottom(t)+.026,0x131e29,0,.007,.982)
 strip(t=>bottom(t)+.023,t=>bottom(t)+.188-.142*t**6,0x0c1523,0,.011,.98)
 // Black frit, a narrow rubber gasket and the sloped glazing proper.
 strip(t=>bottom(t)+.186-.143*t**6,t=>lip(t)-.235+.167*t**8,0x132634,1,.012,.957)
 strip(t=>lip(t)-.246+.169*t**8,t=>lip(t)+.014,0x09111b,0,.013,.96)
 for(const s of [-1,1]){
  sheet(steps(12,k=>steps(6,u=>{
   const t=s*(s===1?1-.061*u:.939+.061*u)
   return nose(t,lerp(bottom(t)-.017,lip(t)+.014,k),.006)
  })),white)
  sheet(steps(10,k=>steps(3,u=>{
   const t=s*(s===1?.949-.019*u:.93+.019*u)
   return nose(t,lerp(bottom(t)+.03,lip(t),k),.013)
  })),ink)
 }
 // Roof return with changing normals, continued across the side rails.
 sheet(steps(9,t=>steps(72,q=>{
  let u=1-2*q,a=t*PI/2
  const [p,n]=nose(u,lip(u)+.012+.147*sin(a),.005)
  p[2]+=.139*(1-cos(a))
  p[0]*=1-.06*(1-cos(a))
  n.y=sin(a);n.z*=cos(a);n.x*=cos(a)
  return [p,n.normalize()]
 })),white)
 box(0,2.444,.022,1.887,.224,4.93,white,0,.105)
 box(0,.452,.015,1.713,.305,4.97,0x172331,0,.098)
 box(0,.738,0,1.812,.461,4.818,0x34404b,0,.08)
 box(0,.23,.031,1.365,.102,4.316,ink)
 // Full under-glass interior. Interior proxies use dark finishes to keep
 // depth through both rows of tinted windows without adding extra draws.
 box(0,2.297,0,1.832,.094,4.827,0x9da5ac)
 box(0,.873,-2.304,1.791,.514,.413,0x263342,0,.072)
 box(0,1.123,-2.262,1.707,.13,.462,0x3b4754,0,.046)
 box(0,1.183,-2.282,1.667,.027,.32,0x71808f)
 for(let j=0;j<15;j++)box(.268+.027*j,1.198,-2.328,.015,.006,.067,ink)
 box(-.459,1.169,-2.161,.56,.158,.264,ink,0,.072)
 stamp(new T.TorusGeometry(.208,.018,8,32),-.461,1.202,-1.958,ink,0,[-.83,0,0])
 rod([-.461,1.195,-1.94],[-.461,.702,-2.18],.036,ink)
 for(const s of [-1,1]){
  box(s*.922,.956,.132,.049,.486,4.439,0x334252)
  rod([s*.642,2.103,-1.162],[s*.642,2.103,2.163],.013,silver)
  for(let z of [-1.16,.08,.826,1.556,2.19]){
   if(s>0&&z===.08)continue
   box(s*.55,1.232,z,.482,.655,.138,0x304862,0,.065)
   box(s*.55,1.287,z-.052,.454,.522,.103,0x506e8d,0,.048)
   box(s*.55,1.423,z-.084,.378,.166,.108,0x758a9d,0,.045)
   for(let d of [-.121,.121])rod([s*.55+d,1.473,z],[s*.55+d,1.641,z],.019,silver)
   rod([s*.55-.122,1.647,z],[s*.55+.122,1.647,z],.021,0xdd9e32)
  }
 }
 rod([.69,.651,-.128],[.69,2.241,-.128],.019,0xeba729)
 rod([.176,1.25,-2.224],[.71,1.25,-2.224],.017,0xecad33)
 // Offset front emblems and display segments follow the glazing curvature.
 const panel=[0,1].map(v=>steps(24,t=>{
  const x=.533-t*1.066,y=lip(x)-.205+.144*v
  return [...nose(x,y,.016),uv(518+832*t,914-132*v)]
 }))
 sheet(panel,0xd6efee,4)
 // Moulded headlamp pockets: perimeter gasket, inward lip, reflector bowl,
 // fluted bezels, lens and a thin running light following the actual curve.
 function light(s,low){
  const cy=low?.389:.749,cx=low?.704:.678
  const path=(low?[[.552,.474],[.612,.49],[.796,.503],[.844,.461],[.842,.302],[.772,.272],[.603,.281],[.555,.326]]:
   [[.441,.738],[.542,.812],[.727,.907],[.827,.891],[.838,.721],[.797,.602],[.63,.594],[.485,.633]])
  const rim=new T.CatmullRomCurve3(path.map(([u,y])=>vec(u,y,0)),true,'centripetal')
  const ring=(scale,depth,turn)=>steps(42,t=>{
   const pos=rim.getPoint(s>0?t:1-t)
   const x=s*lerp(cx,pos.x,scale),y=lerp(cy,pos.y,scale)
   const [p,n]=nose(x,y,depth)
   n.addScaledVector(vec(x-cx*s,y-cy,0).normalize(),turn).normalize()
   return [p,n]
  })
  const d=low?.019:0
  for(const [u,v,c] of [
    [[1.126,d+.001,.3],[1.055,d+.019,.56],white],
    [[1.055,d+.019,.56],[1,d+.017,-.8],0x9da9b3],
    [[1,d+.017,-.8],[.925,d+.008,-.91],0x25303a],
    [[.925,d+.008,-.91],[0,d+.018,0],0x0d1821]]){
     sheet([ring(...u),ring(...v)],c)
  }
  const x=(low?.708:.699)*s,y=cy-.004
  const z=nose(x,y,d+.022)[0][2]
  const k=low?.665:1
  for(const [r,dz,col] of [[.113,0,0x29333a],[.101,.009,0xb5c1bf],[.092,.013,0x596771],[.078,.016,low?0x304653:0xe9ece5]]){
   disc(x,y,z-dz,r*k,.009,col,0,2,32)
  }
  for(let i=0;i<24;i++){
   const a=i*PI/12
   rod([x+.081*k*cos(a),y+.081*k*sin(a),z-.019],[x+.093*k*cos(a),y+.093*k*sin(a),z-.016],.0026,0xeaf0ee)
  }
  stamp(new T.SphereGeometry(.067*k,24,14).scale(1,1,.33),x,y,z-.021,low?0x637581:0xfff6df,low?8:2)
  if(!low){
   const band=t=>{const a=rim.getPoint(t);return nose(a.x*s,a.y,.02)[0]}
   let p=band(.789)
   for(let i=1;i<=17;i++){
    const q=band((.789+i*.025)%1)
    rod(p,q,.0085,0xe8eeee,2);p=q
   }
  }
 }
 for(const s of [-1,1]){
  light(s,true);light(s,false)
  rod([.86*s,1.312,-2.421],[1.055*s,1.394,-2.559],.021,ink)
  rod([1.055*s,1.394,-2.559],[1.063*s,1.577,-2.569],.018,ink)
  box(1.075*s,1.583,-2.594,.163,.313,.087,ink,0,.043)
  box(1.075*s,1.583,-2.545,.139,.279,.009,0x8096a2,0,.003)
  const x=.421*s
  const w=(u,y)=>nose(u,y,.027)[0]
  rod(w(x-.239,1.106),w(x+.094,1.206),.011,ink)
  rod(w(x-.226,1.093),w(x+.092,1.187),.006,rubber)
  disc(x-.225,1.104,-2.599,.021,.032,ink)
  for(let j=0;j<5;j++)rod(w(x-.316+j*.127,1.211),w(x-.189+j*.127,1.211),.009,ink)
 }
 disc(0,.89,-2.596,.055,.009,0x929ca6)
 disc(0,.89,-2.603,.047,.007,0x134a84)
 rod([-.035,.889,-2.609],[.032,.889,-2.609],.005,silver)
 box(0,.712,-2.59,.229,.138,.057,ink,0,.028)
 for(let j=0;j<5;j++)box(0,.671+.022*j,-2.621,.16+j*.009,.006,.008,0x4c5963)
 box(0,.406,-2.612,.477,.163,.026,0xbcc5c2,0,.011)
 decal(0,.41,-2.627,.439,.126,[1,781,490,913])

 box(0,2.585,-.505,1.34,.085,2.45,ink,0,.039)
 box(0,2.646,-.505,1.396,.184,2.502,white,0,.082)
 for(const z of [-.98,-.04]){
  disc(0,2.74,z,.397,.018,silver,0,1,24)
  disc(0,2.752,z,.362,.014,0x333944,0,1,24)
  for(let i=0;i<9;i++){
   const u=(i-4)*.075
   box(u,2.766,z,.014,.013,2*Math.sqrt(.125-u*u),0x8a949f)
  }
 }
 for(const s of [-1,1]){
  box(s*.926,2.306,0,.051,.16,4.738,0x172739)
  box(s*.926,1.214,0,.052,.045,4.73,0x161c28)
  const widths=[-2.42,2.42]
  for(const z of axles){
   widths.push(z-.412,z+.412)
   for(let j=0;j<=22;j++)widths.push(z-.402*cos(j*PI/22))
  }
  widths.sort((a,b)=>s*(b-a))
  sheet([0,1].map(k=>widths.map(z=>{
   const u=Math.min(...axles.map(q=>Math.abs(z-q)))
   const y=k?1.212:u>.406?.274:.361+Math.sqrt(Math.max(0,.402**2-u**2))
   return [[s*.958,y,z],[s,0,0],uv(850-z*s*174,752-(y-.274)*336)]
  })))
  // Riveted lower panels, service slots and side access seams.
  for(let k=0;k<9;k++)box(s*.962,.512+k*.029,2.115,.009,.011,.281,ink)
  for(let z of [-1.057,-.099,.959,1.987]){
   box(s*.962,.763,z,.006,.82,.008,0x273043)
   for(let y of [.422,1.08])disc(s*.966,y,z,.013,.012,silver,0,0,8)
  }
  // Continuous smoked glazing with a subtle sky pattern printed behind it.
  sheet([1.212,1.528,1.869,2.17,2.364].map(y=>[2.383*s,-2.34*s].map(z=>
    [[s*(.955+.006*sin((y-1.23)*2.7)),y,z],[s,(y-1.8)*.053,0],uv(850-z*s*174,752-(y-.274)*336)])),0xffffff,1)
  for(const [lo,hi] of [[-2.401,-1.91],[-1.083,1.067],[1.896,2.404]])box(.951*s,.278,(lo+hi)*.5,.023,.038,hi-lo,silver)
  for(let y of [1.21,2.405])box(.953*s,y,0,.022,y>2?.067:.031,4.84,y>2?blue:silver)
  for(let z of [-2.342,-1.406,-.394,.541,1.476,2.37])box(.963*s,1.797,z,.016,1.16,.022,ink)
  box(s*.96,1.784,-2.011,.014,1.16,.02,ink)
  box(s*.96,1.439,-1.947,.015,.014,.817,ink)
  for(let z of [-2.313,2.311]){
   box(s*.965,.547,z,.019,.063,.112,0xffa542,3,.008)
   box(s*.969,.547,z,.018,.025,.071,0xffb444,3)
  }
  for(const [j,z] of axles.entries()){
   const tag=6+j
   buildWheel({stamp,rod,disc,box},s,z,tag)
   // Rolled arch lip with a recessed shadow return and body-side welting.
   const bead=[[-.032,.402],[.002,.42],[.016,.409],[.021,.393],[.005,.38],[-.09,.376]]
   for(let k=0;k<bead.length-1;k++){
    const rows=[k,k+1].map(j=>steps(36,t=>{
     const a=PI*(s>0?1-t:t)
     const [x,r]=bead[j]
     return [[s*(.954+x),.36+r*sin(a),z+r*cos(a)],vec(s*(1-Math.abs(j-2.2)*.25),(.49-.25*j)*sin(a),(.49-.25*j)*cos(a)).normalize()]
    }))
    sheet(rows,[blue,0xc6d2dc,0x8d9ba6,0x2e3740,rubber][k])
   }
   let p
   for(let k=0;k<=20;k++){
    const a=k*PI/20,q=[s*.961,.36+.398*sin(a),z+.398*cos(a)]
    if(p)rod(p,q,.004,silver)
    p=q
   }
  }
 }
 // Two leaves behind the front wheel on the kerb side.
 for(let i=0;i<2;i++){
  const z=-.804+i*.433
  box(.967,.718,z,.025,.967,.431,ink)
  box(.967,1.78,z-.199,.029,1.192,.042,ink)
  box(.967,1.78,z+.199,.029,1.192,.042,ink)
  box(.967,2.323,z,.029,.086,.403,ink)
  box(.978,1.328,z,.009,1.977,.367,0x19334b,1)
  box(.985,1.2,z,.008,.031,.377,0x272c30)
  box(.984,.289,z,.013,.027,.385,silver)
 }
 disc(.99,1.098,-1.083,.047,.025,0xe3b645,0,0)
 for(const s of [-1,1]){
  // The former outer face at 0.958 coincided with the printed side
  // and cut through the curved glazing above it. Recess the return.
  box(.866*s,1.311,2.395,.164,2.094,.228,white,0,.081)
  box(.952*s,.745,2.417,.014,.923,.012,ink)
 }
 // Rear fascia, ventilation, top brake repeater.
 box(0,1.367,2.39,1.873,2.182,.29,white,0,.103)
 box(0,1.805,2.524,1.786,1.083,.075,ink,0,.036)
 box(0,1.796,2.567,1.698,.927,.014,0x152e40,1)
 decal(0,1.972,2.579,1.147,.268,[1373,781,2027,929],1,4)
 decal(0,.813,2.541,1.826,.831,[1722,425,2045,752],1)
 box(0,.787,2.544,1.046,.343,.021,blue)
 for(let j=0;j<6;j++)box(0,.68+j*.042,2.561,.91,.016,.012,ink)
 box(0,2.373,2.523,.621,.053,.025,0xd33224,5)
 for(const s of [-1,1]){
  box(s*.753,.803,2.55,.185,.586,.045,ink,0,.021)
  for(const [y,c,t] of [[.99,0xfea54d,3],[.808,0xe23529,5],[.627,0xbd261a,5]])
   disc(s*.753,y,2.58,.074,.034,c,t)
 }
 decal(0,.494,2.564,.451,.131,[0,780,490,913],1)
 const opaque=[],clear=[]
 for(let i=0;i<idx.length;i+=3){
  const list=types[idx[i]]===1?clear:opaque
  list.push(idx[i],idx[i+1],idx[i+2])
 }
 const g=new T.BufferGeometry()
 for(const [key,items,n] of [['position',xyz,3],['normal',normals,3],['color',vertices,3],['uv',uvs,2],['optics',types,1]])
  g.setAttribute(key,new T.Float32BufferAttribute(items,n))
 g.setIndex([...opaque,...clear])
 g.addGroup(0,opaque.length,0)
 g.addGroup(opaque.length,clear.length,1)
 g.computeBoundingSphere()
 return g
}

// The parallel-light shadow map is cached by the campus viewer. Moving
// vehicles have their own contact shadow and lamp spill so they never burn
// stale silhouettes into that map. Neither effect requires another light.
function footprint(lamps){
 const canvas=document.createElement('canvas')
 canvas.width=256;canvas.height=512
 const c=canvas.getContext('2d')
 c.save()
 if(lamps){
  for(let x of [90,166]){
   c.save();c.translate(x,406);c.scale(.72,3.2)
   let g=c.createRadialGradient(0,0,0,0,0,120)
   for(let [r,a] of [[0,.61],[.37,.32],[1,0]])g.addColorStop(r,'rgba(255,237,191,'+a+')')
   c.fillStyle=g;c.fillRect(-120,-120,240,240);c.restore()
  }
  c.globalCompositeOperation='destination-in'
  for(const [x,y] of [[0,512],[256,0]]){
   const fade=c.createLinearGradient(0,0,x,y)
   for(const [p,v] of [[0,0],[.17,1],[.74,1],[1,0]])fade.addColorStop(p,'rgba(0,0,0,'+v+')')
   c.fillStyle=fade;c.fillRect(0,0,256,512)
  }
 }else{
  const image=c.createImageData(256,512)
  for(let j=0;j<512;j++)for(let i=0;i<256;i++){
   const x=Math.abs(i-128),z=Math.abs(j-256)
   const d=Math.hypot(Math.max(0,x-61)*1.23,Math.max(0,z-181))
   const wheel=Math.hypot((x-65)*1.42,z-116)
   image.data[4*(j*256+i)+3]=Math.min(244,173*Math.exp(-d*d/998)+80*Math.exp(-wheel*wheel/173))
  }
  c.putImageData(image,0,0)
 }
 c.restore()
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
 const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,blending:lamps?T.AdditiveBlending:T.NormalBlending,polygonOffset:true,polygonOffsetUnits:-2,polygonOffsetFactor:-1})
 const plane=new T.Mesh(new T.PlaneGeometry(lamps?5.45:3.32,lamps?6.8:6.56),mat)
 plane.rotation.x=-PI*.5;plane.position.set(0,.024,lamps?-5.89:0)
 return plane
}
export function fleet(size,probe,period,weather,beam){
 const geometry=coach(),map=livery(),contact=footprint(false),spill=footprint(true)
 const make=()=>{
  const wheel={value:0},brake={value:0}
  const m=new T.MeshStandardMaterial({vertexColors:true,map,roughness:.42,metalness:.16})
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{campus31:probe,period31:period,sky31:{value:weather},sun31:beam,wheel,brake})
   s.vertexShader='attribute float optics; varying float kind31; uniform float wheel;\n'+s.vertexShader
   s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>',`
    #include <beginnormal_vertex>
    kind31=optics;
    mat2 axle=mat2(cos(wheel),-sin(wheel),sin(wheel),cos(wheel));
    if(optics>5.5&&optics<7.5)objectNormal.yz=axle*objectNormal.yz;
   `).replace('#include <begin_vertex>',`
    #include <begin_vertex>
    if(optics>5.5&&optics<7.5){
     vec2 centre=vec2(.347,optics<6.5?-1.496:1.482);
     transformed.yz=centre+axle*(transformed.yz-centre);
    }
   `)
   s.fragmentShader='varying float kind31;uniform samplerCube campus31; uniform sampler2D sky31;uniform float period31, brake;uniform vec3 sun31;\n'+s.fragmentShader
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    float night=1.-step(.45,abs(period31-2.));
    float dusk=1.-step(.45,abs(period31-1.));
    if(kind31>.5&&kind31<1.5){
     vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
     float f=pow(1.-max(0.,dot(normalize(vViewPosition),normal)),3.);
     vec3 near=textureLod(campus31,r,1.48).rgb;
     vec2 st=vec2((atan(r.z,r.x)-atan(sun31.z,sun31.x))*.159155+.59497,.5-asin(clamp(r.y,-.9999,.9999))*.31831);
     vec3 sky=textureLod(sky31,st,1.4).rgb;
     sky=(1.-exp(-sky*1.23))*mix(vec3(1.),vec3(.98,.643,.38),dusk)*mix(vec3(1.),vec3(.098,.18,.367),night);
     vec3 reflected=mix(near,sky,smoothstep(.05,.89,r.y)*.65);
     float printed=smoothstep(.095,.47,diffuseColor.b);
     float skyF=.25+.54*f;
     diffuseColor.a=clamp(.785+.154*f+printed*.084,.65,.984);
     outgoingLight=outgoingLight*.52+skyF*reflected*.82+vec3(.004,.007,.01);
     // A continuous tint keeps subpixel livery edges stable during a close pass.
     float blue31=smoothstep(-.022,.03,diffuseColor.b-diffuseColor.r*.98)*smoothstep(.041,.14,diffuseColor.b);
     outgoingLight+=diffuseColor.rgb*(.28*blue31);
    }else if(kind31>7.5){
     outgoingLight+=vec3(.86,.93,1.)*(night*2.54+dusk*.62);
    }else if(kind31>1.5&&kind31<5.5){
     if(kind31<2.5)outgoingLight+=vec3(1.,.93,.74)*(.51+night*3.4+dusk*1.2);
     else if(kind31<3.5)outgoingLight+=vec3(1.,.265,.031)*(.51+night*1.44);
     else if(kind31<4.5)outgoingLight+=diffuseColor.rgb*(.47+.51*night);
     else outgoingLight+=vec3(1.,.043,.012)*(.18+.37*night+brake*1.05);
    }
    if(kind31<.5||kind31>5.5){
     vec3 dir=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
     vec3 seen=textureLod(campus31,dir,2.2).rgb;
     float rim31=pow(1.-max(0.,dot(normalize(vViewPosition),normal)),3.);
     float chrome=smoothstep(.1,.42,diffuseColor.r)*step(5.5,kind31);
     outgoingLight+=seen*(.028+.135*rim31+.22*chrome);
     if(kind31>5.5&&kind31<7.5)outgoingLight*=.86+.14*max(0.,normal.y);
    }
    #include <opaque_fragment>
   `.replace(/\bnear\b/g,'street31'))
  }
  const clear=new T.MeshStandardMaterial({vertexColors:true,map,transparent:true,roughness:.118,metalness:.22,depthWrite:false})
  clear.onBeforeCompile=m.onBeforeCompile
  const body=new T.Mesh(geometry,[m,clear])
  body.receiveShadow=true
  const root=new T.Group()
  root.name='校园巴士 · 星空'
  const shadow=contact.clone(),light=spill.clone()
  root.add(body,shadow,light)
  function update(p){
   root.position.set(p.x,p.y+.007,p.z)
   root.rotation.set(p.pitch,p.yaw,0,'YXZ')
   wheel.value=(p.s/radius)%(PI*2)
   brake.value=p.v<2.28?1:0
   light.visible=(period.value===2||period.value===1)&&Math.abs(p.pitch)<.016
   light.material.opacity=period.value===2?.54:.127
   shadow.material.opacity=period.value===2?.72:.94
  }
  return {root,update}
 }
 return Array.from({length:size},make)
}

