# Nothing Design preview source: Catch, a stroke coach for rowers

The page behind `public/previews/nothing-design.webm` (card), `nothing-design-explainer.webm` and `nothing-design.jpg`. Made with the Nothing Design skill (dominikmartn/nothing-design-skill `nothing-design` at `6bec3c79022db860c739531e1c3bcecef3922d89`), following its own workflow: fonts declared first, mode chosen (both: dark on the water, light on land), three layers of hierarchy sketched (`SPEC.md`), then composed with its tokens and components (stat rows, segmented progress bar, dot-grid data, table with compact inline bars, bar chart with a dashed average, bracket navigation, inline `[ … ]` status text, one red per screen).

Catch, its crew and all numbers are invented. Nothing on the page names or shows a real brand, logo or product; the look is the skill's rule set (monochrome, dot-matrix display type, one red accent), not any brand's assets.

- `SPEC.md`: fonts, mode, the three layers per screen, composition, motion and the (consistent) data.
- `index.html`: the two screens (plain HTML, CSS and JS, no libraries). Open it in a browser and it plays on a loop in real time. With `?film` it runs on a set clock (`window.__frame(t)`) so it can be filmed frame by frame.
- `film.mjs`: films it at 1920x1080, 30 fps, 11 s: the live screen switches on in ticks; four catches in the last 26 m of a 2000 m piece (split and rate update per stroke, the force curve lights dot by dot through each drive, the previous stroke stays at 30 %, the rate turns red above target, the final-250 m bar ticks to full); at the line the hero becomes the final time; a 12-band shutter flips the screen to light with the number held in place; the summary ticks in (stats, splits table, bars grow in steps); the slowest and then the fastest 500 m are selected and the chart dims the rest; dip to the ground.
- `package.json`: the three font packages, pinned.

Nothing from the skill itself (SKILL.md, references) is stored here.

## npm packages

| Package | Version | Used for |
|---|---|---|
| `@fontsource-variable/doto` | 5.3.0 | dot-matrix hero numbers (OFL-1.1) |
| `@fontsource-variable/space-grotesk` | 5.3.0 | UI text (OFL-1.1) |
| `@fontsource/space-mono` | 5.3.0 | data and labels (OFL-1.1) |
| `playwright` | the pre-installed one, with its Chromium | `film.mjs` |

FFmpeg 6.1 for encoding.

## Rebuild

```sh
cd tools/preview-frame/sources/nothing-design
npm i --no-package-lock --ignore-scripts      # fonts into node_modules (untracked)
node film.mjs --out catch.mp4                 # 330 frames, 11 s, x264 CRF 8 master
# study stills only: node film.mjs --stills 1.0,4.2,6.57,9.95 --out study

# card: result only, 1280x720 VP9
ffmpeg -i catch.mp4 -an -vf "fps=30,scale=1280:720:flags=lanczos,format=yuv420p" \
  -c:v libvpx-vp9 -crf 24 -b:v 0 -row-mt 1 -deadline good -cpu-used 1 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 ../../../../public/previews/nothing-design.webm
# poster: frame 126 (t = 4.2 s), the live screen with the rate over target
ffmpeg -i catch.mp4 -vf "select=eq(n\,126),scale=1280:720:flags=lanczos" -frames:v 1 -q:v 3 ../../../../public/previews/nothing-design.jpg
```

## Explainer

```sh
cd ../../../..   # repo root
node tools/preview-frame/record.mjs tools/preview-frame/configs/nothing-design.json \
  --result tools/preview-frame/sources/nothing-design/catch.mp4 --size 1920x1080 --crf 12 \
  --master /tmp/nothing-design-explainer.mkv --out public/previews/nothing-design-explainer.webm
```

CRF 12 fits easily (about 4 MB for 17.7 s): flat black and off-white grounds with no grain cost little.
