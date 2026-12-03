// Geode split: a miner brings a sledgehammer down on a geode twice. The first blow cracks it and cold light
// leaks out of the cracks; the second splits it, the halves topple apart and show a cavity lined with crystal.
// The rock chips, grit and rolling dust are adapted from hammer-smash.js in pixelfx, which adapts Sprite Fusion's
// open-source explosion (https://www.spritefusion.com/pixel-art-vfx), MIT License, Copyright (c) 2026 Hugo Duprez.
import { Particles, Bits, Lights, P, PF, B, Rng, fit, clamp, smooth, ease, rand, hex, mix, TAU, WHITE, READY, sparkle } from "../../core/index.js";
import { stone, rock } from "../melee/_lib.js";

export const meta = {
  name: "Geode split",
  desc: "A sledgehammer cracks a geode, light leaks out of the cracks; the second blow splits it, the halves topple and a crystal-lined hollow glows.",
  tags: ["nature", "mining", "rock", "crystal", "hammer", "smash", "debris", "heavy", "one-shot"],
  size: [208, 128],
  origin: [68, 110],
  duration: 6.9,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: {
    palette: ["#04141a", "#08303a", "#0d5560", "#14847f", "#2cb59a", "#6fe0b8", "#c2f7dc", "#ffffff"],
    stone: "#5a4c42",
    seed: 4,
  },
};

// the geode: a lumpy stone sitting on the floor in front of him
const GX = 41, RX = 13, RY = 10.5, GY = -RY; // centre
const HIT1 = 1.5, HIT2 = 2.55, CRUMBLE = 5.5;

// both hands low on the shaft; the head comes up over the shoulder and down onto the top of the stone
const REST_ = { ...READY, weapon: "hammer", two: true, sa: 0.62, fx: 9, fy: -20, crouch: 2 };
const TOP = { ...REST_, x: -3, crouch: 0, lean: -3, fx: 3, fy: -41, sa: -2.1, ffx: 8, ffy: -8, fbx: -5, toeB: true };
const SLAM = { ...REST_, x: 3, crouch: 5, lean: 6, fx: 19, fy: -29, sa: 0.3, ffx: 13, fbx: -8 };
const HOLD = { ...REST_, x: -7, crouch: 1, fx: 7, fy: -21, sa: -1.45 };
const swingTo = (t0, k = 1) => [
  [t0 - 0.62, { ...REST_, x: -3, crouch: 4, lean: -1, fx: 14, fy: -27, sa: -0.8 }],
  [t0 - 0.36, TOP],
  [t0 - 0.04, { ...TOP, y: -2 }],
  [t0 + 0.0, { ...REST_, x: 0, y: -2, crouch: 0, lean: 3, fx: 14, fy: -40, sa: -1.1, ffx: 11, ffy: -8, ghost: 1 }, "snap"],
  [t0 + 0.05, { ...SLAM, crouch: 5 + k, ghost: 1 }, "snap"],
];
export const act = {
  poses: [
    [0, HOLD],
    [HIT1 - 1.0, HOLD],
    [HIT1 - 0.8, { ...REST_, x: -3 }],
    ...swingTo(HIT1 - 0.05),
    [HIT1 + 0.3, { ...SLAM, crouch: 4 }],
    ...swingTo(HIT2 - 0.05, 2),
    [HIT2 + 0.3, { ...SLAM, crouch: 7, lean: 5 }],
    [HIT2 + 0.62, { ...REST_, x: -4, crouch: 4, lean: -2, fx: 8, fy: -27, sa: -1.0 }, "out"],
    [HIT2 + 1.05, HOLD, "out"],
    [HIT2 + 1.6, HOLD],
  ],
  hits: [
    { t: HIT1, stop: 0.1, shake: 0.2, amp: 2, target: false },
    { t: HIT2, stop: 0.18, shake: 0.36, amp: 3, target: false },
  ],
  dust: [{ t: HIT2, x: 10, n: 6 }, { t: HIT2, x: -12, n: 4, dir: -1 }],
};

const OUT = hex("#17110f");

