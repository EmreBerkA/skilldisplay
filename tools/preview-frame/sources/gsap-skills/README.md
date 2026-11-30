# GSAP Skills preview source: Low Water

The film behind `public/previews/gsap-skills.webm` (card), `gsap-skills-explainer.webm` and `gsap-skills.jpg`: a 10.5-second opening title for *Low Water*, an invented six-part documentary series about a tidal estuary. Written following the GSAP Skills (greensock/gsap-skills at `aed9cfd3277740755f6bfc1155c7aa645403b760`): `gsap-timeline` (one master timeline, labels, position parameter, nested timelines, defaults), `gsap-plugins` (DrawSVG, MorphSVG, SplitText with line masks, registered once), `gsap-core` (eases, staggers with `amount` and `from`, `autoAlpha`, CSS-variable tweens), `gsap-utils` (`snap`, `mapRange`) and `gsap-performance` (transforms and opacity only on DOM elements, one canvas repaint per update). No skill files are copied here. The series, the estuary, the soundings and the date are invented.

- `SPEC.md`: the brief, the look and the storyboard.
- `index.html`: the page: layers (land and water canvases, the chart SVG, moon, title, tide readout, grain) and styles.
- `film.js`: everything that moves. The estuary is a seeded height field (coast, river, six sandbanks, value noise); its contours are traced with marching squares into SVG paths for DrawSVG. One paused `gsap.timeline` holds three nested timelines: the chart drawing itself, the ebb (a tweened tide level on `sine.inOut` that repaints the water canvas and its moving waterline, the clock and the tide curve; the moon morphs from crescent to full with MorphSVG) and the title (SplitText characters rising out of line masks while their weight settles from 150 to 300). `window.__frame(t)` seeks the timeline, so every frame is exact; opened without `?film`, the page simply plays.
- `film.mjs`: opens `index.html?film` in headless Chromium at 1920x1080 and writes the 315 frames into an x264 master.

## npm packages

| Package | Version | Used for |
|---|---|---|
| `gsap` | 3.15.1 | the core and the DrawSVG, MorphSVG and SplitText plugins (all free, GreenSock standard license) |
| `@fontsource-variable/fraunces` | 5.3.0 | the title and the soundings (OFL-1.1): opsz, wght, SOFT and WONK axes |
| `@fontsource/martian-mono` | 5.3.0 | the tide readout and the credit line (OFL-1.1), weights 300 and 400 |
| `playwright` | the pre-installed one, with its Chromium | `film.mjs` |

FFmpeg 6.1 for encoding.

## Rebuild

```sh
cd tools/preview-frame/sources/gsap-skills
npm i --no-package-lock --ignore-scripts      # node_modules stays untracked (.gitignore)
node film.mjs --out lowwater.mp4              # 315 frames, 1920x1080, ~2 min
# study stills only: node film.mjs --stills 4.2,9 --out study

# card: result only, 1280x720, two-pass VP9 with the HyperFrames tuning (alt-ref, 25-frame lag), CRF 14: 2.3 MB
M="scale=1280:720:flags=lanczos:in_color_matrix=bt709:in_range=tv:out_color_matrix=bt709:out_range=tv,format=yuv420p"
V="-c:v libvpx-vp9 -crf 14 -b:v 0 -row-mt 1 -tile-columns 1 -auto-alt-ref 1 -lag-in-frames 25 -g 150 -deadline good \
   -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -r 30"
ffmpeg -y -i lowwater.mp4 -an -vf "$M" $V -cpu-used 4 -pass 1 -f null -
ffmpeg -y -i lowwater.mp4 -an -vf "$M" $V -cpu-used 1 -pass 2 ../../../../public/previews/gsap-skills.webm
# poster: frame 270 (t = 9.0 s), full moon, low water, title set
ffmpeg -i lowwater.mp4 -vf "select=eq(n\,270),scale=1280:720:flags=lanczos" -frames:v 1 -q:v 3 ../../../../public/previews/gsap-skills.jpg

# explainer (from the repo root, after npm ci): 17.7 s, 5.9 MB at CRF 14 (record.mjs: two-pass VP9, same tuning)
node tools/preview-frame/record.mjs tools/preview-frame/configs/gsap-skills.json \
  --result tools/preview-frame/sources/gsap-skills/lowwater.mp4 --size 1920x1080 --crf 14 \
  --master /tmp/gsap-skills-explainer.mkv --out public/previews/gsap-skills-explainer.webm
```

## v2 (2026-11-30): title fix and sharper encode

- **The r of *Water*.** Two causes, both measured in the page. (1) The title tweens its weight from 150 to 300 while it rises; a variable font's advance widths grow with weight, so the line grew from 774 to 809 px and the r slid 29 px to the right as it landed. (2) SplitText's line mask (`overflow: clip`) is exactly as wide as the advances (right edge 936.6 px), but the italic r's terminal overhangs its advance by 11 px (ink to 948 px), so the mask cut it off in every frame. Fix in `film.js`: each letter's box is locked to its final advance (centred), so the weight change only thickens strokes in place; the mask gets `padding-right: .2em` with an equal negative margin, so nothing overhangs and the layout is unchanged. The final title is identical in position, now complete.
- **Grain.** Was `opacity .5`, a new tile every frame; now `opacity .16` (`index.html`) and a new tile every 4th frame (`GRAIN_HOLD = 4` in `film.js`, 7.5 Hz). Noise no longer eats the bitrate, so the encode can drop from CRF 30/29 (single-pass-like tuning) to CRF 14 with the two-pass HyperFrames settings.
- **Result** (SSIM, Y, of the encode against its CRF 8 master, result part only): explainer 0.954 -> 0.989 (chart crop 0.950 -> 0.987, title crop 0.962 -> 0.992); card 0.939 -> 0.988 (chart crop 0.923 -> 0.985). Card 2.9 -> 2.3 MB, explainer 5.6 -> 5.9 MB.
