import { Scene, Renderer, RT, vol, raw, SQ, LIFT, clamp, lerp, seg, ease, rng } from './engine.mjs';
import { readFileSync } from 'node:fs';
const LB = JSON.parse(readFileSync('bin/labels.json'));
const WARM = [1, .66, .3], LAMPC = [1, .78, .46], HEAD = [1, .92, .72], PI = Math.PI, dr = PI / 180;
const NIGHT = { moonDir: norm([-.62, .30, .74]), moon: [.30, .38, .60], ambient: [.13, .165, .32] };
function norm(v) { const l = Math.hypot(...v); return v.map((x) => x / l); }

// the tram's own lights, carried with it
function tramLights(x, y, rot, on, head = 1) {
  const c = Math.cos(rot), s = Math.sin(rot), at = (u, v) => [x + c * u - s * v, y + s * u + c * v], L = [];
  for (const v of [-38, -14, 10, 32]) for (const u of [-24, 24]) { const [a, b] = at(u, v); L.push({ x: a, y: b, z: 32, k: .62 * on, r: 58, s: 20, col: WARM }); }
  const [tx, ty] = at(0, -62); L.push({ x: tx, y: ty, z: 24, k: .9 * on, r: 44, s: 14, col: [1, .22, .14] });
  const [hx, hy] = at(0, 44), d = norm([-s, c, -.13]);
  L.push({ x: hx, y: hy, z: 36, k: 2.5 * on * head, r: 210, s: 80, col: HEAD, dir: d, c0: .965, c1: .87, sh: 1, ex: 3, vol: .12 });
  const [fx, fy] = at(0, 82); L.push({ x: fx, y: fy, z: 30, k: 1.0 * on * head, r: 54, s: 24, col: HEAD, wrap: 1 });
  return L;
}
const lampLight = (x, y, z = 36, k = 2.1, r = 92) => ({ x, y, z, k, r, s: 30, col: LAMPC, sh: 1, ex: 7 });
function wallLights(o, k = .8) { // spill from lit windows, one per wall face
  const { w, l } = o.vol, c = Math.cos(o.rot), s = Math.sin(o.rot), P = []; for (const [u, v] of [[-(w / 2 + 7), -l / 5], [-(w / 2 + 7), l / 5], [w / 2 + 7, -l / 5], [w / 2 + 7, l / 5], [0, l / 2 + 7], [0, -l / 2 - 7]]) P.push({ x: o.x + c * u - s * v, y: o.y + s * u + c * v, z: 27, k, r: 46, s: 17, col: WARM }); return P;
}
function snowfall(R, sc, t, n, box, lights, seed, wind = [7, 3]) {
  const r = rng(seed), [x0, x1, y0, y1, zt] = box;
  for (let i = 0; i < n; i++) {
    const a = r(), b = r(), c = r(), sp = 15 + r() * 14, ph = r() * 6.28; let z = zt - ((c * zt + sp * t) % zt); let x = x0 + ((a * (x1 - x0) + wind[0] * t + 2.4 * Math.sin(t * 1.5 + ph) + 1e4 * (x1 - x0)) % (x1 - x0)), y = y0 + ((b * (y1 - y0) + wind[1] * t + 1e4 * (y1 - y0)) % (y1 - y0));
    if (z < 13) continue; let q = 0; for (const l of lights) { const dx = x - l.x, dy = y - l.y, dz = z - l.z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > l.r * l.r) continue; let k = l.k * (1 - d2 / l.r / l.r) ** 2 / (1 + d2 / 500); if (l.dir) { const d = Math.sqrt(d2); k = l.k * .5 * (1 - d / l.r) * RT.smoothstep(((dx * l.dir[0] + dy * l.dir[1] + dz * l.dir[2]) / d - l.c1) / (l.c0 - l.c1)); } q += k; }
    q = Math.min(1, q); R.speck(x, y, z, [150 + 105 * q, 172 + 72 * q, 224 - 14 * q], .5 + .5 * q);
  }
}
// ---------------------------------------------------------------- the yard: the tram on a turning deck
let yard; function getYard() {
  if (yard) return yard; const s = new Scene(420, 128); const add = (...a) => s.add(...a); add('yard', 0, 0, 0, 0);
  const P = [[-118, -78, 3], [-140, -104, 1], [-30, -128, 2], [-8, -112, 1], [18, -134, 3], [-150, -52, 2], [142, -58, 1], [158, -92, 3], [-172, -128, 3], [48, -170, 1], [-60, -170, 3], [-175, -70, 1], [-20, -178, 3], [150, 60, 2], [-160, 66, 1], [-138, 92, 2]];
  P.forEach(([x, y, k], i) => add('pine' + k, x, y, i * 1.1)); s.houses = [add('inn', 112, -128, -.72), add('house1', -92, -148, .62)];
  s.lamps = [[-83, -47], [84, -40], [-78, 62], [86, 58]]; s.lamps.forEach(([x, y]) => add('lamp', x, y, 0, 12, false)); add('snowman', 98, 14, .9);
  s.lights = [...s.lamps.map(([x, y]) => lampLight(x, y)), ...s.houses.flatMap((h) => wallLights(h))]; return yard = s;
}
const small = new Renderer(324, 184), big = new Renderer(640, 360);
// turn: tram angle; on: lights 0..1; puff: seconds since the stack landed
export function yardShot(t, turn, { on = 1, puff = -1, drop = 0, clock = t, fade = 1 } = {}) {
  const s = getYard(), R = small, deck = { vol: vol('deck'), x: 0, y: 0, z: 0, rot: turn, block: true }, tram = { vol: vol('tram'), x: 0, y: 0, z: 14 + drop, rot: turn };
  const L = [...s.lights.map((l) => ({ ...l, k: l.k * (.06 + .94 * on) })), ...tramLights(0, 0, turn, on)];
  const env = { ...NIGHT, on, back: [9, 12, 28], bloom: [2, 7, .34, .3], vig: .42, fade }; const cam = { yaw: 0, ox: 162, oy: 126, cx: 0, cy: 0 };
  // houses and lamps stay lit while the tram is dark: only the tram fades
  R.render(s, cam, [deck, tram], L, env);
  snowfall(R, s, clock, 150, [-170, 170, -200, 95, 130], L, 3);
  if (puff >= 0 && puff < 1.3) { const r = rng(9), c = Math.cos(turn), q = Math.sin(turn); for (let i = 0; i < 620; i++) { const side = r() * 4 | 0, a = r() * 2 - 1, v = 26 + r() * 62, up = 10 + r() * 34, life = .45 + r() * .8, p = puff / life; if (p > 1) { r(); continue; } const e = 1 - (1 - p) ** 2.2; let u = side < 2 ? (side ? 1 : -1) * 18 : a * 17, w = side < 2 ? a * 50 : (side == 2 ? 1 : -1) * 54; const du = side < 2 ? Math.sign(u) : a * .5, dw = side < 2 ? a * .4 : Math.sign(w); u += du * v * e * life; w += dw * v * e * life; const z = 14 + up * p * life * 2 * (1 - p) + r() * 2; const X = c * u - q * w, Y = q * u + c * w; const cc = 190 + 50 * r(); for (const [ax, az] of p < .35 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : p < .7 ? [[0, 0], [1, 0]] : [[0, 0]]) R.speck(X + ax, Y, z + az, [cc * .86, cc * .94, 250], .9 - .5 * p); } }
  R.finish(env); return up2(R.out, 320, 180);
}
const up2buf = new Uint8Array(640 * 360 * 3);
function up2(a, w, h) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((y + 2) * 324 + x + 2) * 3; for (const [p, q] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const o = ((y * 2 + q) * 640 + x * 2 + p) * 3; up2buf[o] = a[i]; up2buf[o + 1] = a[i + 1]; up2buf[o + 2] = a[i + 2]; } } return up2buf; }

