# Matt Pocock Skills preview source: Proofline (v2)

The product behind `public/previews/matt-pocock-skills.webm` (card), `matt-pocock-skills-explainer.webm` and
`matt-pocock-skills.jpg`: **Proofline**, an invented log for one sourdough starter jar (a lid sensor reads the
starter's height every 5 minutes; three feedings over 36 hours), and one vague request taken through the skills'
chain for real. The jar, the log and the app are invented sample data from a seeded generator; no bakery, person or
product is real. No skill files are copied here: everything in this folder was written in this run. (The skill's
setup step also writes `docs/agents/*.md` from its own seed templates; those files are left out of the patches.)

v2 replaces Halocline (v1, freediving), rejected by Emre on 2026-12-14: the film did not explain what the skills do.

The skills (mattpocock/skills at `9d775f407fb793553675fbe2c12749c89263825d`, cloned and checked out at that commit;
nothing installed into a real Claude configuration, no plugin install, no scripts from the repo run) are a
development method, so their own output is text and code. The film opens on their effect (a vague request becomes a
sharp rule, a spec, tickets and passing tests), then shows the chain step by step with each step's real output, then
the feature working in the app.

The request: *"Tell me when my starter is ready to bake with."*

## The chain, as run

Each step followed that skill's SKILL.md from the clone, in a throwaway git repo (`run/session.md` in the patches
is the full log). The person playing the user in this run gave the request, answered the questions and approved
each step; that is the only part not done by the agent.

1. **`/setup-matt-pocock-skills`**: no remote, so the local Markdown tracker; default triage labels; single-context
   domain docs; `CLAUDE.md` created with the `## Agent skills` block (patch 0001).
2. **`/grill-me`** → `grilling`: 3 rounds, 8 questions, each with a recommended answer
   (`.scratch/ready-window/grilling.md`). Settled: ready = two readings in a row at ≥ 2× the height right after
   feeding, until two readings in a row 10 % below the highest so far; shown as a band and a line per feeding;
   never doubled → "Not ready · peaked at 1.8×"; still open → "Ready since …"; notifications out of scope.
3. **`/to-spec`**: `.scratch/ready-window/spec.md` from the template (problem, solution, 9 user stories,
   implementation and testing decisions, out of scope), one agreed test seam: `readyWindows(log)`.
4. **`/to-tickets`**: three tracer-bullet tickets as local files with blocking edges: `01 Ready from the moment it
   doubles`, `02 Ready ends once it falls 10 % below its peak` (blocked by 01), `03 Not ready, and still ready`
   (blocked by 02). No GitHub issues.
5. **`/implement`** → **`tdd`**: one test, then the minimal code, per slice, at the agreed seam only. Every RED and
   GREEN is kept in `run/` (in the patches): 01 RED (not exported) → GREEN with a single reading; the wobble slice
   RED (expected 1200, got 600) → GREEN with two readings in a row; 02 RED, the test's hand-worked literal was wrong
   (2100; "at or below 90 %" makes it 1800), corrected, GREEN; the one-low-reading guard passed at once; 03 RED →
   GREEN. 9 tests.
6. **`/code-review`** since `main` (`.scratch/ready-window/review.md`): Standards (no documented standards, the smell
   baseline): 2 judgement calls (the two-in-a-row loop duplicated; `2` and `0.9` unnamed). Spec: 1 finding, user
   story 5: a feeding that never doubled could read **"Not ready · peaked at 2.0×"**, because the peak was one
   wobbly reading (reproduced: fed at 50 mm, readings 80, 99, 101, 99, 90 → `peakRatio` 2.02). All three fixed, the
   spec finding test first (RED, GREEN): the peak is now the highest level held for two readings and the app rounds
   it down ("peaked at 1.9×" for that jar); ticket 03's literal changed from 1.82 to 1.76 with it. 10 tests pass.

Deviations, because this job runs without subagents: `grilling` asks for a sub-agent to find facts, and
`code-review` for two parallel sub-agents; here the facts were looked up directly and the two axes were written one
after the other (said so in `review.md`). `implement` commits to the current branch: commits were made only in the
throwaway demo repo.

## Result in numbers (from `readyWindows` on the sample log)

Feeding 1 (fed 06:00): ready 09:40–12:35. Feeding 2 (fed 18:00): ready 22:50–01:20. Feeding 3 (fed 06:30, a cooler
room): not ready, peaked at 1.8× (held 1.82×).

## The film

`film/card.html` (after the patches) imports the app's own `drawJar`, `drawReady`, `readyWindows`, `feedings` and
`clock` and the sample log; every frame is a pure function of time (`window.renderFrame(n)`), 360 frames at
1920×1080. All words on screen come from this run's files (shortened, never invented).

