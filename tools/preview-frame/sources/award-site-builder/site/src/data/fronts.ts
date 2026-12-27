// @ts-nocheck: checked in its own project, see README
// The three pipe fronts as data: 35 pipes each, so one front can rebuild itself into the next.
export type Pipe = { x: number; w: number; h: number; f: number }; // all in units of the 1000 x 400 drawing
const N = 35;
const seq = (hs: number[], fs: number[], gaps: number[] = []): Pipe[] => {
  const ws = hs.map((h) => 7 + 20 * Math.pow(h / 330, 0.75));
  const g = hs.map((_, i) => gaps[i] ?? 3.2);
  const total = ws.reduce((a, b) => a + b, 0) + g.slice(0, -1).reduce((a, b) => a + b, 0);
  let x = (1000 - total) / 2;
  return hs.map((h, i) => { const p = { x: x + ws[i] / 2, w: ws[i], h, f: fs[i] }; x += ws[i] + g[i]; return p; });
};
const tower = (n: number, top: number, step: number) => Array.from({ length: n }, (_, i) => top * Math.pow(step, Math.abs(i - (n - 1) / 2)));
const v = (n: number, a: number, d: number) => Array.from({ length: n }, (_, i) => a + d * Math.abs(i - (n - 1) / 2));
const I = Array.from({ length: N }, (_, i) => i);
const gapAt = (...at: number[]) => I.map((i) => (at.includes(i) ? 26 : 3.2));

export const fronts: Record<string, Pipe[]> = {
  towers: seq([...tower(7, 330, 0.9), ...v(7, 96, 9), ...tower(7, 262, 0.92), ...v(7, 96, 9), ...tower(7, 330, 0.9)],
    [...v(7, 40, -5), ...v(7, 30, 6), ...v(7, 44, -5), ...v(7, 30, 6), ...v(7, 40, -5)], gapAt(6, 13, 20, 27)),
  wing: seq(I.map((i) => 344 * Math.pow(2, -i / 13)), I.map((i) => 46 - i * 0.7), I.map(() => 7)),
  house: seq([...I.slice(0, 11).map((i) => 150 * Math.pow(2, -i / 14)), ...tower(13, 172, 0.95), ...I.slice(0, 11).map((i) => 150 * Math.pow(2, -(10 - i) / 14))],
    [...I.slice(0, 11).map(() => 30), ...v(13, 38, -2), ...I.slice(0, 11).map(() => 30)], gapAt(10, 23)),
};