// ---------------------------------------------------------------- the town: everything in it is a slice stack
let town; const RING = 150; function getTown() {
  if (town) return town; const s = new Scene(470, 128), add = (...a) => s.add(...a); add('town', 0, 0, 0, 0);
  s.houses = [add('inn', -72, -46, .95), add('house1', 74, -50, -.85), add('house3', 82, 38, -1.95), add('house2', -78, 44, 1.75), add('house2', 2, -92, .1)];
  s.tower = add('tower', 0, -26, 0); add('bigtree', 6, 48, 0);
  const pol = (a, r) => [r * Math.cos(a * dr), r * Math.sin(a * dr)];
  s.wires = []; for (const a of [12, 60, 108, 156, 204, 252, 300, 348]) { const [x, y] = pol(a, 167); add('pole', x, y, a * dr - PI / 2); }
  for (let a = 0; a < 360; a += .3) { const sag = Math.sin(((a - 12 + 360) % 48) / 48 * PI) * 2.2, [x, y] = pol(a, RING); s.wires.push([x, y, 75 - sag, [44, 48, 74]]); }
  s.lamps = [pol(36, 184), pol(84, 186), pol(132, 185), pol(180, 186), pol(228, 185), pol(276, 185), pol(324, 186), [-32, 30], [38, 12], [34, -52], [-38, -8 - 60]]; s.lamps.forEach(([x, y]) => add('lamp', x, y, 0, 12, false));
  const pn = [[196, 200, 3], [204, 188, 1], [211, 206, 2], [219, 198, 3], [236, 200, 1], [244, 190, 3], [251, 205, 2], [262, 198, 3], [270, 206, 1], [284, 201, 3], [292, 189, 1], [301, 204, 3], [312, 196, 2], [334, 198, 3], [343, 206, 1], [2, 198, 3], [20, 203, 1], [28, 192, 2], [166, 200, 1], [172, 206, 2], [150, 196, 3], [188, 204, 2], [54, 205, 2], [116, 204, 2], [122, 192, 1]];
  pn.forEach(([a, r, k], i) => add('pine' + k, ...pol(a, r), i)); add('snowman', ...pol(98, 200), .1); add('pine2', 40, 74, 0); add('pine2', -40, 78, 0);
  s.lights = [...s.lamps.map(([x, y]) => lampLight(x, y, 36, 1.7, 76)), ...s.houses.flatMap((h) => wallLights(h, .75)),
    { x: 6, y: 78, z: 34, k: 1.1, r: 66, s: 26, col: [1, .7, .42] }, { x: 34, y: 60, z: 40, k: .7, r: 50, s: 20, col: [.5, .85, 1] }, { x: -24, y: 58, z: 40, k: .7, r: 50, s: 20, col: [1, .45, .35] }, { x: 0, y: 2, z: 62, k: .8, r: 60, s: 22, col: LAMPC }];
  return town = s;
}
const glint = (t) => { const k = t % 1.27; return k < .05 || (k > .1 && k < .16) ? 1 : 0; };
export function townShot(t, yaw, psi, { fade = 1, oy = 206, clock = t } = {}) {
  const s = getTown(), R = big, x = RING * Math.cos(psi), y = RING * Math.sin(psi), tram = { vol: vol('tram'), x, y, z: 13, rot: psi };
  const sp = glint(clock), ca = Math.cos(psi), sa = Math.sin(psi), bx = x + sa * 3, by = y - ca * 3;
  const L = [...s.lights, ...tramLights(x, y, psi, 1)]; if (sp) L.push({ x: bx, y: by, z: 78, k: 4.5, r: 120, s: 40, col: [.55, .78, 1] });
  const env = { ...NIGHT, on: 1, back: [9, 11, 24], bloom: [2, 9, .3, .34], vig: .3, fade, lines: s.wires };
  R.render(s, { yaw, ox: 320, oy, cx: 0, cy: 0 }, [tram], L, env);
  // plough spray: thrown off both blades, falls back in an arc
  const r = rng(77); for (let i = 0; i < 420; i++) { const life = .5 + r() * .55, ph = r(), age = ((clock / life + ph) % 1) * life, born = psi - age * townShot.w, side = r() < .5 ? -1 : 1, v = 14 + r() * 30, up = 16 + r() * 30, j = r() * 14, ff = r(); const c = Math.cos(born), q = Math.sin(born), u = side * (15 + v * age + ff * 3), w = 40 + j; const z = 15 + up * age - 48 * age * age + ff * 5; if (z < 13) continue; const X = RING * c + c * u - q * w, Y = RING * q + q * u + c * w; const g = 205 + 50 * ff; R.speck(X, Y, z, [g * .9, g * .96, 255], .92 - .5 * age / life); if (age < .3) R.speck(X + 1, Y, z, [g * .8, g * .9, 245], .8); }
  if (sp) { const q = rng(Math.floor(clock * 30)); for (let i = 0; i < 26; i++) { const a = q() * 6.28, d = q() * 9; R.speck(bx + Math.cos(a) * d, by + Math.sin(a) * d, 76 + q() * 6 - d * .4, [215, 240, 255], 1, 2.2); } }
  snowfall(R, s, clock, 480, [-250, 250, -250, 250, 170], L, 5); R.finish(env); return R.out;
}
townShot.w = .62; // tram speed round the ring, radians a second

