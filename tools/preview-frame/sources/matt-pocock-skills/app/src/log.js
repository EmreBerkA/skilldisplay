// Proofline: one starter jar's log. Samples are [unix seconds, height mm, temp °C].

/** Split the log into feedings: each runs from a 'fed' event to the next one (or the end of the log). */
export function feedings(log) {
  const fed = log.events.filter(e => e.type === 'fed').map(e => e.t).sort((a, b) => a - b);
  return fed.map((t, i) => {
    const until = fed[i + 1] ?? Infinity;
    return { n: i + 1, fedAt: t, samples: log.samples.filter(([st]) => st >= t && st < until) };
  });
}

/** Highest point of a feeding. */
export function peak(samples) {
  let best = samples[0];
  for (const s of samples) if (s[1] > best[1]) best = s;
  return { t: best[0], mm: best[1] };
}

export const clock = t => new Date(t * 1000).toISOString().slice(11, 16);
export const hours = s => `${Math.floor(s / 3600)}:${String(Math.round((s % 3600) / 60)).padStart(2, '0')}`;
