// node record-card.mjs <frames dir (skill's final f#####.jpg)> <fonts dir> <out dir for png frames> [card|explainer]
// Renders card.html over each of the skill's own 1080p frames at deviceScaleFactor 1.5 (1920x1080 PNGs).
import { createRequire } from 'node:module';
import { readdirSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW || 'playwright');
const [frames, fonts, out] = process.argv.slice(2, 5).map((p) => resolve(p));
const mode = process.argv[5] || 'card';
const here = dirname(fileURLToPath(import.meta.url));
mkdirSync(out, { recursive: true });
const html = readFileSync(join(here, 'card.html'), 'utf8').replaceAll('FONTS/', pathToFileURL(fonts).href + '/');
const tmp = join(out, '_card.html'); writeFileSync(tmp, html);
const list = readdirSync(frames).filter((f) => /^f\d{5}\.jpg$/.test(f)).sort();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 });
await page.goto(pathToFileURL(tmp).href);
await page.evaluate(() => document.fonts.ready);
for (let i = 0; i < list.length; i++) {
  await page.evaluate(([t, s, m]) => window.setT(t, s, m), [i / 30, pathToFileURL(join(frames, list[i])).href, mode]);
  await page.screenshot({ path: join(out, 'c' + String(i).padStart(5, '0') + '.png') });
}
await browser.close();
console.log('card frames', list.length);
