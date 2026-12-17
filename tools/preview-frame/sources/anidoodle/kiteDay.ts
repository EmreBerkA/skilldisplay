// @ts-nocheck  (skilldisplay: this module imports the Anidoodle engine, which exists only in a scaffolded project; see README.md)
// KITE DAY: the score. Six bars of 4/4 at 120 bpm, exactly the film's 12 s.
// World / modal folk on D, five notes only (D E G A B, no third), loosely after the yo scale of
// Japanese folk song, declared as D dorian (its colour note B is everywhere); every note here is written for this film, no traditional tune is quoted.
// The drone stays on D throughout (the bass never leaves it); the colour chords sit over it.
// BARS [film]: 1-2 a harp pattern like the baren's back-and-forth over an open D drone, no drums
// [the keyblock and the first colours are pulled] · 3 the pattern climbs over a G drone [the last
// blocks, the sky darkens to blue] · 4-5 the wind arrives: hand drums enter, a flute line lifts
// and peaks on B5-D6 [the kites sway, the camera eases in] · 6 the flute comes home to D over the
// drone [the red sun, held].
import { type Piece } from "../plan";
import { composePiece, type Material } from "../compose";

export const kiteDayMaterial = (): Material => ({
  style: "world", title: "Kite day", seed: 6113, mood: "joy", bpm: 120, key: "D", mode: "dorian", meter: "4/4", swing: 0.52, tail: 1.6,
  levels: { lead: 3, counter: -2.5, chords: -1.5, hat: 8 },
  chords: {
    D5: { voicing: "[D3 A3 E4]", bass: "D2:3 A1:1" },
    G5: { voicing: "[D3 G3 B3]", bass: "D2:3 A1:1" },
    A5: { voicing: "[A2 E3 B3]", bass: "D2:2 A1:2" },
  },
  motifs: {
    baren: "D5:.5 A4:.5 B4:.5 D5:.5 E5:1 D5:.5 B4:.5",
    baren2: "A4:.5 B4:.5 D5:.5 E5:.5 G5:1 E5:.5 D5:.5",
    lift: "B4:.5 D5:.5 E5:.5 G5:.5 A5:1.5 r:.5",
    ripple: "D4:.5 A4:.5 D4:.5 E4:.5 D4:.5 A4:.5 D4:.5 B3:.5",
    ripple2: "D4:.5 B3:.5 D4:.5 E4:.5 D4:.5 A3:.5 D4:.5 E4:.5",
    rest: "r:4",
    soar: "A5:1.5 B5:.5 D6:1 B5:.5 A5:.5",
    fall: "G5:.5 A5:.5 E5:2 r:.5 B4:.5",
    home: "E5:.5 D5:.5 A4:1 D5:2",
    lastPluck: "r:2 A3:1 D4:1",
  },
  grooves: {
    wind: { kick: ["C4:1.5 C4:.5@.6 r:1 C4:1@.8"], ghost: ["r:1 C4:1@.6 r:1 C4:.5@.5 C4:.5@.6"], hat: ["C4:.5@.55 C4:.5@.3 C4:.5@.5 C4:.5@.3 C4:.5@.55 C4:.5@.3 C4:.5@.5 C4:.5@.38"], cycle: "piece" },
    settle: { kick: ["C4:4@.7"], hat: ["C4:1@.4 C4:1@.25 C4:2@.3"], cycle: "piece" },
  },
  sections: [
    { kind: "intro", bars: 2, harmony: ["D5", "~"], counter: ["baren", "baren2"], groove: null, chordVel: 0.75, energy: 0.4 },
    { kind: "build", bars: 1, harmony: ["G5 A5"], bass: "D2:2 A1:2", counter: ["lift"], groove: null, energy: 0.5 },
    { kind: "hook", bars: 2, harmony: ["D5", "A5"], lead: ["soar", "fall"], counter: ["ripple", "ripple2"], groove: "wind", energy: 0.78 },
    { kind: "outro", bars: 1, harmony: ["D5"], lead: ["home"], counter: ["lastPluck"], groove: "settle", energy: 0.55 },
  ],
});
export const kiteDayScore = (): Piece => composePiece(kiteDayMaterial());
