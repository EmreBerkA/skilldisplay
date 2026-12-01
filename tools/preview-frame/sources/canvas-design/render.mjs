// Serves poster.html with the skill's own fonts and writes the print as PNG (and PDF).
// usage: FONTS=/path/to/skills/canvas-design/canvas-fonts node render.mjs [--out thirteen-moons] [--scale 3]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // NODE_PATH finds a global install
const here = path.dirname(new URL(import.meta.url).pathname);
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const out = arg('out', 'thirteen-moons'), scale = +arg('scale', 3), fonts = process.env.FONTS;
if (!fonts) throw new Error('set FONTS to the skill\'s canvas-fonts folder');
const types = { '.html': 'text/html', '.mjs': 'text/javascript', '.ttf': 'font/ttf' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  const f = u.startsWith('/fonts/') ? path.join(fonts, path.basename(u)) : path.join(here, path.basename(u));
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
}).listen(0);
const port = srv.address().port;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: scale });
await page.goto(`http://127.0.0.1:${port}/poster.html`);
await page.waitForFunction(() => window.__ready === true);
await page.screenshot({ path: out + '.png' });
if (process.argv.includes('--pdf')) await page.pdf({ path: out + '.pdf', width: '1920px', height: '1080px', printBackground: true, pageRanges: '1' });
console.log(`wrote ${out}.png · ${1920 * scale}×${1080 * scale}`);
await browser.close(); srv.close();