// ---------------------------------------------------------------- the sheet and the slices
const W = 640, H = 360, dbuf = new Uint8Array(W * H * 3), PAL = { bg: [15, 17, 34], cell: [30, 35, 62], cellHi: [44, 51, 86], ink: [236, 235, 232], mute: [142, 154, 196], hot: [255, 200, 58] };
const view = (n) => { const r = raw('view_' + n); return r; };
function px(x, y, c, a = 1) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 3; for (let k = 0; k < 3; k++) dbuf[i + k] = lerp(dbuf[i + k], c[k], a); }
function rect(x, y, w, h, c, a = 1) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c, a); }
export function text(buf, id, x, y, col, a, shadow = true) { const l = LB[id]; const put = (X, Y, c, al) => { if (X < 0 || Y < 0 || X >= W || Y >= H) return; const i = (Y * W + X) * 3; for (let k = 0; k < 3; k++) buf[i + k] = lerp(buf[i + k], c[k], al); }; if (a <= 0) return; if (shadow) for (const p of l.px) put(x + p % l.w + 1, y - l.base + (p / l.w | 0) + 1, [8, 9, 20], a); for (const p of l.px) put(x + p % l.w, y - l.base + (p / l.w | 0), col, a); }
export function plate(buf, id, x, y, a) { // caption on a dark plate, one line, held still
  const w = LB[id].w + 24, x0 = x - 12, y0 = y - 24, h = 33; if (a <= 0) return; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const edge = (i < 2 || i >= w - 2) && (j < 2 || j >= h - 2); if (edge) continue; const o = ((y0 + j) * W + x0 + i) * 3, rim = j === 0 || j === h - 1 || i === 0 || i === w - 1; const c = rim ? [58, 68, 112] : [13, 15, 30]; for (let k = 0; k < 3; k++) buf[o + k] = lerp(buf[o + k], c[k], .94 * a); }
}
export const labelW = (id) => LB[id].w;
const VW = { top: [36, 108], side: [108, 62], front: [36, 62], back: [36, 62] };
const ROW = { top: [62, 44], side: [62 + 72 + 30, 136], front: [164 + 216 + 30, 136], back: [410 + 72 + 30, 136] }, GRID = { top: [38, 36], side: [138, 24], front: [138, 172], back: [282, 172] };
let views; function getViews() { if (views) return views; views = {}; for (const n in VW) { const b = new Uint8Array(readFileSync(`bin/view_${n}.rgba`)); views[n] = b; } return views; }
let slabs; const under = []; function getSlabs() { if (slabs) return slabs; const r = raw('tram'); slabs = []; for (let z = 0; z < r.h; z++) { const cut = (im) => { const d = new Uint8Array(r.w * r.l * 4); for (let y = 0; y < r.l; y++) d.set(im.data.subarray((y * im.width + z * r.w) * 4, (y * im.width + (z + 1) * r.w) * 4), y * r.w * 4); return { width: r.w, height: r.l, data: d }; }; slabs.push(RT.decodeStripVolume(cut(r.rgba), { w: r.w, l: r.l, h: 1, name: 's' + z }, { normals: cut(r.nrm), emissive: cut(r.emi) }));
    // the same slice once others lie on it: covered inner cells fall into shade, so the cut edges read as lines
    const a = cut(r.rgba), up = z < r.h - 1 ? (x, y) => r.rgba.data[(y * r.rgba.width + (z + 1) * r.w + x) * 4 + 3] : () => 0, me = (x, y) => x >= 0 && y >= 0 && x < r.w && y < r.l && a.data[(y * r.w + x) * 4 + 3], d2 = a.data.slice(), em = cut(r.emi);
    for (let y = 0; y < r.l; y++) for (let x = 0; x < r.w; x++) if (up(x, y) && me(x - 1, y) && me(x + 1, y) && me(x, y - 1) && me(x, y + 1)) { const i = (y * r.w + x) * 4; d2[i] = 46; d2[i + 1] = 54; d2[i + 2] = 98; em.data[i + 3] = 0; }
    under.push(RT.decodeStripVolume({ width: r.w, height: r.l, data: d2 }, { w: r.w, l: r.l, h: 1, name: 'u' + z }, { normals: cut(r.nrm), emissive: em })); } return slabs; }
