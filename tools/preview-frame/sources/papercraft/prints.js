// The Hill That Woke: this world's inks, outlines and prints. Every print is a small collage of cut layers.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
const { shade, mix, rgba, draw2: D, fillLeaf, fillLimb } = P2;

export const C = {
  ground: '#a8c2ae', washA: '#94b5a2', washB: '#bccdb0', washC: '#86a99c', path: '#efe0c4', earth: '#98826c', earthDk: '#6f5b4e',
  shell: '#c4843a', shellDk: '#7a4524', shellLt: '#e6b765', seam: '#56301c',
  skin: '#4f8a86', skinDk: '#34656a', skinLt: '#93bfae', claw: '#f0e2c0',
  lawn: '#8fa955', lawnDk: '#6f8c46', lawnLt: '#b5c46c',
  cream: '#f5e8cd', blue: '#c4d6d6', rose: '#eab99c', butter: '#f0d08c',
  coral: '#d2523d', plum: '#7c3f60', navy: '#2f5b74', mustard: '#dfa238', wood: '#8d5a34', ink: '#33231c', pane: '#ffcf6b',
  teal: '#2f7a70', sea: '#5f9d80', olive: '#7f9448', fir: '#2c5c5a',
};
const plainShade = (P, c, a = 0.3) => P.innerShade(shade(c, -0.6), { alpha: a, blurPx: 10 });
const inset = (pts, k) => { let x = 0, y = 0; for (const p of pts) { x += p[0] / pts.length; y += p[1] / pts.length; } return pts.map(([a, b]) => [x + (a - x) * k, y + (b - y) * k]); };
// round a convex outline a little so a scute reads as cut by hand
const soften = (pts, k = 0.2) => { const o = []; pts.forEach((p, i) => { const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length]; o.push([p[0] + (a[0] - p[0]) * k, p[1] + (a[1] - p[1]) * k], [p[0] + (b[0] - p[0]) * k, p[1] + (b[1] - p[1]) * k]); }); return o; };

/** One scute of the shell: nested growth rings, each its own cut sheet, on a dark seam. */
export const scute = (col, moss = 0) => (P) => {
  const { r, box, pts } = P;
  P.gradient(shade(C.seam, 0.08), C.seam); 
  const rings = [[0.88, shade(col, -0.2)], [0.7, col], [0.5, mix(col, C.shellLt, 0.5)], [0.29, mix(C.shellLt, '#fff0cc', 0.25)]];
  for (const [k, c] of rings) P.layer(soften(inset(pts, k), 0.16), c, { rim: 0.6, lip: 0.9, depth: 1.1 });
  P.draw((g) => { // growth ticks across the rings
    g.strokeStyle = rgba(C.shellDk, 0.45); g.lineWidth = 0.035; g.lineCap = 'round';
    const cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2;
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + r() * 0.1, ca = Math.cos(a) * box.w * 0.5, sa = Math.sin(a) * box.h * 0.5; g.beginPath(); g.moveTo(cx + ca * 0.52, cy + sa * 0.52); g.lineTo(cx + ca * 0.72, cy + sa * 0.72); g.stroke(); }
  });
  if (moss) P.layer((g) => { // moss hanging over the top edge
    const n = Math.max(4, Math.round(box.w / 0.42));
    for (let i = 0; i <= n; i++) { g.fillStyle = i % 2 ? C.lawn : C.lawnDk; const l = (0.2 + r() * 0.34) * moss; D.ell(g, box.x0 + i / n * box.w, box.y1 - l * 0.2, box.w / n * 0.62, l); }
  }, C.lawn, { lip: 0.8 });
  P.felt(0.4);
};

