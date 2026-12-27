// Puts lock.js and the rendered parts into the page source, then the skill's own renderer turns it into one HTML file.
import fs from 'fs'; import { spawnSync } from 'child_process';
const [,, skill] = process.argv;
const parts = Object.fromEntries(fs.readdirSync('parts').map((f) => [f.replace('.webp', ''), `data:image/webp;base64,${fs.readFileSync(`parts/${f}`, 'base64')}`]));
const js = fs.readFileSync('lock.js', 'utf8').replace('/*PARTS*/{}', () => JSON.stringify(parts));
fs.mkdirSync('out', { recursive: true });
fs.writeFileSync('out/lock-knows-its-key.src.html', fs.readFileSync('lock-knows-its-key.src.html', 'utf8').replace('<script src="lock.js"></script>', () => `<script>\n${js}</script>`));
spawnSync('node', [`${skill}/kit/render.mjs`, 'out/lock-knows-its-key.src.html'], { stdio: 'inherit' });
