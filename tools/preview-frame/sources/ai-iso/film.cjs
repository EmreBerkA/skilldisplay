// The figure, filmed: a real cursor on the real page, the page's own clock stepped one frame at a time.  node film.cjs <dir> <outdir> <from> <to> [step]
const { chromium } = require('playwright'), fs = require('fs'); const [dir, out, a, b, st] = process.argv.slice(2);
const cl = (x) => Math.min(1, Math.max(0, x)), seg = (t, p, q) => cl((t - p) / (q - p)), io = (x) => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2, mix = (p, q, k) => p + (q - p) * k;
// camera: centre and width of the view, in the figure's own units
const CAM = [[0, 800, 450, 1600], [1.5, 800, 450, 1600], [2.3, 850, 400, 1180], [5.3, 850, 410, 1140], [6.0, 850, 400, 1180], [7.2, 770, 330, 760], [8.55, 785, 340, 700], [9.25, 900, 545, 840], [12.2, 900, 545, 800]];
const cam = (t) => { let i = CAM.findIndex((k, j) => j === CAM.length - 1 || t < CAM[j + 1][0]); const p = CAM[i], q = CAM[Math.min(CAM.length - 1, i + 1)], k = p === q ? 0 : io(seg(t, p[0], q[0])); return [1, 2, 3].map((n) => mix(p[n], q[n], k)); };
(async () => {
  const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 1920, height: 1080 } }); p.setDefaultTimeout(15000); p.on('pageerror', (e) => console.log('ERR', e.message)); await p.clock.install({ time: 0 });
  await p.goto('file://' + dir + '/fig/index.html'); await p.evaluate(() => document.fonts.ready);
  await p.addStyleTag({ content: '.face{stroke-width:2.3} .detail{stroke-width:1.8} #fig{width:1920px!important;border-radius:0!important} .row{font-size:21px;left:64px!important;right:64px!important} .row.t{top:58px!important} .row.b{bottom:58px!important} #cursor{pointer-events:none;position:absolute;left:0;top:0;width:44px;z-index:9;filter:drop-shadow(0 3px 5px #000a)}' });
  await p.evaluate(() => { const c = document.createElement('div'); c.id = 'cursor'; c.innerHTML = '<svg viewBox="0 0 24 24" style="position:static;width:44px;height:44px"><path d="M4 2 L4 19 L8.6 14.9 L11.6 21.6 L14.6 20.3 L11.7 13.8 L18 13.6 Z" fill="#f4f3ee" stroke="#141516" stroke-width="1.3" stroke-linejoin="round"/></svg>'; document.body.append(c);
    const L = [...document.querySelectorAll('#stage .face, #stage .detail')].filter((e) => e.getTotalLength && !e.closest('#cur')); L.forEach((e, i) => { e._l = e.getTotalLength() || 1; e._i = i / L.length; }); window.draw = (k) => { document.querySelectorAll('#stage > g, #stage > path').forEach(() => 0); L.forEach((e) => { if (!e.isConnected) return; const q = Math.min(1, Math.max(0, (k * 1.55 - e._i) / .55)); e.style.strokeDasharray = q < 1 ? '1 1' : ''; e.setAttribute('pathLength', q < 1 ? 1 : ''); if (q >= 1) e.removeAttribute('pathLength'); e.style.strokeDashoffset = q < 1 ? 1 - q : ''; e.style.fillOpacity = q < 1 ? q * q : ''; }); const f = Math.min(1, Math.max(0, (k - .55) / .45)); document.querySelectorAll('#stage text, #stage .bulb, #stage .mark').forEach((e) => e.style.opacity = f < 1 ? f : ''); document.querySelectorAll('#cat, #lever').forEach((e) => e.style.opacity = f < 1 ? f : ''); }; });
  await p.clock.pauseAt(60000);                                   // from here on only runFor moves the page's time
  let last = 0, down = false; const F = 30, pt = async (x, y, z) => p.evaluate(([x, y, z]) => { const s = document.querySelector('#stage'), q = s.createSVGPoint(); [q.x, q.y] = P(x, y, z); const r = q.matrixTransform(s.getScreenCTM()); return [r.x, r.y]; }, [x, y, z]);
  const arc = (k) => { const g = k * 1.72 - .10; return [160, -15 + Math.sin(g) * 104, 132 + Math.cos(g) * 104]; };      // the knob's own path
  const hand = async (t, t0) => { const k = io(seg(t, t0 - .9, t0 - .1)), q = await pt(...arc(t < t0 ? 0 : io(seg(t, t0, t0 + .30)))); return [mix(1500, q[0], k), mix(960, q[1], k)]; };
  for (let f = 0; f < +b; f++) {
    const t = f / F, ms = Math.round((f + 1) * 1000 / F); const [cx, cy, w] = cam(t); await p.evaluate(([x, y, w]) => document.querySelector('#stage').setAttribute('viewBox', `${x - w / 2} ${y - w * 9 / 32} ${w} ${w * 9 / 16}`), [cx, cy, w]);
    let xy = [2100, 1200];
    for (const [t0, off] of [[2.15, 3.0], [6.1, 7.0]]) if (t > t0 - 1 && t < off) { xy = await hand(t, t0); if (t >= t0 && !down && t < t0 + .1) { await p.mouse.move(...xy); await p.mouse.down(); down = true; } if (down) await p.mouse.move(...xy); if (down && t > t0 + .36) { await p.mouse.up(); down = false; } if (t > t0 + .42) { const k = io(seg(t, t0 + .42, off)); xy = [mix(xy[0], 1720, k), mix(xy[1], 1240, k)]; } }
    await p.clock.runFor(ms - last); last = ms;
    if (f >= +a && (f - +a) % +(st || 1) === 0) { await p.evaluate(([x, y, k]) => { const c = document.querySelector('#cursor'); c.style.transform = `translate(${x - 7}px,${y - 4}px)`; draw(k); }, [...xy, seg(t, 0, 1.35)]); await p.screenshot({ path: `${out}/f${String(f).padStart(4, '0')}.png` }); }
  }
  console.log(await p.textContent('#read')); await br.close();
})();
