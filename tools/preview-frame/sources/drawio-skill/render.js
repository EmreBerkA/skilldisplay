// A small renderer for the .drawio file this preview makes (no draw.io app in the
// sandbox, and viewer.diagrams.net is not reachable). It draws exactly what the
// file says: every vertex and edge, at its geometry, in its style. It supports
// the subset of draw.io the file uses: shape=table / tableRow / partialRectangle,
// plain and dashed rectangles, text cells, orthogonal edges with waypoints,
// exit/entry ports, rounded corners and the ER line ends (ERmany, ERmandOne).
// Output: one SVG string; every table, row, group and edge is its own <g> with
// data-cell, so a film can reveal them in turn.

export function parseStyle(s) {
  const o = {};
  for (const part of (s || '').split(';')) {
    if (!part) continue;
    const i = part.indexOf('=');
    if (i < 0) o[part] = '1'; else o[part.slice(0, i)] = part.slice(i + 1);
  }
  return o;
}

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function loadModel(xmlText) {
  const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
  const model = doc.querySelector('mxGraphModel');
  const cells = new Map();
  const order = [];
  for (const c of model.querySelectorAll('root > mxCell')) {
    const g = c.querySelector(':scope > mxGeometry');
    const pts = g ? [...g.querySelectorAll('Array[as=points] > mxPoint')].map((p) => [+p.getAttribute('x'), +p.getAttribute('y')]) : [];
    const cell = {
      id: c.getAttribute('id'), parent: c.getAttribute('parent'), value: c.getAttribute('value') || '',
      style: parseStyle(c.getAttribute('style')), vertex: c.getAttribute('vertex') === '1', edge: c.getAttribute('edge') === '1',
      source: c.getAttribute('source'), target: c.getAttribute('target'),
      x: +(g?.getAttribute('x') || 0), y: +(g?.getAttribute('y') || 0),
      w: +(g?.getAttribute('width') || 0), h: +(g?.getAttribute('height') || 0), points: pts,
    };
    cells.set(cell.id, cell);
    order.push(cell);
  }
  for (const c of order) {           // absolute geometry through parents
    let x = c.x, y = c.y, p = cells.get(c.parent);
    while (p && p.vertex) { x += p.x; y += p.y; p = cells.get(p.parent); }
    c.ax = x; c.ay = y;
  }
  return { background: model.getAttribute('background') || '#ffffff', cells, order };
}

export function bounds(m) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const c of m.order) if (c.vertex) {
    x0 = Math.min(x0, c.ax); y0 = Math.min(y0, c.ay);
    x1 = Math.max(x1, c.ax + c.w); y1 = Math.max(y1, c.ay + c.h);
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

function label(c, box, extra = '') {
  const s = c.style;
  if (!c.value) return '';
  const size = +(s.fontSize || 12);
  const fam = s.fontFamily || 'Helvetica';
  const bold = (+(s.fontStyle || 0)) & 1;
  const ital = (+(s.fontStyle || 0)) & 2;
  const sp = +(s.spacing ?? 2);
  const align = s.align || 'center';
  const va = s.verticalAlign || 'middle';
  let x, anchor;
  if (align === 'left') { x = box.x + sp + +(s.spacingLeft || 0); anchor = 'start'; }
  else if (align === 'right') { x = box.x + box.w - sp - +(s.spacingRight || 0); anchor = 'end'; }
  else { x = box.x + box.w / 2; anchor = 'middle'; }
  let y;
  if (va === 'top') y = box.y + sp + +(s.spacingTop || 0) + size * 0.82;
  else y = box.y + box.h / 2 + size * 0.35;
  return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" font-family="'${fam}'" font-size="${size}"` +
    ` font-weight="${bold ? 700 : 400}"${ital ? ' font-style="italic"' : ''} fill="${s.fontColor || '#000'}"${extra}>${esc(c.value)}</text>`;
}

// ER line ends, drawn at terminal p with unit direction d pointing into the shape.
function erMarker(kind, p, d, size, color, sw) {
  const n = [-d[1], d[0]];
  const at = (a, b) => [p[0] - d[0] * a + n[0] * b, p[1] - d[1] * a + n[1] * b];
  const L = (a, b) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  let path = '';
  if (kind === 'ERmany' || kind === 'ERzeroToMany' || kind === 'ERoneToMany') {
    path += L(at(size, 0), at(0, -size / 2)) + L(at(size, 0), at(0, size / 2)) + L(at(size, 0), at(0, 0));
    if (kind === 'ERoneToMany') path += L(at(size * 1.5, -size / 2), at(size * 1.5, size / 2));
  }
  if (kind === 'ERmandOne' || kind === 'ERone') {
    path += L(at(size * 0.6, -size / 2), at(size * 0.6, size / 2));
    if (kind === 'ERmandOne') path += L(at(size * 1.1, -size / 2), at(size * 1.1, size / 2));
  }
  return path ? `<path d="${path}" stroke="${color}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>` : '';
}

function port(c, fx, fy) { return [c.ax + c.w * fx, c.ay + c.h * fy]; }

export function edgePath(m, e) {
  const s = e.style;
  const src = m.cells.get(e.source), tgt = m.cells.get(e.target);
  const p0 = port(src, +(s.exitX ?? 1), +(s.exitY ?? 0.5));
  const p1 = port(tgt, +(s.entryX ?? 0), +(s.entryY ?? 0.5));
  // orthogonal: the waypoints are corners; leave/enter horizontally (eastwest ports)
  const pts = [p0, ...e.points, p1];
  const ortho = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = ortho[ortho.length - 1], b = pts[i];
    if (a[0] !== b[0] && a[1] !== b[1]) ortho.push([b[0], a[1]]);
    ortho.push(b);
  }
  return ortho;
}

