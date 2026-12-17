// The replay screen: both runners on the map, splits filling in as they punch, the biggest mistake
// called out. Every frame is a pure function of time; `?film` exposes renderFrame(n) at 30 fps for
// frame-exact recording, otherwise the replay plays in real time at a chosen speed.

import { makeTerrain } from '../../tools/terrain.js';
import { renderMap, renderRelief, INK } from './map.js';
import { cameraAt } from './camera.js';
import { planShots } from './shots.js';
import { detectPunches } from '../analysis/punches.js';
import { timeLoss, resultLine } from '../analysis/splits.js';
import { positionAt, sampleIndex, trackLength, distance } from '../analysis/track.js';
import { fmtClock, fmtDelta } from '../analysis/time.js';

const $ = (id) => document.getElementById(id);
const VW = 1368, VH = 951;
const COLORS = { You: '#ff5a1f', Winner: '#2f6fe0' };
const film = new URLSearchParams(location.search).has('film');

const data = await (await fetch('data/harrowmoor.json')).json();
await document.fonts.load('600 40px Saira');
await document.fonts.ready;
const terrain = makeTerrain(data.seed);

// Map at three resolutions; each frame draws from the one just sharper than the screen needs.
const mips = [];
{
  let ppm = 3, cv = renderMap(terrain, data, ppm);
  mips.push({ ppm, cv });
  for (let k = 0; k < 2; k++) {
    const half = document.createElement('canvas');
    half.width = Math.round(cv.width / 2); half.height = Math.round(cv.height / 2);
    const h = half.getContext('2d'); h.imageSmoothingQuality = 'high'; h.drawImage(cv, 0, 0, half.width, half.height);
    ppm /= 2; cv = half; mips.push({ ppm, cv });
  }
}

const relief = renderRelief(terrain, 1.5);

// Analysis
const [you, ref] = data.runners;
const course = data.course;
const pts = [course.start, ...course.controls.map((c) => [c.x, c.y]), course.finish];
const punches = { You: detectPunches(you.track, course), Winner: detectPunches(ref.track, course) };
const loss = timeLoss(punches.You, punches.Winner);
const finish = { You: punches.You.at(-1), Winner: punches.Winner.at(-1) };
const lastSample = (r) => r.track.at(-1)[0];
let courseKm = 0;
for (let i = 0; i < pts.length - 1; i++) courseKm += distance(pts[i], pts[i + 1]) / 1000;
$('km').textContent = `${courseKm.toFixed(1)} km`;

// Where each mistake happened: the part of your leg that strayed furthest from the straight line.
const mistakes = loss.legs.filter((l) => l.mistake).map((l) => {
  const i = l.leg, a = pts[i - 1], b = pts[i];
  const t0 = punches.You[i - 2] ?? 0, t1 = punches.You[i - 1];
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
  const off = (x, y) => Math.abs((x - a[0]) * dy - (y - a[1]) * dx) / len;
  const seg = you.track.filter(([t]) => t >= t0 && t <= t1);
  const maxOff = Math.max(...seg.map(([, x, y]) => off(x, y)));
  // the search: everything within 45 m of the furthest point
  const [, fx, fy] = seg.reduce((b, p) => (off(p[1], p[2]) > off(b[1], b[2]) ? p : b));
  const far = seg.filter(([, x, y]) => Math.hypot(x - fx, y - fy) < 45);
  const cx = far.reduce((s, p) => s + p[1], 0) / far.length, cy = far.reduce((s, p) => s + p[2], 0) / far.length;
  const r = Math.max(...far.map(([, x, y]) => Math.hypot(x - cx, y - cy))) + 16;
  const extra = trackLength(you.track, t0, t1) - trackLength(ref.track, punches.Winner[i - 2] ?? 0, punches.Winner[i - 1]);
  return { ...l, cx, cy, r, maxOff, extra, at: t1 };
}).sort((m, n) => n.loss - m.loss);
const big = mistakes[0];
if (big) {
  you.focusLeg = [punches.You[big.leg - 2] ?? 0, punches.You[big.leg - 1]];
  ref.focusLeg = [punches.Winner[big.leg - 2] ?? 0, punches.Winner[big.leg - 1]];
}

