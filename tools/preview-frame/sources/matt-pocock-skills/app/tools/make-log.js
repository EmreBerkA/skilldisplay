// Seeded sample log for one starter jar: a lid sensor reads the starter's height (mm) every 5 min,
// plus the room temperature. Three feedings. Invented data, nothing measured.
const seed = Number(process.argv[2] ?? 11);
let s = seed;
const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
const noise = () => (rnd() + rnd() + rnd() - 1.5) * 0.6;

const start = Date.UTC(2026, 10, 7, 6, 0) / 1000; // shown as clock time, UTC
const STEP = 300;
// each feeding: time offset (h), fed height (mm), peak ratio, hours to peak, temp (°C)
const feeds = [
  { at: 0.0, fed: 48, peak: 2.42, toPeak: 5.6, temp: 24.5 },
  { at: 12.0, fed: 51, peak: 2.18, toPeak: 6.4, temp: 23.0 },
  { at: 24.5, fed: 50, peak: 1.82, toPeak: 7.8, temp: 19.5 },
];
const end = 36.0;
const samples = [];
const events = [];
for (let i = 0; i <= end * 3600 / STEP; i++) {
  const h = i * STEP / 3600;
  const f = [...feeds].reverse().find(x => x.at <= h);
  const dt = h - f.at;
  // rise: smooth ease up to the peak, then a slow fall (the starter collapses)
  let ratio;
  if (dt <= f.toPeak) {
    const u = dt / f.toPeak;
    const lag = Math.min(1, dt / 0.8);
    ratio = 1 + (f.peak - 1) * (u * u * (3 - 2 * u)) * (0.85 + 0.15 * lag);
  } else {
    const d = dt - f.toPeak;
    ratio = f.peak - (f.peak - 1) * 0.55 * (1 - Math.exp(-d / 2.6)) - 0.02 * d;
  }
  const mm = Math.round((f.fed * ratio + noise()) * 10) / 10;
  const temp = Math.round((f.temp + Math.sin(h / 3) * 0.4 + noise() * 0.3) * 10) / 10;
  samples.push([start + i * STEP, mm, temp]);
}
for (const f of feeds) events.push({ t: start + Math.round(f.at * 3600), type: 'fed', ratio: '1:1:1' });
process.stdout.write(JSON.stringify({ jar: 'Jar A · rye starter', step: STEP, events, samples }) + '\n');
