// Films the finished print with a camera only: it opens close on the plate, pulls back
// to the whole print, holds, then dips to the ground so the card loops. Nothing is added.
// usage: node film.mjs --png thirteen-moons.png --out film.mp4 [--dur 10] [--stills 0,5,9]
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const png = path.resolve(arg('png', 'thirteen-moons.png')), out = arg('out', 'film.mp4');
const DUR = +arg('dur', 10), FPS = 30, W = 1920, H = 1080;
const stills = arg('stills', null)?.split(',').map(Number);

// camera, in the print's own 1920x1080 layout units
const Z0 = 2.35, C0 = [1505, 640];            // close on the summer rings (V–IX)
const Z1 = 1.0, C1 = [960, 540];              // the whole print
const T0 = 1.2, T1 = 8.0;                     // the pull-back
const ease = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;   // in-out cubic
function camera(t) {
  const e = ease(Math.min(1, Math.max(0, (t - T0) / (T1 - T0))));
  const drift = 0.035 * Math.min(t, T0) / T0;  // a slow creep before the pull-back starts
  const z = Math.exp(Math.log(Z0 + drift * (1 - e)) * (1 - e) + Math.log(Z1) * e);
  // pan in step with the view width, so the move reads as one straight pull-back
  const k = (1 / z - 1 / Z0) / (1 / Z1 - 1 / Z0);
  const cx = C0[0] + (C1[0] - C0[0]) * k, cy = C0[1] + (C1[1] - C0[1]) * k;
  // keep the view inside the print
  const hw = W / 2 / z, hh = H / 2 / z;
  return { z, cx: Math.min(W - hw, Math.max(hw, cx)), cy: Math.min(H - hh, Math.max(hh, cy)) };
}
const fade = t => Math.min(1, t / 0.4, (DUR - t) / 0.6);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H } });
const b64 = fs.readFileSync(png).toString('base64');
await page.setContent(`<style>html,body{margin:0;background:#141311;overflow:hidden}
#c{position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0;will-change:transform}
#c img{width:100%;height:100%;display:block}</style><div id="c"><img src="data:image/png;base64,${b64}"></div>`);
await page.waitForFunction(() => document.querySelector('img').complete);
const set = t => page.evaluate(({ z, cx, cy, o }) => {
  const c = document.getElementById('c');
  c.style.transform = `translate(${960 - cx * z}px, ${540 - cy * z}px) scale(${z})`;
  c.style.opacity = o;
}, { ...camera(t), o: Math.max(0, fade(t)) });

if (stills) {
  for (const t of stills) { await set(t); await page.screenshot({ path: `${out}-${t}.png` }); }
} else {
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-crf', '8', '-preset', 'slow', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(DUR * FPS);
  for (let f = 0; f < n; f++) {
    await set(f / FPS);
    ff.stdin.write(await page.screenshot({ type: 'png' }));
    if (f % 60 === 0) console.log(`frame ${f}/${n}`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  console.log(`wrote ${out} · ${n} frames`);
}
await browser.close();
