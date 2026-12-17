import { FACE } from './score.js';
import { polar } from './geometry.js';

const NS = 'http://www.w3.org/2000/svg';
const COLOURS = ['#f4f1e8', '#f4f1e8', '#1d1c1b', '#1d1c1b', '#2b7bc4', '#2b7bc4', '#d23a2c', '#d23a2c', '#f2c12e', '#f2c12e'];

export function el(name, attrs = {}, parent) {
  const node = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (parent) parent.append(node);
  return node;
}

// Rings from the outside in, so each paints over the last; units are cm.
export function drawFace(svg, face = FACE) {
  const g = el('g', { class: 'face' }, svg);
  COLOURS.forEach((fill, i) => {
    const r = face.radius - i * face.ring;
    const line = i === 2 || i === 3 ? '#8d8a84' : '#1d1c1b';
    el('circle', { r, fill, stroke: line, 'stroke-width': 0.12 }, g);
  });
  el('circle', { r: face.ring / 2, fill: 'none', stroke: '#1d1c1b', 'stroke-width': 0.08 }, g);
  el('path', { d: 'M-0.6 0H0.6M0 -0.6V0.6', stroke: '#1d1c1b', 'stroke-width': 0.08 }, g);
  // Ring values printed left and right of centre, as on a paper face.
  for (let v = 1; v <= 9; v++) {
    const r = face.radius - (v - 0.5) * face.ring;
    const fill = v === 3 || v === 4 ? '#c9c6bf' : '#1d1c1b';
    for (const x of [-r, r]) {
      const t = el('text', { x, y: 0.75, 'text-anchor': 'middle', 'font-size': 2.1, 'font-weight': 600, fill, opacity: 0.55, class: 'ring-no' }, g);
      t.textContent = v;
    }
  }
  return g;
}

// An arrow seen from the shooting line: nock and three vanes. y is flipped for SVG.
export function drawArrow(svg, arrow, colour = '#e8e5dc') {
  const g = el('g', { class: 'arrow', transform: `translate(${arrow.x} ${-arrow.y})` }, svg);
  const tilt = (polar(arrow).angle * 180) / Math.PI;
  el('circle', { r: 0.55, cx: 0.18, cy: 0.22, fill: '#000', opacity: 0.35 }, g);
  for (let i = 0; i < 3; i++) {
    el('path', { d: 'M0 -0.35L0 -1.75', stroke: i === 0 ? '#e2632b' : colour, 'stroke-width': 0.36, 'stroke-linecap': 'round', transform: `rotate(${tilt + i * 120})` }, g);
  }
  el('circle', { r: 0.44, fill: '#151413', stroke: '#e8e5dc', 'stroke-width': 0.13 }, g);
  return g;
}

export function drawEnd(svg, end) {
  const g = el('g', { class: 'end' }, svg);
  end.arrows.forEach(a => drawArrow(g, a));
  return g;
}
