#!/usr/bin/env node
// Deepcut, a mine gallery at 320 x 180: the film for the pixelfx preview.
// Runs inside a pixelfx checkout (patch-gg/pixelfx at 5294518) with geode-split.js copied to src/fx/nature/.
//
//   PIXELFX=/path/to/pixelfx node scene.mjs out.mp4 [scale] [--still t] [--from s] [--to s]
//
// Writes raw RGBA frames, scaled up nearest-neighbour, to ffmpeg (lossless x264 so the encode later is clean).

import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const PX = process.env.PIXELFX;
if (!PX) throw new Error("set PIXELFX to a pixelfx checkout");
const core = await import(pathToFileURL(join(PX, "src/core/index.js")).href);
const fx = (id) => import(pathToFileURL(join(PX, "src/fx", id + ".js")).href);
const { createFrame, clearFrame, createFx, createAct, composite, painterFor, hex, mix, scale, rand, fbm, clamp, smooth, ease, sparkle, Rng, WHITE } = core;
const { encodePNG } = await import(pathToFileURL(join(PX, "tools/lib/png.mjs")).href);

const W = 320, H = 180, FPS = 30, FLOOR = 148;
const DURATION = 8.2;
const args = process.argv.slice(2);
const out = args[0], K = +(args[1] ?? 4);
const flag = (n) => (args.includes(n) ? +args[args.indexOf(n) + 1] : undefined);

// ---- palette: warm graphite rock, one torch amber, one cold crystal accent
const ROCK = ["#0e0b0a", "#15110f", "#1c1714", "#241e1a", "#2e2621", "#3b312a", "#4b3e34"].map(hex);
const WOOD = ["#1a100a", "#2e1d12", "#4a2f1c", "#684427", "#875a33"].map(hex);
const IRON = ["#0f0f12", "#1d1d22", "#2e2e35", "#45454f", "#62626e"].map(hex);
const ORE = ["#04141a", "#08303a", "#0d5560", "#14847f", "#2cb59a", "#6fe0b8", "#c2f7dc", "#ffffff"];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dither = (x, y) => BAYER[((y & 3) << 2) | (x & 3)] / 16;

