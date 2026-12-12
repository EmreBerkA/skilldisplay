# SDD ledger — plan: docs/superpowers/plans/2026-12-12-tussock.md
Setup: branch feat/tussock (plain branch, not a worktree: a throwaway demo repo); spec read.
Ruling: design approval — the run is unattended, so the written brief stood as approval of the short design — cost if wrong: the product misses what a real partner wanted.
Ruling: executor — executing-plans (inline), not subagent-driven-development: this session may not start subagents — cost if wrong: no fresh reviewer per task; the final review is a self-review.
Pre-flight: T2 consumes distance (T1) — matches. T3 consumes punches arrays (T2) — matches. T4 consumes positionAt/distance (T1) — matches. T5 consumes detectPunches (T2) in its test — matches. T6 consumes all — matches. No conflicts.
Task 1: complete (commits cface01..93205ce, tests: node --test test/time.test.js test/track.test.js → # duration_ms 48.4132)
Task 2: complete (commits 93205ce..9e13b75, tests: node --test test/punches.test.js → # duration_ms 43.42966)
Task 3: complete (commits 9e13b75..9362ea8, tests: node --test test/splits.test.js → # duration_ms 45.049694)
Task 4: Ruling: RED failed with a missing-export SyntaxError instead of 'trackLength is not a function' — same cause (feature missing), ES modules fail at import — none
Task 4: complete (commits 9362ea8..324befd, tests: node --test test/track.test.js → # duration_ms 42.09599)
Task 5: Ruling: added an assertion that seed 8 differs from seed 7, and end-point checks to the leastCostPath test — the plan's tests would pass for a constant hash or a path missing its ends — none
Task 5: complete (commits 324befd..f3dbdff, tests: node --test test/tools.test.js → # duration_ms 6536.34368)
Task 6: Ruling: the plan's suite command `node --test test/` fails on Node 22 (a directory is read as a module path) — package.json runs `node --test test/*.test.js` instead — none, same tests
Task 6: Ruling: Step 5 looked at frames 0, 150, 200, 215, 225, 250, 330, 354 (not only 0/120/240/299: the film is 354 frames long after retiming); fixes from looking: camera kept on the sheet, the focus leg drawn at full strength, the leg-7 error run on a bearing, the lake shore eased — none
Task 6: complete (commits f3dbdff..b978b66, tests: npm test → # duration_ms 6387.614086)
Final review: self-review (no subagent tool) — see final-review.md; 2 Important, 3 Minor.
Final: Ruling: live mode has no speed control or scrubbing (reviewer set aside) — a person opening the page without ?film gets a plain x60 replay of the whole course; acceptable for this version, the spec only promises a replay — cost if wrong: the page feels like a demo when used live.
Final: Ruling: GPX import (reviewer set aside) — a spec non-goal, stands — none.
Final: fixed replay crash on a race with no mistakes — test/shots.test.js 'a clean race (no mistakes) still gets a camera plan' RED→GREEN, suite 20/20
Final: fixed mispunch shown as a finish delta — test/splits.test.js 'a runner who never reaches the finish is MP, with no delta' RED→GREEN, suite 21/21
Final: minor (deferred): fmtClock drops the sign of a negative input
Final: minor (deferred): controls closer than 20 m can punch at the same instant (0 s reference leg, infinite ratio)
Final: minor (deferred): positionAt throws on an empty track
Finish: suite 21/21 green; normal repo, branch feat/tussock from main; no human partner to choose, so option 3 (keep the branch as-is) — nothing merged, pushed or deleted.
Final: Ruling: after the final review, while polishing the film, added a Relief layer (hillshade multiplied over the map while the camera is on the mistake) and bolder route lines — drawing only, no analysis change, suite 21/21 — cost if wrong: this code had no reviewer
Final: Ruling: film polish after the review — the explainer's method opener (film/method.html, from this run's files and test output) and a crossfade between the zoomed and overview mistake tags — drawing only, suite 21/21 — cost if wrong: unreviewed drawing code
