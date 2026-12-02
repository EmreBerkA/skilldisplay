// Films the finished prints with a camera only: nothing is added to the art.
//   card       close on the texture of the prints (sharp: the larger single prints are laid over the sheet), a glide across them, then a pull-back to the whole triptych
//   explainer  the prints emerging stage by stage (bare paper, grounds, torn papers, gestures, type),
//              then a slow push-in on the finished sheet
// usage: node film.mjs --mode card|explainer --dir <folder with torn-cadence-s0..s4.png> --out film.mp4
//          [--dur 10] [--stills 0,5,9]   (stills: write PNG frames at these seconds instead of a film)
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const mode = arg('mode', 'card'), dir = path.resolve(arg('dir', '.')), out = arg('out', 'film.mp4');
const DUR = +arg('dur', mode === 'card' ? 10 : 10.4), FPS = 30, W = 1920, H = 1080;
const stills = arg('stills', null)?.split(',').map(Number);

const ease = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;      // in-out cubic
const easeOut = x => 1 - Math.pow(1 - x, 3);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// camera keys in the sheet's own 1920x1080 layout units: [t, cx, cy, zoom]
const KEYS = {
  card: [
    [0.0, 205, 590, 5.0],     // close: the Undertow sweep dragged across the torn edge, bristles and paper fibre
    [2.8, 226, 600, 4.85],    // a slow drift along the bristles
    [5.6, 1072, 292, 3.0],    // glide up and across to the Kindling flick, its splatter and the blue disc
    [8.6, 960, 540, 1.0],     // pull back to the whole triptych
    [10.0, 960, 540, 1.0],
  ],
  explainer: [
    [0.0, 960, 540, 1.0],
    [5.9, 960, 540, 1.0],
    [10.4, 1035, 420, 1.85],  // a slow push-in on the centre print as it settles
  ],
};
function camera(t) {
  const k = KEYS[mode];
  let i = 0; while (i < k.length - 2 && t > k[i + 1][0]) i++;
  const [t0, x0, y0, z0] = k[i], [t1, x1, y1, z1] = k[i + 1];
  const e = ease(clamp((t - t0) / (t1 - t0)));
  const z = Math.exp(Math.log(z0) + (Math.log(z1) - Math.log(z0)) * e);
  // pan in step with the view width so a zoom reads as one straight move
  const f = Math.abs(1 / z1 - 1 / z0) < 1e-6 ? e : (1 / z - 1 / z0) / (1 / z1 - 1 / z0);
  const cx = x0 + (x1 - x0) * f, cy = y0 + (y1 - y0) * f;
  const hw = W / 2 / z, hh = H / 2 / z;   // keep the view inside the sheet
  return { z, cx: clamp(cx, hw, W - hw), cy: clamp(cy, hh, H - hh) };
}
// which stage shows: stage k fades in over 0.45 s from its start time
const STAGES = mode === 'card' ? [[4, 0]] : [[0, 0], [1, 0.7], [2, 1.95], [3, 3.2], [4, 4.45]];
const opac = t => STAGES.map(([, s], j) => j === 0 ? 1 : easeOut(clamp((t - s) / 0.45)));
const fade = t => mode === 'card' ? clamp(Math.min(t / 0.4, (DUR - t) / 0.6)) : 1;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H } });
const url = f => 'file://' + path.join(dir, f);   // large PNGs load from disk, not inlined
const imgs = STAGES.map(([s]) => url(`torn-cadence-s${s}.png`));
// the single prints, rendered larger for the PDF, laid exactly over the finished sheet so close-ups stay sharp
const ROMAN = ['i', 'ii', 'iii'], PW = 560, PH = PW * 4 / 3;
const singles = ROMAN.every(r => fs.existsSync(path.join(dir, `torn-cadence-${r}.png`))) ? ROMAN.map((r, k) =>
  `<img class="single" style="left:${60 + k * (PW + 60)}px;top:120px;width:${PW}px;height:${PH}px" src="${url(`torn-cadence-${r}.png`)}">`).join('') : '';
const html = path.join(dir, 'film.html');
fs.writeFileSync(html, `<style>html,body{margin:0;background:#161513;overflow:hidden}
#c{position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0}
#c img{position:absolute;left:0;top:0;width:100%;height:100%;display:block}</style>
<div id="c">${imgs.map(u => `<img src="${u}">`).join('')}${singles}</div>`);
await page.goto('file://' + html);
await page.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
const set = t => page.evaluate(({ z, cx, cy, o, ops }) => {
  const c = document.getElementById('c');
  c.style.transform = `translate(${960 - cx * z}px, ${540 - cy * z}px) scale(${z})`;
  c.style.opacity = o;
  document.querySelectorAll('#c img:not(.single)').forEach((im, j) => { im.style.opacity = ops[j]; });
  document.querySelectorAll('#c img.single').forEach(im => { im.style.opacity = ops[ops.length - 1]; });
}, { ...camera(t), o: fade(t), ops: opac(t) });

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
