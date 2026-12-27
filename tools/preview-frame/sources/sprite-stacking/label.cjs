// captions as 1-bit masks at art resolution, so the type sits on the same pixel grid as the sprites
const { chromium } = require('playwright'), fs = require('fs'), F = process.env.FONTS;
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), T = JSON.parse(fs.readFileSync('labels.json'));
  const face = (n, f) => `@font-face{font-family:${n};src:url(data:font/woff2;base64,${fs.readFileSync(`${F}/${f}/files/${f}-latin-400-normal.woff2`).toString('base64')})}`;
  await p.setContent(`<style>${face('J', 'jersey-10')}${face('S', 'silkscreen')}</style>`);
  const out = await p.evaluate(async (T) => {
    await Promise.all(['J', 'S'].map((f) => document.fonts.load('20px ' + f))); const o = {};
    for (const [k, [f, s, t]] of Object.entries(T)) {
      const x = new OffscreenCanvas(640, 60).getContext('2d', { willReadFrequently: true }); x.font = `${s}px ${f}`; x.fillText(t, 2, 44);
      const d = x.getImageData(0, 0, 640, 60).data, m = []; let x0 = 640, x1 = 0, y0 = 60, y1 = 0;
      for (let y = 0; y < 60; y++) for (let i = 0; i < 640; i++) if (d[(y * 640 + i) * 4 + 3] > 127) { m.push([i, y]); x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      o[k] = { w: x1 - x0 + 1, h: y1 - y0 + 1, base: 44 - y0, px: m.map(([a, c]) => (c - y0) * (x1 - x0 + 1) + a - x0) };
    } return o;
  }, T);
  fs.writeFileSync('bin/labels.json', JSON.stringify(out)); await b.close();
})();
