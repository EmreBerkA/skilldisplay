// Orra 50 — a product reveal for an invented 50 mm f/1.2 lens, on a dark stage.
// three.js r186 (three@0.186.1), WebGLRenderer, following the Three.js Skills
// (fundamentals, geometry, materials, lighting, textures, postprocessing, performance).
// Every state is a pure function of time t (seconds): window.renderFrame(frame) renders t = frame / 30.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

const W = 1920, H = 1080, FPS = 30;
const GROUND = 0x151413;

// ---------- easing and time helpers ----------
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const smooth = (x) => x * x * (3 - 2 * x);
const smoother = (x) => x * x * x * (x * (x * 6 - 15) + 10);
const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
const easeInOutCubic = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOutExpo = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const lerp = (a, b, x) => a + (b - a) * x;

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.toneMapping = THREE.AgXToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(GROUND);
scene.fog = new THREE.Fog(GROUND, 7, 19);

const camera = new THREE.PerspectiveCamera(30, W / H, 0.05, 60);

// ---------- studio environment: dark room with softbox strips, prefiltered once ----------
// (threejs-lighting: keep PMREMGenerator for environments generated from a scene)
function studio() {
  const room = new THREE.Scene();
  room.background = new THREE.Color(0x050505);
  const box = new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({ color: 0x060505, side: THREE.BackSide }));
  room.add(box);
  const strip = (w, h, color, intensity, pos, look) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(...look); room.add(m);
  };
  strip(0.9, 9, 0xfff1e0, 9, [-6, 2, 3], [0, 1, 0]);    // tall key strip, left
  strip(6, 0.45, 0xffffff, 3.2, [0.6, 5.8, -1.2], [0, 0, 0]);  // two overhead strips, so the glass shows lines, not a flat panel
  strip(6, 0.25, 0xffffff, 2.4, [-0.4, 5.8, 1.6], [0, 0, 0]);
  strip(0.5, 8, 0xffb36b, 5, [6.5, 1.5, -4], [0, 1, 0]); // warm kicker strip, back right
  strip(3, 0.35, 0xfff6ea, 6, [2, 0.6, 7], [0, 1, 0]);   // low front catch
  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromScene(room, 0.02).texture;
  pmrem.dispose();
  return tex;
}
const env = studio();
scene.environment = env;
scene.environmentIntensity = 1;

// ---------- engraving textures (canvas, sRGB color maps) ----------
await document.fonts.load('500 64px "Instrument Sans"');
await document.fonts.load('400 64px "Instrument Serif"');
const maxAniso = renderer.capabilities.getMaxAnisotropy();
function canvasTex(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d"); draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; t.wrapS = THREE.RepeatWrapping;
  return t;
}
const SANS = (px, wt = 500, st = "80%") => `${wt} ${st === "80%" ? "condensed " : ""}${px}px "Instrument Sans"`;
const PAINT = "#e4e0d8", AMBER = "#e0a060", ANOD = "#121212";
// Where the barrel's markings sit, as an angle around the axis (0 = +z, increasing toward +x)
const MARK_ANGLE = 0.62;
const uAt = (angle) => ((angle / (Math.PI * 2)) % 1 + 1) % 1;

