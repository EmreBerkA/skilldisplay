// Films the Kade journey screen: frame-exact, 30 fps, 1920x1080.
// The page runs on a set clock (?film): every frame this script sets the clock, a camera
// (zoom about a point of the viewport) and the drawn pointer, then takes a screenshot.
// Everything that changes on the page (entrance, delay, re-rank, selection, start) is the page's own.
//
//   node film.mjs --out kade.mp4                       the card film (0 to 10.5 s)
//   node film.mjs --out kade-build.mp4 --from -2.2 --end 9   the explainer's result, with the design-system build-up first
//   node film.mjs --stills 2.0,5.5 --out dir           study stills only
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg('out', 'kade.mp4');
const STILLS = arg('stills', null);
const FROM = Number(arg('from', 0));
const END = Number(arg('end', 10.5));
const FPS = 30, VW = 1440, VH = 810, DSF = 4 / 3;   // 1440x810 CSS px = 1920x1080

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const E = {
  io3: p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2,
  io2: p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2,
  out3: p => 1 - Math.pow(1 - p, 3),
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

// layout after the re-rank (the route via Bus 31 on top) and after the swap
const L = await page.evaluate(() => {
  window.__frame(6.5);
  const r = s => { const b = document.querySelector(s).getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; };
  return { rowB: r('[data-route="B"]'), cta: r('[data-start]'), left: r('#left'), right: r('#right') };
});

// ---------- the film ----------
// 0.0-1.3  the screen rises in (stagger), camera settles from 1.035
// 2.6      M2 delay: alert, route 1 turns late; 3.65-4.35 the list re-ranks, Bus 31 route on top
// 3.4-4.6  camera eases in on the list; pointer selects the new fastest route (5.05)
// 5.3-6.4  camera eases across to the route panel as it rebuilds
// 7.15     pointer presses Start journey; 7.9-9.2 camera eases back; hold; dip
const mid = [VW / 2, VH / 2];
const zoomOn = (s, cx, cy) => { const k = 1 - 1 / s; return [s, (cx - VW / (2 * s)) / k, (cy - VH / (2 * s)) / k]; };
const listCam = zoomOn(1.2, L.left.x + 250 + 200, L.rowB.y + 30);
const rightCam = zoomOn(1.12, L.right.x + L.right.w / 2 + 20, VH / 2 + 20);
const cam = track([
  [-9, [1.0, ...mid]],
  [0, [1.035, ...mid]],
  [1.6, [1.0, ...mid], E.out3],
  [3.3, [1.0, ...mid]],
  [4.6, listCam, E.io3],
  [5.3, listCam],
  [6.5, rightCam, E.io3],
  [7.7, rightCam],
  [9.0, [1.0, ...mid], E.io3],
]);
const rowPt = [L.rowB.x + L.rowB.w * 0.62, L.rowB.y + 34];
const ctaPt = [L.cta.x + L.cta.w * 0.42, L.cta.y + L.cta.h * 0.55];
const pointer = track([
  [4.25, [L.left.x + 560, VH + 30]],
  [4.95, rowPt, E.io3],
  [5.12, [rowPt[0] + 1, rowPt[1] + 1], E.io2],
  [6.3, [ctaPt[0] - 60, ctaPt[1] - 90], E.io3],
  [6.9, ctaPt, E.io3],
  [7.8, [ctaPt[0] + 30, ctaPt[1] + 50], E.io3],
  [8.8, [VW + 60, VH + 50], E.io3],
]);
const pointerOn = t => t >= 4.25 && t < 8.8;
const pressed = t => (t >= 5.05 && t < 5.2) || (t >= 7.15 && t < 7.3);
const dip = t => clamp((t - (END - 0.4)) / 0.4);

await page.addStyleTag({ content: '#dip{position:fixed;inset:0;background:#141413;pointer-events:none;z-index:60;opacity:0}' });
await page.evaluate(() => { const d = document.createElement('div'); d.id = 'dip'; document.body.appendChild(d); });

async function setFrame(t) {
  const [s, fx, fy] = cam(t);
  const [px, py] = pointer(t);
  await page.evaluate(([t, s, fx, fy, d, px, py, on, pr]) => {
    const p = document.getElementById('page');
    p.style.transformOrigin = '0 0';
    p.style.transform = `translate(${fx * (1 - s)}px, ${fy * (1 - s)}px) scale(${s})`;
    document.getElementById('dip').style.opacity = d;
    window.__frame(t);
    window.__cursor(px, py, on, pr);
  }, [t, s, fx, fy, dip(t), px, py, pointerOn(t), pressed(t)]);
}

if (STILLS) {
  mkdirSync(OUT, { recursive: true });
  for (const ts of STILLS.split(',').map(Number)) {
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
