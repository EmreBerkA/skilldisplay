// The closing beat. node score.mjs <out> <first index> <light> <frames> [only,these]
import { createRequire } from 'module'; import fs from 'fs'; const { chromium } = createRequire('/root/S/site/')('playwright');
const [, , out, from, light, frames, only] = process.argv; fs.mkdirSync(out, { recursive: true });
const [a, z] = (process.env.RANGE || `0-${frames}`).split('-').map(Number);
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 }); p.on('pageerror', (e) => console.log(e.message)); p.setDefaultTimeout(90000);
await p.goto('http://127.0.0.1:4501/score.html'); await p.waitForFunction('window.ok'); const ok = await p.evaluate('window.ok'); if (ok !== 1) console.log(ok);
for (let f = a; f < z; f++) { if (only && !only.split(',').includes(String(f))) continue; await p.evaluate(([t, n]) => window.at(t, n), [f / 30, +light]); await p.screenshot({ path: `${out}/${String(+from + f).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 98 }); }
await b.close();
