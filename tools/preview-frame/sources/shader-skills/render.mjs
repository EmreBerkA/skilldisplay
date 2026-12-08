// Renders the shot frame by frame in headless Chromium (WebGL2; SwiftShader when there is no GPU).
//   node render.mjs --build build --size 1920x1080 --frames 0-314 --out master.mkv
//   node render.mjs --build build --size 960x540 --stills 0,90,180,270 --dir stills [--debug 3]
// --build: folder holding the bundled buffer-a.glsl and image.glsl (glsl_tools.py bundle output).
// Fonts: FONT_DIRS env, "bodoniDir:plexMonoDir" (the @fontsource packages' files/ folders).
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const [W, H] = arg('size', '1920x1080').split('x').map(Number);
const build = resolve(arg('build', 'build'));
const debug = arg('debug', null);
const noTitle = process.argv.includes('--no-title');
let bufferA = readFileSync(`${build}/buffer-a.glsl`, 'utf8');
let image = readFileSync(`${build}/image.glsl`, 'utf8');
if (debug) bufferA = bufferA.replace(/#define DEBUG_MODE \d+/, `#define DEBUG_MODE ${debug}`);
const imgDebug = arg('image-debug', null);
if (imgDebug) image = image.replace(/#define DEBUG_MODE \d+/, `#define DEBUG_MODE ${imgDebug}`);

const [bodoni, mono] = (process.env.FONT_DIRS || ':').split(':');
const face = (fam, file, style = 'normal') =>
  `@font-face{font-family:"${fam}";font-style:${style};font-weight:400;src:url(${pathToFileURL(file).href}) format("woff2");}`;
const css = face('Bodoni Moda', `${bodoni}/bodoni-moda-latin-400-normal.woff2`)
  + face('Bodoni Moda', `${bodoni}/bodoni-moda-latin-400-italic.woff2`, 'italic')
  + face('Plex Mono', `${mono}/ibm-plex-mono-latin-400-normal.woff2`);

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: Math.min(W, 1920), height: Math.min(H, 1080) } });
page.on('console', (m) => console.log('[page]', m.text()));
await page.goto(pathToFileURL(`${here}/player.html`).href);
await page.addStyleTag({ content: css });
await page.evaluate((o) => window.setup(o), { bufferA, image, width: W, height: H, titleOn: !noTitle && !debug });

const frames = [];
const stills = arg('stills', null);
if (stills) frames.push(...stills.split(',').map(Number));
else { const [a, b] = arg('frames', '0-314').split('-').map(Number); for (let f = a; f <= b; f++) frames.push(f); }

let ff = null;
if (!stills) {
  ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'png', '-i', '-',
    '-c:v', 'ffv1', '-level', '3', '-pix_fmt', 'rgb24', arg('out', 'master.mkv')], { stdio: ['pipe', 'inherit', 'inherit'] });
}
const dir = arg('dir', 'stills'); if (stills) mkdirSync(dir, { recursive: true });
const t0 = Date.now();
for (const [i, f] of frames.entries()) {
  const t = Date.now();
  const png = Buffer.from(await page.evaluate((n) => window.renderFrame(n), f), 'base64');
  if (ff) { if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once('drain', r)); }
  else writeFileSync(`${dir}/f${String(f).padStart(4, '0')}${debug ? `-d${debug}` : ''}.png`, png);
  console.log(`frame ${f} (${i + 1}/${frames.length}) ${((Date.now() - t) / 1000).toFixed(1)} s`);
}
if (ff) { ff.stdin.end(); await new Promise((r) => ff.on('close', r)); }
console.log(`wrote ${frames.length} frames in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
await browser.close();
