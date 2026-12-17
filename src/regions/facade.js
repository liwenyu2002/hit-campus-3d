import {weather} from './materials.js'
import * as T from 'three'

// One instanced draw per occupied tile. The first six indices always form the
// front face. Returns and projecting sills are only submitted for nearby tiles.
function opening() {
  const pos = [], finish = [], index = []
  function quad(shade, a, b, c, d) {
    const n = pos.length / 3
    pos.push(...a, ...b, ...c, ...d)
    finish.push(shade, shade, shade, shade)
    index.push(n,n+1,n+2, n,n+2,n+3)
  }
  // x and y span one opening, depth is in metres. The sill uses a separate
  // y coordinate measured up from the bottom of the aperture.
  function ring(y, z) {
    return [[-.5,y,z],[.5,y,z]]
  }
  const [a,b] = ring(-.5,0), [d,c] = ring(.5,0)
  const [e,f] = ring(-.5,-.075), [h,g] = ring(.5,-.075)
  quad(0, a,b,c,d)
  quad(.62, e,a,d,h)
  quad(.47, b,f,g,c)
  quad(.91, d,c,g,h)
  quad(.32, e,f,b,a)
  const [i,j] = ring(.066,0), [k,l] = ring(.056,.118), [m,n] = ring(0,.118)
  const [o,p] = ring(0,0)
  quad(1.98, k,l,j,i)
  quad(1.62, m,n,l,k)
  quad(1.26, o,p,n,m)
  quad(1.47, o,m,k,i)
  quad(1.37, n,p,j,l)
  const geo = new T.InstancedBufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('finish',new T.Float32BufferAttribute(finish,1))
  geo.setIndex(index)
  return geo
}

const paneVertex = /* glsl */ `
  #include <fog_pars_vertex>
  #include <common>
  #include <logdepthbuf_pars_vertex>
  attribute vec4 originSeed, spanAxis, tintType;
  attribute float finish;
  varying vec4 vCell, vTint, vAxis;
  varying vec3 vEye;
  void main() {
    vec2 size = spanAxis.xy;
    vec2 normalXZ = spanAxis.zw;
    vec2 p = position.xy * size;
    float depth = position.z;
    if (finish > 1.) {
      float lip = mix(1.,.32,tintType.w) * min(1.,size.y*3.);
      p.y = -.5*size.y + position.y*lip;
      depth *= lip;
    }
    vec3 loc = originSeed.xyz;
    loc.xz += p.x * vec2(normalXZ.y,-normalXZ.x) + normalXZ*depth;
    loc.y += p.y;
    vec4 world = modelMatrix * vec4(loc,1.);
    vec4 mvPosition = viewMatrix * world;
    vEye = world.xyz - cameraPosition;
    vCell = vec4(p+.5*size,size);
    vTint = tintType;
    vAxis = vec4(mat2(modelMatrix[0].xz,modelMatrix[2].xz)*normalXZ,originSeed.w,finish);
    gl_Position = projectionMatrix * mvPosition;
    #include <logdepthbuf_vertex>
    #include <fog_vertex>
  }
`

