// Film sorrel-33.html frame by frame at 1920x1080, 30 fps.
//
// The page is the skill's output, unchanged. It plays its own one-time reveal:
// the controller's setTimeout chain runs on Playwright's fake clock, and every
// CSS transition it starts is paused and set to the film time, so each frame
// is exact and repeatable. The only thing the film adds is a camera: a slow
// push-in on the slide, and a dip from and to the ground so the card loops.
//
//   node film.mjs --html out/sorrel-33.html --out sorrel-33.mp4
//   node film.mjs --html out/sorrel-33.html --stills 0.5,1.3,2.3,5.0 --out study
//
// Google Fonts requests are answered from local @fontsource files (FONTS dir).
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { readFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const HTML = path.resolve(arg('html', 'out/sorrel-33.html'));
const OUT = arg('out', 'sorrel-33.mp4');
const DUR = Number(arg('dur', '8.5'));
const FPS = 30;
const STILLS = arg('stills', null);
const FONTS = path.resolve(arg('fonts', process.env.FONTS || 'node_modules/@fontsource'));
// Film time minus controller time. The controller holds step 0 for 1 s before its first
// step, so the first part lifts at film time 1 + LEAD. v1 used 1.0 (lift at 2.0 s, a long
// static wait on the card); -0.5 lifts it at 0.5 s, just after the 0.35 s fade-in.
const LEAD = Number(arg('lead', '-0.5'));

const faces = [
  ['Instrument Serif', 400, 'normal', 'instrument-serif/files/instrument-serif-latin-400-normal.woff2'],
  ['Instrument Serif', 400, 'italic', 'instrument-serif/files/instrument-serif-latin-400-italic.woff2'],
  ['Geist', 400, 'normal', 'geist/files/geist-latin-400-normal.woff2'],
  ['Geist', 500, 'normal', 'geist/files/geist-latin-500-normal.woff2'],
  ['Geist', 600, 'normal', 'geist/files/geist-latin-600-normal.woff2'],
  ['Geist Mono', 400, 'normal', 'geist-mono/files/geist-mono-latin-400-normal.woff2'],
  ['Geist Mono', 500, 'normal', 'geist-mono/files/geist-mono-latin-500-normal.woff2'],
];
const fontCss = faces.map(([fam, w, st, file]) =>
  `@font-face{font-family:'${fam}';font-style:${st};font-weight:${w};font-display:block;src:url(https://fonts.gstatic.com/local/${file}) format('woff2');}`).join('\n');

const ease = (x) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;   // in-out cubic
const clamp = (x) => Math.max(0, Math.min(1, x));

// Camera, as a function of film time t (s). Push 1.000 -> 1.045 about the object.
function camera(t) {
  const k = ease(clamp(t / DUR));
  const scale = 1 + 0.045 * k;
  const dip = Math.min(clamp(t / 0.35), clamp((DUR - t) / 0.6));   // fade in from and out to the ground
  return { scale, dip };
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 });
await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ contentType: 'text/css', body: fontCss, headers: { 'access-control-allow-origin': '*' } }));
await page.route('https://fonts.gstatic.com/local/**', (r) => {
  const rel = new URL(r.request().url()).pathname.replace('/local/', '');
  r.fulfill({ contentType: 'font/woff2', body: readFileSync(path.join(FONTS, rel)), headers: { 'access-control-allow-origin': '*' } });
});
await page.clock.install({ time: 0 });
await page.clock.pauseAt(1000);   // installed clocks keep running in real time; hold it until each frame advances it
await page.goto('file://' + HTML);
await page.evaluate(() => document.fonts.ready);
await page.addStyleTag({ content: `
  body { background: #161514; overflow: hidden; }
  .slide { transform-origin: 66% 52%; }
  #film-dip { position: fixed; inset: 0; background: #161514; pointer-events: none; z-index: 9; }` });
await page.evaluate(() => { const d = document.createElement('div'); d.id = 'film-dip'; document.body.appendChild(d); });

// The skill's motion CSS starts the parts' transform transition once at load, before the
// controller sets the start frame, so the object first collapses for 600 ms. Settle that
// (the viewer's state ~0.6 s after load) before the first frame.
await page.evaluate(() => document.getAnimations().forEach((a) => a.finish()));
let clockMs = 0;
async function seek(t) {
  // controller time = film time - LEAD (never below 0)
  const target = Math.round(Math.max(0, t - LEAD) * 1000);
  if (target > clockMs) { await page.clock.runFor(target - clockMs); clockMs = target; }
  const cam = camera(t);
  await page.evaluate(({ ms, cam }) => {
    window.__seen ||= new Map();
    for (const a of document.getAnimations()) {
      if (!window.__seen.has(a)) window.__seen.set(a, ms);
      a.pause();
      a.currentTime = ms - window.__seen.get(a);
    }
    document.querySelector('.slide').style.transform = `scale(${cam.scale})`;
    document.getElementById('film-dip').style.opacity = String(1 - cam.dip);
  }, { ms: clockMs, cam });
}

const clip = { x: 0, y: 0, width: 1280, height: 720 };
if (STILLS) {
  mkdirSync(OUT, { recursive: true });
  const times = STILLS.split(',').map(Number).sort((a, b) => a - b);
  for (let n = 0, i = 0; i < times.length; n++) {
    const t = n / FPS;
    await seek(t);
    while (i < times.length && times[i] <= t + 1e-6) {
      await page.screenshot({ path: `${OUT}/t${times[i].toFixed(2)}.png`, clip });
      i++;
    }
  }
} else {
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-crf', '8', '-preset', 'slow', '-pix_fmt', 'yuv420p',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', OUT], { stdio: ['pipe', 'inherit', 'inherit'] });
  const frames = Math.round(DUR * FPS);
  for (let n = 0; n < frames; n++) {
    await seek(n / FPS);
    const buf = await page.screenshot({ clip, type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  console.log(`wrote ${OUT}: ${frames} frames, 1920x1080`);
}
await browser.close();
