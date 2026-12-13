// @ts-nocheck  (skilldisplay: this module imports the Anidoodle engine, which exists only in a scaffolded project; see README.md)
import { rng, sample, type Ctx, type Env, type Layer, type P } from "./core";
import type { Film } from "./film";
import { renderPiece } from "./music/render";
import { kiteDayScore } from "./music/pieces/kiteDay";
import { bokashi, carved, clamp, fillAll, gouged, grain, path, rubMask, rubPath, smoothstep, washi } from "./woodcutKit";

// KITE DAY ON THE DUNES · ukiyo-e colour woodblock (nishiki-e), 16:9, a print that pulls itself
// block by block and then catches the wind.
//
// IDEA (three sentences). A bare sheet of washi takes thirteen pulls, keyblock first, bokashi
// last, until a windy afternoon on a dune coast is there: three kites on long lines, a sand
// fence, marram grass, a peach mist across a Prussian-blue sky. On the last pull the wind
// arrives: the kites start to sway on their lines, the tails ripple, the grass leans, the mist
// drifts, the print itself stays put on its sheet. The token is the big kite's red sun: the
// first colour you notice, and the last thing still swaying.
//
// MEDIUM: as woodcut.ts (the style plate): carved keyline, flat colour shaped by the knife,
// plank grain, bokashi for tone, each block a hair off register. Original subject and drawing.
//
// SUBJECT, REFERENCE (from knowledge): a rectangular Japanese-style fighting/display kite of
// paper on a bamboo grid (vertical and horizontal spars, a multi-leg bridle converging in front),
// a diamond kite with a cross spar and a bowed tail, a small distant kite; strings sag in a
// catenary toward flyers hidden behind the dune crest, upwind (wind from the left). Sand fence:
// split-wood slats wired together, half buried, leaning. Marram grass leans downwind.
// LIGHT: high afternoon sun from the left; form only from bokashi (sky deepening upward, sea
// darkening at the horizon, the dune's foot in shade).

const W0 = 1920, H0 = 1080, M = 56, IN = { x0: M, y0: M, x1: W0 - M, y1: H0 - M };
const SUMI = "#1f1b18", SKY = "#bcd2d0", SAND = "#dfc28c", MIST = "#e6b28a", SEA = "#7c9fae", HEAD = "#93a08a",
  GREEN = "#6d7c4c", YELLOW = "#d9a23a", WOOD = "#8a6844", RED = "#bd3f2c", SHADE = "#b58653", AI = "#2c4a78";
const FPS = 30, BPM = 120, N = 360, WIND = 180;   // beat = 15 frames, a bar = 60; the wind arrives on bar 4

