// The Hill That Woke: a pop-up scene for an invented storybook. At dawn a hill village folds up out of the page; then
// the hill opens its eyes, stands up and walks. Built on the Papercraft skill's kit and 3D harness.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { boxFold, prismFold, makeCard } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import * as K from './prints.js';
import { buildTortoise, TERRACES } from './tortoise.js';
const { C } = K, { shade, rgba, mix, draw2: D } = P2, Q = new URLSearchParams(location.search);
const LATE = Number(Q.get('late') || 0), STAGE = Q.get('stage') || 'film';                       // film | card (plain stock) | print (inked, bench light): the explainer wipes between the three over the same shot

// ---- light: before dawn, then a low sun -----------------------------------------------------------------------------
const MOODS = {
  predawn: { key: '#a9bdf2', ki: 1.75, dir: [-0.8, 0.95, 0.5], fill: '#8094d6', fi: 0.72, sky: '#5a74bd', skyG: '#33364e', si: 0.95, leak: '#2c3d86', wrap: 0.4, glow: 1.7, lamp: 9,
    post: { exposure: 1.06, tint: [0.97, 0.98, 1.05], saturation: 1.05, haze: '#26335e', hazeStart: 22, hazeEnd: 90, hazeAmount: 0.72, vignette: 0.16, vignetteColor: '#0c1026', shadowTint: '#161f4c', shadowLift: 0.04, aoTint: '#26305e' } },
  sunrise: { key: '#ffd2ac', ki: 3.8, dir: [-0.9, 0.46, 0.4], fill: '#9db2f0', fi: 0.95, sky: '#ffdcc0', skyG: '#8a7a78', si: 0.5, leak: '#7d4a52', glow: 0.75, lamp: 2.2,
    post: { exposure: 0.97, tint: [1.0, 0.985, 1.01], saturation: 1.08, greenDesat: 0, haze: '#f3bfae', hazeStart: 26, hazeEnd: 100, hazeAmount: 0.7, vignette: 0.1, vignetteColor: '#2a1626', shadowTint: '#3a2038', aoTint: '#4e2f3a' } },
  bench: { key: '#fff4e4', ki: 2.5, dir: [-0.6, 1.2, 0.7], fill: '#e8e6e2', fi: 1.0, sky: '#ffffff', skyG: '#b8b2a8', si: 0.6, leak: '#8a7f78', glow: 0.1, lamp: 0,
    post: { exposure: 0.8, tint: [1, 1, 1], saturation: 0.95, haze: '#cfc8ba', hazeStart: 40, hazeEnd: 120, hazeAmount: 0.4, vignette: 0.04, shadowTint: '#2e2824', aoTint: '#4a4038' } },
};
const YAW = 0.3, DIR = [Math.cos(YAW), Math.sin(YAW)], NRM = [-DIR[1], DIR[0]], AT = [-6, -5];   // the way the hill walks
const H = createHarness({ ground: C.ground, stock: '#f6f1e6', autoOpen: false, roam: true, crossTurn: 36, moods: MOODS, mood: 'predawn',
  view: { pitch: 44, dist: 52, target: [0, 3, -3], fov: 26 }, bounds: { x0: -62, x1: 74, z0: -78, z1: 40 },
  light: { shadowExtent: 44, softness: 0.24, maxPenumbra: 1.5 },
  lens: { focusBand: 0.42, ramp: 0.42, maxBlur: 14, contrast: 1.16, greenDesat: 0.15, grain: 0.006, hazeAmount: 0.3 } });
const { THREE } = H, rnd = P2.rng(77), between = (a, b) => a + rnd() * (b - a), pick = (v) => v[Math.floor(rnd() * v.length)];
const along = (x, z) => (x - AT[0]) * DIR[0] + (z - AT[1]) * DIR[1], across = (x, z) => (x - AT[0]) * NRM[0] + (z - AT[1]) * NRM[1];
const world = (u, v) => [AT[0] + DIR[0] * u + NRM[0] * v, AT[1] + DIR[1] * u + NRM[1] * v];
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * t * (t * (6 * t - 15) + 10); };