/** A garden terrace seen from above: lawn, a cream lane running round it, beds and flowers (outline in x, -z). */
export const lawn = (rx, rz, irx, irz) => (P) => {
  const { r, box } = P, ring = (g, k, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(0, 0, irx + (rx - irx) * k, irz + (rz - irz) * k, 0, 0, 7); g.stroke(); };
  P.gradient(shade(C.lawn, 0.1), shade(C.lawn, -0.06), 0.4); P.felt(0.8);
  P.draw((g) => { ring(g, 0.97, (rx - irx) * 0.16, rgba(C.lawnDk, 0.85)); });
  P.draw((g) => { ring(g, 0.66, 0.62, rgba(C.earth, 0.5)); ring(g, 0.66, 0.5, C.path); });
  P.draw((g) => {
    g.lineCap = 'round';
    for (let i = 0; i < rx * rz * 9; i++) { const a = r() * 6.283, k = r(), x = Math.cos(a) * (irx + (rx - irx) * k), y = Math.sin(a) * (irz + (rz - irz) * k);
      if (Math.abs(k - 0.66) < 0.14) { if (r() < 0.3) { g.fillStyle = rgba(C.earth, 0.5); D.ell(g, x, y, 0.05, 0.035); } continue; }
      if (r() < 0.8) { g.strokeStyle = rgba(r() < 0.5 ? C.lawnLt : shade(C.lawnDk, -0.15), 0.8); g.lineWidth = 0.045; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 0.12, y + 0.16 + r() * 0.12); g.stroke(); }
      else { g.fillStyle = [C.cream, C.coral, C.butter][Math.floor(r() * 3)]; D.ell(g, x, y, 0.07, 0.07); } }
  });
};

// ---- buildings ------------------------------------------------------------------------------------------------------
const pane = (P, x, y, w, h, arch = 0) => {
  const f = (g, m) => { g.beginPath(); g.moveTo(x - w / 2 - m, y - m); g.lineTo(x + w / 2 + m, y - m); g.lineTo(x + w / 2 + m, y + h + m); if (arch) g.ellipse(x, y + h + m, w / 2 + m, arch + m, 0, 0, Math.PI); g.lineTo(x - w / 2 - m, y + h + m); g.closePath(); g.fill(); };
  P.layer((g) => { g.fillStyle = C.cream; f(g, 0.07); }, C.cream, { depth: 0.6 });
  P.draw((g) => { g.fillStyle = C.pane; f(g, 0); g.strokeStyle = rgba(C.ink, 0.75); g.lineWidth = 0.045; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h + arch); g.moveTo(x - w / 2, y + h * 0.55); g.lineTo(x + w / 2, y + h * 0.55); g.stroke(); });
  P.glow((g) => { g.fillStyle = '#fff'; f(g, 0); });
};
export const wallFront = (wall, trim, { door = true, floors = 1 } = {}) => (P) => {
  const { box, r } = P, w = box.w, h = box.h, x0 = box.x0;
  P.gradient(shade(wall, 0.05), shade(wall, -0.08)); P.felt(0.5);
  P.layer((g) => { g.fillStyle = shade(C.earth, -0.05); D.rect(g, x0 - 0.1, box.y0 - 0.1, w + 0.2, 0.3); }, C.earth, { depth: 0.7 });
  P.layer((g) => { g.fillStyle = trim; D.rect(g, x0 - 0.05, box.y0, 0.14, h + 0.1); D.rect(g, box.x1 - 0.09, box.y0, 0.14, h + 0.1); if (floors > 1) D.rect(g, x0, box.y0 + h * 0.52, w, 0.1); D.rect(g, x0, box.y1 - 0.1, w, 0.14); }, trim, { depth: 0.6 });
  const fh = h / floors;
  if (door) { const dx = x0 + w * 0.32; P.layer((g) => { g.fillStyle = trim; D.rect(g, dx - 0.27, box.y0, 0.54, 0.86); D.ell(g, dx, box.y0 + 0.86, 0.27, 0.2); }, trim, { depth: 0.7 }); P.draw((g) => { g.fillStyle = C.butter; D.ell(g, dx + 0.15, box.y0 + 0.45, 0.045, 0.045); g.strokeStyle = rgba(C.ink, 0.35); g.lineWidth = 0.03; for (const k of [-0.09, 0.09]) { g.beginPath(); g.moveTo(dx + k, box.y0); g.lineTo(dx + k, box.y0 + 0.95); g.stroke(); } }); pane(P, x0 + w * 0.7, box.y0 + 0.5, 0.42, Math.min(0.5, fh * 0.36)); }
  else for (const k of [0.3, 0.7]) pane(P, x0 + w * k, box.y0 + 0.45, 0.36, Math.min(0.5, fh * 0.36));
  if (floors > 1) for (const k of [0.3, 0.7]) pane(P, x0 + w * k, box.y0 + h * 0.52 + 0.28, 0.34, 0.42, 0.12);
  P.layer((g) => { for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? C.coral : C.sea; D.ell(g, x0 + w * 0.7 - 0.24 + i * 0.12, box.y0 + 0.4, 0.085, 0.085); } }, C.coral, { depth: 0.5 });
  plainShade(P, wall, 0.25);
};
export const gable = (wall, trim) => (P) => { const { box } = P; P.gradient(shade(wall, -0.02), shade(wall, -0.14)); P.felt(0.5);
  P.layer((g) => { g.fillStyle = shade(C.earth, -0.05); D.rect(g, box.x0 - 0.1, box.y0 - 0.1, box.w + 0.2, 0.3); }, C.earth, { depth: 0.7 });
  pane(P, (box.x0 + box.x1) / 2, box.y0 + box.h * 0.42, 0.34, 0.42, 0.14); plainShade(P, wall, 0.3); };