// Film timeline: playback speed per section (with short blends), race clock = integral of speed.
const RACE0 = 230;
const SPEEDS = [[0, 150], [2.6, 75], [8.4, 300], [11.25, 0]];
const BLEND = 0.35;
const speedAt = (t) => {
  let s = SPEEDS[0][1];
  for (let i = 1; i < SPEEDS.length; i++) {
    const [ti, si] = SPEEDS[i], u = Math.min(1, Math.max(0, (t - ti + BLEND / 2) / BLEND));
    s += (si - SPEEDS[i - 1][1]) * u * u * (3 - 2 * u);
  }
  return s;
};
const raceTable = [RACE0];
const DT = 1 / 600;
for (let k = 1; k <= 12 * 600; k++) raceTable.push(raceTable[k - 1] + speedAt((k - 0.5) * DT) * DT);
const raceEnd = Math.max(finish.You ?? lastSample(you), finish.Winner ?? lastSample(ref));
const raceAtFilm = (t) => Math.min(raceEnd, raceTable[Math.max(0, Math.min(raceTable.length - 1, Math.round(t / DT)))]);
const nominalSpeed = (t) => { let s = SPEEDS[0][1]; for (const [ti, si] of SPEEDS) if (t >= ti) s = si; return s; };

const { shots: SHOTS, whole } = planShots({ pts, mistakes, view: [VW, VH], map: [data.width, data.height] });
export const FILM_SECONDS = 11.8;

// --- drawing ---
const ctx = $('map').getContext('2d');
const toScreen = (cam, x, y) => [(x - cam.cx) * cam.scale + VW / 2, (y - cam.cy) * cam.scale + VH / 2];

function drawMap(cam, reliefOn = 0) {
  const m = mips.slice().reverse().find((q) => q.ppm >= cam.scale * 0.98) ?? mips[0];
  const k = m.ppm;
  const sw = VW / cam.scale * k, sh = VH / cam.scale * k;
  const sx = (cam.cx * k) - sw / 2, sy = (cam.cy * k) - sh / 2;
  ctx.fillStyle = '#e9e7df'; ctx.fillRect(0, 0, VW, VH);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(m.cv, sx, sy, sw, sh, 0, 0, VW, VH);
  if (reliefOn > 0) {
    const r = 1.5;
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.62 * reliefOn;
    ctx.drawImage(relief, cam.cx * r - VW / cam.scale * r / 2, cam.cy * r - VH / cam.scale * r / 2, VW / cam.scale * r, VH / cam.scale * r, 0, 0, VW, VH);
    ctx.restore();
  }
}

