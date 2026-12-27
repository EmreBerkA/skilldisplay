/* scene1: the Moon hangs up a sign and climbs down with its suitcase; the light goes with it. */
'use strict';
function scene1(p, D) {
  const T0 = 1.35;   // the typed sheet lies on the picture until now
  const down = q => ease(span(q, .75, 3.0)), my = q => SKYY + (610 - SKYY) * down(q);
  const cam = paperCam(p, 'town', { x: 990, y: SKYY + 30, z: 1.16 });
  cam.to({ x: 960, y: 420, z: 1.04 }, T0 + .8, 2.3);
  ladder(cam.stage, LADX, SKYY - 60, 806);
  const sign = hookSign(cam.stage, LADX, SKYY - 40), moon = moonPuppet(cam.stage), light = nightLight(cam.root), sheet = storySheet(cam.root);
  stopClock(D, (q0, f) => {
    const q = Math.max(0, q0 - T0); sheet.pose(q0, T0);
    cam.apply(q0, f); sign.pose(q);
    const k = Math.floor(q * 6) % 2 ? 1 : -1, mv = q > .75 && q < 3.0 ? 1 : 0;
    moon.pose({ x: LADX - 6 + 5 * k * mv, y: Math.floor(my(q) / 6) * 6, s: .92, rot: 2.5 * k * mv, legL: 10 * k * mv, legR: -10 * k * mv, armL: mv ? 150 - 14 * k : q < .5 ? 26 : 90, armR: -36 - 6 * k * mv, look: mv ? -.4 : .1, ey: mv ? .7 : -.1,
      mouth: q < .5 ? 'O' : 'smile', shut: q < .42 || blinking(q, [1.9]) }, f);
    const [sx, sy, z] = toScreen(cam, q0, LADX, my(q)); light.set({ x: sx, y: sy, r: 900 * z, dark: .72, glow: .5 });
  });
}