export const tiles = (col, rows = 5) => (P) => { P.fill(shade(col, -0.2)); P2.scallopTiles(P, P.box, { color: col, rows });
  P.layer((g) => { g.fillStyle = C.cream; const n = Math.round(P.box.w / 0.34); for (let i = 0; i < n; i++) if (i % 3 === 1) D.ell(g, P.box.x0 + (i + 0.5) * P.box.w / n, P.box.y0 + P.box.h * 0.5, 0.05, 0.05); }, C.cream, { depth: 0.4 }); plainShade(P, col, 0.2); };
export const coneTile = (col) => (P) => { P.gradient(shade(col, 0.1), shade(col, -0.12)); const { box } = P;
  for (const k of [0.62, 0.3]) P.layer((g) => { g.fillStyle = k > 0.5 ? shade(col, 0.12) : shade(col, -0.16); D.rect(g, box.x0 - 0.1, box.y0 + box.h * k, box.w + 0.2, box.h * 0.14); }, col, { depth: 0.6 }); plainShade(P, col, 0.2); };
export const towerWall = (wall, win = true) => (P) => { const { box, r } = P; P.gradient(shade(wall, 0.05), shade(wall, -0.1)); P.felt(0.5);
  P.draw((g) => { g.strokeStyle = rgba(shade(wall, -0.4), 0.45); g.lineWidth = 0.03; for (let y = box.y0 + 0.3; y < box.y1; y += 0.3) { g.beginPath(); g.moveTo(box.x0, y); g.lineTo(box.x1, y); g.stroke(); const x = box.x0 + r() * box.w; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 0.3); g.stroke(); } });
  if (win && box.w > 0.6) pane(P, (box.x0 + box.x1) / 2, box.y0 + box.h * 0.62, 0.3, 0.42, 0.12); plainShade(P, wall, 0.25); };

// ---- plants ---------------------------------------------------------------------------------------------------------
/** A round crown on a trunk: overlapping lobes in three values, then fat leaves and fruit. */
export const roundTree = (rnd, h) => { const w = h * (0.68 + rnd() * 0.12), t = h * 0.3, lob = 6 + Math.floor(rnd() * 3);
  return P2.shape.radial(rnd, { cx: 0, cy: t + (h - t) / 2, rx: w / 2, ry: (h - t) / 2, lobes: lob, depth: 0.12, stalk: { w: h * 0.085, base: 0 } }); };
