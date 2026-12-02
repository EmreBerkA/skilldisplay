// Films the themed deck frame by frame: 1920x1080, 30 fps, 11 s, into a near-lossless x264 master.
//   node film.mjs --out deck.mp4             whole film
//   node film.mjs --stills 1,4.6,6.5 --out d  study stills only (PNG)
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg('out', 'deck.mp4'), STILLS = arg('stills', null), FPS = 30;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(join(here, 'index.html')).href);
await page.waitForFunction(() => window.__ready === true);
const DUR = await page.evaluate(() => window.FILM.DUR);
const shot = async t => { await page.evaluate(t => window.__frame(t), t); return page.locator('#view').screenshot({ type: 'png' }); };

if (STILLS) {
  mkdirSync(OUT, { recursive: true });
  for (const t of STILLS.split(',').map(Number)) writeFileSync(join(OUT, `t${t.toFixed(2)}.png`), await shot(t));
} else {
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-crf', '8', '-preset', 'slow', '-pix_fmt', 'yuv420p',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', OUT], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(DUR * FPS);
  for (let f = 0; f < n; f++) {
    const buf = await shot(f / FPS);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  console.log(`${n} frames -> ${OUT}`);
}
await browser.close();
