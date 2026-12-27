// Inlines lock.js into the page source, then the skill's own renderer turns it into one HTML file.
import fs from 'fs'; import { spawnSync } from 'child_process'; import { outlines } from './glyphs.mjs';
const [,, skill] = process.argv;
const js = fs.readFileSync('lock.js', 'utf8').replace('/*LETTERS*/{}', () => JSON.stringify(outlines('rokkitt-800.ttf', 'OPENS0123456789')));
fs.mkdirSync('out', { recursive: true });
fs.writeFileSync('out/lock-knows-its-key.src.html', fs.readFileSync('lock-knows-its-key.src.html', 'utf8').replace('<script src="lock.js"></script>', () => `<script>\n${js}</script>`));
spawnSync('node', [`${skill}/kit/render.mjs`, 'out/lock-knows-its-key.src.html'], { stdio: 'inherit' });
