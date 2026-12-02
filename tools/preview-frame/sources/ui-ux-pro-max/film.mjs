// Films Recto (landing page, then the reader in use): frame-exact, 30 fps, 1920x1080.
// The page runs on a set clock (?film): every frame this script sets the clock, a camera
// (zoom about a point of the viewport) and the drawn pointer, then takes a screenshot.
// Everything that changes on the page (entrance, scroll, page turn, selection, note, night) is the page's own.
//
//   node film.mjs --out recto.mp4                          the card film (0 to 11.2 s)
//   node film.mjs --out recto-build.mp4 --from -2 --end 10.7   the explainer's result, design-system build-up first
//   node film.mjs --stills 1.5,4.0,9.0 --out dir           study stills only
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg('out', 'recto.mp4');
const STILLS = arg('stills', null);
const FROM = Number(arg('from', 0));
const END = Number(arg('end', 11.2));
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
await page.evaluate(b => { window.__build = b; }, FROM < 0);   // the grid guides of the build-up only when it is filmed

// layout: the pricing button once scrolled there, and the reader's targets once it is open
const L = await page.evaluate(() => {
  const r = el => { const b = el.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; };
  window.__frame(5.6);
  const tryBtn = r(document.querySelector('#lp [data-try]'));
  window.__frame(7.9);
  const R = document.querySelector('#reader .app');
  const w = [...R.querySelectorAll('[data-target] .w')];
  return {
    tryBtn, T: window.__T,
    w0: r(w[0]), wN: r(w[w.length - 1]), ws: w.map(r),
    note: r(R.querySelector('[data-addnote]')),
    nightBtn: r(R.querySelector('[data-night]')),
    newNote: r(R.querySelector('[data-newnote]')),
  };
});
const T = L.T;

// ---------- the film ----------
// 0.0-1.4  hero rises in, the app window assembles; camera settles from 1.04
// 2.3-5.45 the page scrolls: features (hold), the quotes, pricing
// 5.5     pointer presses "Try Plus free"; 5.95-6.7 the reader turns over from the right
// 7.05    the pointer drags across the sentence; toolbar; Note; the note types
// 9.95    Night; hold; dip to the ground at the end
const mid = [VW / 2, VH / 2];
// zoom by s so that (cx, cy) is centred, kept inside the page so no edge shows
const zoomOn = (s, cx, cy) => {
  const hw = VW / (2 * s), hh = VH / (2 * s);
  cx = Math.min(VW - hw, Math.max(hw, cx)); cy = Math.min(VH - hh, Math.max(hh, cy));
  const k = 1 - 1 / s; return [s, (cx - hw) / k, (cy - hh) / k];
};
const readCam = zoomOn(1.16, L.w0.x + 230, L.w0.y + 20);
const cam = track([
  [-9, [1.0, ...mid]],
  [0, [1.04, ...mid]],
  [1.8, [1.0, ...mid], E.out3],
  [6.6, [1.0, ...mid]],
  [7.6, readCam, E.io3],
  [9.45, readCam],
  [10.35, [1.0, ...mid], E.io3],
]);
const btn = [L.tryBtn.x + L.tryBtn.w * 0.42, L.tryBtn.y + L.tryBtn.h * 0.55];
const s0 = [L.w0.x + 2, L.w0.y + L.w0.h * 0.55];
const s1 = [L.wN.x + L.wN.w - 2, L.wN.y + L.wN.h * 0.55];
const nb = [L.note.x + L.note.w * 0.45, L.note.y + L.note.h * 0.55];
const nt = [L.nightBtn.x + L.nightBtn.w * 0.5, L.nightBtn.y + L.nightBtn.h * 0.55];
const pointer = track([
  [4.55, [btn[0] + 220, VH + 30]],
  [5.4, btn, E.io3],
  [5.62, [btn[0] + 1, btn[1] + 1], E.io2],
  [6.0, [btn[0] - 120, btn[1] + 40], E.io3],
  [6.75, [s0[0] - 70, s0[1] + 60], E.io3],
  [7.0, s0, E.io3],
  [T.sel0, s0],
  // the drag follows the selection: at the end of each word as it is taken in
  ...L.ws.map((w, i) => [T.sel0 + (i + 1) / L.ws.length * (T.sel1 - T.sel0), [w.x + w.w - 3, w.y + w.h * 0.55], E.io2]),
  [T.note - .38, nb, E.io3],
  [T.note + .3, [nb[0] + 18, nb[1] + 26], E.io3],
  [T.night - .1, nt, E.io3],
  [T.night + .5, [nt[0] + 24, nt[1] + 40], E.io3],
]);
const pointerOn = t => t >= 4.55;
const pressed = t => (t >= 5.5 && t < 5.65) || (t >= 7.0 && t < T.sel1 + .05) || (t >= T.note - .12 && t < T.note + .03) || (t >= T.night - .12 && t < T.night + .03);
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