// ---------------------------------------------------------------- the land
const box = (x0: number, y0: number, x1: number, y1: number): P[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const HORIZON = 606;
const CREST: P[] = sample([[IN.x0 - 20, 656], [190, 642], [380, 648], [570, 676], [780, 722], [1000, 780], [1240, 838], [1500, 892], [1720, 924], [IN.x1 + 20, 940]], false, 12);
const crestY = (x: number) => { for (let i = 1; i < CREST.length; i++) if (CREST[i][0] >= x) { const a = CREST[i - 1], b = CREST[i], t = (x - a[0]) / (b[0] - a[0] || 1); return a[1] + (b[1] - a[1]) * t; } return CREST[CREST.length - 1][1]; };
const DUNE: P[] = [...CREST, [IN.x1 + 20, IN.y1 + 20], [IN.x0 - 20, IN.y1 + 20]];
const SURF: P[] = (() => { const top: P[] = [], bot: P[] = []; for (let x = 640; x <= IN.x1 + 20; x += 8) { const w = 3 + 5 * Math.max(0, Math.sin(x * 0.021)) ** 2 + 2 * Math.sin(x * 0.07); top.push([x, crestY(x) - w]); bot.push([x, crestY(x) + 2]); } return [...top, ...bot.reverse()]; })();
const ABOVE: P[] = [[IN.x0 - 20, IN.y0 - 20], [IN.x1 + 20, IN.y0 - 20], ...[...CREST].reverse()];   // sky and sea: where lines may run
const HEADLAND: P[] = (() => { const r = rng(41), top: P[] = [[1430, HORIZON + 2]]; for (let x = 1450; x <= IN.x1 + 20; x += 10) { const cliff = x < 1540 ? (x - 1450) / 90 : 1; top.push([x, HORIZON - cliff * (40 + 8 * Math.sin(x * 0.02)) - r() * 2]); } return [...top, [IN.x1 + 20, HORIZON + 2]]; })();
const PINES: { x: number; y: number; s: number }[] = [{ x: 1612, y: 560, s: 1 }, { x: 1668, y: 562, s: 0.8 }, { x: 1790, y: 560, s: 1.15 }];
const pineCanopy = (p: { x: number; y: number; s: number }): P[][] => [[-34, -46, 30], [-12, -66, 24], [8, -82, 18]].map(([dx, dy, w], i) => { const cx = p.x + (dx + 20) * p.s, cy = p.y + dy * p.s; return gouged([[cx - w * p.s, cy + 5 * p.s], [cx - w * 0.4 * p.s, cy - 7 * p.s], [cx + w * 0.5 * p.s, cy - 6 * p.s], [cx + w * p.s, cy + 4 * p.s], [cx, cy + 9 * p.s]], 60 + i, true, 1.2); });

// the sand fence: split slats wired in a run down the dune face, half buried, smaller up the slope
const FENCE = (() => { const out: { base: P; top: P; w: number }[] = []; const r = rng(71); for (let i = 0; i < 34; i++) { const u = i / 33, x = 720 + u * 880, yb = crestY(x) + 70 + u * 60, h = 34 + u * 46 + r() * 8, lean = 6 + r() * 6; if (r() < 0.07) continue; out.push({ base: [x, yb], top: [x + lean, yb - h], w: 6 + u * 4 }); } return out; })();
const slat = (s: { base: P; top: P; w: number }): P[] => [[s.base[0] - s.w / 2, s.base[1]], [s.top[0] - s.w / 2, s.top[1] + 2], [s.top[0], s.top[1] - 3], [s.top[0] + s.w / 2, s.top[1] + 1], [s.base[0] + s.w / 2, s.base[1]]];
const wire = (k: number): P[] => FENCE.map((s) => [s.base[0] + (s.top[0] - s.base[0]) * k, s.base[1] + (s.top[1] - s.base[1]) * k] as P);

// sand ripples on the dune face, printed in the shade colour
const RIPPLES: P[][] = (() => { const r = rng(91), out: P[][] = []; for (let i = 0; i < 260 && out.length < 70; i++) { const x = IN.x0 + r() * (IN.x1 - IN.x0), d = 60 + Math.pow(r(), 0.8) * 360, y = crestY(x) + d; if (y > IN.y1 - 6) continue; const L = 40 + d * 0.25 + r() * 40, sl = (crestY(x + 40) - crestY(x - 40)) / 80; out.push([[x - L / 2, y - (L / 2) * sl], [x, y - 3 - r() * 3], [x + L / 2, y + (L / 2) * sl]]); } return out; })();

// marram grass: tufts along the crest and a few on the face. Blades lean downwind (right).
type Blade = { root: P; tip: P; mid: P; w: number; ph: number };
const TUFTS: Blade[][] = (() => { const r = rng(101), out: Blade[][] = []; const xs = [84, 150, 236, 318, 470, 540, 640, 860, 1140, 1330, 1690]; xs.forEach((x0, j) => { const blades: Blade[] = [], n = 8 + Math.floor(r() * 7), big = j < 7 ? 1 : 0.75; for (let i = 0; i < n; i++) { const x = x0 + (r() - 0.5) * 46, y = crestY(x) + 6 + r() * 6 + (j >= 7 ? 22 : 0), L = (50 + r() * 80) * big, a = -1.25 + r() * 0.7; const tip: P = [x + Math.cos(a) * L + 18, y + Math.sin(a) * L]; blades.push({ root: [x, y], tip, mid: [x + (tip[0] - x) * 0.45 - 3, y + (tip[1] - y) * 0.55], w: 2.6 + r() * 1.6, ph: r() * 6.28 }); } out.push(blades); }); return out; })();

// ---------------------------------------------------------------- the wind
const ramp = (t: number) => smoothstep(0, 1.6, t);             // the wind arrives over 1.6 s: anticipation, then it holds
const gust = (x: number, t: number) => 0.55 + 0.45 * Math.sin(t * 2.1 - x * 0.006);
const bladePts = (b: Blade, t: number): P[] => { const a = ramp(t) * gust(b.root[0], t) * (1 + 0.25 * Math.sin(t * 7 + b.ph)), L = Math.hypot(b.tip[0] - b.root[0], b.tip[1] - b.root[1]); const dx = a * L * 0.22, dy = a * L * 0.08; return [b.root, [b.mid[0] + dx * 0.4, b.mid[1] + dy * 0.3], [b.tip[0] + dx, b.tip[1] + dy]]; };

// ---------------------------------------------------------------- the kites
type Kite = { id: string; x: number; y: number; rot: number; s: number; anchor: P; bridle: P; sway: [ax: number, ay: number, ar: number, w: number, ph: number] };
const KITES: Kite[] = [
  { id: "edo", x: 1170, y: 292, rot: -7, s: 1, anchor: [420, 668], bridle: [-96, 236], sway: [26, 16, 4.5, 1.05, 0.0] },
  { id: "diamond", x: 640, y: 262, rot: 9, s: 1, anchor: [330, 664], bridle: [-136, 96], sway: [30, 22, 8, 1.45, 1.7] },
  { id: "far", x: 1612, y: 178, rot: -4, s: 0.32, anchor: [560, 690], bridle: [-96, 236], sway: [12, 8, 6, 1.8, 3.1] },
  { id: "speck1", x: 1418, y: 432, rot: 12, s: 0.17, anchor: [610, 700], bridle: [-20, 150], sway: [5, 4, 8, 2.2, 0.6] },
  { id: "speck2", x: 912, y: 132, rot: -10, s: 0.14, anchor: [470, 676], bridle: [-20, 150], sway: [4, 3, 8, 2.0, 2.4] },
];
type Pose = { x: number; y: number; rot: number; s: number };
const poseOf = (k: Kite, t: number): Pose => { const [ax, ay, ar, w, ph] = k.sway, a = ramp(t); return { x: k.x + a * ax * Math.sin(w * t + ph) - a * ax * Math.sin(ph), y: k.y + a * ay * Math.sin(1.63 * w * t + ph * 1.3) - a * ay * Math.sin(ph * 1.3), rot: k.rot + a * ar * Math.sin(1.21 * w * t + ph + 0.8) - a * ar * Math.sin(ph + 0.8), s: k.s }; };
const tf = (p: Pose) => (q: P): P => { const a = (p.rot * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [p.x + (q[0] * c - q[1] * s) * p.s, p.y + (q[0] * s + q[1] * c) * p.s]; };
const disc = (cx: number, cy: number, r: number, n = 40): P[] => Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * 6.2832) * r, cy + Math.sin((i / n) * 6.2832) * r] as P);

