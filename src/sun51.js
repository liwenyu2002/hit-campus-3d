import {roomShader} from './finishes.js'
// 二校区主楼，北侧大厅与南侧门廊共用原有台阶、框架与十一折采光顶。
// 校方照片 https://power.hit.edu.cn/2022/1110/c16342a289173/page.htm
// https://civil.hit.edu.cn/2024/0510/c8435a344338/page.htm
// https://news.hit.edu.cn/2020/0914/c420a219779/page.htm
// 中间通道与门扇开启宽度为推估。所有尺寸均在模型局部坐标内。
const centre = -1

// Keep the original mesh and material, including the UVs on both curtain walls.
// Plane cuts are confined to the z ranges of the two doors, two cross-walls and
// a round post on the centre line. Retain the portions above the lintels.
function openings(T, g) {
  const p = g.attributes.position, indices = g.index.array
  const out = [], cuts = []
  function coord(i,k) {
    return i < p.count ? p.array[i*3+k] : cuts[i-p.count][k]
  }
  function clip(poly,k,sign,t) {
    const outside = [], inside = []
    let a = poly[poly.length-1], da = sign*(coord(a,k)-t)
    for (const b of poly) {
      const db = sign*(coord(b,k)-t)
      if (da*db<0) {
        const f = da/(da-db), j = p.count+cuts.length
        const q = [0,1,2].map(s=>coord(a,s)*(1-f)+coord(b,s)*f)
        cuts.push([...q,a,b,f])
        outside.push(j)
        inside.push(j)
      }
      if (db<=0) inside.push(b)
      if (db>=0) outside.push(b)
      a=b
      da=db
    }
    for(let i=2;i<outside.length;i++) out.push(outside[0],outside[i-1],outside[i])
    return inside
  }
  for(let j=0;j<indices.length;j+=3) {
    const a=indices[j], b=indices[j+1], c=indices[j+2]
    const lo=Math.min(p.getX(a),p.getX(b),p.getX(c))-centre
    const hi=Math.max(p.getX(a),p.getX(b),p.getX(c))-centre
    if(lo<3.22 && hi> -3.22) {
      const z0=Math.min(p.getZ(a),p.getZ(b),p.getZ(c))
      const z1=Math.max(p.getZ(a),p.getZ(b),p.getZ(c))
      const y0=Math.min(p.getY(a),p.getY(b),p.getY(c))
      // Remove the central partition of the old shallow vestibule.
      if(lo>-.34 && hi<.34 && z0>-.14 && z1<5.39 && z1>5) continue
      let w=0,h=0
      if(z0>7.91 && z1<9) {w=1.836; h=3.353}
      else if(z0> -59.4 && z1< -58.15) {w=1.636; h=3.31}
      else if(z0> -24.4 && z1< -23.7) {w=3.18; h=3.204}
      else if(z0>-.2 && z1<.4) {w=3.18; h=3.204}
      else if(z0> -28.5 && z1< -27.8 && lo>-.3 && hi<.3) {w=.31; h=3.204}
      if(w && lo<w && hi> -w && y0<h) {
        let poly=clip([a,b,c],0,-1,centre-w)
        if(poly.length>=3) poly=clip(poly,0,1,centre+w)
        if(poly.length>=3) clip(poly,1,1,h)
        continue
      }
    }
    out.push(a,b,c)
  }
  if(!cuts.length && out.length===indices.length) return
  for(const [key,attr] of Object.entries(g.attributes)){
    const n=attr.itemSize, dst=new attr.array.constructor(n*(p.count+cuts.length))
    dst.set(attr.array)
    for(let j=0;j<cuts.length;j++){
      const [,,,a,b,t]=cuts[j]
      for(let k=0;k<n;k++) dst[(p.count+j)*n+k]=dst[a*n+k]*(1-t)+dst[b*n+k]*t
    }
    g.setAttribute(key,new T.BufferAttribute(dst,n,attr.normalized))
  }
  g.setIndex(out)
}

