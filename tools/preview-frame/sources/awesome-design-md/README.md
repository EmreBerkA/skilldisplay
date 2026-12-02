# Awesome DESIGN.md preview source: Umbra 27

The pages behind `public/previews/awesome-design-md.webm` (card), `awesome-design-md-explainer.webm` and `awesome-design-md.jpg`. Awesome DESIGN.md (VoltAgent/awesome-design-md at `fcc70284932276d085f01ef9f83edde90b1258cb`) is a library of DESIGN.md files, not an installable skill; the preview shows its point by building the same invented festival page from three of its files. See `SPEC.md` for the brief, which file drove which page, storyboard and refine passes. Festival, place, artists and dates are invented.

- `page-1-night.html`, `page-2-paper.html`, `page-3-catalog.html`: the three builds, one file each, no libraries. Open in any browser; with `?film` they run on a set clock (`window.__frame(t)`).
- `eclipse.js`: the shared picture, drawn in code from a seed.
- `film.mjs`: films the three pages as one 11 s loop at 1920x1080, 30 fps (wipes, camera, scroll).

No DESIGN.md is stored here (repo rule: links and metadata only).

## npm packages

| Package | Version | Used for |
|---|---|---|
| `@fontsource/barlow-condensed` | 5.3.0 | page 1 display (OFL-1.1) |
| `@fontsource/barlow` | 5.3.0 | page 1 UI |
| `@fontsource/instrument-serif` | 5.3.0 | page 2 display |
| `@fontsource/source-serif-4` | 5.3.1 | page 2 text |
| `@fontsource/instrument-sans` | 5.3.0 | page 2 structure |
| `@fontsource/archivo-black` | 5.3.0 | page 3 display |
| `@fontsource/arimo` | 5.3.0 | page 3 Helvetica role |
| `@fontsource/tinos` | 5.3.0 | page 3 Times role |
| `playwright` | the pre-installed one, with its Chromium | `film.mjs` |

FFmpeg 6.1 for encoding.

## Rebuild

```sh
cd tools/preview-frame/sources/awesome-design-md
echo '{}' > package.json   # keeps npm from installing into the repo root; delete afterwards
npm i --no-save --no-package-lock --ignore-scripts @fontsource/barlow@5.3.0 @fontsource/barlow-condensed@5.3.0 \
  @fontsource/instrument-serif@5.3.0 @fontsource/instrument-sans@5.3.0 @fontsource/source-serif-4@5.3.1 \
  @fontsource/archivo-black@5.3.0 @fontsource/arimo@5.3.0 @fontsource/tinos@5.3.0
node film.mjs --out umbra.mp4                     # 330 frames, x264 CRF 8 master (~1 min)
# stills only: node film.mjs --stills 1.0,5.0,9.0 --out study

# card: result only, 1280x720 VP9, 11 s
ffmpeg -i umbra.mp4 -an -vf "fps=30,scale=1280:720:flags=lanczos,format=yuv420p" \
  -c:v libvpx-vp9 -crf 30 -b:v 0 -row-mt 1 -deadline good -cpu-used 1 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 ../../../../public/previews/awesome-design-md.webm
# poster: frame 106 (t = 3.53 s), mid-wipe, paper and night side by side
ffmpeg -i umbra.mp4 -vf "select=eq(n\,106),scale=1280:720:flags=lanczos" -frames:v 1 -q:v 3 ../../../../public/previews/awesome-design-md.jpg
```

## Explainer

```sh
cd ../../../..   # repo root
node tools/preview-frame/record.mjs tools/preview-frame/configs/awesome-design-md.json \
  --result tools/preview-frame/sources/awesome-design-md/umbra.mp4 --size 1920x1080 --crf 24 \
  --master /tmp/awesome-design-md-explainer.mkv --out public/previews/awesome-design-md-explainer.webm
```
