// Builds data/harrowmoor.json: the map's line features, the course, and two simulated runners.
// Usage: node tools/build-data.js [seed]
//
// Everything here is invented sample data: the terrain, the course and the two runners ("You" and
// "Winner"). The runners are virtual orienteers who take least-cost routes through the terrain's
// runnability; "You" prefers paths a little more, and makes two navigation errors: a parallel error
// on leg 7 (follows the wrong slope, searches, relocates) and an overshoot on leg 11.

import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { makeTerrain, cover, rng, RES } from './terrain.js';
import { leastCostPath, chaikin, walk } from './routes.js';

const round1 = (v) => Math.round(v * 10) / 10;

export function buildData(seed = 7) {
  const t = makeTerrain(seed);
  const { W, H } = t;
  const toCell = ([x, y]) => [Math.max(0, Math.min(W - 1, Math.round(x / RES))), Math.max(0, Math.min(H - 1, Math.round(y / RES)))];
  const toM = ([i, j]) => [i * RES, j * RES];
  const route = (cost, a, b) => leastCostPath(cost, W, H, toCell(a), toCell(b)).map(toM);

  // 1. Paths on the map: routes that follow the ground, the way old paths do.
  const pathCost = new Float32Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = i * RES, y = j * RES, c = cover(t, x, y), s = t.slope(x, y);
    pathCost[j * W + i] = c === 7 ? 1e4 : (1 + 140 * s * s) * (c === 6 ? 3 : c === 3 ? 2.2 : c === 2 ? 1.5 : 1);
  }
  const simplify = (pts, step = 6) => pts.filter((_, i) => i % step === 0 || i === pts.length - 1);
  const mkPath = (a, b, kind) => ({ kind, pts: chaikin(simplify(route(pathCost, a, b)), 3).map(([x, y]) => [round1(x), round1(y)]) });
  const paths = [
    mkPath([0, 330], [1600, 250], 'track'),
    mkPath([760, 0], [930, 1000], 'path'),
    mkPath([1180, 285], [1600, 640], 'path'),
    mkPath([395, 790], [860, 640], 'path'),
    mkPath([300, 0], [520, 330], 'narrow'),
  ];

  // 2. The course: start, 12 controls on features, finish. Each control snaps to the nearest
  // boulder, knoll, depression or cliff foot within 70 m of where the setter wanted it.
  const feats = [
    ...t.boulders.map(([x, y]) => ({ x, y, what: 'boulder' })),
    ...t.knolls.map(([x, y]) => ({ x, y, what: 'knoll' })),
    ...t.depressions.map(([x, y]) => ({ x, y, what: 'depression' })),
    ...t.cliffs.map((c) => ({ x: c.x + c.down[0] * 6, y: c.y + c.down[1] * 6, what: 'cliff foot' })),
  ].filter((f) => cover(t, f.x, f.y) < 4);
  const wanted = [[430, 115], [700, 330], [560, 520], [880, 600], [1070, 430], [1000, 170], [1330, 110],
    [1480, 400], [1250, 570], [1470, 880], [1050, 860], [760, 870]];
  const used = new Set();
  const controls = wanted.map(([x, y], n) => {
    let best = null, bd = 70;
    for (const f of feats) { const d = Math.hypot(f.x - x, f.y - y); if (d < bd && !used.has(f)) { bd = d; best = f; } }
    if (best) used.add(best);
    const p = best ?? { x, y, what: 'vegetation boundary' };
    return { code: 31 + n * 3 + (n % 2), x: round1(p.x), y: round1(p.y), what: p.what };
  });
  const course = { name: 'Middle · M21', start: [215, 245], controls, finish: [470, 905] };

  // 3. Runners: pace by cover and slope, faster on paths, cliffs and the lake impassable.
  const paceOf = [1, 1.4, 2.1, 4.6, 0.86, 0.96, 1.75, 1e3];
  const onPath = new Float32Array(W * H).fill(1);
  for (const p of paths) for (let i = 0; i < p.pts.length - 1; i++) {
    const [ax, ay] = p.pts[i], [bx, by] = p.pts[i + 1], len = Math.hypot(bx - ax, by - ay);
    for (let s = 0; s <= len; s += 1) {
      const [ci, cj] = toCell([ax + (bx - ax) * s / len, ay + (by - ay) * s / len]);
      onPath[cj * W + ci] = p.kind === 'track' ? 0.66 : p.kind === 'path' ? 0.72 : 0.8;
    }
  }
  const blocked = new Uint8Array(W * H);
  for (const c of t.cliffs) for (let i = 0; i < c.pts.length - 1; i++) {
    const [ax, ay] = c.pts[i], [bx, by] = c.pts[i + 1], len = Math.hypot(bx - ax, by - ay);
    for (let s = 0; s <= len; s += 0.5) { const [ci, cj] = toCell([ax + (bx - ax) * s / len, ay + (by - ay) * s / len]); blocked[cj * W + ci] = 1; }
  }
  const pace = (x, y, pathLove = 1) => {
    const [i, j] = toCell([x, y]), k = j * W + i;
    if (blocked[k]) return 50;
    const p = onPath[k] < 1 ? Math.pow(onPath[k], pathLove) : paceOf[cover(t, x, y)];
    return p * (1 + 4.5 * t.slope(x, y));
  };
  const costGrid = (pathLove) => {
    const g = new Float32Array(W * H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) g[j * W + i] = pace(i * RES, j * RES, pathLove);
    return g;
  };

  // a compass bearing run: nearly straight, with the small weave of someone dodging trees
  const bearing = (a, b, weave) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(len / 4));
    const nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
    return [...Array(n + 1).keys()].map((k) => {
      const u = k / n, w = weave * Math.sin(u * Math.PI) * Math.sin(u * 9.0 + 1.3);
      return [a[0] + (b[0] - a[0]) * u + nx * w, a[1] + (b[1] - a[1]) * u + ny * w];
    });
  };

  const points = [course.start, ...controls.map((c) => [c.x, c.y]), course.finish];
  const runner = (name, { speed, pathLove, errors = {}, seedOff }) => {
    const cost = costGrid(pathLove), r = rng(seed * 101 + seedOff);
    const phase = r() * 100;
    const jitter = (tt) => 0.045 * Math.sin(tt / 23 + phase) + 0.03 * Math.sin(tt / 7.3 + phase * 2);
    let track = [], tNow = 0;
    for (let leg = 0; leg < points.length - 1; leg++) {
      const a = points[leg], b = points[leg + 1];
      let pts;
      const e = errors[leg + 1];
      if (e?.type === 'parallel') {
        // follows a parallel feature to the wrong spot, circles it looking for the flag, relocates
        const wrong = [b[0] + e.off[0], b[1] + e.off[1]];
        const loop = [];
        for (let k = 0; k <= 16; k++) { const ang = e.loopStart + (k / 16) * Math.PI * 2 * 1.1; loop.push([wrong[0] + Math.cos(ang) * e.loopR * (1 + 0.25 * Math.sin(k)), wrong[1] + Math.sin(ang) * e.loopR]); }
        // on a bearing, straight through the forest: the error is in the direction, not the route choice
        pts = [...bearing(a, wrong, 5), ...loop, ...bearing(loop[loop.length - 1], b, 3)];
      } else if (e?.type === 'overshoot') {
        const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
        const past = [b[0] + dx / l * e.by + dy / l * 18, b[1] + dy / l * e.by - dx / l * 18];
        pts = [...route(cost, a, past), ...route(cost, past, b)];
      } else {
        pts = route(cost, a, b);
      }
      pts = chaikin(simplify(pts, 3), 2);
      pts[pts.length - 1] = b.slice();
      const slowAt = (x, y) => { const d = Math.hypot(x - b[0], y - b[1]); return d < 18 ? 1.6 - 0.6 * (d / 18) : 1; };
      const legSpeed = speed * (1 + 0.07 * (r() - 0.5)); // some legs simply go better than others
      const legTrack = walk(pts, { speed: legSpeed, paceAt: (x, y) => pace(x, y, pathLove), slowAt, jitter, t0: tNow });
      if (track.length) legTrack.shift();
      track.push(...legTrack);
      tNow = legTrack[legTrack.length - 1][0];
      if (leg < points.length - 2) { tNow += 2; track.push([tNow, b[0], b[1]]); } // punching
    }
    // GPS: a few metres of slow wander, never enough to move a punch
    const nx = rng(seed * 7 + seedOff), ph = [nx() * 50, nx() * 50];
    track = track.map(([tt, x, y], i) => {
      const k = i === 0 || i === track.length - 1 ? 0 : 1;
      return [round1(tt), round1(x + k * 1.8 * Math.sin(tt / 19 + ph[0])), round1(y + k * 1.8 * Math.sin(tt / 23 + ph[1]))];
    });
    return { name, track };
  };

  const runners = [
    runner('You', {
      speed: 3.72, pathLove: 1.6, seedOff: 1,
      errors: { 7: { type: 'parallel', off: [45, 120], loopR: 27, loopStart: -1.2 }, 11: { type: 'overshoot', by: 70 } },
    }),
    runner('Winner', { speed: 4.12, pathLove: 1, seedOff: 2 }),
  ];

  return {
    area: 'Harrowmoor', scale: '1:10 000', contour: 5, seed, width: t.width, height: t.height_m,
    paths, course, runners,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const d = buildData(Number(process.argv[2] ?? 7));
  mkdirSync(new URL('../data/', import.meta.url), { recursive: true });
  writeFileSync(new URL('../data/harrowmoor.json', import.meta.url), JSON.stringify(d));
  console.log('wrote data/harrowmoor.json:', d.runners.map((r) => `${r.name} ${r.track.length} samples`).join(', '));
}
