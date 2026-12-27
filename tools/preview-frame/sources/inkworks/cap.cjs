// node cap.cjs <root> <outdir> <from> <to> [step] : frames of film.html, from a server on 127.0.0.1
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [root, out, a, b, step] = process.argv.slice(2); const T = { '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg' };
const sv = http.createServer((q, r) => { const p = path.join(root, path.normalize(decodeURIComponent(q.url.split('?')[0]))); if (!p.startsWith(root) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
sv.listen(0, '127.0.0.1', async () => {
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await br.newPage({ viewport: { width: 1920, height: 1080 }, colorScheme: 'light' }); p.setDefaultTimeout(20000); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log(m.text()));
  await p.goto(`http://127.0.0.1:${sv.address().port}/film.html`); await p.waitForFunction('window.ready');
  if (process.env.DBG) console.log(JSON.stringify(await p.evaluate('window.dbg')));
  for (let f = +a; f < +b; f += +(step || 1)) { await p.evaluate((f) => window.frameAt(f), f); await p.screenshot({ path: `${out}/f${String(f).padStart(4, '0')}.png` }); }
  await br.close(); sv.close();
});
