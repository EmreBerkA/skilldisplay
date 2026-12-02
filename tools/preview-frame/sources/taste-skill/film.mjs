// Films the Hollin Forge page like a short launch film: frame-exact, 30 fps, 1920x1080 (1440x810 CSS px at 4/3).
// The page runs its own motion (the kit's hero entrance, the picture-develops moment, the hover layer); this
// script only drives time, the scroll, a camera (zoom about a point of the viewport) and the real mouse.
//
// Time: Playwright's clock fakes timers and Date; every Web Animation and CSS transition is paused the frame it
// appears and stepped by exactly 1/30 s, so the film is the same on every run.
// The kit skips its motion for a headless browser (it shoots the page at rest), so the film uses a desktop
// Chrome user agent: what a visitor sees.
//
//   node film.mjs --site <folder with index.html and assets/> --out forge.mp4
//   node film.mjs --site <folder> --stills 1.0,4.8 --out study
import { spawn } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, resolve } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const SITE = resolve(arg('site', '.'));
const OUT = arg('out', 'forge.mp4');
const STILLS = arg('stills', null);
const FPS = 30, DUR = 11.0, VW = 1440, VH = 810, DSF = 4 / 3;

// ---------- a static server: the kit's modules need http, never file:// ----------
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  const p = join(SITE, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(SITE) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' });
  createReadStream(p).pipe(res);
}).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
const URL0 = `http://127.0.0.1:${server.address().port}/index.html`;

