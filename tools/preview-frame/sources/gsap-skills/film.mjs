// Films index.html?film frame by frame: 1920x1080, 30 fps, 10.5 s (315 frames).
// The page's GSAP timeline is paused; each frame seeks it with window.__frame(t) and takes a screenshot.
//   node film.mjs --out lowwater.mp4            whole film (x264 CRF 8 master)
//   node film.mjs --stills 2,5.5,9 --out study  study stills only (PNG)
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg('out', 'lowwater.mp4'), STILLS = arg('stills', null), FPS = 30;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
page.on('pageerror', e => console.error('page error:', e.message));
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.error('console:', m.text()); });
await page.goto(pathToFileURL(join(here, 'index.html')).href + '?film');
await page.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
const DUR = await page.evaluate(() => window.__duration);

if (STILLS) {
  mkdirSync(OUT, { recursive: true });
  for (const t of STILLS.split(',').map(Number)) {
    await page.evaluate(t => window.__frame(t), t);
    await page.screenshot({ path: join(OUT, `t${t.toFixed(2).padStart(5, '0')}.png`) });
  }
} else {
  const N = Math.round(DUR * FPS);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-crf', '8', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', OUT],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < N; f++) {
    await page.evaluate(t => window.__frame(t), f / FPS);
    const buf = await page.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 30 === 0) console.log(`frame ${f}/${N}`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  console.log(`wrote ${N} frames to ${OUT}`);
}
await browser.close();
