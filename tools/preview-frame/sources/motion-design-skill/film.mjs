// Films index.html frame by frame: 1920x1080, 30 fps, 10.5 s, into a near-lossless x264 master.
//   node film.mjs --out ostra.mp4              whole film
//   node film.mjs --stills 2.4,6.2 --out dir   study stills only
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg('out', 'ostra.mp4'), STILLS = arg('stills', null), FPS = 30;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
page.on('pageerror', e => { console.error(e); process.exit(1); });
await page.goto(pathToFileURL(join(here, 'index.html')).href + '?film');
await page.waitForFunction(() => window.__ready === true);
const DUR = await page.evaluate(() => window.__duration);
const shot = async t => { await page.evaluate(t => window.__frame(t), t); return page.screenshot({ type: 'png' }); };

if (STILLS) {
  mkdirSync(OUT, { recursive: true });
  const { writeFileSync } = await import('node:fs');
  for (const t of STILLS.split(',').map(Number)) writeFileSync(join(OUT, `t${t.toFixed(2).padStart(5, '0')}.png`), await shot(t));
} else {
  const N = Math.round(DUR * FPS);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-vf', 'scale=in_color_matrix=bt709:out_color_matrix=bt709,format=yuv420p',
    '-c:v', 'libx264', '-crf', '6', '-preset', 'slow', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', OUT],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < N; f++) {
    const buf = await shot(f / FPS);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 30 === 0) console.log(`frame ${f}/${N}`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  console.log(`wrote ${N} frames to ${OUT}`);
}
await browser.close();