// ---- the gallery: built once into a background
const ceil = (x) => 18 + Math.sin(x * 0.05) * 3 + Math.sin(x * 0.17 + 2) * 1.5;
// rock plates: a jittered grid of seeds, each plate one flat tone, dark joints, a lit upper-left lip
const CW = 28, CH = 15;
const seed = (i, j) => [i * CW + 3 + rand(i, j, 1) * (CW - 6) + (j % 2) * 6, j * CH + 2 + rand(i, j, 2) * (CH - 4)];
function plate(x, y) {
  const i0 = Math.floor(x / CW), j0 = Math.floor(y / CH);
  let d1 = 1e9, d2 = 1e9, a = null, b = null;
  for (let j = j0 - 1; j <= j0 + 1; j++)
    for (let i = i0 - 2; i <= i0 + 1; i++) {
      const [sx, sy] = seed(i, j), d = Math.hypot((x - sx) * 0.62, y - sy);
      if (d < d1) (d2 = d1), (b = a), (d1 = d), (a = [i, j, sx, sy]);
      else if (d < d2) (d2 = d), (b = [i, j, sx, sy]);
    }
  return { a, b, gap: d2 - d1 };
}
function gallery() {
  const bg = new Uint32Array(W * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let c;
      const top = ceil(x);
      if (y < FLOOR) {
        const { a, b, gap } = plate(x, y), above = y < top;
        let tone = 1 + Math.floor(rand(a[0], a[1], 7) * 1.7 + 0.15 * Math.sin(y * 0.09 + x * 0.01));
        if (above) tone -= 2;
        if (y < top + 12 && !above) tone -= rand(a[0], a[1], 8) < 0.5 ? 1 : 0;
        if (gap < 1.15) c = ROCK[0];
        else if (gap < 2.3) {
          // the joint's near side: lit when the neighbour lies up and to the left, shaded otherwise
          const up = b[2] - a[2] + (b[3] - a[3]) * 1.4 < 0;
          c = ROCK[clamp(tone + (up ? 1 : -1), 0, 6)];
        } else c = ROCK[clamp(tone, 0, 6)];
        // a few chisel scars inside the big plates
        if (!above && gap > 4 && rand(x >> 1, y, 5) > 0.992) c = ROCK[clamp(tone + 1, 0, 6)];
        if (Math.abs(y - top) < 0.6) c = ROCK[0];
      } else {
        // the floor: a lit lip, packed bands getting darker, a few pebbles
        const gy = y - FLOOR, v = 3.2 - gy * 0.14 + dither(x, y) * 0.9;
        c = gy === 0 ? ROCK[5] : gy === 1 ? ROCK[4] : ROCK[clamp(Math.floor(v), 0, 3)];
        if (gy > 2 && gy < 20 && rand(x >> 1, y >> 1, 3) > 0.985) c = ROCK[clamp(Math.floor(v) + 1, 0, 5)];
      }
      bg[y * W + x] = c;
    }
  const put = (x, y, c) => x >= 0 && y >= 0 && x < W && y < H && (bg[y * W + x] = c);
  // timber sets: two posts and a cap, adzed planks with grain and a lit left edge
  const post = (x0, w, y0) => {
    for (let y = y0; y < FLOOR; y++)
      for (let x = x0; x < x0 + w; x++) {
        const u = x - x0, grain = rand(x, Math.floor(y / 7), 11) > 0.8;
        put(x, y, u === 0 ? WOOD[0] : u === 1 ? WOOD[3] : u === w - 1 ? WOOD[0] : grain ? WOOD[1] : u < w / 2 ? WOOD[2] : WOOD[1]);
      }
  };
  post(30, 7, 24);
  post(282, 7, 24);
  for (let x = 24; x < 296; x++)
    for (let y = 22; y < 30; y++) {
      const v = y - 22, grain = rand(Math.floor(x / 9), y, 13) > 0.82;
      put(x, y, v === 0 ? WOOD[0] : v === 1 ? WOOD[3] : v === 7 ? WOOD[0] : grain ? WOOD[1] : v < 4 ? WOOD[2] : WOOD[1]);
    }
  // a lantern hook in the cap, and wedges where posts meet it
  for (const x of [30, 282]) for (let i = 0; i < 4; i++) put(x + 2 + i, 30 + i % 2, WOOD[3]);
  // the ore cart at the left, cut by the frame: an iron tub on two wheels, loaded with rock
  const cart = { x0: -6, x1: 34, top: 120, bottom: 140 };
  for (let y = cart.top; y < cart.bottom; y++)
    for (let x = cart.x0; x < cart.x1; x++) {
      const taper = Math.floor((y - cart.top) * 0.25);
      if (x > cart.x1 - 1 - taper) continue;
      const edge = y === cart.top || y === cart.top + 1, rib = (x - cart.x0) % 12 === 0 || y === cart.top + 9;
      put(x, y, edge ? (y === cart.top ? IRON[4] : IRON[3]) : x === cart.x1 - 1 - taper ? IRON[0] : rib ? IRON[1] : IRON[2]);
      if (rib && rand(x, y, 4) > 0.6 && !edge) put(x, y, IRON[3]);
    }
  for (let i = 0; i < 14; i++) {
    const cx = -2 + i * 2.6, cy = cart.top - 2 - rand(i, 1) * 5, r = 2 + rand(i, 2) * 2.5;
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if (Math.hypot(x - cx, (y - cy) * 1.2) <= r && y < cart.top) put(x, y, (x - cx) + (y - cy) < -1 ? ROCK[6] : ROCK[4]);
  }
  for (const [wx, s] of [[6, 1], [26, 1]]) {
    for (let y = -5; y <= 5; y++)
      for (let x = -5; x <= 5; x++) {
        const d = Math.hypot(x, y);
        if (d <= 5.3) put(wx + x, FLOOR - 5 + y, d > 4.3 ? IRON[0] : d < 1.5 ? IRON[4] : (x + y) % 3 === 0 ? IRON[3] : IRON[1]);
      }
  }
  // rails under the cart, and a sleeper or two
  for (let x = 0; x < 70; x++) {
    put(x, FLOOR - 1, IRON[3]);
    put(x, FLOOR, IRON[1]);
  }
  for (const sx of [10, 34, 58]) for (let x = sx; x < sx + 8; x++) put(x, FLOOR + 1, WOOD[1]);
  return bg;
}

