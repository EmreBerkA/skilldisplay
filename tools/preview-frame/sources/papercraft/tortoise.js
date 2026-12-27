// The hill: four telescoping garden terraces that are a tortoise's shell, with legs, neck, head and tail of rolled card.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, FlapSpring } from 'papercraft/lib/paperkit-3d.js';
import { C, scute, lawn, skin } from './prints.js';
const { draw2: D, shade, rgba } = P2, V = (x, y, z) => new THREE.Vector3(x, y, z);

export const TERRACES = [ // bottom and top radii (x, z) and height of each step of the shell
  { b: [14.2, 10.9], t: [13.2, 9.9], h: 2.7, n: 18 }, { b: [10.3, 7.2], t: [9.6, 6.6], h: 2.1, n: 16 },
  { b: [6.8, 4.3], t: [6.3, 3.9], h: 1.8, n: 12 }, { b: [3.3, 2.3], t: [3.0, 2.05], h: 1.3, n: 10 }];
export const LIFT = 4.7, HIPS = [[-7.9, 6.4, 0.02], [7.8, 6.4, 0.27], [-7.9, -6.4, 0.52], [7.8, -6.4, 0.77]];
const oval = (n, rx, rz, y = 0, ph = Math.PI / n) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 + ph; return V(Math.cos(a) * rx, y, Math.sin(a) * rz); });