// ---- the printed page -----------------------------------------------------------------------------------------------
const lane = P2.pathLine([world(-52, 26), world(-34, 15), world(-22, 21), world(-9, 14.5), world(-4, 10.4)]).pts;
const lane2 = P2.pathLine([world(15, 2), world(26, -3), world(36, 4), world(50, -2), world(66, 6)]).pts;
const oval = (k, n = 48) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, w = 1 + 0.02 * Math.sin(a * 5); return world(Math.cos(a) * 14.4 * k * w, Math.sin(a) * 11.1 * k * w); });
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, line, drifts }) => {
  washes([C.washA, C.washA, C.washB, C.washC, C.washB]);
  for (const [u, v, a, b, c] of [[-26, -24, 13, 8, '#c3cfa0'], [6, -34, 16, 8, '#a9c08a'], [38, -26, 14, 9, '#d6bfa4'], [-40, 2, 10, 8, '#a6bd9a'], [30, 25, 13, 7, '#b9cfa4'], [58, -14, 12, 9, '#a9c08a']]) {   // meadow patches: torn sheets with mown rows
    const p = Array.from({ length: 22 }, (_, i) => { const t = i / 22 * 6.283, w = 1 + 0.09 * Math.sin(t * 3 + u) + 0.05 * Math.sin(t * 7 + v); return world(u + Math.cos(t) * a * w, v + Math.sin(t) * b * w); });
    torn(p, rgba(c, 0.8)); g.save(); g.beginPath(); p.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.clip(); g.strokeStyle = rgba(shade(c, -0.22), 0.4); g.lineWidth = 0.16 * ppu;
    for (let k = -b; k < b; k += 1.05) { g.beginPath(); for (let i = -a; i <= a; i += 1) { const [x, z] = world(u + i, v + k + Math.sin(i * 0.4 + u) * 0.4); i === -a ? g.moveTo(X(x), Z(z)) : g.lineTo(X(x), Z(z)); } g.stroke(); } g.restore(); }
  for (const L of [lane, lane2]) { torn(bandOf(L, 1.25), C.path); line(L, 0.8, rgba('#fbf2da', 0.5)); }
  for (const L of [lane, lane2]) for (const [x, z] of L) for (let k = 0; k < 3; k++) { g.fillStyle = rgba(C.earth, 0.45); g.beginPath(); g.ellipse(X(x + (rnd() - 0.5) * 2), Z(z + (rnd() - 0.5) * 2), 0.09 * ppu, 0.06 * ppu, 0, 0, 7); g.fill(); }
  // where the hill sat: bare earth, pressed rings, a dashed fold line
  torn(oval(1.03), C.earth, rgba('#efe0bd', 0.9)); torn(oval(0.8), rgba(C.earthDk, 0.55), rgba(C.earthDk, 0.2)); torn(oval(0.52), rgba(shade(C.earthDk, -0.15), 0.45), 'rgba(0,0,0,0)');
  g.setLineDash([0.8 * ppu, 0.5 * ppu]); g.strokeStyle = rgba(C.cream, 0.85); g.lineWidth = 0.13 * ppu; g.beginPath(); oval(0.92).forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.closePath(); g.stroke(); g.setLineDash([]);
  for (let i = 0; i < 260; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 0.95, [x, z] = world(Math.cos(a) * 14 * r, Math.sin(a) * 10.8 * r); g.strokeStyle = rgba(i % 2 ? C.earthDk : '#c9ac83', 0.7); g.lineWidth = 0.07 * ppu; g.beginPath(); g.moveTo(X(x), Z(z)); g.lineTo(X(x + (rnd() - 0.5) * 1.2), Z(z + (rnd() - 0.5) * 0.8)); g.stroke(); }
  drifts((x, y) => { const k = rnd(); if (k < 0.7) { g.strokeStyle = rgba(k < 0.35 ? C.teal : C.olive, 0.7); g.lineWidth = 1.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 4, y - 6 - rnd() * 6); g.stroke(); }
    else { g.fillStyle = k < 0.8 ? C.cream : k < 0.9 ? C.coral : C.mustard; for (let q = 0; q < 5; q++) { const t = q / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(t) * 2.8, y + Math.sin(t) * 2.8, 2, 0, 7); g.fill(); } } }, { n: 15000 });
});

// ---- the timeline (seconds) -----------------------------------------------------------------------------------------
const T = { rise: [0.14, 0.62, 1.08, 1.5], cutB: 4.0, cutC: 5.9, walk: 6.7, end: 12 };
const V = 3.7, travel = (t) => { const d = Math.max(0, t - T.walk); return d < 1.2 ? V * d * d / 2.4 : V * (d - 0.6); };
const when = (s) => { let t = T.walk; while (travel(t) < s && t < 40) t += 0.02; return t; };
const film = [], up = (h, t) => { film.push([h, t]); return h; };