const st2 = RT.createStage(W, H), keyL = RT.makeLight([-.45, -.55, .72], SQ, { ambient: 1, emissiveBoost: 1.02 });
/* a = arrival 0..1 of the four views; g = row -> grid 0..1; cut = 0..62 slices already cut; spread; tx = tower x; vout = views leaving 0..1 */
export function sheetShot(t, { a, g, cutAt, spread, tx, by, vout = 0, turn, land = 0, clock = t }) {
  const V = getViews(), B = RT.BAYER4;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = (x - lerp(320, tx, clamp(cutAt(-1)))) / 330, v = (y - 190) / 230, k = clamp(1 - Math.hypot(u, v)), th = (B[(y & 3) << 2 | x & 3] + .5) / 16, q = Math.floor(k * 14 + th * .5) / 14, i = (y * W + x) * 3; dbuf[i] = 13 + q * 15; dbuf[i + 1] = 15 + q * 19; dbuf[i + 2] = 30 + q * 38; }
  const r = rng(21); for (let i = 0; i < 90; i++) { const x = (r() * 700 + clock * 9 + 5e4) % 700 - 30, y = (r() * 380 + clock * (13 + r() * 16)) % 380 - 10, d = r(); px(x, y, [150, 172, 224], .22 + .3 * d); }
  let i = 0; const cutZ = clamp(cutAt(-2), 0, 62);
  for (const n of ['top', 'side', 'front', 'back']) {
    const gg = n === 'top' || n === 'side' ? clamp(g * 1.55) : clamp(g * 1.9 - .9), e = ease.o3(clamp(a * 1.75 - i * .25)), [w, h] = VW[n], x0 = Math.round(lerp(ROW[n][0], GRID[n][0], ease.io(gg)) - ease.i3(vout) * 420), y0 = Math.round(lerp(ROW[n][1], GRID[n][1], ease.io(gg)) + (1 - e) * 26); i++;
    if (e <= 0 || x0 < -240) continue; const p = 9;
    rect(x0 - p, y0 - p, w * 2 + 2 * p, h * 2 + 2 * p, PAL.cell, e); rect(x0 - p, y0 - p, w * 2 + 2 * p, 1, PAL.cellHi, e); rect(x0 - p, y0 - p, 1, h * 2 + 2 * p, PAL.cellHi, e); rect(x0 - p, y0 + h * 2 + p - 1, w * 2 + 2 * p, 1, [18, 21, 42], e); rect(x0 + w * 2 + p - 1, y0 - p, 1, h * 2 + 2 * p, [18, 21, 42], e);
    const b = V[n]; for (let y = 0; y < h; y++) { const z = h - 1 - y, done = n !== 'top' && cutZ > 0 && z < cutZ, hot = n !== 'top' && cutZ > 0 && cutZ < 62 && z === Math.floor(cutZ); for (let x = 0; x < w; x++) { const o = (y * w + x) * 4; if (!b[o + 3]) continue; const f = done ? .3 : 1; rect(x0 + x * 2, y0 + y * 2, 2, 2, [b[o] * f + (1 - f) * 20, b[o + 1] * f + (1 - f) * 24, b[o + 2] * f + (1 - f) * 46], e); } if (hot) { rect(x0 - p + 1, y0 + y * 2, w * 2 + 2 * p - 2, 2, PAL.hot, 1); } }
    if (n === 'top' && cutZ > 0 && cutZ < 62) { const s = getSlabs()[Math.floor(cutZ)]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!s.voxId[y * w + x]) { const o = (y * w + x) * 4; if (b[o + 3]) rect(x0 + x * 2, y0 + y * 2, 2, 2, [24, 28, 54], .72); } }
    text(dbuf, n, x0 - p, y0 - p - 5, PAL.mute, e * (1 - clamp(g * 4)), false);
  }
  // the slices, each its own sprite, flying from the sheet to its place in the stack
  const S = getSlabs(); st2.clearFull(0); const c = Math.cos(turn), s = Math.sin(turn), M = [c, -s, 0, s, c, 0, 0, 0, 1], ctx = { originX: 0, originY: 0, squash: SQ, lift: LIFT, light: keyL }; let any = false;
  for (let z = 0; z < 62; z++) { const k = cutAt(z); if (k <= 0) continue; any = true; const e = ease.o3(k), sx = 250, X = lerp(sx, tx, e), Yy = by - (1 - e) * 26 * Math.sin(Math.min(1, k) * PI) , zz = z + Math.floor(z / 6) * spread(z); const bx = Math.round(X) - (c * 17.5 - s * 53.5), byy = Yy / SQ - (s * 17.5 + c * 53.5); RT.drawVolumeInverse(st2, z < 61 && cutAt(z + 1) > .75 ? under[z] : S[z], { M, bx, by: byy, bz: zz, partId: z + 1 }, ctx); }
  if (any) { // shadow pool, then the stack with a dark rim under every slice
    for (let y = -34; y <= 34; y++) for (let x = -62; x <= 62; x++) { const X = c * x + s * (y / SQ), Y = -s * x + c * (y / SQ); if (Math.abs(X) < 21 && Math.abs(Y) < 55 && cutAt(0) >= 1) px(tx + x + 4, by + y + 4, [9, 10, 24], .6); }
    RT.applyOutlines(st2, { outlineCol: RT.packRgba(16, 15, 28), creaseCol: RT.packRgba(26, 26, 48), creaseDepth: 99 });
    for (let i = 0; i < W * H; i++) { const v = st2.buf32[i]; if (v >>> 24) { dbuf[i * 3] = v & 255; dbuf[i * 3 + 1] = v >> 8 & 255; dbuf[i * 3 + 2] = v >> 16 & 255; } }
  }
  return dbuf;
}
