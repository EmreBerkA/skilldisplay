// Renders the made-for-this-preview images from plates.html into ../assets/ as PNG.
//   node plates/make-images.mjs [name ...]      default: all
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', 'assets');
mkdirSync(out, { recursive: true });

// name -> [render name, ...args]
const JOBS = {
  snailfish: ['snailfish', 2600, 1300],
  amphipod: ['amphipod', 1600, 1100],
  // the small previews: fewer, bolder lines, so they stay clean when the preview is shown at thumbnail size
  'snailfish-small': ['snailfish', 1300, 650, { lines: 24, maxW: 5 }],
  'amphipod-small': ['amphipod', 800, 550, { lines: 18, maxW: 4.5 }],
  xenophyophore: ['xenophyophore', 1600, 1100],
  bathymetry: ['bathymetry', 2400, 1360],
  floor: ['floor3d', 1920, 720, { camY: 1.05, pitch: 0.3, f: 0.55, cx: 0.66, hy: 0.42, far: 12, near: 0.9, step: 1.008, poolZ: 3.0, poolLen: 2.6, poolX: 0.25, poolW: 0.55, poolUp: 1.4 }],
};
const want = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(JOBS);

const { chromium } = require('playwright');
const browser = await chromium.launch();
const tab = await browser.newPage();
tab.on('pageerror', e => console.error('page error:', e.message));
await tab.goto(pathToFileURL(join(here, 'plates.html')).href);
for (const name of want) {
  const t0 = Date.now();
  const url = await tab.evaluate(([n, ...a]) => window.render(n, ...a), JOBS[name]);
  writeFileSync(join(out, name + '.png'), Buffer.from(url.split(',')[1], 'base64'));
  console.log(`${name}.png  ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}
await browser.close();