// distance scale band
const distTex = canvasTex(8192, 288, (g, w, h) => {
  g.fillStyle = ANOD; g.fillRect(0, 0, w, h);
  const cx = uAt(MARK_ANGLE) * w;
  const marks = [["0.45", -0.30], ["0.5", -0.24], ["0.6", -0.18], ["0.7", -0.125], ["1", -0.07], ["1.5", -0.02], ["3", 0.03], ["∞", 0.085]];
  g.textAlign = "center"; g.textBaseline = "middle";
  for (const [s, a] of marks) {
    const x = cx + a * w * 0.42;
    g.fillStyle = s === "∞" ? AMBER : PAINT;
    g.font = SANS(s === "∞" ? 96 : 76, 500);
    g.fillText(s, x, h * 0.42);
    g.fillRect(x - 2, h * 0.74, 4, h * 0.2);
  }
  g.fillStyle = "#8f8a82"; g.font = SANS(58, 500); g.fillText("m", cx + 0.15 * w * 0.42, h * 0.42);
});
// aperture ring numbers (engraved dark into bronze)
const apTex = canvasTex(8192, 256, (g, w, h) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h);
  const cx = uAt(MARK_ANGLE) * w;
  const stops = ["1.2", "1.4", "2", "2.8", "4", "5.6", "8", "11", "16"];
  g.textAlign = "center"; g.textBaseline = "middle"; g.font = SANS(84, 600);
  stops.forEach((s, i) => { g.fillStyle = i === 0 ? "#6a2a08" : "#1a1410"; g.fillText(s, cx + (i - 1.2) * 205, h * 0.5); });
});
// front ring: lens name around the glass
const frontTex = (() => {
  const S = 2048, c = document.createElement("canvas"); c.width = c.height = S;
  const g = c.getContext("2d"); g.fillStyle = "#0e0e0e"; g.fillRect(0, 0, S, S);
  const R = S / 2, rText = R * 0.86;
  const text = "ORRA  50 mm  1:1.2   ·   ø 67   ·   No. 004127";
  g.font = SANS(64, 500); g.fillStyle = PAINT; g.textAlign = "center"; g.textBaseline = "middle";
  let a = -Math.PI * 0.86; // start angle, clockwise in canvas space
  for (const ch of text) {
    const cw = g.measureText(ch).width + 7;
    a += (cw / 2) / rText;
    g.save(); g.translate(R + rText * Math.cos(a), R + rText * Math.sin(a)); g.rotate(a + Math.PI / 2);
    g.fillText(ch, 0, 0); g.restore();
    a += (cw / 2) / rText;
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; return t;
})();

// ---------- materials ----------
const anodized = new THREE.MeshPhysicalMaterial({ color: 0x141414, metalness: 0.55, roughness: 0.38, clearcoat: 0.35, clearcoatRoughness: 0.4 });
const rubber = new THREE.MeshStandardMaterial({ color: 0x101010, metalness: 0.0, roughness: 0.62 });
const bronze = new THREE.MeshStandardMaterial({ color: 0xc08a52, metalness: 1.0, roughness: 0.28, map: apTex });
const chrome = new THREE.MeshStandardMaterial({ color: 0xd8d6d2, metalness: 1.0, roughness: 0.12 });
const satin = new THREE.MeshStandardMaterial({ color: 0x77736d, metalness: 1.0, roughness: 0.24 });
const scaleMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: distTex, metalness: 0.3, roughness: 0.42, clearcoat: 0.3 });
const frontMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: frontTex, metalness: 0.2, roughness: 0.34 });
// the inside of the barrel is a light trap: image-based light has no occlusion, so it is left unlit
const blackInside = new THREE.MeshBasicMaterial({ color: 0x030303 });
// the blades sit deep in the barrel: their own, dimmed copy of the studio (envMapIntensity scales only material.envMap)
const bladeMat = new THREE.MeshStandardMaterial({ color: 0x1c1a18, metalness: 0.75, roughness: 0.3, side: THREE.DoubleSide, envMap: env, envMapIntensity: 0.75 });
const glass = new THREE.MeshPhysicalMaterial({
  color: 0xffffff, metalness: 0, roughness: 0.03, transmission: 1, thickness: 0.35, ior: 1.72,
  attenuationColor: new THREE.Color(0xd7e6dc), attenuationDistance: 2.5,
  iridescence: 1, iridescenceIOR: 1.38, iridescenceThicknessRange: [260, 420],
  clearcoat: 1, clearcoatRoughness: 0.02, specularIntensity: 0.8,
});

