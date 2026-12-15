import * as T from 'three'

const sun = new T.Vector3(-.52, .83, .43).normalize()
const tileSize = 256
const tileMask = tileSize - 1
const styles = {
  wh:  { seed: 171, zenith: 0x327bc1, threshold: .55 },
  sz:  { seed: 382, zenith: 0x3886ca, threshold: .515 },
  sim: { seed: 291, zenith: 0x286fb8, threshold: .575 }
}

// A repeating field in horizontal cloud space. Bake the light-facing samples
// once so that the mobile shader can shade each cloud layer with a single tap.
function cloudField(seed) {
  const size = tileSize
  const pixels = new Uint8Array(size * size * 4)
  const lattice = new Float32Array(size * size)
  for (let i = 0; i < lattice.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    lattice[i] = seed / 4294967296
  }
  function noise(x, y, period) {
    const ix = Math.floor(x), iy = Math.floor(y)
    const x0 = ix & (period - 1), x1 = (ix + 1) & (period - 1)
    const y0 = (iy & (period - 1)) * size, y1 = ((iy + 1) & (period - 1)) * size
    const u = x - ix, v = y - iy
    const a = u*u*(3 - 2*u), b = v*v*(3 - 2*v)
    return (1-b) * ((1-a)*lattice[x0+y0] + a*lattice[x1+y0]) +
      b * ((1-a)*lattice[x0+y1] + a*lattice[x1+y1])
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = 4 * (y*size + x)
      const u = 8*x/size, v = 8*y/size
      const a = u + .68 * noise(2*u + 3, 2*v, 16)
      const b = v + .68 * noise(2*u, 2*v + 5, 16)
      const large = .58 * noise(a, b, 8) + .42 * noise(2*a, 2*b, 16)
      const small = .49 * noise(4*a, 4*b, 32) + .32 * noise(8*a, 8*b, 64) +
        .19 * noise(16*a, 16*b, 128)
      pixels[i] = Math.round(255 * (.68 * large + .32 * small))
      pixels[i+2] = Math.round(255 * small)
      pixels[i+3] = Math.round(255 * large)
    }
  }
  function upwind(x, y, n) {
    return pixels[4 * (((y + n) & tileMask)*size + ((x - n) & tileMask))]
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      pixels[4 * (y*size + x) + 1] = Math.round(.55*upwind(x,y,2) + .3*upwind(x,y,4) + .15*upwind(x,y,7))
    }
  }
  const map = new T.DataTexture(pixels, size, size)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return map
}

// Small linear HDR panorama for Three's automatic PMREM. The lower hemisphere
// contributes subdued ground bounce, while the actual sky stays hazy below eye level.
function reflectionMap(field, horizon, zenith, threshold) {
  const w = 256, h = w/2
  const data = new Uint16Array(w*h*4)
  const ground = new T.Color(0x736f5e)
  const color = new T.Color()
  const { smoothstep } = T.MathUtils
  const { toHalfFloat } = T.DataUtils
  const pixels = field.image.data
  const longitude = Array.from({ length: w }, (_, i) => {
    const angle = 2*Math.PI * ((i+.5)/w - .5)
    return [Math.cos(angle), Math.sin(angle)]
  })
  for (let j = 0; j < h; j++) {
    const lat = Math.PI * ((j+.5)/h - .5)
    const y = Math.sin(lat), r = Math.cos(lat)
    const scale = .185 * tileSize / Math.sqrt(y*y + .012)
    for (let i = 0; i < w; i++) {
      color.copy(horizon)
      if (y < 0) {
        color.lerp(ground, smoothstep(-y, 0, .22))
      } else {
        const x = r*longitude[i][0], z = r*longitude[i][1]
        const d2 = 2 * (1 - x*sun.x - y*sun.y - z*sun.z)
        const offset = (Math.floor(x*scale) & tileMask) + tileSize*(Math.floor(z*scale) & tileMask)
        const cover = smoothstep(pixels[4*offset]/255, threshold, threshold+.1)
        color.lerp(zenith, 1 - 1/(1+5*y)**2)
        color.lerp(horizon, cover * smoothstep(y, .025, .24))
        color.addScalar(.34/(1 + 22*d2) + 9*Math.exp(-460*d2))
      }
      const k = 4*(j*w+i)
      data[k] = toHalfFloat(color.r)
      data[k+1] = toHalfFloat(color.g)
      data[k+2] = toHalfFloat(color.b)
      data[k+3] = 0x3c00
    }
  }
  const env = new T.DataTexture(data, w, h, T.RGBAFormat, T.HalfFloatType)
  env.mapping = T.EquirectangularReflectionMapping
  env.colorSpace = T.LinearSRGBColorSpace
  env.magFilter = env.minFilter = T.LinearFilter
  env.wrapS = T.RepeatWrapping
  env.needsUpdate = true
  return env
}

