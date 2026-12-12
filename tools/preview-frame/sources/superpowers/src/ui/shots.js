// The film's camera plan: the whole course, then the leg with the biggest mistake, then the whole
// course again. Pure: takes the control points, the mistakes (biggest first) and the view and map
// sizes, returns the shots for cameraAt().

export function planShots({ pts, mistakes, view: [VW, VH], map: [MW, MH] }) {
  const fit = (minX, minY, maxX, maxY, pad) => ({
    cx: (minX + maxX) / 2, cy: (minY + maxY) / 2,
    scale: Math.min(VW / (maxX - minX + 2 * pad), VH / (maxY - minY + 2 * pad)),
  });
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const whole = fit(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), 115);
  // keep the view on the map
  const inMap = (c0) => {
    const c = { ...c0, scale: Math.max(c0.scale, VW / MW, VH / MH) };
    const hw = VW / 2 / c.scale, hh = VH / 2 / c.scale;
    return { ...c, cx: Math.min(MW - hw, Math.max(hw, c.cx)), cy: Math.min(MH - hh, Math.max(hh, c.cy)) };
  };
  const big = mistakes[0];
  if (!big) {
    // a clean race: nothing to go in on, a slow push over the whole course
    return { shots: [{ t: 0, ...whole, scale: whole.scale * 0.97 }, { t: 11.8, ...whole, scale: whole.scale * 1.02 }].map(inMap), whole: inMap(whole) };
  }
  const a = pts[big.leg - 1], b = pts[big.leg];
  const legBox = fit(Math.min(a[0], b[0], big.cx - big.r), Math.min(a[1], b[1], big.cy - big.r) - 30,
    Math.max(a[0], b[0], big.cx + big.r), Math.max(a[1], b[1], big.cy + big.r), 60);
  const shots = [
    { t: 0, ...whole, scale: whole.scale * 0.97 },
    { t: 2.3, ...whole },
    { t: 4.0, ...legBox },
    { t: 8.5, cx: legBox.cx + 18, cy: legBox.cy + 6, scale: legBox.scale * 1.05 },
    { t: 9.9, ...whole, scale: whole.scale * 1.01 },
    { t: 11.8, ...whole, scale: whole.scale * 1.025 },
  ].map(inMap);
  return { shots, whole: inMap(whole) };
}
