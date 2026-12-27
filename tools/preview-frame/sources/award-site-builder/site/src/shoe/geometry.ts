// @ts-nocheck: checked in its own project, see README
// The Undo shoe, built from curves in code. Units: centimetres. X heel to toe, Y up, Z towards the lateral side.
import { BufferAttribute, BufferGeometry, Vector3 } from 'three';

type V = [number, number, number];
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mod = (a: number, n: number) => ((a % n) + n) % n;

/** Monotone-ish Catmull-Rom through [x, ...values] keys. */
function keys(k: number[][], periodic = false) {
  const n = k.length, dim = k[0].length - 1;
  return (x: number, out: number[] = []) => {
    if (periodic) x = mod(x, 1);
    let i = 0; while (i < n - 1 && x >= k[i + 1][0]) i++;
    const at = (j: number) => periodic ? [k[mod(j, n)][0] + Math.floor(j / n), ...k[mod(j, n)].slice(1)] : k[clamp(j, 0, n - 1)];
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2), h = p2[0] - p1[0] || 1, t = clamp((x - p1[0]) / h);
    const t2 = t * t, t3 = t2 * t;
    for (let d = 1; d <= dim; d++) {
      const m1 = p2[0] === p0[0] ? 0 : ((p2[d] - p0[d]) / (p2[0] - p0[0])) * h, m2 = p3[0] === p1[0] ? 0 : ((p3[d] - p1[d]) / (p3[0] - p1[0])) * h;
      out[d - 1] = (2 * t3 - 3 * t2 + 1) * p1[d] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p2[d] + (t3 - t2) * m2;
    }
    return out;
  };
}

// The line where the upper meets the foam, seen from above: heel, lateral side, toe, medial side.
const PLAN = [[0, 0], [0.75, 1.9], [3, 3.0], [6.5, 3.2], [11, 3.25], [15, 3.85], [19, 4.7], [22.5, 4.85], [25.5, 4.1], [28, 2.5], [29.35, 0.35], [29.15, -1.6], [27.5, -3.2], [24.5, -4.1], [21, -4.35], [17.5, -3.8], [13.5, -2.85], [9.5, -2.55], [6, -2.8], [3, -2.75], [0.75, -1.75]];

export const topY = (x: number) => TOP(x)[0];   // top rim of the foam
export const lowY = (x: number) => 0.45 + 2.5 * clamp((x - 17.5) / 12.5) ** 2.1 + 1.25 * clamp((4.6 - x) / 5.4) ** 2; // underside of the foam
const TOP = keys([[-2, 5.0], [0, 4.75], [3, 4.35], [8, 3.95], [13, 3.6], [18, 3.4], [22, 3.6], [26, 4.35], [29.4, 5.25], [31, 5.7]]);

