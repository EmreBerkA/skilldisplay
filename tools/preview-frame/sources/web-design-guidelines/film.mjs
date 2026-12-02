// Films the Web Design Guidelines review of the Hall Nine seat page: frame-exact, 30 fps, 1920x1080.
// The page in site/ is filmed as it is. On top of it, six of the review's findings (review.md,
// word for word) are pinned to the elements they name, like proof marks; then the whole report rolls.
//
//   node film.mjs --out review.mp4             whole film
//   node film.mjs --stills 2.0,5.5 --out dir   study stills only
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg('out', 'review.mp4');
const STILLS = arg('stills', null);
const FPS = 30, DUR = 11.0, VW = 1440, VH = 810, DSF = 4 / 3;   // 1440x810 CSS px = 1920x1080

// ---------- easing and keyframes ----------
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const E = {
  lin: p => p,
  io3: p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2,
  io2: p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2,
  out3: p => 1 - Math.pow(1 - p, 3),
  out5: p => 1 - Math.pow(1 - p, 5),
  io5: p => p < .5 ? 16 * Math.pow(p, 5) : 1 - Math.pow(-2 * p + 2, 5) / 2,
};
const ramp = (t, t0, d, e = E.out3) => e(clamp((t - t0) / d));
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

// ---------- the review ----------
const report = readFileSync(join(here, 'review.md'), 'utf8').trim().split('\n');
const count = report.filter(l => /^\S+:\d+ - /.test(l)).length;
const files = report.filter(l => l.startsWith('## ')).length;
const finding = key => {
  const line = report.find(l => l.startsWith(key + ' - '));
  if (!line) throw new Error('not in review.md: ' + key);
  return line;
};

// the six pinned findings: element, the exact report line, where the note sits, when it lands
const MARKS = [
  { sel: ['[data-id="D-13"]', '[data-id="D-14"]'], line: finding('seats.js:34'), side: 'below', t: 1.55 },
  { sel: ['#when'], line: finding('seats.js:82'), side: 'left', t: 2.45, fx: 1416, text: true },
  { sel: ['#total'], line: finding('seats.js:69'), side: 'left', t: 3.2, fx: 1416 },
  { sel: ['.email'], line: report.find(l => l.startsWith('index.html:47 - input lacks label')), side: 'left', t: 3.9, fx: 1416 },
  { sel: ['#go'], line: finding('index.html:48'), side: 'left', t: 4.6, fx: 1416 },
  { sel: ['.close'], line: finding('index.html:18'), side: 'left', t: 5.35, fx: 1416 },
];
const PULL = 6.3, WIDE = 7.0, REPORT = 7.6, END = DUR;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: DSF });
await page.clock.install({ time: new Date('2026-12-02T19:40:00') });
await page.goto(pathToFileURL(join(here, 'site', 'index.html')).href);
await page.evaluate(() => document.fonts.ready);
await page.clock.runFor(50);

