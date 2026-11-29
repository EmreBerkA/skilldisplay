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
npm i --no-save --ignore-scripts p5@1.11.13     # node_modules stays untracked (.gitignore)
node render.mjs --out frames                     # 300 PNGs, f0000.png .. f0299.png (~10 s)
# studying stills only: node render.mjs --out study --only 120,240

# card: result only, 1280x720 VP9, 10 s
ffmpeg -framerate 30 -i frames/f%04d.png -an -vf "scale=1280:720:flags=lanczos,format=yuv420p" \
  -c:v libvpx-vp9 -crf 34 -b:v 0 -row-mt 1 -deadline good -cpu-used 1 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 ../../../../public/previews/algorithmic-art.webm
# poster: frame 240 (t = 8.0 s), all three heads open and releasing
ffmpeg -i frames/f0240.png -vf scale=1280:720:flags=lanczos -q:v 3 ../../../../public/previews/algorithmic-art.jpg
# 1080p master for the explainer (pass it to tools/preview-frame/record.mjs as --result)
ffmpeg -framerate 30 -i frames/f%04d.png -c:v libx264 -crf 12 -preset slow -pix_fmt yuv420p master1080.mp4
```

Seed: `render.html?seed=<n>` (or `node render.mjs --seed <n>`) renders another meadow with the same rules.

## Explainer

The explainer's result starts 1.2 s into the piece (frame 36), so the Result window opens on the rising meadow instead of an empty field; the card keeps the full 10 s loop.

```sh
ffmpeg -framerate 30 -start_number 36 -i frames/f%04d.png -c:v libx264 -crf 12 -preset slow -pix_fmt yuv420p result_from1.2.mp4
cd ../../../..   # repo root
node tools/preview-frame/record.mjs tools/preview-frame/configs/algorithmic-art.json \
  --result tools/preview-frame/sources/algorithmic-art/result_from1.2.mp4 --size 1920x1080 --crf 30 \
  --master /tmp/algorithmic-art-explainer.mkv --out public/previews/algorithmic-art-explainer.webm
```

16.0 s, 1920x1080, 5.7 MB at CRF 30 (CRF 28 gave 7.0 MB, over the 6 MB budget).