export const crown = (col, acc) => (P) => { const { box, r } = P, cy = box.y0 + box.h * 0.64, rx = box.w / 2, ry = box.h * 0.36, T = box.w * 0.12;
  P.gradient(shade(col, 0.04), shade(col, -0.2)); P.felt(0.8);
  P.layer((g) => { g.fillStyle = C.wood; fillLimb(g, 0, box.y0 - 0.1, 0, cy - ry, 0, cy, T, T * 0.4); for (const s of [-1, 1]) fillLimb(g, 0, cy - ry * 0.7, s * rx * 0.15, cy - ry * 0.2, s * rx * 0.55, cy + ry * 0.1, T * 0.45, T * 0.14); }, C.wood, { depth: 1 });
  const blob = (n, k, c, yo) => P.layer((g) => { g.fillStyle = c; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r(), q = 0.52 + r() * 0.12; D.ell(g, Math.cos(a) * rx * q, cy + yo * ry + Math.sin(a) * ry * q * 0.85, rx * k, ry * k); } }, c, { rim: 0.5, lip: 1 });
  blob(6, 0.3, shade(col, 0.02), 0.06); blob(5, 0.24, mix(col, C.lawnLt, 0.3), 0.2);
  P.layer((g) => { for (let i = 0; i < 17; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * 0.8; g.fillStyle = [shade(col, 0.24), shade(col, -0.24), acc][i % 3]; fillLeaf(g, Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q, box.w * 0.15, 0.9 + (r() - 0.5) * 2, 0.32); } }, acc, { depth: 0.8 });
  P.layer((g) => { g.fillStyle = acc; for (let i = 0; i < 7; i++) { const a = r() * 6.283, q = 0.3 + r() * 0.5; D.ell(g, Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q, box.w * 0.035, box.w * 0.035); } }, acc, { depth: 0.7 });
  plainShade(P, col, 0.35); };
export const poplar = (rnd, h) => { const w = h * 0.3, p = [[w * 0.12, 0], [w * 0.12, h * 0.13]], n = 26; for (let i = 1; i <= n; i++) { const t = i / n, y = h * (0.14 + 0.86 * t), k = Math.sin(Math.PI * Math.pow(t, 0.62)) * (0.93 + 0.07 * Math.sin(t * 30 + rnd())); p.push([Math.max(0.01, k * w / 2), y]); } const m = p.slice(0, -1).map(([x, y]) => [-x, y]).reverse(); return [...p, ...m]; };
export const flame = (col, acc) => (P) => { const { box, r } = P; P.gradient(shade(col, 0.08), shade(col, -0.16)); P.felt(0.7);
  P.layer((g) => { g.fillStyle = C.wood; D.rect(g, -box.w * 0.06, box.y0 - 0.1, box.w * 0.12, box.h * 0.84); }, C.wood, { depth: 0.8 });
  P.layer((g) => { for (let k = 0; k < 11; k++) { const y = box.y0 + box.h * (0.17 + k * 0.066), L = box.w * (0.48 - Math.abs(k - 4) * 0.03); for (const s of [-1, 1]) { g.fillStyle = k % 3 === 0 ? acc : k % 2 ? shade(col, 0.22) : shade(col, -0.16); fillLeaf(g, s * 0.02, y, L, Math.PI / 2 - s * 0.72, 0.28); } } }, col, { depth: 0.9 }); plainShade(P, col, 0.3); };
export const fir = (rnd, h) => { const w = h * 0.56, R = [[w * 0.07, 0], [w * 0.07, h * 0.12]]; for (let k = 0; k < 4; k++) { const y = h * (0.12 + k * 0.2), hw = w / 2 * (1 - k * 0.2); R.push([hw, y], [hw * 0.93, y + h * 0.05], [hw * 0.42, y + h * 0.2]); } R.push([0.03, h]); return [...R, ...R.map(([x, y]) => [-x, y]).reverse()]; };
export const firPrint = (col) => (P) => { const { box, r } = P; P.fill(shade(col, -0.2));
  for (let k = 0; k < 4; k++) { const y = box.y0 + box.h * (0.12 + k * 0.2), hw = box.w / 2 * (1 - k * 0.2); P.layer((g) => { g.fillStyle = shade(col, -0.06 + k * 0.09); g.beginPath(); g.moveTo(-hw - 0.05, y); const n = 6; for (let i = 0; i < n; i++) { const a = -hw + i * 2 * hw / n, b = a + 2 * hw / n; g.quadraticCurveTo((a + b) / 2, y - box.h * 0.035, b, y); } g.lineTo(hw * 0.4, y + box.h * 0.24); g.lineTo(-hw * 0.4, y + box.h * 0.24); g.closePath(); g.fill(); }, col, { rim: 0.9, lip: 0.9 });
    P.draw((g) => { g.strokeStyle = rgba(C.cream, 0.55); g.lineWidth = 0.05; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const x = (r() - 0.5) * hw * 1.4; g.beginPath(); g.moveTo(x, y + box.h * 0.05); g.lineTo(x * 0.85, y + box.h * 0.1); g.stroke(); } }); }
  plainShade(P, col, 0.25); };
