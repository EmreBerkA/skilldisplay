(() => {
const RIGHT = [4, 3, 6, 9, 0], WRONG = [8, 0, 2, 4, 6];
// the same numbers as model.py, in page pixels: the pictures and the movement share one drawing
const X0 = 330, PX = [432, 592, 752, 912, 1072], Y = 360, R = 110, BASE = 66, STEP = 7.5, BLANK = Y + 60, BLADE_B = Y + 196, FLOOR = Y + 138, DRV = 80, CAP = 152, LEN = 820, FACE = 296, XE = 1196, CY = Y + R, BC = Y + 128, TURNS = 30;
const IMG = /*PARTS*/{};
const len = RIGHT.map((d) => BASE + d * STEP), U = PX.map((x) => x - X0);
const surface = (code, u) => {
  if (u > LEN - 6) return 1e4;
  let y = BLANK;
  for (let i = 0; i < 5; i++) y = Math.max(y, Y + BASE + code[i] * STEP - Math.max(0, Math.abs(u - U[i]) - 21) * .8);
  return Math.max(y, BLANK + Math.max(0, u - (LEN - 62)) * 1.25);
};
// where the key lets pin i rest: its cone touches the cuts, or the floor of its chamber when no key is under it
const rest1 = (code, kx, i) => {
  let y = FLOOR; const u = PX[i] - kx;
  if (u - 60 < LEN) for (let d = -48; d <= 48; d += 1) y = Math.min(y, surface(code, u + d) + Math.max(0, Math.abs(d) - 15) * .68);
  return y - Y - len[i];
};
const pic = (n, x, y, w, h, a = '') => `<image href="${IMG[n]}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none" ${a}/>`;
const svg = document.querySelector('svg.lock'), drvShape = `M-47 ${-DRV}H47V0H-47Z`, pinShape = (i) => `M-48 0H48V${len[i] - 23}L15 ${len[i]}H-15L-48 ${len[i] - 23}Z`;
const SP0 = 48, SPN = 37, SPD = 4;
const bladeShape = (code) => { let d = `M${FACE - X0} ${BLADE_B}V${BLANK}`; for (let u = -32; u < LEN - 6; u += 3) d += `L${u} ${Math.min(BLADE_B, surface(code, u)).toFixed(1)}`; return `${d}L${LEN - 30} ${BLADE_B}Z`; };
const edge = (code) => { let d = `M${FACE - X0} ${BLANK}`; for (let u = -32; u < LEN - 8; u += 1) d += `L${u} ${surface(code, u).toFixed(1)}`; return d; };
svg.innerHTML = `<defs>
<radialGradient id="room" cx=".58" cy=".48" r=".62"><stop offset="0" stop-color="#1d4437"/><stop offset=".55" stop-color="#123028"/><stop offset="1" stop-color="#0c1f19"/></radialGradient>
<linearGradient id="under" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0502" stop-opacity=".9"/><stop offset="1" stop-color="#0a0502" stop-opacity="0"/></linearGradient>
<linearGradient id="deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0502" stop-opacity=".72"/><stop offset="1" stop-color="#0a0502" stop-opacity="0"/></linearGradient>
<filter id="soft" x="-.1" y="-6" width="1.2" height="13"><feGaussianBlur stdDeviation="8"/></filter><filter id="softer" x="-.1" y="-14" width="1.2" height="29"><feGaussianBlur stdDeviation="28"/></filter>
<filter id="shade" x="-.1" y="-.2" width="1.2" height="1.5"><feGaussianBlur stdDeviation="20"/></filter><filter id="near" x="-.1" y="-.1" width="1.2" height="1.25"><feGaussianBlur stdDeviation="5"/></filter><filter id="touch" x="-.1" y="-.1" width="1.2" height="1.25"><feGaussianBlur stdDeviation="2"/></filter>
<filter id="fall" x="-.05" y="-.1" width="1.1" height="1.35"><feGaussianBlur in="SourceAlpha" stdDeviation="9"/><feOffset dx="7" dy="15"/><feComponentTransfer><feFuncA type="linear" slope=".5"/></feComponentTransfer></filter>
<clipPath id="body"><path d="M304 130H333V138H1174V360H${XE}V580H1174V606H333V614H304V580H${FACE}V360H304Z"/></clipPath>
<clipPath id="upper"><rect class="up" x="304" y="138" width="870" height="468"/></clipPath>
<clipPath id="outside"><path d="M-1400 0H${FACE}V720H-1400Z"/></clipPath>
<clipPath id="chamber"><rect x="304" y="${Y}" width="870" height="${2 * R}"/></clipPath>
</defs>
<rect x="-1400" y="-800" width="4080" height="2320" fill="url(#room)"/>
<path d="M308 160H1180V620H308Z" fill="#000" opacity=".6" filter="url(#shade)" transform="translate(6 16)"/>
<path d="M306 140H1176V610H306Z" fill="#000" opacity=".55" filter="url(#near)" transform="translate(3 5)"/>
${pic('housing', 300, 124, 940, 496)}
<path d="M304.8 ${Y - 2}V133.5L307.5 130.8H329.6L332.4 133.5V138.8H1170L1173.2 142M304.8 583V611" fill="none" stroke="#fff3c9" stroke-opacity=".75" stroke-width="1.1"/>
<path d="${PX.map((x) => `M${x + 51.6} 139V${Y - 1}`).join('')}" stroke="#fff0c0" stroke-opacity=".7" stroke-width="1"/><path d="${PX.map((x) => `M${x - 51.4} 139V${Y - 1}`).join('')}M307 613.2H330M334 605.4H1171L1173.4 603V583" fill="none" stroke="#2a1604" stroke-opacity=".75" stroke-width="1.1"/>
<g class="caps">${PX.map((x) => `<rect x="${x - 51}" y="${CAP}" width="102" height="46" fill="url(#deep)"/>`).join('')}</g>
<rect class="under" x="304" width="870" height="70" fill="url(#under)" clip-path="url(#chamber)"/>
<path d="M304 ${Y + .2}H1174" stroke="#120a02" stroke-width="2.2"/>
<g class="plug">${pic('plug', 290, 356, 950, 228)}
<path d="M${FACE + 5} ${Y + 1.8}H${XE - 5}M${FACE + 2} ${BLADE_B + 3.6}H${X0 + LEN + 6}" stroke="#ffe2a6" stroke-opacity=".7" stroke-width="1"/>
<rect x="${FACE}" y="${Y + 54}" width="${X0 + LEN + 6 - FACE}" height="26" fill="url(#deep)"/>
<g class="falls" clip-path="url(#outside)"><g class="wrong">${pic('wrong', 50, 370, 1110, 240, 'filter="url(#fall)"')}</g><g class="right">${pic('right', 50, 370, 1110, 240, 'filter="url(#fall)"')}</g></g>
<g clip-path="url(#body)"><g class="wrong"><path d="${bladeShape(WRONG)}" transform="translate(${X0 + 4} 7)" filter="url(#near)" opacity=".7"/></g><g class="right"><path d="${bladeShape(RIGHT)}" transform="translate(${X0 + 4} 7)" filter="url(#near)" opacity=".7"/></g></g>
<g class="wrong">${pic('wrong', 50, 370, 1110, 240)}<path d="${edge(WRONG)}" transform="translate(${X0} 1)" fill="none" stroke="#fffdf2" stroke-opacity=".5" stroke-width="1.3"/></g><g class="right">${pic('right', 50, 370, 1110, 240)}<path d="${edge(RIGHT)}" transform="translate(${X0} 1)" fill="none" stroke="#fffdf2" stroke-opacity=".85" stroke-width="1.3"/></g></g>
<g class="turns">${Array.from({ length: TURNS + 1 }, (_, i) => pic('turn' + String(i).padStart(2, '0'), 50, 344, 1190, 272, 'style="display:none"')).join('')}</g>
<g class="springs">${PX.map((x) => `<svg x="${x - 52}" width="104" preserveAspectRatio="none"><image href="${IMG.springs}" width="${104 * SPN}" height="208" preserveAspectRatio="none"/></svg>`).join('')}</g>
<g class="shd" clip-path="url(#upper)">${PX.map((_, i) => `<g class="shd"><path d="${drvShape}" transform="translate(7 8)" filter="url(#near)" opacity=".55"/><path d="${drvShape}" transform="translate(2 2.5)" filter="url(#touch)" opacity=".6"/></g>`).join('')}</g>
<g class="shk" clip-path="url(#body)">${PX.map((_, i) => `<g class="shk"><path d="${pinShape(i)}" transform="translate(7 8)" filter="url(#near)" opacity=".55"/><path d="${pinShape(i)}" transform="translate(2 2.5)" filter="url(#touch)" opacity=".6"/></g>`).join('')}</g>
<g class="kps">${PX.map((_, i) => `<g class="kp">${pic('kp' + i, -52, -4, 104, 144)}</g>`).join('')}</g>
<g class="dps">${PX.map((_, i) => `<g class="dp">${pic('dp' + i, -52, -84, 104, 88)}</g>`).join('')}</g>
<g class="light"><rect class="b3" x="${FACE}" y="${Y - 7}" height="14" fill="#ffcf6b" filter="url(#softer)" opacity=".45"/><rect class="b2" x="${FACE}" y="${Y - 3}" height="6" fill="#ffd98a" filter="url(#soft)" opacity=".75"/><rect class="b1" x="${FACE}" y="${Y - 1.7}" height="3.4" fill="#fffbe9"/></g>`;
const q = (s) => svg.querySelector(s), all = (s) => [...svg.querySelectorAll(s)];
const el = { plug: q('.plug'), wrong: all('.wrong'), right: all('.right'), kp: all('.kp'), dp: all('.dp'), shd: all('.shd > g'), shk: all('.shk > g'), shK: q('.shk'), up: q('.up'), sp: all('.springs svg'), kps: q('.kps'), turns: all('.turns image'), under: q('.under'), b: ['.b1', '.b2', '.b3'].map(q), light: q('.light') };
const OUT = X0 - LEN - 70;
const st = { kx: X0, which: 1, beam: 1, turn: 0 };
// Pins have weight: the key can only push them up; the spring brings them down, with a small knock when metal meets metal.
const s = RIGHT.map(() => 0), v = RIGHT.map(() => 0); let was = 0, waiting = false;
const move = (snap) => {
  const now = performance.now(), dt = Math.min(.05, (now - was) / 1000), n = Math.max(1, Math.round(dt / .001)), h = dt / n; was = now; let busy = false;
  for (let i = 0; i < 5; i++) {
    const to = rest1(st.which ? RIGHT : WRONG, st.kx, i);
    if (snap) { s[i] = to; v[i] = 0; continue; }
    const from = Math.min(s[i], to), up = to < s[i] ? (to - s[i]) / Math.max(dt, .004) : 0; s[i] = from; if (up) v[i] = Math.max(up * .22, -160);
    for (let k = 0; k < n; k++) { v[i] += (9000 + 60 * (to - s[i]) - 26 * v[i]) * h; s[i] += v[i] * h; if (s[i] >= to) { s[i] = to; v[i] = v[i] > 60 ? -.24 * v[i] : 0; } }
    if (s[i] < to - .01 || v[i]) busy = true;
  }
  return busy;
};
const draw = (snap) => {
  const busy = move(snap === true), c = Math.cos(st.turn * Math.PI / 2), full = st.which && st.turn > 0;
  for (let i = 0; i < 5; i++) {
    const t = `translate(${PX[i]} ${(Y + s[i]).toFixed(2)})`; el.kp[i].setAttribute('transform', t); el.dp[i].setAttribute('transform', t); el.shd[i].setAttribute('transform', t); el.shk[i].setAttribute('transform', t);
    const L = Y + s[i] - DRV - CAP, k = Math.min(SPN - 1, Math.max(0, Math.round((L - SP0) / SPD))), z = L / (SP0 + k * SPD);
    el.sp[i].setAttribute('viewBox', `${k * 104} 0 104 208`); el.sp[i].setAttribute('y', (CAP - 4 * z).toFixed(2)); el.sp[i].setAttribute('height', (208 * z).toFixed(2));
  }
  el.right.forEach((e) => { e.style.display = st.which ? '' : 'none'; }); el.wrong.forEach((e) => { e.style.display = st.which ? 'none' : ''; });
  (st.which ? el.right : el.wrong).forEach((e) => e.setAttribute('transform', `translate(${(st.kx - X0).toFixed(2)} 0)`));
  // the right key turns the plug through a rendered quarter turn; the wrong one only rattles it
  const f = Math.round(st.turn * TURNS); el.turns.forEach((e, i) => { e.style.display = full && i === f ? '' : 'none'; });
  el.plug.style.visibility = el.kps.style.visibility = el.shK.style.visibility = full ? 'hidden' : ''; el.up.setAttribute('height', full ? Y - 138 : 468);
  const rock = st.turn && !st.which ? `translate(0 ${CY}) scale(1 ${c.toFixed(4)}) translate(0 ${-CY})` : ''; el.plug.setAttribute('transform', rock);
  el.under.style.opacity = full ? Math.min(1, st.turn * 5) : 0; el.under.setAttribute('y', (CY + R * c - 12).toFixed(1));
  const w = (XE - FACE) * st.beam;
  el.b.forEach((r) => r.setAttribute('width', w.toFixed(1))); el.light.style.opacity = Math.min(1, st.beam * 6);
  if (busy && !waiting) { waiting = true; requestAnimationFrame(() => { waiting = false; draw(); }); }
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
  if (still) { Object.assign(st, { which: want, kx: step ? X0 : OUT, beam: step === 2 ? 1 : 0, turn: 0 }); draw(true); return; }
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
// the outline of the key's bow, as in model.py, scaled into a cell of the field
const smin = (a, b, k) => Math.min(a, b) - Math.max(k - Math.abs(a - b), 0) ** 2 / (4 * k);
const bowAt = (off, stem) => Array.from({ length: 140 }, (_, i) => {
  const a = i / 70 * Math.PI, sdf = (x, y) => { const c = (cx, cy, r) => Math.hypot(x - cx, y - cy) - r, dx = Math.abs(x - 250) - 64, dy = Math.abs(y) - 78; return smin(smin(smin(c(122, 0, 64), c(188, -52, 60), 34), c(188, 52, 60), 34), stem ? Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) : c(204, 0, 60), 40); };
  let lo = 0, hi = 240; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; sdf(180 + m * Math.cos(a), m * Math.sin(a)) < off ? lo = m : hi = m; } return [30 + (Math.min(180 + lo * Math.cos(a), FACE) - FACE) * .1, 17 + lo * Math.sin(a) * .1];
});
const BOW = bowAt(0, true), PANEL = bowAt(-14, false);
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
    if (rich) { BOW.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](X(a), Yy(b))); g.closePath(); g.moveTo(X(12.4), Yy(17)); g.arc(X(10.4), Yy(17), 2 * s, 0, 7, true); } else g.rect(X(7), Yy(6), 20 * s, 20 * s);
  };
  const metal = cw > 60, tone = (y, a, m, b) => { const q = g.createLinearGradient(0, y + 4 * s, 0, y + 30 * s); q.addColorStop(0, a); q.addColorStop(.5, m); q.addColorStop(1, b); return q; };
  // far away, keys catch the light a little differently from one another
  const amp = Math.min(1, (60 - cw) / 45), dust = (r, y) => { for (let k = 0; k < 4; k++) { const v = 1 + amp * [-.26, 0, .18, .44][k]; g.fillStyle = `rgb(${131 * v | 0},${167 * v | 0},${148 * v | 0})`; g.beginPath(); for (let c = c0; c < c1; c++) { const n = r * COLS + c; if (n !== HIT && GLINT[n] === k) shape(n, ox + c * cw, y); } g.fill(rich ? 'evenodd' : 'nonzero'); } };
  for (let r = r0; r < r1; r++) { const y = oy + r * ch; g.fillStyle = metal ? tone(y, '#c3d2c4', '#7f988b', '#3d5a4e') : '#83a794'; g.beginPath(); if (!metal) { dust(r, y); continue; } for (let c = c0; c < c1; c++) { const n = r * COLS + c; if (n !== HIT) shape(n, ox + c * cw, oy + r * ch); } g.fill(rich ? 'evenodd' : 'nonzero'); if (metal) { g.strokeStyle = `rgba(240,246,234,${Math.min(.55, (cw - 60) / 260)})`; g.lineWidth = Math.max(.6, s * .28); g.stroke(); } }
  // near enough to touch: the sunk panel and the milled grooves
  const detail = (x, y, dark, lite) => { const L = (o, c) => { g.beginPath(); PANEL.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](x + (a + o) * s, y + (b + o) * s)); g.closePath(); for (const yy of [19.6, 21.8]) { g.moveTo(x + 28.5 * s, y + (yy + o) * s); g.lineTo(x + 89 * s, y + (yy + o) * s); } g.strokeStyle = c; g.stroke(); }; g.lineWidth = s * .34; L(.3, lite); L(0, dark); };
  if (cw > 130) { g.globalAlpha = Math.min(1, (cw - 130) / 120); for (let r = r0; r < r1; r++) for (let c = c0; c < c1; c++) if (r * COLS + c !== HIT) detail(ox + c * cw, oy + r * ch, 'rgba(20,42,34,.7)', 'rgba(236,246,234,.5)'); g.globalAlpha = 1; }
  // a fast zoom smears like a camera with an open shutter: eight samples between this frame and the last
  if (view.q > 1.004) for (const f of [8, 4, 2]) { const m = view.q ** (.6 / f); g.globalAlpha = .5; g.drawImage(cv, hx * (1 - m), hy * (1 - m), w * m, h * m); g.globalAlpha = 1; }
  const far = Math.min(1, Math.max(0, (60 - cw) / 50));
  if (far) { const q = g.createRadialGradient(hx, hy, 0, hx, hy, w * .72); q.addColorStop(0, 'rgba(12,31,25,0)'); q.addColorStop(.35, `rgba(12,31,25,${.38 * far})`); q.addColorStop(1, `rgba(12,31,25,${.93 * far})`); g.fillStyle = q; g.fillRect(0, 0, w, h); }
  const q1 = g.createLinearGradient(0, 0, w * .5, h * .42); q1.addColorStop(0, 'rgba(12,31,25,.98)'); q1.addColorStop(.55, 'rgba(12,31,25,.84)'); q1.addColorStop(1, 'rgba(12,31,25,0)'); g.fillStyle = q1; g.fillRect(0, 0, w, h);
  const q2 = g.createLinearGradient(0, h, 0, h * .76); q2.addColorStop(0, 'rgba(12,31,25,.96)'); q2.addColorStop(1, 'rgba(12,31,25,0)'); g.fillStyle = q2; g.fillRect(0, 0, w, h);
  const R = 60 + cw * .75, gl = g.createRadialGradient(hx, hy, 0, hx, hy, R); gl.addColorStop(0, 'rgba(255,214,130,.6)'); gl.addColorStop(.3, 'rgba(255,205,110,.2)'); gl.addColorStop(1, 'rgba(255,205,110,0)'); g.fillStyle = gl; g.fillRect(hx - R, hy - R, 2 * R, 2 * R);
  g.fillStyle = metal ? tone(hy - ch / 2, '#fff8dc', '#ffdc8c', '#d99a3a') : '#ffe6a8'; g.beginPath(); shape(HIT, hx - cw / 2, hy - ch / 2); g.fill('evenodd');
  if (metal) { g.strokeStyle = '#fffdf0'; g.lineWidth = Math.max(.8, s * .4); g.stroke(); if (cw > 130) { g.globalAlpha = Math.min(1, (cw - 130) / 120); detail(hx - cw / 2, hy - ch / 2, 'rgba(110,62,8,.75)', 'rgba(255,253,236,.9)'); g.globalAlpha = 1; } }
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
  const lowTurns = [...lowHalf.querySelectorAll('.turns image')], lowUnder = lowHalf.querySelector('.under'), t0 = performance.now(), dur = still ? 1 : 1150, zoom = still ? 1 : 2500;
  const f = (t) => {
    if (id !== run) return;
    const e = t - t0, k = ease(Math.min(1, Math.max(0, e / dur)));
    top.style.transform = `translateY(${-k * 62}%)`; lowHalf.style.transform = `translateY(${k * 62}%)`;
    el.turns.forEach((e, i) => { lowTurns[i].style.display = e.style.display; }); lowUnder.setAttribute('y', el.under.getAttribute('y')); lowUnder.style.opacity = el.under.style.opacity;
    view.cut = parseFloat(gate.style.getPropertyValue('--cut')); view.flash = still ? 0 : (1 - Math.min(1, e / 950)) ** 1.6; const was = view.z; view.z = ease(Math.min(1, Math.max(0, (e - (still ? 0 : 420)) / zoom))); view.q = Math.min(1.4, 86 ** (view.z - was)); field();
    if (e < zoom + 440) requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}
function close() { run++; halves[1]?.remove(); if (halves[0]) halves[0].style.transform = ''; halves = []; gate.classList.remove('is-split', 'is-open'); Object.assign(st, { kx: X0, which: 1, beam: 1, turn: 0 }); view.z = 0; draw(true); field(); }
turn.addEventListener('click', open); document.querySelector('.again').addEventListener('click', close);
addEventListener('resize', () => { cut(); field(); });
draw(true); cut(); document.fonts.ready.then(field); field();
})();
