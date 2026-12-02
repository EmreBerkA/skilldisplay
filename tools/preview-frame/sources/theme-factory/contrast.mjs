// The skill's "ensure proper contrast and readability" step: WCAG contrast of every text role
// against the slide ground, for each theme used in the deck.  node contrast.mjs
import { readFileSync } from 'node:fs';
const window = {}; eval(readFileSync(new URL('./themes.js', import.meta.url), 'utf8'));
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
for (const id of ['forest-canopy', 'desert-rose', 'sunset-boulevard', 'summit-asphalt']) {
  const t = window.THEMES[id];
  const r = ['head', 'text', 'muted'].map(k => `${k} ${ratio(t[k], t.ground).toFixed(1)}`);
  const min = Math.min(...['head', 'text', 'muted'].map(k => ratio(t[k], t.ground)));
  console.log(`${t.name.padEnd(17)} ${r.join('  ')}  ${min >= 3 ? 'ok' : 'LOW'}`);
}
