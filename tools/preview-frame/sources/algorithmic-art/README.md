# Algorithmic Art preview source: Nocturnal Phyllotaxis

The artwork behind `public/previews/algorithmic-art.webm` (card), `algorithmic-art-explainer.webm` and `algorithmic-art.jpg`. Made with the Algorithmic Art skill (anthropics/skills `skills/algorithmic-art` at `e4bb5d960d87126ff3b3a8af1a104b7db67560ba`) for Nightbloom, an invented three-night electronic music festival.

- `philosophy.md`: the skill's first output, the "algorithmic philosophy" it writes before any code.
- `sketch.js`: the p5.js algorithm (instance mode, `Nightbloom.create(params)`). Seeded and frame-driven: one `draw()` call is one frame at 30 fps, so seed 137508 always renders the same 300 frames.
- `render.html` + `render.mjs`: render the sketch frame by frame at 1920x1080 in headless Chromium.

The skill's second output, an interactive viewer page (seed and parameter controls), is built on the skill's own `templates/viewer.html` and is not stored here: the repo never copies a skill's files. It runs the same `sketch.js`.

## npm packages

| Package | Version | Used for |
|---|---|---|
| `p5` | 1.11.13 | the sketch (loaded from `node_modules/p5/lib/p5.min.js`) |
| `playwright` | the pre-installed one, with its Chromium | `render.mjs` |

FFmpeg 6.1 for encoding.

## Rebuild

```sh
cd tools/preview-frame/sources/algorithmic-art
npm i --no-save --ignore-scripts --prefix . p5@1.11.13   # --prefix: install here, not in the repo root; node_modules stays untracked
node render.mjs --out frames                     # 300 PNGs, f0000.png .. f0299.png (~10 s)
# studying stills only: node render.mjs --out study --only 120,240

# card: result only, 1280x720, two-pass VP9 with the HyperFrames tuning (alt-ref, 25-frame lag, g 150), CRF 22: 2.97 MB
M="scale=1280:720:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p"
V="-c:v libvpx-vp9 -crf 22 -b:v 0 -row-mt 1 -tile-columns 1 -auto-alt-ref 1 -lag-in-frames 25 -g 150 -deadline good \
   -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -r 30"
ffmpeg -y -framerate 30 -i frames/f%04d.png -an -vf "$M" $V -cpu-used 4 -pass 1 -f null -
ffmpeg -y -framerate 30 -i frames/f%04d.png -an -vf "$M" $V -cpu-used 1 -pass 2 ../../../../public/previews/algorithmic-art.webm
# poster: frame 240 (t = 8.0 s), all three heads open and releasing
ffmpeg -i frames/f0240.png -vf scale=1280:720:flags=lanczos -q:v 3 ../../../../public/previews/algorithmic-art.jpg
```

Seed: `render.html?seed=<n>` (or `node render.mjs --seed <n>`) renders another meadow with the same rules.

## Explainer

The explainer's result starts 1.2 s into the piece (frame 36), so the Result window opens on the rising meadow instead of an empty field; the card keeps the full 10 s loop.

```sh
# lossless RGB clip of the result (was x264 CRF 12 in v1), so the only real encode is the final VP9
ffmpeg -framerate 30 -start_number 36 -i frames/f%04d.png -c:v libx264rgb -qp 0 -preset veryfast result_from1.2.mkv
cd ../../../..   # repo root, after npm ci
node tools/preview-frame/record.mjs tools/preview-frame/configs/algorithmic-art.json \
  --result tools/preview-frame/sources/algorithmic-art/result_from1.2.mkv --size 1920x1080 --crf 26 \
  --master /tmp/algorithmic-art-explainer.mkv --out public/previews/algorithmic-art-explainer.webm
```

16.0 s (481 frames), 1920x1080, 5.6 MB at CRF 26 (record.mjs: two-pass VP9, same tuning as the card).

## v2 (2026-12-02): sharper encode

- **Grain.** Was alpha 8/255 with a new tile and offset every frame; now alpha 5 (`sketch.js`, grain tiles) and a new tile every 4th frame (`GRAIN_HOLD = 4`, 7.5 Hz). The offset is still drawn from `random()` every frame, so the seeded stream, and with it every stalk, bloom, seed and trail, is unchanged: old and new frames differ only by the grain (max 8 levels, mean 2.5). Seed 137508, 300 frames, timing and poster frame are the same.
- **Encode.** Card: CRF 34 (single pass) -> CRF 22, two-pass with the HyperFrames tuning. Explainer: CRF 30 -> 26, from a lossless result clip.
- **Why not CRF 20 or lower for the explainer.** The thousands of moving 1 px seed trails are what costs the bits, not the grain. At CRF 20 the explainer is 7.7 MB (CRF 16: 9.8 MB, 22: 7.0, 24: 6.5, 25: 6.01), over the 6 MB budget; even with no grain at all, the result part alone is 6.6 MB at CRF 20. CRF 26 is the lowest that fits. The SSIM gain from 26 to 20 would be small (result part 0.972 -> 0.975); most of the gain came from the grain change.
- **Result** (SSIM, Y, against the lossless master of the same render): explainer whole 0.970 -> 0.986, result part (last 8 s) 0.943 -> 0.972, particle-dense crop (640x480 at 980,80, the white and blue heads) 0.942 -> 0.972; card whole 0.963 -> 0.981, crop 0.961 -> 0.977. Card 1.95 -> 2.97 MB, explainer 5.7 -> 5.6 MB, poster 124 -> 123 KB (frame 240 again, re-exported because the grain changed).
