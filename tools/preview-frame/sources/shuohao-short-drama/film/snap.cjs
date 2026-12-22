// screenshots of the skill's HTML reports (file://, no network): node snap.cjs <outdir> <html>...
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const out = process.argv[2];
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  for (const f of process.argv.slice(3)) {
    await p.goto('file://' + path.resolve(f)); await p.waitForTimeout(400);
    await p.screenshot({ path: path.join(out, path.basename(f, '.html') + '.png'), fullPage: true });
  }
  await b.close();
})();