export const bush = (rnd, w, h, lobes = 6) => P2.roughen(P2.shape.mound(rnd, { w, h, lobes, depth: 0.14 }), rnd);
export const bushPrint = (col, acc) => (P) => { const { box, r } = P; P.gradient(shade(col, 0.08), shade(col, -0.16)); P.felt(0.8);
  P.layer(P2.shape.mound(r, { w: box.w * 0.74, h: box.h * 0.72, lobes: 5, depth: 0.14 }), mix(col, C.lawnLt, 0.38), { rim: 0.7 });
  P.layer((g) => { for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9 - 0.5; g.fillStyle = i % 2 ? shade(col, -0.22) : shade(col, 0.3); fillLeaf(g, t * box.w * 0.7, box.y0 + 0.02, box.h * (0.5 + r() * 0.22), Math.PI / 2 - t * 1.5, 0.22); } }, col, { depth: 0.8 });
  P.layer((g) => { g.fillStyle = acc; for (let i = 0; i < 8; i++) D.ell(g, (r() - 0.5) * box.w * 0.72, box.y0 + box.h * (0.3 + r() * 0.42), box.h * 0.055, box.h * 0.055); }, acc, { depth: 0.6 }); plainShade(P, col, 0.3); };
/** Storybook meadow flowers: three thick stems, big cut blooms. */
export const flowers = (rnd, h, bloom, centre) => { const S = [[-0.38, 0.76, 0.25], [0.06, 1.08, 0.3], [0.44, 0.68, 0.23]].map(([x, y, q]) => [x + (rnd() - 0.5) * 0.08, y * (0.9 + rnd() * 0.1) - q, q]);
  return P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.sea); for (const [x, y] of S) fillLimb(g, x * 0.2, 0, x * 0.3, y * 0.5, x, y, 0.075, 0.05); g.fillStyle = ink(C.teal); for (const a of [-0.9, -0.35, 0.3, 0.85]) fillLeaf(g, a * 0.12, 0, 0.5, Math.PI / 2 - a, 0.2); D.rect(g, -0.2, 0, 0.4, 0.06);
    for (const [x, y, q] of S) { g.fillStyle = ink(shade(bloom, 0.06)); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; D.ell(g, x + Math.cos(a) * q * 0.55, y + Math.sin(a) * q * 0.55, q * 0.46, q * 0.46); } g.fillStyle = ink(centre); D.ell(g, x, y, q * 0.4, q * 0.4); } }, { w: 1.8, h: 1.25, name: 'flowers', layer: { depth: 0.35 } }); };
export const grass = (rnd, w, h, col) => P2.drawnPiece((g, ink) => { for (let i = 0; i < 8; i++) { const t = i / 7 - 0.5; g.fillStyle = ink([col, shade(col, 0.2), shade(col, -0.18)][i % 3]); fillLeaf(g, t * 0.5, -0.03, 0.62 + (0.25 - t * t) * 1.2 + rnd() * 0.12, Math.PI / 2 - t * 1.1, 0.15); } g.fillStyle = ink(shade(col, -0.2)); D.rect(g, -0.32, 0, 0.64, 0.08); }, { w: 2.6, h: 1.5, name: 'grass', layer: { depth: 0.35 } });
export const rockPrint = (P) => { const c = '#8f9aa0', { box, r } = P; P.gradient(shade(c, 0.18), shade(c, -0.05)); P.felt(1);
  P.layer([[box.x0 + box.w * 0.5, box.y1 + 1], [box.x1 + 1, box.y1 + 1], [box.x1 + 1, box.y0 - 1], [box.x0 + box.w * 0.62, box.y0 - 1], [box.x0 + box.w * 0.42, box.y0 + box.h * 0.45]], shade(c, -0.24), { lip: 0.8 });
  P.layer((g) => { g.fillStyle = C.lawn; for (let i = 0; i < 6; i++) D.ell(g, box.x0 + box.w * (0.15 + i * 0.14), box.y1, box.w * 0.1, box.h * (0.16 + r() * 0.14)); }, C.lawn, {}); plainShade(P, c, 0.3); };