const paneFragment = /* glsl */ `
  #include <common>
  #include <fog_pars_fragment>
  #include <logdepthbuf_pars_fragment>
  uniform sampler2D skyMap, surroundings;
  uniform mat4 reverseProjection;
  uniform float capture;
  uniform float siteWeather;
  uniform vec2 facadeSun;
  uniform bool hasSky;
  uniform vec3 trimColor;
  varying vec4 vCell, vTint, vAxis;
  varying vec3 vEye;

  // Coverage of a narrow bar, including the case where a pixel spans it.
  float strip(float d, float halfWidth, float px) {
    return clamp((halfWidth-abs(d))/px+.5,0.,min(1.,2.*halfWidth/px));
  }
  vec3 reflectedLight(vec3 r) {
    vec3 sky = vec3(.32,.44,.54);
    if (hasSky) {
      vec2 uv = vec2(atan(r.z,r.x)*.15915494, asin(clamp(r.y,-1.,1.))*.31830989)+.5;
      vec2 dx=dFdx(uv),dy=dFdy(uv);
      dx.x-=round(dx.x);dy.x-=round(dy.x);
      sky = textureGrad(skyMap,uv,dx,dy).rgb;
    }
    // Break the bright equirectangular horizon with a subdued treeline.
    float horizon = .026 + .031*sin(21.*r.x+9.*r.z) + .014*sin(78.*r.z-43.*r.x);
    float line = smoothstep(horizon-.025,horizon+.04,r.y);
    vec3 result = mix(vec3(.057,.092,.093)+sky*.17, sky, max(line,smoothstep(.04,.31,-r.y)));
    // Project rays into the view behind the visitor. A finite projection
    // distance gives the row of panes some lateral and vertical parallax.
    if(capture>0.){
      vec4 projected=reverseProjection*vec4(r*max(69.,length(vEye)*.81)+vEye*.49,0.);
      if(projected.w>0.){
        vec2 st=projected.xy/projected.w;
        float coverage=1.-smoothstep(.72,.973,max(abs(st.x),abs(st.y)));
        float weight=coverage*(1.-smoothstep(.055,.327,r.y))*capture;
        vec3 nearby=textureLod(surroundings,st*.5+.5,.66).rgb;
        result=mix(result,nearby,weight);
      }
    }
    return result;
  }
  vec3 glazed(vec3 trim) {
    vec2 p = vCell.xy, size = vCell.zw;
    vec2 uv = p/size;
    vec2 px = max(fwidth(p),vec2(.0001));
    float pixel = max(px.x,px.y);
    float close = 1.-smoothstep(.056,.38,pixel);
    float seed = vAxis.z;
    float wall = vTint.w;
    vec2 normalXZ = normalize(vAxis.xy);
    vec3 normal = vec3(normalXZ.x,0.,normalXZ.y);
    vec3 tangent = vec3(normal.z,0.,-normal.x);
    vec3 ray = normalize(vEye);
    float incidence = clamp(-dot(ray,normal),.001,1.);
    float fresnel = pow(1.-incidence,4.);

    // Independent sheets set into a slender frame. A slight bow across each
    // sheet makes the clouds kink at a mullion, while the tint stays uniform.
    float cols = max(1.,floor(size.x/mix(.99,1.53,wall)+.55));
    float rows = max(1.,floor(size.y/2.95+.5));
    vec2 cell = vec2(cols,rows);
    vec2 local = fract(uv*cell);
    vec2 edge = min(local,1.-local)*size/cell;
    vec2 outer = min(p,size-p);
    float transom = step(1.56,size.y)*(1.-wall);
    edge.y = min(edge.y, mix(size.y,abs(p.y-size.y*.765),transom));
    vec2 bend = (local-.5)*.014 + .018*(fract(vec2(seed*3.1,seed*7.9))-.5);
    vec3 bent = normalize(normal + tangent*bend.x + vec3(0.,bend.y,0.));
    vec3 reflection = reflectedLight(reflect(ray,bent));
    vec3 tint = vTint.rgb;
    vec3 coat = reflection * (vec3(.31,.43,.48)+tint*.9);
    // Roller blinds and recessed soffits remain legible at street distance.
    float lowered = smoothstep(.47,.52,fract(seed*11.37));
    float hemY = .35+.6*fract(seed*9.41);
    float covered = smoothstep(hemY-.03,hemY+.03,uv.y)*lowered;
    vec3 room = tint*(.08+.39*seed) + vec3(.003,.006,.009);
    room += vec3(.118,.126,.115)*covered*(.45+.73*seed);
    coat *= .63+.64*fract(seed*4.74);
    float lintel=1.-smoothstep(0.,.26,1.-uv.y);
    room*=1.-.44*lintel;
    coat*=1.-.37*lintel;

    // Project the blind/curtain onto a plane behind the glazing, letting
    // it slide behind the fixed frame as the visitor walks past.
    if (close > 0.) {
      vec2 slope = vec2(dot(ray,tangent),ray.y)/max(.21,incidence);
      vec2 q = uv + slope*.19/size;
      float shade = fract(seed*17.27);
      float open = .08+.47*fract(seed*7.34);
      float cloth = smoothstep(open-.018,open+.018,abs(q.x-.5));
      float hem = 1.-shade*.83;
      float blind = smoothstep(hem-.009,hem+.009,q.y);
      float folds = .76+.21*cos(q.x*size.x*42.);
      float slats = .88+.10*cos(q.y*size.y*99.);
      float fabric = mix(cloth,blind,step(.53,seed));
      float pleats = mix(folds,slats,step(.53,seed));
      vec3 linen = mix(vec3(.21,.204,.172),vec3(.152,.195,.213),shade);
      float detail = 1.-smoothstep(.012,.065,pixel);
      float ceiling = smoothstep(.93,1.,uv.y+slope.y*1.6/size.y);
      room += ceiling*vec3(.033,.039,.045)*close;
      room = mix(room,linen*mix(.81,pleats,detail),fabric*close*(.76-.38*wall));
    }
    float strength = .31+.17*wall+.41*fresnel+.21*(seed-.5);
    if(siteWeather==2.){
      float lit=step(.52,fract(seed*29.07+.18*floor(p.x)+.31*floor(p.y)));
      room=room*.24+vec3(.76,.47,.218)*lit*(.28+.79*seed);
      coat*=vec3(.095,.166,.32);
    }else if(siteWeather==1.)coat*=vec3(1.14,.862,.649);
    vec3 glass = mix(room,coat,strength)*mix(1.13,.97,wall);
    float rim = min(edge.x,edge.y);
    float reveal = min(outer.x,outer.y);
    glass *= 1.-close*(.26*(1.-smoothstep(.024,.107,rim))+.23*(1.-smoothstep(.07,.193,reveal)));
    float frameSize = min(.068-.035*wall,min(size.x,size.y)*.105);
    float bar = frameSize*.40;
    vec2 small = clamp((bar-edge)/px+.5,vec2(0.),min(vec2(1.),2.*bar/px));
    vec2 large = clamp((frameSize-outer)/px+.5,vec2(0.),min(vec2(1.),frameSize/px));
    float frame = max(max(small.x,small.y),max(large.x,large.y));
    float seal = max(strip(rim-bar-.006,.007,pixel),strip(reveal-frameSize-.008,.01,pixel));
    glass = mix(glass,vec3(.011,.016,.018),seal*close*.86);
    float shine = strip(reveal-frameSize+.012,.006,pixel)+strip(rim-bar+.008,.004,pixel);
    return mix(glass,trim*(.83+.47*shine),frame);
  }
  void main() {
    #include <logdepthbuf_fragment>
    float sun = max(0.,dot(vAxis.xy,facadeSun));
    vec3 trim = mix(trimColor,vec3(.123,.167,.191),vTint.w*.67)*(.62+.82*sun);
    vec3 color;
    if (vAxis.w < .01) color = glazed(trim);
    else if (vAxis.w < 1.) color = trim*vAxis.w;
    else color = mix(trim,vec3(.49,.50,.49),.42)*(vAxis.w-1.);
    gl_FragColor = vec4(color,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`

