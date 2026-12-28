// A camera over the finished page. The page's own CSS animations are stepped frame by frame: node film.cjs page.html outdir [t ...]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const KEYS = [[0, 470, 236, 860], [.75, 470, 240, 850], [1.5, 420, 428, 740], [2.45, 440, 440, 720], [3.1, 745, 330, 740], [3.75, 745, 400, 700], [4.25, 760, 450, 720], [4.9, 1150, 430, 790], [5.75, 1150, 436, 760], [6.35, 1500, 330, 740], [6.8, 1505, 345, 730], [7.95, 1510, 520, 730], [8.95, 1510, 525, 710], [10.0, 950, 534.4, 1900], [11, 950, 534.4, 1900]];
const pchip = (t, j) => { const T = KEYS.map((k) => k[0]), V = KEYS.map((k) => k[j]), n = T.length; if (t >= T[n - 1]) return V[n - 1]; const d = T.slice(1).map((x, i) => (V[i + 1] - V[i]) / (x - T[i])), m = T.map((_, i) => i && i < n - 1 && d[i - 1] * d[i] > 0 ? 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]) : 0); const i = T.findLastIndex((x) => x <= t), h = T[i + 1] - T[i], s = (t - T[i]) / h; return (2 * s ** 3 - 3 * s * s + 1) * V[i] + (s ** 3 - 2 * s * s + s) * h * m[i] + (3 * s * s - 2 * s ** 3) * V[i + 1] + (s ** 3 - s * s) * h * m[i + 1]; };
(async () => {
  const [page_, out, ...ts] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1900, height: 1070 } }); await p.goto('file://' + path.resolve(page_)); await p.evaluate(() => document.fonts.ready); const c = await p.context().newCDPSession(p);
  for (const f of ts.length ? ts.map((t) => Math.round(t * 30)) : Array.from({ length: 330 }, (_, i) => i)) {
    const t = f / 30; await p.evaluate((t) => { document.querySelectorAll('svg[role=img] [class]').forEach((e) => { e.style.animationPlayState = 'paused'; e.style.animationDelay = -t + 's'; e.getBoundingClientRect(); }); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }, t);
    const w = pchip(t, 3), h = w * 9 / 16, r = await c.send('Page.captureScreenshot', { format: 'png', clip: { x: pchip(t, 1) - w / 2, y: Math.max(0, pchip(t, 2) - h / 2), width: w, height: h, scale: 1920 / w } });
    fs.writeFileSync(`${out}/${String(f + 1).padStart(4, '0')}.png`, Buffer.from(r.data, 'base64'));
  }
  await b.close();
})();
