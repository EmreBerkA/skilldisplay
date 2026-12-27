/* scene2: it walks off, the street goes dark, and the smallest lamp looks up. */
'use strict';
function scene2(p, D) {
  const cam = paperCam(p, 'town', { x: 800, y: 500, z: 1.08 }); cam.to({ x: 700, y: 560, z: 1.45 }, .9, 1.5);
  ladder(cam.stage, LADX, SKYY - 60, 806);
  const lamp = lampPuppet(cam.stage), moon = moonPuppet(cam.stage), light = nightLight(cam.root);
  const x0 = LADX + 40, walkT = 1.7;
  stopClock(D, (q, f) => {
    cam.apply(q, f);
    const n = Math.floor(q * 6), k = n % 2 ? 1 : -1, x = x0 + 760 * Math.min(1, n / 6 / walkT);
    moon.pose({ x, y: 604 + (k > 0 ? -9 : 0), s: .92, rot: 4 * k, legL: 24 * k, legR: -24 * k, armL: 22 + 16 * k, armR: -26 - 5 * k, look: .9, mouth: 'smile', shut: false }, f);
    const up = q > 1.65, go = Math.max(0, q - 2.35), gn = Math.floor(go * 6), gk = go > 0 ? (gn % 2 ? 1 : -1) : 0, hop = q > 2.05 && q < 2.25 ? -26 : 0;
    lamp.pose({ x: 560 + Math.min(1, go / .95) * 330, y: 806, s: 1.0, look: up ? .35 : Math.min(1, .5 + q * .5), ey: up ? -1 : 0, head: up ? -7 : 3, bob: hop + (gk > 0 ? -7 : 0), legL: 20 * gk, legR: -20 * gk, armL: hop ? 95 : 14 + 14 * gk, armR: hop ? -95 : -14 - 14 * gk,
      on: 1, mouth: q < 1.65 ? 'O' : q < 2.05 ? 'A' : 'smile', shut: blinking(q, [1.0, 1.9]) }, f);
    const d = span(q, .6, 1.6), [ax, ay, z] = toScreen(cam, q, x, 604), [bx, by] = toScreen(cam, q, 560 + Math.min(1, go / .95) * 330, 806 - 296), sx = ax + (bx - ax) * d, sy = ay + (by - ay) * d;
    light.set({ x: sx, y: sy, r: (950 - 500 * d) * z, dark: .72 + .18 * d, glow: .45 });
  });
}