function glazing(root, windows, region) {
  const tiles = new Map(), tile = 176
  const trim = { wh:0xc2c5c3, sz:0x9ca8a9, sim:0xa3aeb6 }
  const uniforms = {
    ...T.UniformsUtils.clone(T.UniformsLib.fog),
    surroundings:{value:null},reverseProjection:{value:new T.Matrix4()},capture:{value:0},
    facadeSun:{value:new T.Vector2()},siteWeather:weather,skyMap:{value:null}, hasSky:{value:false}, trimColor:{value:new T.Color(trim[region])}
  }
  const material = new T.ShaderMaterial({
    name:'窗玻璃与铝合金框', uniforms, fog:true,
    vertexShader:paneVertex, fragmentShader:paneFragment,
    polygonOffset:true, polygonOffsetFactor:-.45, polygonOffsetUnits:-1
  })
  root.userData.glass=material
  let seed = 57629
  for (const [x,y,z,w,h,n,m,yaw=0,color='#43627a',wr=.61,hr=.60] of windows) {
    const cols = Math.round(n), rows = Math.round(m)
    const dx = w/cols, dy = h/rows, width = dx*wr, height = dy*hr
    if (!(width>0 && height>0 && Number.isFinite(width+height+x+y+z+yaw))) continue
    const s = Math.sin(yaw), c = Math.cos(yaw), tint = new T.Color(color)
    const wall = T.MathUtils.smoothstep(Math.max(wr,hr),.79,.98)
    for (let i=0;i<cols;i++) {
      const along = (i+.5)*dx-w/2
      const u = x+c*along, v = z-s*along
      const key = Math.floor(u/tile)+','+Math.floor(v/tile)
      if (!tiles.has(key)) tiles.set(key,{centers:[],axes:[],colors:[],bounds:new T.Box3()})
      const {centers,axes,colors,bounds} = tiles.get(key)
      for (let j=0;j<rows;j++) {
        const level = y+(j+.5)*dy-h/2
        seed = (Math.imul(seed,1664525)+1013904223) >>> 0
        centers.push(u,level,v,seed/4294967296)
        axes.push(width,height,s,c)
        colors.push(tint.r,tint.g,tint.b,wall)
      }
      bounds.expandByPoint(new T.Vector3(u-width*.5,y-h*.5,v-width*.5))
      bounds.expandByPoint(new T.Vector3(u+width*.5,y+h*.5,v+width*.5))
    }
  }
  for (const {centers,axes,colors,bounds} of tiles.values()) {
    const geo = opening()
    geo.instanceCount = centers.length/4
    geo.setAttribute('originSeed',new T.InstancedBufferAttribute(new Float32Array(centers),4))
    geo.setAttribute('spanAxis',new T.InstancedBufferAttribute(new Float32Array(axes),4))
    geo.setAttribute('tintType',new T.InstancedBufferAttribute(new Float32Array(colors),4))
    geo.boundingBox = bounds.expandByScalar(.13)
    geo.boundingSphere = bounds.getBoundingSphere(new T.Sphere())
    const mesh = new T.Mesh(geo,material)
    mesh.name = '立面 · 窗阵'
    mesh.userData.sunlight=(sun,n)=>{
      uniforms.facadeSun.value.set(sun.x,sun.z)
      uniforms.trimColor.value.set(trim[region]).multiplyScalar([1,.75,.18,.93][n])
    }
    mesh.raycast = () => {}
    const cameraPoint = new T.Vector3()
    mesh.onBeforeRender = (_,scene,camera) => {
      const sky = scene.environment
      const mapped = sky?.mapping === T.EquirectangularReflectionMapping
      uniforms.skyMap.value = mapped ? sky : null
      uniforms.hasSky.value = mapped
      cameraPoint.setFromMatrixPosition(camera.matrixWorld)
      mesh.worldToLocal(cameraPoint)
      geo.setDrawRange(0,bounds.distanceToPoint(cameraPoint)<115*camera.zoom ? geo.index.count : 6)
    }
    root.add(mesh)
  }
}

