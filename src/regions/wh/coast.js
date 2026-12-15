import * as T from 'three'
import { shoreX as surveyX } from './terrain.js'

const { sin, cos, PI, hypot } = Math
const tau = PI * 2
const tint = hex => new T.Color(hex)
const wet = .085
const shoreX = z => surveyX(Math.max(-1650,Math.min(1200,z)))
const inland = (z, d) => [shoreX(z) + d, z]
const bearing = ([x0,z0],[x1,z1]) => Math.atan2(z0-z1, x1-x0)
function random(seed) {
  return () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296
}

// Two periodic derivatives, low-frequency foam and high-frequency sand grain.
// Reusing these four channels keeps the whole beach to one 256px noise field.
function littoralTexture() {
  const size=256, rand=random(0x87ce)
  const data = new Uint8Array(size*size*4)
  const wave = new Float32Array(size*size)
  const index = (x,z) => (x & 255) + (z & 255)*size
  for (let n=8; n<=128; n*=2) {
    const lattice = Float32Array.from({ length:n*n }, rand)
    const at = (i,j) => lattice[(i & (n-1)) + (j & (n-1))*n]
    for (let z=0;z<size;z++) for (let x=0;x<size;x++) {
      const fx=x*n/size, fz=z*n/size, i=Math.floor(fx), j=Math.floor(fz)
      const u=fx-i, v=fz-j, a=u*u*(3-2*u), b=v*v*(3-2*v)
      const lo = at(i,j)*(1-a) + at(i+1,j)*a
      const hi = at(i,j+1)*(1-a) + at(i+1,j+1)*a
      wave[index(x,z)] += (lo*(1-b) + hi*b - .5) * 2 / Math.sqrt(n)
    }
  }
  const pack = x => Math.max(0, Math.min(255, 127.5 + x*255))
  for (let z=0;z<size;z++) for (let x=0;x<size;x++) {
    const i=index(x,z)
    data[4*i] = pack(2*(wave[index(x-1,z)]-wave[index(x+1,z)]))
    data[4*i+1] = pack(2*(wave[index(x,z-1)]-wave[index(x,z+1)]))
    data[4*i+2] = pack(wave[i])
    data[4*i+3] = rand()*255
  }
  const map=new T.DataTexture(data,size,size)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.needsUpdate=true
  return map
}

// Work in survey metres. The transverse UV stores signed distance to the
// charted waterline, independent of the stretched ripples out in the bay.
const sea = /* glsl */ `
  vec2 p = coastXZ;
  float d = -vMapUv.x;
  vec4 swell = texture2D(map, p * vec2(.022,.011) + tideTime*vec2(-.017,.002));
  vec4 chop = texture2D(map, mat2(.106,-.025,.034,.049)*p - vec2(.034,.009)*tideTime);
  vec4 cap = texture2D(map, mat2(.314,.074,-.105,.223)*p - vec2(.069,-.018)*tideTime);
  float nearSurf = 1. - smoothstep(2.,33.,d);
  vec2 slope = .34*(swell.rg-.5) + .4*(chop.rg-.5) + .23*(cap.rg-.5);
  slope.y *= .68;
  float wash = d + .71*sin(.24*p.y + tideTime) + 1.63*(swell.b-.5);
  float phase = wash*.91 + tideTime*1.35 + .84*sin(.09*p.y);
  float lip = smoothstep(.54,.975,cos(phase)+.65*(chop.b-.5));
  float lace = smoothstep(.39,.89,.45*cap.b+.55*chop.b+.18*cos(phase));
  float foam = max(1.-smoothstep(-.05,2.,wash + .9*chop.b), lip*lace*.78);
  foam *= nearSurf * (.76+.24*cap.b);
  slope.x += nearSurf * .098 * sin(phase);
  float shelf = smoothstep(1.,46.,d + 8.*swell.b);
  float blue = smoothstep(37.,230.,d);
  vec3 water = mix(vec3(.175,.468,.386),vec3(.023,.247,.302),shelf);
  water = mix(water,vec3(.015,.095,.191),blue);
  water *= .81 + .26*swell.b + .12*chop.b;
  diffuseColor.rgb = mix(water,vec3(.85,.96,.96),foam);
`
const sand = /* glsl */ `
  vec2 p = coastXZ;
  vec4 sandBed = texture2D(map, p * .022);
  vec4 silt = texture2D(map, p * vec2(.19,.084));
  vec4 grit = texture2D(map, p * .48);
  float above = vMapUv.x + (sandBed.b-.5)*5. + (silt.b-.5)*1.5;
  float dry = smoothstep(.4,10.5,above);
  float flecks = .26*(grit.a-.5) + .14*(grit.b-.5) + .078*(silt.b-.5);
  vec3 ochre = mix(vec3(.336,.237,.148), vec3(.709,.566,.365),dry);
  float ribs = .032*sin(54.*p.x + 7.*silt.b + 2.7*sin(.52*p.y));
  ribs *= 1.-smoothstep(.02,.14,fwidth(p.x));
  diffuseColor.rgb = ochre * (1. + flecks + ribs + .13*(sandBed.b-.5));
`

