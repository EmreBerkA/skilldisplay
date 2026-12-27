/* night.js — the two actors of the story, the ladder, the moths and the light. Same contract as the kit's puppets. */
'use strict';
const NI = '#1d1a1a', pp = s => `<g filter="url(#paper)">${s}</g>`;
const eyesSVG = (ex, y, r) => `<g data-p="eyes"><g data-p="open">${[-1, 1].map(s => `<circle cx="${s * ex}" cy="${y}" r="${r}" fill="#fffdf4" stroke="${NI}" stroke-width="2"/>`).join('')}<g data-p="pup">${[-1, 1].map(s => `<circle cx="${s * ex}" cy="${y}" r="${r * .42}" fill="${NI}"/>`).join('')}</g></g><g data-p="shut">${[-1, 1].map(s => `<path d="M${s * ex - r},${y} Q${s * ex},${y + r * .8} ${s * ex + r},${y}" fill="none" stroke="${NI}" stroke-width="4" stroke-linecap="round"/>`).join('')}</g></g>`;
const limb = (id, w, h, c, end) => `<g data-p="${id}">${pp(`<rect x="${-w / 2}" y="-4" width="${w}" height="${h}" rx="${w / 2}" fill="${c}"/>${end}`)}</g>`;
function moonPuppet(parent) {
  const g = mk('g', {}, parent), skin = '#f2e2b4', dk = '#dcc68e';
  const boot = `<path d="M-13,44 h24 v20 h16 q8,0 8,14 h-48 Z" fill="#7a3b2a"/>`, mit = `<circle cy="78" r="17" fill="#c9553a"/>`;
  g.innerHTML = `${limb('legL', 18, 56, '#3a5566', boot)}${limb('legR', 18, 56, '#3a5566', boot)}
    <g data-p="armL">${pp(`<rect x="-8" y="-4" width="16" height="80" rx="8" fill="${dk}"/>${mit}`)}</g>
    <g data-p="disc">${pp(`<circle r="122" fill="${skin}"/>`)}${pp(`<circle cx="-70" cy="-52" r="20" fill="${dk}"/><circle cx="74" cy="46" r="24" fill="${dk}"/><circle cx="-50" cy="74" r="13" fill="${dk}"/><circle cx="58" cy="-78" r="11" fill="${dk}"/>`)}
      <g data-p="feat"><circle cx="-56" cy="26" r="17" fill="#e79a78" opacity=".6"/><circle cx="56" cy="26" r="17" fill="#e79a78" opacity=".6"/>${eyesSVG(32, -12, 17)}<use class="mouth" href="#spX" transform="translate(0,38) scale(1.3)"/></g>
      <g data-p="hat" transform="translate(6,-112) rotate(6)">${pp(`<path d="M-62,-4 C-62,-66 62,-66 62,-4 Z" fill="#3c4f63"/><rect x="-62" y="-20" width="124" height="16" fill="#c9553a"/><path d="M-92,-6 Q0,14 92,-6 Q88,10 0,16 Q-88,10 -92,-6 Z" fill="#33465a"/>`)}</g></g>
    <g data-p="armR">${pp(`<rect x="-8" y="-4" width="16" height="80" rx="8" fill="${dk}"/>`)}<g data-p="bag">${pp(`<path d="M-16,8 v-16 q0,-10 16,-10 q16,0 16,10 v16" fill="none" stroke="#3a2418" stroke-width="7"/><rect x="-54" y="6" width="108" height="76" rx="8" fill="#a8683c"/><rect x="-40" y="6" width="12" height="76" fill="#6d3f24"/><rect x="28" y="6" width="12" height="76" fill="#6d3f24"/><path d="M-20,30 l32,-8 l8,26 l-32,8 Z" fill="#e8dcbc"/><circle cx="0" cy="39" r="8" fill="#c9553a"/>`)}</g>${pp(mit)}</g>`;
  bakeAll(g); const p = pieces(g), R = { x: 0, y: 0, s: 1, rot: 0, look: 0, ey: 0, legL: 0, legR: 0, armL: 30, armR: -30, bag: true, mouth: 'smile', shut: false };
  return { g, pose(o, f) { o = { ...R, ...o }; const j = k => .35 * jit(f >> 1, k);
    tf(g, `translate(${(o.x + j(1)).toFixed(1)},${(o.y + j(2)).toFixed(1)}) scale(${o.s}) rotate(${o.rot.toFixed(2)})`);
    tf(p.legL, `translate(-38,108) rotate(${o.legL.toFixed(1)})`); tf(p.legR, `translate(38,108) rotate(${o.legR.toFixed(1)})`);
    tf(p.armL, `translate(-112,18) rotate(${(o.armL + j(6)).toFixed(1)})`); tf(p.armR, `translate(112,18) rotate(${(o.armR + j(7)).toFixed(1)})`);
    tf(p.bag, `translate(0,80) rotate(${(-o.armR - o.rot).toFixed(1)})`); vis(p.bag, o.bag);
    tf(p.feat, `translate(${(o.look * 26).toFixed(1)},${(o.ey * 10).toFixed(1)})`); tf(p.pup, `translate(${(o.look * 6).toFixed(1)},${(o.ey * 7).toFixed(1)})`); vis(p.open, !o.shut); vis(p.shut, o.shut);
    const m = g.querySelector('.mouth'), h = '#sp' + o.mouth; if (m._m !== h) m.setAttribute('href', m._m = h); } };
}
// The small street lamp: feet at (0, 0), its glass head 250 up. on: 0 dark … 1 lit
function lampPuppet(parent) {
  const g = mk('g', {}, parent), iron = '#4d8088', ir2 = '#2f5a63';
  const shoe = `<path d="M-11,28 h20 v14 h13 q8,0 8,12 h-41 Z" fill="${ir2}"/>`;
  g.innerHTML = `${limb('legL', 15, 40, iron, shoe)}${limb('legR', 15, 40, iron, shoe)}
    <g data-p="body">${pp(`<path d="M-24,0 Q-22,-26 -11,-32 L-8,-196 H8 L11,-32 Q22,-26 24,0 Z" fill="${iron}"/><rect x="-17" y="-120" width="34" height="12" rx="5" fill="${ir2}"/><rect x="-20" y="-202" width="40" height="14" rx="5" fill="${ir2}"/>`)}
    <g data-p="armL">${pp(`<rect x="-6" y="-4" width="12" height="66" rx="6" fill="${iron}"/><circle cy="64" r="13" fill="${ir2}"/>`)}</g><g data-p="armR">${pp(`<rect x="-6" y="-4" width="12" height="66" rx="6" fill="${iron}"/><circle cy="64" r="13" fill="${ir2}"/>`)}</g>
    <g data-p="head">${pp(`<path d="M-62,-306 L62,-306 L42,-202 L-42,-202 Z" fill="#8d8a72"/>`)}<g data-p="lit">${pp(`<path d="M-62,-306 L62,-306 L42,-202 L-42,-202 Z" fill="#ffd36e"/>`)}</g>${pp(`<path d="M-78,-302 L0,-362 L78,-302 Z" fill="${iron}"/><circle cy="-368" r="11" fill="${ir2}"/><path d="M-62,-306 L-42,-202 M62,-306 L42,-202" stroke="${ir2}" stroke-width="8" stroke-linecap="round"/>`)}
      <g data-p="feat">${eyesSVG(20, -264, 14)}<use class="mouth" href="#spX" transform="translate(0,-228)"/></g></g></g>`;
  bakeAll(g); const p = pieces(g), R = { x: 0, y: 0, s: 1, rot: 0, look: 0, ey: 0, legL: 0, legR: 0, armL: 14, armR: -14, head: 0, bob: 0, on: 1, mouth: 'X', shut: false };
  return { g, pose(o, f) { o = { ...R, ...o }; const j = k => .3 * jit(f >> 1, k);
    tf(g, `translate(${(o.x + j(1)).toFixed(1)},${(o.y + j(2)).toFixed(1)}) scale(${o.s}) rotate(${o.rot.toFixed(2)})`);
    tf(p.legL, `translate(-12,${-50 + o.bob}) rotate(${o.legL.toFixed(1)})`); tf(p.legR, `translate(12,${-50 + o.bob}) rotate(${o.legR.toFixed(1)})`); tf(p.body, `translate(0,${(-44 + o.bob).toFixed(1)})`);
    tf(p.armL, `translate(-8,-150) rotate(${(o.armL + j(6)).toFixed(1)})`); tf(p.armR, `translate(8,-150) rotate(${(o.armR + j(7)).toFixed(1)})`); tf(p.head, `rotate(${(o.head + j(8)).toFixed(1)},0,-200)`);
    const op = o.on.toFixed(2); if (p.lit._o !== op) p.lit.setAttribute('opacity', p.lit._o = op);
    tf(p.feat, `translate(${(o.look * 12).toFixed(1)},${(o.ey * 8).toFixed(1)})`); tf(p.pup, `translate(${(o.look * 5).toFixed(1)},${(o.ey * 6).toFixed(1)})`); vis(p.open, !o.shut); vis(p.shut, o.shut);
    const m = g.querySelector('.mouth'), h = '#sp' + o.mouth; if (m._m !== h) m.setAttribute('href', m._m = h); } };
}
function ladder(parent, x, top, bottom) {
  let s = ''; for (let y = top; y < bottom; y += 620) { const b = Math.min(bottom, y + 640); let r = ''; for (let yy = y + 40; yy < b - 10; yy += 62) r += `<rect x="-50" y="${yy}" width="100" height="13" rx="5" fill="#c08a52"/>`;
    s += pp(`<rect x="-58" y="${y}" width="16" height="${b - y}" rx="5" fill="#a8733f"/><rect x="42" y="${y}" width="16" height="${b - y}" rx="5" fill="#a8733f"/>${r}`); }
  return prop(parent, s, { transform: `translate(${x},0)` });
}
const hookSign = (parent, x, y) => { const g = prop(parent, pp(`<path d="M0,-66 L-52,-18 M0,-66 L52,-18" stroke="#d8c59a" stroke-width="4" fill="none"/><circle cy="-66" r="9" fill="#c9553a"/><rect x="-92" y="-22" width="184" height="104" rx="5" fill="#f3e9d2"/><rect x="-82" y="-12" width="164" height="84" rx="3" fill="none" stroke="#c9553a" stroke-width="4"/><text text-anchor="middle" y="22" font-family="Georgia,serif" font-size="33" font-style="italic" fill="#2a1c14">Back</text><text text-anchor="middle" y="57" font-family="Georgia,serif" font-size="33" font-style="italic" fill="#2a1c14">Monday</text>`)); return { g, pose(q) { tf(g, `translate(${x},${y}) rotate(${(3 * Math.sin(q * 2.1)).toFixed(2)},0,-66)`); } }; };
function moths(parent, n) {
  const L = Array.from({ length: n }, (_, i) => { const g = mk('g', {}, parent), c = ['#efe3c6', '#d9c7a0', '#c9ab84', '#e6cfa4'][i % 4];
    const wing = s => `<g data-p="w${s > 0 ? 'R' : 'L'}">${pp(`<path d="M0,-2 C${s * 14},-24 ${s * 38},-22 ${s * 34},-2 C${s * 32},8 ${s * 16},8 0,3 Z" fill="${c}"/><path d="M0,3 C${s * 12},6 ${s * 26},14 ${s * 18},24 C${s * 10},26 ${s * 3},14 0,6 Z" fill="${c}"/><circle cx="${s * 22}" cy="-8" r="4" fill="#7a5a3c"/>`)}</g>`;
    g.innerHTML = `${wing(-1)}${wing(1)}${pp('<ellipse rx="4.5" ry="14" cy="3" fill="#5a4030"/>')}`; bakeAll(g); return { g, p: pieces(g) }; });
  return { pose(q, at) { L.forEach((m, i) => { const [x, y, rot, s] = at(i, q), k = Math.floor(q * FPS / 1) % 2 ^ (i % 2); tf(m.g, `translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${s})`); tf(m.p.wL, `scale(${k ? 1 : .35},1)`); tf(m.p.wR, `scale(${k ? 1 : .35},1)`); }); } };
}
/* light: a dark sheet laid over the picture (multiply) with the lit places cut soft, and a warm glow (screen) */
let gl = 0;
function nightLight(root) {
  const id = 'nl' + (++gl), d = mk('defs', {}, root); d.innerHTML = `<radialGradient id="${id}h"><stop offset="0" stop-color="#000"/><stop offset=".35" stop-color="#000" stop-opacity=".82"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="900"><rect width="1600" height="900" fill="#fff"/><circle data-p="hole" fill="url(#${id}h)"/></mask><radialGradient id="${id}g"><stop offset="0" stop-color="#ffd78a" stop-opacity=".85"/><stop offset=".22" stop-color="#ffa43a" stop-opacity=".34"/><stop offset=".6" stop-color="#d9771e" stop-opacity=".08"/><stop offset="1" stop-color="#d9771e" stop-opacity="0"/></radialGradient>`;
  const dark = mk('rect', { width: 1600, height: 900, fill: '#131f45', mask: `url(#${id}m)`, style: 'mix-blend-mode:multiply' }, root), glow = mk('circle', { fill: `url(#${id}g)`, style: 'mix-blend-mode:screen' }, root), hole = d.querySelector('[data-p=hole]');
  return { set({ x, y, r, dark: a, glow: b }) { for (const [e, k] of [[hole, 1], [glow, .55]]) { e.setAttribute('cx', x.toFixed(1)); e.setAttribute('cy', y.toFixed(1)); e.setAttribute('r', Math.max(1, r * k).toFixed(1)); } dark.setAttribute('opacity', a.toFixed(3)); glow.setAttribute('opacity', b.toFixed(3)); } };
}
const toScreen = (cam, q, x, y) => { const v = cam.at(q); return [(x - v.x) * v.z + 800, (y - v.y) * v.z + 450, v.z]; };
// the story as it was written: one typed sheet, which drops away and leaves the book behind it
function storySheet(parent) {
  const L = ['One night, the Moon took the night off.', 'The smallest street lamp looked up.', 'So it filled in.', 'Nobody noticed. Except the moths.'];
  const g = prop(parent, pp(`<rect x="-640" y="-330" width="1280" height="700" fill="#f1e8d2"/>${L.map((t, i) => `<text x="-540" y="${-170 + i * 112}" font-family="'Courier Prime','Courier New',monospace" font-size="47" fill="#2b2420">${t}</text>`).join('')}`));
  return { g, pose(q, t0) { const u = Math.max(0, (Math.floor(q * FPS) / FPS - t0) / .75), k = u * u; vis(g, u < 1); tf(g, `translate(${(800 - 150 * k).toFixed(1)},${(440 + 1250 * k).toFixed(1)}) rotate(${(-1.2 - 26 * k).toFixed(2)})`); } };
}
const LADX = 1060, SKYY = -470;
