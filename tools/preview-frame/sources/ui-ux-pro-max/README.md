# UI UX Pro Max preview source: Selvane, lot 14

The screen behind `public/previews/ui-ux-pro-max.webm` (card), `ui-ux-pro-max-explainer.webm` and `ui-ux-pro-max.jpg`. Made with the UI UX Pro Max skill (nextlevelbuilder/ui-ux-pro-max-skill `.claude/skills/ui-ux-pro-max` at `8dcc92c1970fa40d204dcdcce42bda9862371501`): the live bidding screen for lot 14, *Kharva*, a pallasite slice, in the Fallen Iron evening sale of Selvane, an auction house. House, sale, lots, meteorites, paddles and bids are all invented.

- `design-system/selvane-live/`: what the skill wrote. `MASTER.md`, `tokens.css` and `tokens.json` are its output, unchanged, from
  `python3 scripts/search.py "auction live bidding evening sale" --design-system --variance 8 --motion 7 --density 4 --persist --tokens css -p "Selvane Live" --output-dir <here>`
  (Auction Platform profile: Real-Time / Operations pattern, Brutalism, "dark luxury + bid green + outbid red + urgency").
  `pages/live-sale.md` was created by the skill (`--page "live-sale"`) and then filled in with the page's overrides, following its Master + Overrides pattern: Bodoni Moda / Jost from its typography search, a warm graphite ground instead of slate, Brutalism's sharp corners and visible grid, one live status message.
- `index.html`: the screen itself (plain HTML, CSS and JS, no libraries). It works in any browser: the bids land on a real clock and the Bid button really bids. With `?film` it runs on a set clock (`window.__frame(t)`) so it can be filmed frame by frame.
- `stones.js`: draws the lot images (the pallasite slice and the four next lots) procedurally, seeded, on canvas. No photographs.
- `film.mjs`: films the screen at 1920x1080, 30 fps, 10.5 s: the lights come up on the lot, the camera eases back, two bids outbid you, the camera pushes in on the desk, the pointer presses Bid, fair warning, sold, the camera eases back.

Nothing from the skill itself (SKILL.md, scripts, CSV data) is stored here.

## npm packages

| Package | Version | Used for |
|---|---|---|
| `@fontsource-variable/bodoni-moda` | 5.3.0 | display type and figures (OFL-1.1), optical size axis |
| `@fontsource-variable/jost` | 5.3.0 | labels and text (OFL-1.1) |
| `playwright` | the pre-installed one, with its Chromium | `film.mjs` |

FFmpeg 6.1 for encoding.

## Rebuild

```sh
cd tools/preview-frame/sources/ui-ux-pro-max
npm i --no-save --ignore-scripts @fontsource-variable/bodoni-moda@5.3.0 @fontsource-variable/jost@5.3.0   # node_modules stays untracked
# open index.html in a browser to use the screen; or film it:
node film.mjs --out kharva.mp4                    # 315 frames, 1920x1080, x264 CRF 8 master (~45 s)
# study stills only: node film.mjs --stills 4.6,7.0,9.8 --out study

# card: result only, 1280x720 VP9, 10.5 s
ffmpeg -i kharva.mp4 -an -vf "fps=30,scale=1280:720:flags=lanczos,format=yuv420p" \
  -c:v libvpx-vp9 -crf 24 -b:v 0 -row-mt 1 -deadline good -cpu-used 1 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 ../../../../public/previews/ui-ux-pro-max.webm
# poster: frame 294 (t = 9.8 s), the whole screen after the hammer
ffmpeg -i kharva.mp4 -vf "select=eq(n\,294),scale=1280:720:flags=lanczos" -frames:v 1 -q:v 3 ../../../../public/previews/ui-ux-pro-max.jpg
```

## Explainer

The explainer's result starts 0.5 s into the film (past the first, almost black frames before the light comes up).

```sh
ffmpeg -ss 0.5 -i kharva.mp4 -c:v libx264 -crf 8 -preset slow -pix_fmt yuv420p result_from0.5.mp4
cd ../../../..   # repo root
node tools/preview-frame/record.mjs tools/preview-frame/configs/ui-ux-pro-max.json \
  --result tools/preview-frame/sources/ui-ux-pro-max/result_from0.5.mp4 --size 1920x1080 --crf 20 \
  --master /tmp/ui-ux-pro-max-explainer.mkv --out public/previews/ui-ux-pro-max-explainer.webm
```