function material(map, isSea, time) {
  const mat = new T.MeshStandardMaterial({
    map, roughness: isSea ? .18 : .88, metalness: 0,
    polygonOffset:true, polygonOffsetFactor:-.42, polygonOffsetUnits:-1
  })
  mat.customProgramCacheKey = () => isSea ? 'wh/sea' : 'wh/beach'
  mat.onBeforeCompile = shader => {
    shader.uniforms.tideTime = time
    shader.vertexShader = 'varying vec2 coastXZ;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\ncoastXZ=position.xz;')
    shader.fragmentShader = 'varying vec2 coastXZ; uniform float tideTime;\n' +
      shader.fragmentShader.replace('#include <map_fragment>',isSea ? sea : sand)
        .replace('#include <roughnessmap_fragment>',isSea ?
          'float roughnessFactor = mix(.16,.62,foam);' : 'float roughnessFactor = mix(.35,.91,dry);')
    if (isSea) shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_maps>',`
        normal = normalize(mat3(viewMatrix)*vec3(slope.x,1.,slope.y));
      `)
  }
  return mat
}

function sheet(k, name, positions, uv, faces, mat) {
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(faces)
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,mat)
  mesh.name=name
  mesh.receiveShadow=true
  k.mesh(mesh)
  return mesh
}

// Sections run from the open sea toward the road, in increasing Z order.
function ribbon(k, name, rows, offsets, point, mat) {
  const xyz=[], uv=[], faces=[], width=offsets.length
  let along=0
  for (let i=0;i<rows.length;i++) {
    const z=rows[i]
    if (i) along += hypot(z-rows[i-1],shoreX(z)-shoreX(rows[i-1]))
    for (let j=0;j<width;j++) {
      const d=offsets[j], v=i*width+j
      xyz.push(...point(z,d))
      uv.push(d,along)
      if (i && j) faces.push(v-width-1,v-1,v, v,v-width,v-width-1)
    }
  }
  return sheet(k,name,xyz,uv,faces,mat)
}

function blockLine(k,a,b,width,bottom,top) {
  k.block((a[0]+b[0])/2,(a[1]+b[1])/2,hypot(a[0]-b[0],a[1]-b[1])+.15,
    width,bottom,top,bearing(a,b))
}

function beach(k) {
  const map=littoralTexture(), time={value:0}
  const rows=[]
  for(let z=-1650;z<1200;z+=z < -1150 || z > 120 ? 8 : 3) rows.push(z)
  rows.push(1200)
  // The beach has a uniform grade on either side of the waterline.
  const sandRows=[-7,0,12,35,56,57]
  ribbon(k,'金海滩 · 潮间带',rows,sandRows,(z,d)=>{
    const x=shoreX(z)+d
    return [x,k.h(x,z)+(d===57 ? -.065 : wet),z]
  },material(map,false,time))
  const depth=[-6500,-720,-230,-125,-61,-38,-24,-17,-11,-7,-4,-1,1,3]
  const ocean=ribbon(k,'金海滩 · 黄海',[-6200,-2600,...rows,2500,6200],depth,(z,d)=>{
    const x=shoreX(z)+d
    const amplitude=Math.min(1,Math.max(0,-d/12))
    const y=wet+amplitude*(.105*sin(.056*z+.218*x)+.04*sin(.124*z-.36*x))
    return [x,y,z]
  },material(map,true,time))
  ocean.onBeforeRender = () => { time.value=performance.now()*.001 }
  for (let z=-1650;z<1200;z+=10) {
    blockLine(k,inland(z,-2.8),inland(z+10,-2.8),3,-10,8)
  }
}

// Cross-laid weathered boards. Individual joints are part of the filtered
// texture, so distant end-on views cannot turn into a comb of long quads.
function timber() {
  const rand=random(0xd0c7), data=new Uint8Array(256*512*4)
  for(let row=0; row<16; row++) {
    const tone=rand()*25-12, knot=rand()*256
    for(let i=0;i<32;i++) for(let x=0;x<256;x++) {
      const t=4*(x+256*(32*row+i))
      const whorl=sin((x-knot)*.063)*Math.exp(-((x-knot)**2)/1500)
      const grain=sin(i*1.6+whorl*6+sin(.032*x+row)*1.42)
      const edge=i===0 ? -77 : i===1 ? 17 : i===31 ? -18 : 0
      const nail=(x===6 || x===249 || x===128) && (i===6 || i===25)
      const v=rand()*12 + tone + grain*6 + edge - (nail?66:0)
      data[t]=153+v
      data[t+1]=111+v*.74
      data[t+2]=73+v*.54
      data[t+3]=255
    }
  }
  const map=new T.DataTexture(data,256,512)
  map.wrapT=T.RepeatWrapping
  map.repeat.set(1/5.6,1/3.2)
  map.offset.x=-52/5.6
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.anisotropy=4
  map.colorSpace=T.SRGBColorSpace
  map.needsUpdate=true
  return new T.MeshLambertMaterial({map})
}

const facingRoad = z => bearing(inland(z+1,0),inland(z-1,0))
const deckLevel = (k,z,d) => k.h(shoreX(z)+d,z)+.154

function promenade(k) {
  const rows=[]
  for(let z=-744;z<=-66;z+=2) rows.push(z)
  ribbon(k,'滨海步道 · 观海段',rows,[51.98,52,53.8,55.8,57.6,57.62],(z,d)=>
    [shoreX(z)+d,deckLevel(k,z,d)-(d<52 || d>57.6 ? .24 : 0),z],timber())
  for(let z=rows[0]+1;z<rows.at(-1);z+=2) {
    const yaw=facingRoad(z), arc=hypot(2,shoreX(z+1)-shoreX(z-1))
    for (const d of [53.4,56.2]) {
      k.floor(shoreX(z)+d,z,arc+.04,5.6/arc,deckLevel(k,z,d),yaw)
    }
  }

  // Short railed lookouts alternate with broad gaps to the beach. The
  // approach opposite the north entrance remains open at every tide.
  const rail='#75513c', steel='#b4c0bf'
  for(const start of [-663,-608,-493,-390,-276,-143]) {
    const count=10
    let prev
    for(let i=0;i<=count;i++) {
      const z=start+3*i, d=52.19, x=shoreX(z)+d, y=deckLevel(k,z,d)
      k.box(x,y+.43,z,.135,1.1,.135,rail,facingRoad(z))
      k.box(x,y+.11,z,.17,.22,.17,steel,facingRoad(z))
      if (prev) {
        const [px,py,pz]=prev
        for(const h of [.37,.66,.97]) {
          k.beam([px,py+h,pz],[x,y+h,z],h===.97?.061:.014,h===.97?rail:steel,6)
        }
        blockLine(k,[px,pz],[x,z],.17,Math.min(y,py)-.2,Math.max(y,py)+1)
      }
      prev=[x,y,z]
    }
    const z=start+14, x=shoreX(z)+56.83, y=deckLevel(k,z,56.83), yaw=facingRoad(z)
    const seat = (u,v,h,w,d,l,c) => k.box(x+cos(yaw)*u+sin(yaw)*v,y+h,
      z-sin(yaw)*u+cos(yaw)*v,w,l,d,c,yaw)
    for(const u of [-.85,.85]) seat(u,0,.203,.12,.52,.45,'#48555b')
    for(let j=0;j<4;j++) seat(0,(j-1.5)*.136,.453,2.4,.121,.07,'#af7647')
    k.block(x,z,2.4,.55,y-.08,y+.52,yaw)
  }
  for(const [z,label] of [[-575,'金海滩海水浴场'],[-342,'滨海步道']]) {
    const d=53.28, x=shoreX(z)+d, y=deckLevel(k,z,d), yaw=facingRoad(z)
    k.box(x,y+1.48,z,3.54,.9,.13,'#204b5a',yaw)
    for(const u of [-1.43,1.43]) {
      k.box(x+u*cos(yaw),y+.49,z-u*sin(yaw),.126,1.26,.126,'#704d35',yaw)
    }
    k.block(x,z,3.56,.19,y-.1,y+1.96,yaw)
    k.sign(label,x+.084*sin(yaw),y+1.53,z+.084*cos(yaw),3.13,.45,yaw,'#fff2cc')
    k.box(x+.075*sin(yaw),y+1.21,z+.075*cos(yaw),3.53,.036,.014,'#e3bf73',yaw)
  }
  for(let z=-713;z<=-75;z+=26) {
    if (Math.abs(z+563)<11) continue
    k.lamp(shoreX(z)+59.7,z,4.35)
  }
}

// Small sunshades, gullies in the distant hills, rocks and sails share a
// single vertex-coloured mesh. No photo cutouts or transparent cards.
function ornaments() {
  const pos=[], colors=[], palette=new Map()
  function tri(a,b,c,hex,value=1) {
    if (!palette.has(hex)) palette.set(hex,tint(hex))
    const {r,g,b:blue}=palette.get(hex)
    for (const p of [a,b,c]) {
      pos.push(...p)
      colors.push(r*value,g*value,blue*value)
    }
  }
  function quad(a,b,c,d,hex,v) {
    tri(a,b,c,hex,v)
    tri(a,c,d,hex,v)
  }
  function attach(k) {
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.computeVertexNormals()
    const result=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
    result.name='海岬 · 礁石与帆影'
    result.receiveShadow=result.castShadow=true
    k.mesh(result)
  }
  return {tri,quad,attach}
}

function relief(shape,rand,x,y,z,w,h,d,mountain) {
  const n=mountain?42:7
  const bands=mountain
    ? [[1.04,-.2,'#777c70'],[.93,.11,'#62765b'],[.8,.26,'#496950'],[.58,.54,'#527555'],[.36,.74,'#64825d'],[.18,.88,'#6b8860']]
    : [[.92,-.52,'#625955'],[1,.26,'#87796a'],[.66,.72,'#a69882']]
  const phase=rand()*tau, center=[x+.14*w,y+h,z-.08*d]
  let prev
  for(const [r,t,hex] of bands) {
    const ring=[]
    for(let i=0;i<n;i++) {
      const a=i*tau/n+phase
      const toe=(1+.115*sin(3*a+phase)+.075*sin(5*a)+.12*(rand()-.5))*r
      const elev=t+(.12*sin(2*a+phase)+.06*sin(5*a)+.08*(rand()-.5))*Math.min(1,t*3+.15)
      ring.push([x+w*(toe*cos(a)+.14*t),y+elev*h,z+d*(toe*sin(a)-.08*t)])
    }
    if(prev) for(let j=0;j<n;j++) {
      const i=(j+1)%n
      shape.quad(prev[j],ring[j],ring[i],prev[i],prev.hex,.93+.14*rand())
    }
    ring.hex=hex
    prev=ring
  }
  for(let j=0;j<n;j++) shape.tri(prev[j],center,prev[(j+1)%n],prev.hex)
}

function offshore(k,shape,rand) {
  for(const [x,z,w,h,d] of [
    [-1770,-1510,415,86,298],[-1455,-1310,175,48,141],
    [-1910,540,313,78,450],[-1635,378,167,47,251]
  ]) relief(shape,rand,x,0,z,w,h,d,true)

  // Dark wet toes and pale, wind-weathered crowns at each end of the bay.
  for(const head of [-1004,-907,-830,-727,-683,-86,39,127]) {
    for(let i=0;i<20;i++) {
      const z=head+38*(rand()-.5), d=12-54*rand(), x=shoreX(z)+d
      const r=.39+rand()**2*3.5, y=d>0?k.h(x,z):-.15
      relief(shape,rand,x,y,z,r,1.08*r,r*.82,false)
      if(d>-5 && r>.59) k.block(x,z,1.86*r,1.53*r,y-1,y+r*1.1)
    }
  }

  for(const [x,z,yaw,scale] of [
    [-888,-622,.55,.88],[-1197,-491,-.45,1.17],[-1163,-380,.39,.79],[-1248,-109,-.72,.92]
  ]) {
    const point=(u,y,v)=>[x+scale*(cos(yaw)*u+sin(yaw)*v),y*scale,z+scale*(-sin(yaw)*u+cos(yaw)*v)]
    const white='#fbfaf2'
    k.beam(point(0,0,0),point(0,14.4,0),.09,'#73767b')
    k.beam(point(-5.3,2.1,0),point(0,2.1,0),.07,'#6a7683')
    for(const side of [-1,1]) {
      shape.quad(point(-5.2,.96,1.1*side),point(-4.4,-.17,.65*side),
        point(4,-.17,.43*side),point(5.5,1.34,0),white)
      shape.quad(point(-5.2,.96,1.1*side),point(5.5,1.34,0),
        point(5.2,1.57,0),point(-5.1,1.17,side),'#334967')
    }
    shape.tri(point(-5.2,.96,1.1),point(-5.2,.96,-1.1),point(5.5,1.34,0),white)
    shape.tri(point(0,14.1,0),point(-5.3,2.25,0),point(-1.83,2.25,1.25),'#e0e5df')
    shape.tri(point(0,14.1,0),point(-1.83,2.25,1.25),point(0,2.25,0),white)
    shape.tri(point(.33,12.5,0),point(.78,2.2,0),point(5.15,1.8,0),'#ede1c5')
    shape.tri(point(0,14.2,0),point(-2,13.8,.3),point(0,13.36,0),'#d4533d')
  }
}

function amenities(k,shape,rand) {
  // Beach furniture is kept off the direct route from the gate to the sea.
  const stripes=['#b74e3e','#287d95','#de9833','#467a84']
  for(const start of [-639,-510,-436,-283]) {
    for(let i=0;i<7;i++) {
      const z=start+6.6*i+rand()*2, x=shoreX(z)+31+9*rand(), y=k.h(x,z)+wet
      k.cyl(x,y+1.39,z,.037,.046,2.8,'#906f49',7)
      k.block(x,z,.1,.1,y-.16,y+2.67)
      const point=(j,r,elev)=>[x+cos(j*tau/12)*r,y+elev,z+sin(j*tau/12)*r]
      const color=stripes[Math.floor(rand()*stripes.length)]
      for(let j=0;j<12;j++) {
        const c=j%2 ? '#f5ecda' : color
        shape.tri([x,y+2.87,z],point(j,.83,2.66),point(j+1,.83,2.66),c)
        shape.quad(point(j,.83,2.66),point(j,1.53,2.28),point(j+1,1.53,2.28),point(j+1,.83,2.66),c)
        shape.tri(point(j,1.53,2.28),point(j+.5,1.47,2.15),point(j+1,1.53,2.28),c,.88)
      }
    }
  }
  const amber='#f69624', white='#f6eee0'
  for(let z=-534;z<=-369;z+=5) {
    const d=z===-534 || z===-369 ? 10 : 74
    for(let s=d;s<=74;s+=4) k.ball(shoreX(z)-s,.22,z,.22,.22,.22,(s+z)%3?amber:white)
  }
  const x=shoreX(-462)+23, z=-462, y=k.h(x,z)
  for(const u of [-1.04,1.04]) for(const v of [-1.05,1.05]) {
    k.beam([x+u,y-.3,z+v],[x+u*.86,y+2.18,z+v*.86],.074,white)
    k.beam([x+u*.86,y+2.18,z+v*.86],[x+u*.86,y+4.43,z+v*.86],.058,white)
  }
  k.box(x,y+2.18,z,2.57,.18,2.57,white)
  k.box(x,y+4.47,z,2.96,.14,2.96,'#db5f37')
  k.box(x,y+2.68,z,1.93,.87,1.93,'#ad392d')
  k.block(x,z,2.57,2.57,y-.4,y+4.57)
  k.sign('救 生',x-.98,y+2.65,z,1.38,.49,-PI/2)
  k.beam([x+.9,y+3,z+.9],[x+.9,y+6.24,z+.9],.038,white)
  shape.tri([x+.9,y+6.2,z+.9],[x+.9,y+5.42,z+.9],[x+1.4,y+5.68,z+2.58],amber)
  for(const v of [-.47,.47]) k.beam([x+2.25,y,z+v],[x+1.2,y+2.21,z+v],.047,white)
  for(let j=0;j<7;j++) k.box(x+2.25-.15*j,y+.31*j,z,.24,.062,1.09,white)
  k.block(x+1.79,z,1.13,1.07,y,y+2.2)
}

// Seven unlabelled buildings on the northwest terrace of the admissions
// plan. Facades and roof profiles are illustrative, so these carry no names.
function terrace(k,shape,rand) {
  const blocks=[
    [-756,-1075.5,35,3],[-739.5,-1030.5,34,3],[-710.5,-988.5,32,3],
    [-665.5,-1002,37,4],[-637.5,-942,36,4],[-624,-894,39,4],[-623,-801,38,3]
  ]
  const stone='#a29987', trim='#f3eee1', frame='#e6ddc9', glass='#486c7c'
  for(const [x,z,w,levels] of blocks) {
    const y=k.h(x,z), h=levels*3.47, roof=y+h, d=16.5
    k.box(x,y+.34,z,w+.5,1.52,d+.4,stone)
    k.box(x,y+h/2+.31,z,w,h-.62,d,levels===3?'#dfcdb3':'#e6d7bf')
    k.block(x,z,w+.5,d+.4,y-1,roof+3)
    for(let i=1;i<=levels;i++) k.box(x,y+3.47*i,z,w+.52,.16,d+.51,frame)
    for(const dir of [-1,1]) {
      k.windows(x+dir*(w/2+.06),y+h/2+.26,z,d-2.2,h-.54,3,levels,dir*PI/2,glass,.58,.58)
      for(const wing of [-1,1]) {
        k.windows(x+wing*(w/4+.92),y+h/2+.26,z+dir*(d/2+.062),
          w/2-3.1,h-.54,3,levels,dir>0?0:PI,glass,.68,.59)
        k.box(x+wing*(w/2-.59),y+h/2,z+dir*8.33,.68,h,.36,trim)
      }
      k.box(x,y+h/2,z+dir*8.56,4.52,h,.74,'#b59a79')
      k.box(x,y+h/2+.34,z+dir*8.95,2.95,h-1.25,.1,glass)
      for(const u of [-1.52,0,1.52]) k.box(x+u,y+h/2,z+dir*9.04,.115,h,.12,trim)
      k.block(x,z+dir*8.61,4.55,1,y,roof)
    }
    k.box(x,y+3.34,z+10,5.88,.28,3.8,trim)
    for(const u of [-2.4,2.4]) {
      k.box(x+u,y+1.6,z+11.3,.28,3.2,.28,trim)
      k.block(x+u,z+11.3,.29,.29,y,y+3.2)
    }
    k.box(x,roof+.1,z,w+1,.32,d+.97,trim)
    const clay=levels===3?'#9b533e':'#625c5b'
    const a=[x-w/2-.6,roof+.27,z-d/2-.59], b=[x+w/2+.6,a[1],a[2]]
    const c=[b[0],a[1],z+d/2+.59], e=[a[0],a[1],c[2]]
    const left=[a[0]+5.5,roof+3,z], right=[b[0]-5.5,roof+3,z]
    shape.quad(a,left,right,b,clay)
    shape.quad(c,right,left,e,clay)
    shape.tri(a,e,left,clay)
    shape.tri(c,b,right,clay)
    k.beam(left,right,.15,clay)
    k.box(x+w*.29,roof+2.5,z+2,1.27,2.3,1.34,'#b8ab96')
    k.road([[x,z+8.9],[x,z+18]],3.8,'#c7c1af')
    for(const u of [-1,1]) k.tree(x+u*(w*.39),z+12.9,5.7+rand()*1.7,'pine')
  }
  const route=points=>k.road(points,4.3,'#bdb7a5')
  route([[-756,-1058],[-715,-1058],[-695,-1030],[-689,-984],[-676,-966],[-661,-924],[-661,-876],[-657,-827],[-651,-784],[-629,-771],[-537,-771]])
  route([[-739.5,-1013],[-693,-1013]])
  route([[-710.5,-971],[-679,-971]])
  route([[-665.5,-984],[-689,-984]])
  route([[-637.5,-924],[-661,-924]])
  route([[-624,-876],[-661,-876]])
  route([[-623,-783],[-651,-783]])
  route([[shoreX(-861)+73,-861],[-761,-861],[-718,-862],[-662,-862]])
  for(let i=0;i<42;i++) {
    const z=-1101+i*5.2
    const x=shoreX(z)+102+rand()*23
    k.tree(x,z,5.3+rand()*4,'pine')
  }
}

function pond(k,shape,rand) {
  const cx=-699, cz=-807, y=k.h(cx,cz)+.114
  const rim=[], path=[]
  for(let i=0;i<=48;i++) {
    const a=tau*i/48, r=1+.09*sin(3*a)+.057*cos(5*a)
    rim.push([cx+18.9*r*cos(a),cz+16.7*r*sin(a)])
    path.push([cx+25*r*cos(a),cz+22*r*sin(a)])
    if(i===0) continue
    const p=rim[i-1], q=rim[i]
    const len=hypot(q[0]-p[0],q[1]-p[1])
    k.box((p[0]+q[0])/2,y-.085,(p[1]+q[1])/2,len+.04,.67,.59,'#ada28f',bearing(p,q))
    blockLine(k,p,q,.56,y-.37,y+.26)
    if(i<11||i>29&&i<38) continue
    for(let n=0;n<11;n++) {
      const px=p[0]-.8*cos(a)+rand()*.45, pz=p[1]-.8*sin(a)+rand()*.45
      const top=[px+rand()*.35,y+.3+rand()*.77,pz+rand()*.36]
      shape.tri([px-.04,y,pz],[px+.06,y,pz+.06],top,n%2?'#627542':'#899354')
    }
  }
  k.poly(rim.slice(0,-1),y,'#578988')
  k.road(path,2.6,'#cac1ac')
  k.road([[cx,-787],[cx,-783],[-651,-783]],2.6,'#cac1ac')
  k.road([[cx,-829],[cx,-862]],2.6,'#cac1ac')
  for(let i=0;i<18;i++) {
    const a=tau*(i+.33)/18
    k.tree(cx+31*cos(a),cz+27*sin(a),5.5+3*rand(),i%4?'leaf':'pine')
  }
}

export function build(k) {
  const rand=random(0xb347), shape=ornaments()
  beach(k)
  promenade(k)
  offshore(k,shape,rand)
  amenities(k,shape,rand)
  terrace(k,shape,rand)
  pond(k,shape,rand)
  shape.attach(k)
  const z=-559, x=shoreX(z)+55
  k.stop('金海滩海水浴场',[x,deckLevel(k,z,55)+1.62,z],[x-49,1.63,z-58],
    '从北门穿过环海路即可到金海滩。岸线据校图拟合，木铺装、遮阳伞和远处帆船为夏季场景示意。')
}
