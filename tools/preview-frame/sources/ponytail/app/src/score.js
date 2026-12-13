// WA 122 cm face: ten rings of 6.1 cm, the inner ten (X) half that.
export const FACE = { radius: 61, ring: 6.1, shaft: 0.29 };

// An arrow that touches a line scores the higher ring.
export function scoreArrow({ x, y }, face = FACE) {
  const edge = Math.hypot(x, y) - face.shaft;
  if (edge > face.radius) return { value: 0, label: 'M' };
  if (edge <= face.ring / 2) return { value: 10, label: 'X' };
  const value = Math.min(10, 10 - Math.floor(edge / face.ring));
  return { value, label: String(value) };
}

export function scoreEnd(arrows, face = FACE) {
  const scores = arrows.map(a => scoreArrow(a, face)).sort((a, b) => b.value - a.value || (b.label === 'X') - (a.label === 'X'));
  return { scores, total: scores.reduce((s, a) => s + a.value, 0) };
}

export function runningTotals(ends, face = FACE) {
  let sum = 0;
  return ends.map(end => (sum += scoreEnd(end.arrows, face).total));
}

export const countLabel = (ends, label, face = FACE) =>
  ends.flatMap(e => e.arrows).filter(a => scoreArrow(a, face).label === label).length;
