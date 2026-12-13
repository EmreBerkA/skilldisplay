# Matt Pocock Skills preview source: Halocline

The product behind `public/previews/matt-pocock-skills.webm` (card), `matt-pocock-skills-explainer.webm` and
`matt-pocock-skills.jpg`: **Halocline**, an invented freediving session log (a 1 Hz depth log drawn as a depth
profile), and one rough feature idea taken through the skills' chain for real. The session, the site ("Line 2, the
quarry") and the diver are invented sample data from a seeded generator; no club, place, person or product is real.
No skill files are copied here: everything in this folder was written in this run.

The skills (mattpocock/skills at `9d775f407fb793553675fbe2c12749c89263825d`, cloned and checked out at that commit;
nothing installed into a real Claude configuration, no plugin install) are a development method, so their own
output is text and code. The preview shows the method through the product: each step of the chain changes the app on
screen, ending on the finished feature working.

The request: *"Flag the dives where I didn't rest long enough before going down again."*

## The chain, as run

Each step followed that skill's SKILL.md from the clone. The person playing the user in this run answered the
questions and approved the steps; that is the only part not done by the agent.

1. **`/setup-matt-pocock-skills`**: local Markdown issue tracker (the demo repo has no remote), default triage
   labels, single-context domain docs; wrote `docs/agents/*.md` and an `## Agent skills` block in the demo's
   `CLAUDE.md` (patch 0001).
2. **`/grill-me`** (→ `grilling`): three rounds over a design tree, the whole frontier per round, each question with
   a recommended answer (`.scratch/rest-check/grilling.md`): what counts as a dive (deeper than 1.5 m for at least
   10 s, so the 3 s duck-dive check before dive 4 is not one), the rule (rest at least twice the dive before), where
   it shows, how rest is measured, depth-dependent rules (out of scope), partial dives at either end of the log,
   and "rested m:ss · needed m:ss".
3. **`/to-spec`**: `.scratch/rest-check/spec.md` from the template (problem, solution, 9 user stories,
   implementation and testing decisions, out of scope), with one agreed seam: `restCheck(samples)`.
4. **`/to-tickets`**: three tracer-bullet tickets as local files, one per ticket, with blocking edges:
   `01 Dives numbered on the profile`, `02 Rest shown before each dive` (blocked by 01),
   `03 Short rests flagged` (blocked by 02). No GitHub issues were created.
5. **`/implement`** → **`tdd`**: one test, then the minimal code, per slice, at the agreed seam only (`run/`):
   - 01: RED (`restCheck` not exported); first GREEN attempt failed because the test's hand-worked start time was
     wrong (67, should be 77; `run/t01-wrong-literal.txt`), fixed in the test; GREEN. Second slice: a dive cut off
     at the start of the log, RED then GREEN.
   - 02: RED (`rest` undefined), GREEN.
   - 03: RED, GREEN (rest == needed is not short).
   The sample session was given a shorter rest before dive 8 between 01 and 02 (patch 0004), so the session has two
   early starts; the feature computes them, nothing is typed in.
6. **`/code-review`** since `main` (`.scratch/rest-check/review.md`): Standards (no repo standards, so the smell
   baseline): 2 judgement calls. Spec: 1 finding, ticket 03 partial: the label "rested 2:11 · needed 2:32" was
   drawn on the dive-number line and overprinted dives 5 and 6 (and 7, 8), found by opening the app in the
   browser. Fixed (patch 0007): numbers under each dive, flagged rests on two lines. 7 tests pass.

Deviations from the skills, because this job runs without subagents: `grilling` and `code-review` ask for
sub-agents (fact finding, two parallel review axes); here the exploration was done directly and the two review axes
were written one after the other. `implement` asks to commit to the current branch: commits were made only in the
throwaway demo repo.

## Result in numbers (from `restCheck` on the sample session)

9 dives; dive 6 rested 2:11, needed 2:32 (dive 5 took 1:16); dive 8 rested 2:02, needed 2:22 (dive 7 took 1:11).

## Files

- `app/`: Halocline before the request (`index.html`, `styles.css`, `src/`, `test/`, `tools/make-session.js`, the
  seeded session generator, and `data/session.json`, its output with seed 7).
- `patches/`: the run's commits as `git format-patch` output against `app/`: setup, grilling + spec + tickets,
  tickets 01–03, the sample-session change, the review fix, and the film (`film/card.html`, `film/render.mjs`).
- `run/`: the `node --test` output of each red and green step (paths shortened).

The film page (`film/card.html`, after the patches) imports the app's own `restCheck`, `maxDepth`, `length` and
`clock` and the session data, and draws the app's chart at film size with the app's layout rules: as built at ticket
03 (labels on the dive-number line) and after the review fix. Every frame is a pure function of time.

## Images

No photos. The only picture is the app's own depth profile, drawn from the generated depth log; nothing is presented
as a photo. Open photo sources were not needed (Wikimedia Commons, Openverse, NASA and NOAA have been refused by this
sandbox on earlier runs).

## Fonts

Schibsted Grotesk (variable) `@fontsource-variable/schibsted-grotesk@5.3.0` and IBM Plex Mono
`@fontsource/ibm-plex-mono@5.3.0`, both OFL, installed with `--ignore-scripts` and copied to `fonts/` (git-ignored).

## Rebuild

```sh
cp -r tools/preview-frame/sources/matt-pocock-skills /tmp/mps && cd /tmp/mps/app
git init -q -b main && git add -A && git commit -qm base && git checkout -q -b rest-check
git am -q ../patches/*.patch
mkdir -p fonts && npm i --no-save --ignore-scripts @fontsource-variable/schibsted-grotesk@5.3.0 @fontsource/ibm-plex-mono@5.3.0
cp node_modules/@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2 fonts/schibsted-grotesk.woff2
cp node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-{400,500}-normal.woff2 fonts/
node --test                                   # 7 pass
node film/render.mjs --out frames             # 360 frames, 1920x1080, about 1 min
ffmpeg -framerate 30 -i frames/f%04d.png -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -c:v libx264 -crf 10 -preset slow -color_primaries bt709 -color_trc iec61966-2-1 -colorspace bt709 result.mp4
# card: 12.0 s, 1280x720
ffmpeg -framerate 30 -i frames/f%04d.png -an \
  -vf "scale=1280:720:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -c:v libvpx-vp9 -crf 18 -b:v 0 -row-mt 1 -deadline good -cpu-used 1 \
  -color_primaries bt709 -color_trc iec61966-2-1 -colorspace bt709 -color_range tv matt-pocock-skills.webm
ffmpeg -i frames/f0359.png -vf scale=1280:720:flags=lanczos -q:v 4 matt-pocock-skills.jpg
# explainer, from the repo root
node tools/preview-frame/record.mjs tools/preview-frame/configs/matt-pocock-skills.json --result /tmp/mps/app/result.mp4 \
  --size 1920x1080 --crf 12 --out public/previews/matt-pocock-skills-explainer.webm
```
