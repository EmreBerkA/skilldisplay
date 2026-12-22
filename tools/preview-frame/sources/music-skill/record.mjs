// Renders film.html frame by frame (pure function of the frame number) into PNGs.
// usage: node record.mjs <url> <outdir> [from] [to] [step]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('/opt/node-tools/node_modules/playwright');
import fs from 'node:fs';
const [url, out, from = '0', to = '479', step = '1'] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await page.goto(url);
await page.evaluate(() => window.READY);
for (let f = +from; f <= +to; f += +step) {
  await page.evaluate(f => window.render(f), f);
  await page.locator('#c').screenshot({ path: `${out}/f${String(f).padStart(4, '0')}.png` });
}
await browser.close();
