// Screenshot one segment card of the storyboard report and report where its frame images sit.
// node snap-card.cjs <report.html> <segment id> <out.png>
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [html, seg, out] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2 });
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.goto('file://' + path.resolve(html)); await p.waitForTimeout(300);
  const btn = p.getByText('Show all segments'); if (await btn.count()) await btn.first().click();
  await p.waitForTimeout(400);
  const el = p.locator('#seg-' + seg); await el.scrollIntoViewIfNeeded();
  const box = await el.boundingBox();
  const imgs = await el.locator('img').evaluateAll(ns => ns.filter(n => n.naturalWidth).map(n => { const r = n.getBoundingClientRect(); return { src: n.getAttribute('src'), x: r.x, y: r.y, w: r.width, h: r.height }; }));
  await el.screenshot({ path: out });
  console.log(JSON.stringify({ card: box, imgs: imgs.map(i => ({ ...i, x: i.x - box.x, y: i.y - box.y })) }));
  await b.close();
})();