// ---- the hill and its village ----------------------------------------------------------------------------------------
const hill = buildTortoise(H), decks = hill.steps.map((s) => s.deck), chimneys = [], lampsOn = [];
const spot = (k, deg, u) => { const a = deg * Math.PI / 180, N = TERRACES[k + 1], S = TERRACES[k], ax = N ? N.b[0] : 0, az = N ? N.b[1] : 0; return [Math.cos(a) * (ax + (S.t[0] - ax) * u), Math.sin(a) * (az + (S.t[1] - az) * u), Math.atan2(Math.cos(a) / S.t[0], Math.sin(a) / S.t[1])]; };
const T1 = (k) => T.rise[k] + 0.16;
const onHill = (k, deg, u, pts, paint, o = {}, t = 0.12) => { const [x, z, yaw] = spot(k, deg, u); return up(H.popup(pts, paint, { parent: decks[k], x, z, yaw: yaw * 0.45 + YAW, order: 1, ...o }), T1(k) + t + rnd() * 0.12); };
function house(k, deg, { w = 2.1, d = 1.6, wallH = 1.6, roofH = 1.1, wall = C.cream, roof = C.coral, trim = C.wood, floors = 1, door = true, u = 0.8, smoke = false }, t = 0) {
  const node = boxFold({ w, d, wallH, roofH, overhang: 0.18, paper: H.paper, seed: Math.round(deg * 7 + k * 100 + 900), edgeWidth: 0.045, paints: { front: K.wallFront(wall, trim, { floors, door }), gable: K.gable(wall, trim), roof: K.tiles(roof) }, print: { pxPerUnit: 62, effects: 1 } });
  if (smoke) { const c = makeCard(P2.shape.rect(0.36, 0.72), { paint: K.towerWall(C.coral, false), paper: H.paper, seed: 77, pxPerUnit: 60, thickness: 0.3 }); c.position.set(w * 0.26, -0.12, 0); node.userData.ridge.add(c); const top = new THREE.Object3D(); top.position.set(w * 0.26, 0.75, 0); node.userData.ridge.add(top); chimneys.push(top); }
  H.glowing(node); return onHill(k, deg, u, null, null, { node, height: wallH + roofH }, t);
}
function tower(k, deg, { r = 0.7, h = 2.4, roofH = 1.4, wall = C.blue, roof = C.navy, u = 0.6, n = 8 }, t = 0) {
  const node = prismFold(P2.shape.ngon(n, r), { h, roof: 'pyramid', roofH, center: true, paper: H.paper, seed: Math.round(deg + k * 50 + 400), edgeWidth: 0.035, paints: { wall: [K.towerWall(wall), K.towerWall(wall, false)], roof: K.coneTile(roof) }, print: { pxPerUnit: 62, effects: 1 } });
  H.glowing(node); return onHill(k, deg, u, null, null, { node, height: h + roofH }, t);
}
// terrace 1, the low road
house(0, 128, { wall: C.rose, roof: C.navy, smoke: true }); house(0, 100, { w: 2.5, wall: C.cream, roof: C.coral, floors: 1 }, 0.05); house(0, 72, { w: 1.8, wallH: 2.3, floors: 2, wall: C.blue, roof: C.plum }, 0.1);
house(0, 40, { wall: C.butter, roof: C.coral, smoke: true }, 0.15); house(0, 12, { w: 1.9, wall: C.cream, roof: C.sea, u: 0.72 }, 0.18); tower(0, 158, { wall: C.cream, roof: C.coral, h: 2.2 }, 0.1);
// terrace 2
house(1, 118, { w: 1.9, wallH: 2.2, floors: 2, wall: C.cream, roof: C.mustard }); house(1, 82, { w: 2.2, wall: C.rose, roof: C.coral }, 0.06); house(1, 47, { w: 1.7, wallH: 2.1, floors: 2, wall: C.cream, roof: C.navy }, 0.1); tower(1, 16, { r: 0.75, h: 2.9, wall: C.rose, roof: C.plum }, 0.12); house(1, 152, { w: 1.7, wall: C.blue, roof: C.coral, u: 0.7 }, 0.1);
// terrace 3: the chapel and two cottages
house(2, 108, { w: 1.7, d: 1.1, wall: C.butter, roof: C.plum, u: 0.95, smoke: true }); house(2, 60, { w: 1.6, d: 1.4, wall: C.cream, roof: C.coral, u: 0.86 }, 0.06); tower(2, 24, { r: 0.72, h: 3.1, roofH: 2.0, wall: C.cream, roof: C.navy, u: 0.62 }, 0.1); tower(2, 160, { r: 0.62, h: 2.0, wall: C.blue, roof: C.mustard }, 0.08);
// the windmill on the crown of the hill
const sails = new THREE.Group();
{ const node = new THREE.Group(), tw = prismFold(P2.shape.ngon(8, 1.25), { h: 3.4, roof: 'pyramid', roofH: 1.7, center: true, paper: H.paper, seed: 611, edgeWidth: 0.05, paints: { wall: [K.towerWall(C.cream), K.towerWall(C.cream, false)], roof: K.coneTile(C.coral) }, print: { pxPerUnit: 64, effects: 1 } });
  node.add(tw); sails.position.set(0, 3.55, 1.62); node.add(sails);
  const blade = P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.wood); D.rect(g, -0.07, 0, 0.14, 3.1); g.fillStyle = ink(C.cream); D.rect(g, 0.02, 0.62, 0.74, 2.4); g.fillStyle = ink(C.coral, 'print'); for (let i = 0; i < 4; i++) D.rect(g, 0.06, 0.78 + i * 0.58, 0.66, 0.2); g.fillStyle = ink(C.wood, 'print'); for (let i = 0; i < 5; i++) D.rect(g, 0.02, 0.62 + i * 0.58, 0.74, 0.05); }, { w: 1.8, h: 3.2, name: 'sail' });
  for (let i = 0; i < 4; i++) { const b = makeCard(blade[0], { paint: blade[1], paper: H.paper, seed: 620 + i, thickness: 0.07, edgeWidth: 0.05, pxPerUnit: 64, back: 'mirror', contact: null, folds: [] }), s = new THREE.Group(); s.rotation.z = i * Math.PI / 2; s.add(b); sails.add(s); }
  const hub = makeCard(P2.shape.ngon(10, 0.32), { paint: (P) => P.gradient(C.mustard, shade(C.mustard, -0.2)), paper: H.paper, seed: 640, thickness: 0.2, contact: null }); hub.position.z = 0.08; sails.add(hub);
  tw.userData && (node.userData.follow = tw.userData.follow); H.glowing(node); onHill(3, 90, 0, null, null, { node, height: 5.2, yaw: YAW - 0.12 }, 0.1); }
