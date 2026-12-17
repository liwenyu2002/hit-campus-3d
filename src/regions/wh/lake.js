import * as T from 'three'

// Photo and plan references, including scale assumptions, are in docs/威海校区.md.
const pi = Math.PI, tau = 2*pi
const chalk = '#f5f2e9', limestone = '#e2e0d7', ash = '#abaea8'
const point = (r,a,z) => [r*Math.sin(a), z+r*Math.cos(a)]

// One vertex-colour batch for the stonework and plants. Small leaves and
// petals have two visible sides. Each face has its own normals at the creases.
function details(k, y) {
  const pos = [], color = [], ids = [], tint = new T.Color()
  function face(paint,...corners) {
    const n = pos.length / 3
    tint.set(paint)
    for (const [x,h,z] of corners) {
      pos.push(x,y+h,z)
      color.push(tint.r,tint.g,tint.b)
    }
    ids.push(n,n+1,n+2)
    if (corners.length===4) ids.push(n,n+2,n+3)
  }
  function finish() {
    const g = new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('color',new T.Float32BufferAttribute(color,3))
    g.setIndex(ids)
    g.computeVertexNormals()
    const m = new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
    m.name = '日月湖 • 石岸、荷丛、广场拼花与回廊檐口'
    m.receiveShadow = true
    k.mesh(m)
  }
  return {face,finish}
}

// A periodic capillary wave field. Integer frequencies give a seamless tile.
// Mipmaps filter the short waves and keep highlights stable in aerial views.
function rippleMap() {
  const n = 128
  const pixels = new Uint8ClampedArray(n*n*4)
  const lut = Float32Array.from({length:n}, (_,i)=>Math.sin(i*tau/n))
  const waves = [[1,5],[2,8],[6,9],[-6,13],[4,15],[-7,21],[14,25],
    [3,26],[12,27],[-17,30],[11,35],[0,39],[-8,42],[25,44]]
  for (let j=0; j<n; j++) for (let i=0; i<n; i++) {
    let a=0, b=0
    for (let s=0; s<waves.length; s++) {
      const [u,v] = waves[s], f = lut[(u*i+v*j+s*s)&127]
      a += f*u/v
      b += f
    }
    pixels.set([128+a*24,128+b*15,246,255],4*(j*n+i))
  }
  const map = new T.DataTexture(new Uint8Array(pixels.buffer),n,n)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.anisotropy = 4
  map.needsUpdate = true
  return map
}

