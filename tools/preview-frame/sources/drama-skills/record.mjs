// Render film.html frame by frame into a lossless FFV1 master.
// Usage: node record.mjs <out.mkv> [from] [to]   (serve this folder first: python3 -m http.server 8765 --bind 127.0.0.1)
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW || 'playwright');

const out = process.argv[2] || 'master.mkv';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await p.goto('http://127.0.0.1:8765/film.html');
await p.evaluate(() => window.ready);
const cup = JSON.parse(process.env.CUP || '[1030,700]'), lip = JSON.parse(process.env.LIP || '[860,420]');
await p.evaluate(([c, l]) => window.setSparkSources(c, l), [cup, lip]);
const { frames } = await p.evaluate(() => window.FILM);
const from = +(process.argv[3] ?? 0), to = +(process.argv[4] ?? frames);
const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-i', '-',
  '-c:v', 'ffv1', '-level', '3', '-pix_fmt', 'yuv444p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
for (let n = from; n < to; n++) {
  await p.evaluate(n => window.renderFrame(n), n);
  const buf = await p.screenshot({ type: 'png' });
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
}
ff.stdin.end();
await new Promise(r => ff.on('close', r));
await b.close();
console.log('wrote', out, to - from, 'frames');