// gardens, trees, lamps, bunting and neighbours
const leafy = [[C.sea, C.butter], [C.teal, C.coral], [C.mustard, C.coral], [C.olive, C.cream], ['#c9788a', C.cream]];
const hillTree = (k, deg, u, h, c, t) => onHill(k, deg, u, K.roundTree(rnd, h), K.crown(...leafy[c]), { cross: true, yaw: 0.4 + YAW, sway: 0.6 }, t);
for (const [k, d, u, h, c] of [[0, 115, 0.35, 2.5, 1], [0, 86, 0.25, 2.2, 2], [0, 56, 0.35, 2.7, 0], [0, 26, 0.3, 2.4, 4], [0, 143, 0.4, 2.6, 3], [0, -5, 0.5, 2.6, 1], [0, 178, 0.5, 2.7, 0], [0, 200, 0.5, 2.8, 2], [0, -28, 0.5, 2.8, 0], [0, 225, 0.5, 2.8, 1], [0, -52, 0.5, 2.6, 3], [0, -90, 0.5, 2.6, 1], [0, 250, 0.5, 2.7, 4],
  [1, 100, 0.3, 2.0, 0], [1, 64, 0.3, 2.1, 4], [1, -25, 0.5, 2.0, 2], [1, 135, 0.3, 2.2, 1], [1, 176, 0.5, 2.4, 2], [1, -10, 0.5, 2.3, 0], [1, 205, 0.5, 2.5, 0], [1, -40, 0.5, 2.5, 1], [1, 240, 0.5, 2.4, 3], [1, -62, 0.5, 2.4, 4], [2, 84, 0.5, 1.7, 1], [2, 140, 0.5, 1.8, 4], [2, -5, 0.5, 1.9, 0], [2, 190, 0.5, 2.0, 1], [2, -60, 0.5, 2.1, 2], [2, 235, 0.5, 2.0, 0]]) hillTree(k, d, u, h, c, 0.15);
for (const [k, d, u, h] of [[0, 62, 0.2, 3.3], [0, 138, 0.2, 3.2], [1, 4, 0.75, 3.0], [1, 190, 0.5, 2.9], [2, -28, 0.5, 2.5], [2, 129, 0.25, 2.4]]) onHill(k, d, u, K.poplar(rnd, h), K.flame(C.teal, C.sea), { cross: true, yaw: 0.4 + YAW, sway: 0.7 }, 0.18);
for (const [k, degs, u] of [[0, [118, 111, 88, 81, 57, 51, 29, 20.3, 144, 150], 0.95], [1, [132, 105, 98, 64, 9, 33, 28], 0.95], [2, [95, 80, 47, 36, 125, 140], 0.95]]) for (const d of degs) { const w = between(0.8, 1.2), c = pick([[C.teal, C.coral], [C.sea, C.cream], [C.olive, C.butter]]); onHill(k, d, u, K.bush(rnd, w, w * 0.55, 5), K.bushPrint(...c), { sway: 0.3 }, 0.24); }
for (const [k, d] of [[0, 112], [0, 60], [0, 25], [1, 100], [1, 67.2], [2, 85]]) { const [p, q] = K.lampPost(), h = onHill(k, d, 0.92, p, q, {}, 0.22); H.glowing(h.group); }
for (const [k, d, w] of [[0, 91, 3.0], [1, 99, 2.4]]) onHill(k, d, 0.97, ...K.bunting(w), { sway: 0.4 }, 0.3);
for (const [k, d] of [[0, 47], [0, 137], [1, 73.5], [1, 110]]) onHill(k, d, 0.98, ...K.fence(), { scale: 0.62 }, 0.26);
[[0, 109, C.coral, C.mustard], [0, 82, C.navy, C.cream], [0, 66, C.mustard, C.plum], [0, 34, C.plum, C.coral], [1, 92.5, C.coral, C.cream], [1, 55.6, C.navy, C.mustard], [1, 128, C.mustard, C.navy], [2, 74.5, C.coral, C.navy], [2, 98, C.plum, C.mustard], [0, 121, C.sea, C.coral]].forEach(([k, d, a, b], i) => onHill(k, d, 0.93, ...K.person(a, b, i % 3 !== 1), { scale: 1.12, sway: 0.5 }, 0.36));
for (const [k, d, y] of [[0, 112, 1.7], [0, 60, 1.7], [0, 25, 1.7], [1, 82, 1.6], [2, 85, 1.5]]) { H.lamp(0, 2, 0, 0.9, 7); lampsOn.push([k, ...spot(k, d, 1.02), y]); }