export function outline(N: number) {
  const M = 2400, P: number[][] = [], n = PLAN.length;
  for (let i = 0; i < M; i++) {
    const u = (i / M) * n, j = Math.floor(u), t = u - j, p = [-1, 0, 1, 2].map((d) => PLAN[mod(j + d, n)]);
    P.push([0, 1].map((d) => 0.5 * (2 * p[1][d] + (p[2][d] - p[0][d]) * t + (2 * p[0][d] - 5 * p[1][d] + 4 * p[2][d] - p[3][d]) * t * t + (3 * p[1][d] - p[0][d] - 3 * p[2][d] + p[3][d]) * t ** 3)));
  }
  for (let k = 0; k < 60; k++) { const Q = P.map((q) => [...q]); for (let i = 0; i < M; i++) for (const d of [0, 1]) P[i][d] = (Q[mod(i - 9, M)][d] + 2 * Q[i][d] + Q[(i + 9) % M][d]) / 4; }
  const L = [0]; for (let i = 0; i < M; i++) { const a = P[i], b = P[(i + 1) % M]; L.push(L[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const len = L[M], o = { len, x: new Float32Array(N + 1), z: new Float32Array(N + 1), nx: new Float32Array(N + 1), nz: new Float32Array(N + 1) };
  let j = 0;
  for (let i = 0; i <= N; i++) {
    const g = (i / N) * len; while (j < M - 1 && L[j + 1] < g) j++;
    const t = (g - L[j]) / (L[j + 1] - L[j]), a = P[j], b = P[(j + 1) % M];
    o.x[i] = mix(a[0], b[0], t); o.z[i] = mix(a[1], b[1], t);
    const c = P[mod(j - 12, M)], d = P[(j + 13) % M], tx = d[0] - c[0], tz = d[1] - c[1], l = Math.hypot(tx, tz);
    o.nx[i] = -tz / l; o.nz[i] = tx / l;
  }
  // point the normals outwards
  let area = 0; for (let i = 0; i < N; i++) area += o.x[i] * o.z[i + 1] - o.x[i + 1] * o.z[i];
  if (area > 0) for (let i = 0; i <= N; i++) { o.nx[i] *= -1; o.nz[i] *= -1; }
  for (const k of ['x', 'z', 'nx', 'nz'] as const) o[k][N] = o[k][0];
  return o;
}

/** A closed grid: cols+1 columns (last repeats the first), rows rows. */
function grid(cols: number, rows: number, at: (i: number, j: number) => V, extra: (i: number, j: number) => number[], flip = false) {
  const W = cols + 1, pos = new Float32Array(W * rows * 3), e0 = extra(0, 0).length, ex = new Float32Array(W * rows * e0);
  for (let j = 0; j < rows; j++) for (let i = 0; i < W; i++) { const k = j * W + i; pos.set(at(i % cols, j), k * 3); ex.set(extra(i, j), k * e0); }
  const idx = new Uint32Array(cols * (rows - 1) * 6); let q = 0;
  for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; if (flip) idx.set([a, b, c, b, d, c], q); else idx.set([a, c, b, b, c, d], q); q += 6; }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('aS', new BufferAttribute(ex, e0)); g.setIndex(new BufferAttribute(idx, 1));
  g.computeVertexNormals();
  const n = g.attributes.normal as BufferAttribute, v = new Vector3(), w = new Vector3();
  for (let j = 0; j < rows; j++) { const a = j * W, b = a + cols; v.fromBufferAttribute(n, a).add(w.fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
  return g;
}

export function build(q = 1) {
  const N = Math.round(560 * q), o = outline(N), S = (i: number) => i / N;
  let toe = 0; for (let i = 0; i < N; i++) if (o.x[i] > o.x[toe]) toe = i; const sT = S(toe);
  const half = (s: number) => (s <= sT ? (s / sT) * 0.5 : 0.5 + ((s - sT) / (1 - sT)) * 0.5); // 0 heel, .5 toe, on both sides
  const mir = (h: number) => (h <= 0.5 ? h : 1 - h);

  // ---- upper: every point of the feather line runs up a curve to the opening
  const OPEN = keys([[0, 0.75, 11.9, 0], [0.035, 1.15, 11.6, 1.35], [0.085, 3.1, 10.15, 2.45], [0.15, 6.3, 9.05, 2.8], [0.21, 9.2, 9.85, 2.6], [0.262, 11.35, 11.25, 2.15], [0.285, 12.3, 11.35, 1.9], [0.33, 14.2, 10.25, 1.6], [0.39, 17.0, 8.75, 1.35], [0.445, 19.5, 7.9, 1.05], [0.48, 20.7, 7.45, 0.55], [0.5, 20.9, 7.35, 0]]);
  // handles: up length, outward bulge at the foam; x, y, z direction and length at the opening
  const HAND = keys([[0, 3.4, 0.5, -0.35, -2.6, 0], [0.085, 2.9, 0.45, -0.1, -2.6, 0.1], [0.15, 2.3, 0.35, 0, -2.0, 0.25], [0.262, 2.8, 0.55, 0, -2.6, 0.75], [0.33, 2.7, 0.6, 0.2, -1.9, 1.35], [0.4, 2.9, 0.6, 0.6, -0.85, 2.0], [0.45, 3.1, 0.62, 2.6, -0.4, 1.7], [0.5, 3.15, 0.62, 4.4, -0.15, 0]]);
  const sheet = (i: number, t: number): V => {
    const h = half(S(i)), m = mir(h), side = h <= 0.5 ? 1 : -1, O = OPEN(m, []), H = HAND(m, []);
    const x0 = o.x[i], z0 = o.z[i], y0 = topY(x0) - 0.35, med = side < 0 ? 0.92 : 1;
    const P1: V = [x0 + o.nx[i] * H[1], y0 + H[0], z0 + o.nz[i] * H[1]], P3: V = [O[0], O[1], O[2] * side * med], P2: V = [P3[0] + H[2], P3[1] + H[3], P3[2] + H[4] * side];
    const a = (1 - t) ** 3, b = 3 * t * (1 - t) ** 2, c = 3 * t * t * (1 - t), d = t ** 3;
    return [a * x0 + b * P1[0] + c * P2[0] + d * P3[0], a * y0 + b * P1[1] + c * P2[1] + d * P3[1], a * z0 + b * P1[2] + c * P2[2] + d * P3[2]];
  };
  const R = Math.round(110 * q), ROLL = 12, IN = Math.round(40 * q), rows = R + ROLL + IN;
  const base: V[][] = [], nrm: V[][] = [], hgt: Float32Array[] = [];
  for (let j = 0; j < R; j++) base.push(Array.from({ length: N }, (_, i) => sheet(i, j / (R - 1))));
  for (let j = 0; j < R; j++) {
    nrm.push(Array.from({ length: N }, (_, i) => {
      const a = base[j][mod(i - 1, N)], b = base[j][(i + 1) % N], c = base[Math.max(0, j - 1)][i], d = base[Math.min(R - 1, j + 1)][i];
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - c[0], d[1] - c[1], d[2] - c[2]];
      const n: V = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1;
      return [n[0] / l, n[1] / l, n[2] / l];
    }));
    hgt.push(Float32Array.from({ length: N }, (_, i) => (j ? hgt[j - 1][i] + Math.hypot(base[j][i][0] - base[j - 1][i][0], base[j][i][1] - base[j - 1][i][1], base[j][i][2] - base[j - 1][i][2]) : 0)));
  }
  { const n = nrm[R >> 2][N >> 2]; if (n[2] < 0) nrm.forEach((r) => r.forEach((v) => { v[0] *= -1; v[1] *= -1; v[2] *= -1; })); }
  // overlays: 1 inside a panel, 0 outside; distances in cm so that the step has the same width everywhere
  const panel = (i: number, j: number) => {
    const m = mir(half(S(i))), t = j / (R - 1), up = hgt[j][i], down = hgt[R - 1][i] - up;
    const stay = down - (0.25 + 1.55 * smooth(0.225, 0.3, m) - 0.35 * smooth(0.44, 0.5, m));        // eyestay round the throat
    const cap = up - (0.15 + 2.6 * smooth(0.36, 0.5, m) ** 1.4);                                    // toe guard
    const heel = up - (0.15 + 5.6 * (1 - smooth(0.02, 0.17, m)));                                    // heel cradle
    return Math.min(m > 0.2 ? stay : 9, m > 0.33 ? cap : 9, m < 0.2 ? heel : 9) + 0 * t;
  };
  const lift = (i: number, j: number) => 0.13 * (1 - smooth(-0.05, 0.05, panel(i, j)));
  const pad = (i: number, t: number) => { const m = mir(half(S(i))), c = 1 - smooth(0.2, 0.27, m); return 0.3 + c * 0.75 * smooth(0.62, 0.86, t) * (1 - 0.35 * smooth(0.93, 1, t)); };
  const swell = (i: number, t: number) => { const m = mir(half(S(i))), c = 1 - smooth(0.2, 0.26, m); return c * 0.28 * smooth(0.6, 0.8, t) * (1 - smooth(0.9, 1.0, t)); };
  const upper = grid(N, rows, (i, j) => {
    if (j < R) { const b = base[j][i], n = nrm[j][i], d = lift(i, j) + swell(i, j / (R - 1)); return [b[0] + n[0] * d, b[1] + n[1] * d, b[2] + n[2] * d]; }
    const top = base[R - 1][i], n = nrm[R - 1][i], th = pad(i, 1), d0 = lift(i, R - 1);
    if (j < R + ROLL) { // round the rim over
      const a = ((j - R + 1) / (ROLL + 1)) * Math.PI, r = (th + d0) / 2, c = (d0 - th) / 2, e = base[R - 2][i], u = [top[0] - e[0], top[1] - e[1], top[2] - e[2]], l = Math.hypot(u[0], u[1], u[2]);
      const k = c + r * Math.cos(a), w = (r * Math.sin(a)) / l; return [top[0] + n[0] * k + u[0] * w, top[1] + n[1] * k + u[1] * w, top[2] + n[2] * k + u[2] * w];
    }
    const t = 1 - (j - R - ROLL) / (IN - 1), jj = Math.round(t * (R - 1)), b = base[jj][i], m = nrm[jj][i], k = -pad(i, t);
    return [b[0] + m[0] * k, b[1] + m[1] * k, b[2] + m[2] * k];
  }, (i, j) => { // cm along, cm up, panel distance, zone (0 outside, 1 lining), 0..0.5 heel to toe
    const c = i % N, jj = Math.min(j, R - 1); return [S(i) * o.len, j < R ? hgt[j][c] : hgt[R - 1][c] + (j - R) * 0.12, j < R ? panel(c, jj) : -0.4, j < R ? 0 : smooth(0, 6, j - R), mir(half(S(c)))];
  });

  // ---- foam: a cupped footbed, a round rim and a side wall cut into flowing strata
  const flare = (i: number, f: number) => { const x = o.x[i], heel = smooth(7, -0.5, x), fore = smooth(14, 22, x); return (0.42 + 0.55 * Math.sin(Math.PI * clamp(f * 0.85 + 0.05)) + 0.2 * f) * (0.8 + 0.25 * fore) + heel * (0.25 + 0.95 * Math.sin(Math.PI * clamp(f * 0.8 + 0.1))) ; };
  const strata = (i: number, f: number) => {
    const g = (i / N) * Math.PI * 2, x = o.x[i], warp = 0.42 * Math.sin(g * 2 + 0.7) + 0.22 * Math.sin(g * 5 - 0.4) + 0.1 * Math.sin(g * 9 + 2);
    const k = f * (3.1 + 1.0 * smooth(12, 0, x)) + warp, c = mod(k, 1), saw = c < 0.8 ? (c / 0.8) ** 1.35 : 0.5 + 0.5 * Math.cos(((c - 0.8) / 0.2) * Math.PI);
    return 0.36 * (saw - 0.55) * smooth(0.02, 0.2, f) * (1 - smooth(0.9, 1, f));
  };
  const cx = (x: number) => clamp(x, 3.4, 25.2), cz = keys([[0, 0.05], [6, 0.15], [13, 0.35], [19, 0.3], [25.2, 0]]);
  const inward = (i: number, off: number, r: number): [number, number] => { const x = o.x[i] + o.nx[i] * off, z = o.z[i] + o.nz[i] * off, X = cx(o.x[i]), Z = cz(X)[0]; return [mix(x, X, r), mix(z, Z, r)]; };
  const BED = Math.round(12 * q) + 2, RIM = 10, WALL = Math.round(84 * q), UNDER = 6, mr = BED + RIM + WALL + UNDER;
  const foam = grid(N, mr, (i, j) => {
    const yt = topY(o.x[i]) + 0.12;
    if (j < BED) { const r = 1 - j / (BED - 1), [x, z] = inward(i, -0.32, r); return [x, topY(x) - 1.0, z]; }
    if (j < BED + RIM) { const a = ((j - BED) / (RIM - 1)) * Math.PI, w = 0.3; const off = 0.02 - w * Math.cos(a) + 0.05, [x, z] = inward(i, off, 0); return [x, yt - 0.3 + 0.3 * Math.sin(a) ** 0.8, z]; }
    if (j < BED + RIM + WALL) {
      const f = (j - BED - RIM + 1) / WALL, off = 0.37 + (flare(i, f) - 0.37) * smooth(0, 0.16, f) + strata(i, f), [x, z] = inward(i, off, 0);
      return [x, mix(yt - 0.3, lowY(x), f), z];
    }
    const r = (j - BED - RIM - WALL + 1) / UNDER, [x, z] = inward(i, flare(i, 1), r); return [x, lowY(x), z];
  }, (i, j) => [S(i) * o.len, clamp((j - BED - RIM) / WALL), 0, j < BED ? 1 : 0, mir(half(S(i % N)))]);

  // ---- outsole: concentric ridges, cut by radial channels
  const TR = Math.round(120 * q), LIP = 8, TOPS = 14, tw = 0.5;
  const outsole = grid(N, TR + LIP + 2 + TOPS, (i, jj) => {
    const off = flare(i, 1) + 0.16, j = jj - TOPS;
    if (j <= 0) { const [x, z] = inward(i, off - 0.12, -j / TOPS); return [x, lowY(x) + 0.04 - 0.12 * smooth(0, 3, -j), z]; }
    if (j <= LIP) { const a = (j / LIP) * Math.PI - Math.PI / 2, [x, z] = inward(i, off - 0.12 + 0.12 * Math.cos(a), 0); const y = lowY(x) + 0.04; return [x, y - tw * (0.5 + 0.5 * Math.sin(a)), z]; }
    const r = (j - LIP) / (TR + 1), [x, z] = inward(i, off - 0.12, r), d = r * Math.hypot(o.x[i] - cx(o.x[i]), o.z[i]) / 0.78 + 0.32 * Math.sin((i / N) * Math.PI * 8);
    const c = mod(d, 1), ridge = smooth(0.0, 0.16, c) * (1 - smooth(0.6, 0.76, c)), cut = Math.abs(mod((i / N) * 34 + Math.floor(d) * 0.5, 1) - 0.5), ch = smooth(0.05, 0.12, cut);
    const edge = smooth(0, 0.05, r); return [x, lowY(x) + 0.04 - tw - 0.24 * ridge * ch * edge * (1 - smooth(0.93, 1, r)), z];
  }, (i, j) => [S(i) * o.len, j / 10, 0, 0, mir(half(S(i % N)))]);

  // ---- insole
  const IR = Math.round(26 * q) + 4;
  const bedY = (x: number, r: number) => topY(x) - 0.62 + 0.9 * (1 - r) ** 5 * (0.35 + 0.65 * smooth(14, 4, x));
  const insole = grid(N, IR * 2, (i, j) => {
    const under = j < IR, r = under ? 1 - j / (IR - 1) : (j - IR) / (IR - 1), [x, z] = inward(i, -0.42 + (under ? -0.12 : 0), r);
    return [x, bedY(x, r) - (under ? 0.34 : 0), z];
  }, (i, j) => { const r = j < IR ? 1 : (j - IR) / (IR - 1), [x, z] = inward(i % N, -0.42, r); return [x, z, j < IR ? 1 : 0, 0, 0]; }, true);

  // ---- tongue: a padded strip
  const TC = 72, TA = Math.round(70 * q), LINE = keys([[0, 22.4, 6.5, 1.5], [0.2, 19.5, 7.5, 1.75], [0.45, 16.0, 8.9, 2.1], [0.7, 12.7, 10.7, 2.5], [0.88, 10.75, 12.45, 2.75], [1, 9.9, 13.75, 2.6]]);
  const crown = (a: number) => 0.13 - 0.03 * a; // how strongly it bends over the foot
  const tongueAt = (a: number, w: number, up = 0): V => { const L = LINE(a, []), D = LINE(Math.min(1, a + 0.01), []), C = LINE(Math.max(0, a - 0.01), []), tx = D[0] - C[0], ty = D[1] - C[1], l = Math.hypot(tx, ty), nx = ty / l, ny = -tx / l, z = w * L[2], k = up - crown(a) * z * z; return [L[0] + nx * k, L[1] + ny * k, z]; };
  const tongue = grid(TC, TA, (i, j) => {
    const a = j / (TA - 1), g = (i / TC) * Math.PI * 2, end = Math.sqrt(clamp(1 - smooth(0.955, 1, a) ** 2 * 0.999)), c = Math.cos(g), s = Math.sin(g);
    const w = Math.sign(c) * Math.abs(c) ** 0.55, th = (0.2 + 0.16 * smooth(0.45, 0.8, a)) * end; const b = tongueAt(a, w * (0.94 + 0.06 * end) , Math.sign(s) * Math.abs(s) ** 0.7 * th);
    return b;
  }, (i, j) => [(i / TC) * 9, (j / (TA - 1)) * 15, 1, j / (TA - 1), 0], true);

  // ---- lace: one path. bars over the throat, then a slip loop and a tail
  const edge = (m: number, side: number, inn = 0.75): { p: V; n: V } => { // a point on the eyestay, inn cm from its edge
    let i = 0, best = 9; for (let k = 0; k < N; k++) { const h = half(S(k)); if ((h <= 0.5 ? 1 : -1) !== side) continue; const d = Math.abs(mir(h) - m); if (d < best) { best = d; i = k; } }
    let j = R - 1; while (j > 0 && hgt[R - 1][i] - hgt[j][i] < inn) j--;
    const b = base[j][i], n = nrm[j][i]; return { p: [b[0] + n[0] * 0.14, b[1] + n[1] * 0.14, b[2] + n[2] * 0.14], n };
  };
  const EY = [0.298, 0.325, 0.352, 0.38, 0.408, 0.436].reverse(), eyelets: { p: V; n: V }[] = [];
  const P: V[] = [], U: V[] = [], add = (p: V, n: V, h = 0) => { P.push([p[0] + n[0] * h, p[1] + n[1] * h, p[2] + n[2] * h]); U.push(n); };
  const up: V = [0.42, 0.9, 0];
  EY.forEach((m, k) => {
    const s0 = k % 2 ? -1 : 1, A = edge(m, s0), B = edge(m, -s0); eyelets.push(A, B);
    add(A.p, A.n, -0.55); add(A.p, A.n, 0.02); 
    for (const f of [0.14, 0.32, 0.5, 0.68, 0.86]) { const mid: V = [mix(A.p[0], B.p[0], f), mix(A.p[1], B.p[1], f), mix(A.p[2], B.p[2], f)], n: V = [mix(mix(A.n[0], B.n[0], f), up[0], 0.6), mix(mix(A.n[1], B.n[1], f), up[1], 0.6), mix(A.n[2], B.n[2], f)], l = Math.hypot(...n); add(mid, [n[0] / l, n[1] / l, n[2] / l], 0.2 + 0.62 * Math.sin(Math.PI * f)); }
    add(B.p, B.n, 0.02); add(B.p, B.n, -0.55);
  });
  const last = edge(EY[5], 1), kn: V = [last.p[0] - 1.1, last.p[1] + 0.95, 0.35], uu: V = [0.45, 0.85, 0.25];
  // from the last eye back over to the knot, round it, out as a loop, back, out as a tail
  add(last.p, last.n, 0.04); add([kn[0] + 0.5, kn[1] + 0.15, kn[2] + 0.9], uu, 0.1); add(kn, uu, 0.18);
  add([kn[0] - 0.55, kn[1] + 0.25, kn[2] - 0.5], uu, 0.12); add([kn[0] - 0.1, kn[1] - 0.1, kn[2] - 0.75], uu, -0.1); add([kn[0] + 0.5, kn[1] + 0.0, kn[2] - 0.1], uu, 0.28);
  const L1: V[] = [[0.3, 0.55, 0.9], [0.2, 0.85, 2.3], [0.7, 0.35, 3.9], [1.5, -1.0, 5.0], [2.6, -1.9, 5.05], [2.9, -1.2, 4.2], [2.1, 0.1, 2.9], [1.0, 0.6, 1.3], [0.2, 0.5, 0.1]];
  const N1: V[] = [[0, 1, 0.1], [0.1, 0.95, 0.3], [0.2, 0.75, 0.6], [0.3, 0.45, 0.85], [0.75, 0.2, 0.6], [0.7, 0.55, 0.45], [0.4, 0.85, 0.3], [0.2, 0.95, 0.2], [0.2, 0.95, 0]];
  L1.forEach((p, k) => add([kn[0] + p[0], kn[1] + p[1], kn[2] + p[2]], N1[k]));
  const L2: V[] = [[-0.3, 0.55, -1.0], [-0.1, 0.55, -2.2], [0.6, -0.35, -3.3], [1.4, -1.9, -3.9], [1.9, -3.3, -4.0]];
  L2.forEach((p, k) => add([kn[0] + p[0], kn[1] + p[1], kn[2] + p[2]], k < 2 ? [0.1, 1, -0.2] : [0.35, 0.4, -0.85]));

  const hb = base[R - 1][0], tabP: V[] = [], tabU: V[] = [];
  [[-0.32, -1.9], [-0.42, -0.6], [-0.75, 0.6], [-0.95, 1.6], [-0.45, 2.15], [0.05, 1.5], [0.12, 0.4], [0.35, -0.6], [0.62, -1.7]].forEach((d, k) => { tabP.push([hb[0] + d[0], hb[1] + d[1], 0]); tabU.push(k < 4 ? [-1, 0.1, 0] : k === 4 ? [0.1, 1, 0] : [1, 0, 0]); });

  return { upper, foam, outsole, insole, tongue, eyelets, lace: { P, U }, knot: kn, tab: { P: tabP, U: tabU } };
}
