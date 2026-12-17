// Leg splits and time loss against a reference runner.
import { fmtClock, fmtDelta } from './time.js';

export function legSplits(punches) {
  return punches.map((p, i) => {
    const prev = i === 0 ? 0 : punches[i - 1];
    return { leg: p == null || prev == null ? null : p - prev, total: p };
  });
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b), m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

// Your normal pace against the reference is the median of your per-leg ratios; one slow leg of
// theirs (or yours) cannot move it. A leg is a mistake when it took at least 20 s and 10 % longer
// than that pace predicts.
export const MISTAKE_MIN_S = 20;
export const MISTAKE_MIN_SHARE = 0.1;

export function timeLoss(youPunches, refPunches) {
  const you = legSplits(youPunches), ref = legSplits(refPunches);
  const shared = you.map((y, i) => (y.leg != null && ref[i]?.leg != null ? y.leg / ref[i].leg : null));
  const ratios = shared.filter((r) => r != null);
  const med = ratios.length >= 3 ? median(ratios) : null;

  const legs = you.map((y, i) => {
    const r = ref[i]?.leg ?? null;
    if (y.leg == null || r == null) return { leg: i + 1, you: y.leg, ref: r, expected: null, loss: null, mistake: false };
    const expected = med == null ? r : r * med;
    const loss = y.leg - expected;
    const mistake = med != null && loss >= MISTAKE_MIN_S && loss >= MISTAKE_MIN_SHARE * expected;
    return { leg: i + 1, you: y.leg, ref: r, expected, loss, mistake };
  });
  const totalLoss = legs.reduce((sum, l) => sum + (l.mistake ? l.loss : 0), 0);
  return { legs, median: med, totalLoss };
}

// The result next to a runner's name: their time and how far behind the reference, or MP
// (mispunch) when they never reached the finish.
export function resultLine(finish, refFinish) {
  if (finish == null) return { time: 'MP', delta: '' };
  const d = refFinish == null ? 0 : finish - refFinish;
  return { time: fmtClock(finish), delta: Math.round(d) === 0 ? '' : fmtDelta(d) };
}
