# The Long Hour (HyperFrames source)

Source of the HyperFrames sample film used for `public/previews/hyperframes*.webm` and `hyperframes.jpg`
(run 4: the run-3 film, rebuilt at 1920x1080; run 5: the push into 59 is one continuous camera move across the cut). Read `SPEC.md` for the brief, look and shot list.

Kept here: `index.html`, `compositions/` (clock, minute, title), `assets/longhour.css`, `SPEC.md`,
`build.sh`, `make-textures.sh`, `hyperframes.json`, `meta.json` (as written by `hyperframes init`).
Not kept (rebuilt by `build.sh`): GSAP, the fonts and the two generated textures; and no renders.

## Dependencies

| What | npm package | Version | Files used |
|---|---|---|---|
| GSAP | `gsap` | 3.15.0 | `dist/gsap.min.js` → `assets/gsap.min.js` |
| Big Shoulders Display (OFL) | `@fontsource/big-shoulders-display` | 5.3.0 | `latin-600-normal`, `latin-800-normal` (woff2) → `assets/fonts/` |
| Fraunces (OFL) | `@fontsource/fraunces` | 5.3.0 | `latin-400-italic` (woff2) → `assets/fonts/` |
| HyperFrames CLI | `hyperframes` | 0.9.106 | via the skill's launcher, skill from heygen-com/hyperframes at `767fc252c9fcf6cee58d0681873cbe4f62474717` |

Textures (`make-textures.sh`, FFmpeg's fixed-seed `noise` filter, so they come out the same every time):
`assets/grain.png` (1024 px grain tile) and `assets/plaster.jpg` (3200x1800 plaster).

## Rebuild and render

Copy this folder out of the repo first (HyperFrames writes `.hyperframes/` and `renders/` next to it), then:

```sh
./build.sh                                   # GSAP, fonts, textures into assets/
export HYPERFRAMES_NO_TELEMETRY=1            # no telemetry; do not run the `events` usage beacon
HF="node <hyperframes checkout>/skills/hyperframes/scripts/plugin-cli.mjs"   # pins CLI 0.9.106
$HF check --json                             # 0 errors (layout warnings on the oversized wall layers are expected)
$HF render -o renders/longhour.mp4 -q delivery   # 1920x1080, 30 fps, 10.0 s, ~18 MB H.264
```

## Videos for the site

From the repo root (the explainer frame needs `npm ci` for IBM Plex):

```sh
# explainer: 1920x1080, request -> work -> this film, VP9 two-pass
node tools/preview-frame/record.mjs tools/preview-frame/configs/hyperframes.json \
  --result <copy>/renders/longhour.mp4 --size 1920x1080 --crf 12 \
  --master /tmp/explainer-master.mkv --out public/previews/hyperframes-explainer.webm

# card: the film alone, 1280x720 (two-pass VP9, CRF 14)
M="scale=1280:720:flags=lanczos:in_color_matrix=bt709:in_range=tv:out_color_matrix=bt709:out_range=tv,format=yuv420p"
V="-c:v libvpx-vp9 -crf 14 -b:v 0 -row-mt 1 -tile-columns 1 -auto-alt-ref 1 -lag-in-frames 25 -g 150 -deadline good \
   -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -r 30"
ffmpeg -y -i <copy>/renders/longhour.mp4 -an -vf "$M" $V -cpu-used 4 -pass 1 -f null -
ffmpeg -y -i <copy>/renders/longhour.mp4 -an -vf "$M" $V -cpu-used 1 -pass 2 public/previews/hyperframes.webm

# poster: t = 1.0 s, the lamp raking across 03:59
ffmpeg -y -ss 1.0 -i <copy>/renders/longhour.mp4 -frames:v 1 \
  -vf "scale=1280:720:flags=lanczos:in_color_matrix=bt709:in_range=tv:out_color_matrix=bt601:out_range=pc,format=yuvj420p" \
  -q:v 3 public/previews/hyperframes.jpg
```
