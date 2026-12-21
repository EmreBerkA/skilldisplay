// "Level Six": the score of the Sallow launch ad. 120 bpm, 4/4, 10 bars = exactly 20.000 s, A aeolian.
// Written for the take-one code music engine (scripts/music.mjs; engine adapted from anidoodle, Apache-2.0).
// The cut follows this grid: one bar = 2 s, every picture cut on a beat.
//
//   bar  1  0-2 s   lamp flickers on: pad and sub only, no drums
//   bars 2-3 2-6 s  the wheel spins, the board rolls: kick and hats come in, the pluck ostinato starts
//   bar  4  6-8 s   SALLOW on the downbeat: the snare enters, full groove
//   bars 5-6 8-12 s three specs, one per bar half: the hook on top
//   bar  7  12-14 s the flight: a snare roll and a string swell build, then one beat of silence (13.5-14)
//   bar  8  14-16 s the landing on the drop: everything at once
//   bars 9-10 16-20 s the title: a last hit on 16.0, then the groove thins and the pad rings out
import { line } from "../skill/scripts/music/plan.mjs";

const BPB = 4, BARS = 10;
const L = (t, s, role, v = 0.7, extra = {}) => line(t, s, { role, v, bpb: BPB, ...extra });
const byBar = (role, v, fn, extra = {}) => {
  const out = [];
  for (let b = 0; b < BARS; b++) { const s = fn(b); if (s) out.push(...L(b * 4, s, role, v, extra)); }
  return out;
};
const CH = ["Am", "Am", "F", "G", "Am", "F", "C", "G", "Am", "Fmaj7"];
const PAD = { Am: "[A3 C4 E4]", F: "[A3 C4 F4]", G: "[B3 D4 G4]", C: "[G3 C4 E4]", Fmaj7: "[A3 C4 E4 F4]" };
const ROOT = { Am: "A1", F: "F1", G: "G1", C: "C2", Fmaj7: "F1" };
const BASS = { Am: "A2", F: "F2", G: "G2", C: "C2", Fmaj7: "F2" };
// the ostinato: eighth notes on chord tones, like a wheel turning
const OST = {
  Am: "A4:.5 E5:.5 C5:.5 E5:.5 A4:.5 E5:.5 C5:.5 E5:.5",
  F: "A4:.5 F5:.5 C5:.5 F5:.5 A4:.5 F5:.5 C5:.5 F5:.5",
  G: "B4:.5 G5:.5 D5:.5 G5:.5 B4:.5 G5:.5 D5:.5 G5:.5",
  C: "C5:.5 G5:.5 E5:.5 G5:.5 C5:.5 G5:.5 E5:.5 G5:.5",
};
const HOOK = [
  null, null, null,
  "A5:1 r:.5 G5:.5 E5:1.5 r:.5",          // 4  SALLOW: the hook lands with the name
  "C6:.5 B5:.5 A5:1 E5:1 r:1",            // 5  7-ply maple
  "F5:.5 A5:.5 C6:1 B5:.5 A5:.5 r:1",     // 6  mid concave / 8.25 x 32
  "E5:1 G5:1 A5:1 r:1",                   // 7  climbing into the flight, then the breath
  "A5:1.5 G5:.5 E5:1 C6:1",               // 8  the landing
  "A5:2 r:2",                             // 9  the title
  null,
];

