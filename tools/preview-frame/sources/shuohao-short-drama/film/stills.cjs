// node stills.cjs out_prefix t1 t2 ... : frames of film.html at given seconds (for review)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const [pre, ...ts] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.goto('file://' + path.resolve(__dirname, 'film.html')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
  for (const t of ts) { await p.evaluate(t => window.seek(t), +t); await p.screenshot({ path: `${pre}_${t}.png` }); }
  await b.close(); })();
