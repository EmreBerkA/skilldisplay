// A real session in motlab's own viewer, one picture per film frame: watch, draw on the frame, write the note, save, motlab at work
const { chromium } = require('playwright'), fs = require('fs'), { execFileSync } = require('child_process'); const [node, motlab] = process.argv.slice(2);
(async () => {
  fs.mkdirSync('ui', { recursive: true }); const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 }); p.setDefaultTimeout(60000);
  await p.goto('http://127.0.0.1:4173/p/deep/'); await p.waitForTimeout(6000); let n = 0; const log = [], shot = async (m) => { n++; await p.screenshot({ path: `ui/${String(n).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 93 }); if (m) log.push([n, m]); };
  const X = t => 501 + 1384 * t / 6; for (let i = 0; i <= 44; i++) { await p.mouse.click(X(.9 + i * 2.2 / 44), 970); await p.waitForTimeout(2600); await shot(i ? '' : 'play'); }
  await p.click('#toolPen'); await p.waitForTimeout(200); const P = i => { const a = -2.4 + i / 26 * 6.5; return [CX + 300 * Math.cos(a) + 8 * Math.sin(a * 2), CY + 215 * Math.sin(a)]; }; const [CX, CY] = [Number(process.env.CX || 1200), Number(process.env.CY || 500)];
  await p.mouse.move(...P(0)); await p.mouse.down(); for (let i = 1; i <= 27; i++) { await p.mouse.move(...P(i - .5)); await p.mouse.move(...P(i)); await shot(i === 1 ? 'circle' : ''); } await p.mouse.up(); await p.waitForTimeout(600); await shot('note');
  const N = 'Something down here. Bigger than the ship.'; for (let i = 0; i < N.length; i++) { await p.type('#popText', N[i]); if (i % 2 || i === N.length - 1) { await p.waitForTimeout(30); await shot(i === 1 ? 'type' : ''); } } await p.click('#popOk'); await p.waitForTimeout(600); await shot('saved');
  execFileSync(node, [motlab, 'working', 'deep', '--note', '1', 'waking something up']); await p.waitForTimeout(1500); await shot('working'); for (let i = 0; i < 16; i++) { await p.waitForTimeout(60); await shot(); }
  execFileSync('cp', ['deep2/scenes/01-deep.html', 'deep/scenes/01-deep.html']); execFileSync(node, [motlab, 'working', 'deep', '--done']); await p.waitForTimeout(6000); await shot('done'); fs.writeFileSync('ui/log.json', JSON.stringify(log)); console.log(n, JSON.stringify(log)); await b.close();
})();