- 0.0–3.8 s, the effect: "Turns a vague request into a clear spec, small tickets and tested code." Under it, "You
  ask" (the request, with *ready* underlined and `ready = ?`) → "You get" (`ready` = doubled since feeding, until it
  falls 10 % below its peak), and a strip: a spec (9 user stories), 3 tickets, 10 tests pass.
- 3.8–9.8 s, how: the chain `/grill-me` `/to-spec` `/to-tickets` `/tdd` `/code-review` across the top, a marker on
  the current step, and that step's real output large: Q1 and Q4 with their answers; the spec's problem, a user story
  and the seam; the three tickets with blocking edges; four tests going FAIL → PASS with the count (3 → 9); the
  review's finding struck through and the fixed label.
- 9.7–12.0 s, the result: the app's chart draws in, the ready bands open, and the three feeding lines appear.

## Images

No photos. The only picture is the app's own chart, drawn from the generated log; nothing is presented as a photo.

## Fonts

Fraunces (variable, OFL) `@fontsource-variable/fraunces@5.2.8` (`fraunces-latin-full-{normal,italic}.woff2`, WONK
and SOFT set to 0) and IBM Plex Mono (OFL) `@fontsource/ibm-plex-mono@5.2.7`, installed with `--ignore-scripts` and
copied to `fonts/` (git-ignored).

## Rebuild

```sh
cp -r tools/preview-frame/sources/matt-pocock-skills /tmp/mps && cd /tmp/mps/app
git init -q -b main && git add -A && git commit -qm base && git am -q ../patches/*.patch
mkdir -p fonts && npm i --no-save --ignore-scripts @fontsource-variable/fraunces@5.2.8 @fontsource/ibm-plex-mono@5.2.7
cp node_modules/@fontsource-variable/fraunces/files/fraunces-latin-full-normal.woff2 fonts/fraunces.woff2
cp node_modules/@fontsource-variable/fraunces/files/fraunces-latin-full-italic.woff2 fonts/fraunces-italic.woff2
cp node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-{400,500}-normal.woff2 fonts/
node --test                                   # 10 pass
node film/render.mjs --out frames             # 360 frames, 1920x1080, about 30 s (PLAYWRIGHT_PATH if needed)
# card: 12.0 s, 1280x720, two-pass VP9 (pass 1 to /dev/null with -pass 1, then:)
ffmpeg -framerate 30 -i frames/f%04d.png -an \
  -vf "scale=1280:720:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -c:v libvpx-vp9 -crf 18 -b:v 0 -row-mt 1 -deadline good -cpu-used 1 -pass 2 \
  -color_primaries bt709 -color_trc iec61966-2-1 -colorspace bt709 -color_range tv matt-pocock-skills.webm
ffmpeg -i frames/f0105.png -vf scale=1280:720:flags=lanczos -q:v 4 matt-pocock-skills.jpg   # 3.5 s, the effect
# explainer: opener = film frames 0-119; result clip = film from frame 114 (the chain and the app)
ffmpeg -framerate 30 -i frames/f%04d.png -frames:v 120 -c:v libx264rgb -qp 0 -preset veryfast opener.mkv
ffmpeg -framerate 30 -start_number 114 -i frames/f%04d.png -frames:v 246 \
  -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -crf 10 -preset slow \
  -color_primaries bt709 -color_trc iec61966-2-1 -colorspace bt709 result_tail.mp4
# from the repo root
node tools/preview-frame/record.mjs tools/preview-frame/configs/matt-pocock-skills.json \
  --result /tmp/mps/app/result_tail.mp4 --size 1920x1080 --crf 20 --master /tmp/frame_master.mkv --out /tmp/frame_only.webm
ffmpeg -i /tmp/mps/app/opener.mkv -i /tmp/frame_master.mkv -filter_complex \
  "[0:v]format=gbrp,settb=1/30,setpts=N[a];[1:v]format=gbrp,settb=1/30,setpts=N[b];[a][b]xfade=transition=fade:duration=0.3:offset=3.7,format=gbrp" \
  -c:v libx264rgb -qp 0 -preset veryfast -r 30 /tmp/expl_master.mkv
node tools/preview-frame/record.mjs --reencode /tmp/expl_master.mkv --size 1920x1080 --crf 12 \
  --out public/previews/matt-pocock-skills-explainer.webm   # two-pass VP9
```

Files: card 982,060 bytes (12.0 s, CRF 18), explainer 2,657,786 bytes (17.8 s, CRF 12), poster 91,526 bytes.
