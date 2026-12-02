# Canvas Design preview source: Torn Cadence (v2)

The prints behind `public/previews/canvas-design.webm` (card), `canvas-design-explainer.webm` and `canvas-design.jpg`. Made by following the Canvas Design skill (anthropics/skills `skills/canvas-design` at `e4bb5d960d87126ff3b3a8af1a104b7db67560ba`): a triptych of prints for *Vey Dance Company*'s spring season, one print for each new piece: *Undertow*, *Kindling* and *Thaw*. The company, pieces and dates are invented.

v2 replaces *Thirteen Moons* (a moon-phase album poster), which read as a data chart rather than as art.

How the skill was followed:

- **Step 1, design philosophy** (`philosophy.md`): the movement "Torn Cadence", written generically as the skill asks (no mention of the subject): pictures built from a few physical acts (paper torn, opaque pigment laid in passes, one loaded brush dragged once), space divided by force with extreme scale contrast, mineral colours at full strength that trade roles from sheet to sheet, a single fast gesture per sheet, cut-out type, and craftsmanship stressed throughout.
- **Subtle reference:** each print is one dance piece. Its single brush stroke is the movement (a sweep pulled under, a fast upward flick, a slow wet fall), and the eight counts of a dance phrase run along the foot of each print with the beats the gesture takes marked (all eight, the last two, the first four). The four pigments swap roles: ultramarine ground, then vermilion, then ochre.
- **Canvas:** three 3:4 prints hung on a dark mount, one 1920×1080 layout sheet, rendered on a canvas in headless Chromium at 3× (5760×3240 PNG), plus a three-page PDF (one print per page, 2400×3200 px). Everything is drawn in code: gouache grounds laid as overlapping bristle passes that stop short of the paper edge, torn sheets (thresholded noise edges with a white fibre core and a soft shadow), bristle brushes that run dry and catch on the paper tooth, splatter and drips, letters cut from paper. Fonts are the skill's own `canvas-fonts`: Erica One (cut-out titles) and DM Mono (labels), both OFL. Seeded, so every render is identical.
- **Refine passes** (the skill's final step: refine, do not add): 1) brush model: round caps made the passes scalloped and the ink look like tubes; replaced by flat bristle starts, per-bristle dry-out and an opacity curve so gouache stays opaque; 2) texture at 100 %: bristle edges were vector-crisp, now softened and broken by paper tooth; ground hairlines thinned out; 3) composition: *Thaw* moved from a bare rag ground to ochre so all three prints carry colour, its fall made narrower and wavering with heavier drips; the *Kindling* flick lifted clear of the title; counts reduced from a ruler to numerals and dots so nothing reads as a chart.

## Files

- `philosophy.md`: the skill's first deliverable.
- `art.html`: draws the prints. `?scale=3&stage=0..4&view=sheet|0|1|2`. Stages build the explainer: 0 bare paper, 1 grounds, 2 torn papers, 3 gestures, 4 type and counts (finished).
- `render.mjs`: serves the page with the skill's fonts and writes the PNG (and, with `--pdf`, the three single prints and the PDF).
- `film.mjs`: films the finished PNGs with a camera only (nothing added). `--mode card`: close on the dry end of the *Undertow* sweep at 3×, a slow drift, a glide to the *Kindling* flick and splatter, then an eased pull-back to the whole triptych, hold, fade. `--mode explainer`: the five stages cross-fading in, then a slow push-in on the centre print.

No renders and no fonts are kept here. The fonts come from the skill repository.

## Rebuild

Playwright (the pre-installed one, found through `NODE_PATH`) with its Chromium; FFmpeg 6.1. A 3× render takes one to four minutes.

```sh
git clone --filter=blob:none --sparse https://github.com/anthropics/skills /tmp/skills
git -C /tmp/skills sparse-checkout set skills/canvas-design && git -C /tmp/skills checkout e4bb5d960d87126ff3b3a8af1a104b7db67560ba
cd tools/preview-frame/sources/canvas-design
export NODE_PATH=$(npm root -g) FONTS=/tmp/skills/skills/canvas-design/canvas-fonts
for s in 0 1 2 3; do node render.mjs --out /tmp/tc/torn-cadence-s$s --scale 3 --stage $s; done
node render.mjs --out /tmp/tc/torn-cadence --scale 3 --pdf && cp /tmp/tc/torn-cadence.png /tmp/tc/torn-cadence-s4.png
node film.mjs --mode card --dir /tmp/tc --out /tmp/card.mp4
node film.mjs --mode explainer --dir /tmp/tc --out /tmp/explainer-src.mp4

# card: result only, 1280x720 VP9, 10 s
ffmpeg -i /tmp/card.mp4 -an -vf "fps=30,scale=1280:720:flags=lanczos,format=yuv420p" \
  -c:v libvpx-vp9 -crf 24 -b:v 0 -row-mt 1 -deadline good -cpu-used 1 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 ../../../../public/previews/canvas-design.webm
# poster: the finished triptych
ffmpeg -i /tmp/tc/torn-cadence.png -vf scale=1280:720:flags=lanczos -q:v 3 ../../../../public/previews/canvas-design.jpg

cd ../../../..
node tools/preview-frame/record.mjs tools/preview-frame/configs/canvas-design.json \
  --result /tmp/explainer-src.mp4 --size 1920x1080 --crf 13 --master /tmp/cd-explainer.mkv \
  --out public/previews/canvas-design-explainer.webm
```
