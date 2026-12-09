// Films the Frontend Slides preview frame by frame: 1920x1080, 30 fps.
// Serves this folder over a local HTTP server, inlines the skill's viewport-base.css where the decks
// say /*@viewport-base.css@*/ (the file is the skill's, so it is not stored here), and answers the
// decks' Google Fonts requests with the same OFL fonts from @fontsource, so a recording needs no network.
//
//   node film.mjs --skill <frontend-slides checkout> --out lamp.mp4
//   node film.mjs --skill <…> --stills 1.0,4.0,8.5 --out study      study stills only (ascending)
//   node film.mjs --skill <…> --export out/                          write the finished HTML files (+ assets/)
//   node film.mjs --skill <…> --slides study                         one still per deck slide, after its reveal
// The decks' images live in assets/ (made by plates/make-images.mjs; not stored in the repo).
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, writeFileSync, readdirSync, cpSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const SKILL = arg('skill', process.env.FRONTEND_SLIDES);
if (!SKILL) { console.error('--skill <path to the frontend-slides checkout> is required'); process.exit(1); }
const OUT = arg('out', 'lamp.mp4');
const STILLS = arg('stills', null);
const EXPORT = arg('export', null);
const SLIDES = arg('slides', null);
const CREDITS = process.argv.includes('--credits');   // explainer clip: adds the image credit line at the end
const FPS = 30;

const base = readFileSync(join(SKILL, 'viewport-base.css'), 'utf8');
const page = name => readFileSync(join(here, name), 'utf8').replace('/*@viewport-base.css@*/', () => base);

if (EXPORT) {
  mkdirSync(EXPORT, { recursive: true });
  for (const f of ['what-the-lamp-found.html', 'style-a.html', 'style-b.html', 'style-c.html']) writeFileSync(join(EXPORT, f), page(f));
  cpSync(join(here, 'assets'), join(EXPORT, 'assets'), { recursive: true });
  console.log('wrote 4 files and assets/ to ' + EXPORT);
  process.exit(0);
}

// Google Fonts family -> @fontsource stylesheets (family names rewritten to match the decks)
const FONTS = {
  'Gloock': [['@fontsource/gloock/400.css']],
  'Martian Mono': [['@fontsource-variable/martian-mono/wdth.css', 'Martian Mono Variable']],
  'Archivo': [['@fontsource/archivo/800.css']],
  'Nunito': [['@fontsource/nunito/400.css'], ['@fontsource/nunito/600.css']],
  'Stardos Stencil': [['@fontsource/stardos-stencil/400.css'], ['@fontsource/stardos-stencil/700.css']],
  'Barlow Condensed': [['@fontsource/barlow-condensed/600.css'], ['@fontsource/barlow-condensed/800.css']],
};
const nm = join(here, 'node_modules');
let origin = '';
function fontCss(url) {
  const fams = new URL(url).searchParams.getAll('family').map(f => f.split(':')[0].replace(/\+/g, ' '));
  let css = '';
  for (const fam of fams) for (const [file, alias] of FONTS[fam] || []) {
    let c = readFileSync(join(nm, file), 'utf8').replace(/url\(\.\/files\//g, `url(${origin}/node_modules/${dirname(file)}/files/`);
    if (alias) c = c.split(`'${alias}'`).join(`'${fam}'`);
    css += c;
  }
  return css;
}

const types = { '.png': 'image/png', '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const server = createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '');
  if (p.includes('..')) { res.writeHead(403).end(); return; }
  try {
    const body = p.endsWith('.html') ? page(p) : readFileSync(join(here, p));
    res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }).end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
origin = `http://127.0.0.1:${server.address().port}`;

const { chromium } = require('playwright');
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, route => {
  const u = route.request().url();
  if (u.startsWith('https://fonts.googleapis.com/css')) return route.fulfill({ contentType: 'text/css', body: fontCss(u) });
  return route.abort();
});
const tab = await ctx.newPage();
tab.on('pageerror', e => console.error('page error:', e.message));
if (SLIDES) {
  mkdirSync(SLIDES, { recursive: true });
  for (const f of ['style-a.html', 'style-b.html', 'style-c.html', 'what-the-lamp-found.html']) {
    await tab.goto(origin + '/' + f);
    await tab.evaluate(() => document.fonts.ready);
    const n = await tab.evaluate(() => document.querySelectorAll('.slide').length);
    for (let i = 0; i < n; i++) {
      await tab.evaluate(k => window.deck.showSlide(k), i);
      await tab.waitForTimeout(4200);
      await tab.screenshot({ path: join(SLIDES, `${f.replace('.html', '')}-${i + 1}.png`) });
    }
  }
  await browser.close(); server.close(); process.exit(0);
}
await tab.goto(origin + '/film.html' + (CREDITS ? '?credits' : ''));
await tab.evaluate(() => window.__ready);
await tab.waitForTimeout(300);
const END = await tab.evaluate(() => window.__end);

if (STILLS) {
  mkdirSync(OUT, { recursive: true });
  for (const ts of STILLS.split(',').map(Number)) {
    await tab.evaluate(t => window.__frame(t), ts);
    await tab.screenshot({ path: join(OUT, `t${ts.toFixed(2).padStart(5, '0')}.png`) });
  }
} else {
  const N = Math.round(END * FPS);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-crf', '8', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', OUT],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < N; f++) {
    await tab.evaluate(t => window.__frame(t), f / FPS);
    const buf = await tab.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 60 === 0) process.stdout.write(`frame ${f}/${N}\n`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  console.log(`wrote ${N} frames to ${OUT}`);
}
await browser.close();
server.close();
