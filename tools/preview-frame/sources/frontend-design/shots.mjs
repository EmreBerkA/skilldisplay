// study stills: node shots.mjs out.png t scrollY [w h] [mouseX mouseY]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, t='5', sy='0', w='1440', h='810', mx, my] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +w < 800 ? 2 : 1 });
p.on('console', m => console.log(m.text()));
await p.goto('file://' + process.cwd() + '/index.html?film');
await p.waitForFunction(() => window.__ready);
await p.evaluate(y => window.scrollTo(0, y), +sy);
if (mx) { await p.evaluate(() => window.__frame(0)); await p.mouse.move(+mx, +my); }
await p.evaluate(t => window.__frame(t), +t);
await p.screenshot({ path: out, fullPage: sy === 'full' ? true : false });
await b.close();
