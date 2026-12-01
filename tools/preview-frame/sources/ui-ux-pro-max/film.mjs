// Films the Selvane live-sale screen: frame-exact, 30 fps, 1920x1080.
// The page runs on a set clock (?film): every frame this script sets the clock, a camera
// (zoom about a point of the viewport) and the drawn pointer, then takes a screenshot.
// Everything that changes on the page (entrance, bids, states, hammer, sold) is the page's own.
//
//   node film.mjs --out kharva.mp4            whole film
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
const OUT = arg('out', 'kharva.mp4');
const STILLS = arg('stills', null);
const FPS = 30, DUR = 10.5, VW = 1440, VH = 810, DSF = 4 / 3;   // 1440x810 CSS px = 1920x1080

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

const L = await page.evaluate(() => {
  const r = s => { const b = document.querySelector(s).getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; };
  return { stone: r('#stone'), bid: r('#bid'), figure: r('#figure'), state: r('#state'), desk: r('.desk') };
});

// ---------- the film ----------
// 0.0-2.3  the lights come up on the lot; the camera eases back from the slice to the whole screen
// 2.3-3.5  two bids land against you: phone, then room (red)
// 3.5-4.85 push in on the bid desk; the pointer comes in and presses Bid (4.85): you lead (green)
// 5.75-7.75 fair warning, the hammer bar runs down
// 7.75     sold; 8.3-9.6 the camera eases back to the whole screen; hold; dip
const stoneFocus = [L.stone.x + L.stone.w * 0.5, L.stone.y + L.stone.h * 0.5];
// close-up on the desk: pick the zoom point so the desk's right edge and the label above the bid stay in frame
const closeUp = (s, right, top) => { const k = 1 - 1 / s; return [s, (right - VW / s) / k, top / k]; };
const desk = closeUp(1.47, L.desk.x + L.desk.w - 10, L.figure.y - 50);
const deskWide = closeUp(1.53, L.desk.x + L.desk.w - 8, L.figure.y - 48);
const mid = [VW / 2, VH / 2];
const cam = track([
  [0, [1.16, ...stoneFocus]],
  [2.3, [1.0, ...stoneFocus], E.io3],
  [3.5, [1.0, ...stoneFocus]],
  [4.85, desk, E.io3],
  [8.3, deskWide, E.io2],
  [9.6, [1.0, desk[1], desk[2]], E.io3],
]);
const btn = [L.bid.x + L.bid.w * 0.36, L.bid.y + L.bid.h * 0.55];
const pointer = track([
  [3.7, [VW + 40, VH * 0.86]],
  [4.45, btn, E.io3],
  [4.97, [btn[0] + 2, btn[1] + 1], E.io2],
  [5.7, [btn[0] + 150, btn[1] + 120], E.io3],
  [6.9, [VW + 60, VH + 40], E.io3],
]);
const pointerOn = t => t >= 3.7 && t < 6.9;
const dip = t => clamp((t - (DUR - 0.45)) / 0.45);

await page.addStyleTag({ content: '#dip{position:fixed;inset:0;background:#141413;pointer-events:none;z-index:60;opacity:0}' });
await page.evaluate(() => { const d = document.createElement('div'); d.id = 'dip'; document.body.appendChild(d); });

async function setFrame(t) {
  const [s, fx, fy] = cam(t);
  const [px, py] = pointer(t);
  await page.evaluate(([t, s, fx, fy, d, px, py, on]) => {
    const p = document.getElementById('page');
    p.style.transformOrigin = '0 0';
    p.style.transform = `translate(${fx * (1 - s)}px, ${fy * (1 - s)}px) scale(${s})`;
    document.getElementById('dip').style.opacity = d;
    window.__cursor(px, py, on);
    window.__frame(t);
  }, [t, s, fx, fy, dip(t), px, py, pointerOn(t)]);
}

if (STILLS) {
  mkdirSync(OUT, { recursive: true });
  for (const ts1 of STILLS.split(',').map(Number)) {
    await setFrame(ts1);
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
