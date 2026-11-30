// Low Water: an opening title built as one GSAP timeline.
// The chart (an invented estuary) is generated from a seeded height field; GSAP draws its lines (DrawSVG),
// ebbs the tide (a tweened level that repaints the water canvas), waxes the moon (MorphSVG) and sets the
// title (SplitText). The timeline is paused: window.__frame(t) seeks it, so any frame can be rendered exactly.
(() => {
  'use strict';
  gsap.registerPlugin(DrawSVGPlugin, MorphSVGPlugin, SplitText);

  const W = 1920, H = 1080, S = 4;               // field grid: one sample every 4 px
  const GX = W / S + 1, GY = H / S + 1;
  const HW = 5.8, LW = 0.3;                        // high and low water, metres above chart datum
  const MOON = { x: 1590, y: 245, r: 112 };

  // ---------- seeded noise ----------
  function mulberry32(a) {
    return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  const rnd = mulberry32(51208);
  const perm = new Uint16Array(512); { const p = [...Array(256).keys()];
    for (let i = 255; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
    for (let i = 0; i < 512; i++) perm[i] = p[i & 255]; }
  const hash = (i, j) => perm[(perm[i & 255] + j) & 511] / 255;
  const fade = t => t * t * (3 - 2 * t);
  function vnoise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = fade(x - i), fy = fade(y - j);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const fbm = (x, y, o = 5) => { let s = 0, a = .5, f = 1, n = 0;
    for (let k = 0; k < o; k++) { s += a * vnoise(x * f + 17.3 * k, y * f - 9.1 * k); n += a; a *= .5; f *= 2.03; } return s / n; };
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  // ---------- geometry of the estuary ----------
  const coast = [[430, -60], [452, 110], [494, 250], [556, 372], [636, 462], [752, 532], [872, 572], [966, 604],
    [1046, 640], [1160, 698], [1300, 756], [1460, 792], [1640, 806], [1800, 806], [1990, 800]];
  const landPoly = [...coast, [1990, 1150], [-70, 1150], [-70, -60]];
  // the river's course, rounded off (Chaikin) so it meanders instead of bending at corners
  const chaikin = (p, n) => { for (let k = 0; k < n; k++) { const q = [p[0]];
    for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]];
      q.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); }
    q.push(p[p.length - 1]); p = q; } return p; };
  const channel = chaikin([[1036, 1150], [1070, 1020], [1004, 905], [1052, 790], [1008, 690], [1050, 620], [1110, 572],
    [1262, 520], [1462, 498], [1702, 470], [1990, 438]], 4);
  // sandbanks: centre, half-length, half-width, angle, top height (m above datum)
  const banks = [
    [1238, 432, 150, 38, -12, 3.9], [1478, 410, 120, 30, -6, 2.4], [1330, 628, 170, 44, -16, 4.6],
    [1566, 604, 110, 28, -10, 1.9], [1170, 676, 80, 26, -24, 3.2], [1752, 560, 130, 30, -4, 1.2]];

  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    const t = l2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2)) : 0;
    const x = ax + t * dx - px, y = ay + t * dy - py; return [Math.sqrt(x * x + y * y), t];
  }
  function polyDist(px, py, pts) {
    let best = 1e9, at = 0;
    for (let i = 0; i < pts.length - 1; i++) { const [d, t] = segDist(px, py, ...pts[i], ...pts[i + 1]); if (d < best) { best = d; at = (i + t) / (pts.length - 1); } }
    return [best, at];
  }
  function inside(px, py, poly) {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function baseHeight(x, y) {
    const wob = (fbm(x / 230, y / 230, 3) - .5) * 80 + (fbm(x / 40, y / 40, 2) - .5) * 8;                     // the coast is never a clean curve
    let [d] = polyDist(x, y, coast); const land = inside(x, y, landPoly);
    let sd = (land ? d : -d) + wob;
    const mouth = Math.exp(-((x - 1030) ** 2 + (y - 640) ** 2) / (2 * 300 ** 2));
    const flat = 60 + 300 * mouth + 40 * fbm(x / 120 + 4, y / 120);
    let e;
    if (sd >= 0) e = HW + sd * 0.03 + 1.2 * smooth(0, 60, sd);
    else { const dd = -sd; e = HW - 6.4 * smooth(0, flat, dd) - 24 * (1 - Math.exp(-Math.max(0, dd - flat * .6) / 360)); }
    e += (fbm(x / 160 - 3, y / 160 + 7) - .5) * (sd < 0 ? 2.6 : 1.0);
    // the river: carved down to its own bed, inland and out to sea
    const [dc, tc] = polyDist(x, y, channel);
    const wch = 24 + 92 * smooth(.25, .95, tc), bed = -1.5 - 14 * smooth(.3, 1, tc);
    const g = Math.exp(-((dc / wch) ** 2));
    if (e > bed) e += (bed - e) * g;
    return e;
  }
  const E = new Float32Array(GX * GY);
  for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) E[j * GX + i] = baseHeight(i * S, j * S);
  const sampleGrid = (x, y) => { const fx = Math.min(GX - 1.001, Math.max(0, x / S)), fy = Math.min(GY - 1.001, Math.max(0, y / S));
    const i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, k = j * GX + i;
    return E[k] * (1 - u) * (1 - v) + E[k + 1] * u * (1 - v) + E[k + GX] * (1 - u) * v + E[k + GX + 1] * u * v; };
  // raise each sandbank so its crest dries at its own height
  for (const [cx, cy, a, b, ang, top] of banks) {
    const A = top - sampleGrid(cx, cy), co = Math.cos(ang * Math.PI / 180), si = Math.sin(ang * Math.PI / 180);
    for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) {
      const dx = i * S - cx, dy = j * S - cy, u = (dx * co + dy * si) / a, v = (-dx * si + dy * co) / b;
      const r2 = u * u + v * v + (fbm(i * S / 60, j * S / 60) - .5) * .5;
      if (r2 < 9) { const k = j * GX + i, g = Math.exp(-Math.pow(Math.max(0, r2), 1.6));
        E[k] += (Math.min(top, E[k] + A) - E[k]) * g; }
    }
  }

  // ---------- marching squares ----------
  function march(level) {
    const segs = []; // [keyA, pA, keyB, pB]
    const P = (i, j) => E[j * GX + i];
    const pt = (i0, j0, i1, j1) => { const a = P(i0, j0), b = P(i1, j1), t = (level - a) / (b - a);
      return [(i0 + (i1 - i0) * t) * S, (j0 + (j1 - j0) * t) * S]; };
    for (let j = 0; j < GY - 1; j++) for (let i = 0; i < GX - 1; i++) {
      const a = P(i, j) > level, b = P(i + 1, j) > level, c = P(i + 1, j + 1) > level, d = P(i, j + 1) > level;
      const idx = a << 3 | b << 2 | c << 1 | d; if (idx === 0 || idx === 15) continue;
      const T = ['h' + i + ',' + j, () => pt(i, j, i + 1, j)], R = ['v' + (i + 1) + ',' + j, () => pt(i + 1, j, i + 1, j + 1)],
        B = ['h' + i + ',' + (j + 1), () => pt(i, j + 1, i + 1, j + 1)], L = ['v' + i + ',' + j, () => pt(i, j, i, j + 1)];
      const pairs = { 1: [[L, B]], 2: [[B, R]], 3: [[L, R]], 4: [[T, R]], 5: [[T, R], [L, B]], 6: [[T, B]], 7: [[T, L]],
        8: [[T, L]], 9: [[T, B]], 10: [[T, L], [R, B]], 11: [[T, R]], 12: [[L, R]], 13: [[R, B]], 14: [[L, B]] }[idx];
      for (const [p, q] of pairs) segs.push([p[0], p[1](), q[0], q[1]()]);
    }
    return segs;
  }
  function chains(segs) {
    const byKey = new Map();
    segs.forEach((s, n) => { for (const k of [s[0], s[2]]) { if (!byKey.has(k)) byKey.set(k, []); byKey.get(k).push(n); } });
    const used = new Uint8Array(segs.length), out = [];
    const walk = (n, key) => {
      const pts = [segs[n][0] === key ? segs[n][1] : segs[n][3]];
      while (n !== undefined) {
        used[n] = 1; const s = segs[n];
        if (s[0] === key) { pts.push(s[3]); key = s[2]; } else { pts.push(s[1]); key = s[0]; }
        n = byKey.get(key).find(m => !used[m]);
      }
      return pts;
    };
    // open chains first (start at an end), then loops
    for (const [k, list] of byKey) if (list.length === 1 && !used[list[0]]) out.push({ pts: walk(list[0], k), closed: false });
    for (let n = 0; n < segs.length; n++) if (!used[n]) { const pts = walk(n, segs[n][0]); out.push({ pts, closed: true }); }
    return out;
  }
  const length = pts => { let l = 0; for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return l; };
  function resample(pts, step) {
    const out = [pts[0]]; let acc = 0;
    for (let i = 1; i < pts.length; i++) { acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc >= step) { out.push(pts[i]); acc = 0; } }
    if (out[out.length - 1] !== pts[pts.length - 1]) out.push(pts[pts.length - 1]);
    return out;
  }
  function toPath({ pts, closed }) {
    const p = resample(pts, 10), n = p.length, f = v => v.toFixed(1);
    if (n < 3) return '';
    const at = k => closed ? p[(k + n) % n] : p[Math.max(0, Math.min(n - 1, k))];
    let d = `M${f(p[0][0])} ${f(p[0][1])}`;
    const last = closed ? n : n - 1;
    for (let k = 0; k < last; k++) {
      const p0 = at(k - 1), p1 = at(k), p2 = at(k + 1), p3 = at(k + 2);
      d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
    }
    return closed ? d + 'Z' : d;
  }

  // ---------- the chart ----------
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent && parent.appendChild(n); return n; };
  const contourG = document.getElementById('contours');
  const LEVELS = [0, -2, -5, -10, -15, -20];
  const LAND = [10, 15, 20];
  const contourEls = [];
  LEVELS.forEach((lv, li) => {
    const cs = chains(march(lv)).filter(c => length(c.pts) > 70);
    for (const c of cs) {
      const d = toPath(c); if (!d) continue;
      contourEls.push(el('path', { d, class: 'contour', 'data-level': li, opacity: (.5 - li * .055).toFixed(3) }, contourG));
    }
  });
  // faint height contours on land, for texture only
  const landEls = [];
  LAND.forEach(lv => chains(march(lv)).filter(c => length(c.pts) > 120).forEach(c => {
    const d = toPath(c); if (d) landEls.push(el('path', { d, class: 'contour', opacity: .16 }, contourG));
  }));
  const coastChains = chains(march(HW)).filter(c => length(c.pts) > 70).sort((a, b) => length(b.pts) - length(a.pts));
  document.getElementById('coast').setAttribute('d', toPath(coastChains[0]));
  const banksEls = coastChains.slice(1).filter(c => length(c.pts) > 160).map(c => el('path', { d: toPath(c), class: 'coast', opacity: .5 }, document.getElementById('chart')));

  // soundings: depths below chart datum, the decimal as a subscript, as charts print them
  const soundG = document.getElementById('soundings'), soundEls = [];
  const sr = mulberry32(907);
  for (let y = 70; y < H - 20; y += 84) for (let x = 60; x < W - 20; x += 98) {
    const px = x + (sr() - .5) * 56, py = y + (sr() - .5) * 46, e = sampleGrid(px, py);
    if (e > -1.2) continue;
    if (Math.hypot(px - MOON.x, py - MOON.y) < MOON.r + 46) continue;
    if (px > 1480 && py > 820) continue;
    if (polyDist(px, py, channel)[0] < 22) continue;
    const dep = -e, t = el('text', { x: px.toFixed(1), y: py.toFixed(1), class: 'sounding' }, soundG);
    if (dep < 21) { t.textContent = Math.floor(dep); const s = el('tspan', { dy: 4 }, t); s.textContent = Math.floor((dep % 1) * 10); }
    else t.textContent = Math.round(dep);
    soundEls.push(t);
  }

  // the leading line into the river mouth, and the channel buoys
  const LEAD = [[1990, 412], [1046, 620]];
  document.getElementById('lead').setAttribute('d', `M${LEAD[0][0]} ${LEAD[0][1]} L${LEAD[1][0]} ${LEAD[1][1]}`);
  const buoyG = document.getElementById('buoys'), buoyEls = [];
  // pairs of buoys either side of the leading line, closing in towards the mouth
  {
    const [[sx, sy], [ex, ey]] = LEAD, l = Math.hypot(ex - sx, ey - sy), nx = -(ey - sy) / l, ny = (ex - sx) / l;
    [[.34, 40], [.56, 34], [.76, 28]].forEach(([t, w]) => [-1, 1].forEach(side => {
      const x = sx + (ex - sx) * t + nx * w * side, y = sy + (ey - sy) * t + ny * w * side;
      const g = el('g', { class: 'buoy', transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` }, buoyG);
      el('circle', { class: 'r', r: 10 }, g); el('circle', { class: 'b', r: side > 0 ? 4.5 : 3.2 }, g); buoyEls.push(g);
    }));
  }

  // neat line (the chart border) and its graduated scale
  const neat = document.getElementById('neatlines'), ticks = document.getElementById('ticks');
  const M = 44, neatEls = [
    el('path', { d: `M${M} ${M} H${W - M}` }, neat), el('path', { d: `M${W - M} ${M} V${H - M}` }, neat),
    el('path', { d: `M${W - M} ${H - M} H${M}` }, neat), el('path', { d: `M${M} ${H - M} V${M}` }, neat)];
  const tickEls = [];
  for (let x = M + 60; x < W - M; x += 60) { tickEls.push(el('path', { d: `M${x} ${M} v${x % 300 < 60 ? 12 : 6}` }, ticks)); tickEls.push(el('path', { d: `M${x} ${H - M} v-${x % 300 < 60 ? 12 : 6}` }, ticks)); }
  for (let y = M + 60; y < H - M; y += 60) { tickEls.push(el('path', { d: `M${M} ${y} h${y % 300 < 60 ? 12 : 6}` }, ticks)); tickEls.push(el('path', { d: `M${W - M} ${y} h-${y % 300 < 60 ? 12 : 6}` }, ticks)); }

  // ---------- land: painted once ----------
  {
    const c = document.getElementById('land'), g = c.getContext('2d');
    const small = new OffscreenCanvas(GX, GY), sg = small.getContext('2d'), img = sg.createImageData(GX, GY);
    for (let k = 0; k < GX * GY; k++) {
      const e = E[k]; let r, gg, b;
      if (e > HW) { r = 27; gg = 26; b = 23; }                                  // land above high water
      else if (e > 0) { const t = e / HW; r = 58 - 22 * t; gg = 50 - 18 * t; b = 39 - 13 * t; } // drying sand and mud
      else { r = 18; gg = 20; b = 20; }
      img.data.set([r, gg, b, 255], k * 4);
    }
    sg.putImageData(img, 0, 0);
    g.imageSmoothingQuality = 'high'; g.drawImage(small, 0, 0, W, H);
    // stipple: denser towards the shore, as on engraved charts
    const st = mulberry32(77);
    for (let n = 0; n < 60000; n++) {
      const x = st() * W, y = st() * H, e = sampleGrid(x, y);
      if (e > HW) { if (st() > Math.exp(-(e - HW) / 1.1) * .9 + .06) continue; g.fillStyle = 'rgba(236,235,232,.10)'; }
      else if (e > LW) { if (st() > .7) continue; g.fillStyle = 'rgba(226,204,166,.16)'; }
      else continue;
      g.fillRect(x, y, 1.4, 1.4);
    }
  }

  // ---------- water: repainted from the tide level ----------
  const wc = document.getElementById('water'), wg = wc.getContext('2d');
  const wsmall = new OffscreenCanvas(GX, GY), wsg = wsmall.getContext('2d'), wimg = wsg.createImageData(GX, GY);
  const moonDist = new Float32Array(GX * GY);
  for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) moonDist[j * GX + i] = Math.hypot(i * S - MOON.x, (j * S - MOON.y) * 1.25);
  const tide = { level: HW, x: 0, minutes: 624, moon: 0 };
  function paintWater() {
    const L = tide.level, d = wimg.data, glow = tide.moon;
    for (let k = 0; k < GX * GY; k++) {
      const depth = L - E[k], a = Math.min(1, Math.max(0, depth / .16));
      if (a <= 0) { d[k * 4 + 3] = 0; continue; }
      const t = Math.min(1, depth / 16), sh = Math.exp(-depth / 1.4);
      const lit = glow * .9 * Math.exp(-moonDist[k] / 520);
      d[k * 4] = 15 + 12 * (1 - t) + 8 * sh + 36 * lit;
      d[k * 4 + 1] = 18 + 13 * (1 - t) + 9 * sh + 35 * lit;
      d[k * 4 + 2] = 20 + 12 * (1 - t) + 7 * sh + 32 * lit;
      d[k * 4 + 3] = a * 255;
    }
    wsg.putImageData(wimg, 0, 0);
    wg.clearRect(0, 0, W, H); wg.imageSmoothingQuality = 'high'; wg.drawImage(wsmall, 0, 0, W, H);
    // the waterline, the one line on the chart that moves
    wg.beginPath();
    for (const s of march(L)) { wg.moveTo(s[1][0], s[1][1]); wg.lineTo(s[3][0], s[3][1]); }
    wg.lineWidth = 1.3; wg.lineCap = 'round'; wg.strokeStyle = `rgba(236,235,232,${.34 + .3 * glow})`; wg.stroke();
  }

  // ---------- moon glitter: short horizontal glints on the water under the moon ----------
  const glc = document.getElementById('glint'), glg = glc.getContext('2d');
  const glints = []; { const r = mulberry32(4242);
    for (let n = 0; n < 1400; n++) { const y = 372 + Math.pow(r(), .8) * 440, spread = 34 + (y - 372) * .16;
      const gx = (r() + r() + r() - 1.5) / 1.5; glints.push({ x: MOON.x + gx * spread * 1.9, y, w: 2 + r() * 9 * (1 - Math.abs(gx) * .6),
        ph: r() * Math.PI * 2, sp: 2.5 + r() * 5, core: 1 - Math.abs(gx) }); } }
  function paintGlints(t) {
    glg.clearRect(0, 0, W, H); const m = tide.moon; if (m <= .01) return;
    for (const g of glints) {
      if (sampleGrid(g.x, g.y) > tide.level - .25) continue;            // only on open water
      const tw = Math.pow(Math.max(0, Math.sin(g.ph + t * g.sp)), 8);
      const a = m * m * tw * (.25 + .75 * g.core); if (a < .02) continue;
      glg.fillStyle = `rgba(239,233,220,${a.toFixed(3)})`; glg.fillRect(g.x - g.w / 2, g.y, g.w, 1.3);
    }
  }

  // ---------- the tide readout ----------
  const curve = []; for (let k = 0; k <= 60; k++) { const p = k / 60; curve.push([p * 300, 8 + 62 * (1 - Math.cos(Math.PI * p)) / 2]); }
  document.getElementById('tidecurve').setAttribute('d', 'M' + curve.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L'));
  const clockEl = document.getElementById('clock'), heightEl = document.getElementById('height'), dot = document.getElementById('tidedot');
  const snap = gsap.utils.snap(0.1), pad = n => String(n).padStart(2, '0');
  function paintReadout() {
    const m = Math.round(tide.minutes); clockEl.textContent = `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
    heightEl.textContent = snap(tide.level).toFixed(1);
    const y = gsap.utils.mapRange(HW, LW, 8, 70, tide.level);
    dot.setAttribute('cx', (tide.x * 300).toFixed(2)); dot.setAttribute('cy', y.toFixed(2));
  }

  // ---------- the moon's phases ----------
  const phase = (rx, sweep) => { const { x, y, r } = MOON;
    return `M${x} ${y - r} A${r} ${r} 0 0 1 ${x} ${y + r} A${rx} ${r} 0 0 ${sweep} ${x} ${y - r}Z`; };
  document.getElementById('phase-crescent').setAttribute('d', phase(MOON.r * .8, 0));
  document.getElementById('phase-full').setAttribute('d', phase(MOON.r, 1));
  document.getElementById('moon').setAttribute('d', phase(MOON.r * .8, 0));
  document.getElementById('glow').setAttribute('d', phase(MOON.r * .8, 0));

  // ---------- grain ----------
  const gc = document.getElementById('grain'), gg2 = gc.getContext('2d'), tiles = [];
  { const gr = mulberry32(3);
    for (let n = 0; n < 6; n++) { const im = gg2.createImageData(960, 540);
      for (let k = 0; k < 960 * 540; k++) { const v = 128 + (gr() + gr() + gr() - 1.5) * 70; im.data[k * 4] = im.data[k * 4 + 1] = im.data[k * 4 + 2] = v; im.data[k * 4 + 3] = 255; }
      tiles.push(im); } }
  let lastTile = -1;
  // v2: the grain is a third as strong (opacity .16, was .5) and changes every 4th frame (7.5 Hz, was every frame),
  // so the encoder can spend its bits on the 1 px chart lines and the title instead of on noise.
  const GRAIN_HOLD = 4;
  const paintGrain = f => { const g = Math.floor(f / GRAIN_HOLD), n = (g * 7 + (g >> 1)) % tiles.length; if (n !== lastTile) { gg2.putImageData(tiles[n], 0, 0); lastTile = n; } };

  // ---------- the timeline ----------
  async function build() {
    await document.fonts.ready;
    await Promise.all(["300 212px 'Fraunces Variable'", "italic 300 212px 'Fraunces Variable'", "300 17px 'Martian Mono'", "400 17px 'Martian Mono'"].map(f => document.fonts.load(f)));

    const title = SplitText.create('#name', { type: 'chars,lines', mask: 'lines', charsClass: 'ch' });
    // Lock each letter's box to its final (weight 300) advance, so the weight tween (150 -> 300) only thickens
    // the strokes around each letter's centre and never moves its neighbours (unlocked, the line grew 34 px
    // and the r slid 29 px right while rising).
    for (const c of title.chars) { c.style.width = c.getBoundingClientRect().width + 'px'; c.style.textAlign = 'center'; }
    // The line mask is as wide as the advances, but the italic r overhangs its advance by 11 px (ink to 948 px,
    // mask edge at 936.6 px), so the mask clipped its terminal. Widen the mask on the right only; the negative
    // margin keeps the layout. The mask still clips at the bottom, where the letters rise from.
    for (const m of title.masks) { m.style.paddingRight = '0.2em'; m.style.marginRight = '-0.2em'; }
    const credit = SplitText.create('#credit', { type: 'words' });
    const order = (els, key) => [...els].sort((a, b) => key(a) - key(b));

    const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.out', duration: 1 } });
    tl.addLabel('chart', 0).addLabel('ebb', 2.2).addLabel('title', 6.0).addLabel('credit', 7.4);

    // camera: one slow pull back across the whole film
    tl.fromTo('#cam', { scale: 1.085, x: 26, y: 14 }, { scale: 1, x: 0, y: 0, duration: 10.5, ease: 'sine.out' }, 0);

    // 1. the chart draws itself
    const chart = gsap.timeline({ defaults: { ease: 'power2.inOut' } });
    chart.fromTo(neatEls, { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.1, stagger: .06 }, 0)
      .from(tickEls, { autoAlpha: 0, duration: .5, stagger: { amount: .7, from: 'edges' }, ease: 'none' }, .25)
      .from('#ground', { autoAlpha: 0, duration: 1.2, ease: 'sine.inOut' }, 0)
      .fromTo('#coast', { drawSVG: '50% 50%' }, { drawSVG: '0% 100%', duration: 1.5, ease: 'power3.out' }, .05)
      .fromTo(landEls, { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.6, stagger: .1, ease: 'power2.inOut' }, .35)
      .fromTo(banksEls, { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.1, stagger: .05 }, .9)
      .fromTo(order(contourEls, n => +n.dataset.level * 1000 + n.getBBox().x / 10), { drawSVG: '50% 50%' },
        { drawSVG: '0% 100%', duration: 1.3, ease: 'power2.out', stagger: { amount: 1.1 } }, .45)
            .from(order(soundEls, n => +n.getAttribute('x') + .4 * +n.getAttribute('y')), { autoAlpha: 0, y: 5, duration: .6, stagger: { amount: 1.2 } }, .85)
      .fromTo('#lead', { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.4, ease: 'power3.inOut' }, 1.25)
      .from(buoyEls, { autoAlpha: 0, scale: .2, svgOrigin: '0 0', transformOrigin: '50% 50%', duration: .7, ease: 'power3.out', stagger: .08 }, 1.55)
      .fromTo('#limb', { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.2, ease: 'power2.inOut' }, 1.0)
      .to('#earthshine', { opacity: 1, duration: 1 }, 1.3)
      .from('#moon', { autoAlpha: 0, duration: .8, ease: 'sine.out' }, 1.6)
      .from('#readout .lbl, #readout .vals', { autoAlpha: 0, y: 10, duration: .8, stagger: .1, ease: 'power3.out' }, 1.4)
      .fromTo('#curve .axis', { drawSVG: '0%' }, { drawSVG: '100%', duration: .9 }, 1.55)
      .fromTo('#tidecurve', { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.0 }, 1.65)
      .from('#tidedot', { autoAlpha: 0, duration: .4 }, 2.0);
    tl.add(chart, 'chart');

    // 2. the ebb: tide level on a sine curve (a real tide is close to one), clock and dot linear in time
    const ebb = gsap.timeline({ onUpdate: () => { paintWater(); paintReadout(); } });
    ebb.to(tide, { level: LW, duration: 4.6, ease: 'sine.inOut' }, 0)
      .to(tide, { x: 1, minutes: 997, duration: 4.6, ease: 'none' }, 0)
      .to('#moon', { morphSVG: { shape: '#phase-full', type: 'linear' }, duration: 4.4, ease: 'sine.inOut' }, .1)
      .to('#glow', { morphSVG: '#phase-full', duration: 4.4, ease: 'sine.inOut' }, .1)
      .fromTo('#glow', { opacity: .06 }, { opacity: .5, duration: 4.4, ease: 'sine.in' }, .1)
      .to(tide, { moon: 1, duration: 4.4, ease: 'sine.in' }, .1)
      .to('#moonlight', { opacity: 1, duration: 4.4, ease: 'sine.in' }, .1)
      .to('#earthshine', { opacity: 0, duration: 2.8 }, 1.8);
    tl.add(ebb, 'ebb');

    // 3. the title rises out of its line mask, letter by letter; the weight settles as it lands
    tl.to('#shade', { opacity: 1, duration: 1.6, ease: 'sine.inOut' }, 'title-=0.3')
      .fromTo(title.chars, { yPercent: 108, '--w': 150 }, { yPercent: 0, '--w': 300, duration: 1.35, ease: 'power4.out', stagger: .06 }, 'title')
      .fromTo('#rule path', { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.3, ease: 'power3.inOut' }, 'title+=0.75')
      .from(credit.words, { autoAlpha: 0, yPercent: 60, duration: .9, ease: 'power3.out', stagger: .07 }, 'credit')
      .to('#dip', { autoAlpha: 1, duration: .45, ease: 'sine.in' }, 10.05);

    paintWater(); paintReadout();
    window.__tl = tl;
    window.__duration = 10.5;
    window.__frame = t => { tl.time(t, false); paintGlints(t); paintGrain(Math.round(t * 30)); };
    window.__frame(0);
    window.__ready = true;
    if (!location.search.includes('film')) { tl.play(); gsap.ticker.add(() => { paintGlints(tl.time()); paintGrain(Math.round(tl.time() * 30)); }); }
  }
  build();
})();