// ---- the meadow: it folds up around the hill, and later ahead of it ------------------------------------------------
const taken = [], clear = (x, z, r) => taken.every(([a, b, q]) => Math.hypot(x - a, z - b) > q + r), nearLane = (x, z, r) => [...lane, ...lane2].some(([a, b]) => Math.hypot(x - a, z - b) < 1.3 + r);
const inHill = (u, v, m) => (u / (14.6 + m)) ** 2 + (v / (11.3 + m)) ** 2 < 1;
const riseAt = (u, v) => { const d = Math.hypot(Math.max(0, Math.abs(u) - 12), Math.max(0, Math.abs(v) - 9)); return u > 27 ? Math.min(10.5, Math.max(1.7, when((u - 27) * 0.72))) : 0.25 + d * 0.052 + rnd() * 0.18; };
const APART = { 3: [-0.42, 0.35], 10: [-0.54, -0.09], 14: [0.54, 0.09], 25: [0.52, -0.13], 26: [-0.52, 0.13], 34: [0.01, -0.48], 44: [-0.5, -0.23], 49: [0.5, 0.23], 75: [0.02, 0.1], 77: [-0.51, 0.15], 78: [0.49, -0.25], 91: [-0.01, 0.48], 111: [0.48, 0.27], 112: [-0.48, -0.27], 116: [0.52, 0.17], 118: [-0.52, -0.17], 121: [0.28, -0.13], 122: [-0.41, -0.25], 131: [0.41, -0.23], 132: [-0.45, 0.35], 134: [-0.5, 0.19], 135: [0.54, -0.31], 137: [-0.3, 0.16], 139: [0.3, -0.16], 144: [0.28, -0.12], 145: [-0.28, 0.12], 155: [0.44, -0.14], 156: [0.33, -0.01], 158: [-0.33, 0.01], 160: [-0.44, 0.14], 164: [0.48, -0.06], 168: [-0.48, 0.06], 169: [0.55, 0.04], 171: [-0.55, -0.04], 173: [0.38, 0.09], 175: [-0.38, -0.09], 177: [0.48, 0.26], 178: [-0.44, -0.33], 180: [-0.48, -0.26], 182: [0.13, 0.38], 183: [0.47, 0.28], 186: [-0.47, -0.28], 188: [0.3, -0.33], 223: [-0.55, 0.03], 224: [0.55, -0.03], 238: [-0.26, -0.34], 240: [0.26, 0.34], 245: [-0.32, -0.07], 251: [0.76, 0.4], 254: [-0.3, 0.33], 264: [-0.48, 0.27], 265: [0.48, -0.27], 268: [-0.41, 0.24], 272: [0.41, -0.24], 294: [0.53, 0.15], 295: [-0.53, -0.15], 297: [-0.27, 0.12], 298: [0.27, -0.12], 333: [0.3, -0.04], 337: [-0.3, 0.04], 340: [0.51, -0.2], 343: [0.47, -0.09], 345: [-0.47, 0.09], 348: [0.29, -0.09], 359: [-0.51, -0.18], 366: [0.51, 0.18], 400: [-0.1, -0.36], 404: [-0.22, 0.27], 407: [0.51, 0.12], 409: [-0.51, -0.12], 426: [0.41, 0.32], 427: [0.43, 0.35], 428: [-0.43, -0.35], 429: [-0.41, -0.32], 439: [-0.36, -0.03], 443: [-1.0, -0.5], 445: [0.36, 0.03], 466: [0.41, 0.37], 467: [-0.41, -0.37], 488: [-0.41, 0.33], 490: [-0.24, 0.18], 491: [0.24, -0.18], 497: [-0.42, -0.36], 500: [0.42, 0.36], 529: [-0.27, -0.23], 532: [0.27, 0.23], 578: [-0.28, 0.26], 581: [0.28, -0.26], 602: [0.4, 0.38], 605: [-0.4, -0.38], 654: [0.19, 0.21], 736: [-0.51, 0.2], 737: [0.32, 0.09], 738: [-0.29, 0.09], 752: [0.41, -0.33], 759: [-0.05, 0.55], 762: [0.42, -0.35], 786: [-0.19, -0.21], 827: [0.05, -0.55] };   // meadow pieces moved a little so that no two cards cut through each other
let nth = 0; const put = (x, z, pts, paint, o = {}) => { const [dx, dz] = APART[nth++] || [0, 0]; return up(H.popup(pts, paint, { x: x + dx, z: z + dz, ...o }), riseAt(along(x, z), across(x, z))); };
const FOOT = (v) => Math.abs(v) > 4.6 && Math.abs(v) < 9.9;
{ const [x, z] = lane[Math.floor(lane.length * 0.62)]; put(x + 1.9, z + 0.4, ...K.signpost(), { scale: 1.15 }); taken.push([x + 2, z, 1.6]); }
[[-13, 13.6], [-10.2, 15.4], [-17, 14.2], [17, 13.6], [20.4, 14.8], [38, 14.4], [34.6, 13.2]].forEach(([u, v], i) => { const [x, z] = world(u, v); put(x, z, ...K.sheep(), { scale: 1.75 + (i % 3) * 0.16 }); taken.push([x, z, 1.5]); });
const BLOOM = [C.coral, C.cream, C.mustard, '#d98592'], INK = [[C.teal, C.coral], [C.sea, C.cream], [C.olive, C.butter], [C.plum, C.rose]];
const small = { bush: (x, z, q) => { const w = between(2.9, 4.0) * q; put(x, z, K.bush(rnd, w, w * 0.52), K.bushPrint(...pick(INK)), { sway: 0.4 }); }, rock: (x, z, q) => { const w = between(2.2, 3.2) * q; put(x, z, K.bush(rnd, w, w * 0.62, 4), K.rockPrint, {}); },
  flowers: (x, z, q) => put(x, z, ...K.flowers(rnd, 1, pick(BLOOM), pick([C.mustard, C.plum])), { scale: between(1.9, 2.7) * q, sway: 0.8 }), grass: (x, z, q) => put(x, z, ...K.grass(rnd, 1, 1, pick([C.sea, C.olive, C.teal])), { scale: between(1.8, 2.5) * q, sway: 0.9 }) };