// wrap the page in a camera layer and add the review layers (outside the page's own code)
const L = await page.evaluate(({ marks, report, count, files }) => {
  const cam = document.createElement('div');
  cam.id = 'cam';
  while (document.body.firstChild) cam.appendChild(document.body.firstChild);
  document.body.appendChild(cam);

  const css = document.createElement('style');
  css.textContent = `
    #cam { position: absolute; left: 0; top: 0; width: 100vw; height: 100vh; transform-origin: 0 0; will-change: transform; }
    #cam > main, #cam > header { position: relative; }
    #pagewrap { position: absolute; inset: 0; }
    #marks { position: absolute; inset: 0; pointer-events: none; z-index: 20; }
    .bk { position: absolute; }
    .bk i { position: absolute; width: 9px; height: 9px; border: 0 solid #f2553c; }
    .bk i:nth-child(1) { left: 0; top: 0; border-width: 1.5px 0 0 1.5px; }
    .bk i:nth-child(2) { right: 0; top: 0; border-width: 1.5px 1.5px 0 0; }
    .bk i:nth-child(3) { left: 0; bottom: 0; border-width: 0 0 1.5px 1.5px; }
    .bk i:nth-child(4) { right: 0; bottom: 0; border-width: 0 1.5px 1.5px 0; }
    .bk b { position: absolute; left: -9px; top: -9px; width: 18px; height: 18px; border-radius: 50%;
      background: #f2553c; color: #1a0f0c; font: 500 10px/18px "IBM Plex Mono", monospace; text-align: center; }
    .note { position: absolute; white-space: nowrap; font: 400 12.5px/1 "IBM Plex Mono", monospace;
      background: #1d1b19; padding: 10px 14px 10px 12px; border-left: 2px solid #f2553c; color: #bdb9b1;
      box-shadow: 0 10px 30px -8px rgba(0,0,0,.6); }
    .note em { font-style: normal; color: #ff7a5e; margin-right: .7em; }
    .note code, #report code { font: inherit; color: #ecebe6; }
    .note u { text-decoration: none; color: #8f8b83; margin-right: .7em; }
    #dim { position: fixed; inset: 0; background: #141413; opacity: 0; z-index: 30; pointer-events: none; }
    #report { position: fixed; left: 600px; top: 0; width: 790px; height: 100vh; overflow: hidden; z-index: 40; opacity: 0;
      font: 400 13.5px/23px "IBM Plex Mono", monospace; color: #b9b5ad; }
    #panel { position: fixed; left: 520px; right: 0; top: 0; bottom: 0; z-index: 35; opacity: 0;
      background: linear-gradient(90deg, rgba(20,20,19,0), #141413 80px); }
    #roll { position: absolute; left: 0; right: 0; top: 0; padding-top: 72px; }
    #report .hd { color: #8f8b83; font-size: 12px; letter-spacing: .16em; text-transform: uppercase; margin-bottom: 26px; display: flex; gap: 28px; }
    #report .hd span:first-child { color: #f2553c; }
    #report .ln { white-space: pre-wrap; padding-left: 2ch; text-indent: -2ch; }
    #report .ln em { font-style: normal; color: #ff7a5e; }
    #report .ln u { text-decoration: none; color: #6f6b64; }
    #report .h2 { color: #ecebe6; font-weight: 500; margin-top: 4px; }
    #report .gap { height: 23px; }
    #fadetop, #fadebot { position: fixed; left: 600px; right: 0; height: 90px; z-index: 41; pointer-events: none; }
    #fadetop { top: 0; background: linear-gradient(#141413, rgba(20,20,19,0)); opacity: 0; }
    #fadebot { bottom: 0; background: linear-gradient(rgba(20,20,19,0), #141413); opacity: 0; }
    #dip { position: fixed; inset: 0; background: #141413; opacity: 0; z-index: 60; }
  `;
  document.head.appendChild(css);

  const layer = document.createElement('div');
  layer.id = 'marks';
  cam.appendChild(layer);
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/`([^`]+)`/g, '<code>$1</code>');
  const fmt = line => {
    const m = line.match(/^(\S+:\d+)( - )(.*)$/);
    return m ? `<em>${esc(m[1])}</em><u> - </u>${esc(m[3])}` : esc(line);
  };

  const out = marks.map((mk, i) => {
    // a text block (mk.text) is measured by its text, so the mark hugs what is seen
    const rs = mk.sel.map(s => {
      const el = document.querySelector(s);
      if (!mk.text) return el.getBoundingClientRect();
      const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect();
    });
    const x0 = Math.min(...rs.map(r => r.left)), y0 = Math.min(...rs.map(r => r.top));
    const x1 = Math.max(...rs.map(r => r.right)), y1 = Math.max(...rs.map(r => r.bottom));
    const pad = 5;
    const bk = document.createElement('div');
    bk.className = 'bk';
    Object.assign(bk.style, { left: x0 - pad + 'px', top: y0 - pad + 'px', width: x1 - x0 + 2 * pad + 'px', height: y1 - y0 + 2 * pad + 'px' });
    bk.innerHTML = `<i></i><i></i><i></i><i></i><b>${i + 1}</b>`;
    layer.appendChild(bk);

    const m = mk.line.match(/^(\S+:\d+) - (.*)$/);
    const note = document.createElement('div');
    note.className = 'note';
    note.innerHTML = `<em>${esc(m[1])}</em>${esc(m[2])}`;
    layer.appendChild(note);
    const nr = note.getBoundingClientRect();
    const cy = (y0 + y1) / 2, gap = 16;
    let nx, ny;
    if (mk.side === 'left') { nx = x0 - pad - gap - nr.width; ny = cy - nr.height / 2; }
    if (mk.side === 'right') { nx = x1 + pad + gap; ny = cy - nr.height / 2; }
    if (mk.side === 'below') { nx = x0 - pad; ny = y1 + pad + gap; }
    Object.assign(note.style, { left: nx + 'px', top: ny + 'px' });
    return { box: [x0, y0, x1, y1], c: [(x0 + x1) / 2, cy] };
  });

  for (const id of ['dim', 'panel', 'fadetop', 'fadebot', 'dip']) { const d = document.createElement('div'); d.id = id; document.body.appendChild(d); }
  const rep = document.createElement('div');
  rep.id = 'report';
  let html = `<div class="hd"><span>${count} findings</span><span>${files} files</span><span>index.html · styles.css · seats.js</span></div>`;
  for (const l of report) {
    if (!l.trim()) html += '<div class="gap"></div>';
    else if (l.startsWith('## ')) html += `<div class="ln h2">${esc(l)}</div>`;
    else html += `<div class="ln">${fmt(l)}</div>`;
  }
  rep.innerHTML = `<div id="roll">${html}</div>`;
  document.body.appendChild(rep);
  const roll = document.getElementById('roll');
  return { marks: out, rollH: roll.getBoundingClientRect().height };
}, { marks: MARKS, report, count, files });

// ---------- the film ----------
// shot 1  0.0-1.1   the page as built, wide, a slow push: it looks finished
// shot 2  1.1-6.3   in close; six findings land on the elements they name, the camera follows
// shot 3  6.3-7.6   pull back and hold: the page under its marks
// shot 4  7.6-11    the page sinks back, the full report rolls up; hold; dip
const S = 1.26;
const camKeys = [[0, [1.0, VW / 2, VH / 2]], [1.1, [1.035, VW / 2, VH / 2], E.io2]];
MARKS.forEach((mk, i) => {
  const c = [mk.fx ?? L.marks[i].c[0], L.marks[i].c[1]];
  const arrive = mk.t - 0.05;
  const leave = i === 0 ? 1.1 : MARKS[i - 1].t + 0.3;
  if (i > 0) camKeys.push([leave, camKeys[camKeys.length - 1][1]]);
  camKeys.push([arrive, [S, c[0], c[1]], i === 0 ? E.io5 : E.io3]);
});
camKeys.push([PULL, camKeys[camKeys.length - 1][1]]);
camKeys.push([WIDE, [1.0, VW / 2, VH / 2], E.io5]);
camKeys.push([REPORT, [1.0, VW / 2, VH / 2]]);
camKeys.push([END, [0.97, VW * 0.2, VH / 2], E.out3]);
const cam = track(camKeys);

const lastLines = report.length;
const rollMax = Math.max(0, L.rollH - VH + 70);
const roll = track([[REPORT + 0.9, 0], [END - 0.85, rollMax, E.io2]]);

async function setFrame(t) {
  const [s, fx, fy] = cam(t);
  const state = MARKS.map((mk, i) => {
    const next = i < MARKS.length - 1 ? MARKS[i + 1].t : PULL;
    const bk = ramp(t, mk.t, 0.3, E.out5);
    const noteIn = ramp(t, mk.t + 0.08, 0.32, E.out3);
    const noteOut = ramp(t, next - 0.02, 0.18, E.io2);
    // a passed mark rests dimmer; in the wide shot they all come back up together
    const rest = ramp(t, next, 0.3, E.io2) * (1 - ramp(t, PULL + 0.35, 0.4, E.io2));
    return { bk, rest, note: noteIn * (1 - noteOut), slide: (1 - noteIn) };
  });
  const dim = ramp(t, REPORT - 0.1, 0.6, E.io2) * 0.5;
  const rep = ramp(t, REPORT + 0.15, 0.5, E.out3);
  const lineT = Array.from({ length: lastLines }, (_, i) => ramp(t, REPORT + 0.2 + i * 0.028, 0.35, E.out3));
  const dip = clamp((t - (END - 0.45)) / 0.45);
  await page.evaluate(({ s, fx, fy, state, sides, dim, rep, lineT, roll, dip }) => {
    const c = document.getElementById('cam');
    c.style.transform = `translate(${fx * (1 - s)}px, ${fy * (1 - s)}px) scale(${s})`;
    const bks = document.querySelectorAll('#marks .bk'), notes = document.querySelectorAll('#marks .note');
    state.forEach((st, i) => {
      const b = bks[i];
      b.style.opacity = st.bk === 0 ? 0 : (1 - st.rest * 0.35);
      const grow = 1.25 - 0.25 * st.bk;
      b.style.transform = `scale(${grow})`;
      b.querySelector('b').style.transform = `scale(${st.bk})`;
      const n = notes[i];
      n.style.opacity = st.note;
      const d = 10 * st.slide;
      n.style.transform = sides[i] === 'left' ? `translateX(${d}px)` : sides[i] === 'right' ? `translateX(${-d}px)` : `translateY(${-d}px)`;
    });
    document.getElementById('dim').style.opacity = dim;
    document.getElementById('report').style.opacity = rep;
    document.getElementById('panel').style.opacity = rep;
    document.getElementById('fadetop').style.opacity = rep;
    document.getElementById('fadebot').style.opacity = rep;
    document.querySelectorAll('#roll > div').forEach((el, i) => {
      const p = lineT[Math.min(i, lineT.length - 1)];
      el.style.opacity = p;
      el.style.transform = `translateY(${(1 - p) * 12}px)`;
    });
    document.getElementById('roll').style.transform = `translateY(${-roll}px)`;
    document.getElementById('dip').style.opacity = dip;
  }, { s, fx, fy, state, sides: MARKS.map(m => m.side), dim, rep, lineT, roll: roll(t), dip });
  // the page's own motion (the breathing selected seats) runs on the film's clock
  await page.evaluate(ms => document.getAnimations().forEach(a => { a.pause(); a.currentTime = ms; }), t * 1000);
}

let clockMs = 0;
async function advanceClock(t) {
  const target = Math.round(t * 1000);
  if (target > clockMs) { await page.clock.runFor(target - clockMs); clockMs = target; }
}

if (STILLS) {
  mkdirSync(OUT, { recursive: true });
  for (const ts of STILLS.split(',').map(Number)) {
    await advanceClock(ts);
    await setFrame(ts);
    await page.screenshot({ path: join(OUT, `t${ts.toFixed(2).padStart(5, '0')}.png`) });
  }
} else {
  const N = Math.round(DUR * FPS);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-crf', '8', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', OUT],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < N; f++) {
    await advanceClock(f / FPS);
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
