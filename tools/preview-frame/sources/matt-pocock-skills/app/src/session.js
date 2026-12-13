// Session numbers from a 1 Hz depth log: samples are [seconds, metres].
export const maxDepth = (samples) => samples.reduce((m, [, d]) => Math.max(m, d), 0);
export const length = (samples) => (samples.length ? samples.at(-1)[0] - samples[0][0] : 0);
export const clock = (secs) => `${Math.floor(secs / 60)}:${String(Math.round(secs % 60)).padStart(2, '0')}`;
