(() => {
const RIGHT = [4, 3, 6, 9, 0], WRONG = [8, 0, 2, 4, 6];
const X0 = 330, PX = [432, 592, 752, 912, 1072], W = 104, Y = 378, BASE = 68, STEP = 7.5, FLOOR = Y + 149, BLANK = Y + 64, BLADE_B = Y + 172, DRV = 80, CAP = Y - 206, LEN = 826;
const len = RIGHT.map((d) => BASE + d * STEP);
const U = PX.map((x) => x - X0);
const cutY = (code, i) => Y + BASE + code[i] * STEP;
const surface = (code, u) => {
  if (u > LEN) return 1e4;
  let y = BLANK;
  for (let i = 0; i < 5; i++) y = Math.max(y, cutY(code, i) - Math.max(0, Math.abs(u - U[i]) - 20) * .68);
  return Math.max(y, BLANK + Math.max(0, u - (LEN - 74)) * 1.15);
};
const pinY = (code, kx, i) => {
  let y = FLOOR;
  const u = PX[i] - kx;
  if (u - 60 < LEN) for (let d = -W / 2; d <= W / 2; d += 2) y = Math.min(y, surface(code, u + d) + Math.max(0, Math.abs(d) - 15) * .74);
  return y;
};
const keyPath = (code) => {
  let d = `M-26 ${BLADE_B}L-26 ${BLANK - 20}L0 ${BLANK - 20}L0 ${BLANK}`;
  for (let u = 2; u <= LEN; u += 2) { const y = Math.min(surface(code, u), BLADE_B); d += `L${u} ${y.toFixed(1)}`; if (y >= BLADE_B - 8) break; }
  return `${d}L${LEN - 14} ${BLADE_B}Z`;
};
const edgePath = (code) => { let d = `M0 ${BLANK}`; for (let u = 2; u <= LEN - 12; u += 2) if (surface(code, u) < BLADE_B - 6) d += `L${u} ${surface(code, u).toFixed(1)}`; return d; };
const BC = Y + 112;
const bow = (kind) => kind
  ? `M-26 ${BC - 44}C-46 ${BC - 60} -52 ${BC - 92} -96 ${BC - 98}C-150 ${BC - 106} -176 ${BC - 82} -196 ${BC - 62}C-250 ${BC - 62} -272 ${BC - 30} -272 ${BC}C-272 ${BC + 30} -250 ${BC + 62} -196 ${BC + 62}C-176 ${BC + 82} -150 ${BC + 106} -96 ${BC + 98}C-52 ${BC + 92} -46 ${BC + 74} -26 ${BC + 58}ZM-226 ${BC}a24 24 0 1 0 48 0a24 24 0 1 0 -48 0Z`
  : `M-26 ${BC - 44}L-58 ${BC - 88}L-206 ${BC - 88}L-250 ${BC - 44}L-250 ${BC + 44}L-206 ${BC + 88}L-58 ${BC + 88}L-26 ${BC + 58}ZM-222 ${BC - 24}h30v48h-30Z`;
const keySvg = (code, kind) => {
  const m = kind ? 'nick' : 'iron';
  return `<g class="key"><path d="${bow(kind)}" fill="url(#${m})" fill-rule="evenodd"/><path d="${keyPath(code)}" fill="url(#${m}B)"/>
  <path d="${bow(kind)}${keyPath(code)}" fill-rule="evenodd" filter="url(#brush)" opacity=".5"/>
  <path d="${bow(kind)}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.6"/>
  <path d="M-20 ${BLADE_B - 44}H${LEN - 60}l18 8H-20Z" fill="#000" opacity=".34"/><path d="M-20 ${BLADE_B - 35.4}H${LEN - 42}" stroke="#fff" stroke-opacity=".45" stroke-width="1.4"/>
  <path d="M-20 ${BLADE_B - 22}H${LEN - 30}l12 6H-20Z" fill="#000" opacity=".26"/><path d="M-20 ${BLADE_B - 15.4}H${LEN - 18}" stroke="#fff" stroke-opacity=".3" stroke-width="1.2"/>
  <path d="${edgePath(code)}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="9" transform="translate(0 5)"/>
  <path d="${edgePath(code)}" fill="none" stroke="#fffdf2" stroke-width="3"/>
  ${code.map((d, i) => `<path d="${G[d]}" transform="translate(${-148 + i * 21} ${BC + 11}) scale(.29)" fill="#1b1d1a" fill-opacity=".85"/>`).join('')}</g>`;
};
const L = 'OPENS', G = /*LETTERS*/{};
const cone = (W / 2 - 15) * .74;
const pin = (i) => {
  const h = W / 2 - 1, l = len[i];
  return `<g class="kp" data-i="${i}"><path d="M${-h} 1.5H${h}V${l - cone}L15 ${l}H-15L${-h} ${l - cone}Z" fill="url(#copper)"/><path d="M${-h} ${l - cone}L-15 ${l}H15L${h} ${l - cone}Z" fill="#2a0f05" opacity=".38"/><path d="M${-h} 3H${h}" stroke="#ffe2c4" stroke-width="2.4" stroke-opacity=".8"/>
  <g clip-path="url(#lowHalf)"><path d="${G[L[i]]}" fill="#ffdcb8" fill-opacity=".6" transform="translate(0 41)"/><path d="${G[L[i]]}" fill="#200c05" transform="translate(0 39)"/></g></g>`;
};
const driver = (i) => {
  const h = W / 2 - 1;
  return `<g class="dp" data-i="${i}"><path d="M${-h + 6} ${-DRV}H${h - 6}L${h} ${-DRV + 6}V-1.5H${-h}V${-DRV + 6}Z" fill="url(#steel)"/><path d="M${-h + 6} ${-DRV + 1}H${h - 6}" stroke="#fff" stroke-opacity=".7" stroke-width="2"/><path d="M${-h} -3H${h}" stroke="#000" stroke-opacity=".4" stroke-width="3"/>
  <g clip-path="url(#topHalf)"><path d="${G[L[i]]}" fill="#fff" fill-opacity=".6" transform="translate(0 41)"/><path d="${G[L[i]]}" fill="#161a1a" transform="translate(0 39)"/></g></g>`;
};
const grad = (id, stops, v) => `<linearGradient id="${id}" x1="0" y1="0" x2="${v ? 0 : 1}" y2="${v ? 1 : 0}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const T = Y - 232, B = Y + 208, X1 = 1204, PB = Y + 182;
const holes = PX.map((x) => `<rect x="${x - W / 2 - 3}" y="${CAP}" width="${W + 6}" height="${Y - CAP}" fill="url(#bore)"/><path d="M${x - W / 2 - 3} ${CAP}H${x + W / 2 + 3}" stroke="#000" stroke-width="5"/><path d="M${x + W / 2 + 4} ${CAP}V${Y}" stroke="#ffeaa8" stroke-opacity=".75" stroke-width="1.6"/>`).join('');
const low = PX.map((x) => `<rect x="${x - W / 2 - 3}" y="${Y}" width="${W + 6}" height="${PB - Y - 34}" fill="url(#bore)"/><path d="M${x + W / 2 + 4} ${Y}V${BLANK - 14}" stroke="#ffeaa8" stroke-opacity=".6" stroke-width="1.6"/>`).join('');
const svg = document.querySelector('svg.lock');
svg.innerHTML = `<defs>
${grad('brass', [[0, '#f0cf7c'], [.16, '#c8983f'], [.5, '#a87726'], [.8, '#7f5517'], [1, '#573809']], 1)}
${grad('brassP', [[0, '#d7a64b'], [.3, '#b98532'], [.75, '#8a5d1b'], [1, '#5e3d0d']], 1)}
${grad('barrel', [[0, '#6b450f'], [.25, '#d9a94c'], [.42, '#fff0b8'], [.6, '#bf8a34'], [1, '#3d2606']], 1)}
${grad('cap', [[0, '#5b3b0d'], [.2, '#e9c266'], [.45, '#fff1c0'], [.7, '#b98230'], [1, '#6a430f']])}
${grad('steel', [[0, '#4e5856'], [.13, '#aab5b1'], [.3, '#f6f9f5'], [.52, '#c3ccc8'], [.8, '#7d8885'], [.93, '#a3aeab'], [1, '#4a5452']])}
${grad('copper', [[0, '#6d2c12'], [.13, '#c8683a'], [.3, '#ffc79b'], [.52, '#e08a56'], [.8, '#a14a22'], [.93, '#cf7646'], [1, '#5f240d']])}
${grad('bore', [[0, '#0a0703'], [.2, '#22170a'], [.5, '#3a2810'], [.8, '#1d1307'], [1, '#080502']])}
${grad('nick', [[0, '#f4f4ea'], [.35, '#c9cdc4'], [.62, '#929a93'], [1, '#666f69']], 1)}
${grad('nickB', [[0, '#fbfbf2'], [.3, '#d3d7ce'], [1, '#858e87']], 1)}
${grad('iron', [[0, '#9ba6a4'], [.4, '#6d7977'], [1, '#3c4645']], 1)}
${grad('ironB', [[0, '#a7b2b0'], [.4, '#79858a'], [1, '#475152']], 1)}
${grad('coil', [[0, '#59625f'], [.3, '#f2f6f2'], [.6, '#aeb8b4'], [1, '#4b5452']])}
${grad('beam', [[0, '#fff4d0'], [1, '#ffe3a0']])}
<radialGradient id="room" cx=".58" cy=".48" r=".62"><stop offset="0" stop-color="#1d4437"/><stop offset=".55" stop-color="#123028"/><stop offset="1" stop-color="#0c1f19"/></radialGradient>
<filter id="brush" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".006 .55" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.5 -.62"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="cast" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".42" numOctaves="4" seed="9"/><feDiffuseLighting surfaceScale="1.1" lighting-color="#fff"><feDistantLight azimuth="235" elevation="55"/></feDiffuseLighting><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="soft" x="-.1" y="-6" width="1.2" height="13"><feGaussianBlur stdDeviation="9"/></filter><filter id="softer" x="-.1" y="-14" width="1.2" height="29"><feGaussianBlur stdDeviation="30"/></filter><filter id="shade" x="-.1" y="-.1" width="1.2" height="1.4"><feGaussianBlur stdDeviation="16"/></filter>
<pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V9" stroke="#3a2404" stroke-opacity=".5" stroke-width="1.7"/><path d="M1.6 0V9" stroke="#ffe9a6" stroke-opacity=".3" stroke-width="1"/></pattern>
<pattern id="hatchP" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><path d="M0 0V9" stroke="#3a2404" stroke-opacity=".5" stroke-width="1.7"/><path d="M1.6 0V9" stroke="#ffe9a6" stroke-opacity=".26" stroke-width="1"/></pattern>
<clipPath id="topHalf"><rect x="-60" y="-90" width="120" height="88.6"/></clipPath><clipPath id="lowHalf"><rect x="-60" y="1.6" width="120" height="90"/></clipPath>
<clipPath id="inLock"><rect x="0" y="0" width="${X1 - 12}" height="720"/></clipPath>
</defs>
<rect x="-1400" y="-800" width="4080" height="2320" fill="url(#room)"/>
<rect x="${X0}" y="${T + 34}" width="${X1 - X0 + 14}" height="${B - T}" fill="#000" opacity=".55" filter="url(#shade)"/>
<g><rect x="${X0}" y="${T}" width="${X1 - X0}" height="${B - T}" rx="9" fill="url(#brass)"/>
<rect x="${X0}" y="${T}" width="${X1 - X0}" height="${B - T}" rx="9" fill="url(#hatch)"/>
<rect x="${X0}" y="${T}" width="${X1 - X0}" height="${B - T}" rx="9" filter="url(#cast)" style="mix-blend-mode:multiply" opacity=".55"/>
<rect x="${X0}" y="${T + 1}" width="${X1 - X0 - 1}" height="${B - T - 2}" rx="8" fill="none" stroke="#fff0bd" stroke-opacity=".6" stroke-width="1.6"/></g>
<rect x="${X0 - 26}" y="${BLANK - 30}" width="28" height="${BLADE_B - BLANK + 44}" fill="#1a1006"/>${holes}<g class="springs"></g>
<rect x="${X0}" y="${Y}" width="${X1 - X0 - 12}" height="${PB - Y}" fill="url(#barrel)"/>
<g class="plug"><rect x="${X0}" y="${Y}" width="${X1 - X0 - 12}" height="${PB - Y}" fill="url(#brassP)"/><rect x="${X0}" y="${Y}" width="${X1 - X0 - 12}" height="${PB - Y}" fill="url(#hatchP)"/><rect x="${X0}" y="${Y}" width="${X1 - X0 - 12}" height="${PB - Y}" filter="url(#cast)" style="mix-blend-mode:multiply" opacity=".5"/>
<rect x="${X0}" y="${BLANK - 14}" width="${LEN + 26}" height="${BLADE_B - BLANK + 18}" fill="#120b04"/>${low}
<path d="M${X0} ${BLADE_B + 5}H${X0 + LEN + 26}" stroke="#ffe9a6" stroke-opacity=".7" stroke-width="1.6"/>
<g class="keys" clip-path="url(#inLock)"><g class="wrong">${keySvg(WRONG, 0)}</g><g class="right">${keySvg(RIGHT, 1)}</g></g>
<g class="kps">${PX.map((_, i) => pin(i)).join('')}</g></g>
<g class="dps">${PX.map((_, i) => driver(i)).join('')}</g>
<path d="M${X0} ${Y}H${X1 - 12}" stroke="#120a02" stroke-width="3.4" class="gap"/>
<g class="gapmask"></g>
<g class="light"><rect class="b3" x="${X0}" y="${Y - 7}" height="14" fill="#ffcf6b" filter="url(#softer)" opacity=".75"/><rect class="b2" x="${X0}" y="${Y - 4}" height="8" fill="#ffd98a" filter="url(#soft)"/><rect class="b1" x="${X0}" y="${Y - 2}" height="4" fill="#fffbe9"/></g>
<path class="front" d="M${X0 - 22} ${T - 12}h24a6 6 0 0 1 6 6V${BLANK - 26}H${X0 - 28}V${T - 6}a6 6 0 0 1 6 -6Z M${X0 - 28} ${BLADE_B + 10}H${X0 + 8}V${B + 6}a6 6 0 0 1 -6 6h-24a6 6 0 0 1 -6 -6Z" fill="url(#cap)"/>`;
const q = (s) => svg.querySelector(s);
const el = { springs: q('.springs'), plug: q('.plug'), wrong: q('.wrong'), right: q('.right'), kp: [...svg.querySelectorAll('.kp')], dp: [...svg.querySelectorAll('.dp')], b: ['.b1', '.b2', '.b3'].map(q), light: q('.light') };
const spring = (x, y0, y1) => {
  const n = 6, p = (y1 - y0 - 8) / n, r = W / 2 - 12; let back = '', front = '';
  for (let k = 0; k < n; k++) { const y = y0 + 4 + k * p; front += `M${x - r} ${(y + p * .1).toFixed(1)}Q${x} ${(y + p * .1 + 9).toFixed(1)} ${x + r} ${(y + p * .5).toFixed(1)}`; back += `M${x + r} ${(y + p * .5).toFixed(1)}Q${x} ${(y + p * .8 - 5).toFixed(1)} ${x - r} ${(y + p * 1.1).toFixed(1)}`; }
  return `<path d="${back}" fill="none" stroke="#4a5350" stroke-width="7" stroke-linecap="round"/><path d="${front}" fill="none" stroke="#111" stroke-opacity=".6" stroke-width="11" stroke-linecap="round" transform="translate(0 2)"/><path d="${front}" fill="none" stroke="url(#coil)" stroke-width="8" stroke-linecap="round"/><path d="${front}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.6" transform="translate(0 -1.8)"/>`;
};
const OUT = X0 - LEN - 70;
const st = { kx: X0, which: 1, beam: 1, turn: 0 };
const draw = () => {
  const code = st.which ? RIGHT : WRONG; let sp = '';
  for (let i = 0; i < 5; i++) {
    const s = pinY(code, st.kx, i) - len[i];
    el.kp[i].setAttribute('transform', `translate(${PX[i]} ${s.toFixed(2)})`);
    el.dp[i].setAttribute('transform', `translate(${PX[i]} ${s.toFixed(2)})`);
    sp += spring(PX[i], CAP + 2, s - DRV);
  }
  el.springs.innerHTML = sp;
  el.right.style.display = st.which ? '' : 'none'; el.wrong.style.display = st.which ? 'none' : '';
  (st.which ? el.right : el.wrong).setAttribute('transform', `translate(${st.kx.toFixed(2)} 0)`);
  const c = Math.cos(st.turn * Math.PI / 2), m = (Y + PB) / 2;
  el.plug.setAttribute('transform', `translate(0 ${m}) scale(1 ${Math.max(.001, c).toFixed(4)}) translate(0 ${-m})`);
  el.plug.style.filter = st.turn ? `brightness(${(.45 + .55 * c).toFixed(3)})` : '';
  const w = (X1 - 12 - X0) * st.beam;
  el.b.forEach((r) => r.setAttribute('width', w.toFixed(1))); el.light.style.opacity = Math.min(1, st.beam * 6);
};
const ease = (x) => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2, out3 = (x) => 1 - (1 - x) ** 3, lin = (x) => x, glide = (x) => 1 - (1 - x) ** 2.2 * (1 - x * .2);
let run = 0;
const tween = (id, key, to, ms, e = ease) => new Promise((ok) => {
  const from = st[key], t0 = performance.now();
  const f = (t) => { if (id !== run) return; const k = Math.min(1, Math.max(0, (t - t0) / ms)); st[key] = from + (to - from) * e(k); draw(); k < 1 ? requestAnimationFrame(f) : ok(); };
  requestAnimationFrame(f);
});
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fig = document.getElementById('lock'), gate = document.querySelector('.gate'), caps = [...fig.querySelectorAll('.ve-cap li')], turn = fig.querySelector('.turn');
let last = 2;
async function go(step) {
  if (step === last) return; last = step; const id = ++run;
  turn.disabled = step !== 2;
  const want = step === 1 ? 0 : 1;
  if (still) { Object.assign(st, { which: want, kx: step ? X0 : OUT, beam: step === 2 ? 1 : 0, turn: 0 }); draw(); return; }
  tween(id, 'beam', 0, 130, lin);
  if (st.kx > OUT + 5) await tween(id, 'kx', OUT, step === 0 ? 1050 : 620, (x) => x ** 2 * (2.4 - 1.4 * x));
  if (id !== run) return;
  st.which = want;
  if (step) {
    await tween(id, 'kx', X0, step === 2 ? 1250 : 1000, glide);
    if (id !== run) return;
    if (step === 2) await tween(id, 'beam', 1, 380, out3);
    else for (const a of [.075, 0, .06, 0]) await tween(id, 'turn', a, 95, lin);
  }
}
fig.addEventListener('ve:step', () => go(caps.findIndex((c) => !c.hidden)));

const cv = document.querySelector('.field canvas'), g = cv.getContext('2d'), COLS = 250, ROWS = 400, HIT = 43690;
const GLINT = Uint8Array.from({ length: COLS * ROWS }, (_, n) => { let x = Math.imul(n ^ (n >>> 9) ^ 0x5bd1e995, 0x85ebca6b); x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35); return ((x ^ (x >>> 16)) >>> 5) & 3; });
const view = { z: 0, flash: 0, q: 1 };
const rest = () => { Object.assign(view, { z: 1, q: 1, flash: 0, mute: true, rest: null }); field(); const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); Object.assign(view, { z: 0, mute: false, rest: c }); field(); };
function field() {
  const dpr = Math.max(1, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
  if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#0c1f19'; g.fillRect(0, 0, w, h);
  const cw1 = w / COLS, asp = (w / COLS) / (h / ROWS), z = Math.exp(Math.log(86) * (1 - view.z)), cw = cw1 * z, ch = cw / asp;
  const hc = HIT % COLS, hr = (HIT / COLS) | 0, k = (z - 1) / 85;
  const hx = (hc + .5) * cw1 * (1 - k) + w * .6 * k, hy = (hr + .5) * h / ROWS * (1 - k) + h * .53 * k;
  const ox = hx - (hc + .5) * cw, oy = hy - (hr + .5) * ch;
  const c0 = Math.max(0, Math.floor(-ox / cw)), c1 = Math.min(COLS, Math.ceil((w - ox) / cw)), r0 = Math.max(0, Math.floor(-oy / ch)), r1 = Math.min(ROWS, Math.ceil((h - oy) / ch));
  const s = cw / 100, rich = cw > 26;
  const shape = (n, x, y) => {
    const d = [n / 1e4 | 0, (n / 1e3 | 0) % 10, (n / 100 | 0) % 10, (n / 10 | 0) % 10, n % 10];
    const X = (a) => x + a * s, Yy = (a) => y + a * s;
    g.moveTo(X(30), Yy(24)); g.lineTo(X(30), Yy(9.5));
    for (let i = 0; i < 5; i++) { const a = 36 + i * 11, yy = 10.5 + d[i] * .95; g.lineTo(X(a - 2), Yy(yy)); g.lineTo(X(a + 2), Yy(yy)); if (rich) g.lineTo(X(a + 5.5), Yy(Math.max(9.5, Math.min(yy, 10.5 + (d[i + 1] ?? 0) * .95) - 3))); }
    g.lineTo(X(92), Yy(18)); g.lineTo(X(88), Yy(24)); g.closePath();
    if (rich) { g.moveTo(X(30.5), Yy(17)); g.arc(X(18), Yy(17), 12.5 * s, 0, 7); g.moveTo(X(16.6), Yy(17)); g.arc(X(13), Yy(17), 3.6 * s, 0, 7, true); } else g.rect(X(7), Yy(6), 20 * s, 20 * s);
  };
  const metal = cw > 60, tone = (y, a, m, b) => { const q = g.createLinearGradient(0, y + 4 * s, 0, y + 30 * s); q.addColorStop(0, a); q.addColorStop(.5, m); q.addColorStop(1, b); return q; };
  // far away, keys catch the light a little differently from one another
  const amp = Math.min(1, (60 - cw) / 45), dust = (r, y) => { for (let k = 0; k < 4; k++) { const v = 1 + amp * [-.4, 0, .3, .72][k]; g.fillStyle = `rgb(${131 * v | 0},${167 * v | 0},${148 * v | 0})`; g.beginPath(); for (let c = c0; c < c1; c++) { const n = r * COLS + c; if (n !== HIT && GLINT[n] === k) shape(n, ox + c * cw, y); } g.fill(rich ? 'evenodd' : 'nonzero'); } };
  for (let r = r0; r < r1; r++) { const y = oy + r * ch; g.fillStyle = metal ? tone(y, '#c3d2c4', '#7f988b', '#3d5a4e') : '#83a794'; g.beginPath(); if (!metal) { dust(r, y); continue; } for (let c = c0; c < c1; c++) { const n = r * COLS + c; if (n !== HIT) shape(n, ox + c * cw, oy + r * ch); } g.fill(rich ? 'evenodd' : 'nonzero'); if (metal) { g.strokeStyle = `rgba(240,246,234,${Math.min(.55, (cw - 60) / 260)})`; g.lineWidth = Math.max(.6, s * .28); g.stroke(); } }
  // a fast zoom smears like a camera with an open shutter: eight samples between this frame and the last
  if (view.q > 1.004) for (const f of [8, 4, 2]) { const m = view.q ** (.6 / f); g.globalAlpha = .5; g.drawImage(cv, hx * (1 - m), hy * (1 - m), w * m, h * m); g.globalAlpha = 1; }
  const far = Math.min(1, Math.max(0, (60 - cw) / 50));
  if (far) { const q = g.createRadialGradient(hx, hy, 0, hx, hy, w * .72); q.addColorStop(0, 'rgba(12,31,25,0)'); q.addColorStop(.35, `rgba(12,31,25,${.3 * far})`); q.addColorStop(1, `rgba(12,31,25,${.86 * far})`); g.fillStyle = q; g.fillRect(0, 0, w, h); }
  const q1 = g.createLinearGradient(0, 0, w * .5, h * .42); q1.addColorStop(0, 'rgba(12,31,25,.98)'); q1.addColorStop(.55, 'rgba(12,31,25,.84)'); q1.addColorStop(1, 'rgba(12,31,25,0)'); g.fillStyle = q1; g.fillRect(0, 0, w, h);
  const q2 = g.createLinearGradient(0, h, 0, h * .76); q2.addColorStop(0, 'rgba(12,31,25,.96)'); q2.addColorStop(1, 'rgba(12,31,25,0)'); g.fillStyle = q2; g.fillRect(0, 0, w, h);
  const R = 60 + cw * .75, gl = g.createRadialGradient(hx, hy, 0, hx, hy, R); gl.addColorStop(0, 'rgba(255,214,130,.6)'); gl.addColorStop(.3, 'rgba(255,205,110,.2)'); gl.addColorStop(1, 'rgba(255,205,110,0)'); g.fillStyle = gl; g.fillRect(hx - R, hy - R, 2 * R, 2 * R);
  g.fillStyle = metal ? tone(hy - ch / 2, '#fff8dc', '#ffdc8c', '#d99a3a') : '#ffe6a8'; g.beginPath(); shape(HIT, hx - cw / 2, hy - ch / 2); g.fill('evenodd');
  if (metal) { g.strokeStyle = '#fffdf0'; g.lineWidth = Math.max(.8, s * .4); g.stroke(); }
  if (view.flash) { const y = view.cut, H = h * .34, q = g.createLinearGradient(0, y - H, 0, y + H); [[0, 0], [.3, .22], [.5, .95], [.7, .22], [1, 0]].forEach(([o, a]) => q.addColorStop(o, `rgba(255,${o === .5 ? 246 : 214},${o === .5 ? 214 : 140},${a * view.flash})`)); g.fillStyle = q; g.fillRect(0, y - H, w, 2 * H); }
  if (view.rest && view.z > .86 && view.z < 1) { g.globalAlpha = (view.z - .86) / .14; g.drawImage(view.rest, 0, 0, w, h); g.globalAlpha = 1; }
  const lab = view.mute ? 0 : Math.min(1, Math.max(0, (view.z - .9) / .1));
  if (lab) {
    g.globalAlpha = lab; g.strokeStyle = '#ffd98a'; g.lineWidth = 1.5; const rr = 15; g.beginPath(); g.arc(hx, hy, rr, 0, 7); g.moveTo(hx + rr * .7, hy + rr * .7); g.lineTo(hx + 44, hy + 44); g.lineTo(hx + 58, hy + 44); g.stroke();
    g.font = "600 22px 'JetBrains Mono', monospace"; g.fillStyle = '#0c1f19'; g.fillRect(hx + 58, hy + 28, 96, 33); g.fillStyle = '#ffd98a'; g.fillText('43690', hx + 72, hy + 52); g.globalAlpha = 1;
  }
}
let halves = [];
const cut = () => { const r = svg.getBoundingClientRect(), k = Math.min(r.width / 1280, r.height / 720); gate.style.setProperty('--cut', `${(r.height - 720 * k) / 2 + Y * k}px`); };
async function open() {
  if (last !== 2 || st.beam < 1) return; const id = ++run; cut(); rest();
  if (!still) { tween(id, 'turn', 1, 900); await new Promise((r) => setTimeout(r, 330)); }
  const top = gate.querySelector('.top'), lowHalf = top.cloneNode(true); lowHalf.className = 'half low'; lowHalf.setAttribute('aria-hidden', 'true'); lowHalf.inert = true; lowHalf.querySelectorAll('[id="lock"]').forEach((e) => e.removeAttribute('id'));
  gate.append(lowHalf); gate.classList.add('is-split', 'is-open'); halves = [top, lowHalf];
  const lowPlug = lowHalf.querySelector('.plug'), t0 = performance.now(), dur = still ? 1 : 1150, zoom = still ? 1 : 2500;
  const f = (t) => {
    if (id !== run) return;
    const e = t - t0, k = ease(Math.min(1, Math.max(0, e / dur)));
    top.style.transform = `translateY(${-k * 62}%)`; lowHalf.style.transform = `translateY(${k * 62}%)`;
    lowPlug.setAttribute('transform', el.plug.getAttribute('transform')); lowPlug.style.filter = el.plug.style.filter;
    view.cut = parseFloat(gate.style.getPropertyValue('--cut')); view.flash = still ? 0 : (1 - Math.min(1, e / 950)) ** 1.6; const was = view.z; view.z = ease(Math.min(1, Math.max(0, (e - (still ? 0 : 420)) / zoom))); view.q = Math.min(1.4, 86 ** (view.z - was)); field();
    if (e < zoom + 440) requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}
function close() { run++; halves[1]?.remove(); if (halves[0]) halves[0].style.transform = ''; halves = []; gate.classList.remove('is-split', 'is-open'); Object.assign(st, { kx: X0, which: 1, beam: 1, turn: 0 }); view.z = 0; draw(); field(); }
turn.addEventListener('click', open); document.querySelector('.again').addEventListener('click', close);
addEventListener('resize', () => { cut(); field(); });
draw(); cut(); document.fonts.ready.then(field); field();
})();