// The seven existing metal-letter contours from the main campus model.
// Source of the wordmark is credited in src/data/refs.json. Each glyph
// retains its original baseline and relative height in the 381-unit em.
const wordmark = [
  'M-25,-66 -27,-67 -37,-66 -49,-60 -59,-53 -69,-48 -80,-45 -85,-41 -84,-35 -76,-26 -74,-25 -63,-26 -59,-21 -60,-16 -71,6 -78,15 -82,15 -85,9 -85,1 -84,0 -85,-13 -95,-26 -107,-38 -118,-45 -121,-45 -126,-39 -129,-33 -129,-26 -125,-15 -127,47 -121,62 -117,66 -108,67 -97,61 -88,52 -86,48 -85,39 -82,36 -78,36 -68,43 -62,43 -47,35 -32,32 -25,27 -23,23 -23,16 -25,12 -33,5 -33,0 -1,-32 -10,-51 -13,-54 -17,-55 -21,-59ZM59,-133 55,-133 46,-129 47,-121 40,-95 31,-69 12,-28 10,-26 -10,15 -23,37 -49,66 -75,90 -111,109 -121,112 -133,113 -138,115 -142,120 -140,127 -134,138 -115,138 -82,131 -58,118 -45,106 -39,98 -36,98 -30,102 -30,139 -24,152 -16,158 -13,159 -7,158 -4,155 -1,146 4,141 8,142 18,152 25,152 33,149 55,151 59,149 67,141 69,136 69,130 67,124 60,124 59,125 56,124 54,121 54,117 57,111 67,103 74,94 74,85 72,80 63,68 59,66 55,66 35,77 17,84 6,83 4,84 2,88 2,95 -2,100 -15,94 -21,88 -22,85 -21,81 -11,70 -1,55 4,50 7,50 10,53 11,57 10,63 12,65 15,65 35,53 46,50 54,46 58,42 59,39 57,35 47,24 43,24 36,29 25,33 20,33 16,28 18,23 33,1 38,-10 42,-14 45,-14 51,-7 60,11 71,43 75,51 83,58 91,59 107,55 119,48 133,43 142,33 142,26 136,22 113,20 100,14 88,2 55,-38 54,-44 64,-64 68,-70 81,-82 82,-86 81,-95 75,-109 69,-120ZM4,103 8,103 16,107 24,104 28,109 26,118 21,128 17,132 4,133 1,131 -1,117 0,116 0,108Z',
  'M107,-148 92,-149 79,-146 70,-142 31,-118 11,-104 0,-99 -38,-76 -64,-64 -80,-59 -108,-60 -113,-54 -113,-48 -105,-35 -95,-27 -90,-27 -86,-25 -78,-25 -70,-29 -65,-34 -63,-33 -57,-34 -55,-31 -56,-24 -62,-14 -78,-1 -84,2 -90,8 -90,11 -83,16 -68,15 -47,1 -36,-4 -29,-10 -23,-21 -23,-30 -28,-38 -34,-44 -34,-49 -29,-55 -21,-60 -18,-60 -16,-58 -9,-42 -8,-29 -9,-28 -10,-5 -12,2 -29,15 -41,21 -60,28 -60,33 -58,37 -50,44 -39,45 -35,42 -32,44 -32,47 -35,54 -38,58 -48,56 -57,57 -55,60 -51,62 -46,67 -55,78 -57,77 -60,69 -69,59 -71,59 -73,62 -74,74 -85,110 -85,118 -82,128 -74,141 -68,144 -61,145 -55,137 -52,124 -38,116 -30,109 -23,114 -19,114 -15,116 -15,129 -13,140 -9,145 -5,145 -1,143 7,135 11,129 11,121 6,111 5,100 11,98 21,97 34,91 41,101 49,100 55,96 56,97 56,108 53,115 49,118 40,117 28,109 21,107 21,113 39,137 48,155 59,168 66,171 76,168 81,163 84,155 84,147 83,146 82,130 81,129 81,116 80,115 81,89 80,88 80,72 79,71 79,32 80,31 80,19 82,7 85,0 85,-3 92,-18 93,-29 90,-36 73,-54 73,-56 79,-63 78,-72 72,-80 64,-84 57,-85 56,-84 47,-84 26,-81 23,-79 23,-75 27,-67 28,-61 24,-56 16,-59 5,-68 -3,-69 -4,-71 24,-92 56,-111 62,-111 66,-105 72,-104 88,-115 98,-120 110,-123 114,-128 114,-133 112,-141ZM-51,95 -41,102 -42,106 -51,119 -53,117 -53,97ZM-12,74 -11,75 -11,101 -12,102 -20,94 -20,89 -18,84 -20,79ZM-26,78 -29,85 -36,91 -46,92 -51,90 -52,85 -49,82 -41,79 -34,74 -32,74ZM8,68 16,72 23,78 15,88 6,93 4,89 4,74 5,70ZM56,51 57,52 57,87 56,88 45,77 51,70 51,66 46,62 46,55 45,54 46,53 53,53ZM-13,50 -10,51 -10,62 -12,69 -18,63 -24,62 -26,60 -21,54ZM42,53 33,64 29,67 18,63 11,64 8,63 9,54 11,52 19,51 26,45 30,45 36,49 38,49ZM-29,38 -17,30 -12,28 -10,29 -10,47 -11,48 -18,42ZM10,21 19,31 19,33 10,43 8,43 7,42 7,32 8,31 8,23ZM50,16 57,17 57,36 56,37 42,30 40,27 41,23ZM33,8 32,15 26,22 9,16 12,12 24,4 28,3ZM50,-20 53,-20 56,-18 59,-10 59,3 58,9 56,11 46,2 33,-3ZM56,-47 54,-40 46,-32 14,-10 12,-11 13,-20 16,-29 25,-44 25,-53 26,-54 47,-52 53,-50Z',
  'M-90,-88 -93,-79 -93,-66 -84,-45 -83,-30 -85,-25 -89,-1 -97,21 -97,34 -93,43 -92,56 -99,90 -103,101 -110,112 -114,122 -111,131 -102,142 -96,158 -92,164 -86,169 -83,169 -72,153 -73,125 -72,124 -70,101 -66,89 -61,85 -51,89 -47,89 -43,87 -14,56 -11,56 -8,58 -6,65 -8,74 -18,101 -19,115 -16,122 -13,125 -4,128 -1,132 -1,136 -3,139 -16,144 -16,148 -9,160 -2,161 5,157 10,151 15,141 22,134 25,129 29,126 45,141 62,161 64,165 73,172 75,175 78,177 83,177 92,171 97,162 98,151 93,141 84,130 73,125 68,125 66,123 65,119 64,92 63,91 63,49 66,34 70,23 69,8 64,2 59,1 55,3 41,17 31,23 25,24 19,20 19,18 35,0 73,-28 78,-33 79,-43 70,-62 68,-64 65,-63 60,-49 54,-37 47,-27 37,-18 29,-15 27,-20 27,-29 29,-33 38,-40 43,-46 46,-53 46,-62 45,-63 41,-63 38,-61 29,-51 20,-46 4,-42 -13,-41 -18,-47 -20,-57 -26,-60 -36,-72 -37,-70 -37,-52 -39,-46 -47,-32 -48,-22 -37,-12 -36,5 -32,14 -27,18 -20,18 -16,16 -4,4 -2,0 -2,-7 -4,-9 -9,-9 -16,-2 -20,0 -29,0 -33,-4 -31,-13 -27,-17 -25,-17 -20,-21 -18,-27 -15,-31 -12,-31 -4,-23 0,-23 7,-26 11,-25 11,-16 12,-15 11,0 8,7 1,16 -34,52 -52,66 -58,67 -61,63 -61,55 -46,19 -45,11 -48,10 -61,36 -77,87 -81,93 -86,95 -89,91 -89,80 -82,62 -80,51 -75,44 -71,34 -72,21 -75,15 -83,5 -85,1 -85,-5 -80,-18 -74,-28 -65,-38 -54,-47 -53,-51 -58,-67 -77,-86 -83,-89ZM-1,105 6,105 13,111 14,114 13,119 7,125 1,125 -2,121 -3,107ZM4,69 8,70 11,73 9,84 15,97 15,99 13,101 9,100 3,101 -1,97 0,93 -1,77 0,73ZM7,35 10,35 15,38 23,38 36,29 39,29 42,32 43,35 43,57 41,64 42,95 46,105 55,118 56,123 54,126 52,127 41,126 36,124 33,121 33,109 27,99 27,96 32,93 33,89 32,86 27,82 25,78 25,73 30,61 30,53 27,50 22,50 10,60 5,62 0,62 -4,58 -5,55 -4,48 1,40ZM111,-110 108,-115 104,-118 81,-124 77,-122 54,-101 35,-88 14,-77 5,-74 -10,-73 -13,-69 -10,-65 -1,-59 6,-57 12,-58 17,-60 35,-73 61,-96 69,-101 74,-100 76,-97 75,-89 59,-75 58,-71 60,-73 73,-76 100,-85 109,-90 113,-95 113,-102ZM59,-150 52,-154 44,-155 27,-147 14,-147 13,-146 13,-136 12,-135 13,-131 24,-126 27,-122 27,-118 22,-109 21,-103 28,-109 65,-127 69,-132 68,-139Z',
  'M81,-55 74,-57 62,-55 30,-35 8,-26 -13,-24 -24,-26 -28,-28 -34,-28 -38,-25 -45,-14 -45,-8 -37,1 -22,14 -18,16 -9,15 9,5 35,-17 41,-16 42,-10 29,9 -2,48 -27,73 -40,80 -49,83 -68,86 -85,86 -89,87 -94,91 -95,100 -88,121 -85,125 -76,128 -49,132 -31,131 4,95 27,79 52,68 70,64 83,63 90,59 93,52 93,45 91,39 86,35 78,35 72,32 69,32 58,43 47,49 38,51 28,49 30,44 45,26 66,5 83,-8 91,-17 94,-25 94,-31 85,-51Z',
  'M81,-124 70,-125 56,-120 49,-115 41,-107 31,-94 24,-88 20,-86 15,-86 12,-87 7,-92 7,-97 13,-107 16,-115 16,-123 13,-131 8,-137 1,-141 -10,-142 -16,-140 -19,-136 -18,-95 -23,-77 -33,-66 -40,-63 -53,-64 -62,-71 -67,-60 -71,-45 -70,-36 -67,-31 -60,-27 -54,-28 -49,-32 -38,-52 -25,-65 -24,-64 -23,-48 -18,-37 -18,-32 -24,-27 -62,-5 -92,10 -101,13 -111,13 -123,11 -126,12 -131,17 -133,22 -133,28 -128,38 -123,43 -112,50 -106,52 -98,52 -86,46 -34,-2 -33,1 -35,6 -35,13 -34,16 -29,21 -21,20 -13,12 -9,12 -6,15 -7,22 -13,28 -29,36 -36,44 -36,51 -32,56 -26,56 -18,52 -13,52 -9,56 -13,62 -20,65 -24,70 -23,73 -15,74 -10,77 -11,84 -16,88 -32,89 -36,91 -42,99 -42,105 -40,109 -33,113 -28,112 -27,113 -28,117 -39,130 -51,137 -64,140 -84,137 -89,143 -89,150 -82,166 -76,172 -72,174 -64,174 -58,171 -46,159 -32,142 -28,143 -22,151 -11,175 -3,176 8,170 16,162 21,152 22,130 20,119 20,102 22,96 25,94 28,95 37,103 46,118 49,131 49,145 52,150 55,151 69,150 79,144 83,139 87,129 87,118 82,107 71,98 63,95 46,94 39,96 32,96 29,93 29,88 36,78 37,69 35,67 32,67 22,74 19,74 16,71 16,65 20,61 30,57 35,52 35,47 31,40 31,34 39,24 41,17 38,12 33,13 29,17 27,22 19,29 13,25 13,19 16,14 29,3 43,-5 58,-11 64,-17 66,-21 65,-30 61,-34 58,-35 47,-35 38,-31 34,-26 22,-4 14,7 6,14 -1,17 -3,16 -3,7 1,-1 12,-15 14,-22 -6,-5 -10,-3 -18,-4 -20,-6 -20,-12 -13,-19 11,-34 38,-45 64,-49 110,-50 124,-54 130,-59 132,-63 131,-76 129,-79 121,-85 118,-85 100,-76 65,-63 62,-63 59,-66 59,-72 65,-79 86,-90 94,-99 95,-102 94,-111 90,-118ZM-9,105 -7,109 -8,116 -7,138 -12,143 -15,144 -26,142 -30,140 -31,134 -23,117 -23,111 -16,107ZM5,-85 8,-82 12,-73 16,-69 27,-65 29,-62 27,-58 15,-48 3,-41 -2,-40 -4,-43 -4,-57 0,-68 0,-77 3,-84ZM56,-105 59,-102 59,-96 52,-86 51,-82 39,-70 35,-70 31,-75 32,-85 43,-96 50,-106Z',
  'M4,-135 -4,-134 -9,-130 -12,-124 -13,-118 -12,-87 -11,-86 -12,-46 -13,-45 -13,-34 -14,-33 -14,-24 -19,10 -23,20 -34,27 -64,39 -78,46 -89,49 -97,47 -104,47 -109,52 -117,65 -119,71 -119,81 -116,88 -109,93 -101,94 -89,90 -62,69 -29,48 -27,49 -29,67 -34,81 -43,96 -52,106 -67,117 -78,122 -93,126 -118,127 -122,130 -123,134 -121,138 -115,144 -104,150 -96,152 -73,151 -61,147 -43,136 -28,121 -20,110 -8,86 -1,63 2,60 8,65 20,92 39,129 51,146 62,153 69,155 82,155 95,150 109,137 123,118 123,113 119,111 107,111 102,113 86,113 65,104 49,93 22,62 14,57 5,56 1,52 0,44 2,40 10,33 58,15 87,6 96,-1 98,-6 98,-15 93,-25 85,-32 68,-40 67,-39 67,-23 62,-16 39,-4 11,6 10,5 10,-5 12,-17 25,-68 26,-83 27,-84 27,-97 25,-110 20,-123 12,-132Z',
  'M-93,-7 -95,-6 -101,4 -110,15 -128,33 -132,41 -133,47 -130,63 -123,76 -117,82 -112,84 -104,83 -99,78 -94,70 -85,50 -77,37 -77,33 -79,31 -82,31 -93,40 -97,40 -100,36 -97,25 -86,12 -86,5 -88,-1ZM69,-190 66,-190 61,-186 52,-157 43,-138 33,-121 26,-114 20,-111 14,-111 5,-115 -1,-115 -5,-110 -4,-108 1,-105 5,-100 4,-92 -3,-84 -18,-72 -20,-74 -22,-90 -21,-97 -12,-121 -13,-134 -19,-141 -30,-147 -48,-153 -54,-153 -56,-151 -56,-147 -50,-136 -46,-124 -43,-104 -43,-47 -44,-44 -48,-40 -53,-40 -57,-45 -57,-52 -53,-65 -53,-82 -55,-88 -61,-95 -66,-97 -72,-96 -75,-91 -74,-85 -67,-70 -66,-54 -69,-43 -80,-26 -81,-20 -78,-14 -72,-11 -64,-11 -57,-15 -51,-22 -35,-51 -28,-58 -20,-61 -14,-60 -8,-53 -9,-46 -18,-40 -22,-34 -22,-27 -18,-23 -13,-22 -4,-30 4,-34 13,-34 18,-31 22,-25 22,-20 20,-16 11,-10 -3,-7 -33,-4 -39,-1 -43,4 -43,10 -40,16 -34,21 -21,22 -14,20 32,-5 37,-4 42,-1 49,-1 53,-3 68,-20 72,-22 80,-21 84,-16 82,-9 74,-1 54,13 31,24 19,28 3,31 -5,35 -6,41 -3,44 3,46 14,46 19,48 22,52 21,57 8,68 7,70 8,81 6,83 -59,92 -64,94 -68,99 -68,106 -66,110 -57,118 -44,124 -34,123 -20,113 -6,106 7,102 9,104 12,124 12,135 13,136 11,144 6,149 3,150 -6,150 -21,146 -27,146 -33,149 -14,163 -6,171 4,184 12,190 17,190 22,187 35,174 44,159 46,152 47,138 46,137 45,122 43,116 43,101 46,95 53,91 59,91 72,94 80,93 88,89 94,83 98,74 97,66 93,62 84,61 58,72 42,76 37,75 37,70 40,62 51,50 58,40 59,37 59,30 57,25 58,18 64,14 76,11 90,3 120,-25 123,-29 125,-35 124,-41 122,-44 114,-49 101,-48 93,-44 81,-35 72,-36 70,-38 70,-43 77,-54 107,-92 129,-124 132,-130 131,-141 129,-142 111,-141 96,-136 87,-126 65,-115 55,-100 52,-99 48,-100 43,-106 43,-113 45,-117 53,-125 79,-142 85,-148 85,-157 80,-174 74,-186ZM51,-46 55,-42 54,-37 45,-25 38,-21 34,-21 31,-25 31,-33 33,-36 42,-43 48,-46ZM11,-89 18,-79 19,-73 18,-65 10,-59 -4,-60 -8,-62 -12,-66 -11,-73 8,-88ZM48,-93 52,-87 52,-74 48,-60 45,-54 37,-45 31,-44 27,-49 25,-65 28,-69 34,-69 39,-73 39,-82 40,-83 39,-90 41,-92ZM85,-108 89,-104 89,-99 85,-86 70,-59 61,-50 57,-54 57,-61 62,-70 64,-79 63,-86 60,-93 60,-99 62,-102Z',
]