// each kite, in local units: outline, spars, bridle legs, and its colour areas
type KiteArt = { outline: P[]; spars: [P[], number][]; legs: P[]; red: P[][]; yellow: P[][]; indigo: P[][]; paper: P[][]; tail?: { from: P; len: number; bows: number } };
const ART: Record<string, KiteArt> = {
  edo: { outline: box(-128, -168, 128, 168), spars: [[[[-116, -156], [116, -156], [116, 92]], 1.3], [[[-116, 92], [-116, -156]], 1.3]],
    legs: [[-122, -160], [-122, 160], [122, 160]],
    red: [disc(0, -46, 94)], yellow: [box(-128, 92, 128, 108)], indigo: [box(-128, 108, 128, 168)],
    paper: [],   // filled below: wind streaks cut in the indigo band
  },
  diamond: { outline: [[0, -132], [96, -30], [0, 150], [-96, -30]], spars: [], legs: [[-90, -30], [0, 140]],
    red: [disc(0, -30, 34)], yellow: [[[0, -132], [96, -30], [-96, -30]]], indigo: [[[96, -30], [0, 150], [-96, -30]]], paper: [], tail: { from: [0, 150], len: 330, bows: 6 } },
  far: { outline: box(-128, -168, 128, 168), spars: [], legs: [[-122, -160], [-122, 160], [122, 160]], red: [box(-128, -168, 128, 168)], yellow: [disc(0, -20, 70)], indigo: [], paper: [], tail: { from: [0, 168], len: 220, bows: 4 } },
  speck1: { outline: [[0, -132], [96, -30], [0, 150], [-96, -30]], spars: [], legs: [[0, -30]], red: [], yellow: [[[0, -132], [96, -30], [0, 150], [-96, -30]]], indigo: [], paper: [] },
  speck2: { outline: [[0, -132], [96, -30], [0, 150], [-96, -30]], spars: [], legs: [[0, -30]], red: [[[0, -132], [96, -30], [0, 150], [-96, -30]]], yellow: [], indigo: [], paper: [] },
};
// the edo kite's indigo band carries three wind strokes cut back to bare paper
ART.edo.paper = ([[[-104, 138], [104, 138]]] as P[][]).map((ctl, i) => carved(ctl, 5.5, 900 + i, { smooth: false, tail: 1 }));