const tree = (x, z, h = between(4.8, 7)) => { const k = rnd(); if (k < 0.55) put(x, z, K.roundTree(rnd, h), K.crown(...pick(leafy)), { cross: true, sway: 0.7 }); else if (k < 0.78) put(x, z, K.poplar(rnd, h * 1.35), K.flame(C.teal, C.sea), { cross: true, sway: 0.8 }); else put(x, z, K.fir(rnd, h * 1.15), K.firPrint(C.fir), { cross: true, sway: 0.4 }); };
const ok = (x, z, r) => { const u = along(x, z), v = across(x, z); return u > -48 && u < 72 && !inHill(u, v, 0.6 + r) && !nearLane(x, z, r * 0.8) && !(u > 0 && (r > 1 ? u < 43 && Math.abs(v) < 12.2 : u < 31 && Math.abs(v) < 9.4)) && clear(x, z, r); };
const clump = (cx, cz, grove) => { // a tight group of different pieces, tall at the back
  const n = grove ? 2 + Math.floor(rnd() * 2) : 0; for (let i = 0; i < n; i++) { const x = cx + (i - (n - 1) / 2) * 3.3 + between(-0.5, 0.5), z = cz - 1.6 - (i % 2) * 1.7; if (ok(x, z, 1.3)) { taken.push([x, z, 1.3]); tree(x, z); } }
  const kinds = ['bush', 'flowers', 'grass', 'rock', 'flowers', 'bush'].sort(() => rnd() - 0.5).slice(0, 4 + Math.floor(rnd() * 2)); kinds.forEach((k, i) => { const a = i / kinds.length * 6.283 + rnd() * 0.6, q = i ? between(1.5, 2.6) : 0, x = cx + Math.cos(a) * q * 1.25, z = cz + 0.4 + Math.sin(a) * q * 0.8; if (ok(x, z, 0.75)) { taken.push([x, z, 0.75]); small[k](x, z, 1); } }); };
for (let j = 0, z = -46; z < 26; z += 5.2, j++) for (let x = -46 + (j % 2) * 3.2; x < 62; x += 6.6) { const X = x + between(-1.5, 1.5), Z = z + between(-1.2, 1.2), u = along(X, Z), v = across(X, Z), front = v > 0 && v < 24 && u > -20 && u < 56; if (rnd() < 0.86) clump(X, Z, !front && rnd() < 0.72); }
for (let z = -26; z < 26; z += 2.9) for (let x = -36; x < 56; x += 2.9) { const X = x + between(-1.2, 1.2), Z = z + between(-1.2, 1.2), v = across(X, Z); if (rnd() < (v > 0 ? 0.72 : 0.5) && ok(X, Z, 0.7)) { taken.push([X, Z, 0.7]); small[pick(['flowers', 'grass', 'flowers', 'bush'])](X, Z, between(0.6, 0.85)); } }
// under the walk: low flowers where no foot falls, and a tended border along its near side
for (let u = 15; u < 56; u += 2.3) { for (const v of [between(-3, -1), between(1, 3)]) { const [x, z] = world(u + between(-0.6, 0.6), v); if (!nearLane(x, z, 0.3) && clear(x, z, 0.9)) { taken.push([x, z, 0.8]); const k = Math.sign(v) * (3.4 + 0.2 * Math.abs(v)) - v; small[rnd() < 0.7 ? 'flowers' : 'grass'](x + NRM[0] * k, z + NRM[1] * k, 0.62); } } }
// big near pieces along the bottom of the frame
for (const [u, v, h] of [[-27, 19, 7], [13, 19.5, 5.6], [31, 18.5, 6], [48, 19, 6.4]]) { const [x, z] = world(u, v); tree(x, z, h); }
// far hills: nested sails along the top of the frame
for (const [x, z, s] of [[-40, -56.5, 1.1], [-16, -58, 1.3], [12, -58, 1.15], [38, -58, 1.3], [62, -56, 1.1], [30, -66, 1.5], [-34, -68, 1.5], [0, -72, 1.6], [66, -64, 1.5], [-58, -44, 1.2], [-70, -60, 1.6], [-52, -74, 1.8], [84, -50, 1.4]]) {
  const cols = [C.navy, mix(C.navy, C.sea, 0.45), C.sea, mix(C.sea, C.lawnLt, 0.4)];
  H.stack(x, z, cols.map((c, i) => ({ pts: P2.shape.hill(rnd, { w: (23 - i * 2.5) * s, h: (11 - i * 2.2) * s, bumps: 2 }), paint: K.hillPrint(c), d: i * 1.6, dx: (i % 2 ? 1 : -1) * i })), { yaw: 0.05, res: 0.55 }).forEach((h, i) => up(h, 0.5 + i * 0.1 + rnd() * 0.3)); }

for (const [h, t] of film) H.cue(t, () => H.fold(h));
hill.steps.forEach((s, k) => H.cue(T.rise[k], () => s.spring.set(1)));

