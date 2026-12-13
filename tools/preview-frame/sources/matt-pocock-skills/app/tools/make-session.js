// Writes data/session.json: one invented freediving session on a line, as a 1 Hz depth log (seconds, metres).
// Seeded, so the same seed always gives the same session. Usage: node tools/make-session.js [seed]
import { writeFileSync } from 'node:fs';

const seed = Number(process.argv[2] ?? 7);
let s = seed >>> 0;
const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const jitter = (n) => (rnd() - 0.5) * 2 * n;

// [target depth m, rest before this dive in s]. A warm-up, then deeper dives on the line.
const plan = [[12, 95], [18, 150], [24, 170], [30, 190], [34, 230], [38, 128], [30, 260], [41, 152], [22, 300]];
const samples = [];
let t = 0;
const push = (d) => samples.push([t++, Math.round(Math.max(0, d) * 10) / 10]);
const surface = (secs) => {
  for (let i = 0; i < secs; i++) push(0.25 + 0.2 * Math.sin(t / 3) + jitter(0.1));
};
for (const [i, [depth, rest]] of plan.entries()) {
  surface(rest);
  if (i === 3) { for (const d of [0.7, 1.4, 1.6, 1.2, 0.6]) push(d); surface(20); } // a duck-dive check at the buoy
  const target = depth + jitter(0.6);
  const down = 0.95 + jitter(0.05), up = 0.85 + jitter(0.05);
  for (let d = 0; d < target; d += down) push(d);
  for (let k = 0; k < 3 + Math.round(rnd() * 2); k++) push(target + jitter(0.15));
  for (let d = target; d > 0; d -= up) push(d);
}
surface(140);
writeFileSync(new URL('../data/session.json', import.meta.url), JSON.stringify({
  diver: 'Sample diver', site: 'Line 2, the quarry', date: '2026-08-22', hz: 1, samples,
}));
console.log(`${samples.length} samples, ${plan.length} dives`);
