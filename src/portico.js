import * as THREE from 'three'

// The October film shows temporary white railings in four runs and five
// lanterns. The November night and December snow views show the bare portico.
const rails = [[1.58, 13.19], [15.01, 28.94]]
const zRail = 54.18

export function railAt(x, z, period) {
  if (period >= 2 || Math.abs(z - zRail) > .43) return false
  const u = Math.abs(x)
  return rails.some(([a, b]) => u > a - .29 && u < b + .29)
}

// Assemble only two objects for all the seasonal details. Share normals across
// each lantern silk panel, keeping the ribs, tassels and supports separate.
export function addPortico(root) {
  function collector() {
    const p = [], n = [], c = [], indices = []
    const add = (geo, color, x, y, z, ax = 0, ay = 0) => {
      geo.rotateX(ax)
      geo.rotateY(ay)
      geo.translate(x, y, z)
      const k = p.length / 3, rgb = new THREE.Color(color)
      const { position, normal } = geo.attributes
      for (let j = 0; j < position.count; j++) {
        p.push(position.getX(j), position.getY(j), position.getZ(j))
        n.push(normal.getX(j), normal.getY(j), normal.getZ(j))
        c.push(rgb.r, rgb.g, rgb.b)
      }
      for (let j = 0; j < geo.index.count; j++) indices.push(k + geo.index.getX(j))
      geo.dispose()
    }
    const box = (x, y, z, w, h, d, color) => add(new THREE.BoxGeometry(w, h, d), color, x, y, z)
    function finish(name, silk) {
      const geo = new THREE.BufferGeometry()
      geo.setIndex(indices)
      for (const [id, data] of [['position', p], ['color', c], ['normal', n]]) {
        geo.setAttribute(id, new THREE.Float32BufferAttribute(data, 3))
      }
      const material = new THREE.MeshStandardMaterial({
        vertexColors: true, metalness: silk ? .034 : .18, roughness: silk ? .69 : .47
      })
      if (silk) {
        material.onBeforeCompile = s => {
          s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>',
            '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(.394,.174,.059);')
        }
      }
      const mesh = new THREE.Mesh(geo, material)
      mesh.name = name
      mesh.castShadow = mesh.receiveShadow = true
      mesh.userData.autumn30 = true
      root.add(mesh)
    }
    return { add, box, finish }
  }
  const fence = collector()
  for (const sign of [-1, 1]) {
    for (const [lo, hi] of rails) {
      const length = hi - lo, mid = (hi + lo) / 2
      const sections = Math.round(length / 2.87)
      for (const y of [.174, .586]) fence.box(sign * mid, y, zRail, length, .043, .048, 0xe6e7e1)
      for (let k = 0; k <= sections; k++) {
        const x = sign * (lo + length * k / sections)
        fence.box(x, .337, zRail, .062, .611, .068, 0xecebe4)
        fence.box(x, .062, zRail, .155, .094, .458, 0x363639)
        fence.box(x, .659, zRail, .073, .037, .077, 0xe6e4dc)
        fence.box(x, .493, zRail, .064, .098, .071, k % 2 ? 0x426386 : 0x9a4030)
        if (k === sections) continue
        for (let j = 1; j < 15; j++) {
          const u = sign * (lo + length * (k + j / 15) / sections)
          fence.box(u, .38, zRail, .027, .403, .027, 0xe5e5de)
        }
      }
    }
  }
  fence.finish('主楼 · 秋季活动矮栏', false)
  const decor = collector()
  for (const [x, z] of [[-11.75,43.68],[-5.56,44.56],[0,44.56],[5.56,44.56],[11.75,43.68]]) {
    const y = 6.846
    decor.add(new THREE.CylinderGeometry(.014, .014, .53, 8), 0x63412a, x, 7.571, z)
    // Flattened silk shell with 24 curved meridians.
    const bulb = new THREE.SphereGeometry(1, 96, 20)
    const pos = bulb.attributes.position
    for (let j = 0; j < pos.count; j++) {
      const u = pos.getX(j), v = pos.getZ(j)
      const r = .734 + .011 * Math.cos(Math.atan2(v, u) * 24)
      pos.setXYZ(j, u * r, pos.getY(j) * .485, v * r)
    }
    bulb.computeVertexNormals()
    decor.add(bulb, 0xde1915, x, y, z)
    for (const side of [-1, 1]) {
      decor.add(new THREE.CylinderGeometry(.154, .15, .106, 24), 0xe2a339, x, y + .502 * side, z)
      decor.add(new THREE.CylinderGeometry(.179, .179, .032, 24), 0xf5c155, x, y + .463 * side, z)
    }
    for (let k = 0; k < 24; k++) {
      const a = Math.PI * k / 12
      const path = new THREE.CatmullRomCurve3(Array.from({length: 13}, (_, j) => {
        const b = (j - 6) * .226
        return new THREE.Vector3(Math.sin(a) * .723 * Math.cos(b), .486 * Math.sin(b), Math.cos(a) * .723 * Math.cos(b))
      }))
      decor.add(new THREE.TubeGeometry(path, 17, .0065, 4), 0xec912e, x, y, z)
      const h = .372 + .051 * Math.sin(k * 1.41)
      decor.add(new THREE.CylinderGeometry(.013, .018, h, 5), k % 2 ? 0xe2a436 : 0xf2b540,
        x + .121 * Math.sin(a), y - .542 - h / 2, z + .121 * Math.cos(a))
    }
  }
  decor.finish('主楼 · 秋季门廊灯笼', true)
}

