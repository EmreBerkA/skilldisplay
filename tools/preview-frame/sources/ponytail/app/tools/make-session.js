// Writes data/session.json: one invented 70 m session, 12 ends of 6 arrows, seeded.
import { writeFileSync } from 'node:fs';

const seed = Number(process.argv[2] ?? 11);
let s = seed >>> 0;
const rand = () => ((s = (s + 0x6d2b79f5) >>> 0), (((s ^ (s >>> 15)) * (1 | s)) >>> 0) / 2 ** 32);
const gauss = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
const round = v => Math.round(v * 10) / 10;

// The sight drifts low and left as the session goes on.
const ends = Array.from({ length: 12 }, (_, i) => {
  const t = i / 11;
  const bias = { x: -0.8 - 4.2 * t, y: -0.6 - 3.9 * t };
  const arrows = Array.from({ length: 6 }, () => ({ x: round(bias.x + gauss() * 7.4), y: round(bias.y + gauss() * 7.4) }));
  return { arrows };
});

writeFileSync(new URL('../data/session.json', import.meta.url), JSON.stringify({
  archer: 'Recurve, 70 m', distance: 70, face: 122, date: '2026-12-06', ends,
}, null, 1) + '\n');
console.log('wrote 12 ends, seed', seed);
