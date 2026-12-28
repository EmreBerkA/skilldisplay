// Scrolls the real page: node film.cjs siteDir outDir WxH all|t,t,...
const { chromium } = require('playwright'), fs = require('fs'), http = require('http'), path = require('path');
const [site, out, size, what] = process.argv.slice(2), [w, h] = size.split('x').map(Number), DUR = 11.5;
// time -> scroll: a person's hand on the wheel, and a stop at each piece
const P = [[0, 0], [.9, 0], [2.5, .21], [3.5, .33], [4.35, .41], [5.3, .41], [6.15, .57], [7.0, .57], [7.85, .725], [8.65, .725], [9.85, .97], [11.5, .97]];
const at = (t) => { const n = P.length, d = P.slice(1).map((q, i) => (q[1] - P[i][1]) / (q[0] - P[i][0])), m = P.map((_, i) => i && i < n - 1 && d[i - 1] * d[i] > 0 ? 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]) : 0), i = Math.min(n - 2, P.findLastIndex((q) => q[0] <= t)), H = P[i + 1][0] - P[i][0], s = (t - P[i][0]) / H; return (2 * s ** 3 - 3 * s * s + 1) * P[i][1] + (s ** 3 - 2 * s * s + s) * H * m[i] + (3 * s * s - 2 * s ** 3) * P[i + 1][1] + (s ** 3 - s * s) * H * m[i + 1]; };
(async () => {
  fs.mkdirSync(out, { recursive: true }); const types = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.jpg': 'image/jpeg' };
  const srv = http.createServer((q, r) => { const f = path.join(site, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(path.resolve(site)) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || '' }); fs.createReadStream(f).pipe(r); }); await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: +(process.argv[6] || 1) }); p.on('console', (m) => /GPU stall|GL Driver/.test(m.text()) || console.log(m.type(), m.text().slice(0, 300))); p.on('pageerror', (e) => console.log('ERR', e.message)); p.setDefaultTimeout(180000);
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?film=1`); await p.waitForFunction(() => window.ready); await p.evaluate(() => frame(0));
  const fr = what === 'all' ? Array.from({ length: DUR * 30 }, (_, i) => i) : what.includes('-') ? (([a, c]) => Array.from({ length: c - a }, (_, i) => a + i))(what.split('-').map(Number)) : what.split(',').map((t) => Math.round(t * 30));
  let last; // while walking, five pictures per frame (half-open shutter), averaged by blur.py; while standing, one
  for (const f of fr) { const n4 = String(f + 1).padStart(4, '0'), ps = [0, 1, 2, 3, 4].map((k) => at(f / 30 + k / 5 / 60)); if (new Set(ps.map((x) => x.toFixed(6))).size === 1) { const key = ps[0].toFixed(6); if (last && last[0] === key) { fs.copyFileSync(last[1], `${out}/${n4}_0.png`); continue; } last = [key, `${out}/${n4}_0.png`]; await p.evaluate((x) => frame(x), ps[0]); await p.screenshot({ path: last[1] }); continue; }
    for (const [k, x] of ps.entries()) { await p.evaluate((x) => frame(x), x); await p.screenshot({ path: `${out}/${n4}_${k}.png` }); } }
  await b.close(); srv.close();
})();
