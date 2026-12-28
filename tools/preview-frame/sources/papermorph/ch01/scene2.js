/* scene2: the shore, where everyone looks up at the feathers; then the sun, and he does not turn back. */
'use strict';
function scene2(p, D) {
  const CUT = 2.0, a = paperCam(p, 'panel', { x: 1000, y: 610, z: 1.0 }), b = paperCam(p, 'panel', { x: 900, y: -1130, z: .98 });
  a.to({ y: 560, z: 1.06 }, 0, 2.4); b.to({ x: SUNX, y: SUNY, z: 1.386 }, CUT + .2, 1.75);
  const rain = feathers(a.world, 13, 1.0), me = icarus(b.stage), loose = feathers(b.stage, 7, .8);
  stopClock(D, (q, f) => {
    const w = q < CUT; vis(a.root, w); vis(b.root, !w);
    if (w) { a.move('far', k => `translate(${(8 * Math.sin(k * 1.2)).toFixed(1)} ${(4 * Math.sin(k * 2)).toFixed(1)})`); a.move('near', k => `translate(${(-12 * Math.sin(k * 1.2)).toFixed(1)} 0)`); a.apply(q, f);
      rain.pose(q, (i, t) => { const v = t + .55 + (i * 7 % 13) * .11, x = 420 + (i * 353 % 1240); return [x + 34 * Math.sin(v * 3 + i * 1.7), -190 + (i * 131 % 420) + 175 * v, 90 + 58 * Math.sin(v * 3 + i * 1.7 + 1), .85 + (i % 3) * .2]; }); return; }
    const u = q - CUT, k = Math.min(1, u / 1.7), e = Math.pow(k, 1.25); b.apply(q, f);
    const fp = Math.cos(u * 2 * Math.PI * 1.3), x = 560 + (SUNX - 560) * e, y = -900 + (SUNY + 40 + 900) * e;
    me.pose({ x, y: y - 12 * fp * (1 - k), s: .92 - .42 * e, rot: 52 - 14 * e, flap: fp * .95, head: -34, aN: -170, fN: -4, aF: -152, fF: -8, lN: 4 + 5 * fp, sN: 16, lF: 20 - 5 * fp, sF: 22 }, f);
    loose.pose(u, (i, t) => { const v = t - i * .2; if (v < 0) return null; const ee = Math.pow(Math.min(1, i * .2 / 1.7), 1.25); return [500 + (SUNX - 560) * ee + 24 * Math.sin(v * 4 + i), -860 + (SUNY + 900) * ee + 190 * v, 100 + 60 * Math.sin(v * 4 + i), 1]; });
  });
}
