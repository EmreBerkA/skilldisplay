import * as THREE from 'three';
import { createStage } from './stage.js';
import { buildDog } from './dog.js';
const st = createStage({ canvas: document.getElementById('c'), floorY: -1.0, span: 4.6 }), dog = buildDog(); st.addBody(dog); st.resize(1920, 1080, 1); st.setQuality({ samples: 4, ao: false, shadow: 2048, blur: 8 });
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (t, a, b) => { const x = cl((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); }, back = (t, a, b) => { const x = cl((t - a) / (b - a)), c = 1.5; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
// camera keys: time, target, azimuth, elevation, distance
const K = [[0, [.42, -.22, 0], .62, .16, 5.6], [2.0, [.42, -.22, 0], .5, .17, 5.3], [3.4, [1.35, .08, 0], .26, .2, 7.3], [5.3, [-1.0, .1, 0], -.16, .2, 7.1], [6.5, [.18, .06, .05], .12, .14, 3.5], [8.2, [.2, .07, .05], .26, .12, 3.2], [9.3, [.45, -.16, 0], .62, .13, 5.2], [10.3, [1.0, .02, 0], .82, .1, 3.7], [12.2, [1.02, .02, 0], .86, .1, 3.5]];
const D = (id) => document.getElementById(id), V = new THREE.Vector3();
window.frameAt = (f) => { const t = f / 30, op = ss(t, 2.0, 3.1) * (1 - ss(t, 8.35, 8.95)), lg = (t < 8 ? back(t, 2.25, 4.1) * (t > 2.25 ? 1 : 0) : 1 - ss(t, 8.45, 9.15)), out = ss(t, 5.9, 7.0), end = t > 9.0;
  dog.pose({ open: op, long: lg, t: t, wag: t < 2.2 ? 1 : t < 9.6 ? .25 : t < 10.6 ? .12 : .9, turn: -.5 * ss(t, .7, 1.2) * (1 - ss(t, 1.7, 2.1)) + (end ? -.62 * ss(t, 9.9, 10.5) : 0), tilt: .24 * ss(t, .9, 1.4) * (1 - ss(t, 1.7, 2.1)) + (end ? .2 * ss(t, 10.7, 11.1) : 0), nod: end ? -.34 * ss(t, 9.1, 9.5) * (1 - ss(t, 10.0, 10.5)) : 0, jawO: end ? .12 : 0, out: end ? 0 : out, mouth: end ? 1 : 0, blink: Math.max(0, 1 - Math.abs(t - 10.0) * 9, 1 - Math.abs(t - 11.3) * 9), breath: Math.sin(t * 3), fly: cl((t - 7.95) / .5) });
  dog.sock.visible = t < 8.5 || end;
  let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const [a, b] = [K[i], K[i + 1]], u = ss(t, a[0], b[0]) * .75 + cl((t - a[0]) / (b[0] - a[0])) * .25, m = (x, y) => x + (y - x) * u;
  st.frame({ tx: m(a[1][0], b[1][0]), ty: m(a[1][1], b[1][1]), tz: m(a[1][2], b[1][2]), az: m(a[2], b[2]), el: m(a[3], b[3]), d: m(a[4], b[4]) }, { guides: 0 });
  // labels, each on a leader to its part
  let S = ''; const lab = (id, on, off, p, x, y, lx, ly) => { const k = ss(t, on, on + .3) * (1 - ss(t, off - .2, off)), q = st.project(V.copy(p)); D(id).style.opacity = k; D(id).style.left = x + 'px'; D(id).style.top = y + 'px'; if (k > .01 && q) { const e = ss(t, on, on + .35); S += `<path opacity=${k} d="M${lx} ${ly}L${lx + (q[0] - lx) * e} ${ly + (q[1] - ly) * e}"/><circle opacity=${k} cx=${q[0]} cy=${q[1]} r=${7 * e} fill="#17181b" stroke=none />`; } };
  const g = (n) => dog.segs[n].g.position; const q3 = st.project(V.copy(g(3))), q1 = st.project(V.copy(g(1)));
  lab('l0', 3.25, 4.35, V.set(g(3).x, .14, .28).clone(), (q3?.[0] ?? 0) - 110, 96, (q3?.[0] ?? 0), 172); lab('l1', 4.45, 5.6, V.set(g(1).x, .14, .28).clone(), (q1?.[0] ?? 0) - 190, 96, (q1?.[0] ?? 0), 172); lab('l2', 6.6, 8.0, dog.sock.localToWorld(V.set(.02, .12, .04)).clone(), 1318, 96, 1300, 140);
  D('s').innerHTML = S; };
await document.fonts.load('560 58px I'); frameAt(0); window.ready = 1;