export function create(o) {
  const C = fit(o.palette, 8), n = C.length, R = new Rng(o.seed), st = stone(o.stone), floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor }), bits = new Bits({ ground: floor }), shards = new Bits({ ground: floor }), lights = new Lights();
  const RAMP = o.palette;
  // the stone's lumpy outline: radius by angle
  const bumps = Array.from({ length: 9 }, () => R.range(-0.9, 0.9));
  const lump = (a) => {
    const u = ((a / TAU) % 1 + 1) % 1 * 9, i = Math.floor(u), f = u - i, s = f * f * (3 - 2 * f);
    return bumps[i] * (1 - s) + bumps[(i + 1) % 9] * s;
  };
  // the split: a jagged line down through the stone, a little left of centre
  const jag = Array.from({ length: 22 }, (_, i) => Math.round((rand(i, 31) - 0.5) * 2.4 + (i < 4 ? 0.5 : 0)));
  const splitX = (y) => GX - 1 + jag[clamp(Math.round(y - GY + RY + 1), 0, 21)];
  // hairline cracks the first blow opens across the stone's face, from the top
  const cracks = [];
  for (const [dir, len] of [[-1, 15], [1, 13], [-0.3, 10], [0.5, 8]]) {
    const pts = [[GX + dir * 1.5, GY - RY + 1]];
    let x = pts[0][0], y = pts[0][1];
    for (let i = 0; i < len; i++) {
      y += R.range(0.7, 1.4);
      x += dir * R.range(0.3, 1.1) + R.range(-0.5, 0.5);
      pts.push([Math.round(x), Math.round(y)]);
    }
    cracks.push(pts);
  }
  // crystal teeth lining the hollow: [angle, length, width]
  const teeth = Array.from({ length: 26 }, (_, i) => ({ a: (i / 26) * TAU + R.range(-0.05, 0.05), L: R.range(0.35, 0.8), w: R.range(0.75, 1.15) }));
  let t = 0, hit1 = false, hit2 = false, crumbled = false;

  const burst = (x, y, big) => {
    lights.add(x, y, big ? 20 : 12, WHITE, big ? 0.45 : 0.3, 0.08);
    lights.add(x, y + 4, big ? 90 : 46, C[4], big ? 0.5 : 0.3, big ? 0.9 : 0.5);
    for (let i = 0; i < (big ? 16 : 7); i++) {
      const s = R.sign();
      bits.add({ kind: B.CHUNK, x: x + s * R.range(0, 6), y: y + R.range(0, 6), vx: s * R.range(20, big ? 110 : 70), vy: -R.range(90, big ? 260 : 170), g: 1, drag: 0.35, bounce: 0.36, life: R.range(1.4, 2.2), a: R.range(0, TAU), va: R.range(-16, 16), s: R.pick(big ? [1, 1, 2, 2, 3] : [1, 1, 2]) });
    }
    for (let i = 0; i < (big ? 44 : 22); i++) {
      const a = -Math.PI / 2 + R.range(-1.2, 1.2), sp = R.range(50, big ? 220 : 150);
      ps.spawn(P.GRIT, x + R.range(-5, 5), y + R.range(0, 4), Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.9, 1.5), R.pick([st.light, st.body, st.body, st.shade]), R.chance(0.4) ? 2 : 1);
    }
    for (let i = 0; i < (big ? 18 : 12); i++) {
      const a = -Math.PI / 2 + R.range(-1.4, 1.4), sp = R.range(150, 360);
      ps.spawn(P.SPARK, x + Math.cos(a) * 4, y + Math.sin(a) * 2, Math.cos(a) * sp, Math.sin(a) * sp - 30, R.range(0.1, 0.35), 0, 1, R.range(0.0, 0.04));
    }
    for (let i = 0; i < (big ? 18 : 6); i++) {
      const s = i % 2 ? -1 : 1;
      ps.spawn(P.SMOKE, GX + s * R.range(4, 12), -R.range(2, 7), s * R.range(30, big ? 110 : 60), -R.range(2, 14), R.range(0.9, 1.6), st.dust, R.range(5, big ? 9 : 6), R.range(0.02, 0.1), PF.BIG);
    }
  };

  // one half of the stone, toppled by angle th about its outer foot, drawn with its cut face showing
  const half = (p, s, a) => {
    const th = s * 0.42 * ease.outBack(clamp((t - HIT2) / 0.55)) + s * 0.04 * Math.exp(-(t - HIT2) * 3) * Math.sin((t - HIT2) * 30);
    const dx = s * 4 * ease.outCubic(clamp((t - HIT2) / 0.4));
    const px0 = GX + s * RX * 0.9, ca = Math.cos(th), sa = Math.sin(th);
    const glow = 0.55 + 0.25 * Math.sin(t * 2.3 + s);
    p.shade(GX - RX * 2.2, GY - RY * 1.6, GX + RX * 2.2, 1, (x, y, out) => {
      // back into the stone's own frame
      const X0 = x - dx - px0, Y0 = y;
      const lx = X0 * ca + Y0 * sa + px0, ly = -X0 * sa + Y0 * ca;
      if (ly > 0.2) return;
      const ex = lx - GX, ey = ly - GY, ang = Math.atan2(ey, ex), r = Math.hypot(ex / RX, ey / RY), edge = 1 + lump(ang) / RX;
      if (r > edge) return;
      const cut = splitX(ly);
      if (s < 0 ? lx > cut : lx <= cut) return;
      // the hollow
      const cr = Math.hypot(ex / (RX - 4.2), (ey + 0.6) / (RY - 3.6));
      if (cr < 1) {
        // a tooth of crystal grows in from the rim towards the middle
        let best = 0, side = 0;
        for (const k of teeth) {
          let d = ang - k.a;
          d = Math.atan2(Math.sin(d), Math.cos(d));
          const wid = 0.24 * k.w * (1 - (1 - cr) / k.L);
          if (1 - cr < k.L && Math.abs(d) < wid) {
            const v = 1 - Math.abs(d) / wid;
            if (v > best) (best = v), (side = d);
          }
        }
        if (best > 0) {
          const deep = 1 - cr;
          const lit = side < 0 ? 1 : 0;
          const i = best > 0.82 ? n - 2 : lit ? (deep > 0.35 ? n - 3 : n - 4) : deep > 0.35 ? n - 5 : n - 6;
          out.c = C[clamp(i + (cr > 0.86 ? -1 : 0), 1, n - 1)];
          out.a = a;
          out.l = C[4];
          out.k = 0.08 * glow;
        } else {
          out.c = C[0];
          out.a = a;
          out.l = C[3];
          out.k = 0.14 * glow * (1 - cr);
        }
        return;
      }
      // the rind: a pale band of quartz round the hollow, then stone
      if (cr < 1.22) {
        out.c = cr < 1.1 ? mix(C[n - 2], st.light, 0.5) : st.light;
        out.a = a;
        return;
      }
      if (r > edge - 0.09) out.c = OUT;
      else {
        const lit = (-ex * 0.7 - ey) / RY;
        out.c = lit > 0.55 ? st.light : lit < -0.45 ? st.shade : st.body;
      }
      out.a = a;
    });
  };

  return {
    update(dt) {
      t += dt;
      if (!hit1 && t >= HIT1) {
        hit1 = true;
        burst(GX, GY - RY + 1, false);
      }
      if (!hit2 && t >= HIT2) {
        hit2 = true;
        burst(GX, GY - RY + 2, true);
        // crystal shards thrown out of the hollow
        for (let i = 0; i < 26; i++) {
          const a = -Math.PI / 2 + R.range(-1.3, 1.3), sp = R.range(70, 240);
          shards.add({ kind: B.SHARD, x: GX + R.range(-3, 3), y: GY + R.range(-3, 3), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 0.85, drag: 0.6, bounce: 0.3, life: R.range(1.2, 2.6), s: R.pick([1, 1, 2]) });
        }
        for (let i = 0; i < 16; i++) {
          const a = R.range(0, TAU), sp = R.range(30, 110);
          ps.spawn(P.MOTE, GX, GY, Math.cos(a) * sp, Math.sin(a) * sp - 20, R.range(0.25, 0.6), R.chance(0.5) ? C[6] : C[5], 0.8, R.range(0, 0.05));
        }
        for (let i = 0; i < 10; i++) ps.spawn(P.VAPOUR, GX + R.range(-4, 4), GY + R.range(-2, 3), R.range(-12, 12), -R.range(6, 20), R.range(0.8, 1.4), C[3], R.range(3, 5), R.range(0.02, 0.2));
      }
      if (!crumbled && t >= CRUMBLE) {
        crumbled = true;
        for (let i = 0; i < 16; i++) {
          const s = i % 2 ? -1 : 1;
          ps.spawn(P.SMOKE, GX + s * R.range(4, 14), -R.range(2, 8), s * R.range(6, 30), -R.range(4, 16), R.range(0.7, 0.9), st.dust, R.range(4, 7), R.range(0, 0.3), 0);
        }
        for (let i = 0; i < 20; i++) ps.spawn(P.GRIT, GX + R.range(-16, 16), -R.range(1, 12), R.range(-30, 30), -R.range(10, 50), R.range(0.5, 0.8), R.pick([st.body, st.shade]), 1);
      }
      // a glint now and then: on the intact stone's seam, then in the open hollow
      if (t < HIT1 && R.chance(dt * 0.9)) ps.spawn(P.STAR, GX + R.range(-6, 6), GY + R.range(-3, 5), 0, -1, R.range(0.3, 0.5), C[6], R.range(0.6, 1.2));
      if (hit1 && !hit2 && R.chance(dt * 6)) ps.spawn(P.MOTE, GX + R.range(-6, 6), GY - R.range(2, 6), R.range(-8, 8), -R.range(10, 30), R.range(0.3, 0.6), C[5], 0.7);
      if (hit2 && t < CRUMBLE && t > HIT2 + 0.6 && R.chance(dt * 3)) ps.spawn(P.STAR, GX + R.sign() * R.range(4, 12), GY + R.range(-3, 6), 0, -2, R.range(0.3, 0.55), R.chance(0.6) ? WHITE : C[6], R.range(0.7, 1.5));
      bits.update(dt);
      shards.update(dt);
      for (const b of bits.list)
        if (b.rest && !b.dusted) {
          b.dusted = true;
          for (let i = 0; i < 3; i++) ps.spawn(P.DUST, b.x + R.range(-1.5, 1.5), -0.5, R.sign() * R.range(8, 35), -R.range(2, 14), R.range(0.3, 0.6), st.dust, R.range(1.3, 2.6));
        }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      ps.draw(p, "back");
    },
    draw(p) {
      const gone = 1 - smooth(CRUMBLE, CRUMBLE + 0.6, t);
      // a contact shadow under it
      if (gone > 0) for (let x = -RX - 4; x <= RX + 4; x++) p.dot(GX + x, 0, OUT, 0.6 * gone * (1 - Math.abs(x) / (RX + 5)));
      if (!hit2) {
        const q = t - HIT1, wob = hit1 && q < 0.25 ? Math.round(Math.sin(q * 70) * Math.exp(-q * 12) * 1.2) : 0;
        p.shade(GX - RX - 2, GY - RY - 2, GX + RX + 2, 1, (x, y, out) => {
          const ex = x - GX - wob, ey = y - GY, ang = Math.atan2(ey, ex), r = Math.hypot(ex / RX, ey / RY), edge = 1 + lump(ang) / RX;
          if (r > edge || y > 0.2) return;
          if (r > edge - 0.09) out.c = OUT;
          else {
            const lit = (-ex * 0.7 - ey) / RY;
            out.c = lit > 0.55 ? st.light : lit < -0.45 ? st.shade : st.body;
          }
        });
        if (hit1) {
          // cracks: white for a frame, then lit from inside, pulsing as it waits for the next blow
          const pulse = 0.5 + 0.5 * Math.sin(q * 9);
          for (const pts of cracks)
            for (let i = 1; i < pts.length; i++) {
              const reach = ease.outCubic(clamp(q / 0.1)) * pts.length;
              if (i > reach) break;
              const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
              p.line(x0 + wob, y0, x1 + wob, y1, q < 0.05 ? WHITE : i < 4 ? C[6] : C[5]);
              p.light(x1 + wob, y1, C[4], 0.25 + 0.2 * pulse);
            }
          p.glow(GX, GY - 2, 26, C[4], (0.16 + 0.1 * pulse) * smooth(0, 0.15, q));
          if (q < 0.07) sparkle(p, GX, GY - RY, 10 * (1 - q / 0.07), WHITE, C[6], 0.7);
        }
      } else {
        const q = t - HIT2;
        if (gone > 0) {
          half(p, -1, gone);
          half(p, 1, gone);
        }
        // the hollow's light: a cold pool on the floor and the wall
        const k = gone * (0.85 + 0.15 * Math.sin(t * 2.3));
        if (k > 0) {
          p.glow(GX, GY + 2, 40, C[3], 0.3 * k);
          p.glow(GX, 0, 56, C[2], 0.18 * k);
        }
        if (q < 0.08) {
          p.ellipse(GX, GY, 9, 7, q < 0.04 ? WHITE : C[6]);
          sparkle(p, GX, GY - 3, 16, WHITE, C[6], 0.9);
        }
      }
      for (const b of bits.list) rock(p, b, st);
      for (const b of shards.list) {
        const k = b.life / b.max, c = k > 0.6 ? C[7] : k > 0.35 ? C[6] : C[5];
        p.dot(b.x, b.y, c, Math.min(1, k * 4));
        if (b.s > 1) p.dot(b.x + 1, b.y, C[4], Math.min(1, k * 4));
        if (!b.rest) p.dot(b.x - b.vx * 0.012, b.y - b.vy * 0.012, C[4], Math.min(1, k * 3));
        p.light(b.x, b.y, C[4], 0.3 * k);
      }
      ps.draw(p, "front");
      lights.draw(p);
    },
  };
}