// The original 2D map blocks the building as a whole. Supply heights only on
// level one. The independent flight obstacle map still includes the full roof.
function hallLevel(x,z) {
  if(z< -63 || z>22 || x< -28 || x>26) return null
  const u=Math.abs(x-centre)
  if(z< -59.54) {
    if(u>5.19) return null
    if(z< -62.484) return 101
    const step=Math.min(5,Math.floor((z+62.484)/.368))
    if(u>4.99-step*.084-.19) return u>5.01?101:0
    return 108+7*step
  }
  if(z< -57.86) return u<1.28?144:0
  if(z< -24.5) {
    if(u>25.96) return 0
    if(Math.abs(u-21.01)<.63&&Math.abs(z+42)<11.4&&Math.abs(z+42-Math.round((z+42)/8.95)*8.95)<2.63)return 0
    if(Math.abs(u-3.42)<.39 && z< -55.69) return 0
    if(Math.abs(u-24.51)<.74 && Math.abs(z+27.41-4.91*Math.round((z+27.41)/4.91))<.7) return 0
    if(Math.abs(z+28.131)<.66 && u>3.6 && u<22.1 && Math.abs(u-4.274*Math.round(u/4.274))<.66) return 0
    return 144
  }
  if(z<.74) return u<2.73?145:0
  if(z<8.93) {
    if(u>20.8 || (z>7.78 && u>1.44)) return 0
    if(z<5.67 && u>3.22 && Math.abs(u-3.95*Math.round(u/3.95))<.7) return 0
    if(z>5.1 && Math.abs(u-3.81)<.43) return 0
    return 146
  }
  if(u>3.8) return null
  if(Math.abs(z-16.14)<.99 && Math.abs(u-1.838)<.99) return 0
  if(z>21.47) return 101
  return 101+Math.round(7.5*Math.min(6,1+Math.floor((21.47-z)/.385)))
}