// the tail: a ribbon trailing downwind from the kite's foot, a wave travelling down it
const tailPts = (k: Kite, p: Pose, t: number): P[] => { const a = ART[k.id].tail!, base = tf(p)(a.from), L = a.len * p.s, d: P = [0.5, 0.866], nrm: P = [-d[1], d[0]], out: P[] = []; for (let i = 0; i <= 40; i++) { const u = i / 40, s = u * L, A = (5 + 26 * u) * (k.s < 0.5 ? 0.5 : 1) * (0.8 + 0.4 * ramp(t)), w = A * Math.sin(u * 3.2 * Math.PI - t * 6.2 + k.sway[4]); out.push([base[0] + d[0] * s + nrm[0] * w - u * u * 30 * p.s, base[1] + d[1] * s + nrm[1] * w]); } return out; };
const bows = (k: Kite, pts: P[]): P[][] => { const n = ART[k.id].tail!.bows, sz = 15 * (k.s < 0.5 ? 0.55 : 1), out: P[][] = []; for (let i = 1; i <= n; i++) { const j = Math.round((i / (n + 0.3)) * (pts.length - 1)), a = pts[j - 1], b = pts[j], q = pts[j], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; out.push([[q[0], q[1]], [q[0] + nx * sz + dx / l * 4, q[1] + ny * sz + dy / l * 4], [q[0] + nx * sz - dx / l * 5, q[1] + ny * sz - dy / l * 5]], [[q[0], q[1]], [q[0] - nx * sz + dx / l * 4, q[1] - ny * sz + dy / l * 4], [q[0] - nx * sz - dx / l * 5, q[1] - ny * sz - dy / l * 5]]); } return out; };
// the line: a shallow catenary from the bridle point to the hidden flyer
const linePts = (k: Kite, p: Pose): P[] => { const b = tf(p)(ART[k.id].legs.length ? k.bridle : [0, 0]), a = k.anchor, L = Math.hypot(b[0] - a[0], b[1] - a[1]), sag = L * 0.07, out: P[] = []; for (let i = 0; i <= 24; i++) { const u = i / 24; out.push([b[0] + (a[0] - b[0]) * u, b[1] + (a[1] - b[1]) * u + sag * 4 * u * (1 - u)]); } return out; };

type KiteNow = { k: Kite; p: Pose; T: (q: P) => P; art: KiteArt; tail?: P[] };
const kitesAt = (t: number): KiteNow[] => KITES.map((k) => { const p = poseOf(k, t), art = ART[k.id]; return { k, p, T: tf(p), art, tail: art.tail ? tailPts(k, p, t) : undefined }; });
const silhouettes = (ks: KiteNow[]) => ks.map(({ T, art }) => art.outline.map(T));

// ---------------------------------------------------------------- the blocks
type Block = { id: string; color: string; alpha: number; reg: P; grain: number; seed: number; moves: boolean; box: [number, number, number, number]; cut: (c: Ctx, t: number) => void };
const knock = (c: Ctx, shapes: P[][]) => { c.save(); c.globalCompositeOperation = "destination-out"; fillAll(c, shapes, "#000"); c.restore(); };
const clipTo = (c: Ctx, pts: P[]) => { path(c, pts); c.clip(); };
const MIST_BANDS: [number, number, number, number, number][] = [[IN.x0 - 40, 168, 820, 46, 7], [1230, 352, IN.x1 + 40, 38, -5], [330, 486, 1290, 44, 4]];   // x0, y, x1, h, drift px/s
const mistBand = ([x0, y, x1, h, v]: [number, number, number, number, number], t: number, seed: number): P[] => { const o = v * t, r = h / 2, pts: P[] = []; for (let x = x0 + r; x <= x1 - r; x += 14) pts.push([x + o, y - r + Math.sin(x * 0.011 + seed) * 3]); for (let a = -90; a <= 90; a += 15) pts.push([x1 - r + o + Math.cos((a * Math.PI) / 180) * r * 1.6, y + Math.sin((a * Math.PI) / 180) * r]); for (let x = x1 - r; x >= x0 + r; x -= 14) pts.push([x + o, y + r + Math.sin(x * 0.013 + seed * 2) * 3]); for (let a = 90; a <= 270; a += 15) pts.push([x0 + r + o + Math.cos((a * Math.PI) / 180) * r * 1.6, y + Math.sin((a * Math.PI) / 180) * r]); return gouged(pts, 300 + seed, true, 1.4); };

