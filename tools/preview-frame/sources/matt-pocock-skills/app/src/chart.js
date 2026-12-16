// The jar chart: starter height over time, one band per feeding. Pure SVG, no libraries.
import { feedings, peak, clock } from './log.js';

const NS = 'http://www.w3.org/2000/svg';
export function el(name, attrs = {}, parent) {
  const n = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}

/** Scales for a chart box. */
export function scales(log, box) {
  const t0 = log.samples[0][0], t1 = log.samples.at(-1)[0];
  const lo = 30, hi = 130;
  return {
    x: t => box.x + (t - t0) / (t1 - t0) * box.w,
    y: mm => box.y + box.h - (mm - lo) / (hi - lo) * box.h,
    t0, t1, lo, hi,
  };
}

/** Draw the jar: grid, the height curve per feeding, fed markers and peaks. Returns the scales. */
export function drawJar(svg, log, box) {
  const sc = scales(log, box);
  const g = el('g', { class: 'jar' }, svg);
  for (let mm = 40; mm <= 120; mm += 20) {
    el('line', { class: 'grid', x1: box.x, x2: box.x + box.w, y1: sc.y(mm), y2: sc.y(mm) }, g);
    el('text', { class: 'axis', x: box.x + box.w + 10, y: sc.y(mm) + 4 }, g).textContent = `${mm} mm`;
  }
  for (let t = Math.ceil(sc.t0 / 21600) * 21600; t <= sc.t1; t += 21600) {
    el('text', { class: 'axis', x: sc.x(t), y: box.y + box.h + 22, 'text-anchor': 'middle' }, g).textContent = clock(t);
  }
  for (const f of feedings(log)) {
    const pts = f.samples.map(([t, mm]) => `${sc.x(t).toFixed(1)},${sc.y(mm).toFixed(1)}`);
    const base = sc.y(sc.lo);
    el('path', { class: 'fill', d: `M${pts[0].split(',')[0]},${base} L${pts.join(' L')} L${pts.at(-1).split(',')[0]},${base} Z` }, g);
    el('path', { class: 'line', d: `M${pts.join(' L')}` }, g);
    el('line', { class: 'fed', x1: sc.x(f.fedAt), x2: sc.x(f.fedAt), y1: box.y, y2: box.y + box.h }, g);
    el('text', { class: 'fedlabel', x: sc.x(f.fedAt) + 8, y: box.y + 16 }, g).textContent = `Fed ${clock(f.fedAt)}`;
    const p = peak(f.samples);
    el('circle', { class: 'peak', cx: sc.x(p.t), cy: sc.y(p.mm), r: 4 }, g);
  }
  return sc;
}