export const hillPrint = (col) => (P) => { const { box, r } = P; P.gradient(shade(col, 0.1), shade(col, -0.12)); P.felt(0.8);
  P.draw((g) => { g.strokeStyle = rgba(shade(col, 0.4), 0.55); g.lineWidth = 0.12; for (let k = 1; k < 5; k++) { g.beginPath(); for (let i = 0; i <= 30; i++) { const x = box.x0 + box.w * i / 30, y = box.y0 + box.h * (0.95 - k * 0.19) * Math.sin(Math.PI * i / 30) ** 0.7; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } });
  P.layer((g) => { for (let i = 0; i < 14; i++) { const t = 0.12 + r() * 0.76, y = box.y0 + box.h * Math.sin(Math.PI * t) ** 0.7 * (0.2 + r() * 0.55); g.fillStyle = i % 2 ? C.teal : C.fir; g.beginPath(); const x = box.x0 + box.w * t, q = 0.45 + r() * 0.25; g.moveTo(x - q * 0.45, y); g.lineTo(x + q * 0.45, y); g.lineTo(x, y + q * 1.7); g.fill(); } }, C.fir, {}); plainShade(P, col, 0.3); };

// ---- small life -----------------------------------------------------------------------------------------------------
export const sheep = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.ink); for (const x of [-0.42, -0.2, 0.2, 0.4]) D.rect(g, x - 0.05, 0, 0.1, 0.4); g.fillStyle = ink(C.cream); for (const [x, y, q] of [[-0.4, 0.62, 0.26], [-0.15, 0.78, 0.28], [0.15, 0.78, 0.28], [0.38, 0.62, 0.25], [0, 0.5, 0.36]]) D.ell(g, x, y, q, q); g.fillStyle = ink(C.ink); D.ell(g, 0.68, 0.82, 0.19, 0.15); D.ell(g, 0.52, 0.96, 0.1, 0.05); g.fillStyle = ink(C.cream, 'print'); D.ell(g, 0.72, 0.86, 0.03, 0.03); }, { w: 2, h: 1.2, name: 'sheep', layer: { depth: 0.35 } });
export const person = (coat, hat, wave = 1) => P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.ink); D.rect(g, -0.13, 0, 0.11, 0.25); D.rect(g, 0.02, 0, 0.11, 0.25); g.fillStyle = ink(coat); D.poly(g, [[-0.25, 0.2], [0.25, 0.2], [0.14, 0.75], [-0.14, 0.75]]); fillLimb(g, 0.08, 0.66, 0.3, 0.68, 0.36, wave ? 1.02 : 0.4, 0.1, 0.08); fillLimb(g, -0.08, 0.66, -0.26, 0.6, -0.28, 0.36, 0.1, 0.08); g.fillStyle = ink('#e9bf98'); D.ell(g, 0, 0.9, 0.17, 0.18); g.fillStyle = ink(hat); D.ell(g, 0, 1.03, 0.2, 0.1); g.fillStyle = ink(C.ink, 'print'); D.ell(g, -0.06, 0.89, 0.02, 0.025); D.ell(g, 0.06, 0.89, 0.02, 0.025); }, { w: 1, h: 1.25, name: 'person', layer: { depth: 0.35 } });
export const lampPost = () => { const pts = P2.fromDrawing((g) => { D.rect(g, -0.06, 0, 0.12, 1.5); D.rect(g, -0.17, 0, 0.34, 0.1); D.rect(g, -0.19, 1.4, 0.38, 0.42, 0.05); D.poly(g, [[-0.27, 1.8], [0.27, 1.8], [0, 2.06]]); }, { w: 0.7, h: 2.1, name: 'lamp' });
  return [pts, (P) => { P.fill(C.ink); P.draw((g) => { g.fillStyle = C.pane; D.rect(g, -0.13, 1.46, 0.26, 0.3); }); P.glow((g) => { g.fillStyle = '#fff'; D.rect(g, -0.13, 1.46, 0.26, 0.3); }); }]; };
