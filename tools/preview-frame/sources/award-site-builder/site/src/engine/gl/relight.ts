// @ts-nocheck: checked in its own project, see README
// Live relighting. Three packed textures hold what each lamp alone does to the scene (rendered as light groups);
// the shader adds the lamps up with whatever strength and colour the driver asks for.
export const relightVertex = /* glsl */ `
attribute vec3 position; attribute vec2 uv;
uniform mat4 modelViewMatrix; uniform mat4 projectionMatrix;
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

export const relightFragment = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tA, tB, tC, tT;
uniform vec2 uPlane, uImage, uFocus, uShift, uMouse;
uniform vec3 uWA, uWB, uSA, uSB, uSC, uKey, uCool, uWarm, uHaze;
uniform float uEnv, uLow, uTime, uView, uReveal, uFoot;
uniform vec4 uVoice[6];               // x centre, half width, strength, lift
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
vec3 film(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main() {
  // object-fit: cover, with a focus point
  vec2 r = vec2(min((uPlane.x / uPlane.y) / (uImage.x / uImage.y), 1.0), min((uPlane.y / uPlane.x) / (uImage.y / uImage.x), 1.0));
  vec2 uv = vUv * r + (1.0 - r) * uFocus;
  // depth parallax: near pipes answer more than far ones
  float near = texture2D(tC, uv).b;
  near = texture2D(tC, uv + uShift * (near - 0.35)).b;
  uv += uShift * (near - 0.35);
  // a pipe that speaks lifts a little and is lit from its foot
  float voice = 0.0;
  for (int i = 0; i < 6; i++) {
    vec4 v = uVoice[i];
    float m = smoothstep(v.y, v.y * 0.86, abs(uv.x - v.x)) * smoothstep(0.03, 0.08, near);
    uv.y += m * v.w; voice += m * v.z + v.z * 0.05 * exp(-pow((uv.x - v.x) / 0.05, 2.0));
  }
  vec3 A = lin(texture2D(tA, uv).rgb) * uSA, B = lin(texture2D(tB, uv).rgb) * uSB, C3 = texture2D(tC, uv).rgb;
  vec2 C = lin(C3).rg * uSC.xy;
  vec3 tint = lin(texture2D(tT, uv).rgb);
  float key = dot(A, uWA) + dot(B, uWB);
  float all = dot(A, vec3(0.4)) + dot(B, vec3(0.4));
  vec3 col = tint * (key * uKey + C.x * uEnv * uCool + C.y * uLow * uWarm + all * voice * vec3(1.0, 0.86, 0.62));
  col *= mix(1.0, smoothstep(0.0, 0.075, uv.y), uFoot);
  // air behind the pipes: one slow slanted beam, only where the picture is far away
  if (uHaze.x > 0.0) {
    vec2 q = vec2(vUv.x * uPlane.x, (vUv.y) * uPlane.y) / uView;
    float beam = smoothstep(0.62, 0.0, abs(q.x - 0.62 * uPlane.x / uView - (q.y - uHaze.y) * 0.42 + 0.10 * sin(uTime * 0.11)));
    float dust = noise(q * vec2(1.6, 1.1) + vec2(uTime * 0.03, -uTime * 0.05)) * 0.6 + noise(q * 4.3 - uTime * 0.04) * 0.4;
    col += uCool * uHaze.x * beam * (0.35 + 0.9 * dust) * smoothstep(0.42, 0.0, near);
  }
  col = pow(film(col), vec3(1.0 / 2.2));
  col += (hash(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) * 0.012;
  gl_FragColor = vec4(col, 1.0) * smoothstep(0.0, 1.0, uReveal);
}`;
