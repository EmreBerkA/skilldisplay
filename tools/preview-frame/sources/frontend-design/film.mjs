// Films the Basalt page like a launch film: frame-exact, 30 fps, 1920x1080.
// The page runs on a set clock (?film); every frame this script sets the clock, the scroll,
// a camera (zoom about a point of the viewport) and the real mouse, then takes a screenshot.
// The motion seen is the page's own: the load sequence and its pointer responses.
//
//   node film.mjs --out basalt.mp4            whole film
//   node film.mjs --stills 2.0,5.5 --out dir  study stills only
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg('out', 'basalt.mp4');
const STILLS = arg('stills', null);
const FPS = 30, DUR = 11.0, VW = 1440, VH = 810, DSF = 4 / 3;   // 1440x810 CSS px = 1920x1080

// ---------- easing and keyframes ----------
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const E = {
  lin: p => p,
  io3: p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2,
  io2: p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2,
  out3: p => 1 - Math.pow(1 - p, 3),
  io5: p => p < .5 ? 16 * Math.pow(p, 5) : 1 - Math.pow(-2 * p + 2, 5) / 2,
};
// keys: [[t, value, easeIntoThisKey], ...]; value may be a number or an array of numbers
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
await page.goto(pathToFileURL(join(here, 'index.html')).href + '?film');
await page.waitForFunction(() => window.__ready === true);

// layout, measured once with the camera at rest
const L = await page.evaluate(() => {
  const r = s => { const b = document.querySelector(s).getBoundingClientRect(); return { x: b.left, y: b.top + scrollY, w: b.width, h: b.height }; };
  const cols = [...document.querySelectorAll('.col .shaft')].map(n => { const b = n.getBoundingClientRect(); return { x: b.left, y: b.top + scrollY, w: b.width, h: b.height }; });
  return { word: r('#word'), object: r('#object'), sleeve: r('#sleeve'), chart: r('#chart'), head: r('.columns-head'), cols };
});

// ---------- the film ----------
// shot 1  0.0-3.3  the columns rise into BASALT; the camera eases back from a low close-up
// shot 2  3.3-4.6  down to the record
// shot 3  4.6-6.8  the record slides out of its sleeve and spins; slow push towards the label
// shot 4  6.8-8.1  down to the tracklist
// shot 5  8.1-11   the pointer runs along the columns and settles on B2; hold
const sleeveScroll = Math.round(L.object.y + L.object.h / 2 - VH / 2);
const chartScroll = Math.round(L.head.y - (VH - (L.chart.y + L.chart.h + 40 - L.head.y)) / 2);
const scroll = track([[0, 0], [3.25, 0], [4.6, sleeveScroll, E.io5], [6.75, sleeveScroll], [8.15, chartScroll, E.io5], [DUR, chartScroll]]);

// camera: [scale, focus x, focus y] in viewport px; the focus point stays put on screen while scaling
const wordFocus = [L.word.x + L.word.w * 0.2, L.word.y + L.word.h * 0.78];
const recordFocus = [L.object.x + L.object.w * 0.78, L.object.y + L.object.h / 2 - sleeveScroll];
const colFocus = (i) => [L.cols[i].x + L.cols[i].w / 2, L.cols[i].y + L.cols[i].h * 0.3 - chartScroll];
const cam = track([
  [0, [1.22, ...wordFocus]],
  [3.1, [1.0, ...wordFocus], E.out3],
  [3.3, [1.0, ...wordFocus]],
  [4.6, [1.0, ...recordFocus], E.io3],
  [6.7, [1.06, ...recordFocus], E.io2],
  [8.0, [1.0, ...colFocus(5)], E.io3],
  [10.9, [1.06, ...colFocus(5)], E.io2],
]);

// pointer, in viewport px; null = not on the page yet
const colPt = (i, fy = 0.55) => [L.cols[i].x + L.cols[i].w * 0.5, L.cols[i].y + L.cols[i].h * fy - chartScroll];
const pointer = track([
  [0, [L.word.x + 80, L.word.y + L.word.h * 0.55]],
  [2.15, [L.word.x + 80, L.word.y + L.word.h * 0.55]],
  [3.65, [L.word.x + L.word.w * 0.86, L.word.y + L.word.h * 0.48], E.io3],
  [4.45, [L.object.x + L.object.w + 110, VH * 0.66], E.io3],
  [5.05, [L.object.x + L.object.w * 0.3, VH * 0.5], E.io3],
  [6.75, [L.object.x + L.object.w * 0.33, VH * 0.5], E.io2],
  [7.75, [L.cols[1].x - 40, VH * 0.82], E.io3],
  [8.35, colPt(2), E.io3],
  [9.35, colPt(5), E.io3],
  [DUR, colPt(5, 0.5), E.io2],
]);
const pointerOn = t => t >= 2.15;
// the card loops: dip to the ground over the last 0.45 s
const dip = t => clamp((t - (DUR - 0.45)) / 0.45);

await page.addStyleTag({ content: '#dip{position:fixed;inset:0;background:#161514;pointer-events:none;z-index:60;opacity:0}' });
await page.evaluate(() => { const d = document.createElement('div'); d.id = 'dip'; document.body.appendChild(d); });

async function setFrame(t) {
  const sy = scroll(t);
  const [s, fx, fy] = cam(t);
  await page.evaluate(([sy, s, fx, fy, d]) => {
    window.scrollTo(0, sy);
    const p = document.getElementById('page');
    p.style.transformOrigin = '0 0';
    // zoom about (fx, fy) of the viewport: doc point (fx, sy + fy) stays where it is
    p.style.transform = `translate(${fx * (1 - s)}px, ${(sy + fy) * (1 - s)}px) scale(${s})`;
    document.getElementById('dip').style.opacity = d;
  }, [sy, s, fx, fy, dip(t)]);
  if (pointerOn(t)) { const [x, y] = pointer(t); await page.mouse.move(x, y); }
  await page.evaluate(t => window.__frame(t), t);
}

if (STILLS) {
  mkdirSync(OUT, { recursive: true });
  const ts = STILLS.split(',').map(Number);
  // run every frame up to each still so pointer events happen in order
  let f = 0;
  for (const ts1 of ts) {
    for (; f / FPS <= ts1 + 1e-6; f++) await setFrame(f / FPS);
    await page.screenshot({ path: join(OUT, `t${ts1.toFixed(2).padStart(5, '0')}.png`) });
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
    if (f % 30 === 0) process.stdout.write(`frame ${f}/${N}\n`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  writeFileSync(OUT + '.layout.json', JSON.stringify(L, null, 1));
  console.log(`wrote ${N} frames to ${OUT}`);
}
await browser.close();