// ---- what is in the film
const geode = await fx("nature/geode-split");
const torchM = await fx("fire/torch"), dripM = await fx("water/drip"), gemM = await fx("pickups/gem-spin"), collectM = await fx("pickups/collect-burst");
const MINER_X = 112, GEODE_X = MINER_X + 41;
const T_ACT = 0.3; // film time the act starts
const T_GEM = 3.45, T_TAKE = 5.15, T_HUD = T_TAKE + 0.42;

function film() {
  const bg = gallery();
  const torch = createFx(torchM, { x: 86, y: 108 });
  const drip = createFx(dripM, { x: 232, y: FLOOR, height: 104, palette: ["#0b0d10", "#151a20", "#222a33", "#34414d", "#506270", "#7a8e9c", "#b4c4cc", "#ffffff"] });
  const act = createAct(geode, { x: MINER_X, y: FLOOR });
  const gem = createFx(gemM, { x: GEODE_X, y: FLOOR, palette: ORE });
  let take = null, actT = 0;
  const frame = createFrame(W, H), hud = createFrame(W, H);
  const rgba = new Uint8ClampedArray(W * H * 4), hudRGBA = new Uint8ClampedArray(W * H * 4);
  const motes = Array.from({ length: 22 }, (_, i) => ({ x: rand(i, 1) * W, y: 40 + rand(i, 2) * 100, s: 2 + rand(i, 3) * 4, ph: rand(i, 4) * 6.28 }));
  const frames = Math.round(DURATION * FPS);
  return {
    frames,
    render(f) {
      const t = f / FPS, dt = 1 / FPS;
      if (f > 0) {
        torch.update(dt);
        drip.update(dt);
        if (t >= T_ACT) act.update(dt);
        if (t >= T_GEM) gem.update(dt);
        if (take) take.update(dt);
      }
      if (!take && t >= T_TAKE) take = createFx(collectM, { x: GEODE_X, y: FLOOR - 20, palette: ORE });
      clearFrame(frame);
      const p = painterFor(frame);
      // light from the torch on the wall, flickering a little
      const fl = 0.9 + 0.1 * Math.sin(t * 17) * Math.sin(t * 5.3);
      p.glow(86, 92, 150, hex("#ff8a2a"), 0.09 * fl);
      p.glow(86, 92, 70, hex("#ffc23d"), 0.08 * fl);
      // dust hanging in the light
      for (const m of motes) {
        const x = (m.x + t * m.s) % W, y = m.y + Math.sin(t * 0.7 + m.ph) * 4, near = Math.max(0, 1 - Math.hypot(x - 86, y - 92) / 120);
        if (near > 0.05) p.dot(x, y, mix(hex("#ffc23d"), WHITE, 0.3), near * 0.8);
      }
      torch.draw(frame);
      drip.draw(frame);
      act.draw(frame, { target: false });
      // the gem rises out of the hollow, hovers, then is taken
      if (t >= T_GEM && t < T_TAKE) {
        const u = ease.outCubic(clamp((t - T_GEM) / 0.6));
        gem.options.y = FLOOR + 9 * (1 - u);
        gem.draw(frame);
        if (t - T_GEM < 0.12) sparkle(painterFor(frame), GEODE_X, FLOOR - 12, 12 * (1 - (t - T_GEM) / 0.12), WHITE, hex(ORE[6]), 0.8);
      }
      if (take && !take.done()) take.draw(frame);
      composite(frame, rgba, bg);
      // the whole picture takes the hit
      const [sx, sy] = act.shake;
      const shown = sx || sy ? shift(rgba, sx, sy) : rgba;
      // HUD: a gem counter that pops when the gem lands in it
      clearFrame(hud);
      const h = painterFor(hud);
      const got = t >= T_HUD, pop = got ? Math.exp(-(t - T_HUD) * 7) : 0;
      // the gem's light flying up to the counter
      if (t >= T_TAKE + 0.1 && t < T_HUD) {
        const u = ease.inOutCubic(clamp((t - T_TAKE - 0.1) / (T_HUD - T_TAKE - 0.1)));
        const x0 = GEODE_X, y0 = FLOOR - 20, x1 = 290, y1 = 16;
        for (let k = 0; k < 6; k++) {
          const v = Math.max(0, u - k * 0.035), x = x0 + (x1 - x0) * v, y = y0 + (y1 - y0) * v - Math.sin(v * Math.PI) * 30;
          h.dot(x, y, k === 0 ? WHITE : hex(ORE[6 - Math.min(3, k >> 1)]), 1 - k * 0.15);
          if (k === 0) h.glow(x, y, 10, hex(ORE[5]), 0.5);
        }
      }
      icon(h, 290, 16, pop);
      h.text(got ? "1" : "0", 300, 13, got ? (pop > 0.3 ? WHITE : hex(ORE[6])) : hex("#8a8278"), { font: "big", shadow: ROCK[0] });
      if (pop > 0.05) h.glow(290, 16, 14, hex(ORE[5]), 0.5 * pop);
      composite(hud, hudRGBA, null);
      const final = over(shown, hudRGBA);
      // a fade at the very end, so the loop comes round clean
      const fade = 1 - smooth(DURATION - 0.5, DURATION, t + 1 / FPS);
      if (fade < 1) for (let i = 0; i < final.length; i += 4) {
        final[i] = mix8(final[i], 20, fade); final[i + 1] = mix8(final[i + 1], 20, fade); final[i + 2] = mix8(final[i + 2], 19, fade);
      }
      return final;
    },
  };
}
const mix8 = (v, to, k) => to + (v - to) * k;
function icon(p, x, y, pop) {
  const C = ORE.map(hex), s = pop > 0.3 ? 1 : 0;
  const rows = ["..aba..", ".abcca.", "abccdea", ".bcdea.", "..bda..", "...a..."];
  rows.forEach((r, j) => [...r].forEach((ch, i) => ch !== "." && p.px(x - 3 + i, y - 3 + j - s, s ? WHITE : { a: C[2], b: C[4], c: C[5], d: C[6], e: C[3] }[ch])));
}
function shift(src, sx, sy) {
  const o = new Uint8ClampedArray(src.length);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const X = clamp(x - sx, 0, W - 1), Y = clamp(y - sy, 0, H - 1), d = (y * W + x) * 4, s = (Y * W + X) * 4;
      o[d] = src[s]; o[d + 1] = src[s + 1]; o[d + 2] = src[s + 2]; o[d + 3] = 255;
    }
  return o;
}
function over(a, b) {
  const o = new Uint8ClampedArray(a.length);
  for (let i = 0; i < a.length; i += 4) {
    const k = b[i + 3] / 255;
    o[i] = b[i] * k + a[i] * (1 - k); o[i + 1] = b[i + 1] * k + a[i + 1] * (1 - k); o[i + 2] = b[i + 2] * k + a[i + 2] * (1 - k); o[i + 3] = 255;
  }
  return o;
}
function upscale(rgba, k) {
  const o = Buffer.alloc(W * k * H * k * 4), src = new Uint32Array(rgba.buffer), dst = new Uint32Array(o.buffer, o.byteOffset, W * k * H * k);
  for (let y = 0; y < H * k; y++) {
    const sy = (y / k) | 0;
    for (let x = 0; x < W * k; x++) dst[y * W * k + x] = src[sy * W + ((x / k) | 0)];
  }
  return o;
}