export function buildTortoise(H) {
  const { paper } = H, track = new THREE.Group(), body = new THREE.Group(); track.add(body); H.scene.add(track);
  let seed = 5000; const res = 52;
  // a ring of flat panels between two similar ovals: every panel is its own printed card
  function skirt(parent, lo, hi, paint) {
    lo.forEach((b0, i) => { const j = (i + 1) % lo.length, b1 = lo[j], t0 = hi[i], t1 = hi[j], mid = b0.clone().add(b1).multiplyScalar(0.5);
      const y0 = t0.clone().add(t1).multiplyScalar(0.5).sub(mid), out = V(mid.x, 0, mid.z).normalize();
      let x = b1.clone().sub(b0).normalize(), y = y0.clone().addScaledVector(x, -y0.dot(x)).normalize(), z = x.clone().cross(y);
      let q = [b0, b1, t1, t0]; if (z.dot(out) < 0) { x.negate(); z.negate(); q = [b1, b0, t0, t1]; }
      const pts = q.map((p) => { const d = p.clone().sub(mid); return [d.dot(x), d.dot(y)]; });
      const m = makeCard(pts, { paint: paint(i), paper, thickness: 0.1, edgeWidth: 0.05, pxPerUnit: res, seed: seed++, backRes: 0.25, contact: { amount: 0.22, height: 0.5 } });
      m.matrixAutoUpdate = false; m.matrix.makeBasis(x, y, z).setPosition(mid); parent.add(m); });
  }
  const steps = TERRACES.map((T, k) => { const g = new THREE.Group(); body.add(g); const cols = [C.shell, shade(C.shell, 0.08), shade(C.shell, -0.08)];
    skirt(g, oval(T.n, T.b[0], T.b[1], -0.35), oval(T.n, T.t[0], T.t[1], T.h), (i) => scute(cols[(i * 2 + k) % 3], (i + k) % 3 ? 1 : 1.5));
    const over = 0.22, N = TERRACES[k + 1], inner = N ? N.b : [0.5, 0.4], rim = oval(T.n * 2, T.t[0] + over, T.t[1] + over);
    const plate = makeCard(rim.map((p) => [p.x, -p.z]).reverse(), { paint: lawn(T.t[0] + over, T.t[1] + over, inner[0], inner[1]), paper, thickness: 0.12, edgeWidth: 0.09, pxPerUnit: 46, seed: seed++, backRes: 0.2, contact: null, folds: [] });
    plate.rotation.x = -Math.PI / 2; plate.position.y = T.h; g.add(plate);
    const deck = new THREE.Group(); deck.position.y = T.h + 0.07; g.add(deck);
    return { g, deck, T, spring: new FlapSpring({ size: 0.55 - k * 0.08 }) }; });

  // ---- rolled sheets: a print wrapped round a run of rings -------------------------------------------------------
  function roll(rings, W, Ht, paint, px = 60) {
    const n = rings[0].length, mat = makeCard(P2.shape.rect(W, Ht), { paint, paper, pxPerUnit: px, seed: seed++, edgeWidth: 0, contact: null, back: false }).material[0];
    const pos = [], uv = []; let L = [0]; for (let j = 1; j < rings.length; j++) L.push(L[j - 1] + Math.max(0.05, rings[j][0].distanceTo(rings[j - 1][0]) * 0.5 + rings[j][n >> 1].distanceTo(rings[j - 1][n >> 1]) * 0.5));
    const at = (i, j) => [W * (i / n - 0.5), Ht * L[j] / L.at(-1)];
    for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < n; i++) { const i1 = (i + 1) % n, A = rings[j][i], B = rings[j][i1], Cc = rings[j + 1][i1], Dd = rings[j + 1][i];
      for (const [p, u] of [[A, at(i, j)], [B, at(i + 1, j)], [Cc, at(i + 1, j + 1)], [A, at(i, j)], [Cc, at(i + 1, j + 1)], [Dd, at(i, j + 1)]]) { pos.push(p.x, p.y, p.z); uv.push(u[0], u[1]); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
    mat.side = THREE.DoubleSide; const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; return m;
  }
  const NR = 12, upRing = (y, rx, rz = rx, x = 0) => Array.from({ length: NR }, (_, i) => { const a = -i / NR * Math.PI * 2 + Math.PI / NR; return V(x + Math.cos(a) * rx, y, Math.sin(a) * rz); });
  // a ring across the x axis; angle 0 = +z side, up = top; the seam lies underneath
  const xRing = (x, y, ry, rz, tilt = 0) => Array.from({ length: NR }, (_, i) => { const a = -Math.PI / 2 + (i + 0.0) / NR * Math.PI * 2, yy = Math.sin(a) * ry, zz = Math.cos(a) * rz; return V(x - Math.sin(tilt) * yy, y + Math.cos(tilt) * yy, zz); });

  // the underside, and the tail
  body.add(roll([oval(20, 9.4, 6.9, -1.7).reverse(), oval(20, 12.6, 9.4, -0.1).reverse()], 40, 3.4, skin(shade(C.skin, -0.12), { size: 0.7, creases: 20 }), 34));
  { const cap = makeCard(oval(20, 9.4, 6.9).map((p) => [p.x, -p.z]).reverse(), { paint: (P) => P.fill(shade(C.skinDk, -0.2)), paper, pxPerUnit: 8, seed: seed++, contact: null, back: false }); cap.rotation.x = Math.PI / 2; cap.position.y = -1.7; body.add(cap); }
  const tail = new THREE.Group(); tail.position.set(-12.2, -0.5, 0); body.add(tail);
  tail.add(roll([xRing(-3.4, -1.0, 0.06, 0.06), xRing(-1.8, -0.4, 0.5, 0.55), xRing(0.6, 0, 0.95, 1.1)], 5, 4, skin(C.skin, { size: 0.36, creases: NR }), 50));

  // legs: two sleeves each; the shin slides inside the thigh, so nothing stretches
  const legs = HIPS.map(([x, z, ph], i) => { const thigh = new THREE.Group(), shin = new THREE.Group(); track.add(thigh, shin);
    thigh.add(roll([upRing(-3.0, 1.72), upRing(-1.6, 1.9), upRing(0.6, 2.05)], 11.6, 3.6, skin(shade(C.skin, i > 1 ? -0.08 : 0), { size: 0.62, creases: NR }), 44));
    shin.add(roll([upRing(-0.1, 1.72, 1.72, 0.12), upRing(0.5, 1.66, 1.66, 0.08), upRing(1.2, 1.42), upRing(3.1, 1.46)], 10.4, 3.4, skin(shade(C.skin, 0.03), { size: 0.5, creases: NR }), 48));
    for (let k = 0; k < 5; k++) { const a = (k - 2) * 0.44, c = makeCard(P2.shape.mound(P2.rng(k + 1), { w: 0.72, h: 0.8, lobes: 1, depth: 0 }), { paint: (P) => { P.gradient(C.claw, shade(C.claw, -0.16)); P.layer((g) => { g.fillStyle = shade(C.claw, -0.22); D.rect(g, -0.5, -0.1, 1, 0.24); }, C.claw, {}); }, paper, thickness: 0.12, edgeWidth: 0.05, pxPerUnit: 70, seed: seed++ });
      c.position.set(Math.cos(a) * 1.86 + 0.1, -0.02, Math.sin(a) * 1.86); c.rotation.set(0, Math.PI / 2 - a, 0); shin.add(c); }
    return { x, z, ph, thigh, shin }; });

  // neck: sleeves that slide out of one another along the path the head takes; the head rides on the first
  const neckG = new THREE.Group(); body.add(neckG);
  const neck = Array.from({ length: 10 }, (_, k) => { const g = new THREE.Group(), q = 1.5 + k * 0.015; neckG.add(g);
    g.add(roll([xRing(-1.3, 0, q * 0.86, q * 0.86), xRing(-0.4, 0, q * 0.97, q * 0.96), xRing(0.75, 0, q * (k ? 0.96 : 0.92), q * (k ? 0.95 : 0.9))], 11, 2.2, skin(shade(C.skin, k % 2 ? -0.05 : 0.05), { size: 0.5, creases: NR }), 62)); return g; });
  const head = new THREE.Group(); neckG.add(head);
  const face = (P) => { const { box } = P, X = (u) => box.x0 + box.w * u, Y = (v) => box.y0 + box.h * v; // u: round the head, 0.25 its left cheek, 0.5 the crown, 0.75 its right
    P.layer((g) => { g.fillStyle = C.skinLt; for (const u of [0, 1]) D.ell(g, X(u), Y(0.55), box.w * 0.19, box.h * 0.62); }, C.skinLt, { rim: 0.6 });              // the pale throat
    P.layer((g) => { g.fillStyle = shade(C.skinDk, -0.05); for (let k = 0; k < 6; k++) D.ell(g, X(0.5), Y(0.1 + k * 0.145), box.w * (0.075 - k * 0.006), box.h * 0.066); g.fillStyle = shade(C.skin, 0.2); for (let k = 0; k < 5; k++) for (const s of [-1, 1]) D.ell(g, X(0.5 + s * 0.115), Y(0.16 + k * 0.15), box.w * 0.032, box.h * 0.05); }, C.skinDk, { rim: 0.6 });  // crown plates
    P.layer((g) => { g.fillStyle = C.rose; for (const u of [0.262, 0.738]) D.ell(g, X(u), Y(0.42), box.w * 0.035, box.h * 0.05); }, C.rose, { depth: 0.6 });          // cheeks
    P.draw((g) => { g.strokeStyle = C.ink; g.lineWidth = 0.1; g.lineCap = 'round'; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(X(0.5 + s * 0.265), Y(0.44)); g.bezierCurveTo(X(0.5 + s * 0.335), Y(0.56), X(0.5 + s * 0.3), Y(0.8), X(0.5 + s * 0.3), Y(0.985)); } g.stroke();
      g.fillStyle = C.ink; for (const s of [-1, 1]) D.ell(g, X(0.5 + s * 0.075), Y(0.93), 0.09, 0.12); }); };
  head.add(roll([xRing(-0.5, 0, 1.42, 1.4), xRing(0.9, 0.18, 1.78, 1.72), xRing(2.4, 0.3, 1.95, 1.86), xRing(3.9, 0.12, 1.68, 1.62), xRing(5.1, -0.2, 1.22, 1.25), xRing(5.8, -0.45, 0.72, 0.82), xRing(6.02, -0.5, 0.08, 0.08)], 11.5, 7.2, skin(C.skin, { size: 0.46, creases: NR, extra: face }), 105));
  const disc = (q, c, z, x = 0, y = 0, th = 0.07) => { const m = makeCard(Array.from({ length: 28 }, (_, i) => [Math.cos(i / 28 * 6.283) * q, Math.sin(i / 28 * 6.283) * q]), { paint: (P) => { P.gradient(shade(c, 0.1), shade(c, -0.12)); if (q > 0.45 && q < 0.6) P.draw((g) => { g.strokeStyle = rgba(C.shellDk, 0.7); g.lineWidth = 0.035; for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; g.beginPath(); g.moveTo(Math.cos(a) * 0.26, Math.sin(a) * 0.26); g.lineTo(Math.cos(a) * 0.48, Math.sin(a) * 0.48); g.stroke(); } }); }, paper, thickness: th, edgeWidth: 0.035, pxPerUnit: 130, seed: seed++, contact: null, folds: [] }); m.position.set(x, y, z); return m; };
  const lids = [1, -1].map((s) => { const e = new THREE.Group(); e.position.set(3.25, s > 0 ? 0.88 : 0.55, s * 1.6); e.rotation.set(-0.34, s > 0 ? 0.24 : Math.PI - 0.24, 0, 'YXZ'); head.add(e);
    e.add(disc(0.88, C.skinDk, 0.0), disc(0.74, C.cream, 0.09), disc(0.54, C.mustard, 0.18), disc(0.3, '#1d1512', 0.27), disc(0.1, '#fff8e8', 0.34, -0.12, 0.13));
    const pv = new THREE.Group(); pv.position.set(0, 0.72, 0.36); e.add(pv);
    const lid = makeCard(Array.from({ length: 28 }, (_, i) => [Math.cos(-i / 28 * 6.283) * 0.86, -0.72 + Math.sin(-i / 28 * 6.283) * -0.8]), { paint: (P) => { P.gradient(shade(C.skin, 0.22), C.skin); for (let k = 0; k < 3; k++) P.layer((g) => { g.fillStyle = k % 2 ? shade(C.skin, 0.08) : C.skinLt; g.beginPath(); g.ellipse(0, -0.1 - k * 0.1, 0.95, 1.0 - k * 0.26, 0, Math.PI, 0); g.fill(); }, C.skinLt, { rim: 0.6, depth: 0.7 }); P.draw((g) => { g.strokeStyle = C.ink; g.lineWidth = 0.07; g.lineCap = 'round'; g.beginPath(); g.ellipse(0, -0.95, 0.6, 0.22, 0, Math.PI, 0); g.stroke(); }); }, paper, thickness: 0.08, edgeWidth: 0.04, pxPerUnit: 130, seed: seed++, contact: null, folds: [] });
    pv.add(lid);
    const brow = makeCard([...Array.from({ length: 15 }, (_, i) => { const a = 0.35 + i / 14 * 2.44; return [Math.cos(a) * 1.0, Math.sin(a) * 1.0]; }), ...Array.from({ length: 15 }, (_, i) => { const a = 2.79 - i / 14 * 2.44; return [Math.cos(a) * 0.98, Math.sin(a) * 0.7 - 0.02]; })], { paint: (P) => { P.gradient(C.skinLt, C.skin); P.layer((g) => { g.fillStyle = shade(C.skin, -0.12); for (let i = 0; i < 6; i++) D.ell(g, -0.7 + i * 0.28, 0.78 - Math.abs(i - 2.5) * 0.07, 0.09, 0.07); }, C.skin, {}); }, paper, thickness: 0.1, edgeWidth: 0.04, pxPerUnit: 130, seed: seed++, contact: null, folds: [] });
    brow.position.z = 0.46; brow.rotation.z = s * -0.14; if (s > 0) e.add(brow); return pv; });

  // the root of the neck: one wide sheet out of the belly that narrows to the neck; the last sleeve to slide forward
  const root = new THREE.Group(); neckG.add(root);
  root.add(roll([[-7.6, 0.45, 2.1, 4.3], [-5.8, 0.3, 2.12, 4.1], [-4.2, 0.18, 2.1, 3.5], [-2.8, 0.1, 2.0, 2.75], [-1.5, 0.04, 1.88, 2.15], [-0.4, 0, 1.79, 1.83], [0.5, 0, 1.73, 1.72]].map((q) => xRing(...q)), 14, 8.6, skin(C.skin, { size: 0.5, creases: NR, extra: (P) => P.draw((g) => { const { box } = P, G = g.createLinearGradient(0, box.y0 + box.h * 0.45, 0, box.y0 + box.h * 0.97);   // the shade of the rim
    G.addColorStop(0, rgba(C.ink, 0.62)); G.addColorStop(0.55, rgba(C.ink, 0.34)); G.addColorStop(1, rgba(C.ink, 0)); g.fillStyle = G; g.fillRect(box.x0, box.y0, box.w, box.h); }) }), 62));
  // a ball inside the joint of head and neck, so no slit opens at the nape when it bends
  head.add(roll([-0.97, -0.75, -0.55, -0.37, 0, 0.4, 0.75, 0.97].map((c) => xRing(0.1 + c * 1.6, 0, Math.sqrt(1 - c * c) * 1.6, Math.sqrt(1 - c * c) * 1.58)), 10, 4, skin(C.skin, { size: 0.5, creases: NR }), 62));

  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * t * (t * (6 * t - 15) + 10); };
  const frac = (x) => x - Math.floor(x), CYCLE = 5.4, DUTY = 0.8, A = DUTY * CYCLE / 2;
  /** pose({ x, z, yaw, s, front, rear, neck, lid, look, nod, t }): the whole tortoise as a pure function of its state. */
  function pose(o) {
    let base = 0; for (const [k, st] of steps.entries()) { const p = st.spring.p; st.g.position.y = base + st.T.h * (p - 1) + 0.035 * (k + 1); base = st.g.position.y + st.T.h; }
    const gait = o.gait, c = o.s / CYCLE * Math.PI * 2, yf = LIFT * o.front, yr = LIFT * o.rear;
    track.position.set(o.x, 0, o.z); track.rotation.y = -o.yaw;
    body.position.y = (yf + yr) / 2 + gait * 0.14 * Math.sin(c * 2); body.rotation.set(gait * 0.026 * Math.sin(c + 0.6), 0, Math.atan2(yf - yr, 16.7) + gait * 0.012 * Math.sin(c * 2 + 1));
    for (const L of legs) { const u = frac(o.s / CYCLE + L.ph), stance = u < DUTY, q = (u - DUTY) / (1 - DUTY), e = q * q * (3 - 2 * q);
      const fx = L.x + (stance ? A - u * CYCLE : -A + 2 * A * e) * (0.5 + 0.5 * Math.min(1, o.s / 3)), up = stance ? 0 : Math.sin(Math.PI * q) * 1.15 * Math.min(1, o.s * 2);
      const hy = body.position.y + L.x * Math.sin(body.rotation.z) - 0.9 - L.z * body.rotation.x, tilt = Math.atan2(fx - L.x, Math.max(2, hy));
      L.thigh.position.set(L.x, hy, L.z); L.thigh.rotation.z = tilt; L.thigh.visible = L.shin.visible = o.front > 0.02; L.shin.position.set(fx, up - 0.03 + Math.min(0, hy - 2.9), L.z); L.shin.rotation.z = tilt * 0.45 - (stance ? 0 : Math.sin(Math.PI * q) * 0.22);
      L.foot = { x: fx, z: L.z, down: stance }; }
    // the head keeps level just over the page until it is out from under the rim, then rises in front of the wall
    neckG.visible = o.front > 0.52; const tl = Math.atan2(yf - yr, 16.7), floor = (x) => (1.95 - (yf + yr) / 2 - x * Math.sin(tl)) / Math.cos(tl), X0 = 6, X1 = 13.4, low = floor(X1), y1 = low + Math.max(0, -2.2 - low) * sm(0.72, 1, o.neck), run = (X1 - X0) * 1.04, RISE = 6.7;
    const P = [[X1, y1], [16.1, y1 - 0.45 + 0.25 * o.rear], [16.1, 0.95 + 0.5 * o.rear], [18, 1.25 + 0.5 * o.rear]], S = o.neck * (run + RISE);
    const path = (d) => { if (d <= run) { const x = X1 - (run - d) / 1.04; return [x, Math.max(y1 + (X1 - x) * 0.28, floor(x)), -0.273, 0]; }
      const u = (d - run) / RISE, v = 1 - u, B = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u], G = [v * v, 2 * v * u, u * u], at = (c) => B.reduce((q, w, i) => q + w * P[i][c], 0), to = (c) => G.reduce((q, w, i) => q + w * (P[i + 1][c] - P[i][c]), 0); return [at(0), at(1), Math.atan2(to(1), to(0)), u]; };
    neck.forEach((g, k) => { const [x, y, a, u] = path(Math.max(0, S - 0.1 - k * 1.05)); g.position.set(x, y, -o.look * 1.6 * u * u); g.rotation.set(0, o.look * 0.8 * u, a, 'YZX'); });
    { const [x, y, a] = path(Math.max(0, Math.min(run - 0.1, S - 2.2 - 4.2 * (1 - sm(0.5, 1, o.neck))))); root.position.set(x, y, 0); root.rotation.z = a; }
    { const [x, y, a, u] = path(S), k = sm(0.25, 1, u); head.position.set(x, y, -o.look * 1.6 * u * u); head.rotation.set(0, o.look * k, (1 - k) * -tl + 0.3 * Math.max(0, a) * (1 - k) + k * ((o.nod || 0) - 0.02), 'YZX'); }
    for (const pv of lids) { pv.visible = o.lid < 0.88; pv.scale.y = Math.max(0.1, 1 - o.lid); }   // the lid rolls up behind the brow
    tail.rotation.set(0, Math.sin(c) * 0.25 * gait, -0.5 * (1 - o.rear));
  }
  return { track, body, steps, legs, neckG, head, pose, sm };
}