// ---------- easing and keyframes ----------
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const E = {
  io3: p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2,
  io2: p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2,
  out3: p => 1 - Math.pow(1 - p, 3),
  out4: p => 1 - Math.pow(1 - p, 4),
  io5: p => p < .5 ? 16 * Math.pow(p, 5) : 1 - Math.pow(-2 * p + 2, 5) / 2,
};
// keys: [[t, value, easeIntoThisKey], ...]; value a number or an array of numbers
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
const probe = await browser.newPage();
const UA = (await probe.evaluate(() => navigator.userAgent)).replace('HeadlessChrome', 'Chrome');
await probe.close();
const context = await browser.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: DSF, userAgent: UA, timezoneId: 'Europe/London' });
const page = await context.newPage();
// a Saturday morning in the forge's time zone, so the hours mark "Saturday classes" as today
await page.clock.install({ time: new Date('2026-12-05T09:40:00Z') });
await page.clock.pauseAt(new Date('2026-12-05T09:40:01Z'));
await page.goto(URL0, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(1200);   // real time: images decode; every animation is restarted from 0 on frame 0
await page.addStyleTag({ content: 'html{scroll-behavior:auto!important} #dip{position:fixed;inset:0;background:#141413;pointer-events:none;z-index:900;opacity:0}' });
await page.evaluate(() => {
  const d = document.createElement('div'); d.id = 'dip'; document.body.appendChild(d);
  // the camera scales <html>, which would carry the fixed bar off with the scroll: during the film the bar is
  // pinned to the top of the scrolled view by hand (absolute, top = scrollY), so it zooms with the camera
  const nav = document.querySelector('header.nav');
  nav.style.position = 'absolute'; nav.style.left = '0'; nav.style.right = '0';
});

// layout, measured once at rest
const L = await page.evaluate(() => {
  const r = el => { const n = typeof el === 'string' ? document.querySelector(el) : el; const b = n.getBoundingClientRect(); return { x: b.left, y: b.top + scrollY, w: b.width, h: b.height }; };
  return {
    h1: r('#hero-h'), heroBtn: r('.hero .btn--primary'), hero: r('.hero'), heroImg: r('.hero__bg'),
    forge: r('#forge'), head: r('#forge-h'), photo: r('#forge .pl-photo'), rows: [...document.querySelectorAll('#forge .rows li')].map(r),
    directions: r('#visit .link'), close: r('#contact'), closeH: r('#close-h'), closeBtn: r('.closing__cta .btn--primary'), closeImg: r('.close__media'),
    docH: document.documentElement.scrollHeight,
  };
});

// ---------- the film ----------
// shot 1  0.0-3.0  the hero enters (the kit's own entrance); the camera eases back from the anvil to the words
//                  the pointer comes in and rests on Book a class (the button steps, its arrow moves)
// shot 2  3.0-4.7  down to the classes; the forge photograph develops like a print as it comes on screen
// shot 3  4.7-7.1  a slow push towards the photograph; the pointer runs down the prices to Get directions
// shot 4  7.1-8.4  down to the close
// shot 5  8.4-11   the glowing bar; the pointer rests on Book a class; dip to the ground
const forgeY = Math.round(L.forge.y);
const closeY = Math.min(Math.round(L.close.y), L.docH - VH);
const scroll = track([[0, 0], [3.0, 0], [4.7, forgeY, E.io5], [7.1, forgeY], [8.4, closeY, E.io5], [DUR, closeY]]);

const vp = (b, fx, fy, sy) => [b.x + b.w * fx, b.y + b.h * fy - sy];
// every zoom is about a point on the top edge, so the bar stays whole at the top of the frame
const heroFocus = [L.h1.x + L.h1.w * 0.35, 0];
const photoFocus = [L.photo.x + L.photo.w * 0.5, 0];
const closeFocus = [L.closeImg.x + L.closeImg.w * 0.78, 0];
const cam = track([
  [0, [1.16, ...heroFocus]],
  [2.9, [1.0, ...heroFocus], E.out4],
  [3.0, [1.0, ...heroFocus]],
  [4.7, [1.0, ...photoFocus], E.io3],
  [7.0, [1.07, ...photoFocus], E.io2],
  [8.4, [1.0, ...closeFocus], E.io3],
  [DUR, [1.06, ...closeFocus], E.io2],
]);

const row = (i, fx = 0.3) => vp(L.rows[i], fx, 0.5, forgeY);
const heroBtnPt = vp(L.heroBtn, 0.42, 0.55, 0);
const pointer = track([
  [0, [VW * 0.86, VH * 0.96]],
  [1.5, [VW * 0.86, VH * 0.96]],
  [2.45, heroBtnPt, E.io3],
  [3.05, [heroBtnPt[0] + 6, heroBtnPt[1] + 2], E.io2],
  [4.8, row(1, 0.5), E.io3],
  [5.4, row(5, 0.4), E.io3],
  [6.3, vp(L.directions, 0.45, 0.5, forgeY), E.io3],
  [7.1, vp(L.directions, 0.55, 0.5, forgeY), E.io2],
  [8.6, vp(L.closeImg, 0.6, 0.25, closeY), E.io3],
  [9.4, vp(L.closeBtn, 0.45, 0.55, closeY), E.io3],
  [DUR, vp(L.closeBtn, 0.5, 0.55, closeY), E.io2],
]);
const pointerOn = t => t >= 1.5;
const dip = t => clamp((t - (DUR - 0.45)) / 0.45);

let last = -1;
async function setFrame(t) {
  const sy = scroll(t);
  const [s, fx, fy] = cam(t);
  await page.evaluate(([sy, s, fx, fy, d]) => {
    window.scrollTo(0, sy);
    const html = document.documentElement;
    html.style.transformOrigin = '0 0';
    // zoom about (fx, fy) of the view: document point (fx, sy + fy) stays where it is on screen
    html.style.transform = s === 1 ? '' : `translate(${fx * (1 - s)}px, ${(sy + fy) * (1 - s)}px) scale(${s})`;
    document.querySelector('header.nav').style.top = sy + 'px';
    document.getElementById('dip').style.opacity = d;
  }, [sy, s, fx, fy, dip(t)]);
  if (pointerOn(t)) { const [x, y] = pointer(t); await page.mouse.move(x, y); }
  // advance the page's timers to t, then every animation to t (each one counted from the frame it appeared)
  const dtMs = last < 0 ? 0 : Math.round((t - last) * 1000);
  if (dtMs > 0) await page.clock.runFor(dtMs);
  await page.evaluate(dt => {
    for (const a of document.getAnimations()) {
      if (a.__film === undefined) { a.__film = 0; a.pause(); } else a.__film += dt;
      a.currentTime = a.__film;
    }
  }, last < 0 ? 0 : (t - last) * 1000);
  last = t;
}

if (STILLS) {
  mkdirSync(OUT, { recursive: true });
  const ts = STILLS.split(',').map(Number);
  let f = 0;
  for (const t1 of ts) {
    for (; f / FPS <= t1 + 1e-6; f++) await setFrame(f / FPS);
    await page.screenshot({ path: join(OUT, `t${t1.toFixed(2).padStart(5, '0')}.png`) });
  }
} else {
  const N = Math.round(DUR * FPS);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-crf', '8', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', OUT],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < N; f++) {
    await setFrame(f / FPS);
    const buf = await page.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 30 === 0) process.stdout.write(`frame ${f}/${N}\n`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  writeFileSync(OUT + '.layout.json', JSON.stringify(L, null, 1));
  console.log(`wrote ${N} frames to ${OUT}`);
}
await browser.close();
server.close();
