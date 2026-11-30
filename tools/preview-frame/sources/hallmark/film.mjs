// Films the Low Tide page like a camera moving over a printed bill: frame-exact, 30 fps, 1920x1080.
// The page itself is still (the Broadside theme prints, it does not animate); every frame this script
// sets the scroll, a camera (zoom about a point of the viewport) and the real mouse, then takes a screenshot.
//
//   node film.mjs --out lowtide.mp4            whole film
//   node film.mjs --stills 2.0,5.5 --out dir   study stills only
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const here = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg('out', 'lowtide.mp4');
const STILLS = arg('stills', null);
const FPS = 30, DUR = 10.8, VW = 1440, VH = 810, DSF = 4 / 3;   // 1440x810 CSS px = 1920x1080

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const E = {
  io3: p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2,
  io2: p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2,
  out3: p => 1 - Math.pow(1 - p, 3),
  out4: p => 1 - Math.pow(1 - p, 4),
  io5: p => p < .5 ? 16 * Math.pow(p, 5) : 1 - Math.pow(-2 * p + 2, 5) / 2,
};
// keys: [[t, value, easeIntoThisKey], ...]
function track(keys) {
  return t => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t1, v1, e = E.io3] = keys[i], [t0, v0] = keys[i - 1];
      if (t <= t1) {
        const p = e((t - t0) / (t1 - t0));
        return Array.isArray(v0) ? v0.map((a, j) => a + (v1[j] - a) * p) : v0 + (v1 - v0) * p;
      }
    }
    return keys[keys.length - 1][1];
  };
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: DSF });
await page.goto(pathToFileURL(join(here, 'index.html')).href);
await page.waitForFunction(() => window.__ready === true);
// hover states switch on the frame the pointer arrives (a print theme; no time-based transitions in a frame-by-frame film)
await page.addStyleTag({ content: '*,*::before,*::after{transition:none!important} html{scroll-behavior:auto!important} #dip{position:fixed;inset:0;background:#141413;pointer-events:none;z-index:900;opacity:0}' });
await page.evaluate(() => { const d = document.createElement('div'); d.id = 'dip'; document.body.appendChild(d); });

const L = await page.evaluate(() => {
  const r = el => { const b = (typeof el === 'string' ? document.querySelector(el) : el).getBoundingClientRect(); return { x: b.left, y: b.top + scrollY, w: b.width, h: b.height }; };
  return {
    h1: r('#hero-head'), low: r('#hero-head .fit'), walk: r('.stage--walk'), walkFit: r('.stage--walk .fit'),
    billHead: r('.stage--bill > .container'), bill: r('.bill'), heads: [...document.querySelectorAll('.act--head')].map(r),
    passes: r('.passes'), offers: r('.offers'), buyAll: r('.offer:last-child .btn'), buyOne: r('.offer:first-child .btn'),
  };
});

// ---------- the film ----------
// shot 1  0.0-2.5  close on the wood capitals of LOW TIDE, easing back to the whole bill head
// shot 2  2.5-3.7  down to the walk out: 1.2 km of marked sand in vermilion
// shot 3  3.7-4.7  held, a slow push
// shot 4  4.7-6.0  down to the line-up, three nights as a printed bill
// shot 5  6.0-8.7  slow push across the headliners
// shot 6  8.7-10.8 down to the passes; the pointer finds "Buy all three"; hold, dip to the ground
const walkScroll = Math.round(L.walk.y - 72 - 36);
const billScroll = Math.round(L.bill.y - 72 - 40);
const billEnd = Math.round(L.bill.y + L.bill.h - VH + 56);
const passScroll = Math.round(L.passes.y + 120 - 72 - 48);
const scroll = track([[0, 0], [2.45, 0], [3.7, walkScroll, E.io5], [4.7, walkScroll], [6.0, billScroll, E.io5], [8.7, billEnd, E.io2], [9.85, passScroll, E.io5], [DUR, passScroll]]);

const lowFocus = [L.low.x + L.low.w * 0.08, L.low.y + L.low.h * 0.55];
const heroFocus = [VW / 2, L.h1.y + L.h1.h * 0.55];
const walkFocus = [L.walkFit.x + L.walkFit.w * 0.12, L.walkFit.y + L.walkFit.h / 2 - walkScroll];
const billFocus = [VW / 2, VH * 0.55];
const passFocus = [L.buyAll.x + L.buyAll.w / 2, L.buyAll.y + L.buyAll.h / 2 - passScroll];
const cam = track([
  [0, [2.3, ...lowFocus]],
  [2.35, [1.0, ...heroFocus], E.out3],
  [2.5, [1.0, ...heroFocus]],
  [3.7, [1.0, ...walkFocus], E.io3],
  [4.7, [1.045, ...walkFocus], E.io2],
  [6.0, [1.0, ...billFocus], E.io3],
  [8.7, [1.05, ...billFocus], E.io2],
  [9.85, [1.0, ...passFocus], E.io3],
  [DUR, [1.07, ...passFocus], E.io2],
]);

const pointer = track([
  [0, [VW * 0.82, VH * 0.9]],
  [8.9, [VW * 0.82, VH * 0.9]],
  [9.9, [L.buyAll.x + L.buyAll.w * 0.62, L.buyAll.y + L.buyAll.h * 0.55 - passScroll], E.io3],
  [DUR, [L.buyAll.x + L.buyAll.w * 0.6, L.buyAll.y + L.buyAll.h * 0.55 - passScroll], E.io2],
]);
const pointerOn = t => t >= 8.9;
const dip = t => Math.max(clamp(1 - t / 0.3), clamp((t - (DUR - 0.45)) / 0.45));

async function setFrame(t) {
  const sy = scroll(t);
  const [s, fx, fy] = cam(t);
  await page.evaluate(([sy, s, fx, fy, d]) => {
    window.scrollTo(0, sy);
    const m = document.body;
    m.style.transformOrigin = '0 0';
    m.style.transform = `translate(${fx * (1 - s)}px, ${(sy + fy) * (1 - s)}px) scale(${s})`;
    document.getElementById('dip').style.opacity = d;
  }, [sy, s, fx, fy, dip(t)]);
  if (pointerOn(t)) { const [x, y] = pointer(t); await page.mouse.move(x, y); }
}

if (STILLS) {
  mkdirSync(OUT, { recursive: true });
  for (const ts of STILLS.split(',').map(Number)) {
    await setFrame(ts);
    await page.screenshot({ path: join(OUT, `t${ts.toFixed(2).padStart(5, '0')}.png`) });
  }
} else {
  const N = Math.round(DUR * FPS);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-crf', '8', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', OUT],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < N; f++) {
    await setFrame(f / FPS);
    const buf = await page.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 60 === 0) process.stdout.write(`frame ${f}/${N}\n`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  console.log(`wrote ${N} frames to ${OUT}`);
}
await browser.close();