// Layer chips, top left of the map: the map itself and the Relief layer.
function drawLayers(reliefOn) {
  ctx.save();
  ctx.font = '600 15px Saira'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const chips = [['Map', 1], ['Relief', reliefOn]];
  let x = 24;
  for (const [label, on] of chips) {
    const w = ctx.measureText(label).width + 40;
    ctx.fillStyle = 'rgba(19,19,18,0.9)'; ctx.fillRect(x, 22, w, 32);
    ctx.strokeStyle = `rgba(236,235,230,${0.18 + 0.5 * on})`; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, 22.5, w - 1, 31);
    ctx.fillStyle = `rgba(236,235,230,${0.25 + 0.75 * on})`; ctx.beginPath(); ctx.arc(x + 16, 38, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(236,235,230,${0.5 + 0.5 * on})`; ctx.fillText(label, x + 28, 38.5);
    x += w + 8;
  }
  ctx.restore();
}

function trackPath(cam, track, tA, tB) {
  const p = [];
  const iA = Math.max(0, sampleIndex(track, tA)), iB = sampleIndex(track, tB);
  p.push(toScreen(cam, ...positionAt(track, tA)));
  for (let i = iA + 1; i <= iB; i++) p.push(toScreen(cam, track[i][1], track[i][2]));
  p.push(toScreen(cam, ...positionAt(track, tB)));
  return p;
}
function stroke(p, w, color, alpha = 1) {
  ctx.globalAlpha = alpha; ctx.lineWidth = w; ctx.strokeStyle = color;
  ctx.beginPath(); ctx.moveTo(...p[0]); for (const q of p.slice(1)) ctx.lineTo(...q); ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawRunner(cam, runner, race, focus, other) {
  const color = COLORS[runner.name];
  const end = Math.min(race, runner.track.at(-1)[0]);
  if (end <= 0) return;
  const TAIL = 50;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const old = trackPath(cam, runner.track, 0, Math.max(0, end - TAIL));
  stroke(old, 8, '#ffffff', 0.62 * (1 - focus * 0.4)); stroke(old, 4.4, color, 0.85 - focus * 0.4);
  // the leg in focus keeps full strength while the camera is on it
  if (focus > 0 && runner.focusLeg) {
    const [fa, fb] = runner.focusLeg;
    if (end > fa) { const p = trackPath(cam, runner.track, fa, Math.min(end, fb)); stroke(p, 10, '#ffffff', 0.85 * focus); stroke(p, 5.4, color, focus); }
  }
  const tail = trackPath(cam, runner.track, Math.max(0, end - TAIL), end);
  stroke(tail, 11, '#ffffff', 0.92); stroke(tail, 6.2, color, 1);
  const [hx, hy] = toScreen(cam, ...positionAt(runner.track, end));
  const [ox, oy] = toScreen(cam, ...positionAt(other.track, Math.min(race, other.track.at(-1)[0])));
  const left = runner.name === 'Winner' && Math.hypot(ox - hx, oy - hy) < 140;
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(hx, hy, 10.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(hx, hy, 7.5, 0, Math.PI * 2); ctx.fill();
  // name tag
  ctx.font = '600 17px Saira';
  const label = runner.name, w = ctx.measureText(label).width + 18;
  const lx = left ? hx - 16 - w : hx + 16, ly = left ? hy + 6 : hy - 30;
  ctx.fillStyle = 'rgba(19,19,18,0.88)'; ctx.fillRect(lx, ly, w, 26);
  ctx.fillStyle = color; ctx.fillRect(lx, ly, 3, 26);
  ctx.fillStyle = '#ecebe6'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(label, lx + 10, ly + 13.5);
}

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const easeOut = (u) => 1 - (1 - u) ** 3;

function drawCallouts(cam, race, t) {
  // zoomed in: circle, leader and a tag with the distances; zoomed out: a small tag. The two
  // crossfade with the zoom so nothing jumps.
  const d = clamp01((cam.scale / whole.scale - 1.3) / 0.2);
  for (const m of mistakes) {
    if (race < m.at) continue;
    const since = film ? (t - filmTimeOfRace(m.at)) : 1; // grows in over 0.45 s after the punch
    const u = easeOut(clamp01(since / 0.45));
    const [x, y] = toScreen(cam, m.cx, m.cy);
    const r = m.r * cam.scale;
    const head = `Leg ${m.leg}`, val = fmtDelta(m.loss);
    if (d > 0) {
      ctx.save();
      ctx.globalAlpha = u * d;
      ctx.strokeStyle = COLORS.You; ctx.lineWidth = 2.5; ctx.setLineDash([9, 7]);
      ctx.beginPath(); ctx.arc(x, y, r * (0.92 + 0.08 * u), 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      const sub = `${Math.round(m.maxOff)} m off the line · ${Math.round(m.extra)} m extra`;
      const box = tagSize(head, val, sub);
      const side = x + r + 40 + box.w > VW - 20 ? -1 : 1;
      const tx = side > 0 ? x + r * 0.72 + 34 : x - r * 0.72 - 34 - box.w, ty = y - r * 0.72 - box.h - 18;
      ctx.beginPath(); ctx.moveTo(x + side * r * 0.71, y - r * 0.71); ctx.lineTo(side > 0 ? tx : tx + box.w, ty + box.h); ctx.lineWidth = 2; ctx.stroke();
      ctx.translate(0, (1 - u) * 8);
      drawTag(tx, ty, head, val, sub, box);
      ctx.restore();
    }
    if (d < 1) {
      ctx.save();
      ctx.globalAlpha = u * (1 - d);
      const box = tagSize(head, val, '');
      const tx = Math.min(x + 14, VW - box.w - 16), ty = Math.max(16, Math.min(y - 50, VH - box.h - 80));
      ctx.fillStyle = COLORS.You; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
      ctx.translate(0, (1 - u) * 8);
      drawTag(tx, ty, head, val, '', box);
      ctx.restore();
    }
  }
}
function tagSize(head, val, sub) {
  ctx.font = '600 19px Saira'; const wh = ctx.measureText(head).width;
  ctx.font = '650 30px Saira'; const wv = ctx.measureText(val).width;
  ctx.font = '500 16px Saira'; const ws = sub ? ctx.measureText(sub).width : 0;
  return { w: Math.max(wh + wv + 44, ws + 30), h: sub ? 82 : 52, wh };
}
function drawTag(tx, ty, head, val, sub, box) {
  ctx.fillStyle = 'rgba(19,19,18,0.93)'; ctx.fillRect(tx, ty, box.w, box.h);
  ctx.fillStyle = COLORS.You; ctx.fillRect(tx, ty, 4, box.h);
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  ctx.fillStyle = '#ecebe6'; ctx.font = '600 19px Saira'; ctx.fillText(head, tx + 18, ty + 34);
  ctx.fillStyle = COLORS.You; ctx.font = '650 30px Saira'; ctx.fillText(val, tx + 18 + box.wh + 14, ty + 36);
  if (sub) { ctx.fillStyle = '#a9a69e'; ctx.font = '500 16px Saira'; ctx.fillText(sub, tx + 18, ty + 64); }
}

function drawScaleBar() {
  // 1:10 000 plate, bottom left of the map
  const cam = currentCam, m100 = 100 * cam.scale;
  ctx.fillStyle = 'rgba(255,254,249,0.92)'; ctx.fillRect(24, VH - 62, m100 + 150, 38);
  ctx.fillStyle = INK.black; ctx.fillRect(38, VH - 40, m100, 4); ctx.fillRect(38, VH - 48, 2, 12); ctx.fillRect(38 + m100 - 2, VH - 48, 2, 12);
  ctx.font = '600 15px Saira'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillText('100 m', 48 + m100, VH - 39);
}

// Scrubber: the race on a line, punches as ticks, the playhead.
const sc = $('scrub').getContext('2d');
function drawScrub(race) {
  const W = 1368, H = 43, x0 = 92, x1 = W - 40, y = 22;
  sc.clearRect(0, 0, W, H);
  const X = (tt) => x0 + (x1 - x0) * tt / raceEnd;
  // play / pause glyph
  sc.fillStyle = '#ecebe6';
  if (race >= raceEnd) { sc.fillRect(40, 14, 5, 16); sc.fillRect(50, 14, 5, 16); }
  else { sc.beginPath(); sc.moveTo(40, 13); sc.lineTo(56, 22); sc.lineTo(40, 31); sc.closePath(); sc.fill(); }
  sc.fillStyle = '#34332f'; sc.fillRect(x0, y - 1.5, x1 - x0, 3);
  sc.fillStyle = '#8f8c84'; sc.fillRect(x0, y - 1.5, X(race) - x0, 3);
  for (const [name, dir] of [['You', -1], ['Winner', 1]]) {
    sc.fillStyle = COLORS[name];
    for (const p of punches[name]) if (p != null) { sc.globalAlpha = p <= race ? 1 : 0.35; sc.fillRect(X(p) - 1, dir < 0 ? y - 11 : y + 4, 2, 7); }
  }
  sc.globalAlpha = 1;
  for (const m of mistakes) { if (race < m.at) continue; sc.fillStyle = COLORS.You; sc.globalAlpha = 1; sc.fillRect(X(m.at - m.you), y - 4, X(m.at) - X(m.at - m.you), 8); }
  sc.globalAlpha = 1;
  sc.fillStyle = '#ffffff'; sc.beginPath(); sc.arc(X(race), y, 6, 0, Math.PI * 2); sc.fill();
}

// Panel
const rows = loss.legs.map((l, i) => {
  const tr = document.createElement('tr');
  const code = i < course.controls.length ? course.controls[i].code : 'F';
  tr.innerHTML = `<td class="leg">${l.leg}</td><td class="code">${code}</td><td class="you"></td><td class="ref"></td><td class="loss"><span class="bar"></span><span class="lossv"></span></td>`;
  $('rows').appendChild(tr);
  return { tr, you: tr.children[2], ref: tr.children[3], bar: tr.querySelector('.bar'), v: tr.querySelector('.lossv'), l };
});

function drawPanel(race) {
  const done = (name, i) => punches[name][i] != null && punches[name][i] <= race;
  let nowLeg = -1;
  rows.forEach((r, i) => {
    const y = done('You', i), w = done('Winner', i);
    r.you.innerHTML = y ? fmtClock(r.l.you) : '<span class="pend">–</span>';
    r.ref.innerHTML = w ? fmtClock(r.l.ref) : '<span class="pend">–</span>';
    const both = y && w;
    r.v.textContent = both ? fmtDelta(r.l.loss) : '';
    r.bar.style.width = both ? `${Math.max(3, Math.min(84, Math.abs(r.l.loss) * 0.78))}px` : '0px';
    r.tr.classList.toggle('mistake', both && r.l.mistake);
    if (!y && nowLeg < 0 && race < (finish.You ?? raceEnd)) nowLeg = i;
  });
  rows.forEach((r, i) => r.tr.classList.toggle('now', i === nowLeg));
  // running clock until a runner finishes; then their result (or MP once the race is over)
  const line = (name) => {
    const f = finish[name];
    if (f != null && race >= f) return resultLine(f, finish.Winner);
    if (f == null && race >= raceEnd) return resultLine(null, finish.Winner);
    return { time: fmtClock(race), delta: '' };
  };
  const ly = line('You'), lr = line('Winner');
  $('t-you').textContent = ly.time; $('d-you').textContent = ly.delta;
  $('t-ref').textContent = lr.time;
  const seen = loss.legs.filter((l, i) => l.mistake && done('You', i) && done('Winner', i));
  $('s-mis').textContent = String(seen.length);
  $('s-lost').textContent = fmtClock(seen.reduce((s, l) => s + l.loss, 0));
  $('s-pace').textContent = finish.You != null && race >= finish.You ? `+${((loss.median - 1) * 100).toFixed(1)} %` : '–';
  $('clock').textContent = fmtClock(race);
}

function filmTimeOfRace(r) {
  // inverse of raceAtFilm, by search on the table
  let lo = 0, hi = raceTable.length - 1;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (raceTable[mid] < r) lo = mid + 1; else hi = mid; }
  return lo * DT;
}

let currentCam = whole;
const PLAY = '<svg width="12" height="14" viewBox="0 0 12 14"><path d="M1 1 L11 7 L1 13 Z" fill="#ecebe6"/></svg>';
const PAUSE = '<svg width="12" height="14" viewBox="0 0 12 14"><rect x="1" y="1" width="3.4" height="12" fill="#ecebe6"/><rect x="7.6" y="1" width="3.4" height="12" fill="#ecebe6"/></svg>';

function render(t, race, cam, speed) {
  currentCam = cam;
  // Relief comes on while the camera is in on the mistake (the slope the runner followed shows)
  const reliefOn = film ? clamp01((t - 4.3) / 0.5) * (1 - clamp01((t - 8.4) / 0.5)) : 0;
  drawMap(cam, reliefOn);
  const focus = clamp01((cam.scale / whole.scale - 1) / 0.9);
  drawRunner(cam, ref, race, focus, you);
  drawRunner(cam, you, race, focus, ref);
  drawCallouts(cam, race, t);
  drawScaleBar();
  drawLayers(reliefOn);
  drawScrub(race);
  drawPanel(race);
  $('speed').innerHTML = speed > 0 ? `${PLAY}<span>×${speed}</span>` : `${PAUSE}<span>End</span>`;
}

if (film) {
  window.__TUSSOCK__ = {
    seconds: FILM_SECONDS,
    renderFrame(n) { const t = n / 30; render(t, raceAtFilm(t), cameraAt(t, SHOTS), raceAtFilm(t) >= raceEnd ? 0 : nominalSpeed(t)); },
    info: { punches, loss, mistakes, finish, raceAtFilm: [0, 2.6, 4, 6, 8, 10.6].map((t) => [t, Math.round(raceAtFilm(t))]) },
  };
  window.__TUSSOCK__.renderFrame(0);
  document.body.dataset.ready = '1';
} else {
  // live replay: plays from the gun at x60; space pauses
  let race = 0, playing = true, last = performance.now();
  addEventListener('keydown', (e) => { if (e.code === 'Space') playing = !playing; });
  const tick = (now) => {
    if (playing) race = Math.min(raceEnd, race + (now - last) / 1000 * 60);
    last = now;
    render(0, race, whole, playing && race < raceEnd ? 60 : 0);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
