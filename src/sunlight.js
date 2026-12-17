// Evaluate light along the camera ray, in metres. The same geometry that
// shadows the ground cuts the shafts. Fade before the orthographic map ends.
export const airLight = /* glsl */ `
#include <packing>
uniform mat4 viewToSun;
uniform sampler2D sunDepth;
uniform float heightAboveGround;
uniform float scatterStrength;
vec3 sunlightInAir(vec3 rgb, vec3 point, vec3 normal, float phase) {
  float reach = length(point);
  vec3 ray = point / max(reach, .001);
  float daylight = 1.0 - after;
  float nearby = 1.0 - smoothstep(82.0, 400.0, reach);
  float front = smoothstep(-.16, .64, dot(normal, beam23));
  vec3 fill = mix(vec3(.924,.965,1.039), vec3(1.043,1.019,.992), front);
  rgb *= mix(vec3(1.), fill, daylight * nearby);
  float cosTheta = max(0., dot(ray, beam23));
  float forward = cosTheta*cosTheta;
  float amount = daylight * scatterStrength * (1.-smoothstep(19.,72.,heightAboveGround));
  if (amount < .001 || reach < .45) return rgb;

  float path = min(58.,reach);
  vec3 start = viewToSun[3].xyz;
  vec3 delta = mat3(viewToSun) * ray * path;
  float scatter = .0;
  // Jitter within successive strata, holding the pattern still during motion.
  for(int j=0;j<AIR_SAMPLES;j++){
    float q = (float(j) + phase) / float(AIR_SAMPLES);
    vec3 uvz = start + q*delta;
    vec2 gap = abs(uvz.xy - .5);
    float valid = 1.-smoothstep(.404,.491,max(gap.x,gap.y));
    float z = unpackRGBAToDepth(textureLod(sunDepth, uvz.xy, 0.));
    scatter += valid*smoothstep(-.085,.08,4599.*(z-uvz.z))*(1.-q*.48);
  }
  scatter /= float(AIR_SAMPLES);
  // A forward lobe in warm, low sunlight. Snow scatters a whiter, broader light.
  float gain = .016 + .044*forward + .112*forward*forward*forward;
  vec3 sunTint = mix(vec3(1.,.92,.76),vec3(1.,.655,.36),warmth);
  sunTint = mix(sunTint,vec3(.84,.923,1.),iced);
  float haze = scatter * gain * amount * (path/58.);
  return rgb + sunTint*haze*(1.-smoothstep(.18,.92,dot(rgb,vec3(.22,.71,.07))));
}
`
export function bindAirLight(uniforms, camera, shadow, enabled) {
 const u = uniforms
 u.beam23.value.setFromMatrixColumn(shadow.camera.matrixWorld,2).transformDirection(camera.matrixWorldInverse)
 u.viewToSun.value.multiplyMatrices(shadow.matrix, camera.matrixWorld)
 u.sunDepth.value = shadow.map?.texture || null
 u.heightAboveGround.value = camera.position.y
 u.scatterStrength.value = enabled && shadow.map ? 1 : 0
}