function water(k,y,ponds) {
  const pos=[], uv=[], indices=[]
  for (const path of ponds) {
    const start=pos.length/3
    const contour = path.map(([x,z])=>new T.Vector2(x,-z))
    for (const [x,z] of path) {
      pos.push(x,y+.059,z)
      uv.push((x*.92+z*.39)/8,(x*.39-z*.92)/8)
    }
    for (const [a,b,c] of T.ShapeUtils.triangulateShape(contour,[]))
      indices.push(start+a,start+b,start+c)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  g.computeVertexNormals()
  const mat = new T.MeshStandardMaterial({
    color:'#3c7062',roughness:.235,metalness:.08,envMapIntensity:.91,
    normalMap:rippleMap(),normalScale:new T.Vector2(.186,.202)
  })
  // Store the bank distance in plan coordinates. The shallows stay in
  // exactly the same place when the viewing angle changes.
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
  canvas.width=1024;canvas.height=512
  ctx.setTransform(5,0,0,5,512,-310)
  ctx.lineJoin='round'
  for(const path of ponds){
    ctx.beginPath()
    for(const [x,z] of path)ctx.lineTo(x,z)
    ctx.closePath()
    ctx.fillStyle='#153125';ctx.fill()
    for(let i=16;i>0;i--){
      ctx.strokeStyle='rgba(225,206,142,.108)'
      ctx.lineWidth=i*.82
      ctx.stroke()
    }
  }
  const bankMask=mat.bankMask=new T.CanvasTexture(canvas)
  bankMask.flipY=false
  // Reflect the two nearest landmarks with a cylinder and two cone profiles.
  // Use the perturbed PBR normal, preserving the sky, fog and sun glints
  // without a second scene render or a full-size mobile reflection target.
  mat.onBeforeCompile=shader=>{
    shader.uniforms.bankMask={value:bankMask}
    const header='uniform sampler2D bankMask; varying vec2 lakeXZ;\n'
    shader.vertexShader=header+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      lakeXZ = position.xz;
    `)
    shader.fragmentShader=header+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 bankUV=(lakeXZ*5.+vec2(512.,-310.))/vec2(1024.,512.);
      float coast=texture2D(bankMask,bankUV).r;
      outgoingLight*=vec3(.82,.93,.95);
      outgoingLight=mix(outgoingLight,vec3(.159,.211,.119),coast*.55);
      vec3 lakeR=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      if(lakeR.y>0.0 && lakeR.y<0.76){
        float invDist=inversesqrt(max(dot(lakeR.xz,lakeR.xz),.001));
        vec2 dir=lakeR.xz*invDist;
        float slope=lakeR.y*invDist;
        vec2 delta=vec2(0.,91.4)-lakeXZ;
        float t=dot(delta,dir);
        float q=t*t+30.65*30.65-dot(delta,delta);
        if(q>0. && t>0.){
          t-=sqrt(q);
          vec2 hit=dir*t-delta;
          float h=t*slope+.059;
          if(h<7.45 && h>.16 && hit.y>8.2){
            float a=abs(atan(hit.x,hit.y));
            float bay=min(1.29,.375+.235*clamp(floor((a-.375)/.235+.5),0.,4.));
            float mask=max(smoothstep(6.48,6.63,h),1.-smoothstep(.010,.016,abs(a-bay)));
            outgoingLight=mix(outgoingLight,vec3(.46,.51,.48),mask*.68/(1.+.025*t));
          }
        }
        if(lakeXZ.x<0.) for(int j=0;j<2;j++){
          bool high=j==0;
          vec2 toHouse=(high?vec2(-76.,89.):vec2(-69.8,89.))-lakeXZ;
          float depth=dot(toHouse,dir);
          float h=depth*slope+.059;
          float eave=high?7.53:5.55;
          float radius=high?2.26:1.75;
          bool roof=h>eave;
          if(roof)radius=(radius+.37)*(1.-(h-eave)/(radius*1.77));
          float width=abs(dot(toHouse,vec2(dir.y,-dir.x)));
          if(depth>0. && width<radius){
            vec3 tint=roof?vec3(.43,.079,.053):vec3(.39,.45,.43);
            outgoingLight=mix(outgoingLight,tint,.72/(1.+.019*depth));
          }
        }
      }
      #include <opaque_fragment>
    `)
  }
  const m = new T.Mesh(g,mat)
  m.receiveShadow = true
  m.name='日月湖 • 水面'
  k.mesh(m)
}

// Subdivide each outline by cutting its corners. This keeps the narrow
// inlets within their measured footprint and never runs across the causeway.
function rounded(path) {
  for (let n=0; n<2; n++) path=path.flatMap(([x,z],i)=>{
    const [u,v]=path[(i+1)%path.length]
    return [[x*.77+u*.23,z*.77+v*.23],[x*.23+u*.77,z*.23+v*.77]]
  })
  return path
}

function edgeNormals(path) {
  const winding = Math.sign(T.ShapeUtils.area(path.map(p=>new T.Vector2(...p))))
  return path.map((p,i)=>{
    const [x,z]=path[(i-1+path.length)%path.length]
    const [u,v]=path[(i+1)%path.length]
    const f=winding/Math.hypot(u-x,v-z)
    return [(v-z)*f,(x-u)*f]
  })
}

