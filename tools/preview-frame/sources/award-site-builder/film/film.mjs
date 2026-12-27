// Records the real built site frame by frame on a paused clock: scroll, one click, pointer. Each frame waits for its light.
// node film.mjs <out dir> <light samples> <scale> <from> <to> <step>
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire('/root/S/site/')('playwright');
const [, , out, light = 14, dsf = 1.5, from = 0, to = 288, step = 1] = process.argv; fs.mkdirSync(out, { recursive: true });
const FPS = 30, io = (x) => (x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2), sine = (x) => -(Math.cos(Math.PI * x) - 1) / 2, lin = (x) => x;
// seconds, then the site's own scroll clock (0..1 the shoe, 1..2 the way to the colours, 2..3 colours, 4 the drop)
const S = [[0, .55, 0, 0.03, lin], [.55, 2.3, 0.03, .46, sine], [2.3, 3.55, .46, .565, lin], [3.55, 5.35, .565, .955, sine], [5.35, 5.5, .955, .97, lin], [5.5, 6.4, .97, 2.2, sine], [6.4, 7.55, 2.2, 2.45, lin], [7.55, 8.6, 2.45, 4, sine], [8.6, 99, 4, 4, lin]];
const at = (t) => { const s = S.find((s) => t < s[1]); return s[2] + (s[3] - s[2]) * s[4]((t - s[0]) / (s[1] - s[0])); };
const M = [[0, 760, 470], [5.7, 760, 470], [6.3, 222, 640], [7.6, 222, 640], [8.55, 196, 672], [99, 196, 672]];
const mouse = (t) => { const i = M.findIndex((m) => t < m[0]), a = M[i - 1], b = M[i], k = io((t - a[0]) / (b[0] - a[0])); return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: +dsf });
p.on('pageerror', (e) => console.log('ERR', e.message)); p.setDefaultTimeout(60000);
await p.addInitScript(() => { window.__raf = window.requestAnimationFrame.bind(window); window.__light = 0; });
await p.clock.install({ time: 0 }); await p.clock.pauseAt(1000);
await p.goto('http://127.0.0.1:4400/?light=1');
for (let i = 0; i < 400 && !(await p.evaluate(() => document.documentElement.classList.contains('gl-on'))); i++) { await p.clock.runFor(50); await p.waitForTimeout(40); }
await p.clock.runFor(2500);
await p.evaluate(() => { const c = document.createElement('div'); c.id = 'cur'; c.innerHTML = '<svg width="26" height="34" viewBox="0 0 26 34"><path d="M2 2v25l6.4-5.6 4.2 9.6 4.6-2-4.2-9.4H22z" fill="#17110c" stroke="#fff" stroke-width="2.2"/></svg>'; c.style.cssText = 'position:fixed;left:0;top:0;z-index:99;pointer-events:none;opacity:0'; document.documentElement.append(c); });
const go = (v) => p.evaluate((v) => { const g = (id) => { const e = document.getElementById(id); return [e.offsetTop, e.offsetTop + e.offsetHeight]; }, h = innerHeight, u = g('top'), c = g('colours'), d = g('drop'), L = (a, b, k) => a + (b - a) * k; scrollTo({ top: v < 1 ? v * (u[1] - h) : v < 2 ? L(u[1] - h, c[0], v - 1) : v < 3 ? L(c[0], c[1] - h, v - 2) : L(c[1] - h, d[0], v - 3), behavior: 'instant' }); }, v);
let clicked = false; const t0 = Date.now(); let n = 0;
for (let f = 0; f < +to; f++) {
  const t = f / FPS, keep = f >= +from && (f - from) % +step === 0 && !fs.existsSync(`${out}/${String(f).padStart(4, '0')}.jpg`);
  await go(at(t)); const [x, y] = mouse(t); await p.mouse.move(x, y);
  await p.evaluate(([x, y, o]) => { const c = document.getElementById('cur'); c.style.transform = `translate(${x}px,${y}px)`; c.style.opacity = o; }, [x, y, Math.min(1, Math.max(0, (t - 5.7) / .25))]);
  if (!clicked && t >= 6.4) { await p.mouse.click(x, y); clicked = true; }
  // the page ticks every 16 ms: draw only on the last tick of the frame
  await p.evaluate(() => { window.__light = 0; }); await p.clock.runFor(f % 3 === 2 ? 18 : 17);
  await p.evaluate((l) => { window.__light = l; }, keep ? +light : 0); await p.clock.runFor(16);
  if (keep) { await p.evaluate(() => new Promise((r) => window.__raf(() => window.__raf(r)))); await p.screenshot({ path: `${out}/${String(f).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 98 }); if (++n >= +(process.env.MAX || 1e9)) break; }
}
if (n >= +(process.env.MAX || 1e9)) process.exitCode = 3; // more to do: start again with a fresh browser
console.log(n, 'frames', ((Date.now() - t0) / 1000) | 0, 's'); await b.close();