const vertexShader = /* glsl */ `
  varying vec3 ray;
  void main() {
    ray = position;
    vec4 clip = projectionMatrix * vec4(mat3(viewMatrix) * ray, 1.0);
    gl_Position = clip.xyww;
  }
`

const fragmentShader = /* glsl */ `
  varying vec3 ray;
  uniform vec3 sun, zenith, horizon;
  uniform sampler2D field;
  uniform float threshold;

  void main() {
    vec3 dir = normalize(ray);
    float h = max(0.0, dir.y);
    float haze = 1.0 / (1.0 + 5.0*h);
    vec3 clear = mix(zenith, horizon, haze*haze);
    float d = distance(dir, sun);
    float d2 = d*d;
    float aureole = .52/(1.0 + 26.0*d2) + .42/(1.0 + 690.0*d2);
    clear = mix(clear, vec3(1.0, .972, .899), aureole * smoothstep(.0, .42, h));

    // Project on a curved layer so the clouds compress into the distance
    // without an infinite-frequency seam when looking along the horizon.
    vec2 p = dir.xz * (.185 * inversesqrt(h*h + .012));
    vec4 detail = texture2D(field, p * mat2(2.4, -3.2, 3.2, 2.4) + .3);
    vec2 streak = p * mat2(.73, -1.42, .38, 2.74);
    vec4 cirrus = texture2D(field, streak + .04 * detail.rb);
    float veil = smoothstep(.53, .78, cirrus.a + .45 * (cirrus.b - .5));
    vec3 skyColor = mix(clear, vec3(.91,.957,1.0), veil * .28);

    // Composite the sunlit crown first, then the lower, cooler cloud base.
    float erosion = .17 * (detail.r - .5) + .09 * (detail.b - .5);
    float silver = 1.0 / (1.0 + 12.0*d2);
    for (int i = 4; i >= 0; --i) {
      float t = float(i) * .25;
      vec4 shape = texture2D(field, p*(1.0 + .155*t) + vec2(.003,-.006)*t);
      float edge = threshold + .16*t*t + .018*abs(t-.35);
      float body = shape.r + erosion + .07*(shape.b-.5);
      float opacity = smoothstep(edge-.025, edge+.085, body);
      float shadow = smoothstep(edge-.015, edge+.115, shape.g);
      float light = clamp(.18 + .9*t + .66*(1.0-shadow) + .38*silver, .0, 1.0);
      vec3 cloud = mix(vec3(.43,.555,.698), vec3(.99,.973,.925), light);
      skyColor = mix(skyColor, cloud, opacity * (.59 - .28*t));
    }
    skyColor = mix(clear, skyColor, smoothstep(.012, .235, h));
    float aa = max(.0001, .6*fwidth(d));
    float disc = 1.0 - smoothstep(.0047-aa, .0047+aa, d);
    skyColor = mix(skyColor, vec3(1.0,.999,.963), disc);
    gl_FragColor = vec4(skyColor, 1.0);
    #include <colorspace_fragment>
    // Break up 8-bit banding in the clear gradient with subpixel noise.
    float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
    gl_FragColor.rgb += (grain - .5) / 255.0;
  }
`

export function sky(root, region) {
  const style = styles[region] || styles.wh
  const horizon = root.fog?.color || new T.Color(0xc7d7e2)
  const zenith = new T.Color(style.zenith)
  const field = cloudField(style.seed)
  const env = reflectionMap(field, horizon, zenith, style.threshold)
  root.environment = env
  root.environmentIntensity = .42
  const material = new T.ShaderMaterial({
    uniforms: {
      field: { value: field }, sun: { value: sun }, horizon: { value: horizon },
      zenith: { value: zenith }, threshold: { value: style.threshold }
    },
    vertexShader, fragmentShader, side: T.BackSide, depthWrite: false,
    // Fog is blended after tone mapping in Three. Match its horizon exactly.
    toneMapped: false, fog: false
  })
  const dome = new T.Mesh(new T.BoxGeometry(2, 2, 2), material)
  dome.name = 'Daylight sky'
  dome.frustumCulled = false
  dome.raycast = () => {}
  dome.renderOrder = 10000
  material.addEventListener('dispose', () => {
    if (root.environment === env) root.environment = null
    field.dispose()
    env.dispose()
  })
  root.add(dome)
  return dome
}