function bank(k,y,face,path) {
  const normal=edgeNormals(path)
  function offset(i,d,h) {
    const [x,z]=path[i], [u,v]=normal[i]
    return [x+u*d,h,z+v*d]
  }
  for (let i=0; i<path.length; i++) {
    const j=(i+1)%path.length
    const [x,z]=path[i], [u,v]=path[j]
    const strip=(a,h,b,t,paint)=>face(paint,offset(i,a,h),offset(j,a,h),offset(j,b,t),offset(i,b,t))
    strip(-.11,.015,-.11,.16,'#686d66')
    strip(-.11,.16,-.065,.205,'#b3b0a4')
    strip(-.065,.205,.44,.205,i%4===0?'#cbc8bc':'#dfdccf')
    strip(.44,.205,.44,.06,'#918f85')
    strip(.44,.07,2.52,.07,i%3===0?'#c3c0b9':'#c6c3bd')
    strip(2.52,.07,2.65,.07,'#938c85')
    strip(2.65,.07,2.65,-.04,ash)
    k.block((x+u)/2,(z+v)/2,Math.hypot(u-x,v-z)+.13,.37,y-.2,y+1.12,-Math.atan2(v-z,u-x))
  }
}

// A narrow gap in each leaf, raised petal tips and crossed stems read both
// from the path and from the overhead view. Keep the two pools navigable by
// sight, with the denser clusters along the banks like the summer photos.
function lotuses(face,path,rand) {
  function inside(x,z) {
    let hit=false, [u,v]=path[path.length-1]
    for (const [a,b] of path) {
      if ((v>z)!==(b>z) && x<(a-u)*(z-v)/(b-v)+u) hit=!hit
      u=a; v=b
    }
    return hit
  }
  function stem(x,z,h) {
    face('#698248',[x-.014,.055,z],[x+.014,.055,z],[x+.014,h,z],[x-.014,h,z])
    face('#698248',[x,.055,z-.014],[x,.055,z+.014],[x,h,z+.014],[x,h,z-.014])
  }
  function blossom(x,z) {
    const h=.41+rand()*.31
    stem(x,z,h)
    for (let j=0; j<10; j++) {
      const t=j*tau/10, r=.14+.032*(j%2)
      const petal=(a,d,y)=>[x+d*Math.cos(a),y,z+d*Math.sin(a)]
      face(j%2?'#f8bcc5':'#e8889b',[x,h,z],petal(t-.56,r*.65,h+.058),
        petal(t,r,h+.16-(j%2)*.08),petal(t+.56,r*.65,h+.058))
    }
    face('#ffd568',[x-.06,h+.07,z],[x,h+.07,z-.06],[x+.06,h+.07,z],[x,h+.07,z+.06])
  }
  const normals=edgeNormals(path), shades=['#6b934d','#8aa55a','#628d4d','#4b774e','#6b9a5c']
  for (let i=0; i<path.length; i+=4) {
    const [u,v]=path[i], [a,b]=normals[i], d=1.65+rand()*2.2
    for (let n=0; n<21; n++) {
      const x=u-a*d+(rand()-.5)*4.7, z=v-b*d+(rand()-.5)*4.7
      if (!inside(x,z) || !inside(x+.5*a,z+.5*b)) continue
      const elevated=rand()<.11, h=.085+rand()*(elevated?.29:.043)
      if (elevated) stem(x,z,h)
      const phase=tau*rand(), radius=.2+rand()*.22, slope=rand()*.11
      const tone=shades[Math.floor(rand()*shades.length)]
      let prev
      for (let j=0; j<=7; j++) {
        const t=phase+j*.85, f=radius*(.94+.14*rand())
        const p=[x+f*Math.cos(t),h+.042+slope*(.5+.5*Math.sin(t)),z+f*Math.sin(t)]
        if (j) face(tone,[x,h,z],prev,p)
        prev=p
      }
      if (n===0 || n===13) blossom(x,z)
    }
  }
}

