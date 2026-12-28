// The nerve, cut open: built with the skill's own kit (camera, tubes). node nerve.mjs <anima folder> > nerve.js
const [root] = process.argv.slice(2), K = await import(root + '/kit/iso-kit.mjs'), T = await import(root + '/kit/tube.mjs');
const P = { scale: 1, azimuth: 80, elevation: 26, origin: [0, 0] }, L = 1700, out = { fibres: [] }; const line = (y, z, x0 = 0, x1 = L, n = 40, w = 0) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 + (x1 - x0) * i / n; return [x, y + w * Math.sin(x / 170), z + w * .6 * Math.cos(x / 210)]; });
const piece = (pts, r, o = {}) => T.tubePieces(pts, r, P, { maxLength: 1e9, spacing: 6, ...o }).map((p) => ({ body: p.body, shine: p.shine, shade: p.shade, edge: p.edges })); const flat = (pts) => pts.map((p) => K.iso(p, P).map((v) => +v.toFixed(1)));
// touch: a thick axon in thick myelin, long steps between the bare rings (nodes). sharp: the same, thinner and shorter. ache: bare thin fibres side by side
for (const [id, y, z, ra, rm, step, w] of [['touch', 0, 330, 27, 74, 330, 10], ['sharp', 0, -10, 15, 38, 190, 10], ['ache', 0, -300, 9, 0, 0, 12]]) {
  const f = { id, line: flat(line(y, z, 0, L, 120, w)), back: [], nodes: [] };
  if (rm) { f.axon = piece(line(y, z, -70, L, 80, w), ra); for (let x = 60; x < L; x += step) { f.back.push(...piece(line(y, z, x, Math.min(L, x + step - 34), 60, w), (u) => { const e = 1 - Math.abs(u - .5) * 2, q = Math.min(1, e * (x + step - 34 - x) / 2 / (rm * .8)); return rm * (.42 + .58 * Math.sqrt(1 - (1 - q) ** 2)); }, { spacing: 3 })); f.nodes.push([+((x + step - 17) / L).toFixed(4), ...K.iso(line(y, z, x + step - 17, x + step - 17, 1, w)[0], P)]); } f.r = ra; }
  else { f.axon = []; for (const [dy, dz] of [[-24, 8], [-8, 22], [10, 10], [-10, -4], [16, -8]]) f.axon.push(...piece(line(y + dy, z + dz, -60 + dy, L, 80, w), ra)); f.r = ra; }
  out.fibres.push(f); }
out.sheath = piece(line(20, 45, -420, -40, 20, 0), 300, { caps: [true, true] }); console.log('window.NERVE=' + JSON.stringify(out));
