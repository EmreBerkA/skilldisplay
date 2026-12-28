// Knitting: every stitch is a V of two twisted strands. One sprite per colour and size, thousands of stitches per frame.
const PAL = { oat: '#EFE3C8', sea: '#17455C', chip: '#E9A82B', tomato: '#C9382B', pea: '#6E8B3D' };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), css = (c, a = 1) => `rgba(${c.map((v) => Math.max(0, Math.min(255, v | 0))).join()},${a})`;
let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const sprites = {};
function sprite(hex, w, h, v) { // one V, drawn at 3x
  const k = `${hex}|${w}|${h}|${v}`; if (sprites[k]) return sprites[k]; const q = 3, c = document.createElement('canvas'); c.width = Math.ceil(w * 1.3 * q); c.height = Math.ceil(h * 2.1 * q); const g = c.getContext('2d'); g.scale(q, q); g.translate(w * .65, h * .95); const b = rgb(hex), s = seed; seed = 91 + v * 977 + hex.charCodeAt(2);
  for (const m of [-1, 1]) { g.save(); g.translate(m * w * .245, 0); g.rotate(m * .43); const rw = w * .30, rh = h * .82; g.fillStyle = css(b.map((x) => x * .42), .55); g.beginPath(); g.ellipse(m * w * .03, h * .09, rw * 1.08, rh * 1.02, 0, 0, 7); g.fill();
    const gr = g.createLinearGradient(-rw, 0, rw, 0); const L = m < 0 ? [1.16, 1.04, .66] : [.92, 1.08, .6]; gr.addColorStop(0, css(b.map((x) => x * .72))); gr.addColorStop(.3, css(b.map((x) => x * L[0] + 10))); gr.addColorStop(.62, css(b.map((x) => x * L[1]))); gr.addColorStop(1, css(b.map((x) => x * L[2]))); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, rw, rh, 0, 0, 7); g.fill(); g.clip();
    for (let i = 0; i < 9; i++) { const y = -rh + (i + .5) * rh * 2 / 9 + (rnd() - .5) * h * .1; g.strokeStyle = i % 2 ? css(b.map((x) => x * .55), .20) : css(b.map((x) => x * 1.25 + 26), .18); g.lineWidth = w * .045; g.beginPath(); g.moveTo(-rw, y + m * h * .16); g.quadraticCurveTo(0, y, rw, y - m * h * .16); g.stroke(); } g.restore(); }
  g.lineWidth = w * .016; for (let i = 0; i < 7; i++) { const x = (rnd() - .5) * w, y = (rnd() - .5) * h * 1.3; g.strokeStyle = css(b.map((x) => x * 1.1 + 30), .22); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (rnd() - .5) * w * .5, y + (rnd() - .5) * h * .5, x + (rnd() - .5) * w * .6, y - rnd() * h * .4); g.stroke(); } seed = s; return (sprites[k] = c); }
const stitch = (g, hex, x, y, w, h, i = 0) => { const s = sprite(hex, w, h, Math.abs(i) % 4); g.drawImage(s, x - w * .65, y - h * .95, w * 1.3, h * 2.1); };

// ---- the pattern: bands from the hem up. Letters pick a colour
const ART = {
  fish: ['................', '.....tttt.......', '...tttttttt...t.', '..tottttttttttt.', '.tttttttttttttt.', '..ttttttttttttt.', '...tttttttt...t.', '.....tttt.......', '................'],
  chips: ['................', '..c...c..c......', '..c.c.c..c..c...', '..c.c.cc.cc.c...', '..c.ccccccc.c...', '..tttttttttt....', '..tottottott....', '...tttttttt.....', '...tttttttt.....', '................'],
  wave: ['s...s...', '.s.s.s.s', '..s...s.'], zig: ['p...p...', 'pp.ppp.p', '.ppp.ppp', '..p...p.'], dot: ['....', '.c..', '....'], peas: ['......', '..pp..', '..pp..', '......'] };
const COL = { o: 'oat', s: 'sea', c: 'chip', t: 'tomato', p: 'pea' };
const BANDS = [['rib', 9, 'sea'], ['dot', 0, 'tomato'], ['zig', 0, 'oat'], ['fish', 0, 'sea'], ['wave', 0, 'oat'], ['chips', 0, 'sea'], ['zig', 0, 'oat'], ['dot', 0, 'tomato'], ['peas', 0, 'oat'], ['wave', 0, 'oat'], ['fish', 0, 'chip'], ['dot', 0, 'tomato'], ['zig', 0, 'oat'], ['chips', 0, 'sea'], ['wave', 0, 'oat'], ['dot', 0, 'tomato'], ['fish', 0, 'sea'], ['zig', 0, 'oat']];
const ROWS = []; for (const [k, n, bg] of BANDS) { if (k === 'rib') for (let i = 0; i < n; i++) ROWS.push((x) => (x % 4 < 2 ? 'sea' : 'chip')); else { const a = ART[k]; for (let r = a.length - 1; r >= 0; r--) { const l = a[r]; ROWS.push((x) => { const ch = l[((x % l.length) + l.length) % l.length]; let c = ch === '.' ? bg : COL[ch]; if (c === bg && ch !== '.') c = 'oat'; return c; }); } } }
const colourAt = (col, row) => ROWS[((row % ROWS.length) + ROWS.length) % ROWS.length](col);

// ---- a jumper lying flat. body w x h stitches plus two sleeves, drawn into its own canvas
function jumper(sw, sh) { // stitch width and height in px
  const BW = 84, BH = 92, W = 1900, H = 1500, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), cx = W / 2, by = 1330; const recs = [];
  const neck = (i, r) => { const d = Math.abs(i - BW / 2 + .5), top = BH - 1; const cut = 13 * Math.sqrt(Math.max(0, 1 - (d / 13) ** 2)); return d < 13 && r > top - cut; };
  const sleeve = (m) => { g.save(); g.translate(cx + m * (BW / 2 - 4) * sw, by - (BH - 3) * sh); g.rotate(-m * 1.98 + (m > 0 ? 0 : 0)); const SW = 31, SH = 74; g.shadowColor = 'rgba(0,0,0,.0)';
    for (let r = 0; r < SH; r++) { const half = SW / 2 * (1 - .36 * r / SH) + (r > SH - 9 ? -1 : 0); for (let i = -Math.ceil(half); i < half; i++) { const col = r > SH - 9 ? (((i + 40) % 4) < 2 ? 'sea' : 'chip') : colourAt(i + 40, 76 - r); stitch(g, PAL[col], (i + .5) * sw * 1.0, -(-r) * -sh, sw, sh, i * 7 + r * 3); } } g.restore(); };
  return { c, g, cx, by, BW, BH, neck, sleeve, sw, sh }; }
