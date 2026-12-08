import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
const p = await b.newPage(); await p.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 4 });
await p.goto('http://127.0.0.1:5311/firings.html', { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready); await new Promise(r => setTimeout(r, 600));
const el = await p.$('article.fc[data-id="217"]'); await el.screenshot({ path: '../public/textures/live/hero-hires.png' });
await b.close();