const mistGrad = (c: Ctx, m: [number, number, number, number, number], t: number, col: string) => { const o = m[4] * t, g = c.createLinearGradient(m[0] + o, 0, m[2] + o, 0); g.addColorStop(0, col + "00"); g.addColorStop(0.16, col); g.addColorStop(0.8, col); g.addColorStop(1, col + "00"); return g; };
const knockMist = (c: Ctx, t: number) => { c.save(); c.globalCompositeOperation = "destination-out"; MIST_BANDS.forEach((m, i) => { path(c, mistBand(m, t, i)); c.fillStyle = mistGrad(c, m, t, "#000000"); c.fill(); }); c.restore(); };
const BLOCKS: Block[] = [
  { id: "key", color: SUMI, alpha: 0.95, reg: [0, 0], grain: 0.06, seed: 1, moves: true, box: [IN.x0, IN.y0, IN.x1, IN.y1], cut: (c, t) => {
    const k = (pts: P[], w: number, s: number, o = {}) => fillAll(c, [carved(pts, w, s, o)], SUMI);
    // the frame line
    k([[IN.x0, IN.y0], [IN.x1, IN.y0]], 3.4, 11, { smooth: false }); k([[IN.x1, IN.y0], [IN.x1, IN.y1]], 3.4, 12, { smooth: false }); k([[IN.x1, IN.y1], [IN.x0, IN.y1]], 3.4, 13, { smooth: false }); k([[IN.x0, IN.y1], [IN.x0, IN.y0]], 3.4, 14, { smooth: false });
    c.save(); path(c, box(IN.x0, IN.y0, IN.x1, IN.y1)); c.clip();
    // the land: the crest, the horizon, the headland and its pines
    k(CREST, 3.2, 20); k([[IN.x0, HORIZON], [1440, HORIZON]], 2.0, 21, { smooth: false }); k(HEADLAND.slice(0, -1), 2.4, 22);
    { const r = rng(33); for (let i = 0; i < 26; i++) { const x = 1520 + r() * 320, y = HORIZON - 38 + r() * 30; if (y < HEADLAND.reduce((m, q) => (Math.abs(q[0] - x) < 6 ? q[1] : m), 0) + 6) continue; const L = 8 + r() * 14; k([[x, y], [x + L / 2, y - 2.5], [x + L, y - 1]], 1.3, 36 + i, { tail: 0.5 }); } }
    // waves on the sea: short knife flicks
    { const r = rng(51); for (let i = 0; i < 46; i++) { const x = IN.x0 + 20 + r() * 1500, y = HORIZON + 8 + r() * 46; if (y > crestY(x) - 8) continue; const L = 10 + r() * 22; k([[x, y], [x + L / 2, y - 2], [x + L, y]], 1.2, 60 + i, { tail: 0.5 }); } }
    // the fence: each slat's edges, its split top, and two wires
    FENCE.forEach((s, i) => { const q = slat(s); k([q[0], q[1], q[2]], 1.9, 100 + i, { smooth: false }); k([q[2], q[3], q[4]], 1.6, 150 + i, { smooth: false }); });
    k(wire(0.3), 1.3, 200); k(wire(0.72), 1.3, 201);
    // marram grass
    TUFTS.forEach((tuft, j) => tuft.forEach((b, i) => k(bladePts(b, t), b.w * 0.55, 400 + j * 20 + i, { tail: 0.3 })));
    // the lines, above the crest only
    c.save(); clipTo(c, ABOVE);
    const ks = kitesAt(t);
    ks.forEach(({ k: kt }, i) => { const p = ks[i].p; k(linePts(kt, p), kt.s < 0.2 ? 1.0 : 1.4, 600 + i, { step: 0.05, tail: 1 }); });
    c.restore();
    // the kites: bridle legs, outline, spars, the sun disc's edge, the tails and their bows
    ks.forEach(({ k: kt, T, art, tail }, i) => {
      const w = kt.s < 0.5 ? 1.0 : 1;
      art.legs.forEach((g, j) => k([T(g), T(kt.bridle)], 0.9 * w, 700 + i * 10 + j, { step: 0.05, smooth: false, tail: 1 }));
      const o = art.outline.map(T); o.forEach((a, j) => k([a, o[(j + 1) % o.length]], (kt.s < 0.2 ? 2.6 : kt.s < 0.5 ? 2.2 : 3.6), 760 + i * 10 + j, { smooth: false }));
      art.spars.forEach(([sp, sw], j) => k(sp.map(T), sw * (kt.s < 0.5 ? kt.s * 2.4 : 1), 820 + i * 10 + j, { smooth: false }));
      if (kt.id === "edo") { const dd = disc(0, -46, 94, 28).map(T); k([...dd, dd[0], dd[1]], 2.6, 840); k([[-128, 92], [128, 92]].map((q) => T(q as P)), 2.0, 841, { smooth: false }); k([[-128, 108], [128, 108]].map((q) => T(q as P)), 2.0, 842, { smooth: false }); }
      if (kt.id === "diamond") { const dd = disc(0, -30, 34, 20).map(T); k([...dd, dd[0], dd[1]], 2.2, 850); }
      if (tail) { k(tail, kt.s < 0.5 ? 1.3 : 2.0, 870 + i, { step: 0.05, tail: 0.6 }); bows(kt, tail).forEach((bw, j) => { k([...bw, bw[0]], kt.s < 0.5 ? 1.0 : 1.6, 880 + i * 20 + j, { smooth: false }); }); }
    });
    c.restore();
  } },
  { id: "sky", color: SKY, alpha: 0.9, reg: [1.5, -1], grain: 0.32, seed: 2, moves: true, box: [IN.x0, IN.y0, IN.x1, HORIZON], cut: (c, t) => { fillAll(c, [box(IN.x0, IN.y0, IN.x1, HORIZON + 2)], SKY); knock(c, [HEADLAND, ...silhouettes(kitesAt(t))]); knockMist(c, t); } },
  { id: "sand", color: SAND, alpha: 0.92, reg: [-1, 1.5], grain: 0.26, seed: 3, moves: false, box: [IN.x0, 630, IN.x1, IN.y1], cut: (c) => { fillAll(c, [DUNE], SAND); } },
  { id: "mist", color: MIST, alpha: 0.85, reg: [-1.5, 0.5], grain: 0.2, seed: 5, moves: true, box: [IN.x0, 120, IN.x1, 540], cut: (c, t) => { MIST_BANDS.forEach((m, i) => { path(c, mistBand(m, t, i)); c.fillStyle = mistGrad(c, m, t, MIST); c.fill(); }); knock(c, silhouettes(kitesAt(t))); } },
  { id: "sea", color: SEA, alpha: 0.9, reg: [-2, 1], grain: 0.3, seed: 7, moves: false, box: [IN.x0, HORIZON - 10, IN.x1, 960], cut: (c) => { fillAll(c, [box(IN.x0, HORIZON, IN.x1, 960)], SEA); knock(c, [DUNE, HEADLAND, SURF]); } },
  { id: "head", color: HEAD, alpha: 0.9, reg: [1, -1], grain: 0.2, seed: 8, moves: false, box: [1420, 540, IN.x1, HORIZON + 10], cut: (c) => { fillAll(c, [HEADLAND], HEAD); } },
  { id: "green", color: GREEN, alpha: 0.9, reg: [2, 1], grain: 0.12, seed: 4, moves: true, box: [IN.x0, 480, IN.x1, 900], cut: (c, t) => { fillAll(c, TUFTS.flatMap((tuft, j) => tuft.map((b, i) => carved(bladePts(b, t), b.w * 1.5, 500 + j * 20 + i, { tail: 0.25 }))), GREEN); } },
  { id: "yellow", color: YELLOW, alpha: 0.92, reg: [-1, 1.5], grain: 0.1, seed: 6, moves: true, box: [IN.x0, IN.y0, IN.x1, 720], cut: (c, t) => { kitesAt(t).forEach(({ T, art }) => fillAll(c, art.yellow.map((s) => s.map(T)), YELLOW)); kitesAt(t).forEach(({ k, T, art }) => { if (k.id === "diamond" || k.id === "far") knock(c, art.red.map((s) => s.map(T))); }); } },
  { id: "wood", color: WOOD, alpha: 0.9, reg: [1, 2], grain: 0.3, seed: 9, moves: false, box: [700, 640, 1660, 1010], cut: (c) => { fillAll(c, FENCE.map(slat), WOOD); } },
  { id: "red", color: RED, alpha: 0.92, reg: [1, -1.5], grain: 0.12, seed: 10, moves: true, box: [IN.x0, IN.y0, IN.x1, 800], cut: (c, t) => { kitesAt(t).forEach(({ k, T, art, tail }) => { fillAll(c, art.red.map((s) => s.map(T)), RED); if (k.id === "far") knock(c, art.yellow.map((s) => s.map(T))); if (tail) fillAll(c, bows(k, tail), RED); }); } },
  { id: "shade", color: SHADE, alpha: 0.9, reg: [-1, -1], grain: 0.24, seed: 12, moves: false, box: [IN.x0, 640, IN.x1, IN.y1], cut: (c) => {
    bokashi(c, IN.x0, IN.x1, IN.y1 + 10, 800, SHADE, 61, DUNE);
    c.save(); clipTo(c, DUNE); RIPPLES.forEach((p, i) => fillAll(c, [carved(p, 2.4 + (p[1][1] - 700) / 180, 1200 + i, { tail: 0.5 })], SHADE));
    FENCE.forEach((s, i) => { const q = slat(s), h = s.base[1] - s.top[1]; fillAll(c, [gouged([q[4], q[0], [q[0][0] + h * 0.9, q[0][1] + h * 0.22], [q[4][0] + h * 0.9 + 6, q[4][1] + h * 0.2]], 1300 + i, true, 0.6)], SHADE); });   /* each slat's shadow, cast down-slope away from the sun */
    c.restore(); } },
  { id: "ai", color: AI, alpha: 0.92, reg: [0.5, 0], grain: 0.26, seed: 11, moves: true, box: [IN.x0, IN.y0, IN.x1, 560], cut: (c, t) => { const ks = kitesAt(t); bokashi(c, IN.x0, IN.x1, IN.y0, 400, AI, 841, box(IN.x0, IN.y0, IN.x1, 470)); knock(c, silhouettes(ks)); knockMist(c, t); ks.forEach(({ T, art }) => fillAll(c, art.indigo.map((s) => s.map(T)), AI)); knock(c, ART.diamond.red.map((s) => s.map(ks[1].T))); knock(c, ART.edo.paper.map((pp) => pp.map(ks[0].T))); } },
  { id: "deep", color: AI, alpha: 0.85, reg: [-1, 1], grain: 0.22, seed: 13, moves: false, box: [IN.x0, HORIZON - 10, IN.x1, 720], cut: (c) => { c.save(); clipTo(c, box(IN.x0, HORIZON, IN.x1, 960)); bokashi(c, IN.x0, IN.x1, HORIZON, HORIZON + 46, AI, 842); c.restore(); knock(c, [DUNE, HEADLAND]); } },
];

