// Records the rendered page frame by frame on a paused clock, with real clicks on its own controls.
// node film.mjs <page.html> <out dir> <scale> [frames, e.g. 0-359 or 10,60,90]
import { createRequire } from 'module'; import fs from 'fs'; import { pathToFileURL } from 'url';
const { chromium } = createRequire(import.meta.url)('playwright');
const [, , page, out, dsf = 1.5, want = '0-359'] = process.argv; fs.mkdirSync(out, { recursive: true });
const FPS = 30, END = 360, set = want.includes(',') || !want.includes('-') ? want.split(',').map(Number) : Array.from({ length: +want.split('-')[1] - +want.split('-')[0] + 1 }, (_, i) => +want.split('-')[0] + i);
const io = (x) => (x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const C = JSON.parse(process.env.CLICKS || '[[1.0,"play"],[2.65,"next"],[4.75,"next"],[7.45,"turn"]]');
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: +dsf, colorScheme: 'dark' });
p.on('pageerror', (e) => console.log('ERR', e.message));
await p.addInitScript(() => { window.__raf = window.requestAnimationFrame.bind(window); });
await p.clock.install({ time: 0 }); await p.clock.pauseAt(1000);
await p.goto(pathToFileURL(page).href, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.clock.runFor(1500);
// CSS transitions are finished at once: the page's own movement runs on the script clock
await p.addStyleTag({ content: '*{transition:none!important} main>*{animation:none!important;opacity:1!important}' });
const spot = await p.evaluate(() => { const c = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x + r.width * .62, r.y + r.height * .62]; }; return { play: c('[data-play]'), next: c('[data-go="1"]'), turn: c('.turn') }; });
await p.evaluate(() => { const c = document.createElement('div'); c.id = 'cur'; c.innerHTML = '<svg width="26" height="34" viewBox="0 0 26 34"><path d="M2 2v25l6.4-5.6 4.2 9.6 4.6-2-4.2-9.4H22z" fill="#0b1512" stroke="#fff" stroke-width="2.2"/></svg>'; c.style.cssText = 'position:fixed;left:0;top:0;z-index:99;pointer-events:none'; document.documentElement.append(c); });
const M = [[0, ...spot.play.map((v, i) => v + [70, 22][i])], ...C.map(([t, k]) => [t, ...spot[k]])];
const mouse = (t) => { for (let i = 1; i < M.length; i++) { const [t1, x1, y1] = M[i], [t0, x0, y0] = M[i - 1]; if (t < t1) { const k = io(Math.min(1, Math.max(0, (t - Math.max(t0 + .15, t1 - .75)) / (t1 - .08 - Math.max(t0 + .15, t1 - .75))))); return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k]; } } return M.at(-1).slice(1); };
let ci = 0; const last = Math.max(...set), t0 = Date.now(), turnT = C.at(-1)[0];
for (let f = 0; f <= Math.min(last, END - 1); f++) {
  const t = f / FPS, [x, y] = mouse(t); await p.mouse.move(x, y);
  if (ci < C.length && t >= C[ci][0]) { await p.mouse.click(x, y); ci++; }
  await p.evaluate(([x, y, s, o]) => { const c = document.getElementById('cur'); c.style.transform = `translate(${x}px,${y}px) scale(${s})`; c.style.opacity = o; }, [x, y, C.some(([c]) => t >= c - .05 && t < c + .12) ? .86 : 1, Math.max(0, Math.min(1, (turnT + .5 - t) / .2))]);
  await p.clock.runFor(f % 3 === 2 ? 34 : 33);
  if (set.includes(f)) { await p.evaluate(() => new Promise((r) => window.__raf(() => window.__raf(r)))); await p.screenshot({ path: `${out}/${String(f).padStart(4, '0')}.png` }); }
}
console.log(set.length, 'frames', ((Date.now() - t0) / 1000) | 0, 's'); await b.close();