export const fence = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.cream); D.rect(g, -1.1, 0.24, 2.2, 0.1); D.rect(g, -1.1, 0.5, 2.2, 0.1); for (let i = 0; i < 7; i++) { const x = -1.02 + i * 0.34; g.fillStyle = ink(shade(C.cream, i % 2 ? -0.06 : 0)); D.poly(g, [[x - 0.08, 0], [x + 0.08, 0], [x + 0.08, 0.66], [x, 0.78], [x - 0.08, 0.66]]); } }, { w: 2.4, h: 0.9, name: 'fence', layer: { depth: 0.35 } });
export const bunting = (w = 3.2) => P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.wood); D.rect(g, -w / 2, 0, 0.1, 1.9); D.rect(g, w / 2 - 0.1, 0, 0.1, 1.9); const Y = (x) => 1.42 + 0.42 * (2 * x / w) ** 2; g.fillStyle = ink(C.ink); for (let i = 0; i < 24; i++) { const x = -w / 2 + i * w / 24; D.poly(g, [[x, Y(x)], [x + w / 24 + 0.02, Y(x + w / 24)], [x + w / 24 + 0.02, Y(x + w / 24) + 0.06], [x, Y(x) + 0.06]]); } const cs = [C.coral, C.cream, C.mustard, C.navy, C.rose]; for (let i = 0; i < 8; i++) { const x = -w / 2 + (i + 0.5) * w / 8; g.fillStyle = ink(cs[i % 5]); D.poly(g, [[x - 0.17, Y(x - 0.17) + 0.03], [x + 0.17, Y(x + 0.17) + 0.03], [x, Y(x) - 0.38]]); } }, { w: w + 0.2, h: 2, name: 'bunting', layer: { depth: 0.5 } });
export const signpost = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.wood); D.rect(g, -0.09, 0, 0.18, 2.1); g.fillStyle = ink(C.cream); D.poly(g, [[-0.2, 1.4], [0.9, 1.4], [1.15, 1.62], [0.9, 1.84], [-0.2, 1.84]]); g.fillStyle = ink(C.mustard); D.poly(g, [[0.2, 0.85], [-0.8, 0.85], [-1.02, 1.04], [-0.8, 1.23], [0.2, 1.23]]); }, { w: 2.4, h: 2.2, name: 'sign' });
/** Reptile skin for a rolled sheet (legs, neck, head): overlapping scales, pale plates down the front. */
export const skin = (col = C.skin, { size = 0.42, creases = 10, extra = null } = {}) => (P) => { const { box, r } = P; P.gradient(shade(col, 0.08), shade(col, -0.12)); P.felt(0.6);
  const rows = Math.ceil(box.h / (size * 0.78)); for (let j = rows; j >= 0; j--) P.layer((g) => { const n = Math.ceil(box.w / size); for (let i = 0; i <= n; i++) { const q = r(); g.fillStyle = q < 0.18 ? C.skinLt : q < 0.45 ? shade(col, -0.16) : q < 0.8 ? shade(col, 0.1) : mix(col, C.lawn, 0.4); D.ell(g, box.x0 + (i + (j % 2) * 0.5) * size, box.y0 + j * size * 0.78, size * 0.46, size * 0.44); } }, col, { lip: 0.9, depth: 0.7, rim: 0.3 });
  P.draw((g) => { g.strokeStyle = rgba(shade(col, -0.5), 0.35); g.lineWidth = 0.035; for (let i = 1; i < creases; i++) { const x = box.x0 + box.w * i / creases; g.beginPath(); g.moveTo(x, box.y0); g.lineTo(x, box.y1); g.stroke(); } });
  if (extra) extra(P); };
