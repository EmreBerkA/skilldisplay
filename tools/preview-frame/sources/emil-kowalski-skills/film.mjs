// Films Safelight in use: frame-exact, 30 fps, 1920x1080 (1280x720 CSS px at 1.5x).
// The page runs on a set clock (?film): every CSS transition, keyframe and WAAPI animation it
// starts is held and seeked to the frame's time, so the film shows the page's own motion.
// This script only moves the drawn pointer and takes the screenshots.
//
//   node film.mjs --out safelight.mp4                 the film (0 to 11.3 s)
//   node film.mjs --stills 1.0,2.0,7.2 --out study    study stills only
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg('out', 'safelight.mp4');
const STILLS = arg('stills', null);
const FROM = Number(arg('from', 0));
const END = Number(arg('end', 11.3));
const DSF = Number(arg('dsf', 1.5));
const FPS = 30, VW = 1280, VH = 720;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// the pointer moves like a hand: strong ease-in-out between targets
const E = { io: p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2, out: p => 1 - Math.pow(1 - p, 3) };
function track(keys) {
  return t => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t1, v1, e = E.io] = keys[i], [t0, v0] = keys[i - 1];
      if (t <= t1) { const p = e((t - t0) / (t1 - t0)); return v0.map((a, j) => a + (v1[j] - a) * p); }
    }
    return keys[keys.length - 1][1];
  };
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: DSF });
await page.goto(pathToFileURL(join(here, 'index.html')).href + '?film');
await page.waitForFunction(() => window.__ready === true);

const L = await page.evaluate(() => {
  const r = el => { const b = el.getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; };
  return {
    chip: r(document.getElementById('chip')), start: r(document.getElementById('start')),
    hold: r(document.getElementById('hold')), toasts: r(document.getElementById('toasts')),
    pop: r(document.getElementById('pop')), T: window.__T,
  };
});
const T = L.T;
const at = (b, fx, fy) => [b[0] + b[2] * fx, b[1] + b[3] * fy];
const chip = at(L.chip, 0.32, 0.55);
const row22 = [L.pop[0] + 70, L.pop[1] + 8 + 33 + 38 * 2 + 19];   // third option, from the menu's layout
const start = at(L.start, 0.46, 0.56);
const hold = at(L.hold, 0.55, 0.56);
const stack = at(L.toasts, 0.9, 0.82);

const pointer = track([
  [1.05, [chip[0] + 300, VH + 40]],
  [1.78, chip],
  [T.chipUp + 0.12, [chip[0] + 4, chip[1] + 3], E.out],
  [2.4, row22],
  [T.rowUp + 0.15, [row22[0] + 6, row22[1] + 4], E.out],
  [3.5, start],
  [T.startUp + 0.18, [start[0] + 5, start[1] + 3], E.out],
  [4.8, hold],
  [T.holdRelease, [hold[0] + 1, hold[1] + 1]],
  [7.5, [hold[0] + 40, hold[1] + 50]],
  [7.9, [hold[0] + 40, hold[1] + 50]],
  [8.45, stack],
  [9.65, [stack[0] + 6, stack[1] - 4]],
  [10.6, [stack[0] + 180, VH + 40]],
]);
const pointerOn = t => clamp((t - 1.05) / 0.2);
const pressed = t => (t >= T.chipDown && t < T.chipUp) || (t >= T.rowDown && t < T.rowUp) ||
  (t >= T.startDown && t < T.startUp) || (t >= T.holdDown && t < T.holdRelease);
// a short dip to the ground at the end, so the loop restarts on the entrance
const dip = t => clamp((t - (END - 0.45)) / 0.45);

await page.addStyleTag({ content: '#dip{position:fixed;inset:0;background:#141413;pointer-events:none;z-index:60;opacity:0}' });
await page.evaluate(() => { const d = document.createElement('div'); d.id = 'dip'; document.body.appendChild(d); });

async function setFrame(t) {
  const [px, py] = pointer(t);
  await page.evaluate(([t, d, px, py, on, pr]) => {
    window.__frame(t);
    window.__cursor(px, py, on, pr);
    document.getElementById('dip').style.opacity = d;
  }, [t, dip(t), px, py, pointerOn(t), pressed(t)]);
}

if (STILLS) {
  mkdirSync(OUT, { recursive: true });
  // the page's clock only runs forward, so stills are taken in order
  let last = 0;
  for (const ts of STILLS.split(',').map(Number).sort((a, b) => a - b)) {
    for (let t = last; t < ts; t += 1 / FPS) await setFrame(t);
    last = ts;
    await setFrame(ts);
    await page.screenshot({ path: join(OUT, `t${ts.toFixed(2).padStart(5, '0')}.png`) });
  }
} else {
  const N = Math.round((END - FROM) * FPS);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-crf', '8', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', OUT],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < N; f++) {
    await setFrame(FROM + f / FPS);
    const buf = await page.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 60 === 0) process.stdout.write(`frame ${f}/${N}\n`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  console.log(`wrote ${N} frames to ${OUT}`);
}
await browser.close();