export default () => {
  const pad = byBar("accomp", 0.62, (b) => (b === 6 ? `${PAD[CH[b]]}:3.5 r:.5` : `${PAD[CH[b]]}:4`), { roll: 0.02 });
  const sub = byBar("bass", 0.8, (b) => (b === 6 ? `${ROOT[CH[b]]}:3.5 r:.5` : `${ROOT[CH[b]]}:4`));
  const bass = byBar("bass", 0.72, (b) => {
    if (b < 3) return null;
    const n = BASS[CH[b]];
    if (b === 6) return `${n}:.5 ${n}:.5 r:.5 ${n}:.5 ${n}:.5 ${n}:.5 r:1`;
    if (b === 9) return `${n}:2 r:2`;
    return `${n}:.75 r:.25 ${n}:.5 ${n}:.5 r:.5 ${n}:.5 ${n}:.5 r:.5`;
  });
  const ost = byBar("inner", 0.55, (b) => {
    if (b < 1 || b === 9) return null;
    const c = CH[b] === "Fmaj7" ? "F" : CH[b];
    if (b === 6) return OST[c].split(" ").slice(0, 7).join(" ") + " r:.5";
    return OST[c];
  });
  const hook = byBar("melody", 0.74, (b) => HOOK[b]);
  const strings = byBar("color", 0.5, (b) => (b === 6 ? "[A3 E4 A4]:3.5 r:.5" : b === 7 || b === 8 ? `${PAD[CH[b]]}:4` : null));
  const kick = byBar("drum", 0.9, (b) => {
    if (b === 0) return null;
    if (b < 3) return "C4:1 C4:1 C4:1 C4:1";
    if (b === 6) return "C4:1 C4:1 C4:1 r:1";
    if (b === 9) return "C4:1 r:3";
    return "C4:1 C4:1 C4:1 C4:.5 C4:.5@.7";
  });
  const snare = byBar("drum", 0.72, (b) => {
    if (b < 3 || b === 9) return null;
    if (b === 6) return "C4:.25@.3 C4:.25@.35 C4:.25@.4 C4:.25@.45 C4:.25@.5 C4:.25@.55 C4:.25@.6 C4:.25@.65 C4:.25@.7 C4:.25@.75 C4:.25@.8 C4:.25@.85 C4:.25@.9 C4:.25@.95 r:.5";
    return "r:1 C4:1 r:1 C4:1";
  });
  const hats = byBar("drum", 0.5, (b) => {
    if (b === 0 || b === 9) return null;
    if (b === 6) return "C4:.5@.8 C4:.5@.4 C4:.5@.7 C4:.5@.4 C4:.5@.8 C4:.5@.4 C4:.5@.7 r:.5";
    return "C4:.5@.85 C4:.5@.4 C4:.5@.7 C4:.5@.4 C4:.5@.85 C4:.5@.4 C4:.5@.7 C4:.5@.45";
  });
  const harmony = CH.map((name, b) => ({ t: b * 4, name: name === "Fmaj7" ? "Fmaj7" : name }));
  return {
    title: "Level Six (Sallow launch ad, 120)", seed: 6120, tail: 2.0, harmony,
    plan: {
      style: "drive", tempo: 120, meter: "4/4", swing: 0.5, phraseBars: 4,
      sections: [{ id: "ad", bars: BARS, mood: "drive", key: "A", mode: "aeolian", melody: ["hook", "ostinato"], dyn: [0.55, 0.8] }],
    },
    parts: [
      { id: "pad", inst: "warmPad", role: "accomp", notes: pad, gainDb: -6, opts: { cut: 1800, attack: 0.3, release: 1.4, spread: 0.7 }, send: 0.35 },
      { id: "strings", inst: "strings", role: "color", notes: strings, gainDb: -4, opts: { attack: 1.2, release: 1.2, bright: 0.6, width: 0.8 }, send: 0.4 },
      { id: "sub", inst: "sub", role: "bass", notes: sub, gainDb: -8, opts: { cut: 140 } },
      { id: "bass", inst: "bass", role: "bass", notes: bass, gainDb: -3, opts: { grid: true } },
      { id: "ost", inst: "softPluck", role: "inner", notes: ost, gainDb: -2, opts: { decay: 0.3, bright: 4200, delay: 0.375, feedback: 0.22, delayMix: 0.2, grid: true }, send: 0.2 },
      { id: "hook", inst: "softPluck", role: "melody", notes: hook, gainDb: 4, opts: { decay: 0.6, bright: 6000, delay: 0.375, feedback: 0.3, delayMix: 0.28 }, send: 0.3 },
      { id: "kick", inst: "kick", role: "drum", notes: kick, gainDb: 1, opts: { grid: true }, send: 0.06 },
      { id: "snare", inst: "snare", role: "drum", notes: snare, gainDb: 5, opts: { grid: true }, send: 0.3 },
      { id: "hat", inst: "hat", role: "drum", notes: hats, gainDb: 16, opts: { pan: 0.2, grid: true }, send: 0.1 },
    ],
    fx: { duck: { by: "kick", parts: ["pad", "strings"], depth: 0.3, release: 0.22 } },
    stemTargets: { kick: -14, snare: -20, hat: -28, sub: -18, bass: -20, pad: -22, hook: -17, ost: -23, strings: -24 },
  };
};
