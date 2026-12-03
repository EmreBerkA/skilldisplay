// The CONFIG block used with the skill's assets/scripts/capture-template.mjs (Video Shotcraft @ 4f1fa2d).
// Paste it over the template's CONFIG; the run also swapped `puppeteer` for `puppeteer-core` and launched
// /opt/pw-browsers/chromium with --no-sandbox. The template itself is not copied here.
export const CONFIG = {
  BASE: 'http://127.0.0.1:5311',
  OUT_DIR: '../public/textures/live',
  LAYOUT_JSON: '../src/live-layout.json',
  VIEWPORT: { width: 1920, height: 1080, deviceScaleFactor: Number(process.env.DSF || 2) },
  SETTLE_MS: 600,
  PAGES: [
    { name: 'firings', path: '/firings.html', boxes: [{ key: 'wrap', selector: '.wrap' }],
      cutouts: [{ name: 'fc', selector: 'article.fc', all: true }] },
    { name: 'glazes', path: '/glazes.html', boxes: [{ key: 'wrap', selector: '.wrap' }, { key: 'grid', selector: '#grid' }],
      cutouts: [{ name: 'gt', selector: 'article.gt', all: true }], hideForEmptyPlate: 'article.gt' },
  ],
};