const school = '哈尔滨工业大学'
const inscription = line => line.replace(/\s/g,'').replace(/^哈爾濱工業大學/,school)
const font = '600 100px CampusSans,CampusSong,"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",Arial,sans-serif'
const bounds = (value,min,max) => Math.max(min,Math.min(value,max))

function label(text,w,h,backed) {
  const name = inscription(String(text))
  let lines = String(text).replace(/\r/g,'').split('\n')
  if (lines.length === 1 && h > 1.65*w && /[\u3400-\u9fff]/.test(text))
    lines = [...text.replace(/\s/g,'')]
  const ratio = w/h
  const vertical = name===school && lines.length===school.length
  const mark = vertical || lines.some(t=>inscription(t).startsWith(school) || inscription(t)==='规格严格功夫到家')
  const height = Math.round(bounds((mark ? 196 : h>1.3 ? 144 : 100)*lines.length,54,1024))
  const width = Math.round(bounds(height*ratio,56,2000))
  return { lines, width, height, ratio, backed, vertical, entries:[] }
}

function paint(ctx, item, glyphs) {
  const {left,top,width,height,lines,ratio,backed} = item
  ctx.save()
  ctx.translate(left+width/2,top+height/2)
  ctx.scale(width/(ratio*height),1)
  ctx.font = font
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'center'
  ctx.fillStyle = '#fff'
  const lineHeight = height/lines.length
  const w = height*ratio*(backed ? .89 : .96)
  const h = lineHeight*(backed ? .76 : .89)
  for (let i=0;i<lines.length;i++) {
    const line = lines[i]
    if (!line) continue
    const compact = inscription(line)
    const brand = glyphs && (compact.startsWith(school) || compact==='哈工大')
    ctx.save()
    ctx.translate(0,(i-(lines.length-1)/2)*lineHeight)
    if (item.vertical && glyphs) {
      const em = Math.min(h,w)/381
      ctx.scale(em,em)
      ctx.fill(glyphs[i],'evenodd')
    } else if (brand) {
      // A suffix such as （威海） shares the baseline without imitating the
      // brush lettering. The glyphs keep the spacing of the campus monument.
      const phrase = compact==='哈工大' ? compact : school
      const suffix = compact.slice(phrase.length)
      const span = w*phrase.length/(phrase.length+.84*suffix.length)
      const em = Math.min(h,1.22*span/phrase.length)
      const pitch = (span-.76*em)/(phrase.length-1)
      for (let j=0;j<phrase.length;j++) {
        ctx.save()
        ctx.translate(-w/2+.38*em+j*pitch,0)
        ctx.scale(em/381,em/381)
        ctx.fill(glyphs[school.indexOf(phrase[j])],'evenodd')
        ctx.restore()
      }
      if (suffix) {
        const step = (w-span)/suffix.length
        const sx = Math.min(.97*step,.79*em)/100
        ctx.translate(span/2,0)
        ctx.scale(sx,sx)
        for (let j=0;j<suffix.length;j++)
          ctx.fillText(suffix[j],(j-(suffix.length-1)/2)*step/sx,35)
      }
    } else {
      const motto = /^(规格严格功夫到家|爱国求是团结奋进|哈工大精神)$/.test(compact)
      if (motto) ctx.font = '100px CampusBrush,CampusSans,STKaiti,KaiTi,serif'
      if (line==='清'||line==='華') ctx.font = '100px CampusSong,STKaiti,KaiTi,serif'

      // Preserve the shape of the ink. On long fascias distribute whole
      // ideographs across the available span and keep the motto's caesura.
      const spaced = /^[\u3400-\u9fff]{2,}$/.test(compact) && (motto || !/\s/.test(line) || /^[\u3400-\u9fff](\s+[\u3400-\u9fff])+$/.test(line))
      const text = spaced ? compact : line
      const m = ctx.measureText(text)
      const asc = m.actualBoundingBoxAscent ?? 83
      const desc = m.actualBoundingBoxDescent ?? 9
      const center = (asc-desc)/2
      const heightFit = h/Math.max(1,asc+desc)
      const advance = Math.max(1,m.width,(m.actualBoundingBoxLeft+m.actualBoundingBoxRight)||0)
      const split = motto && compact.length===8 ? 54 : 0
      const scale = Math.min(heightFit,w/(advance+split))
      ctx.scale(scale,scale)
      if (spaced && (motto || heightFit*advance < w*.96)) {
        const pitch = Math.min(238,(w/scale-100-split)/(text.length-1))
        for (let j=0;j<text.length;j++)
          ctx.fillText(text[j],(j-(text.length-1)/2)*pitch+(j<4?-.5:.5)*split,center)
      } else {
        ctx.fillText(text,((m.actualBoundingBoxLeft-m.actualBoundingBoxRight)||0)/2,center)
      }
    }
    ctx.restore()
  }
  ctx.restore()
}