const plazaZ=83.5, centreZ=91.4, span=1.30
function plaza(k,y,face) {
  const tile='#c5c2bb', rim='#999c99', pale='#e6e3d9', pink='#bb827a'
  k.road([[0,59],[0,94]],32,tile,.046)
  k.road([[0,92],[0,168]],18,tile,.046)
  for (const s of [-1,1]) {
    k.road([[s*5.65,103],[s*5.65,168]],.25,'#95877c',.056)
    k.road([[s*8.81,119],[s*8.81,168]],.32,'#dcd7c9',.055)
    k.road([[s*17,94],[s*26,96],[s*(s>0?32.4:36),97]],6,tile,.05)
    k.road([[s*6,151],[s*11.4,149],[s*13,145]],2.6,tile,.048)
  }
  // Concentric granite bands with pink and ivory triangular inlays.
  const radial=(r,t,h=.112)=>[r*Math.sin(t),h,plazaZ+r*Math.cos(t)]
  const ring=(r,u,a,b,c)=>face(c,radial(r,a),radial(r,b),radial(u,b),radial(u,a))
  for (let i=0; i<96; i++) {
    const a=tau*i/96, b=tau*(i+1)/96
    face('#878e8f',radial(0,a),radial(4.86,a),radial(4.86,b))
    ring(4.86,5.35,a,b,rim)
    ring(5.35,14.45,a,b,i%4===0?'#d7d4cb':'#dfddd4')
    ring(14.45,14.85,a,b,rim)
    const c=radial(14.85,a), d=radial(14.85,b), e=radial(21.6,b), f=radial(21.6,a)
    if (i%2) {
      face(pink,c,d,f)
      face(pale,d,e,f)
    } else {
      face(pink,c,d,e)
      face(pale,c,e,f)
    }
    ring(21.6,21.96,a,b,rim)
    ring(21.96,24,a,b,pale)
    face(rim,radial(24,a),radial(24,b),radial(24,b,-.045),radial(24,a,-.045))
  }
  k.floor(0,plazaZ,40,28,y+.112)
  k.floor(0,plazaZ,28,40,y+.112)
  k.floor(0,plazaZ,44,18,y+.112)
  k.floor(0,plazaZ,18,44,y+.112)
  k.floor(0,plazaZ,10,47.5,y+.112)
}

function colonnade(k,y,face) {
  const angle=[.375,.61,.845,1.08,1.29]
  const pos=(r,a,h)=>[r*Math.sin(a),h,centreZ+r*Math.cos(a)]
  for (const side of [-1,1]) for (const v of angle) {
    const a=v*side
    for (const r of [26.65,30.65]) {
      const [x,z]=point(r,a,centreZ)
      k.box(x,y+.32,z,1.15,.33,1.15,'#bbbcb6',a)
      k.cyl(x,y+.525,z,.57,.60,.13,limestone,16)
      k.cyl(x,y+.68,z,.45,.53,.19,chalk,16)
      k.cyl(x,y+3.46,z,.345,.407,5.4,chalk,20)
      k.cyl(x,y+6.16,z,.42,.405,.11,limestone,16)
      k.cyl(x,y+6.34,z,.54,.394,.25,chalk,16)
      k.box(x,y+6.52,z,1.17,.145,1.17,limestone,a)
      k.block(x,z,1.16,1.16,y,y+6.61,a)
    }
  }
  // Continuous curved cornices, a recessed soffit and the pedestrian terrace.
  const profiles=[
    [[25.38,.014],[25.38,.18],[31.92,.18],[31.92,.014]],
    [[25.47,6.56],[25.47,6.74],[25.62,6.75],[25.62,7.19],[25.34,7.31],
      [25.34,7.45],[31.96,7.45],[31.96,7.31],[31.68,7.19],[31.68,6.75],
      [31.83,6.74],[31.83,6.56],[25.47,6.56]]
  ]
  const colors=[[ash,'#c9c4b8',ash],
    [chalk,ash,limestone,chalk,chalk,'#b8bab6',chalk,chalk,limestone,ash,chalk,'#e1e1dc']]
  for (let i=0; i<48; i++) {
    const a=(i/24-1)*span, b=((i+1)/24-1)*span
    face('#c6c2b9',pos(14,a,.079),pos(14,b,.079),pos(25.38,b,.079),pos(25.38,a,.079))
    profiles.forEach((section,j)=>{
      for (let t=1; t<section.length; t++) {
        const [r,h]=section[t-1], [u,v]=section[t]
        face(colors[j][t-1],pos(r,a,h),pos(r,b,h),pos(u,b,v),pos(u,a,v))
      }
    })
  }
  for (const a of [-span,span]) {
    face(ash,pos(25.38,a,.014),pos(31.92,a,.014),pos(31.92,a,.18),pos(25.38,a,.18))
    face(limestone,pos(25.47,a,6.56),pos(31.83,a,6.56),pos(31.96,a,7.45),pos(25.34,a,7.45))
  }
  for (let i=0; i<24; i++) {
    const a=span*((i+.5)/12-1)
    const [x,z]=point(28.65,a,centreZ)
    k.floor(x,z,3.54,6.54,y+.18,a)
    k.box(x,y+6.92,z,3.48,.57,5.75,limestone,a)
    k.block(x,z,3.50,6.55,y+6.56,y+7.45,a)
  }
}

