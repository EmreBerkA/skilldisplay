// Film film.html frame by frame at 1920x1080 (1280x720 CSS at scale 1.5), 30 fps.
//   node film.mjs --drawio out/ringlog.drawio --out ringlog.mp4 --fonts <dir>/@fontsource
//   node film.mjs --drawio out/ringlog.drawio --stills 1.2,3.0,5.8 --out study --fonts ...
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const here = path.dirname(new URL(import.meta.url).pathname);
const DRAWIO = arg('drawio', 'out/ringlog.drawio');
const OUT = arg('out', 'ringlog.mp4');
const STILLS = arg('stills', null);
const FONTS = path.resolve(arg('fonts', 'node_modules/@fontsource'));
const FPS = 30;

const faces = [
  ['Schibsted Grotesk', 400, 'schibsted-grotesk/files/schibsted-grotesk-latin-400-normal.woff2'],
  ['Schibsted Grotesk', 700, 'schibsted-grotesk/files/schibsted-grotesk-latin-700-normal.woff2'],
  ['JetBrains Mono', 400, 'jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2'],
  ['JetBrains Mono', 700, 'jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2'],
];
const fontCss = faces.map(([f, w, p]) =>
  `@font-face{font-family:'${f}';font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${readFileSync(path.join(FONTS, p)).toString('base64')}) format('woff2')}`).join('\n');
const html = readFileSync(path.join(here, 'film.html'), 'utf8')
  .replace('/*FONTS*/', () => fontCss)
  .replace('/*RENDER_JS*/', () => readFileSync(path.join(here, 'render.js'), 'utf8').replace(/^export /gm, ''))
  .replace('/*DRAWIO*/', () => JSON.stringify(readFileSync(DRAWIO, 'utf8')))
  .replace('/*SQL*/', () => JSON.stringify(readFileSync(path.join(here, 'ringlog.sql'), 'utf8')));
const tmp = path.resolve(arg('page', 'film.built.html'));
writeFileSync(tmp, html);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 });
page.on('pageerror', (e) => { console.error('page error:', e.message); process.exit(1); });
await page.goto('file://' + tmp);
await page.waitForFunction(() => window.ready);
await page.evaluate(() => document.fonts.ready);
const DUR = await page.evaluate(() => window.DUR);
const clip = { x: 0, y: 0, width: 1280, height: 720 };

if (STILLS) {
  mkdirSync(OUT, { recursive: true });
  for (const t of STILLS.split(',').map(Number)) {
    await page.evaluate((t) => window.seek(t), t);
    await page.screenshot({ path: `${OUT}/t${t.toFixed(2)}.png`, clip });
  }
} else {
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-crf', '8', '-preset', 'slow', '-pix_fmt', 'yuv420p',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', OUT], { stdio: ['pipe', 'inherit', 'inherit'] });
  const frames = Math.round(DUR * FPS);
  for (let n = 0; n < frames; n++) {
    await page.evaluate((t) => window.seek(t), n / FPS);
    const buf = await page.screenshot({ clip, type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  console.log(`wrote ${OUT}: ${frames} frames, 1920x1080, ${DUR} s`);
}
await browser.close();