const scaleOf = (env: Env) => (env.W / W0) * env.scale;
const cutInto = (c: Ctx, env: Env, b: Block, t: number) => {
  const s = scaleOf(env); c.setTransform(s, 0, 0, s, b.reg[0] * s, b.reg[1] * s); c.save(); c.beginPath(); c.rect(IN.x0 - 2 - b.reg[0], IN.y0 - 2 - b.reg[1], IN.x1 - IN.x0 + 4, IN.y1 - IN.y0 + 4); c.clip(); b.cut(c, t); c.restore();
  grain(c, env, b.grain, [b.seed * 97 % 512, b.seed * 211 % 512], ((b.seed % 3) - 1) * 0.004);
};
const blockLayer = (env: Env, b: Block, t: number): Layer => {
  const DW = Math.round(env.W * env.scale), DH = Math.round(env.H * env.scale);
  if (!b.moves || t === 0) { const key = `kites:block:${b.id}:${env.W}x${env.H}@${env.scale}`; let L = env.cache.get(key) as Layer | undefined; if (L) return L; L = env.canvas(DW, DH); cutInto(L.ctx, env, b, 0); env.cache.set(key, L); return L; }
  const key = `kites:dyn:${b.id}:${env.W}x${env.H}@${env.scale}`; let L = env.cache.get(key) as Layer | undefined; if (!L) { L = env.canvas(DW, DH); env.cache.set(key, L); }
  const c = L.ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.clearRect(0, 0, DW, DH); cutInto(c, env, b, t); return L;
};
const kento = (c: Ctx, env: Env) => {
  const s = scaleOf(env); c.save(); c.setTransform(s, 0, 0, s, 0, 0); c.lineWidth = 1.2;
  const mark = (pts: P[]) => { c.strokeStyle = "rgba(255,252,240,0.8)"; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x - 0.8, y - 0.8) : c.moveTo(x - 0.8, y - 0.8))); c.stroke(); c.strokeStyle = "rgba(120,100,70,0.35)"; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x + 0.8, y + 0.8) : c.moveTo(x + 0.8, y + 0.8))); c.stroke(); };
  mark([[IN.x1 - 34, IN.y1 + 26], [IN.x1, IN.y1 + 26], [IN.x1, IN.y1 + 10]]); mark([[IN.x0 + 220, IN.y1 + 26], [IN.x0 + 300, IN.y1 + 26]]);
  c.restore();
};
const print = (c: Ctx, L: Layer, b: Block) => { c.globalCompositeOperation = "multiply"; c.globalAlpha = b.alpha; c.drawImage(L.canvas, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; };

// ---------------------------------------------------------------- the pulls
const RUB: Record<string, number> = { key: 30, sky: 14, sand: 14, mist: 10, sea: 10, head: 6, green: 8, yellow: 8, wood: 6, red: 10, shade: 12, ai: 14, deep: 8 };
const PAUSE = 2;
const PULLS = (() => { let t = 0; return BLOCKS.map((b, i) => { const p = { b, start: t, end: t + RUB[b.id] }; t = p.end + (i < BLOCKS.length - 1 ? PAUSE : 0); return p; }); })();
const DONE = PULLS[PULLS.length - 1].end;
(() => { if (DONE > WIND) throw new Error(`kites: pulls end at ${DONE}, after the wind (${WIND})`); })();

const sheet = (env: Env, n: number): Layer => {
  const key = `kites:sheet:${n}:${env.W}x${env.H}@${env.scale}`; let L = env.cache.get(key) as Layer | undefined; if (L) return L;
  for (const ck of [...env.cache.keys()]) if (ck.startsWith("kites:sheet:") && Math.abs(Number(ck.split(":")[2]) - n) > 1 && Number(ck.split(":")[2]) !== BLOCKS.length) env.cache.delete(ck);
  const DW = Math.round(env.W * env.scale), DH = Math.round(env.H * env.scale);
  L = env.canvas(DW, DH); const c = L.ctx; c.setTransform(1, 0, 0, 1, 0, 0);
  if (n > 0) c.drawImage(sheet(env, n - 1).canvas, 0, 0); else c.drawImage(washi(env).canvas, 0, 0);
  if (n > 0) { const b = BLOCKS[n - 1]; print(c, blockLayer(env, b, 0), b); if (n === 1) kento(c, env); }
  env.cache.set(key, L); return L;
};
const PAD = 300;
const rubBox = (b: Block) => ({ x0: clamp(b.box[0] - 20, 0, W0), y0: clamp(b.box[1] - 20, 0, H0), x1: clamp(b.box[2] + 20, 0, W0), y1: clamp(b.box[3] + 20, 0, H0) });
const pulls = (ctx: Ctx, f: number, env: Env) => {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  let n = 0; while (n < PULLS.length && f >= PULLS[n].end) n++;
  ctx.drawImage(sheet(env, n).canvas, 0, 0);
  const p = PULLS[n]; if (!p || f < p.start) return;
  const u = (f - p.start) / (p.end - p.start), s = scaleOf(env), DW = Math.round(env.W * env.scale), DH = Math.round(env.H * env.scale);
  const mk = `kites:mask:${DW}x${DH}`, m = (env.cache.get(mk) as Layer | undefined) ?? (() => { const t = env.canvas(DW, DH); env.cache.set(mk, t); return t; })(), c = m.ctx;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, DW, DH);
  c.setTransform(s, 0, 0, s, 0, 0); rubMask(c, rubPath(rubBox(p.b), PAD), u, PAD, p.b.seed * 7);
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-in"; c.drawImage(blockLayer(env, p.b, 0).canvas, 0, 0); c.globalCompositeOperation = "source-over";
  print(ctx, m, p.b);
};

