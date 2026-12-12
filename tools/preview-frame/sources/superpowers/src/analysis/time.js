// Clock strings for splits: m:ss under an hour, h:mm:ss above. Rounds to whole seconds first,
// so 59.6 s reads 1:00, never 0:60.
const pad = (n) => String(n).padStart(2, '0');

export function fmtClock(seconds) {
  const s = Math.round(Math.abs(seconds));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(r)}` : `${m}:${pad(r)}`;
}

// Signed difference, e.g. +1:14 lost, −0:08 gained (U+2212 minus, so columns line up).
export function fmtDelta(seconds) {
  const s = Math.round(seconds);
  if (s === 0) return '0:00';
  return (s > 0 ? '+' : '−') + fmtClock(s);
}
