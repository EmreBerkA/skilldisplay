# Canvas Design preview source: Thirteen Moons

The print behind `public/previews/canvas-design.webm` (card), `canvas-design-explainer.webm` and `canvas-design.jpg`. Made by following the Canvas Design skill (anthropics/skills `skills/canvas-design` at `e4bb5d960d87126ff3b3a8af1a104b7db67560ba`): an album poster for *Thirteen Moons* by Ilka Varn, 13 nocturnes, one recorded under each full moon of 2026. Artist, album and release are invented.

How the skill was followed:

- **Step 1, design philosophy** (`philosophy.md`): the movement "Patient Census", written generically as the skill asks (no mention of the subject): images counted rather than composed, a lattice that is filled but never decorated, colour withheld to one pigment used like a red pencil, rhythm left to emerge from the data, sparse clinical type.
- **Subtle reference:** the plate is a true record of 2026. One disc per night (365), each drawn at its real illuminated fraction and waxing/waning side at 21:00 UTC (Meeus, *Astronomical Algorithms* ch. 48), and the 13 full moons (ch. 49; 2026 has two in May) ringed in red and numbered I–XIII, one per nocturne. Release day, 20.02.2027, is itself a full moon. The full moons drift left one row at a time, then jump across May: the thirteenth moon.
- **Canvas:** one landscape page, 1920×1080 layout units, drawn as SVG and written out as PNG at 3× (5760×3240) and PDF. Fonts are the skill's own `canvas-fonts`: Italiana (title) and DM Mono (labels), both OFL. Palette: ground `#141311`, bone `#e7e0d0`, shade `#252320`, one accent `#d2553c`.
- **Refine passes** (the skill's final step: refine, do not add): 1) lattice pitch 48 → 46 and the caption moved off the December row; caption split into a plate number and legend, legend ring measured from the text; 2) shade disc inset 0.4 so no dark fringe shows under the lit limb at 100 %; meta block set on the title's baseline; numerals nudged off the rings; 3) camera timing: the close-up held longer before the pull-back.

## Files

- `philosophy.md`: the skill's first deliverable.
- `poster.html`: draws the plate (SVG). `moon.mjs`: full-moon times and nightly illumination.
- `render.mjs`: serves the page with the skill's fonts and writes `thirteen-moons.png` (and `.pdf` with `--pdf`).
- `film.mjs`: films the finished PNG with a camera only (nothing added): opens close on rings V–XII at 2.35×, a slow creep, then an eased pull-back (1.2–8.0 s, log-scale zoom, pan in step) to the whole print, a hold, a 0.4 s fade in and 0.6 s dip to the ground so the card loops.

No renders and no fonts are kept here. The fonts come from the skill repository.

## Rebuild

Playwright (the pre-installed one, found through `NODE_PATH`) with its Chromium; FFmpeg 6.1.

```sh
git clone --filter=blob:none --sparse https://github.com/anthropics/skills /tmp/skills
git -C /tmp/skills sparse-checkout set skills/canvas-design && git -C /tmp/skills checkout e4bb5d960d87126ff3b3a8af1a104b7db67560ba
cd tools/preview-frame/sources/canvas-design
export NODE_PATH=$(npm root -g) FONTS=/tmp/skills/skills/canvas-design/canvas-fonts
node render.mjs --out /tmp/thirteen-moons --scale 3 --pdf         # 5760x3240 PNG + PDF
node film.mjs --png /tmp/thirteen-moons.png --out /tmp/film.mp4 --dur 10
node film.mjs --png /tmp/thirteen-moons.png --out /tmp/explainer-src.mp4 --dur 10.4

# card: result only, 1280x720 VP9, 10 s
ffmpeg -i /tmp/film.mp4 -an -vf "fps=30,scale=1280:720:flags=lanczos,format=yuv420p" \
  -c:v libvpx-vp9 -crf 30 -b:v 0 -row-mt 1 -deadline good -cpu-used 1 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 ../../../../public/previews/canvas-design.webm
# poster: the print itself
ffmpeg -i /tmp/thirteen-moons.png -vf scale=1280:720:flags=lanczos -q:v 3 ../../../../public/previews/canvas-design.jpg

# explainer: cut past the fade-in, no colour tags on the hand-off clip
ffmpeg -ss 0.4 -i /tmp/explainer-src.mp4 -vf "setparams=color_primaries=unknown:color_trc=unknown:colorspace=unknown" \
  -c:v libx264 -crf 8 -preset slow -pix_fmt yuv420p /tmp/result_from0.4.mp4
cd ../../../..
node tools/preview-frame/record.mjs tools/preview-frame/configs/canvas-design.json \
  --result /tmp/result_from0.4.mp4 --size 1920x1080 --crf 24 --out public/previews/canvas-design-explainer.webm
```
