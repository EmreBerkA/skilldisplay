// Records the real site, frame by frame, on a fake clock. node film.mjs <out dir> [from] [to] [step]
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire('/root/S/site/')('playwright');
const [, , out, from = 0, to = 280, step = 1] = process.argv; fs.mkdirSync(out, { recursive: true });
const FPS = 30, io = (x) => (x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2), sine = (x) => -(Math.cos(Math.PI * x) - 1) / 2;
// [t0, t1, from, to (in screen heights), ease]
const S = [[0, 1.15, 0, 0, sine], [1.15, 2.95, 0, 1.42, io], [2.95, 3.85, 1.42, 1.62, sine], [3.85, 4.85, 1.62, 2.93, io], [4.85, 6.0, 2.93, 4.62, io], [6.0, 6.5, 4.62, 4.7, sine], [6.5, 7.2, 4.7, 6.0, io], [7.2, 8.15, 6.0, 6.0, sine], [8.15, 8.8, 6.0, 6.75, io], [8.8, 99, 6.75, 6.75, sine]];
const at = (t) => { const s = S.find((s) => t < s[1]); return s[2] + (s[3] - s[2]) * s[4]((t - s[0]) / (s[1] - s[0])); };
const ptr = (t) => { const k = io(Math.min(1, Math.max(0, (t - 6.55) / .7))); return [900 - 330 * k, 520 - 318 * k + (t > 8.1 ? 260 * io(Math.min(1, (t - 8.1) / .6)) : 0)]; };
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 });
p.on('pageerror', (e) => console.log('ERR', e.message));
await p.addInitScript(() => { window.__raf = window.requestAnimationFrame.bind(window); });
await p.clock.install({ time: 0 }); await p.clock.pauseAt(1000);
await p.goto('http://127.0.0.1:4400/'); await p.waitForTimeout(1500);
for (let i = 0; i < 400; i++) { await p.clock.runFor(16); if (await p.evaluate(() => document.documentElement.classList.contains('is-loaded'))) break; await p.waitForTimeout(5); }
const flush = () => p.evaluate(() => new Promise((r) => window.__raf(() => window.__raf(r))));
for (let i = 0; i < 60 && !(await p.evaluate(() => document.querySelector('.forest').classList.contains('is-lit'))); i++) await p.waitForTimeout(100);
await p.waitForTimeout(500); await p.clock.runFor(+(process.env.LEAD ?? 250));
const t0 = Date.now(); let moved = 0;
for (let f = 0; f < +to; f++) {
  const t = f / FPS;
  await p.evaluate((y) => scrollTo(0, y * innerHeight), at(t));
  if (t > 6.55 && t < 9) await p.mouse.move(...ptr(t)); else if (f % 3 === 0 && t < 6.55) await p.mouse.move(640 + 300 * Math.sin(t * .8), 300);
  await flush(); await p.clock.runFor(f % 3 === 2 ? 34 : 33);
  if (f >= +from && f % +step === 0) { await flush(); await p.screenshot({ path: `${out}/${String(f).padStart(4, '0')}.png` }); moved++; }
}
console.log(moved, 'frames', (Date.now() - t0) / 1000 | 0, 's'); await b.close();
