// The wind-up duck on wheels: our model, about 0.5 m long in scene units, nose towards +x, wheels on y = 0.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
// x, centre height, half height, half width: from the tail tip to the breast
const K = [[-.262, .262, .003, .008], [-.235, .235, .022, .034], [-.2, .2, .046, .064], [-.14, .168, .078, .1], [-.06, .152, .1, .126], [.03, .15, .105, .135], [.1, .152, .099, .126], [.15, .155, .083, .104], [.182, .158, .06, .075], [.2, .16, .033, .041], [.206, .161, .0005, .0005]];
const prof = (s) => { const n = K.length - 1, x = Math.min(.99999, Math.max(0, s)) * n, i = Math.floor(x), t = x - i, k = (j) => K[Math.min(n, Math.max(0, j))]; return [0, 1, 2, 3].map((q) => { const v = cr(k(i - 1)[q], k(i)[q], k(i + 1)[q], k(i + 2)[q], t); return q > 1 ? Math.max(.0004, v) : v; }); };
function surface(fn, nu, nv) { const p = [], id = []; for (let i = 0; i <= nu; i++) for (let j = 0; j < nv; j++) p.push(...fn(i / nu, j / nv * Math.PI * 2)); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * nv + j, b = i * nv + (j + 1) % nv; id.push(a, a + nv, b, b, a + nv, b + nv); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); return g; }
function gear(R, n, hole, th) { const s = new THREE.Shape(), d = R * .2; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, w = Math.PI / n; [[R - d, -w * .55], [R, -w * .28], [R, w * .28], [R - d, w * .55]].forEach(([r, o], k) => s[i + k ? 'lineTo' : 'moveTo'](Math.cos(a + o) * r, Math.sin(a + o) * r)); } s.closePath(); const h = new THREE.Path(); h.absarc(0, 0, hole, 0, Math.PI * 2, true); s.holes.push(h); if (R > .03) for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, q = new THREE.Path(); q.absarc(Math.cos(a) * R * .5, Math.sin(a) * R * .5, R * .16, 0, Math.PI * 2, true); s.holes.push(q); } return new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false, curveSegments: 20 }).translate(0, 0, -th / 2); }
export function buildDuck() {
  const duck = new THREE.Group(), P = (c, m, r, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, metalness: m, roughness: r, ...o });
  const paint = P('#ffc20e', .05, .3, { clearcoat: 1, clearcoatRoughness: .08 }), chrome = P('#e8e8ea', 1, .13), beakM = P('#e8541a', .02, .32, { clearcoat: .8, clearcoatRoughness: .12 }), rubber = P('#141414', 0, .7), brass = P('#c99a3f', 1, .28), black = P('#070707', 0, .05, { clearcoat: 1 }), white = P('#f4f1ea', 0, .25);
  const add = (g, m, name, par = duck) => { const o = new THREE.Mesh(g, m); o.name = name; o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  add(surface((s, a) => { const [x, c, h, w] = prof(s), sa = Math.sin(a), ca = Math.cos(a); return [x, c + h * sa * (sa < 0 ? .92 : 1), w * ca * (1 - .06 * Math.max(0, sa))]; }, 64, 48), paint, 'body');
  // head, neck collar
  const head = new THREE.Group(); head.position.set(.118, .338, 0); duck.add(head);
  add(new THREE.SphereGeometry(.088, 48, 32).scale(1.04, .98, .95), paint, 'head', head);
  const col = add(new THREE.TorusGeometry(.061, .0085, 20, 72).rotateX(Math.PI / 2), chrome, 'collar'); col.position.set(.112, .262, 0); col.rotation.z = -.12;
  const nk = add(new THREE.CylinderGeometry(.056, .07, .06, 48), paint, 'neck'); nk.position.set(.112, .25, 0);
  // beak: two lips
  const lip = (th, len, wd, up) => surface((s, a) => { const x = s * len, w = wd * Math.pow(Math.sin(Math.PI * (.24 + .76 * s) ** 1.02), .62) * (s > .995 ? .05 : 1), t = th * (1 - .5 * s) * (s > .995 ? .05 : 1); return [x, t * Math.sin(a) + up * s * s, w * Math.cos(a)]; }, 30, 32);
  const b1 = add(lip(.021, .086, .043, .016), beakM, 'beak', head); b1.position.set(.071, -.002, 0); b1.rotation.z = -.1;
  const b2 = add(lip(.013, .066, .034, -.003), beakM, 'beak2', head); b2.position.set(.069, -.024, 0); b2.rotation.z = -.2;
  for (const d of [-1, 1]) { const e = new THREE.Group(); e.position.set(.052, .03, d * .0665); e.rotation.set(0, d * -.62 + (d > 0 ? 0 : Math.PI), 0); e.rotation.y = d > 0 ? .66 : Math.PI - .66; head.add(e);
    add(new THREE.SphereGeometry(.0225, 32, 20).scale(1, 1, .42), white, 'eye', e); add(new THREE.TorusGeometry(.0225, .0034, 14, 48), chrome, 'bezel', e); const p = add(new THREE.SphereGeometry(.0125, 28, 18).scale(1, 1, .5), black, 'pupil', e); p.position.set(.003, 0, .0072);
    // wing with a chrome edge, like a door
    const wg = new THREE.Group(); wg.position.set(-.05, .168, d * .1235); wg.rotation.set(d * -.1, d * -.21, .1); duck.add(wg);
    const out = (s, a, k = 1) => { const r = s, x = Math.cos(a), y = Math.sin(a); return [x * r * .104 * k - (x < 0 ? .03 * r * r * x * x : 0), y * r * .055 * k * (1 + .25 * x) + (x < 0 ? .022 * x * x * r : 0), d * Math.sqrt(Math.max(0, 1 - r * r)) * .024]; };
    add((() => { const g = surface((s, a) => out(Math.sin(s * Math.PI / 2), -d * a), 16, 60); return g; })(), paint, 'wing', wg);
    const pts = []; for (let i = 0; i < 90; i++) { const q = out(1, i / 90 * Math.PI * 2); pts.push(new THREE.Vector3(...q)); } add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 180,   .0036, 16, true), chrome, 'trim', wg); }
  // seam bead along the back
  { const pts = []; for (let i = 0; i <= 60; i++) { const [x, c, h] = prof(i / 60 * .66); pts.push(new THREE.Vector3(x, c + h, 0)); } add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, .0036, 16), chrome, 'seam'); }
  // wheels
  const wheels = []; for (const x of [-.105, .105]) { const ax = add(new THREE.CylinderGeometry(.008, .008, .27, 20).rotateX(Math.PI / 2), chrome, 'axle'); ax.position.set(x, .056, 0);
    for (const d of [-1, 1]) { const w = new THREE.Group(); w.position.set(x, .056, d * .135); duck.add(w); wheels.push(w);
      add(new THREE.TorusGeometry(.0415, .0145, 24, 64), rubber, 'tyre', w); add(new THREE.CylinderGeometry(.031, .031, .012, 48).rotateX(Math.PI / 2), brass, 'rim', w);
      for (let i = 0; i < 5; i++) { const s = add(new THREE.CapsuleGeometry(.0034, .02, 6, 12), chrome, 'spoke', w), a = i / 5 * Math.PI * 2; s.position.set(Math.cos(a) * .017, Math.sin(a) * .017, d * .008); s.rotation.z = a - Math.PI / 2; }
      const hb = add(new THREE.SphereGeometry(.0095, 24, 16), chrome, 'hub', w); hb.position.z = d * .008; } }
  // the key
  const key = new THREE.Group(); key.position.set(-.05, .172, .137); duck.add(key);
  const sh = add(new THREE.CylinderGeometry(.0072, .0072, .075, 24).rotateX(Math.PI / 2), brass, 'shaft', key); sh.position.z = .03;
  const bs = add(new THREE.CylinderGeometry(.017, .02, .012, 32).rotateX(Math.PI / 2), chrome, 'boss', key); bs.position.z = .016;
  for (const d of [-1, 1]) { const l = add(new THREE.TorusGeometry(.023, .0068, 18, 48).scale(1.22, 1, 1), brass, 'loop', key); l.position.set(d * .03, 0, .072); }
  add(new THREE.SphereGeometry(.0105, 20, 16), brass, 'knot', key).position.z = .072;
  // the works: one spring, four gears
  const g = [], G = (x, y, z, R, n) => { const m = add(gear(R, n, .0075, .009), brass, 'gear'); m.position.set(x, y, z); g.push([m, n]); };
  G(-.045, .172, .045, .058, 36); G(.032, .165, .045, .0185, 11); G(.032, .165, .022, .05, 30); G(-.037, .15, .022, .02, 12); G(-.037, .15, 0, .046, 28); G(-.105, .095, 0, .0355, 22);
  { const pts = []; for (let i = 0; i <= 320; i++) { const a = i / 320 * Math.PI * 2 * 7, r = .01 + .042 * i / 320; pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0)); } const s = add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 640, .0019, 4), chrome, 'spring'); s.position.set(-.045, .172, -.035); duck.userData.spring = s; }
  duck.userData.turn = (a) => { key.rotation.z = -a; duck.userData.spring.rotation.z = -a; const dir = [-1, 1, 1, -1, -1, 1], sp = [1, 36 / 11, 36 / 11, 36 / 11 * 30 / 12, 36 / 11 * 30 / 12, 36 / 11 * 30 / 12 * 28 / 22]; g.forEach(([m], i) => (m.rotation.z = dir[i] * a * sp[i])); };
  duck.userData.roll = (x) => { duck.position.x = x; wheels.forEach((w) => (w.rotation.z = -x / .056)); };
  return { duck, paint: [paint] };
}