// ---- weather and birds -----------------------------------------------------------------------------------------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 12, wind: [0.9, 0.3] });
if (STAGE === 'film') life.fallers({ count: 46, cut: 'petal', colors: ['#f3d9d2', '#e9a9a4', C.cream, C.butter], size: [0.09, 0.14], land: 6 });
life.group.traverse((o) => { if (o.isMesh) o.castShadow = false; });
const birds = Array.from({ length: 9 }, (_, i) => { const g = new THREE.Group(), wing = [[0, -0.16], [0.5, -0.1], [1.25, 0.05], [0.7, 0.2], [0, 0.22]]; const mk = (s) => { const m = makeCard(s > 0 ? wing : wing.map(([x, y]) => [-x, y]).reverse(), { paint: (P) => { P.gradient(C.cream, shade(C.cream, -0.12)); P.layer((q) => { q.fillStyle = i % 3 ? C.navy : C.coral; D.ell(q, s * 1.1, 0.06, 0.34, 0.2); }, C.navy, {}); }, paper: H.paper, seed: 800 + i, thickness: 0.05, edgeWidth: 0.03, pxPerUnit: 60, contact: null, back: 'mirror', folds: ['left', 'right'] }); m.rotation.x = -Math.PI / 2; const pv = new THREE.Group(); pv.add(m); g.add(pv); return pv; };
  const L = mk(-1), R = mk(1), b = makeCard([[-0.12, -0.5], [0.12, -0.5], [0.16, 0.35], [0, 0.72], [-0.16, 0.35]], { paint: (P) => P.gradient(C.cream, shade(C.cream, -0.15)), paper: H.paper, seed: 820 + i, thickness: 0.06, edgeWidth: 0.03, pxPerUnit: 60, contact: null, folds: [] }); b.rotation.x = -Math.PI / 2; b.position.y = 0.03; g.add(b); H.scene.add(g); return { g, L, R, a: i * 0.7 + 0.4, r: 5 + (i * 37 % 10) * 0.55, h: 13 + (i * 53 % 7) * 0.7, w: 1 + (i % 4) * 0.12, ph: i * 1.3 }; });
// chimney smoke: paper discs that ride up from each chimney
const puffs = chimneys.flatMap((top, c) => Array.from({ length: 3 }, (_, i) => { const m = makeCard(Array.from({ length: 16 }, (_, k) => [Math.cos(k / 16 * 6.283) * 0.5, Math.sin(k / 16 * 6.283) * 0.5]), { paint: (P) => { P.gradient('#e9ddd0', '#c9bdb6'); P.draw((g) => { g.strokeStyle = rgba('#a89c90', 0.6); g.lineWidth = 0.05; g.beginPath(); for (let a = 0; a < 9; a += 0.25) { const r = 0.05 + a * 0.042; a ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(r, 0); } g.stroke(); }); }, paper: H.paper, seed: 900 + c * 9 + i, thickness: 0.04, edgeWidth: 0.02, pxPerUnit: 60, contact: null, folds: [] }); m.visible = false; H.scene.add(m); return { m, top, ph: i / 3 + c * 0.13, from: new THREE.Vector3() }; }));

if (Q.get('hide')) for (const k of Q.get('hide').split(',')) { if (k === 'life') life.group.visible = false; if (k === 'birds') birds.forEach((b) => { b.g.scale.setScalar(0.0001); }); if (k === 'puffs') puffs.forEach((p) => { H.scene.remove(p.m); }); }
// ---- direction: the hill's state and the camera are functions of time -----------------------------------------------
const state = (t) => { const s = travel(t), [x, z] = world(s, 0), yawT = 0;
  return { x, z, yaw: YAW + yawT, s, gait: sm(T.walk - 0.1, T.walk + 1.1, t), front: 0.76 * sm(3.9, 4.8, t) + 0.24 * sm(5.75, 6.75, t), rear: sm(6.0, 7.05, t), neck: sm(4.3, 5.36, t), lid: sm(5.1, 5.44, t) * (1 - 1.0 * (sm(8.6, 8.7, t) - sm(8.78, 8.92, t))),
    look: -0.3 * sm(4.4, 5.3, t) + 0.12 * sm(5.9, 7.4, t) + 0.1 * Math.sin(t * 0.9) * sm(6.5, 8, t), nod: 0.1 * sm(4.9, 5.3, t) + 0.05 * Math.sin(travel(t) * 1.16) * sm(6.7, 8, t) - 0.12 * sm(6, 7, t) }; };
