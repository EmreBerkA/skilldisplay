// Films Catch (live piece in dark, then the summary in light): frame-exact, 30 fps, 1920x1080.
// The page runs on a set clock (?film): every frame this script sets the clock and a slow camera,
// then takes a screenshot. Everything that changes on the page is the page's own.
//
//   node film.mjs --out catch.mp4                  the card film (0 to 11 s)
//   node film.mjs --stills 1.0,4.0,8.5 --out dir   study stills only
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg('out', 'catch.mp4');
const STILLS = arg('stills', null);
const FROM = Number(arg('from', 0));
const END = Number(arg('end', 11));
const FPS = 30, VW = 1440, VH = 810, DSF = 4 / 3;   // 1440x810 CSS px = 1920x1080

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const out3 = p => 1 - Math.pow(1 - p, 3);
const lin = (t, a, b, v0, v1, e = x => x) => v0 + (v1 - v0) * e(clamp((t - a) / (b - a)));

// camera: one continuous move, a slow push through the piece and a slow pull back on the summary,
// so the final time stays locked in place while the shutter passes over it (no parallax, nothing floats)
const SHUT = 6.5;
const io2 = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
const cam = t => [t < SHUT ? lin(t, 0, SHUT, 1.0, 1.03, p => p) : lin(t, SHUT, 10.6, 1.03, 1.0, io2), 0.30 * VW, 0.42 * VH];
const dip = t => clamp((t - (END - 0.4)) / 0.4);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: DSF });
await page.goto(pathToFileURL(join(here, 'index.html')).href + '?film');
await page.waitForFunction(() => window.__ready === true);
await page.addStyleTag({ content: '#dip{position:fixed;inset:0;background:#141413;pointer-events:none;z-index:60;opacity:0}' });
await page.evaluate(() => { const d = document.createElement('div'); d.id = 'dip'; document.body.appendChild(d); });

async function setFrame(t) {
  const [s, fx, fy] = cam(t);
  await page.evaluate(([t, s, fx, fy, d]) => {
    const p = document.getElementById('page');
    p.style.transformOrigin = `${fx}px ${fy}px`;
    p.style.transform = `scale(${s})`;
    document.getElementById('dip').style.opacity = d;
    window.__frame(t);
  }, [t, s, fx, fy, dip(t)]);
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
