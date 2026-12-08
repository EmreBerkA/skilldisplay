# Safelight: motion plan and review

What the run wrote while following the Emil Kowalski skills (`animate`, `choreograph`, `review-animations`) at `f2a50de`, in the formats those skills ask for. Safelight is an invented darkroom film timer (roll, film stock and chemistry times invented; the time–temperature steps follow the usual darkroom practice of a shorter time at a warmer bath).

## 1. Gate (`animate`, steps 1–2)

| Element | Frequency | Decision | Purpose |
|---|---|---|---|
| Buttons, chip | tens a session | `scale(0.97)` on press, 160 ms `--ease-out` | Feedback |
| Temperature menu | occasional | scale 0.95 → 1 + opacity from the trigger (`transform-origin` at the chip), 200 ms in, 150 ms out | Spatial consistency |
| Menu row hover | dozens a day | **no animation**, instant highlight | (gate failed: high frequency) |
| Running digits | every second | **no animation**, digits change in place, tabular figures | (gate failed: data being read) |
| Numerals, chip, labels on a change of time or step | occasional | crossfade, 8 px shift, 4 px blur, 180 ms out / 260 ms in | Preventing a jarring change |
| Agitation playhead | constant | `linear`, 30 s cycle (WAAPI) | State indication |
| Hold to end early | rare, destructive | clip-path fill 2 s `linear` while held, 200 ms `--ease-out` on release | Feedback (asymmetric) |
| Toasts | occasional | Sonner-style: 400 ms `ease` transitions from `translateY(100%)`, stacked (13 px lift, −5 % scale each), behind content hidden, expand on hover | State indication |
| Active step | per step | duplicate list, clip moved 250 ms `--ease-in-out` | Spatial consistency |
| Step done | per step | box draws 0.6 s, check 0.4 s from 0.5 s | Explanation (cause → effect) |
| First open | once a session | non-uniform entrance stagger | Delight (first-run tier) |

## 2. Timeline (`choreograph`, Required Output Format)

### Part 1 — Timeline

First open:

| Element | Role | Starts | Duration | Motion | Relationship |
|---|---|---|---|---|---|
| Numerals | Lead | 100ms | 600ms | fade + 16px rise | — |
| Step label, chip | Support | 80ms | 600ms | fade + 8px rise | Together with numerals (one beat) |
| Process rows 1–5 (+ active copy with row 1) | Support | 140, 260, 350, 420, 475ms | 600ms | fade + 8px rise | Overlap, gaps shrink 120 → 55ms |
| Agitation rail | Support | 220ms | 600ms | fade + 8px rise | Overlaps numerals |
| Buttons | Support | 300ms | 600ms | fade + 8px rise | Overlaps rail |
| Top bar, rules, spec, total | Decoration | 0–520ms | 500ms | fade only | Together with what they sit beside |

Hold completes (all hooked on the moment the 2 s fill ends):

| Element | Role | Starts | Duration | Motion | Relationship |
|---|---|---|---|---|---|
| Numerals 6:12 → 0:30 | Lead | 0ms | 180 / 260ms | blur crossfade, 8px | — |
| Active-step clip | Support | 0ms | 250ms | clip-path, ease-in-out | Together |
| Chip, step label, agitation label, Pause → Start | Support | 0ms | 180 / 260ms | blur crossfade | Together |
| Fill copy retracts, rail empties | Support | 0ms | 200ms | clip-path / scaleX, ease-out | Together |
| Row 1 box, then check | Decoration | 0ms, 500ms | 600, 400ms | stroke draw | Sequence (cause → effect), slight overlap |
| "Pour the stop bath" toast | Support | 100ms | 400ms | rise from below, stack moves back | Follows the change it reports |

### Part 2 — What doesn't move, and why

- Running digits: data the user reads at a glance; they change, they don't animate.
- Menu rows on hover: used many times a day; instant highlight.
- Process rows when a step ends: one move only (the active clip); the rows themselves stay still.
- Spec values on a step change: unchanged values stay put; only TEMP crossfades on a temperature change.
- Toast exits: none in the film; the stack keeps the three most recent.

### Part 3 — Feel check

Scrub the hold completion frame by frame (6.9–7.6 s in the film): the clip, the numerals and the toast must read as one moment, and the check must start before the box finishes. Scrub the entrance (0–1.1 s) to see that the rows read as a wave, not a queue.

## 3. Review of the first build (`review-animations`)

### Part 1 — Findings table

| Before | After | Why |
|---|---|---|
| Active-row copy faded in on its own (`.f`, 200 ms) while row 1 rose | Same `enter` animation and 140 ms delay as row 1 | One object, one entrance; the copy and its row drifted apart for 0.4 s |
| Toast body wrapped to a second line | Shorter body copy | A wrapping toast changes height and breaks the stacked lift |
| Popover rendered under the numerals | `z-index` on the chip wrapper (the entrance animation made a stacking context) | The menu must grow out of its trigger above the content |
| Stack overlapped the hold button | Narrower stack and button | Toasts must never cover a control the user is reaching for |
| Drawn check box in `--line-2` | `--muted` stroke | The cause → effect draw was too faint to read |

### Part 2 — Verdict

After the fixes: no feel-breaking regressions; durations and curves from the skill's tables; toasts and press states are transitions that retarget; hover motion gated; `prefers-reduced-motion` keeps opacity and drops movement. **Approve.**
