# Ponytail preview source: Endtally

The product behind `public/previews/ponytail.webm` (card), `ponytail-explainer.webm` and `ponytail.jpg`:
**Endtally**, an invented archery scoring web app (one session at 70 m on a 122 cm face, end by end), and one small
feature request done twice. The session, the archer and every score are invented sample data from a seeded generator;
no club, event, person or product is real. No skill files are copied here: everything in this folder was written in
this run.

Ponytail (DietrichGebert/ponytail at `ebd8654c2c627f721eb8f9c0d1bd4090a29f9e10`, cloned and checked out at that
commit; nothing installed into a real Claude configuration) is a development method, so its own output is not
visual. The preview shows the same request, *"Mark each end's group centre on the target and say how far off centre
it is"*, built two ways on the same app, with the finished feature working on screen:

- **Over-built** (`patches/overbuilt.patch`, +503 −2 in 14 files): the kind of change Ponytail exists to prevent,
  written for this comparison: a centre-strategy class hierarchy with a factory, a config module, a vector class,
  sight-click advice, inch units, a spread circle, a settings panel, an event emitter, a feature flag and 13 new tests.
  It works and its 19 tests pass. It is labelled "over-built", never "Claude without Ponytail": no run without the
  skill was made.
- **Ponytail** (`patches/ponytail.patch`, +13 −2 in 3 files): made with Ponytail's rules in force, read from the
  skill's own SessionStart hook output (below), following `skills/ponytail/SKILL.md` at level full: the existing
  helpers `mean`, `polar`, `clockLabel`, `fmtCm` and `el` reused, no new function, the known limit marked with a
  `shortcut:` comment. No test added (the skill asks for none on a trivial change; `mean` is already tested); the
  6 existing tests pass.

Both versions show the same result for end 7: "10.9 cm at 8 o'clock".

## What ran, and where the numbers come from

All in a scratch folder, with `HOME`, `CLAUDE_CONFIG_DIR` and `XDG_CONFIG_HOME` pointed at a throwaway directory.

1. **SessionStart hook** `hooks/ponytail-activate.js` (Node, no dependencies), run in the demo repo with
   `CLAUDE_PROJECT_DIR` set to it. It wrote its flag files (`.ponytail-active` = `full`, a per-project mode file, the
   statusline script) into the throwaway home and printed the ruleset, then its codebase map:
   `src/: FACE, scoreArrow, scoreEnd, mount, mean, polar, clockLabel, chip, renderSheet, el, drawFace, drawArrow`.
   Its statusline nudge was not acted on. `hooks/ponytail-mode-tracker.js` was also run with the request as the
   prompt; it printed nothing (no mode switch in the prompt).
2. **Band metrics**: `film/measure.mjs` applies the band's per-edit bookkeeping (`hooks/band/register.tsx`, the
   `tool.call` handler for Write) to each branch, using the band's own pure helpers from `hooks/band/metrics.ts`
   (`parseDefs`, `defsIn`, `addedLines`, `callsIn`, `percent`). It runs on Node 22 with `--experimental-strip-types`;
   for that, `metrics.ts`, `board.ts`, `logo.ts` and `types.d.ts` were copied from the clone to a scratch folder and
   only their import paths given a `.ts` extension. Result (`run/measure-*.json`): Ponytail branch 5 existing
   definitions used, 0 new, reuse 100 %; over-built 2 used, 18 new, reuse 10 %. The band module itself (a Claude
   Code UI mod) and its cost, token and webhook parts were not run, so no cost or token figures are shown.
3. **`/ponytail-debt`**: its scan command from `skills/ponytail-debt/SKILL.md`, run on both branches
   (`run/debt.md`): 1 marker on the Ponytail branch, with a trigger; none on the over-built one.
4. **`/ponytail-review`** of the over-built branch, done in this run by following `skills/ponytail-review/SKILL.md`
   (`run/review-overbuilt.md`): 2 must-fix (sight advice from guessed click values; the spread circle shrinks with
   inch units, both checked by running the code), 3 should-fix, "Lean: -490 lines possible" (503 added lines against
   the 13 the Ponytail branch needed for the same result).
5. Tests: `node --test` on each branch: 6 pass (Ponytail), 19 pass (over-built).

`/ponytail-gain` was not used: it prints the skill's published benchmark averages, not anything measured here.

## Files

- `app/`: the Endtally app before the request (`index.html`, `styles.css`, `src/` end view, scoring, scoresheet;
  `test/`; `tools/make-session.js`, the seeded session generator, run with seed 5 → `data/session.json`).
- `patches/`: the two branches as `git format-patch` output against `app/`.
- `app/film/`: `card.html` (the result film, v2 order: effect, how, evidence; every frame a pure function of time;
  it mounts the real app twice with the Ponytail branch applied and draws the diff figures from `diffs.json`),
  `render.mjs` (one PNG per frame with the machine's Playwright Chromium), `extract.mjs` (writes `diffs.json` from both
  branches and the measure files), `measure.mjs` (step 2).
- `run/`: the review, the debt ledger and the band measurements from this run.

## Images

No photos. The only picture is the app's own target face, drawn in SVG after the World Archery 122 cm ring layout,
and the line wall, drawn from the real added lines of the over-built diff (one bar per line, length from the line's
length). Nothing is presented as a photo. Open photo sources were not needed (and Wikimedia Commons, Openverse, NASA
and NOAA have been refused by this sandbox on earlier runs).

