// render.mjs <page.html> <outDir> <seconds> [fps] [--stills t1,t2]  : one PNG per frame via window.renderFrame(t, i)
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import { mkdirSync } from 'fs';
import { pathToFileURL } from 'url';
import { resolve } from 'path';
const [page_, out, secs, fpsArg] = process.argv.slice(2);
const stillsIdx = process.argv.indexOf('--stills');
const fps = Number(fpsArg || 30);
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
p.on('console', m => console.log('page:', m.text()));
p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(pathToFileURL(resolve(page_)).href);
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(300);
const times = stillsIdx > 0 ? process.argv[stillsIdx + 1].split(',').map(Number) : null;
const n = times ? times.length : Math.round(Number(secs) * fps);
for (let i = 0; i < n; i++) {
  const t = times ? times[i] : i / fps;
  await p.evaluate(([t, i]) => window.renderFrame(t, i), [t, i]);
  const name = times ? `still-${String(t).replace('.', '_')}.png` : `f${String(i).padStart(5, '0')}.png`;
  await p.screenshot({ path: `${out}/${name}`, clip: { x: 0, y: 0, width: 1920, height: 1080 } });
}
await b.close();
