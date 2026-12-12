// The replay camera: a list of shots { t, cx, cy, scale } (map metres, pixels per metre).
// Between two shots the centre eases (smoothstep) and the scale moves geometrically, so a zoom
// feels even all the way in. Before the first shot and after the last, the camera holds.
const ease = (u) => u * u * (3 - 2 * u);

export function cameraAt(t, shots) {
  const pick = ({ cx, cy, scale }) => ({ cx, cy, scale });
  if (t <= shots[0].t) return pick(shots[0]);
  for (let i = 0; i < shots.length - 1; i++) {
    const a = shots[i], b = shots[i + 1];
    if (t < b.t) {
      const u = ease((t - a.t) / (b.t - a.t));
      return { cx: a.cx + (b.cx - a.cx) * u, cy: a.cy + (b.cy - a.cy) * u, scale: a.scale * Math.pow(b.scale / a.scale, u) };
    }
  }
  return pick(shots[shots.length - 1]);
}
