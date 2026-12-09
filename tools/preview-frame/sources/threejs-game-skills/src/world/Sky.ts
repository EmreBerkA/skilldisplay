// @ts-nocheck: the site's `astro check` covers the whole repo, where three is not installed. Type-check in the game project (see README).
import * as THREE from 'three';
import { SUN_DIR } from '../game/config';

// Dusk sky: one GLSL function shared by the sky dome and the distance fog, so far hills,
// shacks and ridges fade into exactly the colour of the sky behind them.

const sun = new THREE.Vector3(SUN_DIR.x, SUN_DIR.y, SUN_DIR.z).normalize();
export const SUN_VECTOR = sun;

const f = (n: number) => n.toFixed(5);

// Linear HDR colours (tone mapped later by OutputPass, ACES).
export const SKY_GLSL = /* glsl */ `
const vec3 SKY_SUN = vec3(${f(sun.x)}, ${f(sun.y)}, ${f(sun.z)});
float skyHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float skyNoise(vec2 p) {
  vec2 i = floor(p); vec2 u = fract(p); u = u * u * (3.0 - 2.0 * u);
  return mix(mix(skyHash(i), skyHash(i + vec2(1.0, 0.0)), u.x), mix(skyHash(i + vec2(0.0, 1.0)), skyHash(i + vec2(1.0, 1.0)), u.x), u.y);
}
vec3 skyColor(vec3 dir, float withClouds) {
  dir = normalize(dir + vec3(1e-5));
  float h = dir.y;
  vec2 dh = normalize(dir.xz + vec2(1e-5));
  vec2 sh = normalize(SKY_SUN.xz);
  float az = dot(dh, sh) * 0.5 + 0.5;            // 1 toward the sun's azimuth, 0 opposite
  float sunSide = pow(max(0.0001, az), 3.0);
  // zenith: cold graphite blue-green; horizon: ember toward the sun, dusty rose-grey away from it
  vec3 zenith = vec3(0.020, 0.034, 0.050);
  vec3 upper = mix(vec3(0.050, 0.060, 0.078), vec3(0.120, 0.085, 0.075), sunSide);
  vec3 horizon = mix(vec3(0.165, 0.125, 0.125), vec3(1.15, 0.43, 0.13), sunSide);
  float hp = max(h, 0.0);
  vec3 col = mix(horizon, upper, smoothstep(0.0, 0.16, hp));
  col = mix(col, zenith, smoothstep(0.12, 0.75, hp));
  // below the horizon (seen only in reflections and fog): keep the horizon band
  col = mix(col, horizon * 0.8, smoothstep(0.0, -0.08, h));
  // sun glow and a disc sitting just over the treeline
  float d = max(0.0, dot(dir, SKY_SUN));
  col += vec3(1.6, 0.62, 0.2) * pow(max(0.0001, d), 14.0) * 0.5;
  col += vec3(2.4, 1.1, 0.42) * pow(max(0.0001, d), 260.0) * 0.55;
  col += vec3(4.2, 2.5, 1.2) * smoothstep(0.99962, 0.99978, d);
  // thin strata clouds lit from below by the sun
  if (withClouds > 0.5 && h > 0.0) {
    vec2 uv = dir.xz / (h + 0.06);
    float n = skyNoise(uv * vec2(0.9, 3.2) + vec2(3.1, 0.0)) * 0.6 + skyNoise(uv * vec2(2.3, 7.5)) * 0.4;
    float band = smoothstep(0.55, 0.8, n) * smoothstep(0.02, 0.07, h) * (1.0 - smoothstep(0.18, 0.42, h));
    vec3 lit = mix(vec3(0.07, 0.06, 0.07), vec3(1.4, 0.5, 0.2), sunSide * sunSide);
    col = mix(col, lit, band * 0.75);
  }
  return col;
}
`;

/** Patches three's fog chunks once: fog takes the sky colour in the view direction. */
export function installSkyFog(): void {
  THREE.ShaderChunk.fog_pars_vertex = `#ifdef USE_FOG
  varying float vFogDepth;
  varying vec3 vFogWorld;
#endif`;
  THREE.ShaderChunk.fog_vertex = `#ifdef USE_FOG
  vFogDepth = - mvPosition.z;
  vec4 fogWp = vec4( transformed, 1.0 );
  #ifdef USE_INSTANCING
    fogWp = instanceMatrix * fogWp;
  #endif
  vFogWorld = ( modelMatrix * fogWp ).xyz;
#endif`;
  THREE.ShaderChunk.fog_pars_fragment = `#ifdef USE_FOG
  uniform vec3 fogColor;
  varying float vFogDepth;
  varying vec3 vFogWorld;
  #ifdef FOG_EXP2
    uniform float fogDensity;
  #else
    uniform float fogNear;
    uniform float fogFar;
  #endif
  ${SKY_GLSL}
#endif`;
  THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG
  #ifdef FOG_EXP2
    float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
  #else
    float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
  #endif
  vec3 fogDir = vFogWorld - cameraPosition;
  fogDir.y = abs(fogDir.y) * 0.35;  // reflections and the ice itself fog toward the horizon band
  vec3 fogSky = skyColor( fogDir, 0.0 ) * fogColor;
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fogSky, fogFactor );
#endif`;
}

export function createSkyDome(): THREE.Mesh {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position); // object space: the mirrored reflection pass keeps the true sky colour
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = p.xyww;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vDir;
      ${SKY_GLSL}
      void main() { vec3 c = skyColor(vDir, 1.0); gl_FragColor = vec4(min(c, vec3(1.45)), 1.0); } // capped: the sun must not flood the bloom`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(4000, 48, 24), mat);
  dome.frustumCulled = false;
  dome.renderOrder = -10;
  dome.name = 'skyDome';
  return dome;
}