// Campus stone and pavement finishing
export const porticoFinish = `
 // The apron, wheel paths and granite steps are model geometry here.
 // Finish them once, independently of the overhead ground texture.
 if(abs(place.x)<58.24 && place.z>34.6 && place.z<81.2 && place.y<1.24){
  vec2 u=place.xz, dx30=dFdx(u), dy30=dFdy(u);
  float w=max(.0007,max(length(dx30),length(dy30)));
  float close30=1.-smoothstep(.041,.183,w);
  float a=abs(u.x);
  bool approach=a>15.44&&a<42.17&&u.y<53.78&&u.y>=37.2&&N.y>.95&&abs(tint-.30)<.048;
  bool landing=a<=15.51&&u.y<=43.79&&u.y>=37.28&&N.y>.991&&abs(place.y-1.02)<.005;
  bool pavement=place.y<.021&&place.y>.009&&N.y>.99&&tint<.181&&abs(base.r-base.g)<.027;
  bool paint=place.y>.0249&&place.y<.035&&N.y>.991&&u.y>55.7&&tint>.28;
  if(approach||landing||pavement||paint){
   vec4 spark=textureGrad(clay,vec3(u*.716,6.),dx30*.716,dy30*.716);
   vec4 chip=textureGrad(clay,vec3(u*.25,0.),dx30*.25,dy30*.25);
   vec4 wear=textureGrad(clay,vec3(u*.064,10.),dx30*.064,dy30*.064);
   vec2 g=textureGrad(grain,vec3(u*.25,0.),dx30*.25,dy30*.25).xy-.5;
   float cloud=clamp((wear.r-.48)*2.16,-.52,.48);
   float speck=clamp((spark.r-.48)*3.24,-.49,.52);
   float scatter=clamp(.98+.292*cloud+1.142*(chip.r-.46)+.381*speck*close30,.47,1.47);
   float wheel=abs(abs(u.y-58.45)-.803);
   wheel=min(wheel,abs(abs(u.y-73.811)-.812));
   float rub=1.-smoothstep(.078,.421+w,wheel);
   float parked=(1.-smoothstep(2.1,2.51,abs(abs(u.y-66.05)-2.62)))*smoothstep(2.33,5.13,a);
   float stain=parked*(1.-smoothstep(.02,.58,abs(fract(u.x/2.64)-.5)));
   float curb=1.-smoothstep(.021,.434,abs(u.y-49.516)+max(.0,a-12.24));
   float run=clamp(.0+.913*(1.-smoothstep(.111,.615,abs(fract(u.x*.053+.023)-.51))),.0,1.);
   float track=abs((u.y-51.61+.051*speck)-.017*(a-30.36)*(a-30.36));
   float turn=smoothstep(26.71,34.88,a)*(1.-smoothstep(42.,48.,a));
   rub+=turn*(1.-smoothstep(.081,.246,abs(track-.878)));
   vec3 floorTone=pavement||paint?vec3(.107,.106,.108):vec3(.222,.215,.203);
   floorTone*=scatter*(1.-.117*rub-.26*curb-.074*stain*run-.11*stain*cloud);
   if(paint)floorTone=mix(floorTone,base*vec3(.931,.925,.912),clamp(.806+.132*cloud+.305*speck+.118*close30-.079*rub,.043,.98));
   vec3 smallN=normalize(N+vec3(g.x,.0,-g.y)*(.117+.576*close30));
   normal=normalize(mat3(viewMatrix)*smallN);
   diffuseColor.rgb=mix(floorTone,vec3(.689,.727,.773),frost*clamp((approach?.24:.081)+.193*cloud+.111*stain-.093*rub,.0,.72));
   reflectAmt=shine*(.006+.028*vFres+.005*rub);
   painted=floorTone*vec3(.91,.711,.423)*(night*.261+twilight*.044);
   roughnessFactor=clamp(.762+.097*cloud-.132*rub+.07*speck,.464,.927);
   metalnessFactor=.0;
  }else if(a<18.47&&u.y>=43.77&&u.y<49.59&&tint>.17&&place.y<1.045){
   vec4 stone=textureGrad(clay,vec3(u*.818,6.),dx30*.818,dy30*.818);
   float side=step(12.09,a);
   float course=floor((place.y+.012)/.14571);
   float unit=1.745;
   float seed30=hashRoom(vec2(floor((place.x+.804*mod(course,2.))/unit),course))-.5;
   float edge=fract((place.y+.0008)/.14571);
   float shadow=(1.-smoothstep(.0,.243,edge))*(1.-abs(N.y));
   float dust=clamp(1.+.132*seed30+.347*(stone.r-.47)-.331*shadow,.571,1.24);
   float width=abs(fract((place.x+.806*mod(course,2.)+.37*side)/unit+.5)-.5)*unit;
   float joint=(1.-smoothstep(.002,.008+.66*w,width))*min(1.,.012/w);
   vec3 stepColor=base*dust*(1.-.28*joint);
   diffuseColor.rgb=mix(stepColor,vec3(.811,.846,.892),frost*.51*smoothstep(.25,.82,N.y));
   roughnessFactor=.586+.157*stone.g;
   reflectAmt*=.18;
  }else if(a>18.2&&a<30.28&&u.y>44.&&u.y<53.4&&abs(base.r-base.b)>.029&&tint<.422){
   vec3 leaf=textureGrad(clay,vec3(u*1.498,4.),dx30*1.498,dy30*1.498).rgb;
   float spot30=hashRoom(floor(u*36.3))-.5;
   vec3 dye=base*clamp(.746+.465*leaf.g+.599*spot30*close30,.334,1.671);
   diffuseColor.rgb=mix(dye,vec3(.735,.768,.821),frost*(.595+.333*N.y));
   roughnessFactor=.896;reflectAmt=.0;
   normal=normalize(mat3(viewMatrix)*normalize(N+vec3(.0,.5,.0)));
  }
 }
 if(abs(place.x)<15.8&&place.z>37.1&&place.z<45.98&&place.y>1.018&&place.y<11.251){
  if(tint>.257&&glass<.046&&abs(base.r-base.b)<.269){
   float soffit=1.-smoothstep(.0,.461,abs(7.844-place.y));
   float foot=1.-smoothstep(.0,.186,abs(1.02-place.y));
   float below=smoothstep(.04,3.57,45.46-place.z);
   float grain=clamp((rough.r-.51)*.344,-.106,.091);
   vec3 limestone=base*vec3(.975,.998,1.046)*(.966+grain-.19*foot-.079*soffit);
   diffuseColor.rgb=mix(diffuseColor.rgb,limestone,.758);
   painted+=limestone*(vec3(.096,.084,.069)*below+vec3(.338,.194,.083)*night)*(1.-.72*foot);
   roughnessFactor=.739+.084*grain;
  }
 }
`
