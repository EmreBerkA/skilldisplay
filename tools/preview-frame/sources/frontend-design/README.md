# Frontend Design preview source: Basalt

The web page behind `public/previews/frontend-design.webm` (card), `frontend-design-explainer.webm` and `frontend-design.jpg`. Made with the Frontend Design skill (anthropics/skills `skills/frontend-design` at `e4bb5d960d87126ff3b3a8af1a104b7db67560ba`): the release page for *Basalt*, an album by Tarn on the Fieldglass label. Album, band, label and tracks are invented.

- `design-plan.md`: the skill's first pass, the design plan (palette, type, layout, principles) and its review against the brief, written before any code.
- `index.html`: the page itself, one file, no libraries. Works in any browser; with `?film` it runs on a set clock (`window.__frame(t)`) so it can be filmed frame by frame.
- `film.mjs`: films the page at 1920x1080, 30 fps, 11 s: scripted scroll, an eased camera (zoom about a point) and the real mouse, so every hover response in the film is the page's own.
- `shots.mjs`: the critique stills (desktop 1440x810 and phone 390x844) the skill takes while building.

The skill has no files of its own to install or copy (it is a single SKILL.md of design guidance), so nothing from it is stored here.

## npm packages

| Package | Version | Used for |
|---|---|---|
| `@fontsource/big-shoulders-display` | 5.3.0 | display type (OFL-1.1), weights 600 and 900 |
| `@fontsource/newsreader` | 5.3.0 | text type (OFL-1.1), 400 and 400 italic |
| `playwright` | the pre-installed one, with its Chromium | `film.mjs`, `shots.mjs` |

FFmpeg 6.1 for encoding.

## Rebuild

```sh
cd tools/preview-frame/sources/frontend-design
npm i --no-save --ignore-scripts @fontsource/big-shoulders-display@5.3.0 @fontsource/newsreader@5.3.0   # node_modules stays untracked
# open index.html in a browser to use the page; or film it:
node film.mjs --out basalt.mp4                       # 330 frames, 1920x1080, x264 CRF 8 master (~1 min)
# study stills only: node film.mjs --stills 3.2,6.2,10.0 --out study

# card: result only, 1280x720 VP9, 11 s
ffmpeg -i basalt.mp4 -an -vf "fps=30,scale=1280:720:flags=lanczos,format=yuv420p" \
  -c:v libvpx-vp9 -crf 28 -b:v 0 -row-mt 1 -deadline good -cpu-used 1 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 ../../../../public/previews/frontend-design.webm
# poster: frame 96 (t = 3.2 s), the word risen and lit
ffmpeg -i basalt.mp4 -vf "select=eq(n\,96),scale=1280:720:flags=lanczos" -frames:v 1 -q:v 3 ../../../../public/previews/frontend-design.jpg
```

## Explainer

The explainer's result starts 0.3 s into the film (past the empty first frames before the columns rise).

```sh
ffmpeg -ss 0.3 -i basalt.mp4 -c:v libx264 -crf 8 -preset slow -pix_fmt yuv420p result_from0.3.mp4
cd ../../../..   # repo root
node tools/preview-frame/record.mjs tools/preview-frame/configs/frontend-design.json \
  --result tools/preview-frame/sources/frontend-design/result_from0.3.mp4 --size 1920x1080 --crf 24 \
  --master /tmp/frontend-design-explainer.mkv --out public/previews/frontend-design-explainer.webm
```
