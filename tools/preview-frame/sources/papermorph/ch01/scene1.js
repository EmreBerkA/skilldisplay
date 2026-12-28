/* scene1: the top of the labyrinth. He lifts the wings, drops off the edge, and goes up. */
'use strict';
function scene1(p, D) {
  const cam = paperCam(p, 'panel', { x: 330, y: -80, z: 1.22 }), TOP = 62, S = .86, GO = 1.0;
  cam.to({ x: 640, y: -455, z: .84 }, GO, 2.0);
  const me = icarus(cam.stage), fl = feathers(cam.stage, 3, .8), SX = 150;
  stopClock(D, (q, f) => {
    cam.move('clouds', k => `translate(${(-k * 14).toFixed(1)} 0)`); cam.move('far', k => `translate(${(10 * Math.sin(k * 1.2)).toFixed(1)} ${(3 * Math.sin(k * 2)).toFixed(1)})`); cam.move('near', k => `translate(${(-12 * Math.sin(k * 1.2)).toFixed(1)} 0)`); cam.apply(q, f);
    const u = Math.max(0, q - GO), k = Math.min(1, u / 3.2), cr = span(q, .45, .9) * (q < GO ? 1 : 0), up = span(q, .1, .7);
    if (u <= 0) me.pose({ x: SX - 8 * cr, y: TOP - 222 * S + 46 * cr * S, s: S, rot: 4 + 12 * cr, flap: -.55 + 1.35 * up, head: -4 - 8 * cr, aN: -60 - 60 * up, fN: -14, aF: -70 - 55 * up, fF: -14, lN: -14 - 42 * cr, sN: 14 + 78 * cr, lF: -2 - 48 * cr, sF: 6 + 88 * cr }, f);
    else { const x = SX + 760 * Math.pow(k, .85), y = TOP - 222 * S + 250 * Math.sin(Math.min(1, u / .75) * Math.PI) * .42 - 500 * Math.pow(k, 1.35), fp = Math.cos((u - .0) * 2 * Math.PI * 1.15);
      me.pose({ x, y: y - 14 * fp, s: S, rot: 74 - 24 * span(q, GO + .5, GO + 1.5), flap: fp * .95, head: -44, aN: -168, fN: -6, aF: -150, fF: -12, lN: 6 + 5 * fp, sN: 20, lF: 24 - 5 * fp, sF: 26 }, f); }
    fl.pose(q, (i, t) => { const v = t - 2.05 - i * .28; if (v < 0) return null; return [560 + i * 70 + 26 * Math.sin(v * 4 + i), -300 - i * 60 + 150 * v, 60 + 46 * Math.sin(v * 4 + i * 2), 1]; });
  });
}
