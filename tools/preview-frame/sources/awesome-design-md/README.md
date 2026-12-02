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
node film.mjs --out umbra.mkv                     # 330 frames, lossless RGB x264 master (~1 min)
# stills only: node film.mjs --stills 1.0,5.0,9.0 --out study

# card: result only, 1280x720, two-pass VP9 with the HyperFrames tuning (alt-ref, lag 25, g 150), CRF 20: 2.9 MB
M="scale=1280:720:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p"
V="-c:v libvpx-vp9 -crf 20 -b:v 0 -row-mt 1 -tile-columns 1 -auto-alt-ref 1 -lag-in-frames 25 -g 150 -deadline good \
   -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -r 30"
ffmpeg -y -i umbra.mkv -an -vf "$M" $V -cpu-used 4 -pass 1 -f null -
ffmpeg -y -i umbra.mkv -an -vf "$M" $V -cpu-used 1 -pass 2 ../../../../public/previews/awesome-design-md.webm
# poster (kept from v1): frame 106 (t = 3.53 s), mid-wipe, paper and night side by side
ffmpeg -i umbra.mkv -vf "select=eq(n\,106),scale=1280:720:flags=lanczos" -frames:v 1 -q:v 3 ../../../../public/previews/awesome-design-md.jpg
```

## Explainer

```sh
cd ../../../..   # repo root
node tools/preview-frame/record.mjs tools/preview-frame/configs/awesome-design-md.json \
  --result tools/preview-frame/sources/awesome-design-md/umbra.mkv --size 1920x1080 --crf 15 \
  --master /tmp/awesome-design-md-explainer.mkv --out public/previews/awesome-design-md-explainer.webm
```

17.8 s, 1920x1080, 5.9 MB at CRF 15 (two-pass VP9 in `record.mjs`; CRF 14 gave 6.2 MB).

## v2 (2026-12-02): sharper encode

- **Cause.** The master was x264 CRF 8 in 4:2:0, and the previews were encoded at CRF 30 (card, single pass) and CRF 24 (explainer), so the hairlines, small caps and the dark sky of the eclipse picture went soft and blocky at 1080p.
- **Fix.** `film.mjs` now writes a lossless RGB master (`umbra.mkv`); card CRF 30 -> 20 two-pass, explainer CRF 24 -> 15. The pages and the film are unchanged. The pages have no animated grain (the eclipse's noise is drawn once from a seed), so nothing had to be toned down.
- **Result** (SSIM, Y, against the lossless master): explainer whole film 0.9869 -> 0.9984, headline crop in the result part 0.9834 -> 0.9982; card whole 0.9952 -> 0.9970, headline crop 0.9961 -> 0.9975. Card 2.6 -> 2.9 MB, explainer 5.0 -> 5.9 MB. Poster kept.
