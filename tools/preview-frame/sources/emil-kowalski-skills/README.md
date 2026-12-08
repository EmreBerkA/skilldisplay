# Emil Kowalski Skills preview source: Safelight, a darkroom timer

The page behind `public/previews/emil-kowalski-skills.webm` (card), `emil-kowalski-skills-explainer.webm` and `emil-kowalski-skills.jpg`. Made by following the Emil Kowalski skills (emilkowalski/skills at `f2a50de0df80919bea4a498af1c7d2b38bce5ebf`: `animate`, its `RECIPES.md`, `choreograph`, `review-animations`): Safelight, an invented film-developing timer for the darkroom, with every motion decided and built to the skills' rules. All names (Safelight, Mallow 400, Roll 14) and numbers are invented.

- `CHOREOGRAPHY.md`: what the skills had the run write: the gate per element, the timeline in `choreograph`'s output format, and the `review-animations` findings table on the first build with its verdict.
- `index.html`: the app (plain HTML, CSS and JS, no libraries). Open it in a browser and it works: pick a temperature from the chip, Start, press and hold "Hold to end early" for 2 s, hover the toasts. Motion uses the skills' tokens (`--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`), CSS transitions for anything retargetable, WAAPI for the playhead and crossfades, clip-path for the hold fill and the active step, reduced-motion and hover gating.
  With `?film` it runs on a set clock (`window.__frame(t)`): every CSS transition, keyframe animation and WAAPI animation the page starts is paused and seeked to the frame's time, so the film shows the page's own motion, frame-exact.
- `film.mjs`: films it at 1920x1080 (1280x720 CSS px at 1.5x), 30 fps, moving a drawn pointer: entrance; chip → menu → 22 °C (time 7:30 → 6:15, toast); Start (toast stacks, playhead runs); hold 2 s to end the step (fill, check draw, active step moves to Stop bath, third toast); hover the stack to expand it; dip to the ground at 11.3 s.
- `package.json`: the two font packages, pinned.

Nothing from the skill itself (SKILL.md, recipes, scripts) is stored here.

## npm packages

| Package | Version | Used for |
|---|---|---|
| `@fontsource-variable/archivo` | 5.3.0 | all UI type, numerals at 72 % width (OFL-1.1) |
| `@fontsource/ibm-plex-mono` | 5.3.0 | labels and data (OFL-1.1) |
| `playwright` | the pre-installed one, with its Chromium | `film.mjs` |

FFmpeg 6.1 for encoding.

## Rebuild

```sh
cd tools/preview-frame/sources/emil-kowalski-skills
npm i --no-package-lock --ignore-scripts      # fonts into node_modules (untracked)
node film.mjs --out safelight.mp4             # 339 frames, 11.3 s, x264 CRF 8 master
# study stills only: node film.mjs --stills 2.2,6.2,9.0 --out study

# card: result only, 1280x720 VP9
ffmpeg -i safelight.mp4 -an -vf "fps=30,scale=1280:720:flags=lanczos,format=yuv420p" \
  -c:v libvpx-vp9 -crf 24 -b:v 0 -row-mt 1 -deadline good -cpu-used 1 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 ../../../../public/previews/emil-kowalski-skills.webm
# poster: t = 6.2 s, the hold fill half way
ffmpeg -ss 6.2 -i safelight.mp4 -frames:v 1 -vf scale=1280:720:flags=lanczos -q:v 3 ../../../../public/previews/emil-kowalski-skills.jpg
```

## Explainer

```sh
cd ../../../..   # repo root
node tools/preview-frame/record.mjs tools/preview-frame/configs/emil-kowalski-skills.json \
  --result tools/preview-frame/sources/emil-kowalski-skills/safelight.mp4 --size 1920x1080 --crf 14 \
  --out public/previews/emil-kowalski-skills-explainer.webm
```
