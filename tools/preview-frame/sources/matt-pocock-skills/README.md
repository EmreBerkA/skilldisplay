# Matt Pocock Skills preview source: Halves (v3)

The product behind `public/previews/matt-pocock-skills.webm` (card), `matt-pocock-skills-explainer.webm` and
`matt-pocock-skills.jpg`: **Halves**, an invented bill splitter for one group of friends, and one vague request
taken through the skills' chain for real, next to a real run of the same request without the skills. The dinner
(Osteria Lume, 12 Dec 2026, Ada, Bo, Cleo and Dev), the receipt and the app are invented; no restaurant, person or
product is real. No skill files are copied here: everything in this folder was written in this run. (The skill's
setup step also writes `docs/agents/*.md` from its own seed templates; those files are left out of the patches.)

v3 replaces Proofline (v2, sourdough, 2026-12-16). Emre's feedback on v2: after watching it he still could not tell
what the developer gains. v3 states the gain in the first seconds and shows it as without vs with.

The skills: mattpocock/skills at `9d775f407fb793553675fbe2c12749c89263825d`, cloned and checked out at that commit;
the SKILL.md files were read from the clone and followed by hand. Nothing installed into a real Claude
configuration, no plugin install, no scripts from the repo run, no GitHub issues, PRs or pushes.

The request: *"Split our dinner bill fairly."*

## Layout

- `app/`: the repo before the request (receipt as printed, `src/receipt.js`, 2 tests).
- `patches/0001–0006`: the run with the skills, one commit per step, including `run/session.md` (the full log),
  every RED and GREEN test output in `run/`, and `.scratch/fair-split/` (grilling, spec, 3 tickets, review).
- `patches/0007`: the film (`film/card.html`, `film/render.mjs`, `film/without/split.js` = the run without the
  skills, with its import path adjusted).
- `patches/0020`: the run **without** the skills, on its own branch from `app/` (apply to `app/` alone).

Apply: `git init`, add `app/`, commit, then `git am patches/000*.patch`.

## Without the skills (real run, first)

Same starting repo, same request, no skill folder read, no questions asked: the agent built straight from the
request. It guessed that "fair" means equal: `splitBill` gives Ada, Bo, Cleo and Dev **€44.24 each**. It wrote no
new test (the suite stays at the 2 tests from before). Dev, who did not drink, pays a quarter of the €38 wine.

## With the skills (real run)

The person playing the user (the one who paid) gave the request, answered every question and approved each step.

1. **`/setup-matt-pocock-skills`**: no remote → local Markdown tracker; default triage labels; single-context;
   `CLAUDE.md` created with the `## Agent skills` block.
2. **`/grill-me`** → `grilling`: 3 rounds, 9 questions with recommended answers. Settled: pay for what you had;
   each line lists who shared it, no names = everyone; service charge in proportion; whole cents adding up to
   exactly €176.96 (largest remainder, ties in diners' order); unknown names refused; paying back and uneven
   portions out of scope.
3. **`/to-spec`**: 11 user stories, one agreed seam `split(receipt)`.
4. **`/to-tickets`**: `01 Each person pays for what they had`, `02 Cents add up to the bill` (blocked by 01),
   `03 Unknown names stop the split` (blocked by 01), local files.
5. **`/implement`** → **`tdd`**: one test, then the minimal code, per cycle; every RED and GREEN kept. One real
   surprise: the first GREEN for the service charge failed (`3000 * 1.1` = 3300.0000000000005). 8 tests.
6. **`/code-review`** since the spec commit: Standards 2 judgement calls (rounding mixed into `split`; `cents`
   holding fractions). Spec 2 findings, both reproduced: a line written `"who": []` was charged to nobody, so the
   shares added up to **€168.03 instead of €176.96**; and float remainders gave a tied spare cent to Cleo instead of
   Ada. All fixed, the spec findings test first (RED, GREEN, exact whole-number arithmetic). **10 tests pass.**

Result: Ada €42.52, Bo €43.07, Cleo €51.47, Dev €39.90 = €176.96.

Deviations, because this job runs without subagents: `grilling` asks for a sub-agent to find facts, `code-review`
for two parallel sub-agents; here the facts were looked up directly and the two axes written one after the other
(said so in `review.md`). `implement` commits to the current branch: only in the throwaway demo repo.

## The film

`film/card.html` imports the app's own `split`, `euro`, `total`, the baseline's `splitBill` and the sample
receipt, so every amount on screen is computed by the real code. Every frame is a pure function of time
(`window.renderFrame(n)`), 360 frames at 1920×1080. Words on screen are from this run's files, shortened.

- 0.0–2.6 s, the effect: "Your agent asks first, then builds it test first." / "You get the feature you meant,
  with passing tests and a reviewed fix." / the chain of five commands.
- 2.6–6.5 s, same request, two printed slips: without the skills (everyone €44.24, "Dev had no wine, still pays for
  it", 0 tests written) beside with the skills (the four real shares, 10 tests pass).
- 6.5–12.0 s, how: the chain rail with a marker, and each step's real output: Q1 and its answer; the three
  tickets with blocking edges; tests FAIL → PASS and the count to 10; the review's bug (€168.03 struck → €176.96).

Explainer: the card's effect scene (0–2.6 s), a crossfade into the shared frame (`configs/matt-pocock-skills.json`:
the request typed, the run's files, `src/split.js` after the review, `npm test` 10/10), then the card from 2.6 s.

## Render

```sh
PLAYWRIGHT_PATH=$(node -p "require.resolve('playwright')") node film/render.mjs --out frames
ffmpeg -framerate 30 -i frames/f%04d.png -c:v libx264 -crf 6 -pix_fmt yuv444p card-master.mp4
```

Card: VP9 two-pass CRF 22 at 1280×720; poster: frame 182 (6.07 s, both slips). Explainer: `record.mjs` with
`--result` = the master from 2.6 s, `--size 1920x1080`, then the effect scene joined in front with a 0.3 s xfade
and two-pass VP9 at CRF 14.

## Images

No photos and no made images: the two slips are type set in CSS. Nothing is presented as a photo.

## Fonts

Instrument Serif (OFL) `@fontsource/instrument-serif@5.2.8` (`instrument-serif-latin-400-{normal,italic}.woff2`),
IBM Plex Mono (OFL) from the repo's `@fontsource/ibm-plex-mono` (400, 500). Copy them into `fonts/` before
rendering; they are not kept here.