## Fonts

Archivo (variable, with width axis) `@fontsource-variable/archivo@5.3.0` and IBM Plex Mono
`@fontsource/ibm-plex-mono@5.3.0`, both OFL, installed with `--ignore-scripts` and copied to `app/fonts/`
(git-ignored).

## Film structure (v2, 2026-12-16)

Emre's feedback (2026-12-14): the minimal result came at the end; for Development skills the film must open on the
skill's effect and say plainly what it does, then show how, then the evidence. `card.html` (12.0 s) now runs:

1. **Effect, 0–4.0 s.** Headline "Ponytail keeps the code to what the task needs." with the request beside it
   ("One request, built two ways"). Over-built `+503 −2` (lines added in 14 files, 18 new definitions) next to Ponytail
   `+13 −2` (3 files, 0 new definitions), counted up within 1.7 s over the line wall (one bar per real added line, both
   on the same scale), and "Same result in the app from both: group centre 10.9 cm at 8 o'clock" (read from the app).
2. **How, 4.0–8.0 s.** The Ponytail block moves to the top left (reuse 100 %), the real hunk of `src/app.js` at 48 px,
   then three notes lit in step with the code: the 5 reused helpers highlighted, no new function, file or setting, the
   `shortcut:` comment marking the known limit.
3. **Evidence, 8.0–12.0 s.** The app: end 7's six arrows land and the new centre ring follows them, the readout row
   marked; beside it, checked in this run: the readout value, the 6 existing tests passing (`node --test`), 1 shortcut
   with its trigger (`/ponytail-debt`), "Over-built: 2 must-fix, 490 lines to cut" (`/ponytail-review`). Fades to the
   ground so the loop restarts on the effect.

The explainer opens on part 1 of the film (frames 0–119, 4.0 s), crossfades (0.3 s) into the shared frame (request,
"Ponytail at work", result) whose result clip is the film from 4.4 s (frames 132–359).

## Rebuild

```sh
cp -r tools/preview-frame/sources/ponytail /tmp/pt && cd /tmp/pt/app
git init -q -b main && git add -A && git commit -qm base
git checkout -q -b overbuilt && git am -q ../patches/overbuilt.patch && git checkout -q main
git checkout -q -b ponytail && git am -q ../patches/ponytail.patch
mkdir -p fonts && npm i --no-save --ignore-scripts @fontsource-variable/archivo@5.3.0 @fontsource/ibm-plex-mono@5.3.0
cp node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2 fonts/archivo.woff2
cp node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-{400,500}-normal.woff2 fonts/
node --test                                   # 6 pass on ponytail (19 on overbuilt)
# film/diffs.json is kept; to remake it: measure both branches (needs the band files, step 2), then
#   node film/extract.mjs measure-ponytail.json measure-overbuilt.json
node film/render.mjs --out frames             # 360 frames, 1920x1080, about 1 min
ffmpeg -framerate 30 -i frames/f%04d.png -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -c:v libx264 -crf 10 -preset slow -color_primaries bt709 -color_trc iec61966-2-1 -colorspace bt709 result.mp4
# card: 12.0 s, 1280x720 (convert with the BT.709 matrix, or reds shift orange in browsers)
ffmpeg -framerate 30 -i frames/f%04d.png -an \
  -vf "scale=1280:720:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -c:v libvpx-vp9 -crf 18 -b:v 0 -row-mt 1 -deadline good -cpu-used 1 \
  -color_primaries bt709 -color_trc iec61966-2-1 -colorspace bt709 -color_range tv ponytail.webm
ffmpeg -i frames/f0105.png -vf scale=1280:720:flags=lanczos -q:v 4 ponytail.jpg   # 3.5 s, the effect
# explainer: opener = film frames 0-119; result clip = film from frame 132
ffmpeg -framerate 30 -i frames/f%04d.png -frames:v 120 -c:v libx264rgb -qp 0 -preset veryfast opener.mkv
ffmpeg -framerate 30 -start_number 132 -i frames/f%04d.png -frames:v 228 \
  -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -crf 10 -preset slow \
  -color_primaries bt709 -color_trc iec61966-2-1 -colorspace bt709 result_tail.mp4
# from the repo root: the frame with the tail as its result, kept as a lossless master
node tools/preview-frame/record.mjs tools/preview-frame/configs/ponytail.json --result /tmp/pt/app/result_tail.mp4 \
  --size 1920x1080 --crf 20 --master /tmp/frame_master.mkv --out /tmp/frame_only.webm
ffmpeg -i /tmp/pt/app/opener.mkv -i /tmp/frame_master.mkv -filter_complex \
  "[0:v]format=gbrp,settb=1/30,setpts=N[a];[1:v]format=gbrp,settb=1/30,setpts=N[b];[a][b]xfade=transition=fade:duration=0.3:offset=3.7,format=gbrp" \
  -c:v libx264rgb -qp 0 -preset veryfast -r 30 /tmp/expl_master.mkv
node tools/preview-frame/record.mjs --reencode /tmp/expl_master.mkv --size 1920x1080 --crf 12 \
  --out public/previews/ponytail-explainer.webm   # two-pass VP9
```
