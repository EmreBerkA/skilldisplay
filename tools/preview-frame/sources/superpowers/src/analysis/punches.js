// Control punches from a GPS track alone.
//
// Controls are taken in course order, then the finish. A control is punched the first moment the
// track comes within `radius` of it after the previous punch. The moment is found on the segment
// between samples (circle–segment intersection), so a watch that logs every few seconds can step
// over a circle without missing it. A control never reached is null (a mispunch), and the search
// for the next one restarts from the last good punch.

// First u in [uMin, 1] where the point a + u (b - a) is within r of c, or -1.
function enterCircle(a, b, c, r, uMin) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const fx = a[0] - c[0], fy = a[1] - c[1];
  const A = dx * dx + dy * dy, B = 2 * (fx * dx + fy * dy), C = fx * fx + fy * fy - r * r;
  const inside = (u) => {
    const px = fx + u * dx, py = fy + u * dy;
    return px * px + py * py <= r * r + 1e-9;
  };
  if (inside(uMin)) return uMin;
  if (A === 0) return -1; // a stationary segment that starts outside never enters
  const disc = B * B - 4 * A * C;
  if (disc < 0) return -1;
  const u = (-B - Math.sqrt(disc)) / (2 * A); // the entering root
  return u >= uMin && u <= 1 ? u : -1;
}

export function detectPunches(track, course, { radius = 10 } = {}) {
  const targets = [...course.controls.map((c) => [c.x, c.y]), course.finish];
  const punches = [];
  let seg = 0, uFrom = 0; // where the search for the next control starts

  for (const target of targets) {
    let found = null;
    for (let i = seg; i < track.length - 1; i++) {
      const a = [track[i][1], track[i][2]], b = [track[i + 1][1], track[i + 1][2]];
      const u = enterCircle(a, b, target, radius, i === seg ? uFrom : 0);
      if (u >= 0) {
        const t = track[i][0] + u * (track[i + 1][0] - track[i][0]);
        found = { t, seg: i, u };
        break;
      }
    }
    if (found) {
      punches.push(found.t);
      seg = found.seg;
      uFrom = found.u;
    } else {
      punches.push(null); // mispunch: keep searching the next control from the last good punch
    }
  }
  return punches;
}