function pumpHouse(k,y) {
  function tower(x,z,r,h) {
    const roof=r*1.77, edge=r+.37
    k.cyl(x,y+.28,z,r+.21,r+.33,.56,'#908e82',24)
    k.cyl(x,y+h/2,z,r,r,h,chalk,24)
    k.cyl(x,y+h-2.37,z,r+.16,r+.08,.24,limestone,24)
    k.cyl(x,y+h-.14,z,r+.24,r+.07,.28,limestone,24)
    k.cyl(x,y+h+.09,z,edge,edge,.18,'#8e3d30',24)
    k.cyl(x,y+h+.18+roof/2,z,.06,edge,roof,'#c14f38',24)
    k.cyl(x,y+h+roof+.43,z,.024,.044,.66,'#796048',8)
    k.ball(x,y+h+roof+.36,z,.14,.14,.14,'#bf9061')
    for (let j=0; j<12; j++) {
      const t=j*tau/12, a=Math.sin(t), b=Math.cos(t)
      k.beam([x+a*edge,y+h+.18,z+b*edge],[x,y+h+roof+.25,z],.033,'#8e3d30',5)
      const window=(w,u,v,c,d)=>k.box(x+a*(r+d),y+h-u,z+b*(r+d),w,v,.093,c,t)
      window(.7,1.31,1.71,'#dad8cd',.008)
      window(.51,1.31,1.53,'#39525e',.047)
      window(.055,1.31,1.57,limestone,.105)
      window(.56,1.01,.066,limestone,.105)
      window(.78,2.14,.11,ash,.087)
    }
    for (let j=0; j<3; j++) k.block(x,z,r*1.98,r*1.12,y-.2,y+h+roof,j*pi/3)
  }
  k.road([[-79,89],[-68,89]],8,'#ccc4b3')
  k.road([[-74,89],[-75,81],[-71,75],[-67,68],[-67,58]],2.6,'#cec6b6')
  tower(-76,89,2.26,7.53)
  tower(-69.8,89,1.75,5.55)
  k.box(-72.7,y+2.01,89,5,4.02,2.88,chalk)
  k.block(-72.7,89,5,2.9,y-.12,y+4.18)
  k.box(-72.7,y+4.11,89,5,.22,3.18,'#a04736')
  k.box(-72.7,y+.22,89,5,.45,3.08,ash)
  k.box(-72.55,y+1.32,90.55,1.62,2.56,.16,'#c6c1ae')
  k.box(-72.55,y+1.24,90.65,1.36,2.33,.08,'#474e4e')
  for (const x of [-72.73,-72.37]) k.box(x,y+1.17,90.72,.05,.35,.08,'#c9b583')
}