function inlay(T,group) {
  const g=new T.PlaneGeometry(53.16,34.6,12,8)
  g.rotateX(-Math.PI/2)
  g.translate(centre,.873,-41.55)
  const m=new T.MeshStandardMaterial({roughness:.34,metalness:.045})
  m.onBeforeCompile=s=>{
    roomShader(s)
    s.vertexShader='varying vec2 atrium51;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\natrium51=position.xz;')
    s.fragmentShader='varying vec2 atrium51;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 q=atrium51+vec2(1.,42.);
      vec2 fw=max(vec2(.0005),fwidth(q));
      float aa=min(.17,max(.001,.52*max(fw.x,fw.y)));
      vec2 b=abs(mod(q,vec2(10.8,12.))-vec2(5.4,6.));
      float d=max(b.x-4.42,b.y-5.02);
      vec2 corner=vec2(5.4,6.)-b;
      float d2=max(corner.x,corner.y);
      // Integrate the visible width of the narrow inlays over the pixel footprint.
      float width=mix(fw.y,fw.x,smoothstep(-aa,aa,b.x-b.y+.6));
      vec2 bars=clamp((.134+.5*width-abs(vec2(d,d+1.04)))/width,vec2(0.),vec2(min(1.,.268/width)));
      float mask=clamp(bars.x+bars.y,0.,1.);
      mask=max(mask,(1.-smoothstep(.068-aa,.068+aa,abs(d2-.198)))*min(1.,.12/aa));
      vec3 c=mix(vec3(.76,.728,.672),vec3(.474,.465,.44),1.-smoothstep(.52-aa,.52+aa,abs(d+.52)));
      c=mix(c,vec3(.112,.079,.068),mask);
      vec2 grout=.6*abs(fract(q/.6+.5)-.5);
      vec2 seams=clamp((.003+.5*fw-grout)/fw,vec2(0.),min(vec2(1.),.006/fw));
      c*=1.-.33*max(seams.x,seams.y);
      vec3 surf=vec3(q*.247,1.);
      c*=mix(vec3(1.),surfaceGrain(surf),.64);
      float polish=1.-texture(finishRelief,surf).b;
      vec2 tile=floor(q/.6);
      c*=1.+.016*sin(dot(tile,vec2(1.91,4.072)))*(1.-smoothstep(.12,.48,width));
      vec2 edge=vec2(22.5,13.85)-abs(q);
      float light=smoothstep(-3.,3.,min(edge.x,edge.y));
      // A blurred projection of the same 11 blue ridges on polished stone.
      vec3 eye=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
      vec2 sky=q-eye.xz*10.5/max(eye.y,.08);
      float scale=4.84545;
      float ridge=abs(fract(sky.x/scale)-.5);
      float glass=smoothstep(.05,.26,ridge);
      float inside=1.-smoothstep(-2.,1.,max(abs(sky.x)-22.,abs(sky.y)-13.));
      vec3 sheen=mix(vec3(.12,.18,.25),vec3(.87,.94,1.),glass);
      c=mix(c,sheen,(.178+.125*polish)*inside);
      // Project the strip roof and transverse frame through the sunlight.
      #if NUM_DIR_LIGHTS>0
       vec3 beam=inverseTransformDirection(directionalLights[0].direction,viewMatrix);
       vec2 footprint51=q+beam.xz*10.42/max(.14,beam.y);
       vec2 beamD=abs(fract(footprint51/vec2(scale,3.647)+vec2(0.,.5))-.5);
       float zone=1.-smoothstep(-.91,.24,max(abs(footprint51.x)-23.,abs(footprint51.y)-14.31));
       float lattice=smoothstep(.018,.109,beamD.x)*smoothstep(.006,.076,beamD.y);
       c*=mix(.94,1.275,zone*lattice);
       c+=vec3(.091,.061,.024)*zone*lattice;
      #endif
      vec2 pier=vec2(abs(q.x)-24.51,mod(q.y+2.595,4.91)-2.455);
      vec2 roundPier=vec2(mod(q.x+2.137,4.274)-2.137,q.y-13.869);
      float feet=min(length(pier),length(roundPier)+2.*(1.-step(2.,abs(q.x))));
      diffuseColor.rgb=c*mix(.741,1.04,light)*mix(.54,1.,smoothstep(.28,1.17,feet));
    `).replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      totalEmissiveRadiance+=diffuseColor.rgb*vec3(.125,.129,.135)*(.56+.44*light);
    `)
  }
  const floor=new T.Mesh(g,m)
  floor.name='阳光大厅 · 浅石通道与深褐拼花'
  floor.receiveShadow=true
  group.add(floor)
}