// ---------------------------------------------------------------- the wind
// Every block is printed again each frame with the kites, grass and mist where the wind has put
// them. The sheet and the camera stay still: only what the wind moves changes.
const wind = (ctx: Ctx, local: number, env: Env) => {
  const t = local / FPS;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; ctx.drawImage(washi(env).canvas, 0, 0);
  BLOCKS.forEach((b, i) => { print(ctx, blockLayer(env, b, t), b); if (i === 0) kento(ctx, env); });
};

// the score: six bars at 120 bpm are the film's 12 s; its ring-out is faded over the last half second
const audio = (sr: number): [Float32Array, Float32Array] => {
  const n = Math.round((N / FPS) * sr), L = new Float32Array(n), R = new Float32Array(n), m = renderPiece(kiteDayScore(), sr), f = Math.round(0.5 * sr);
  for (let i = 0; i < n && i < m.L.length; i++) { const g = i > n - f ? (n - i) / f : 1; L[i] = m.L[i] * g; R[i] = m.R[i] * g; }
  return [L, R];
};

export const kites: Film = {
  // a woodblock print that pulls itself (13 blocks, 0-174), a breath, then the wind (180-360).
  meta: { title: "Kite day on the dunes · ukiyo-e woodblock", W: 1920, H: 1080, fps: FPS, bpm: BPM, durationFrames: N, raster: "cpu", kind: "drawing", holds: [[DONE, WIND, "the last pull lands; the print is still for a breath before the wind"]], poster: 330, score: { tempo: 120, form: "6 bars of 4/4: harp over a D drone while the blocks are pulled, a lift into the last pulls, hand drums and flute with the wind, home on D", grid: true }, sync: [{ frame: WIND, label: "the wind arrives" }] },
  assets: { images: {} },
  shots: [{ id: "pulls", start: 0, end: WIND, draw: pulls }, { id: "wind", start: WIND, end: N, draw: wind }],
  audio: Object.assign(audio, { scores: [kiteDayScore()] }),
};