// ---------- the lens (axis = +y, standing on its mount) ----------
const lens = new THREE.Group();
scene.add(lens);
const add = (geo, mat, y = 0, shadow = true) => {
  const m = new THREE.Mesh(geo, mat); m.position.y = y; m.castShadow = shadow; m.receiveShadow = true; lens.add(m); return m;
};
const lathe = (pts, segs = 256) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), segs);
// knurled band: a cylinder whose radius is modulated around the axis (threejs-geometry: edit positions, recompute normals)
function knurl(r, h, n, depth, profile, radial = 1440, hs = 6) {
  const geo = new THREE.CylinderGeometry(r, r, h, radial, hs, true);
  const p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const th = Math.atan2(v.x, v.z), y = v.y / h + 0.5;
    const edge = smooth(clamp01(Math.min(y, 1 - y) / 0.12)); // ribs fade into a chamfer at both ends
    const rr = r - depth * (1 - profile((((th / (Math.PI * 2)) * n) % 1 + 1) % 1)) * edge - (1 - edge) * depth * 0.9;
    const k = rr / Math.hypot(v.x, v.z);
    p.setXYZ(i, v.x * k, v.y, v.z * k);
  }
  geo.computeVertexNormals();
  return geo;
}
const ribProfile = (f) => Math.pow(Math.sin(Math.PI * f), 0.55); // rounded ribs, sharp valleys
const fineProfile = (f) => 1 - Math.abs(2 * f - 1);               // V-knurl

// mount and rear body
add(lathe([[0.62, 0], [0.80, 0], [0.80, 0.07], [0.78, 0.09], [0.78, 0.12], [0.84, 0.12]]), chrome);
add(lathe([[0.84, 0.12], [0.86, 0.13], [0.86, 0.52], [0.88, 0.54]]), anodized);
// aperture ring (bronze, fine knurl at the rear, numbers at the front)
add(knurl(0.905, 0.1, 360, 0.012, fineProfile, 1440, 4), bronze, 0.6).material = new THREE.MeshStandardMaterial({ color: 0xc08a52, metalness: 1, roughness: 0.3 });
add(new THREE.CylinderGeometry(0.905, 0.905, 0.15, 512, 1, true), bronze, 0.735);
add(lathe([[0.88, 0.54], [0.905, 0.55]]), anodized);
add(lathe([[0.905, 0.81], [0.9, 0.815], [0.9, 0.86], [0.93, 0.87]]), anodized);
// focus ring (deep rubber ribs)
add(knurl(0.985, 0.7, 72, 0.045, ribProfile, 1440, 10), rubber, 1.22);
add(lathe([[0.93, 0.87], [0.94, 0.87]]), anodized);
add(lathe([[0.94, 1.57], [0.955, 1.58]]), anodized);
// distance scale band
add(new THREE.CylinderGeometry(0.955, 0.955, 0.2, 512, 1, true), scaleMat, 1.68);
// front barrel and lip
add(lathe([[0.955, 1.78], [0.95, 1.80], [0.95, 1.9], [0.94, 1.93], [0.925, 1.945], [0.9, 1.95]]), satin);
add(new THREE.RingGeometry(0.735, 0.9, 256, 1).rotateX(-Math.PI / 2), frontMat, 1.95);
add(lathe([[0.735, 1.95], [0.725, 1.94], [0.72, 1.86], [0.72, 1.25]].reverse()), blackInside, 0, false);
add(lathe([[0.6, 1.66], [0.72, 1.66]]), blackInside, 0, false);
add(lathe([[0.56, 1.70], [0.6, 1.66]]), new THREE.MeshStandardMaterial({ color: 0xd8d6d2, metalness: 1, roughness: 0.12, envMap: env, envMapIntensity: 0.5 }), 0, false); // bright inner retaining ring, seen through the glass
// iris: nine blades, each a circular segment beyond a chord at distance a from the axis
const blades = [];
const IRIS_R = 0.715, IRIS_Y = 1.56;
for (let i = 0; i < 9; i++) {
  const m = new THREE.Mesh(new THREE.BufferGeometry(), bladeMat);
  m.position.y = IRIS_Y + i * 0.002; m.receiveShadow = false; lens.add(m); blades.push(m);
}
function setIris(a) {
  for (let i = 0; i < 9; i++) {
    const phi = (i / 9) * Math.PI * 2 + a * 1.6;
    const beta = Math.acos(Math.min(0.999, a / IRIS_R));
    const shape = [];
    for (let k = 0; k <= 32; k++) { const ang = -beta + (2 * beta * k) / 32; shape.push(new THREE.Vector2(IRIS_R * Math.cos(ang), IRIS_R * Math.sin(ang))); }
    const g = new THREE.ShapeGeometry(new THREE.Shape(shape), 1).rotateX(-Math.PI / 2).rotateY(phi);
    blades[i].geometry.dispose(); blades[i].geometry = g;
  }
}
add(new THREE.CircleGeometry(0.72, 64).rotateX(-Math.PI / 2), blackInside, 1.25, false);
// solid core: only casts the shadow, so no light leaks through the seams of the hollow barrel
const core = add(new THREE.CylinderGeometry(0.83, 0.83, 1.85, 64), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), 0.97, true);
core.receiveShadow = false;
// front element: a convex cap of glass
const CAP_R = 1.35, CAP_TH = Math.asin(0.722 / CAP_R);
const capGeo = new THREE.SphereGeometry(CAP_R, 192, 48, 0, Math.PI * 2, 0, CAP_TH);
const cap = add(capGeo, glass, 1.975 - CAP_R, false);
cap.castShadow = false;

