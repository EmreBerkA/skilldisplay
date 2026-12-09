#!/usr/bin/env node
// Renders the built game (dist/) frame by frame at 1920x1080 into numbered PNGs.
// The film hook replays the race from the gun with a fixed step, so every frame is exact
// however slow software WebGL (SwiftShader) is. Frames must be rendered in order per process;
// a process that starts mid-film replays the race up to its first frame.
//   node film/render.mjs --out frames [--from 0] [--to 300] [--only 0,90,240]
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, join, resolve, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(`--${n}`); return i === -1 ? d : args[i + 1]; };
const out = resolve(opt('out', 'frames'));
const from = Number(opt('from', '0'));
const to = Number(opt('to', '300'));
const only = opt('only') ? opt('only').split(',').map(Number) : null;
mkdirSync(out, { recursive: true });

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const server = createServer((req, res) => {
  let p = normalize(join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html');
  if (!p.startsWith(root) || !existsSync(p)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' });
  res.end(readFileSync(p));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const port = server.address().port;

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text()); });
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.goto(`http://127.0.0.1:${port}/?film`);
await page.waitForFunction(() => window.__SKERROW_READY__, null, { timeout: 180000 });

const list = only ?? Array.from({ length: to - from }, (_, i) => from + i);
const t0 = Date.now();
for (const [k, f] of list.entries()) {
  await page.evaluate((fr) => window.__SKERROW_FILM__.renderFrame(fr), f);
  await page.screenshot({ path: join(out, `f${String(f).padStart(4, '0')}.png`), type: 'png' });
  if (k % 10 === 0 || only) {
    const s = await page.evaluate(() => window.__SKERROW_FILM__.state());
    console.log(`frame ${f} (${k + 1}/${list.length}, ${((Date.now() - t0) / 1000).toFixed(1)}s) t=${s.t.toFixed(2)} ${s.speedKn.toFixed(1)}kn heel=${s.heel.toFixed(2)} lifted=${s.lifted} gate=${s.gate} delta=${s.delta.toFixed(2)} runners=${s.runnersY} ww=${s.windward}`);
  }
}
await browser.close();
server.close();
console.log(`wrote ${list.length} frames to ${out} in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
