// A camera over the page SeeCode made. The diagram's own opening animation is stepped on a slower clock: node film.cjs page.html outdir [t ...]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const KEYS = [[0, 880, 800, 900], [1.1, 880, 796, 880], [3.0, 930, 560, 1560], [4.4, 1000, 505, 980], [6.7, 1000, 512, 965], [7.7, 985, 765, 905], [8.7, 985, 770, 895], [9.8, 960, 522, 1780], [11, 960, 522, 1780]];
const pchip = (t, j) => { const T = KEYS.map((k) => k[0]), V = KEYS.map((k) => k[j]), n = T.length; if (t >= T[n - 1]) return V[n - 1]; const d = T.slice(1).map((x, i) => (V[i + 1] - V[i]) / (x - T[i])), m = T.map((_, i) => i && i < n - 1 && d[i - 1] * d[i] > 0 ? 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]) : 0); const i = T.findLastIndex((x) => x <= t), h = T[i + 1] - T[i], s = (t - T[i]) / h; return (2 * s ** 3 - 3 * s * s + 1) * V[i] + (s ** 3 - 2 * s * s + s) * h * m[i] + (3 * s * s - 2 * s ** 3) * V[i + 1] + (s ** 3 - s * s) * h * m[i + 1]; };
(async () => {
  const [page_, out, ...ts] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); // the page asks Google for its fonts: answered here from pinned npm copies, everything else outside is refused
  const F = [['Fraunces', 'fraunces', 400], ['Fraunces', 'fraunces', 500], ['IBM Plex Sans', 'ibm-plex-sans', 400], ['IBM Plex Sans', 'ibm-plex-sans', 500], ['IBM Plex Sans', 'ibm-plex-sans', 600], ['IBM Plex Mono', 'ibm-plex-mono', 400], ['IBM Plex Mono', 'ibm-plex-mono', 500]];
  const css = F.map(([n, d, w]) => `@font-face{font-family:"${n}";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`node_modules/@fontsource/${d}/files/${d}-latin-${w}-normal.woff2`).toString('base64')})}`).join('');
  await p.route(/^https?:/, (r) => (r.request().url().includes('fonts.googleapis.com/css2') ? r.fulfill({ contentType: 'text/css', body: css }) : r.abort()));
  await p.goto('file://' + path.resolve(page_)); await p.evaluate(() => document.fonts.ready); const c = await p.context().newCDPSession(p);
  for (const f of ts.length ? ts.map((t) => Math.round(t * 30)) : Array.from({ length: 330 }, (_, i) => i)) {
    const t = f / 30; await p.evaluate((t) => { document.getAnimations().forEach((a) => { a.pause(); a.currentTime = Math.max(0, t - 1.1) * 620; }); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }, t);
    const w = pchip(t, 3), h = w * 9 / 16, r = await c.send('Page.captureScreenshot', { format: 'png', clip: { x: pchip(t, 1) - w / 2, y: Math.max(0, pchip(t, 2) - h / 2), width: w, height: h, scale: 1920 / w } });
    fs.writeFileSync(`${out}/${String(f + 1).padStart(4, '0')}.png`, Buffer.from(r.data, 'base64'));
  }
  await b.close();
})();