// ---------- stage ----------
const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: 0x1c1b19, metalness: 0, roughness: 0.42 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

// key: a high spot from back left, the stage's pool of light and the long shadow forward right
const key = new THREE.SpotLight(0xfff0de, 900, 26, Math.PI / 10, 0.75, 2);
key.position.set(-7.2, 5.4, 2.6);
key.target.position.set(0.5, 0.2, -0.6);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.bias = -0.00015; key.shadow.normalBias = 0.02; key.shadow.radius = 3;
key.shadow.focus = 0.8;
scene.add(key, key.target);
// rim: a narrow warm light from behind right that draws the silhouette
const rim = new THREE.SpotLight(0xffb070, 260, 18, Math.PI / 14, 0.6, 2);
rim.position.set(4.5, 3.2, -5.5); rim.target.position.set(0, 1.2, 0);
scene.add(rim, rim.target);

// ---------- post-processing (threejs-postprocessing: RenderPass -> effects -> OutputPass) ----------
const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 4, aperture: 0.004, maxblur: 0.01 });
composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.12, 0.3, 0.94);
composer.addPass(bloom);
composer.addPass(new OutputPass());
// finish in display space: vignette and a fine, frame-seeded grain (deterministic, no timer)
const finish = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, seed: { value: 0 }, grain: { value: 0.035 }, vig: { value: 0.42 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float seed, grain, vig; varying vec2 vUv;
    float h(vec2 p){ p = fract(p * vec2(443.897, 441.423) + seed); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      vec2 q = vUv - 0.5; q.x *= 1.25;
      c.rgb *= mix(1.0, smoothstep(0.95, 0.15, length(q)), vig);
      float n = h(gl_FragCoord.xy) + h(gl_FragCoord.xy + 17.0) - 1.0;
      c.rgb += n * grain * (0.35 + 0.65 * (1.0 - c.rgb));
      gl_FragColor = c;
    }`,
});
composer.addPass(finish);

// ---------- the film: everything below is a function of t ----------
// Camera keys: position, target, DOF focus point; Hermite through them with zero speed only where a shot rests.
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const keys = [
  // t,   position,               target,                focus point            aperture
  [0.0, V(1.18, 1.02, 1.35),     V(-0.12, 1.30, 0.62),  V(0.78, 1.18, 0.62),   0.012],
  [2.3, V(1.30, 1.52, 1.30),     V(-0.05, 1.62, 0.55),  V(0.72, 1.68, 0.62),   0.010],
  [4.4, V(0.95, 3.25, 1.35),     V(0.02, 1.80, 0.12),   V(0.00, 1.95, 0.30),   0.0042],
  [5.9, V(0.40, 3.55, 0.80),     V(0.00, 1.70, 0.00),   V(0.00, 1.90, 0.00),   0.0026],
  [8.0, V(4.45, 2.85, 5.90),     V(-1.45, 0.80, 0.25),  V(0.00, 1.0, 0.0),     0.0012],
  [10.0, V(4.28, 2.76, 5.70),    V(-1.45, 0.80, 0.25),  V(0.00, 1.0, 0.0),     0.0012],
];
function sampleKeys(t) {
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const [t0, p0, a0, f0, ap0] = keys[i], [t1, p1, a1, f1, ap1] = keys[i + 1];
  const u = clamp01((t - t0) / (t1 - t0));
  // Catmull-Rom tangents in time (non-uniform), so the move flows through keys 1-3 without stopping
  const tan = (j, k) => {
    if (j === 0 || j === keys.length - 1 || j === 3 || j === 4) return null; // rest keys: zero velocity
    return keys[j + 1][k].clone().sub(keys[j - 1][k]).multiplyScalar((keys[i + 1][0] - keys[i][0]) / (keys[j + 1][0] - keys[j - 1][0]));
  };
  const herm = (k) => {
    const a = keys[i][k], b = keys[i + 1][k];
    const m0 = tan(i, k) || new THREE.Vector3(), m1 = tan(i + 1, k) || new THREE.Vector3();
    const u2 = u * u, u3 = u2 * u;
    return a.clone().multiplyScalar(2 * u3 - 3 * u2 + 1).add(m0.clone().multiplyScalar(u3 - 2 * u2 + u))
      .add(b.clone().multiplyScalar(-2 * u3 + 3 * u2)).add(m1.clone().multiplyScalar(u3 - u2));
  };
  return { pos: herm(1), target: herm(2), focus: herm(3), aperture: lerp(ap0, ap1, smooth(u)) };
}

const typeEl = document.getElementById("type");
const letters = [...document.querySelectorAll("#name span")];
const rule = document.getElementById("rule");
const spec = document.getElementById("spec");

function renderAt(t, frame) {
  // light comes up: a slow fade from black while the key strip sweeps across the ribs
  const up = smoother(seg(t, 0.0, 1.4));
  scene.environmentIntensity = 0.08 + 0.92 * up;
  key.intensity = 900 * smoother(seg(t, 0.6, 3.2));
  rim.intensity = 260 * (0.25 + 0.75 * up);
  renderer.toneMappingExposure = 0.55 + 0.45 * up;
  // highlights travel: the studio turns fast at first, then settles
  scene.environmentRotation.set(0, -1.1 + 1.25 * easeOutCubic(seg(t, 0, 7.5)) + 0.03 * t, 0);

  // the iris opens from f/16 to f/1.2
  setIris(lerp(0.075, 0.66, smoother(seg(t, 4.0, 5.9))));

  const s = sampleKeys(t);
  camera.position.copy(s.pos);
  camera.lookAt(s.target);
  camera.updateMatrixWorld();
  const fv = s.focus.clone().applyMatrix4(camera.matrixWorldInverse);
  bokeh.uniforms.focus.value = -fv.z;
  bokeh.uniforms.aperture.value = s.aperture;
  finish.uniforms.seed.value = (frame * 0.618034) % 1;

  // type: the name sets in letter by letter, then a hairline, then the spec line
  letters.forEach((el, i) => {
    const k = easeOutExpo(seg(t, 7.35 + i * 0.07, 8.35 + i * 0.07));
    el.style.opacity = k; el.style.transform = `translateY(${(1 - k) * 34}px)`;
  });
  rule.style.width = `${easeInOutCubic(seg(t, 7.9, 8.9)) * 420}px`;
  const ks = easeOutCubic(seg(t, 8.2, 9.0));
  spec.style.opacity = ks; spec.style.transform = `translateY(${(1 - ks) * 12}px)`;
  typeEl.style.visibility = t > 7.3 ? "visible" : "hidden";

  composer.render(1 / FPS);
}

window.renderFrame = (frame) => { renderAt(frame / FPS, frame); return new Promise((ok) => requestAnimationFrame(() => ok())); };
window.ready = Promise.resolve();
renderAt(0, 0);