const keysA = { az: [-24, 6], pitch: [50, 38], dist: [47, 55] };
const lerp = (a, b, k) => a + (b - a) * k, headAt = new THREE.Vector3();
const place = (ctx, tgt, az, pitch, dist, focus = tgt) => { const a = az * Math.PI / 180, p = pitch * Math.PI / 180; ctx.target.set(...tgt); ctx.camera.position.set(tgt[0] + Math.sin(a) * Math.cos(p) * dist, tgt[1] + Math.sin(p) * dist, tgt[2] + Math.cos(a) * Math.cos(p) * dist); ctx.camera.lookAt(ctx.target); ctx.setFocus(...focus); ctx.fitShadow(ctx.lights, new THREE.Vector3(tgt[0], 0, tgt[2])); };
const lens = (ctx, focusBand, ramp, maxBlur) => Object.assign(ctx.post.o, { focusBand, ramp, maxBlur });
const wv = new THREE.Vector3();
H.setCameraController((clock, dt, ctx) => {
  const t = clock < T.cutB + LATE ? Math.min(clock, 4.2) + 0 : clock - LATE, tc = clock < T.cutB + LATE ? clock : t;   // tc drives what never stops: sails, smoke, the camera's drift
  const o = state(clock < T.cutB + LATE ? Math.min(t, 3.95) : t); hill.pose(o); hill.track.updateMatrixWorld(true); sails.rotation.z = -tc * 0.75;
  const k = sm(2.2, 10.4, t);
  if (STAGE === 'film') H.mixMood('predawn', 'sunrise', k); else { H.mixMood('bench'); if (STAGE === 'card') Object.assign(ctx.post.o, { exposure: 0.62, contrast: 1.3 }); }
  lampsOn.forEach(([d, x, z, , y], i) => { const P = H.lampLights[i]; if (P) { wv.set(x, y, z); decks[d].localToWorld(wv); P.position.copy(wv); P.intensity *= sm(T1(d) + 0.4, T1(d) + 0.9, t); } });
  puffs.forEach((p) => { const age = ((tc * 0.34 + p.ph) % 1), on = tc > 3 && STAGE === 'film'; p.m.visible = on && age > 0.03; if (!on) return; p.top.getWorldPosition(wv); const [vx] = [o.gait * V]; p.m.position.set(wv.x - age * (1.0 + vx * 1.6) * DIR[0] + Math.sin(age * 7 + p.ph * 9) * 0.2, wv.y + age * 2.5, wv.z - age * vx * 1.6 * DIR[1]); p.m.rotation.set(-0.5, 0, t * 0.6 + p.ph * 9); p.m.scale.setScalar(0.22 + 0.5 * Math.min(1, age * 2.2) * (age > 0.86 ? (1 - age) / 0.14 : 1)); });
  birds.forEach((b, i) => { const f = sm(4.2, 4.5, t), a = b.a - t * 0.62 * b.w, r = b.r + 3, wide = (1 - sm(5.2, 6.6, t)) * Math.max(0, 13.7 - r), bx = o.x + Math.cos(a) * (r * 1.5 + wide), bz = o.z + Math.sin(a) * (r + wide); b.g.visible = f > 0 && clock > T.cutB + LATE; b.g.position.set(bx, lerp(5, b.h + 3.4, sm(4.2, 6.4, t)) + Math.sin(t * 1.3 + b.ph) * 0.5, bz); b.g.rotation.set(0, Math.atan2(Math.sin(a) * 1.5, -Math.cos(a)) + 0, 0); const w = Math.sin(t * 11 + b.ph) * 0.62 + 0.18; b.R.rotation.z = w; b.L.rotation.z = -w; });
  if (clock < T.cutB + LATE) { const e = sm(-0.9, 4.3 + LATE * 1.15, clock); place(ctx, [AT[0] + lerp(-3.6, -2.4, e), lerp(1.0, 5.4, e), AT[1] + lerp(1, 0, e)], lerp(-24, 8, e), lerp(52, 37, e), lerp(47, 53, e)); lens(ctx, 0.46, 0.42, 13); }
  else if (t < T.cutC) { const e = sm(3.4, 6.3, t); const hx = AT[0] + DIR[0] * 16.6, hz = AT[1] + DIR[1] * 16.6; place(ctx, [hx - 0.6 + e * 0.6, lerp(3.7, 5.3, e), hz + 1.2], lerp(30, 20, e), lerp(22, 18, e), lerp(35, 28, e), [hx + 1, 4.6, hz + 1.6]); lens(ctx, 0.5, 0.5, 13); }
  else { const e = sm(5.2, 11.4, t), lag = sm(5.9, 7.6, t); place(ctx, [o.x + DIR[0] * lerp(3.5, 4.6, e), lerp(6.5, 6.3, e), o.z + DIR[1] * 3], lerp(24, -9, e), lerp(27, 31, e), lerp(58, 60, e)); lens(ctx, 0.62, 0.45, 12); }
  ctx.post.apply();
});
H.onStep((t, dt) => { hill.steps.forEach((s) => s.spring.step(dt)); life.update(dt, H.target); });
H.onRestart(() => { hill.steps.forEach((s) => s.spring.reset(STAGE === 'film' ? 0 : 1)); life.reset(H.target); });
{ let bad = 0; H.scene.traverse((m) => { const n = m.geometry?.attributes?.normal; if (!n || m.isInstancedMesh) return; let b = 0; for (let i = 0; i < n.count; i++) { const l = Math.hypot(n.getX(i), n.getY(i), n.getZ(i)); if (!(l > 0.5)) { n.setXYZ(i, 0, 0, 1); b++; } } if (b) { n.needsUpdate = true; bad++; } }); if (bad) console.log('normals repaired on', bad, 'cards'); }
H.start();
if (STAGE === 'card') { const tex = H.paper.map.clone(); tex.repeat.set(0.2, 0.2); tex.needsUpdate = true;   // the same pieces before any ink
  H.scene.traverse((m) => { if (!m.isMesh || m.isInstancedMesh) return; for (const q of [].concat(m.material)) { if (q.map) q.map = tex; q.color?.set('#f7f2e8'); if (q.emissiveMap) q.emissive.set('#000'); q.needsUpdate = true; } }); }
window.__film = { T, H, hill, birds, sails, puffs, get puts() { return nth; } };