function planting(k,y,rand) {
  function tree(x,z,h=8,type='leaf') {
    k.tree(x,z,h,type)
  }
  for (const s of [-1,1]) {
    for (let i=0; i<6; i++) {
      const z=127+i*8, x=s*7.52
      k.box(x,y+.065,z,2.17,.085,2.17,ash)
      k.box(x,y+.113,z,1.89,.025,1.89,'#6d7950')
      tree(x,z,9.3+rand()*2.2)
      if (i%2===0) {
        k.lamp(x,z+4,4.3)
        k.block(x,z+4,.22,.22,y,y+4.3)
      }
    }
    for (let i=0; i<6; i++) {
      const x=s*(23.8+i*1.72), z=94-i*1.13
      k.ball(x,y+.67,z,.93,1.03,.96,i%2?'#627c46':'#55753e')
    }
    for (const [x,z] of [[22,65],[30,73],[34,68],[42,64],[48,70],[55,66],[64,67],
        [27,169],[36,169],[43,170],[52,168],[61,164],[68,168],[76,159],[81,154]]) {
      tree(s*x,z,6.2+rand()*3.8,rand()<.25?'pine':'leaf')
    }
  }
  for (const [x,z] of [[-83,80],[-76,73],[-82,97],[-83,106],[-81,119],[-82,132],
    [-81,139],[-76,147],[-70,154],[-54,145],[-59,150],[-52,155],[-31,133],
    [-26,141],[-23,146],[-18,151],[20,145],[22,136],[26,142],[27,151],
    [70,137],[73,142],[76,147],[56,73],[68,74],[76,73],[84,84],[86,96]]) {
    tree(x,z,6.2+rand()*4.1)
  }
}

function seat(k,y,x,z,t) {
  const part=(u,h,v,w,b,d,c)=>k.box(x+u*Math.cos(t)+v*Math.sin(t),y+h,z-u*Math.sin(t)+v*Math.cos(t),w,b,d,c,t)
  for (const s of [-1,1]) {
    part(s*.78,.29,0,.089,.51,.51,'#414849')
    part(s*.78,.75,-.23,.064,.47,.07,'#414849')
  }
  for (let j=0; j<4; j++) part(0,.546,.19-j*.13,2.02,.08,.113,'#9b6849')
  for (let j=0; j<2; j++) part(0,.81+j*.16,-.17,2.02,.132,.068,'#9b6849')
  k.block(x,z,2.03,.53,y,y+1.05,t)
}

// Projected from the aerial view facing the gate. The large lobes point
// away from the circular plaza. The inlets reach north beside the arcade.
const east=rounded([
  [66,159],[45,154],[36,149],[31,137],[29,120],[25,117],[21,121],[13,145],
  [11.8,140],[13,130],[18,120],[27,112],[34,97],[36,88],[48,81],[61,79],
  [71,82],[81,92],[86,105],[87,128],[84,141],[82,143],[79,134],[74,127],
  [68,125],[64,132],[61,145]
])
const west=rounded([
  [-12,142],[-19,136],[-27,125],[-33,122],[-36,125],[-33,139],[-28,152],
  [-21,166],[-28,166],[-42,164],[-49,160],[-43,152],[-45,143],[-55,138],
  [-61,139],[-64,143],[-63,151],[-71,140],[-74,126],[-72,113],[-67,103],
  [-57,90],[-40,78],[-39,84],[-37,102],[-32,114],[-24,120],[-14,128],[-11.8,130]
])
const pool=Array.from({length:24},(_,i)=>[-76+3.45*Math.sin(i*tau/24),101+3.45*Math.cos(i*tau/24)])

export function build(k) {
  const y=k.h(0,125)
  let seed=2147
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const {face,finish}=details(k,y)
  const ponds=[east,west,pool]
  water(k,y,ponds)
  for (const path of ponds) bank(k,y,face,path)
  for (const path of [east,west]) lotuses(face,path,rand)
  plaza(k,y,face)
  colonnade(k,y,face)
  pumpHouse(k,y)
  planting(k,y,rand)
  for (const [x,z,t] of [[52,77,.06],[39,155,pi],[-77.2,124,pi/2],[-55,84,.75]]) seat(k,y,x,z,t)
  finish()
  k.stop('日月湖与音乐广场',[13,y+54,220],[0,y+9.4,89],
    '南门中轴经过两片荷塘，通向主楼前的音乐广场。湖岸和回廊按校园航拍估绘。')
  k.stop('红顶水泵房',[-33.3,y+1.73,106],[-73,y+4.6,89],
    '西侧湖岸林间是红顶水泵房。尖塔和小水池的位置参照公开照片，尺度为估算。')
}
