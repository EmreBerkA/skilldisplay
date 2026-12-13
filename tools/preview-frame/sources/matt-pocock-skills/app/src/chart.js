// The depth profile: time runs left to right, depth runs down from the surface line.
const NS = 'http://www.w3.org/2000/svg';
export const el = (name, attrs = {}, parent) => {
  const n = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  parent?.appendChild(n);
  return n;
};

export function drawProfile(svg, samples, { width, height, floor = 45 }) {
  const t0 = samples[0][0], t1 = samples.at(-1)[0];
  const x = (t) => ((t - t0) / (t1 - t0)) * width;
  const y = (d) => (d / floor) * height;
  svg.setAttribute('viewBox', `0 -40 ${width} ${height + 80}`);
  const grid = el('g', { class: 'grid' }, svg);
  for (let d = 10; d <= floor; d += 10) {
    el('line', { x1: 0, x2: width, y1: y(d), y2: y(d) }, grid);
    el('text', { x: width + 14, y: y(d) + 5 }, grid).textContent = `${d} m`;
  }
  const pts = samples.map(([t, d]) => `${x(t).toFixed(1)},${y(d).toFixed(1)}`).join(' ');
  el('polygon', { class: 'water', points: `0,0 ${pts} ${width},0` }, svg);
  el('polyline', { class: 'trace', points: pts }, svg);
  el('line', { class: 'surface', x1: 0, x2: width, y1: 0, y2: 0 }, svg);
  return { x, y, layer: el('g', { class: 'marks' }, svg) };
}
