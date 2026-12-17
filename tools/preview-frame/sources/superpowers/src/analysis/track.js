// A track is an array of [t, x, y] samples: seconds from the start, map metres, sorted by t.

export const distance = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

// Index of the last sample with t <= time (binary search); -1 before the first sample.
export function sampleIndex(track, time) {
  let lo = 0, hi = track.length - 1;
  if (time < track[0][0]) return -1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (track[mid][0] <= time) lo = mid; else hi = mid - 1;
  }
  return lo;
}

// Position at a time, interpolated between samples; clamped to the first and last sample.
export function positionAt(track, time) {
  const i = sampleIndex(track, time);
  if (i < 0) return [track[0][1], track[0][2]];
  if (i >= track.length - 1) { const l = track[track.length - 1]; return [l[1], l[2]]; }
  const [t0, x0, y0] = track[i], [t1, x1, y1] = track[i + 1];
  const u = t1 > t0 ? (time - t0) / (t1 - t0) : 0;
  return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u];
}

// Distance run between two times: the partial segments at both ends plus every whole one between.
export function trackLength(track, t0, t1) {
  if (t1 <= t0) return 0;
  let len = 0, prev = positionAt(track, t0);
  for (let i = Math.max(0, sampleIndex(track, t0) + 1); i < track.length && track[i][0] < t1; i++) {
    const p = [track[i][1], track[i][2]];
    len += distance(prev, p);
    prev = p;
  }
  return len + distance(prev, positionAt(track, t1));
}

// How direct a leg was: straight line from control to control over the distance actually run (0..1).
export function routeEfficiency(track, t0, t1, from, to) {
  const run = trackLength(track, t0, t1);
  return run > 0 ? Math.min(1, distance(from, to) / run) : 0;
}
