// Draws the Harrowmoor map: area colours, contours, water, rock, paths and the course overprint,
// after the usual forest-map conventions, at 1:10 000 (1 mm on paper = 10 m on the ground).
// renderMap(terrain, data, pxPerM) returns a canvas covering the whole area at that resolution.

import { cover } from '../../tools/terrain.js';

export const INK = {
  paper: [255, 254, 249],
  open: [255, 186, 56], rough: [255, 221, 158],
  g1: [204, 235, 192], g2: [146, 213, 134], g3: [70, 183, 90],
  water: [72, 176, 228], marsh: [72, 176, 228],
  brown: '#c4682a', black: '#20201f', blue: '#2ea3dd', purple: '#c6349a',
};

const AREA = [INK.paper, INK.g1, INK.g2, INK.g3, INK.open, INK.rough, INK.paper, INK.water];

export function renderMap(t, data, ppm) {
  const W = Math.round(t.width * ppm), H = Math.round(t.height_m * ppm);
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');

  // 1. Area colours, pixel by pixel from the terrain fields; marsh as broken blue lines.
  const img = ctx.createImageData(W, H), px = img.data;
  const marshGap = 7.5, marshLine = 1.7;
  for (let j = 0; j < H; j++) {
    const y = (j + 0.5) / ppm;
    const inLine = (y % marshGap) < marshLine;
    for (let i = 0; i < W; i++) {
      const x = (i + 0.5) / ppm;
      let c = cover(t, x, y), rgb;
      if (c === 6) {
        // marsh sits on whatever vegetation is under it
        const v = t.at(t.veg, x, y);
        const under = v > 0.86 ? 3 : v > 0.76 ? 2 : v > 0.665 ? 1 : 0;
        const broken = Math.sin(x * 0.21 + Math.floor(y / marshGap) * 2.3) > -0.55;
        rgb = inLine && broken ? INK.marsh : AREA[under];
      } else rgb = AREA[c];
      const k = (j * W + i) * 4;
      px[k] = rgb[0]; px[k + 1] = rgb[1]; px[k + 2] = rgb[2]; px[k + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  ctx.scale(ppm, ppm);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  // 2. Contours every 5 m (index every 25 m), marching squares on the 2 m height grid.
  const { W: GW, H: GH, res } = t, hg = t.height;
  ctx.strokeStyle = INK.brown;
  let lo = Infinity, hi = -Infinity;
  for (const v of hg) { if (v < lo) lo = v; if (v > hi) hi = v; }
  for (let level = Math.ceil(lo / 5) * 5; level <= hi; level += 5) {
    ctx.lineWidth = level % 25 === 0 ? 2.5 : 1.45;
    ctx.beginPath();
    for (let j = 0; j < GH - 1; j++) for (let i = 0; i < GW - 1; i++) {
      const k = j * GW + i;
      const a = hg[k], b = hg[k + 1], c = hg[k + GW + 1], d = hg[k + GW];
      const code = (a > level) | ((b > level) << 1) | ((c > level) << 2) | ((d > level) << 3);
      if (code === 0 || code === 15) continue;
      const x = i * res, y = j * res;
      if (t.lake[k] > -0.04) continue; // the lake shore is drawn as water, not contours
      const e = [
        [x + res * (level - a) / (b - a), y], [x + res, y + res * (level - b) / (c - b)],
        [x + res * (level - d) / (c - d), y + res], [x, y + res * (level - a) / (d - a)],
      ];
      const seg = SEGMENTS[code];
      for (let s = 0; s < seg.length; s += 2) { ctx.moveTo(...e[seg[s]]); ctx.lineTo(...e[seg[s + 1]]); }
    }
    ctx.stroke();
  }
  // knolls and depressions: features too small for a contour
  ctx.fillStyle = INK.brown;
  for (const [x, y] of t.knolls) { ctx.beginPath(); ctx.arc(x, y, 3.3, 0, Math.PI * 2); ctx.fill(); }
  ctx.lineWidth = 1.9;
  for (const [x, y] of t.depressions) { ctx.beginPath(); ctx.arc(x, y - 1.5, 4.2, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }

  // 3. Water: the stream (not inside the lake), the lake's shore line.
  ctx.strokeStyle = INK.blue; ctx.lineWidth = 2.3;
  ctx.beginPath();
  let pen = false;
  for (let x = 0; x <= t.width; x += 4) {
    const y = t.streamY(x), inLake = t.at(t.lake, x, y) > -0.03;
    if (inLake) { pen = false; continue; }
    if (!pen) { ctx.moveTo(x, y); pen = true; } else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = INK.black; ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let j = 0; j < GH - 1; j++) for (let i = 0; i < GW - 1; i++) {
    const k = j * GW + i, L = t.lake;
    const a = L[k], b = L[k + 1], c = L[k + GW + 1], d = L[k + GW];
    const code = (a > 0) | ((b > 0) << 1) | ((c > 0) << 2) | ((d > 0) << 3);
    if (code === 0 || code === 15) continue;
    const x = i * res, y = j * res;
    const e = [[x + res * a / (a - b), y], [x + res, y + res * b / (b - c)], [x + res * d / (d - c), y + res], [x, y + res * a / (a - d)]];
    const seg = SEGMENTS[code];
    for (let s = 0; s < seg.length; s += 2) { ctx.moveTo(...e[seg[s]]); ctx.lineTo(...e[seg[s + 1]]); }
  }
  ctx.stroke();

  // 4. Magnetic north lines every 250 m.
  ctx.strokeStyle = 'rgba(46,163,221,0.9)'; ctx.lineWidth = 1.1;
  for (let x = 125; x < t.width; x += 250) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, t.height_m); ctx.stroke();
  }

  // 5. Rock: cliffs with tags downhill, boulders.
  ctx.strokeStyle = INK.black; ctx.fillStyle = INK.black;
  for (const c of t.cliffs) {
    ctx.lineWidth = 3.1;
    ctx.beginPath(); ctx.moveTo(...c.pts[0]); for (const p of c.pts.slice(1)) ctx.lineTo(...p); ctx.stroke();
    ctx.lineWidth = 1.6;
    for (let i = 0; i < c.pts.length; i += 1) {
      const [x, y] = c.pts[i];
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + c.down[0] * 5, y + c.down[1] * 5); ctx.stroke();
    }
  }
  for (const [x, y, big] of t.boulders) { ctx.beginPath(); ctx.arc(x, y, big ? 4.4 : 3, 0, Math.PI * 2); ctx.fill(); }

  // 6. Paths: dashed black lines, wider for the track.
  const style = { track: [3.4, [24, 4.5]], path: [2.5, [15, 3.6]], narrow: [1.8, [7, 4]] };
  for (const p of data.paths) {
    const [w, dash] = style[p.kind];
    ctx.lineWidth = w; ctx.setLineDash(dash); ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.moveTo(...p.pts[0]); for (const q of p.pts.slice(1)) ctx.lineTo(...q); ctx.stroke();
  }
  ctx.setLineDash([]); ctx.lineCap = 'round';

  // 7. The course, overprinted (multiplied, as purple ink over the map).
  drawCourse(ctx, data.course);
  return cv;
}

export const COURSE = { r: 30, line: 4.2, startSide: 68, finR: [24, 34], num: 44 };

export function drawCourse(ctx, course, { alpha = 0.92 } = {}) {
  const pts = [course.start, ...course.controls.map((c) => [c.x, c.y]), course.finish];
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = INK.purple; ctx.fillStyle = INK.purple; ctx.lineWidth = COURSE.line;
  const rOf = (i) => (i === 0 ? COURSE.startSide * 0.58 : i === pts.length - 1 ? COURSE.finR[1] : COURSE.r);
  // legs, stopping at the symbols
  ctx.beginPath();
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], l = Math.hypot(bx - ax, by - ay);
    const ux = (bx - ax) / l, uy = (by - ay) / l, ra = rOf(i) + 4, rb = rOf(i + 1) + 4;
    if (l > ra + rb) { ctx.moveTo(ax + ux * ra, ay + uy * ra); ctx.lineTo(bx - ux * rb, by - uy * rb); }
  }
  ctx.stroke();
  // start triangle pointing at control 1
  const [sx, sy] = pts[0], ang = Math.atan2(pts[1][1] - sy, pts[1][0] - sx), R = COURSE.startSide / Math.sqrt(3);
  ctx.beginPath();
  for (let k = 0; k < 3; k++) { const a = ang + (k * 2 * Math.PI) / 3; ctx[k ? 'lineTo' : 'moveTo'](sx + Math.cos(a) * R, sy + Math.sin(a) * R); }
  ctx.closePath(); ctx.stroke();
  // control circles and numbers
  ctx.font = `600 ${COURSE.num}px Saira, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i];
    ctx.beginPath(); ctx.arc(x, y, COURSE.r, 0, Math.PI * 2); ctx.stroke();
    const [nx, ny] = numberSpot(pts, i);
    ctx.fillText(String(i), nx, ny);
  }
  const [fx, fy] = pts[pts.length - 1];
  for (const r of COURSE.finR) { ctx.beginPath(); ctx.arc(fx, fy, r, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
}

// Put a control's number where the legs into and out of it are not.
function numberSpot(pts, i) {
  const [x, y] = pts[i];
  const a1 = Math.atan2(pts[i - 1][1] - y, pts[i - 1][0] - x), a2 = Math.atan2(pts[i + 1][1] - y, pts[i + 1][0] - x);
  let best = 0, bestGap = -1;
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    const d0 = COURSE.r + 34, qx = x + Math.cos(a) * d0, qy = y + Math.sin(a) * d0;
    const inside = qx > 30 && qy > 30 && qx < 1570 && qy < 970 ? 0 : -2; // keep numbers on the sheet
    const gap = Math.min(angDist(a, a1), angDist(a, a2)) + inside;
    if (gap > bestGap) { bestGap = gap; best = a; }
  }
  const d = COURSE.r + 34;
  return [x + Math.cos(best) * d, y + Math.sin(best) * d];
}
const angDist = (a, b) => { const d = Math.abs(a - b) % (Math.PI * 2); return d > Math.PI ? Math.PI * 2 - d : d; };

// Marching-squares edge pairs per cell code (edges: 0 top, 1 right, 2 bottom, 3 left).
const SEGMENTS = [[], [3, 0], [0, 1], [3, 1], [1, 2], [3, 0, 1, 2], [0, 2], [3, 2], [2, 3], [0, 2], [0, 1, 2, 3], [1, 2], [1, 3], [0, 1], [3, 0], []];

// Relief: hillshade from the height grid, light from the north-west, for the map's Relief layer.
// Drawn multiplied over the map, so white stays white in the light and slopes away from it darken.
export function renderRelief(t, ppm) {
  const W = Math.round(t.width * ppm), H = Math.round(t.height_m * ppm);
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d'), img = ctx.createImageData(W, H), px = img.data;
  const az = (315 * Math.PI) / 180, alt = (34 * Math.PI) / 180, z = 5, e = 7;
  const L = [Math.cos(alt) * Math.sin(az), -Math.cos(alt) * Math.cos(az), Math.sin(alt)];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = (i + 0.5) / ppm, y = (j + 0.5) / ppm;
    const dx = (t.at(t.height, x + e, y) - t.at(t.height, x - e, y)) / (2 * e) * z;
    const dy = (t.at(t.height, x, y + e) - t.at(t.height, x, y - e)) / (2 * e) * z;
    const n = Math.hypot(dx, dy, 1);
    const lit = Math.max(0, (-dx * L[0] - dy * L[1] + L[2]) / n);
    const flat = L[2];
    const v = Math.min(1, 0.5 + 0.5 * lit / flat); // 1 on flat ground and lit slopes
    const k = (j * W + i) * 4;
    px[k] = 255 * (0.3 + 0.7 * v); px[k + 1] = 255 * (0.29 + 0.71 * v); px[k + 2] = 255 * (0.31 + 0.69 * v); px[k + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return cv;
}
