// Draws the pin letters and key numbers as black-and-white masks, which Blender engraves into the metal.
import fs from 'fs'; import { createRequire } from 'module'; import { outlines } from './glyphs.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const G = outlines('rokkitt-800.ttf', 'OPENS0123456789'); fs.mkdirSync('masks', { recursive: true });
const b = await chromium.launch(), p = await b.newPage();
const shot = async (name, w, h, body, blur) => { await p.setViewportSize({ width: w * 8, height: h * 8 }); await p.setContent(`<body style="margin:0;background:#000"><svg width="${w * 8}" height="${h * 8}" viewBox="${-w / 2} ${-h / 2} ${w} ${h}" style="display:block"><filter id="f" x="-.2" y="-.2" width="1.4" height="1.4"><feGaussianBlur stdDeviation="${blur}"/></filter><g fill="#fff" ${blur ? 'filter="url(#f)"' : ''}>${body}</g></svg>`); await p.screenshot({ path: `masks/${name}.png` }); };
for (const [s, bl] of [['', 0], ['_b', .7]]) {
  for (const c of 'OPENS') await shot(c + s, 120, 120, `<path d="${G[c]}" transform="translate(0 39)"/>`, bl);
  for (const n of ['43690', '80246']) await shot(n + s, 120, 40, [...n].map((d, i) => `<path d="${G[d]}" transform="translate(${(i - 2) * 21} 9.5) scale(.29)"/>`).join(''), bl * .6);
}
await b.close();
