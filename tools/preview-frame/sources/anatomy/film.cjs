// Frame capture for the still: node film.cjs page.html outPrefix t1,t2,…  or  node film.cjs page.html outDir --all fps from to
const { chromium } = require('playwright');
(async () => {
  const [,, page, out, times, ...rest] = process.argv;
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  p.on('console', m => { if (m.type() === 'error' || m.type()==='warning') console.log('console:', m.text()); });
  p.on('pageerror', e => console.log('pageerror:', e.message));
  await p.goto('file://' + page + '?film' + (process.env.CAM ? '&cam=' + process.env.CAM : ''));
  await p.waitForFunction(() => window.__film);
  await p.evaluate(() => document.fonts.ready);
  if (times === '--all') {
    const [fps, from, to] = rest.map(Number);
    const n = Math.round((to - from) * fps);
    for (let i = 0; i < n; i++) {
      const t = from + i / fps;
      await p.evaluate((t) => window.__film(t), t);
      await p.screenshot({ path: `${out}/f${String(i).padStart(4, '0')}.png` });
      if (i % 30 === 0) console.log('frame', i, '/', n);
    }
  } else {
    for (const t of times.split(',').map(Number)) {
      await p.evaluate((t) => window.__film(t), t);
      await p.screenshot({ path: `${out}-${t}.png` });
    }
  }
  await b.close();
})();
