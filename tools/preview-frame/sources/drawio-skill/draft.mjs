// Draft render of a .drawio file to PNG (the skill's step 5 "export a draft and
// inspect it", done with render.js because the draw.io app is not available).
//   node draft.mjs ringlog.drawio draft.png [--fonts dir]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { readFileSync } from 'node:fs';
import path from 'node:path';
const [, , IN, OUT] = process.argv;
const ai = process.argv.indexOf('--fonts');
const FONTS = path.resolve(ai > 0 ? process.argv[ai + 1] : 'node_modules/@fontsource');
const here = path.dirname(new URL(import.meta.url).pathname);
const xml = readFileSync(IN, 'utf8');
const fontCss = [
  ['Schibsted Grotesk', 700, 'schibsted-grotesk/files/schibsted-grotesk-latin-700-normal.woff2'],
  ['Schibsted Grotesk', 400, 'schibsted-grotesk/files/schibsted-grotesk-latin-400-normal.woff2'],
  ['JetBrains Mono', 400, 'jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2'],
  ['JetBrains Mono', 700, 'jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2'],
].map(([f, w, p]) => `@font-face{font-family:'${f}';font-weight:${w};src:url(data:font/woff2;base64,${readFileSync(path.join(FONTS, p)).toString('base64')})}`).join('');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
await page.setContent(`<html><head><style>${fontCss} body{margin:0}</style></head><body><div id=v></div></body></html>`);
await page.addScriptTag({ type: 'module', content: readFileSync(path.join(here, 'render.js'), 'utf8').replace(/export /g, '') + `
  const m = loadModel(${JSON.stringify(xml)}); const b = bounds(m); const r = renderSVG(m); const pad = 40;
  document.getElementById('v').innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="'+(b.w+2*pad)+'" height="'+(b.h+2*pad)+'" viewBox="'+(b.x-pad)+' '+(b.y-pad)+' '+(b.w+2*pad)+' '+(b.h+2*pad)+'"><rect x="'+(b.x-pad)+'" y="'+(b.y-pad)+'" width="100%" height="100%" fill="'+m.background+'"/>'+r.groups.join('')+r.edges.join('')+r.tables.join('')+r.texts.join('')+'</svg>';
  window.done = [b.w + 2 * pad, b.h + 2 * pad];` });
await page.waitForFunction(() => window.done);
await page.evaluate(() => document.fonts.ready);
const [w, h] = await page.evaluate(() => window.done);
await page.setViewportSize({ width: Math.ceil(w), height: Math.ceil(h) });
await page.screenshot({ path: OUT });
await browser.close();
console.log('draft', OUT, Math.ceil(w), 'x', Math.ceil(h));
