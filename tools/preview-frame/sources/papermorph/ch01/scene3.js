/* scene3: he goes through the sun. The picture was the side of a jar, and he is not in it any more. */
'use strict';
const HOLE = 'M610,250 H990 L974,610 H626 Z';
function burst(parent) {   // paper torn open from behind, in three replacements
  const st = [.35, .75, 1].map((k, n) => { const g = mk('g', { transform: `translate(${SUNX},${SUNY})` }, parent); let hole = '', fl = ''; const N = 13;
    for (let i = 0; i < N; i++) { const a = i / N * 2 * Math.PI + .2, a2 = (i + 1) / N * 2 * Math.PI + .2, m = (a + a2) / 2, r = 200 * k * (.9 + .12 * Math.sin(i * 4)), R = r * (1.32 + .26 * Math.sin(i * 7 + 1)); hole += `${i ? 'L' : 'M'}${r * Math.cos(a)},${r * Math.sin(a)} L${r * 1.05 * Math.cos(m)},${r * 1.05 * Math.sin(m)} `;
      fl += pp(`<path d="M${r * Math.cos(a)},${r * Math.sin(a)} Q${R * .98 * Math.cos(a + .1)},${R * .98 * Math.sin(a + .1)} ${R * Math.cos(m + .1 * Math.sin(i * 5))},${R * Math.sin(m + .1 * Math.sin(i * 5))} L${r * Math.cos(a2)},${r * Math.sin(a2)} Z" fill="${['#fbf0d6', '#e9d3a4', '#f6e6c2'][i % 3]}"/>`); }
    g.innerHTML = `<path d="${hole}Z" fill="#0c0807"/>${fl}`; bakeAll(g); return g; });
  return i => st.forEach((g, n) => vis(g, n === i));
}
function scene3(p, D) {
  const jar = paperCam(p, 'jar', { x: 800, y: 430, z: 4.4 }, { after: 'wall', stages: ['jar'] }), OUT = .42;
  jar.to({ x: 800, y: 518, z: .885 }, OUT + .05, 1.75);
  const id = mk('defs', {}, jar.root); id.innerHTML = `<clipPath id="pnl"><path d="${HOLE}"/></clipPath><radialGradient id="spot" cx="800" cy="400" r="900" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffc98a" stop-opacity=".34"/><stop offset=".4" stop-color="#e08a48" stop-opacity=".16"/><stop offset=".8" stop-color="#803c18" stop-opacity="0"/></radialGradient><radialGradient id="dim" cx="800" cy="440" r="1050" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset=".38" stop-color="#e6d8c8"/><stop offset=".62" stop-color="#8b7a6c"/><stop offset=".85" stop-color="#3a302a"/><stop offset="1" stop-color="#17120f"/></radialGradient>`;
  const clip = mk('g', { 'clip-path': 'url(#pnl)' }, jar.stage), inn = mk('g', { transform: 'translate(800,430) scale(.42) translate(-800,-450)' }, clip), pan = paperCam(inn, 'panel', { x: SUNX, y: SUNY, z: .75 });
  const tear = burst(pan.stage), last = icarus(pan.stage), front = jar.stageAt.jar;
  const cardLab = prop(front, `<g font-family="Marcellus" text-anchor="middle" fill="#241a14"><text x="800" y="926" font-size="64" letter-spacing="12">ICARUS</text><text x="800" y="984" font-size="41">Greek jar, 460 BC. Figure missing.</text></g>`);
  const shade = mk('g', { opacity: .34, style: 'filter:blur(7px) brightness(0)' }, front), sh = icarus(shade), me = icarus(front), one = feathers(front, 1, .55);
  const R = { x: -400, y: -400, width: 2400, height: 1700, 'pointer-events': 'none' }, top = jar.stageAt.jar.parentNode, spot = mk('g', {}, top);
  mk('rect', { ...R, fill: 'url(#dim)', style: 'mix-blend-mode:multiply' }, spot); mk('rect', { ...R, fill: 'url(#spot)', style: 'mix-blend-mode:screen' }, spot);
  stopClock(D, (q, f) => {
    pan.apply(q, f); jar.apply(q, f);
    for (const e of spot.children) e.setAttribute('opacity', '0'); const u = q - OUT, i = q < .17 ? -1 : q < .26 ? 0 : q < .36 ? 1 : 2; tear(i); st: { document.querySelectorAll('[data-tear]'); }
    vis(last.g, q < .30); if (q < .30) last.pose({ x: SUNX, y: SUNY + 40, s: .50 - .5 * q, rot: 38, flap: .6, head: -34, aN: -170, fN: -4, aF: -152, fF: -8, lN: 8, sN: 16, lF: 18, sF: 22 }, f);
    const on = q >= .30; vis(me.g, on); vis(shade, on); if (!on) { one.pose(q, () => null); return; }
    const v = jar.at(q), z = v.z, k = Math.max(0, Math.min(1, (u + .06) / 2.9)), fp = Math.cos(u * 2 * Math.PI * 1.05), L = (x0, x1, a, b) => x0 + (x1 - x0) * span(k, a, b);   // his path in the frame, whatever the camera does
    const sx = L(0, 90, 0, .25) + L(0, 440, .2, .8), sy = L(0, 90, 0, .4) - L(0, 860, .42, 1.05), S0 = .47 + .5 * span(k, 0, .5), s = S0 / z, x = v.x + (sx + 0) / z, y = v.y + (sy + 30 * (1 - k)) / z - (v.y - 430) * (1 - span(k, 0, .4)), P0 = { rot: 40 + 28 * Math.sin(k * Math.PI) - 24 * k, flap: fp * .95, head: -36, aN: -168, fN: -6, aF: -150, fF: -10, lN: 6 + 6 * fp, sN: 18, lF: 24 - 6 * fp, sF: 26 };
    for (const e of spot.children) e.setAttribute('opacity', span(4.6 - z, .3, 3.2).toFixed(3));
    me.pose({ x, y: y - 10 * fp / z, s, ...P0 }, f); sh.pose({ x: x + (20 + 100 * k) / z, y: y + (30 + 120 * k) / z, s: s * 1.04, ...P0 }, f);
    one.pose(u, (n, t) => { const v = t - 1.35; if (v < 0) return null; const yy = Math.min(792, 330 + 235 * v), z = yy >= 792 ? 0 : 1; return [1075 + 40 * Math.sin(v * 3.2) * z + (z ? 0 : 10), yy, z ? 90 + 50 * Math.sin(v * 3.2 + 1) : 96, 1]; });
  });
}
