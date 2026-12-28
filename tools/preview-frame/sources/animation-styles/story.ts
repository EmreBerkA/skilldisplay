// @ts-nocheck: lives in the Remotion project of the scratch folder, not in this site
// The one story every style redraws: a flying saucer comes in, takes a cow, and leaves. 5 s, 30 fps, no text.
// It keeps the names the 39 styles ask for (a kettle, a cup, a stream, steam) and gives them new shapes:
//   kettle -> saucer   cup -> cow   rim -> the ring on the grass   stream -> the beam   level -> the light on the grass   steam -> smoke
// frames 0-24 it arrives · 24-42 it stops above the cow · 42-96 the beam, up she goes · 96-126 it leaves · 104-150 smoke
import { Easing, interpolate } from "remotion";
export const W = 1080, H = 1350, FPS = 30, DUR = 150;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const io = Easing.inOut(Easing.cubic);
export const KETTLE_REST = { x: 540, y: 300 };
export const POUR_TILT = 0;
export const KNOB = { x: 0, y: -168, r: 15 };

// The cow, side view, feet on y = 0, facing left. The patches and the eye are holes.
const COW = "M-196,-196 C-214,-214 -232,-216 -240,-208 C-236,-194 -222,-186 -206,-182 C-222,-168 -236,-138 -240,-116 C-242,-94 -222,-86 -204,-92 C-186,-98 -172,-108 -162,-116 C-156,-96 -146,-82 -130,-74 L-134,0 L-98,0 L-88,-64 L-70,-62 L-66,0 L-32,0 L-28,-58 C 10,-52 50,-54 84,-62 L92,0 L126,0 L128,-60 L144,-68 L156,0 L190,0 L186,-86 C 200,-120 200,-150 190,-172 C 212,-160 222,-120 216,-70 L230,-70 C 240,-130 226,-182 180,-196 C 80,-212 -40,-210 -120,-206 C-128,-214 -138,-218 -146,-218 C-140,-232 -140,-246 -150,-256 C-156,-242 -166,-232 -176,-226 C-190,-232 -198,-244 -200,-258 C-212,-244 -208,-216 -196,-196 Z";
const HOLES = "M-100,-178 C-116,-150 -96,-116 -66,-118 C-40,-120 -26,-146 -36,-168 C-50,-186 -84,-190 -100,-178 Z M40,-176 C22,-156 30,-122 60,-114 C 96,-106 130,-120 132,-146 C 130,-176 74,-192 40,-176 Z M-206,-158 C-212,-158 -214,-146 -206,-146 C-198,-146 -198,-158 -206,-158 Z";
const place = (d: string, x: number, y: number, k: number, deg: number) => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a) * k, s = Math.sin(a) * k;
  return d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, u, v) => `${(x + +u * c - (+v + 110) * s).toFixed(1)},${(y - 110 * k + +u * s + (+v + 110) * c).toFixed(1)}`);
};
let up = 0, sway = 0;                                    // where the cow is now: set by storyAt, read by the shapes below
const cow = (d: string) => place(d, 540 + sway * 26 * Math.min(1, up * 5), 1046 - 640 * up, 1.12 * (1 - 0.86 * Math.max(0, (up - 0.35) / 0.65)), sway * 13 * Math.min(1, up * 5));
export const P = {
  get kulhadBody() { return up >= 1 ? "M0,-90 L1,-90 L1,-89 Z" : cow(COW + " " + HOLES); },
  get kulhadOutline() { return this.kulhadBody; },
  rim: "M330,1066 A210,40 0 1,0 750,1066 A210,40 0 1,0 330,1066 Z",
  kettleBody: "M-250,-8 C-214,-50 -140,-70 -96,-74 L96,-74 C140,-70 214,-50 250,-8 C214,34 130,56 0,58 C-130,56 -214,34 -250,-8 Z",
  kettleLid: "M-104,-70 C-104,-134 -58,-156 0,-156 C58,-156 104,-134 104,-70 Q0,-46 -104,-70 Z",
  kettleSpout: "M-96,48 L-70,82 L70,82 L96,48 Q0,62 -96,48 Z",
  kettleHandle: "M-168,-8 L-150,-8 M-62,14 L-42,16 M42,16 L62,14 M150,-8 L168,-8",
  kettleBand: "M-250,-8 Q0,64 250,-8",
};
export const rot = (x: number, y: number, deg: number) => { const a = (deg * Math.PI) / 180; return { x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) }; };
export const surfaceAt = (l: number) => ({ cx: 540, cy: 1066, rx: 10 + 190 * l, ry: 2 + 34 * l });

const SMOKE = [{ x: 440, start: 104 }, { x: 548, start: 110 }, { x: 640, start: 117 }];
export const steamPath = (i: number, p: number, t0: number) => {
  let d = ""; for (let k = 0; k <= 36; k++) { const t = (k / 36) * p; d += `${k ? "L" : "M"}${(SMOKE[i].x + Math.sin(t * Math.PI * 2.4 + t0 + i * 1.7) * (12 + 30 * t)).toFixed(1)},${(1040 - (300 + 60 * (i % 2)) * t).toFixed(1)} `; } return d;
};
export const storyAt = (f: number) => {
  const enter = interpolate(f, [0, 24], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) }), exit = interpolate(f, [104, 126], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const kx = 540 + 860 * enter - 900 * exit, ky = 300 - 60 * enter - 160 * exit + 9 * Math.sin(f / 7), tilt = 12 * enter - 14 * exit + 3 * Math.sin(f / 9) * (1 - enter) * (1 - exit);
  up = interpolate(f, [50, 98], [0, 1], { ...clamp, easing: io }); sway = Math.sin((f - 50) / 6.5);
  const level = interpolate(f, [42, 54, 92, 101], [0, 1, 1, 0], clamp), tip = { x: kx, y: ky + 78 }, streaming = f >= 42 && f < 102;
  // the beam: four rows of short dashes running down; the inner two leave room for the cow
  const a = interpolate(f, [42, 50], [0, 1], clamp), b = interpolate(f, [94, 102], [0, 1], clamp), mid = (936 - 640 * up - tip.y) / (1052 - tip.y), dash: string[] = [];
  [[-70, -200], [-24, -72], [24, 72], [70, 200]].forEach(([x0, x1], r) => { const at = (t: number) => `${(tip.x + x0 + (540 + x1 - tip.x - x0) * t).toFixed(1)},${(tip.y + (1052 - tip.y) * t).toFixed(1)}`;
    for (let k = -1; k < 7; k++) { const t0 = (k + (r % 2) * 0.5 + ((f * 0.055) % 1)) / 6, t1 = t0 + 0.085, u = Math.max(t0, b, 0), v = Math.min(t1, a, 1); if (v - u < 0.012 || ((r === 1 || r === 2) && Math.abs((u + v) / 2 - mid) < 0.24)) continue; dash.push(`M${at(u)} L${at(v)}`); } });
  const stream = dash.join(" ") || `M${tip.x.toFixed(1)},${tip.y.toFixed(1)} L${tip.x.toFixed(1)},${(tip.y + 1).toFixed(1)}`;
  const steam = SMOKE.map((s) => interpolate(f, [s.start, s.start + 30], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) }));
  return { kx, ky, tilt, tip, level, surface: surfaceAt(level), streaming, stream, steam };
};
