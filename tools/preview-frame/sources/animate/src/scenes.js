// Seven worlds in cut paper; each one is built round one circle.
const full = (c, o) => cut(rect(-30, -30, W + 60, H + 60, 0), c, Object.assign({ shadow: false, tear: 0, shade: false }, o));
const circ = (x, y, r, c, o) => cut(ellipsePts(x, y, r, r, 0, 60), c, o);
function alarm(day, tue) {
  full(PAL.teal, { key: 'aw', pat: pat.stripes('rgba(255,255,255,0.10)', 46, 120) });
  // window with the first light, a picture, a plant
  cut(rect(1390, 90, 330, 400, 6), PAL.woodD, { key: 'awin' }); cut(rect(1414, 114, 282, 352, 2), '#f8c3a4', { key: 'aglass', shadow: false }); circ(1555, 400 - 60 * ev(E0, 1.8), 62, PAL.yellow, { key: 'asun', shadow: false }); cut(rect(1390, 466, 330, 60, 2), PAL.woodD, { key: 'asill' }); cut(rect(1546, 114, 18, 352, 2), PAL.woodD, { key: 'abar', shadow: false });
  cut(rect(200, 330, 250, 190, 4), PAL.mustard, { key: 'apic' }); cut(rect(222, 352, 206, 146, 2), PAL.sky, { key: 'apic2', shadow: false }); cut([[222, 498], [290, 410], [340, 460], [380, 420], [428, 498]], PAL.green, { key: 'ahill', shadow: false });
  cut(rect(-30, 830, W + 60, 400, 0), PAL.wood, { key: 'atab', tear: 0, pat: pat.grainWood('rgba(120,60,20,0.2)'), sy: -8 });
  plant(1560, 780, 1.15, PAL.pink, 'apl'); mug(330, 740, 1.15, PAL.yellow, 'amug', false);
  // the clock: rings, jumps
  const ring = TT > E0 + (tue ? .55 : 0) ? 1 : 0, j = ring * ((B % 2) * 2 - 1), [x0, y0, r] = CK, x = x0 + j * 7, y = y0 - ring * Math.abs(Math.sin(B * 1.3)) * 14;
  ctx.save(); ctx.translate(x, y); ctx.rotate(j * .035); ctx.translate(-x, -y);
  for (const s of [-1, 1]) { cut(capsulePts(x + s * 130, y + 200, x + s * 190, y + 290, 44), PAL.brick, { key: 'aleg' + s }); cut(arcPts(x + s * 150, y - 235, 92, Math.PI + s * .55, TAU + s * .55, 26), PAL.yellow, { key: 'abell' + s, crayon: '#d99a20' }); }
  cut(capsulePts(x, y - 250, x + j * 40, y - 330, 20), PAL.woodD, { key: 'aham' }); circ(x + j * 42, y - 338, 24, PAL.woodD, { key: 'aham2' });
  circ(x, y, r + 34, '#e2553c', { key: 'arim', crayon: '#b93a26' }); circ(x, y, r, PAL.paper, { key: 'aface', shadow: false });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, q = i % 3 ? .9 : .84; ink([[x + Math.cos(a) * r * q, y + Math.sin(a) * r * q], [x + Math.cos(a) * r * .95, y + Math.sin(a) * r * .95]], { w: i % 3 ? 6 : 11, color: PAL.ink, amt: .3, key: 'atick' + i }); }
  face(x, y + 118, 2.5, ring ? (tue ? 'sad' : 'wow') : 'focus');
  ink([[x, y - 8], [x, y - 178]], { w: 13, color: PAL.ink, amt: .4, key: 'am' }); ink([[x, y - 8], [x - 44, y + 70]], { w: 18, color: PAL.ink, amt: .4, key: 'ahh' }); dot(x, y - 8, 15);
  ctx.restore();
  if (ring) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) ink(arcPts(x0 + s * 240, y0 - 260, 90 + i * 44 + (B % 2) * 10, s > 0 ? -1.0 : Math.PI + .25, s > 0 ? -.25 : Math.PI + 1.0, 10), { w: 9, color: PAL.yellow, amt: 1, key: 'aw' + s + i });
  const f = () => tag(day, 330, 160, 130, { rot: -.05, s: popS(E0 + (tue ? .5 : .1)) }); DEFER ? DEFER.push(f) : f();
}
const hour = (s) => { const f = () => tag(s, 250, 140, 104, { rot: -.05, s: popS(E0 + .28) }); DEFER ? DEFER.push(f) : f(); };
function egg() {
  full('#fbe3d4', { key: 'ew', pat: pat.gingham('rgba(228,90,70,0.33)', 74) });
  cut(rect(1285, 480, 690, 100, 46), '#2f2a33', { key: 'ehan' }); circ(920, 545, 395, '#2f2a33', { key: 'epan', crayon: '#55505c' }); circ(920, 545, 345, '#46414e', { key: 'epan2', shadow: false });
  const R = RNG('ewhite'), P = []; for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; P.push([915 + Math.cos(a) * (250 + 34 * Math.sin(a * 3 + 1) + 22 * Math.sin(a * 5)), 535 + Math.sin(a) * (222 + 30 * Math.sin(a * 2 + 2) + 18 * Math.sin(a * 4 + 1))]); }
  cut(P, '#fffdf6', { key: 'ewh', amt: 2 });
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + RNG('eb', i, B >> 1).n(.1), q = 285 + RNG('ebr', i, B >> 1).n(20); circ(920 + Math.cos(a) * q, 545 + Math.sin(a) * q, 6 + RNG('ebs', i, B >> 1).f() * 8, '#8b8594', { key: 'ebub' + i, shadow: false }); }
  const [x, y, r] = YK; circ(x, y, r, '#f6b53a', { key: 'eyolk', crayon: '#ee9420' }); face(x, y, 1.75, TT > E0 + .75 ? 'happy' : 'smile');
  // salt from above
  ctx.save(); ctx.translate(1350, 190); ctx.rotate(-2.35 + .12 * Math.sin(TT * 22)); cut(rect(-56, -80, 112, 170, 18), PAL.blue, { key: 'esalt', pat: pat.stripes('rgba(255,255,255,0.35)', 12, 34) }); cut(rect(-50, 78, 100, 40, 12), PAL.paper, { key: 'elid' }); ctx.restore();
  for (let i = 0; i < 18; i++) { const u = mod(TT * 1.9 + i / 18, 1), k = RNG('es', i); dot(lerp(1270, 1010 + k.n(90), u), lerp(265, 470 + k.n(60), u), 5, '#ffffff'); }
  cut(capsulePts(170, 420, 170, 930, 34), '#c9c4cf', { key: 'efork' }); for (const q of [-36, 0, 36]) cut(capsulePts(170 + q, 330, 170 + q, 480, 16), '#c9c4cf', { key: 'efk' + q, sb: 5 }); cut(rect(110, 470, 120, 40, 16), '#c9c4cf', { key: 'efk9', sb: 5 });
  hour('7:10');
}
function bus() {
  full(PAL.sky, { key: 'bw' }); const go = (TT - E0) * 620;
  for (let i = 0; i < 3; i++) cut(ellipsePts(mod(300 + i * 760 - go * .15, 2300) - 180, 130 + i * 52, 150, 44, 0, 24), '#ffffff', { key: 'bcl' + i, sb: 6 });
  for (let i = 0; i < 9; i++) { const x = mod(i * 290 - go * .4, 2610) - 340, h = 300 + (i * 97) % 230; cut(rect(x, 760 - h, 236, h + 40, 3), [PAL.brick, PAL.mint, PAL.pink, PAL.purple][i % 4], { key: 'bh' + i, pat: (bb) => { ctx.fillStyle = 'rgba(255,250,230,.7)'; for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) ctx.fillRect(x + 32 + a * 64, 760 - h + 36 + b * 78, 36, 46); } }); }
  cut(rect(-30, 790, W + 60, 400, 0), '#57525e', { key: 'brd', tear: 0, sy: -6 }); for (let i = 0; i < 9; i++) cut(rect(mod(i * 300 - go, 2700) - 330, 1000, 170, 22, 3), PAL.yellow, { key: 'bln' + i, shadow: false });
  const by = Math.sin(B * 1.1) * 5; ctx.save(); ctx.translate(0, by);
  cut(rect(250, 210, 1420, 590, 70), '#e2553c', { key: 'bbod', crayon: '#c03f2a', crAl: .25 }); cut(rect(250, 560, 1420, 46, 3), PAL.cream, { key: 'bstr', shadow: false });
  const P = [[PAL.skin1, '#2b211d', 'sad'], [PAL.skin3, '#1c1512', 'focus'], [PAL.skin2, '#7a3a1d', 'sad'], [PAL.skin1, '#d9a441', 'focus']];
  P.forEach(([s, hr, m], i) => { const x = 320 + i * 262; cut(rect(x, 280, 222, 236, 26), '#cfe9f2', { key: 'bwi' + i, shadow: false }); ctx.save(); trace(rect(x, 280, 222, 236, 26), true); ctx.clip(); person(x + 111, 492 + 5 * Math.sin(B * .9 + i), .62, { skin: s, hair: hr, shirt: [PAL.teal, PAL.mustard, PAL.pink, PAL.blue][i], mood: m, key: 'bp' + i }); ctx.restore(); ink(rect(x, 280, 222, 236, 26).concat([[x + 26, 280]]), { w: 9, color: '#8f2c1b', amt: .3, key: 'bfr' + i }); });
  cut(rect(1400, 280, 200, 470, 24), '#cfe9f2', { key: 'bdr', shadow: false }); ink([[1500, 280], [1500, 750]], { w: 10, color: '#8f2c1b', amt: .3, key: 'bdl' }); cut(rect(1636, 640, 60, 60, 20), PAL.yellow, { key: 'blm' }); ctx.restore();
  for (const [x, k] of [[560, 'r'], [WH[0], 'f']]) { const [, y, r] = WH; circ(x, y - 6, r + 26, '#8f2c1b', { key: 'bar' + k, shadow: false }); circ(x, y, r, '#2f2a33', { key: 'btr' + k }); circ(x, y, r * .6, '#d8d3dc', { key: 'brm' + k, shadow: false }); const a = go / r; for (let i = 0; i < 6; i++) { const q = a + i / 6 * TAU; dot(x + Math.cos(q) * r * .4, y + Math.sin(q) * r * .4, 13, '#6f6a78'); } circ(x, y, r * .15, '#6f6a78', { key: 'bhb' + k, shadow: false }); }
  cut([[1300, 820], [1300, 1110], [0, 1110], [0, 1110]], 'rgba(0,0,0,0.001)', { key: 'bnone', shadow: false, grain: false, shade: false });
  hour('8:05');
}
function coffee() {
  full(PAL.wood, { key: 'cw', pat: pat.grainWood('rgba(120,60,20,0.22)') });
  cut(rot(rect(1310, 70, 480, 620, 4), 1550, 380, .09), PAL.paper, { key: 'cp1', pat: pat.lines('rgba(76,111,181,0.35)', 44, 60) }); cut(rot(rect(1370, 330, 420, 560, 4), 1580, 610, -.12), PAL.yellow, { key: 'cp2' });
  ['to do', 'to do', 'to do'].forEach((s, i) => { const k = ev(E0 + .3 + i * .22, .25); handText(s, 1440, 480 + i * 105, 82, PAL.ink, { key: 'ctd' + i, rot: -.12, frac: k }); });
  // keyboard
  cut(rot(rect(110, 640, 560, 260, 24), 390, 770, -.07), '#e6e0e8', { key: 'ckb' }); for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) { const dn = (RNG('ck', B >> 1).f() * 36 | 0) == r * 9 + c; cut(rot(rect(136 + c * 57, 664 + r * 55 + (dn ? 5 : 0), 46, 44, 9), 390, 770, -.07), dn ? PAL.pink : '#ffffff', { key: 'cky' + r + c, sb: dn ? 1 : 4, sy: dn ? 1 : 4 }); }
  ink(arcPts(470, 340, 118, .5, 5.9, 40), { w: 15, color: 'rgba(110,58,24,0.42)', amt: 2, key: 'cst' });
  const [x, y, r] = CF; cut(ellipsePts(x + 8, y + 8, r + 115, r + 115, 0, 60), PAL.paper, { key: 'csa', pat: (bb) => { ctx.strokeStyle = 'rgba(76,111,181,.5)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(x + 8, y + 8, r + 88, 0, TAU); ctx.stroke(); } });
  cut(rot(rect(x + r - 10, y - 38, 145, 76, 34), x, y, .5), PAL.blue, { key: 'chn' }); circ(x, y, r + 30, PAL.blue, { key: 'ccp' }); circ(x, y, r, '#7a4524', { key: 'ccf', shadow: false, crayon: '#5c3016' });
  const a0 = (TT - E0) * 5.5; for (let k = 0; k < 3; k++) { const P = []; for (let i = 0; i <= 26; i++) { const u = i / 26, a = a0 + k * TAU / 3 + u * 2.6; P.push([x + Math.cos(a) * r * (.12 + .7 * u), y + Math.sin(a) * r * (.12 + .7 * u)]); } ink(P, { w: 17 * 1, color: '#e9cda6', amt: .8, key: 'cml' + k }); }
  const sx = x + Math.cos(a0 * .9) * 90, sy = y + Math.sin(a0 * .9) * 90; cut(capsulePts(sx, sy, sx + 250, sy - 330, 24), '#d8d3dc', { key: 'csp' }); hand(sx + 276, sy - 366, 1.25, 2.23, PAL.skin2, PAL.teal, { key: 'chd', sleevePat: pat.stripes('rgba(255,255,255,0.4)', 12, 34) });
  hour('9:30');
}
function wash() {
  full(PAL.purple, { key: 'ww', pat: pat.dots('rgba(255,255,255,0.18)', 11, 78) }); cut(rect(-30, 960, W + 60, 200, 0), PAL.cream, { key: 'wfl', tear: 0, sy: -6, pat: pat.gingham('rgba(76,111,181,0.28)', 60) });
  const q = (B % 2 ? 1 : -1) * 4; ctx.save(); ctx.translate(q, 0);
  cut(rect(610, 110, 700, 880, 34), '#fbf6ea', { key: 'wma' }); cut(rect(610, 110, 700, 160, 30), '#e6e0e8', { key: 'wtp', shadow: false }); cut(rect(660, 156, 210, 70, 12), PAL.mint, { key: 'wdr' }); circ(1180, 192, 44, PAL.orange, { key: 'wkn' }); ink([[1180, 192], [1180 + 30 * Math.cos(TT * 3), 192 + 30 * Math.sin(TT * 3)]], { w: 9, color: PAL.ink, amt: .3, key: 'wkl' });
  const [x, y, r] = DR; circ(x, y, r + 52, '#b9b2c0', { key: 'wrm' }); circ(x, y, r, '#4c6fb5', { key: 'wgl', shadow: false });
  ctx.save(); trace(ellipsePts(x, y, r - 4, r - 4, 0, 60), true); ctx.clip(); const a = (TT - E0) * 6.2;
  const cl = [PAL.pink, PAL.yellow, '#e2553c', PAL.mint, PAL.paper];
  cl.forEach((c, i) => { const g = a + i / 5 * TAU, rr = 118 + 22 * Math.sin(g * 1.3 + i), X = x + Math.cos(g) * rr, Y = y + Math.sin(g) * rr; ctx.save(); ctx.translate(X, Y); ctx.rotate(g * 1.4 + i); if (i == 1 || i == 4) cut([[-34, -84], [30, -84], [32, 10], [92, 34], [84, 84], [-10, 78], [-36, 40]], c, { key: 'wsk' + i, pat: pat.stripes(i == 1 ? 'rgba(226,85,60,.75)' : 'rgba(63,159,154,.75)', 15, 34, Math.PI / 2) }); else cut([[-72, -58], [-30, -76], [30, -76], [74, -58], [58, -14], [40, -22], [42, 80], [-42, 80], [-40, -22], [-58, -14]], c, { key: 'wsh' + i, pat: i == 2 ? pat.dots('rgba(255,255,255,.8)', 7, 30) : null }); ctx.restore(); });
  const W2 = [[x - 260, y + 300]]; for (let i = 0; i <= 14; i++) W2.push([x - 260 + i * 38, y + 92 + 14 * Math.sin(i * 1.1 + TT * 12)]); W2.push([x + 270, y + 300]); cut(W2, 'rgba(207,233,242,0.62)', { key: 'wwt', shadow: false, grain: .3 }); for (let i = 0; i < 12; i++) { const k = RNG('wf', i); circ(x + k.n(190), y + 95 + k.n(16) + 8 * Math.sin(TT * 9 + i), 14 + k.f() * 15, '#ffffff', { key: 'wbb' + i, shadow: false, grain: .3 }); } ctx.restore();
  ink(arcPts(x, y, r - 34, Math.PI * 1.08, Math.PI * 1.42, 16), { w: 17, color: 'rgba(255,255,255,.75)', amt: .5, key: 'wgr' }); ctx.restore();
  // the pile, the cat, the line
  cut([[1430, 960], [1450, 790], [1800, 790], [1822, 960]], PAL.woodL, { key: 'wbk', pat: pat.gingham('rgba(120,60,20,0.25)', 18) }); [[1520, 770, PAL.teal], [1630, 752, PAL.pink], [1735, 772, PAL.mustard]].forEach(([X, Y, c], i) => cut(ellipsePts(X, Y, 92, 48, .1 * i, 24), c, { key: 'wpl' + i })); cat(1625, 690, 1.5, PAL.charcoal, 'wcat');
  ink([[-20, 270], [300, 330], [612, 250]], { w: 6, color: PAL.ink, amt: .5, key: 'wln' }); [[150, 306], [390, 322]].forEach(([X, Y], i) => { ctx.save(); ctx.translate(X, Y); ctx.rotate(.05 * Math.sin(TT * 3 + i)); cut([[-30, 0], [34, 0], [36, 130], [100, 156], [92, 210], [-6, 204], [-34, 160]], [PAL.yellow, PAL.mint][i], { key: 'wss' + i, pat: pat.stripes(['rgba(226,85,60,.75)', 'rgba(76,111,181,.6)'][i], 15, 34, Math.PI / 2) }); cut(rect(-9, -26, 18, 58, 3), PAL.woodL, { key: 'wpg' + i, sb: 3 }); ctx.restore(); });
  hour('18:30');
}
function moon() {
  full(PAL.night, { key: 'mw' }); const R = RNG('mst'); for (let i = 0; i < 70; i++) { const x = R.r(0, W), y = R.r(0, 720), s = R.r(5, 15); sparkle(x, y, s * (.65 + .35 * ((B + i) % 3 > 0))); }
  const [x, y, r] = MN; circ(x, y, r + 90, 'rgba(246,236,200,0.10)', { key: 'mg1', shadow: false, grain: .1, shade: false }); circ(x, y, r + 45, 'rgba(246,236,200,0.13)', { key: 'mg2', shadow: false, grain: .1, shade: false }); circ(x, y, r, '#f6ecc8', { key: 'mm', crayon: '#e2d29a' }); [[-70, -72, 26], [84, 62, 20], [58, -88, 15]].forEach(([a, b, q], i) => circ(x + a, y + b, q, '#e2d29a', { key: 'mcr' + i, shadow: false })); face(x, y, 2.3, 'focus');
  for (let i = 0; i < 2; i++) cut(ellipsePts(mod(500 + i * 1100 + TT * 34, 2300) - 200, 250 + i * 270, 190, 42, 0, 30), '#3b4680', { key: 'mcl' + i, sb: 6 });
  cut([[-40, 1120], [-40, 860], [300, 800], [760, 860], [1200, 800], [1700, 870], [1980, 820], [1980, 1120]], '#26315f', { key: 'mhl' });
  // the house, asleep, one window
  cut(rect(330, 620, 560, 480, 4), '#6b5a92', { key: 'mhs', pat: pat.stripes('rgba(255,255,255,0.06)', 4, 30, Math.PI / 2) }); cut([[270, 640], [610, 390], [950, 640]], '#b0483a', { key: 'mrf', pat: pat.lines('rgba(60,10,10,0.35)', 30) }); cut(rect(740, 420, 66, 130, 3), '#6b5a92', { key: 'mch' });
  cut(rect(420, 710, 170, 150, 4), '#f6cf55', { key: 'mw1' }); ink([[505, 710], [505, 860]], { w: 9, color: '#6b5a92', amt: .3, key: 'mb1' }); cut(rect(650, 710, 150, 330, 4), '#3b2f5c', { key: 'mdo' }); dot(778, 880, 9, PAL.yellow);
  if (TT > E0 + 1.05) cut(rect(413, 703, 184, 164, 4), '#3b2f5c', { key: 'mw2', shadow: false });
  for (let i = 0; i < 3; i++) { const u = mod(TT * .55 + i / 3, 1); handText('z', 790 + u * 150 + 18 * Math.sin(u * 7 + i), 400 - u * 240, 62 + u * 66, 'rgba(255,248,220,' + (.95 - u * .8).toFixed(2) + ')', { key: 'mz' + i }); }
  cat(1120, 806, .9, '#0d1230', 'mcat'); cut([[1560, 1100], [1580, 640], [1600, 1100]], '#1b2450', { key: 'mtk' }); circ(1580, 660, 120, '#1f4a4a', { key: 'mtr' }); circ(1690, 760, 92, '#1a3f42', { key: 'mtr2' });
  hour('23:00');
}
