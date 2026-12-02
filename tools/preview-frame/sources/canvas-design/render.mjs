// Serves art.html with the skill's own fonts and writes PNGs (and a three-page PDF).
// usage: FONTS=/path/to/skills/canvas-design/canvas-fonts node render.mjs --out torn-cadence
//          [--scale 3] [--stage 4] [--view sheet|0|1|2] [--pdf]
//   --pdf writes <out>.pdf: the three prints, one per page, each at 2400x3200 px
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // NODE_PATH finds a global install
const here = path.dirname(new URL(import.meta.url).pathname);
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const out = arg('out', 'torn-cadence'), scale = +arg('scale', 3), stage = +arg('stage', 4), view = arg('view', 'sheet');
const fonts = process.env.FONTS;
if (!fonts) throw new Error("set FONTS to the skill's canvas-fonts folder");
const types = { '.html': 'text/html', '.ttf': 'font/ttf', '.png': 'image/png' };
const extra = new Map();
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (extra.has(u)) { r.writeHead(200, { 'content-type': 'image/png' }); return r.end(extra.get(u)); }
  const f = u.startsWith('/fonts/') ? path.join(fonts, path.basename(u)) : path.join(here, path.basename(u));
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
}).listen(0);
const base = `http://127.0.0.1:${srv.address().port}`;
const browser = await chromium.launch({ args: ['--js-flags=--max-old-space-size=8192'] });

async function shot(v, s, st, file) {
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  page.on('console', m => { if (m.type() === 'error') console.error(m.text()); });
  const t0 = Date.now();
  await page.goto(`${base}/art.html?scale=${s}&stage=${st}&view=${v}`);
  await page.waitForFunction(() => window.__ready === true || window.__error, null, { timeout: 0, polling: 500 });
  const err = await page.evaluate(() => window.__error); if (err) throw new Error(err);
  // read the canvas pixels directly: no page scaling, exact size
  const b64 = await page.evaluate(() => document.getElementById('out').toDataURL('image/png').split(',')[1]);
  const buf = Buffer.from(b64, 'base64'); fs.writeFileSync(file, buf);
  const [w, h] = await page.evaluate(() => [document.getElementById('out').width, document.getElementById('out').height]);
  console.log(`wrote ${file} · ${w}×${h} · ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  await page.close(); return buf;
}

await shot(view, scale, stage, out + '.png');
if (process.argv.includes('--pdf')) {
  const pages = [];
  for (const v of [0, 1, 2]) pages.push(await shot(v, 2400 / 560, 4, `${out}-${['i', 'ii', 'iii'][v]}.png`));
  pages.forEach((b, k) => extra.set(`/p${k}.png`, b));
  const page = await browser.newPage();
  await page.setContent(`<style>@page{size:300mm 400mm;margin:0}html,body{margin:0}img{display:block;width:300mm;height:400mm;page-break-after:always}</style>` +
    pages.map((_, k) => `<img src="${base}/p${k}.png">`).join(''));
  await page.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
  await page.pdf({ path: out + '.pdf', width: '300mm', height: '400mm', printBackground: true });
  console.log(`wrote ${out}.pdf · 3 pages, 300×400 mm`);
}
await browser.close(); srv.close();
