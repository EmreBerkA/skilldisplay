// @ts-nocheck: type-checked in its own project (kinetograph check), not in this repo
// One clock drives the whole film: how many days have passed at a frame, and how far a runner has come by then.
import { Easing, interpolate } from '@kinetographdev/core';

export const YEAR = 365.25;
const MM = { mm: 1, cm: 10, m: 1000 } as const;

/** "91 cm/day" -> days needed for one metre */
export const daysToFinish = (pace: string) => {
  const [, n, unit, per] = pace.match(/([\d.]+) (mm|cm|m)\/(day|year)/)!;
  return (1000 / (Number(n) * MM[unit as keyof typeof MM])) * (per === 'day' ? 1 : YEAR);
};

export const T = { code: 2, lights: 62, gun: 86, first: 134, second: 150, hair: 198, third: 206, land: 256, cut: 291, end: 366 };

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const days = (f: number, d: number[]) => {
  if (f <= T.second) return interpolate(f, [T.gun, T.first], [0, d[0]], { ...clamp, easing: Easing.bezier(0.3, 0, 0.75, 1) });
  if (f <= T.third) return interpolate(f, [T.second, T.hair], [d[0], d[1]], { ...clamp, easing: Easing.bezier(0.5, 0, 0.7, 1) });
  return interpolate(f, [T.third, T.land], [d[1], d[2]], { ...clamp, easing: Easing.bezier(0.45, 0, 0.7, 1) });
};
export const clock = (d: number): [string, string] =>
  d < 2 ? [String(Math.round(d * 24)), 'HOURS'] : d < 10 * YEAR ? [(d / YEAR).toFixed(1), 'YEARS'] : [String(Math.round(d / YEAR)), 'YEARS'];