function roundedPath(pts, r) {
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
    const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
    if (l1 < 0.01 || l2 < 0.01) continue;
    const rr = Math.min(r, l1 / 2, l2 / 2);
    const q1 = [b[0] - (b[0] - a[0]) / l1 * rr, b[1] - (b[1] - a[1]) / l1 * rr];
    const q2 = [b[0] + (c[0] - b[0]) / l2 * rr, b[1] + (c[1] - b[1]) / l2 * rr];
    d += `L${q1[0].toFixed(1)} ${q1[1].toFixed(1)}Q${b[0].toFixed(1)} ${b[1].toFixed(1)} ${q2[0].toFixed(1)} ${q2[1].toFixed(1)}`;
  }
  const z = pts[pts.length - 1];
  return d + `L${z[0].toFixed(1)} ${z[1].toFixed(1)}`;
}

export function pathLength(pts) {
  let L = 0;
  for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return L;
}

export function renderSVG(m) {
  const out = { groups: [], tables: [], texts: [], edges: [] };
  for (const c of m.order) {
    if (!c.vertex) continue;
    const s = c.style;
    const sw = +(s.strokeWidth || 1);
    if (s.shape === 'table') {
      const hs = +(s.startSize || 30);
      const rows = m.order.filter((r) => r.parent === c.id);
      let inner = `<rect x="${c.ax}" y="${c.ay}" width="${c.w}" height="${c.h}" fill="${s.swimlaneFillColor || '#fff'}" stroke="${s.strokeColor}" stroke-width="${sw}"/>`;
      inner += `<rect x="${c.ax}" y="${c.ay}" width="${c.w}" height="${hs}" fill="${s.fillColor}" stroke="${s.strokeColor}" stroke-width="${sw}"/>`;
      inner += label(c, { x: c.ax, y: c.ay, w: c.w, h: hs });
      for (const r of rows) {
        let ri = '';
        for (const cell of m.order.filter((k) => k.parent === r.id)) ri += label(cell, { x: cell.ax, y: cell.ay, w: cell.w, h: cell.h });
        inner += `<g data-cell="${r.id}" class="row">${ri}</g>`;
      }
      out.tables.push(`<g data-cell="${c.id}" class="table">${inner}</g>`);
    } else if (s.text === '1') {
      out.texts.push(`<g data-cell="${c.id}" class="text">${label(c, { x: c.ax, y: c.ay, w: c.w, h: c.h })}</g>`);
    } else if (!s.shape && m.cells.get(c.parent)?.vertex !== true && !c.id.includes("__")) {
      const dash = s.dashed === '1' ? ` stroke-dasharray="${(s.dashPattern || '3 3')}"` : '';
      out.groups.push(`<g data-cell="${c.id}" class="group"><rect x="${c.ax}" y="${c.ay}" width="${c.w}" height="${c.h}" fill="${s.fillColor === 'none' ? 'none' : s.fillColor || '#fff'}" stroke="${s.strokeColor}" stroke-width="${sw}"${dash}/>` +
        label(c, { x: c.ax, y: c.ay, w: c.w, h: c.h }, ' letter-spacing="1.6"') + '</g>');
    }
  }
  for (const e of m.order) {
    if (!e.edge) continue;
    const s = e.style;
    const pts = edgePath(m, e);
    const sw = +(s.strokeWidth || 1), col = s.strokeColor || '#000';
    const d0 = [pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]], l0 = Math.hypot(...d0);
    const n = pts.length;
    const d1 = [pts[n - 1][0] - pts[n - 2][0], pts[n - 1][1] - pts[n - 2][1]], l1 = Math.hypot(...d1);
    const start = erMarker(s.startArrow, pts[0], [-d0[0] / l0, -d0[1] / l0], +(s.startSize || 10), col, sw);
    const end = erMarker(s.endArrow, pts[n - 1], [d1[0] / l1, d1[1] / l1], +(s.endSize || 10), col, sw);
    const r = s.rounded === '1' ? +(s.arcSize || 20) / 2 : 0;
    out.edges.push(`<g data-cell="${e.id}" class="edge" data-len="${pathLength(pts).toFixed(1)}">` +
      `<path class="line" d="${roundedPath(pts, r)}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linejoin="round"/>` +
      `<g class="ends">${start}${end}</g></g>`);
  }
  return out;
}
