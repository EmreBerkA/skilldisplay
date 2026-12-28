/* icarus.js: the one actor, in the manner of Greek black-figure painting: black paper, lines cut through to the cream
   sheet below, wings built from forty separate feathers. Same contract as the kit's puppets. */
'use strict';
const IK = '#17110f', CR = '#f2e2bd', RD = '#8e2a1b', OC = '#dc9a45', pp = s => `<g filter="url(#paper)">${s}</g>`;
const feather = (L, w, c, rib) => `<path d="M0,0 C${w},${-L * .2} ${w * 1.05},${-L * .78} 0,${-L} C${-w * .9},${-L * .8} ${-w * .8},${-L * .2} 0,0 Z" fill="${c}"/><path d="M0,-6 V${-L * .9}${Array.from({ length: 5 }, (_, i) => ` M0,${-L * (.3 + i * .12)} l${w * .55},${-L * .06} M0,${-L * (.3 + i * .12)} l${-w * .5},${-L * .06}`).join('')}" stroke="${rib}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
const FC = [[CR, RD], [OC, IK], [CR, IK], [RD, CR]];
function wingSVG(far) {   // shoulder at (0, 0), the arm of the wing runs up and back; long feathers at the tip
  let s = ''; const bone = u => [-250 * u + 20 * Math.sin(u * 3), -150 * Math.sin(u * 1.75)];
  for (let i = 0; i < 15; i++) { const u = 1 - i / 14, [x, y] = bone(u), a = -118 + (1 - u) * 1 * -64 + 4 * Math.sin(i * 5), L = 118 + 150 * Math.pow(u, .8), c = FC[(i * 3 + (far ? 1 : 0)) % 4]; s += pp(`<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${a.toFixed(1)})">${feather(L, 15 + 5 * u, c[0], c[1])}</g>`); }
  for (let i = 0; i < 13; i++) { const u = 1 - i / 12, [x, y] = bone(u), a = -112 + (1 - u) * -60, c = FC[(i + 2) % 4]; s += pp(`<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${a.toFixed(1)})">${feather(66 + 50 * u, 13, c[0], c[1])}</g>`); }
  let sc = ''; for (let i = 0; i <= 13; i++) { const [x, y] = bone(i / 13); sc += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(22 - i * .75).toFixed(1)}" fill="${IK}"/>`; }
  let dt = ''; for (let i = 0; i <= 13; i++) { const [x, y] = bone(i / 13); dt += `<path d="M${(x - 9).toFixed(1)},${(y + 3).toFixed(1)} q9,-13 18,0" stroke="${CR}" stroke-width="2.6" fill="none"/>`; }
  return s + pp(sc) + dt;
}
const HEAD = `<path d="M-24,34 L-27,6 C-46,-8 -44,-50 -8,-54 C18,-56 31,-42 30,-28 L46,-5 L34,-1 L37,6 L32,10 L34,17 C32,26 22,28 11,26 L13,42 Z" fill="${IK}"/>`;
const HAIR = `<path d="M-38,-16 C-20,-24 10,-28 30,-26" stroke="${RD}" stroke-width="8" fill="none"/>${Array.from({ length: 7 }, (_, i) => `<path d="M${-34 + i * 10},${-31 - 7 * Math.sin(i * .55 + .3)} q5,-10 10,0" stroke="${CR}" stroke-width="2.4" fill="none"/>`).join('')}<path d="M-36,-6 q-4,10 4,16 M-28,-8 q-4,12 4,22 M-20,-9 q-3,12 5,24" stroke="${CR}" stroke-width="2.4" fill="none"/><path d="M4,-14 q12,-10 23,0 q-11,8 -23,0 Z" fill="${CR}"/><circle cx="16" cy="-14" r="4" fill="${IK}"/><path d="M2,-22 q13,-9 26,-2" stroke="${CR}" stroke-width="2.4" fill="none"/><path d="M24,12 h9" stroke="${CR}" stroke-width="2.2"/>`;
const THIGH = `<path d="M-17,-10 C-22,30 -15,64 -10,88 H12 C20,60 24,24 18,-10 Z" fill="${IK}"/><path d="M10,2 C14,30 10,58 5,80" stroke="${CR}" stroke-width="2.4" fill="none"/>`;
const SHIN = `<path d="M-11,-6 C-19,20 -14,52 -8,80 L-6,92 H34 C36,84 26,80 12,78 C10,50 14,20 11,-6 Z" fill="${IK}"/><path d="M-3,8 C-7,28 -5,46 -1,62" stroke="${CR}" stroke-width="2.4" fill="none"/><path d="M-8,74 H12 M-7,82 H16" stroke="${OC}" stroke-width="3"/>`;
const UARM = `<path d="M-13,-8 C-15,20 -12,44 -9,66 H10 C14,42 16,18 13,-8 Z" fill="${IK}"/><path d="M-13,44 H13 M-12,51 H12" stroke="${OC}" stroke-width="3"/>`;
const FARM = `<path d="M-9,-6 C-11,20 -8,40 -7,58 L-10,72 L-3,86 L3,74 L6,88 L11,72 L8,56 C10,36 11,18 9,-6 Z" fill="${IK}"/>`;
const TORSO = `<path d="M-30,-66 C-10,-78 22,-76 32,-60 C40,-30 30,-6 24,14 L30,74 L16,68 L6,80 L-8,68 L-22,80 L-34,66 L-26,14 C-36,-14 -40,-44 -30,-66 Z" fill="${RD}"/><path d="M-26,14 H24" stroke="${IK}" stroke-width="10"/><path d="M-26,14 H24" stroke="${CR}" stroke-width="2.4" stroke-dasharray="5 5"/><path d="M-22,22 L-24,68 M-8,22 L-9,62 M6,22 L7,72 M18,22 L20,64" stroke="${CR}" stroke-width="2.4"/><path d="M-22,-62 C-6,-40 8,-40 26,-60 M-24,-20 C-8,-8 10,-8 26,-20" stroke="${CR}" stroke-width="2.4" fill="none"/>${[-18, -4, 10].map(x => `<circle cx="${x}" cy="-30" r="3.4" fill="${CR}"/>`).join('')}`;
function icarus(parent) {
  const g = mk('g', {}, parent);
  g.innerHTML = `<g data-p="wF">${wingSVG(1)}</g><g data-p="aF">${pp(UARM)}<g data-p="fF">${pp(FARM)}</g></g><g data-p="lF">${pp(THIGH)}<g data-p="sF">${pp(SHIN)}</g></g><g data-p="lN">${pp(THIGH)}<g data-p="sN">${pp(SHIN)}</g></g>${pp(TORSO)}<g data-p="wN">${wingSVG(0)}</g><g data-p="hd">${pp(HEAD)}${HAIR}</g><g data-p="aN">${pp(UARM)}<g data-p="fN">${pp(FARM)}</g></g>`;
  bakeAll(g); const p = pieces(g), R = { x: 0, y: 0, s: 1, rot: 0, flap: 0, head: 0, aN: -140, fN: -10, aF: -120, fF: -10, lN: 20, sN: 30, lF: 50, sF: 60, fold: 0 };
  return { g, p, pose(o, f) { o = { ...R, ...o }; const j = k => .3 * jit(f >> 1, k);
    tf(g, `translate(${(o.x + j(1)).toFixed(1)},${(o.y + j(2)).toFixed(1)}) scale(${o.s}) rotate(${o.rot.toFixed(2)})`);
    const w = o.flap;   // -1 down … 1 up
    tf(p.wN, `translate(-16,-40) rotate(${(8 + 34 * w + o.fold * -50).toFixed(1)}) scale(${(1 - .14 * Math.abs(w)).toFixed(3)},${(1 - .10 * (1 - w) * .5).toFixed(3)})`);
    tf(p.wF, `translate(14,-54) rotate(${(34 + 26 * w + o.fold * -60).toFixed(1)}) scale(.94)`);
    tf(p.hd, `translate(4,-104) rotate(${(o.head + j(3)).toFixed(1)})`);
    for (const [a, b, x, y, q, r] of [['aN', 'fN', 14, -54, o.aN, o.fN], ['aF', 'fF', 22, -56, o.aF, o.fF]]) { tf(p[a], `translate(${x},${y}) rotate(${(q + j(5)).toFixed(1)})`); tf(p[b], `translate(0,60) rotate(${r.toFixed(1)})`); }
    for (const [a, b, x, q, r] of [['lN', 'sN', -10, o.lN, o.sN], ['lF', 'sF', 10, o.lF, o.sF]]) { tf(p[a], `translate(${x},58) rotate(${q.toFixed(1)})`); tf(p[b], `translate(0,82) rotate(${r.toFixed(1)})`); } } };
}
// loose feathers: each one rocks as it sinks
function feathers(parent, n, s = 1) {
  const L = Array.from({ length: n }, (_, i) => { const g = mk('g', {}, parent), c = FC[i % 4]; g.innerHTML = pp(feather(90 + (i * 37 % 50), 15, c[0], c[1])); bakeAll(g); return g; });
  return { pose(q, at) { L.forEach((g, i) => { const v = at(i, q); vis(g, !!v); if (v) tf(g, `translate(${v[0].toFixed(1)},${v[1].toFixed(1)}) rotate(${v[2].toFixed(1)}) scale(${(s * (v[3] || 1)).toFixed(3)},${(s * (v[4] || v[3] || 1)).toFixed(3)})`); }); } };
}
const SUNX = 1040, SUNY = -1330;