// A monochrome coverage atlas keeps the RGB of thin strokes intact down
// the mip chain. Ink and background colours are per sign, so a repeated
// label at the same aspect ratio only costs one rectangle.
function signPage(root, items, width, height, glyphs) {
  const canvas = typeof document==='undefined' ? new OffscreenCanvas(width,height) : document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d',{willReadFrequently:true})
  ctx.fillStyle = '#000'
  ctx.fillRect(0,0,width,height)
  const pos = [], uv = [], ink = [], base = [], index = []
  for (const item of items) {
    paint(ctx,item,glyphs)
    const {left,top,width:w,height:h} = item
    const u0 = left/width, u1 = (left+w)/width, v1 = top/height, v0 = (top+h)/height
    for (const [,x,y,z,sw,sh,yaw=0,fg='#ffffff',bg] of item.entries) {
      const c = Math.cos(yaw), s = Math.sin(yaw)
      const pen = new T.Color(fg), plaque = new T.Color(item.backed ? bg : 0)
      const n = pos.length/3
      for (const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
        pos.push(x+a*sw*.5*c+.003*s, y+b*sh*.5, z-a*sw*.5*s+.003*c)
        uv.push(a<0 ? u0 : u1,b<0 ? v0 : v1)
        ink.push(pen.r,pen.g,pen.b)
        base.push(plaque.r,plaque.g,plaque.b,item.backed ? 1 : 0)
      }
      index.push(n,n+1,n+2,n,n+2,n+3)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('ink',new T.Float32BufferAttribute(ink,3))
  geo.setAttribute('plaque',new T.Float32BufferAttribute(base,4))
  geo.setIndex(index)
  // Keep only R8 coverage. DataTexture starts on the top scanline here, so
  // v increases downward in the atlas. Release the temporary RGBA surface.
  const coverage = new Uint8Array(width*height)
  const pixels = ctx.getImageData(0,0,width,height).data
  for (let i=0;i<coverage.length;i++) coverage[i] = pixels[4*i]
  canvas.width = canvas.height = 0
  const map = new T.DataTexture(coverage,width,height,T.RedFormat)
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.anisotropy = 8
  map.needsUpdate = true
  const material = new T.ShaderMaterial({
    name:'标牌 · 题字', transparent:true, depthWrite:false, fog:true, toneMapped:false,
    polygonOffset:true, polygonOffsetFactor:-.65, polygonOffsetUnits:-2,
    uniforms:{
      ...T.UniformsUtils.clone(T.UniformsLib.fog),
      lettering:{value:map}, atlasSize:{value:new T.Vector2(width,height)}
    },
    vertexShader: /* glsl */ `
      #include <common>
      #include <fog_pars_vertex>
      #include <logdepthbuf_pars_vertex>
      attribute vec3 ink;
      attribute vec4 plaque;
      varying vec3 vInk;
      varying vec4 vBase;
      varying vec2 vUV;
      void main() {
        vInk = ink;
        vBase = plaque;
        vUV = uv;
        vec4 mvPosition = modelViewMatrix * vec4(position,1.);
        gl_Position = projectionMatrix * mvPosition;
        #include <logdepthbuf_vertex>
        #include <fog_vertex>
      }
    `,
    fragmentShader: /* glsl */ `
      #include <fog_pars_fragment>
      #include <logdepthbuf_pars_fragment>
      uniform sampler2D lettering;
      uniform vec2 atlasSize;
      varying vec3 vInk;
      varying vec4 vBase;
      varying vec2 vUV;
      void main() {
        #include <logdepthbuf_fragment>
        vec2 px = fwidth(vUV)*atlasSize;
        float density = max(px.x,px.y);
        float mask = texture2D(lettering,vUV).r;
        mask = min(1.,mask*(1.+.32*smoothstep(1.,7.,density)));
        mask *= 1.-smoothstep(12.,32.,density);
        float shadow = texture2D(lettering,vUV-vec2(1.25,1.8)/atlasSize).r;
        shadow *= .42*(1.-smoothstep(1.,5.,density));
        float opacity = mask+(1.-mask)*shadow;
        vec3 raised = mix(vec3(.017,.018,.02),vInk,mask/max(.001,opacity));
        float alpha = mix(opacity,1.,vBase.a);
        vec3 color = mix(raised,mix(vBase.rgb,vInk,mask),vBase.a);
        gl_FragColor = vec4(color,alpha);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }
    `
  })
  material.addEventListener('dispose',()=>map.dispose())
  const mesh = new T.Mesh(geo,material)
  mesh.name = '立面 · 校名与导视'
  mesh.raycast = () => {}
  root.add(mesh)
}

export function lettering(root,signs) {
  const labels = new Map()
  for (const entry of signs) {
    const [text,x,y,z,w,h,yaw=0,,bg] = entry
    if (text==null || !String(text).trim() || !(w>0 && h>0 && Number.isFinite(x+y+z+w+h+yaw))) continue
    const backed = bg!=null && bg!=='transparent' && bg!==''
    const key = [text,(w/h).toFixed(3),backed].join('|')
    if (!labels.has(key)) labels.set(key,label(String(text),w,h,backed))
    labels.get(key).entries.push(entry)
  }
  const glyphs = typeof Path2D==='function' && wordmark.map(d=>new Path2D(d))
  const pad = 12, limit = 2048
  let page = [], left=0, top=0, row=0, right=0
  function flush() {
    if (page.length) signPage(root,page,right,top+row,glyphs)
    page = []
    left = top = row = right = 0
  }
  const items = [...labels.values()].sort((a,b)=>b.height-a.height || b.width-a.width)
  for (const item of items) {
    const w = item.width+2*pad, h = item.height+2*pad
    if (left+w>limit) { left=0; top+=row; row=0 }
    if (top+h>limit) flush()
    item.left = left+pad
    item.top = top+pad
    page.push(item)
    row = Math.max(row,h)
    left += w
    right = Math.max(left,right)
  }
  flush()
}

export function facade(k,root,windows,signs,region) {
  if (windows.length) glazing(root,windows,region)
  // The headless navigation checks have no rasterizer.
  if (signs.length && (typeof document!=='undefined' || typeof OffscreenCanvas!=='undefined'))
    lettering(root,signs)
}