const F = film();
const still = flag("--still");
if (still !== undefined) {
  const n = Math.round(still * FPS);
  let img;
  for (let f = 0; f <= n; f++) img = F.render(f);
  writeFileSync(out, encodePNG(W * K, H * K, new Uint8ClampedArray(upscale(img, K))));
  console.log(`still ${still}s -> ${out}`);
} else {
  // stream frames to ffmpeg one at a time, waiting when its pipe is full
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${W * K}x${H * K}`, "-r", String(FPS), "-i", "-",
    "-c:v", "libx264", "-qp", "0", "-preset", "ultrafast", "-pix_fmt", "yuv444p", out], { stdio: ["pipe", "inherit", "inherit"] });
  const from = Math.round((flag("--from") ?? 0) * FPS), to = Math.round((flag("--to") ?? DURATION) * FPS);
  for (let f = 0; f < Math.min(to, F.frames); f++) {
    const img = F.render(f);
    if (f < from) continue;
    if (!ff.stdin.write(upscale(img, K))) await new Promise((r) => ff.stdin.once("drain", r));
  }
  ff.stdin.end();
  const code = await new Promise((r) => ff.on("close", r));
  if (code !== 0) throw new Error("ffmpeg failed");
  console.log(`${to - from} frames ${W * K}x${H * K} -> ${out}`);
}
