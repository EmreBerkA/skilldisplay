// Render graphic.html to graphic.png (the deck's underside texture for Blender).
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import { serve } from './serve.mjs';
const { srv, url } = await serve('.');
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', headless: true });
const p = await b.newPage({ viewport: { width: 4096, height: 1024 } });
await p.goto(url + '/graphic.html');
await p.waitForFunction(() => window.DONE === true);
const b64 = await p.evaluate(() => document.getElementById('c').toDataURL('image/png').split(',')[1]);
fs.writeFileSync(process.argv[2] || 'graphic.png', Buffer.from(b64, 'base64'));
await b.close(); srv.close();
