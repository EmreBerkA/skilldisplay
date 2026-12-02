// Films the three Umbra 27 builds as one loop: same content, three DESIGN.md files.
// A host page stacks the three pages as iframes (1440x810 CSS px each, 1920x1080 output); every frame
// this script sets each page's clock, scroll and camera, and the wipe between them, then takes a screenshot.
//
//   node film.mjs --out umbra.mp4              whole film (330 frames, 30 fps, x264 CRF 8 master)
//   node film.mjs --stills 1.0,3.5 --out dir   study stills only
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg('out', 'umbra.mp4');
const STILLS = arg('stills', null);
const FPS = 30, DUR = 11.0, VW = 1440, VH = 810, DSF = 4 / 3;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const E = {
  lin: p => p,
  io2: p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2,
  io3: p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2,
  io4: p => p < .5 ? 8 * p ** 4 : 1 - Math.pow(-2 * p + 2, 4) / 2,
  out3: p => 1 - Math.pow(1 - p, 3),
};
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

const PAGES = ['page-1-night.html', 'page-2-paper.html', 'page-3-catalog.html'];
const host = `<!doctype html><html><head><style>
html,body{margin:0;background:#000;overflow:hidden}
.layer{position:absolute;inset:0;width:${VW}px;height:${VH}px;overflow:hidden}
iframe{position:absolute;left:0;top:0;width:${VW}px;height:${VH}px;border:0;transform-origin:0 0}
</style></head><body>
${PAGES.map((p, i) => `<div class="layer" id="L${i}"><iframe id="F${i}" src="${pathToFileURL(join(here, p)).href}?film"></iframe></div>`).join('\n')}
</body></html>`;
const hostPath = join(tmpdir(), 'umbra-film-host.html');
writeFileSync(hostPath, host);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: DSF });
await page.goto(pathToFileURL(hostPath).href);
const frames = [];
for (let i = 0; i < 3; i++) {
  const el = await page.$(`#F${i}`);
  const f = await el.contentFrame();
  await f.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });
  frames.push(f);
}

// layout, measured once
const LB = await frames[1].evaluate(() => {
  const r = s => { const b = document.querySelector(s).getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; };
  return { h1: r('h1'), rows: r('.rows'), photo: r('#photo') };
});
const LC = await frames[2].evaluate(() => {
  const r = s => { const b = document.querySelector(s).getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; };
  return { sheet: r('.sheet'), banner: r('.banner'), eyebrow: r('.eyebrow'), notch: r('.notch'), sunday: r('.ribbon:last-child') };
});

// ---------- the film ----------
// 0.0-3.1   DESIGN.md 1, night: the eclipse page; a slow push towards the corona
// 3.1-3.95  wipe to DESIGN.md 2, paper
// 3.95-6.9  the magazine cover eases back, then scrolls to the night-by-night rows
// 6.9-7.75  wipe to DESIGN.md 3, catalogue
// 7.75-10.2 down the 1996 sheet, settling on the dithered eclipse GIF
// 10.2-11.0 wipe back to page 1 exactly as it was at 0.0, so the card loops without a seam
const W1 = [3.1, 3.95], W2 = [6.9, 7.75], W3 = [10.2, 11.0];
const wipe = ([a, b]) => t => E.io4(clamp((t - a) / (b - a)));

// camera per page: [scale, focus x, focus y] (focus = viewport point that stays put)
const camA = track([[0, [1.0, 960, 360]], [3.95, [1.05, 960, 360], E.io2]]);
const camB = track([[3.1, [1.07, LB.h1.x + 40, LB.h1.y + 60]], [5.0, [1.0, LB.h1.x + 40, LB.h1.y + 60], E.out3], [7.75, [1.0, 720, 300]]]);
// scroll until the last line-up row sits 64px above the bottom edge (the black footer stays out of frame)
const sB = Math.round(LB.rows.y + LB.rows.h + 64 - VH);
const scrollB = track([[4.5, 0], [6.3, sB, E.io4], [7.75, sB]]);
const cx = LC.sheet.x + LC.sheet.w / 2;
const gifF = [LC.notch.x + LC.notch.w / 2, LC.notch.y + LC.notch.h / 2];
// page 3's camera is centre-framed: [scale, page x, page y] = the page point shown at the centre of the frame
const camC = track([
  [6.9, [1.62, LC.sheet.x + 270, 250]],
  [8.6, [1.42, cx, LC.eyebrow.y + 245], E.io3],
  [9.95, [2.15, ...gifF], E.io3],
  [11.0, [3.4, ...gifF], E.io2],
]);

async function setFrame(t) {
  const w1 = wipe(W1)(t), w2 = wipe(W2)(t), w3 = wipe(W3)(t);
  // which pages are on: A until wipe 1 ends and again in wipe 3, B in [W1, W2], C in [W2, W3]
  const onA = t < W1[1] || t >= W3[0], onB = t >= W1[0] && t < W2[1], onC = t >= W2[0];
  const tA = t >= W3[0] ? t - DUR : t;
  const cA = t >= W3[0] ? [1.0, 960, 360] : camA(t);
  const cB = camB(t), cC = camC(t);
  // incoming page: clip opens from the left, the page drifts in 48px against the wipe
  const clipFor = (p) => `inset(0 ${(1 - p) * 100}% 0 0)`;
  const drift = p => (1 - p) * -48;
  const layers = {
    A: { on: onA, z: t >= W3[0] ? 3 : 1, clip: t >= W3[0] ? clipFor(w3) : 'none', dx: t >= W3[0] ? drift(w3) : 0, cam: cA },
    B: { on: onB, z: 2, clip: t < W1[1] ? clipFor(w1) : 'none', dx: t < W1[1] ? drift(w1) : 0, cam: cB },
    C: { on: onC, z: 3 - (t >= W3[0] ? 1 : 0), clip: t < W2[1] ? clipFor(w2) : 'none', dx: t < W2[1] ? drift(w2) : 0, cam: cC, centre: true },
  };
  await page.evaluate(([L, W, H]) => {
    ['A', 'B', 'C'].forEach((k, i) => {
      const l = L[k], el = document.getElementById('L' + i), f = document.getElementById('F' + i);
      el.style.display = l.on ? 'block' : 'none';
      el.style.zIndex = l.z;
      el.style.clipPath = l.clip;
      const [s, fx, fy] = l.cam;
      const tx = l.centre ? W / 2 - s * fx : fx * (1 - s), ty = l.centre ? H / 2 - s * fy : fy * (1 - s);
      f.style.transform = `translate(${tx + l.dx}px, ${ty}px) scale(${s})`;
    });
  }, [layers, VW, VH]);
  if (onA) await frames[0].evaluate(t => window.__frame(t), tA);
  if (onB) await frames[1].evaluate(([t, sy]) => { window.scrollTo(0, sy); window.__frame(t); }, [t, scrollB(t)]);
  if (onC) await frames[2].evaluate(t => window.__frame(t), t);
}

if (STILLS) {
  mkdirSync(OUT, { recursive: true });
  for (const ts of STILLS.split(',').map(Number)) {
    await setFrame(ts);
    await page.screenshot({ path: join(OUT, `t${ts.toFixed(2).padStart(5, '0')}.png`) });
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
  console.log(`wrote ${N} frames to ${OUT}`);
}
await browser.close();
