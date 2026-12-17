// Renders the replay frame by frame: serves this folder on localhost, opens index.html?film in
// headless Chromium at 1920x1080 and writes one PNG per frame.
// Usage: node film/render.mjs --out frames [--page index.html|film/method.html] [--from 0] [--to 354] [--only 0,120,240]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // the machine's Playwright
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const out = arg('out', 'frames');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
const server = createServer(async (req, res) => {
  const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
  if (p.includes('..')) { res.writeHead(403).end(); return; }
  try { const body = await readFile(join(root, p || 'index.html')); res.writeHead(200, { 'content-type': TYPES[extname(p)] ?? 'application/octet-stream' }).end(body); }
  catch { res.writeHead(404).end(); }
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const port = server.address().port;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
page.on('console', (m) => console.log('[page]', m.text()));
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.goto(`http://127.0.0.1:${port}/${arg('page', 'index.html')}?film`);
await page.waitForSelector('body[data-ready="1"]', { timeout: 120000 });
const seconds = await page.evaluate(() => window.__TUSSOCK__.seconds);
console.log(JSON.stringify(await page.evaluate(() => window.__TUSSOCK__.info.raceAtFilm)));
const total = Math.round(seconds * 30);
const only = arg('only', null);
const frames = only ? only.split(',').map(Number) : [...Array(total).keys()].slice(Number(arg('from', 0)), Number(arg('to', total)));
await mkdir(out, { recursive: true });
for (const n of frames) {
  await page.evaluate((k) => window.__TUSSOCK__.renderFrame(k), n);
  await page.screenshot({ path: `${out}/f${String(n).padStart(4, '0')}.png` });
}
console.log(`rendered ${frames.length} frames of ${total}`);
await browser.close();
server.close();
