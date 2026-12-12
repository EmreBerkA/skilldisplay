# Final review — c6dcdd8..b978b66 (self-review, no subagent tool)

Reviewed against code-reviewer.md, the plan, the spec and the plan's Review Focus.

### Strengths
- Analysis is pure and small; every Review Focus line has a test that pins it (out-of-order controls,
  skipped control, sparse 5 s track, reference runner's own mistake, clamping).
- Punch time is solved on the segment (circle–segment intersection), not snapped to a sample.
- Sample data is seeded and deterministic; the test proves both runners punch every control.

### Issues

#### Critical
(none)

#### Important
1. **The replay crashes when there is no mistake to show.** `src/ui/replay.js` takes
   `mistakes[0]` as `big` and reads `big.leg`, `big.cx` to build the focus leg and the camera
   shots. For a clean race (no leg over the mistake rule) `big` is undefined and the page throws
   before drawing anything. A runner with a good race, the case people are proudest of, gets a
   blank screen. Fix: build the shots in a pure function that falls back to the whole course.
2. **A mispunched runner gets a finish delta.** When a runner never reaches the finish,
   `finish.You` is `null`; `race >= null` is always true, so the panel prints
   `fmtDelta(null - winner)` (a large negative time) as if they had finished ahead. Orienteers
   expect "MP" (mispunch). Fix: one function for the result line; "MP" with no delta.

#### Minor
1. `fmtClock` drops the sign of a negative input (`fmtClock(-5)` → `0:05`); callers only pass
   positive times today.
2. Two controls closer than 20 m (overlapping circles) can punch at the same instant, giving a
   0 s reference leg and an infinite ratio in `timeLoss`; courses rarely do this.
3. `positionAt` throws on an empty track.

### Declined to judge
- GPX/FIT import: a non-goal in the spec.
- The live (non-film) mode has no speed control or scrubbing: the spec asks for a replay, the
  film mode is what the brief needs; noted for the next project.

### Assessment
**Ready to merge: With fixes** (Important 1 and 2).
