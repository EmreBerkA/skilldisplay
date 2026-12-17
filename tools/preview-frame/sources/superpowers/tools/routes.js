// Least-cost routes over a cost grid, and turning a route into a timed GPS track.

// A* on an 8-connected grid. cost[k] is the cost of crossing cell k per unit length (>= min cost);
// returns the cells from `from` to `to` inclusive, as [x, y] grid coordinates.
export function leastCostPath(cost, w, h, from, to) {
  const n = w * h, g = new Float64Array(n).fill(Infinity), came = new Int32Array(n).fill(-1);
  const closed = new Uint8Array(n);
  let minCost = Infinity;
  for (let k = 0; k < n; k++) if (cost[k] < minCost) minCost = cost[k];
  const start = from[1] * w + from[0], goal = to[1] * w + to[0];
  const heur = (k) => {
    const dx = Math.abs((k % w) - to[0]), dy = Math.abs(((k / w) | 0) - to[1]);
    return minCost * (Math.max(dx, dy) + (Math.SQRT2 - 1) * Math.min(dx, dy));
  };
  // binary heap of [f, k]
  const heapF = [], heapK = [];
  const push = (f, k) => {
    let i = heapF.length; heapF.push(f); heapK.push(k);
    while (i > 0) { const p = (i - 1) >> 1; if (heapF[p] <= f) break; heapF[i] = heapF[p]; heapK[i] = heapK[p]; i = p; }
    heapF[i] = f; heapK[i] = k;
  };
  const pop = () => {
    const k = heapK[0], lastF = heapF.pop(), lastK = heapK.pop();
    if (heapF.length) {
      let i = 0;
      for (;;) {
        let c = 2 * i + 1; if (c >= heapF.length) break;
        if (c + 1 < heapF.length && heapF[c + 1] < heapF[c]) c++;
        if (heapF[c] >= lastF) break;
        heapF[i] = heapF[c]; heapK[i] = heapK[c]; i = c;
      }
      heapF[i] = lastF; heapK[i] = lastK;
    }
    return k;
  };
  g[start] = 0; push(heur(start), start);
  const DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1];
  while (heapF.length) {
    const k = pop();
    if (closed[k]) continue;
    if (k === goal) break;
    closed[k] = 1;
    const x = k % w, y = (k / w) | 0;
    for (let d = 0; d < 8; d++) {
      const nx = x + DX[d], ny = y + DY[d];
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const nk = ny * w + nx;
      if (closed[nk]) continue;
      const step = (d < 4 ? 1 : Math.SQRT2) * (cost[k] + cost[nk]) / 2;
      const ng = g[k] + step;
      if (ng < g[nk]) { g[nk] = ng; came[nk] = k; push(ng + heur(nk), nk); }
    }
  }
  const path = [];
  for (let k = goal; k !== -1; k = came[k]) { path.push([k % w, (k / w) | 0]); if (k === start) break; }
  return path.reverse();
}

// Corner cutting (Chaikin), keeping the end points.
export function chaikin(pts, rounds = 2) {
  let p = pts;
  for (let r = 0; r < rounds; r++) {
    const out = [p[0]];
    for (let i = 0; i < p.length - 1; i++) {
      const [ax, ay] = p[i], [bx, by] = p[i + 1];
      out.push([ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25], [ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75]);
    }
    out.push(p[p.length - 1]);
    p = out;
  }
  return p;
}

// Walk a route at a speed that depends on where you are; one [t, x, y] sample per second.
// paceAt(x, y) is the slowdown factor (1 = runnable forest); slowAt(x, y) lets the caller add
// braking near controls; dwell adds standing time at given points.
export function walk(route, { speed, paceAt, slowAt = () => 1, jitter = () => 0, t0 = 0 }) {
  const out = [];
  let t = t0, seg = 0, u = 0, carry = 0;
  const pos = () => {
    const [ax, ay] = route[seg], [bx, by] = route[Math.min(seg + 1, route.length - 1)];
    return [ax + (bx - ax) * u, ay + (by - ay) * u];
  };
  let p = pos();
  out.push([t, p[0], p[1]]);
  const dt = 0.25;
  while (seg < route.length - 1) {
    const v = speed * (1 + jitter(t)) / (paceAt(p[0], p[1]) * slowAt(p[0], p[1]));
    let move = v * dt;
    while (move > 0 && seg < route.length - 1) {
      const [ax, ay] = route[seg], [bx, by] = route[seg + 1];
      const len = Math.hypot(bx - ax, by - ay) || 1e-9, left = (1 - u) * len;
      if (move < left) { u += move / len; move = 0; } else { move -= left; seg++; u = 0; }
    }
    p = pos(); t += dt; carry += dt;
    if (carry >= 1 - 1e-9) { carry = 0; out.push([Math.round(t * 100) / 100, p[0], p[1]]); }
  }
  if (out[out.length - 1][0] !== Math.round(t * 100) / 100) out.push([Math.round(t * 100) / 100, p[0], p[1]]);
  return out;
}
