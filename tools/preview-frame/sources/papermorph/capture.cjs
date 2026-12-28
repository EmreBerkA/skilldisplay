// node capture.cjs <site root> <outdir> <beat> <from s> <to s> <step s> : the book's page, sought frame by frame (1920x1080)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [root, out, beat, a, b, st] = process.argv.slice(2), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const sv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), p = path.join(root, path.normalize(u.endsWith('/') ? u + 'index.html' : u)); if (!p.startsWith(root) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
sv.listen(0, '127.0.0.1', async () => {
  fs.mkdirSync(out, { recursive: true }); const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1.2 }); p.setDefaultTimeout(60000); p.on('pageerror', (e) => console.log('ERR', e.stack.slice(0, 400))); p.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(m.text().slice(0, 300)));
  await p.goto(`http://127.0.0.1:${sv.address().port}/icarus/ch01/?beat=${beat}&t=${a}`); await p.waitForTimeout(5000);
  await p.addStyleTag({ content: '#stage{position:fixed!important;inset:0!important;width:1600px!important;height:900px!important;max-width:none!important;max-height:none!important;z-index:999;border-radius:0!important;transform:none!important} #caption{position:fixed!important;z-index:1000!important;left:50%!important;right:auto!important;top:auto!important;bottom:52px!important;transform:translateX(-50%)!important;width:max-content!important;max-width:1500px!important}' });
  await p.evaluate(() => { P.started = true; setPlaying(true); P.playing = false; });
  await p.evaluate(() => { for (let e = document.getElementById('stage').parentElement; e && e !== document.documentElement; e = e.parentElement) Object.assign(e.style, { transform: 'none', overflow: 'visible', contain: 'none', filter: 'none', willChange: 'auto', containerType: 'normal' }); });
  for (let t = +a; t < +b - 1e-6; t += +st) { await p.evaluate((t) => { P.started = true; P.playing = false; P.t = t; evalTo(t); if (typeof ui === 'function') ui(); }, t); await p.screenshot({ path: `${out}/b${beat}_${String(Math.round(t * 30)).padStart(4, '0')}.png` }); }
  await br.close(); sv.close();
});
