/* scene3: up the ladder, onto the Moon's hook, on. The town glows again, and only the moths know. */
'use strict';
function scene3(p, D) {
  const top = SKYY + 330, y = q => 806 + (top - 806) * ease(span(q, 0, 1.75));
  const cam = paperCam(p, 'town', { x: 960, y: 420, z: 1.12 }); cam.to({ x: 1000, y: SKYY + 70, z: 1.3 }, 0, 1.75); cam.to({ x: 960, y: SKYY + 250, z: .96 }, 2.1, 2.2);
  ladder(cam.stage, LADX, SKYY - 60, 806);
  const sign = hookSign(cam.stage, LADX + 330, SKYY + 10), lamp = lampPuppet(cam.stage), light = nightLight(cam.root), fl = moths(cam.stage, 13);
  stopClock(D, (q, f) => {
    cam.apply(q, f); sign.pose(q);
    const mv = q < 1.75 ? 1 : 0, k = Math.floor(q * 8) % 2 ? 1 : -1, on = q < 2.02 ? .25 : q < 2.1 ? 1 : q < 2.2 ? .4 : 1, yy = Math.floor(y(q) / 5) * 5, big = ease(span(q, 2.02, 2.7));
    lamp.pose({ x: LADX, y: yy + (mv ? 0 : 3 * Math.sin(q * 2)), s: 1.05, rot: mv ? 2 * k : 1.5 * Math.sin(q * 1.7), legL: 16 * k * mv, legR: -16 * k * mv, armL: mv ? 158 - 16 * k : 70, armR: mv ? -158 - 16 * k : -70, on, look: q > 2.9 ? .5 * Math.sin((q - 2.9) * 2.6) : 0, ey: mv ? -.8 : q > 2.9 ? -.2 : .3,
      mouth: mv ? 'A' : q < 2.3 ? 'A' : q > 3.3 && q < 3.75 ? 'wobble' : 'grin', shut: q > 1.8 && q < 2.02 || blinking(q, [3.1]) }, f);
    const lx = LADX, ly = top - 268 * 1.05, [sx, sy, z] = toScreen(cam, q, lx, yy - 268 * 1.05);
    light.set({ x: sx, y: sy, r: (380 + 1050 * big) * z, dark: .90 - .22 * big, glow: .4 * on + .45 * big });
    fl.pose(q, (i, t) => { const u = ease(span(t, 2.35 + i * .09, 3.35 + i * .09)), a = i * 2.4 + (t - 2.3) * (1.5 + (i % 3) * .35) * (i % 2 ? 1 : -1), r = 120 + (i % 5) * 20 + 10 * Math.sin(t * 5 + i), fx = i % 2 ? -200 - i * 40 : 2100 + i * 30, fy = 340 - i * 40;
      const tx = lx + Math.cos(a) * r * 1.15, ty = ly + Math.sin(a) * r * .85; return [fx + (tx - fx) * u, fy + (ty - fy) * u + 26 * Math.sin(t * 9 + i * 2) * (1 - u), (a * 57.3 + 90 * (i % 2 ? 1 : -1)) % 360 * .25, 1.0 + (i % 3) * .18]; });
  });
}
