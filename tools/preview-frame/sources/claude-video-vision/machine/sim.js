// Larkspur run 7: the invented chain-reaction machine filmed in the demo video.
// Pure, deterministic simulation: marble down a switchback ramp, then a domino line.
// The gap before domino 10 is too wide, so domino 9 falls flat and the chain stops.
(function (root) {
  const W = 1920, H = 1080;
  const BENCH = 790;            // bench top (dominoes stand here)
  const R = 15;                 // marble radius
  const DH = 128, DW = 22;      // domino height / thickness
  const N = 14;
  const SPACING = 66;
  const FIRST = 666;            // left face of domino 1
  const BIG_GAP_AFTER = 9;      // gap after domino 9 is too wide
  const BIG_SPACING = 176;
  const GATE_OPEN = 0.9;        // s

  const doms = [];
  let x = FIRST;
  for (let i = 0; i < N; i++) {
    doms.push({ x, xr: x + DW });
    x += (i + 1 === BIG_GAP_AFTER) ? BIG_SPACING : SPACING;
  }

  // ---- marble path: rails (centre line of the marble) ----
  function arc(cx, cy, r, a0, a1, n) {
    const p = [];
    for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    return p;
  }
  // rail geometry (marble centre). Rails slope gently; switchbacks are half-circle bends.
  const path = [];
  const push = (pts) => { for (const q of pts) path.push(q); };
  push([[214, 268], [560, 330]]);                          // rail 1, left -> right
  push(arc(560, 380, 50, -Math.PI / 2, Math.PI / 2, 24));    // bend down
  push([[560, 430], [228, 494]]);                           // rail 2, right -> left
  push(arc(228, 544, 50, -Math.PI / 2, -Math.PI * 1.5, 24)); // bend down (left side)
  push([[228, 594], [520, 652]]);                           // rail 3, left -> right
  // run-out curve to the bench
  push(arc(520, 652 + 123, 123, -Math.PI / 2, -Math.PI / 2 + 0.95, 20).slice(1));
  push([[605, BENCH - R], [FIRST - R, BENCH - R]]);
  const RAILS = path.slice();

  // arc-length table
  const segLen = [0];
  for (let i = 1; i < path.length; i++) segLen.push(segLen[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  const total = segLen[segLen.length - 1];
  function at(s) {
    s = Math.max(0, Math.min(total, s));
    let i = 1; while (i < segLen.length - 1 && segLen[i] < s) i++;
    const t = (s - segLen[i - 1]) / ((segLen[i] - segLen[i - 1]) || 1);
    return [path[i - 1][0] + (path[i][0] - path[i - 1][0]) * t, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * t];
  }

  // ---- simulate ----
  const DT = 1 / 1200, TEND = 15;
  const G = 1500;                 // px/s^2 effective (rolling)
  const FR = 0.11;                // rolling resistance
  const K = 3 * 1000 / (2 * DH);  // domino angular gravity
  const samples = [];             // per 1/1200 s
  let s = 0, v = 0, phase = 'wait', mx = 0, mvx = 0, roll = 0;
  const th = new Float64Array(N), om = new Float64Array(N), started = new Array(N).fill(false), rest = new Array(N).fill(false);
  const events = {};

  function corner(i, a) { const d = doms[i]; return [d.xr + DH * Math.sin(a), BENCH - DH * Math.cos(a)]; }
  // signed side of point p against the left face of domino j at angle b (>0: outside / left)
  function side(p, j, b) {
    const d = doms[j];
    const ax = d.xr - DW * Math.cos(b), ay = BENCH - DW * Math.sin(b);
    const bx = ax + DH * Math.sin(b), by = ay - DH * Math.cos(b);
    // direction a->b ; left normal
    const ex = bx - ax, ey = by - ay;
    return (p[0] - ax) * ey - (p[1] - ay) * ex; // >0 when p is left of the face line
  }
  function limit(i) {
    // largest angle of domino i whose corner stays outside domino i+1
    if (i + 1 >= N) return Math.PI / 2;
    const b = th[i + 1];
    const reach = doms[i].xr + DH; // max x of corner
    if (reach < doms[i + 1].x - 0.5 && b < 1e-6) return Math.PI / 2;
    if (side(corner(i, Math.PI / 2), i + 1, b) > 0) return Math.PI / 2;
    let lo = 0, hi = Math.PI / 2;
    for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (side(corner(i, m), i + 1, b) > 0) lo = m; else hi = m; }
    return lo;
  }

  for (let step = 0; step <= TEND / DT; step++) {
    const t = step * DT;
    // marble
    if (phase === 'wait' && t >= GATE_OPEN) { phase = 'roll'; v = 20; }
    if (phase === 'roll') {
      const p0 = at(s), p1 = at(s + 1);
      const sinA = (p1[1] - p0[1]); // descending positive
      v += (G * sinA - FR * G * Math.sign(v)) * DT;
      if (v < 20) v = 20;
      s += v * DT; roll += v * DT / R;
      if (s >= total) { phase = 'hit'; events.hit = t; mx = at(total)[0]; mvx = -0.07 * v;
        started[0] = true; om[0] = v / DH * 0.5; }
    } else if (phase === 'hit') {
      mvx *= Math.pow(0.02, DT); mx += mvx * DT; roll += mvx * DT / R;
      if (Math.abs(mvx) < 3) mvx = 0;
    }
    // dominoes
    for (let i = 0; i < N; i++) {
      if (!started[i] || rest[i]) continue;
      om[i] += K * Math.sin(th[i] + 0.002) * DT;
      let nt = th[i] + om[i] * DT;
      const L = limit(i);
      if (nt >= L) {
        if (i + 1 < N && L < Math.PI / 2 - 1e-3) {
          if (!started[i + 1]) { started[i + 1] = true; om[i + 1] = om[i] * 0.5; events['d' + (i + 2)] = t; }
          nt = L; om[i] = Math.min(om[i], Math.max(0, om[i + 1]));
        } else { // hits the bench
          nt = Math.PI / 2;
          if (om[i] > 0.6) { om[i] = -om[i] * 0.22; if (!events['flat' + (i + 1)]) events['flat' + (i + 1)] = t; }
          else { om[i] = 0; rest[i] = true; }
        }
      }
      th[i] = Math.max(0, nt);
    }
    // keep leaning dominoes on their neighbour
    for (let i = N - 2; i >= 0; i--) if (started[i]) { const L = limit(i); if (th[i] > L) th[i] = L; }
    if (step % 10 === 0) samples.push({ s, phase, mx, roll, th: Array.from(th) });
  }

  function state(t) {
    const k = Math.max(0, Math.min(samples.length - 1, Math.round(t * 120)));
    const S = samples[k];
    let m;
    if (S.phase === 'hit') m = [S.mx, BENCH - R]; else m = at(S.s);
    return { marble: m, roll: S.roll, th: S.th, gate: Math.max(0, Math.min(1, (t - GATE_OPEN + 0.35) / 0.35)) };
  }

  root.LARK = { W, H, BENCH, R, DH, DW, N, doms, RAILS, state, events, GATE_OPEN };
})(typeof window !== 'undefined' ? window : globalThis);