function fittings(T,group) {
  const parts=[], lamps=[], tubes=[]
  const box=(x,y,z,w,h,d,col,a=0)=>parts.push([x+centre,y,z,w,h,d,col,a])
  const glow=(x,y,z,w,h,d)=>lamps.push([x+centre,y,z,w,h,d,0xfff5dc,0])
  const cream=0xe5e3db, silver=0x9aabae, graphite=0x454342, warm=0xbcb2a1
  // Link from the tall south foyer to the low, covered edge of the atrium.
  box(0,.86,-12,6.42,.11,24.32,0xccc8be)
  box(0,3.29,-12,6.5,.18,24.14,cream)
  for(const s of [-1,1]){
    box(s*3.23,2.04,-11.98,.22,2.49,24.4,cream)
    box(s*3.08,1.025,-11.98,.095,.25,24.29,graphite)
    box(s*2.61,.922,-12,.099,.017,24.15,0x755d53)
    box(s*2.4,3.168,-12,.054,.075,24.1,silver)
    for(let j=0;j<10;j++) {
      const z=-1.2-j*2.4
      box(s*3.112,2.15,z,.038,2.05,.034,silver)
      box(s*3.092,2.85,z,.038,.041,2.4,warm)
      glow(s*1.67,3.162,z,.178,.073,1.08)
    }
    for(const z of [-24.29,.32]){
      box(s*3.135,2.02,z,.245,2.44,.23,silver)
      box(s*3.13,1.06,z,.29,.38,.29,graphite)
    }
    for(const [z,w,h] of [[8.47,1.835,3.34],[-59,1.64,3.3]]) {
      box(s*w,2.115,z,.111,2.509,.31,0xd5d7d4)
      box(s*(w+.123),1.97,z,.042,1.06,.5,0xc0b49a)
      box(s*w,1.04,z,.139,.276,.36,graphite)
      box(s*(w-.046),2.08,z,.055,2.358,.057,silver)
    }
  }
  // The north lintel is recessed under the bowed gallery.
  box(0,3.166,-24.335,6.51,.16,.27,silver)
  box(0,3.216,.29,6.51,.185,.39,silver)
  box(0,3.313,-59,3.36,.117,.34,cream)
  box(0,3.337,8.458,3.84,.084,.32,cream)
  box(0,.9,-24.18,6.27,.056,.41,warm)
  box(0,.878,-59.05,3.42,.055,.54,0x919395)
  box(0,.919,8.346,3.72,.058,.64,0x909295)
  // Redress the south lobby's paneled, dark-footed piers and rows of pendants.
  for(let j=-5;j<=5;j++){
    if(!j) continue
    const x=3.95*j
    box(x,1.265,2.544,.604,.737,5.41,graphite)
    for(let k=0;k<7;k++) box(x,1.66+.839*k,2.53,.526,.024,5.34,0x838988)
    for(const s of [-1,1]) box(x+s*.212,4.24,5.208,.022,5.2,.05,silver)
  }
  for(let j=-3;j<=3;j++){
    const x=j*3.95
    for(let k=-2;k<=2;k++){
      const z=6.341+.481*k
      for(const s of [-1,1]) {
        const l=.41+.18*(2-Math.abs(k))
        tubes.push([x+s*.39+centre,7.22-l*.5,z,.101,l,.101,0xd6d4cf,0])
        glow(x+s*.39,7.199-l,z,.136,.057,.136)
      }
    }
  }
  for(let k=0;k<4;k++)box(0,4.12+k*.84,.044,7.32,.026,.112,0x9c9a95)
  for(const s of [-1,1])box(s*1.74,5.527,.052,.024,3.49,.118,0x9c9a95)
  for(let j=-5;j<=5;j++){
    if(j===0)continue
    const x=j*4.274
    for(let k=0;k<3;k++){
      const y=1.09+3.227*k
      box(x,y+1.165,-24.294,.076,2.34,.106,silver)
      box(x,y+1.823,-24.292,3.92,.068,.114,silver)
      for(const side of [-1,1]){
        box(x+side*1.006,y+1.172,-24.302,.058,2.35,.079,silver)
        if(!k)box(x+side*.153,y+.807,-24.384,.038,.567,.066,0xb8ab97)
      }
    }
  }
  // Fascia seams follow the existing curve. The gallery lights sit just beneath
  // the slab. No temporary exhibitions or banners are permanently attached.
  const arc=j=>-28.081-1.99*Math.max(0,1-j*j/82)
  for (const y of [3.201,6.447,9.697]){
    for(let j=-12;j<12;j++){
      const z=arc(j), v=arc(j+1), x=1.8*(j+.5)
      const len=Math.hypot(1.8,v-z), a=-Math.atan2(v-z,1.8)
      box(x,y+.247,(z+v)*.5-.083,len,.51,.138,0xe2dfd9,a)
      box(x,y+.036,(z+v)*.5-.092,len,.053,.155,silver,a)
      box(x-.9,y+.856,z-.079,.046,.693,.072,silver)
      if(j%2===0)glow(x,y-.03,z+.73,1.11,.048,.146)
    }
    for(const s of [-1,1]){
      for(let j=0;j<18;j++){
        const z=-57.19+j*1.881
        box(s*22.235,y+.283,z,.119,.496,1.866,cream)
        box(s*22.181,y+.916,z,.074,.692,.048,silver)
        if(j%2===0)glow(s*23.33,y-.033,z,.152,.056,.94)
      }
      box(s*22.182,y+.075,-41.22,.068,.06,33.79,silver)
      // Narrow window frames along the two wings.
      for(let j=0;j<7;j++){
        const z=-27.41-4.91*j
        box(s*26.335,y-1.01,z,.113,2.16,.081,silver)
        box(s*26.32,y-.517,z,.123,.08,3.89,0x757f7d)
      }
    }
  }
  // Timber slats on recessed steel legs leave the entire centre aisle open.
  for(const side of [-1,1])for(const z of [-50.95,-42,-33.05]){
    const x=side*21.01
    for(let i=-3;i<=3;i++)box(x+i*.094,1.341,z,.081,.063,4.553,i%2?0x896044:0x977251)
    for(const t of [-1,1]){
      box(x,1.094,z+t*1.849,.48,.425,.086,graphite)
      box(x,.907,z+t*1.849,.554,.06,.196,silver)
      box(x,1.312,z+t*1.849,.642,.048,.105,graphite)
    }
    box(x,1.183,z,.067,.11,3.706,graphite)
  }
  // White secondary bars below the blue skylight curbs, on the existing bays.
  const pitch=53.30/11
  for(let j=0;j<11;j++){
    const x=(j-5)*pitch
    for(let k=0;k<9;k++){
      const z=-56.877+3.647*k
      box(x,10.161,z,.25,.228,.25,cream)
      if(k%3===1 && j%2===1) {
        box(x,9.99,z,.079,.23,.079,silver)
        glow(x,9.825,z,.42,.104,.42)
      }
    }
    box(x+pitch*.5,11.463,-41.55,.565,.1,33.82,0x45647f)
    if(j===0)box(x-pitch*.5,11.463,-41.55,.565,.1,33.82,0x45647f)
    for(let k=0;k<8;k++){
      const z=-55.055+3.647*k
      box(x,11.133,z,pitch,.086,.086,cream)
    }
  }
  function instances(rows,geometry,mat,name){
    const mesh=new T.InstancedMesh(geometry,mat,rows.length)
    mesh.name=name
    const t=new T.Object3D(),c=new T.Color()
    rows.forEach(([x,y,z,w,h,d,col,a],j)=>{
      t.position.set(x,y,z)
      t.rotation.set(0,a,0)
      t.scale.set(w,h,d)
      t.updateMatrix()
      mesh.setMatrixAt(j,t.matrix)
      mesh.setColorAt(j,c.set(col))
    })
    mesh.receiveShadow=!mat.isMeshBasicMaterial
    mesh.computeBoundingSphere()
    group.add(mesh)
  }
  const stone=new T.MeshStandardMaterial({roughness:.55,metalness:.092})
  instances(parts,new T.BoxGeometry(),stone,'主楼 · 门框、回廊与网架节点')
  instances(tubes,new T.CylinderGeometry(1,1,1,8),stone,'主楼 · 门厅筒灯')
  instances(lamps,new T.BoxGeometry(),new T.MeshBasicMaterial({color:0xfff8f0}),'主楼 · 门厅与回廊灯光')
}

export function sun51(THREE,root,i,nav,winter) {
  if(i!==1 || !nav || root.getObjectByName('阳光大厅 · 室内')) return
  const main=root.children.find(n=>n.userData.label==='二校区主楼'||n.name==='二校区主楼')
  if(!main) return
  main.traverse(n=>{
    if(n.isMesh && n.geometry?.index) openings(THREE,n.geometry)
  })
  const hall=new THREE.Group()
  hall.name='阳光大厅 · 室内'
  inlay(THREE,hall)
  fittings(THREE,hall)
  root.add(hall)
  const previous=nav.level
  nav.level=(x,z)=>hallLevel(x,z)??previous(x,z)
}
