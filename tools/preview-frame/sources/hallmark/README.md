# Hallmark preview source: Low Tide

The web page behind `public/previews/hallmark.webm` (card), `hallmark-explainer.webm` and `hallmark.jpg`. Made with the Hallmark skill (Nutlope/hallmark `skills/hallmark` at `04977e15f3dfd6ee4b74c887dac3eb52665d6c92`, v2.0.0): the line-up page for *Low Tide*, three nights of electronic music on Ostmarsh Flats, a tidal flat. Festival, place, acts, times and prices are invented.

How the skill made it (its own flow, headless run, so no questions were asked):

1. `theme.mjs deal --genre atmospheric --prompt "…"` dealt three themes: Bloom, Spore and Broadside. Broadside (a printer's bill: Six Caps and Bevan wood capitals over Archivo Narrow, rules at one or five points, one vermilion) was picked for a festival bill, in its `inked` colourway so it sits on the gallery's dark ground.
2. `theme.mjs draw --material words --job attend --theme broadside` dealt the page: Narrative Workflow shape, Corridor hero, mast footer (the drawn search-led nav was swapped for an edge-aligned bar; the swap is in the stamp).
3. `theme.mjs scaffold broadside` wrote `tokens.css` and `base.css`; the colour tokens were then set to the theme's inked colourway. Only `index.html` and `styles.css` were written by hand, with the Hallmark stamp at the top of the CSS.
4. Sweep: `sloplint.mjs index.html styles.css --genre editorial --render` until clean (first run: 3 FAIL, fixed: phone overflow, CTA under the 1280x800 fold, three text blocks in the hero). A finish review in fresh context (a subagent) returned `fix` with 7 findings; 6 were fixed (hero height, mast, five-point rules over the bill, one filled button, a head rewritten, varied dividers), 1 left (the fitted 1.2 km line stays one line on a phone). Final: `sloplint: clean. 0 FAIL, 0 REFLEX, 0 WARN`.

Files:

- `index.html`, `styles.css`: the page. Each Six Caps line is fitted to its column once the fonts load (the theme's only motion); the three nights share grid rows (subgrid) so the low-water lines and headliners line up across the bill.
- `tokens.css`, `base.css`: from the skill's scaffold (tokens in the inked colourway).
- `fonts.css`: the theme's faces loaded from local `@fontsource` files instead of Google Fonts, so the film renders offline.
- `.hallmark/log.json`: the skill's build log, which the next deal reads to avoid repeating itself.
- `film.mjs`: films the page at 1920x1080, 30 fps, 10.8 s: scripted scroll, an eased camera (zoom about a point) and the real mouse for the one hover. The page itself stays still.

Nothing from the skill's own folder is stored here.

## npm packages

| Package | Version | Used for |
|---|---|---|
| `@fontsource/six-caps` | 5.3.0 | display (OFL-1.1) |
| `@fontsource/bevan` | 5.3.0 | heads (OFL-1.1) |
| `@fontsource/archivo-narrow` | 5.3.0 | text (OFL-1.1), 400, 500, 600 |
| `playwright` | the pre-installed one, with its Chromium | `film.mjs` |
| `puppeteer-core` | 25.17.0 | only for the skill's `sloplint --render` (installed outside this folder; `CHROME_PATH` pointed at a wrapper adding `--no-sandbox`) |

FFmpeg 6.1 for encoding.

## Rebuild

```sh
cd tools/preview-frame/sources/hallmark
npm i --no-save --ignore-scripts @fontsource/six-caps@5.3.0 @fontsource/bevan@5.3.0 @fontsource/archivo-narrow@5.3.0   # node_modules stays untracked
# open index.html in a browser to use the page; or film it (PLAYWRIGHT_PATH if playwright is not resolvable from here):
PLAYWRIGHT_PATH=/opt/node-tools/node_modules/playwright node film.mjs --out lowtide.mp4    # 324 frames, x264 CRF 8 master
# study stills only: node film.mjs --stills 1.2,4.5,7.4 --out study

# card: result only, 1280x720 VP9
ffmpeg -i lowtide.mp4 -an -vf "fps=30,scale=1280:720:flags=lanczos,format=yuv420p" \
  -c:v libvpx-vp9 -crf 30 -b:v 0 -row-mt 1 -deadline good -cpu-used 1 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 ../../../../public/previews/hallmark.webm
# poster: frame 72 (t = 2.4 s), the bill head settled
ffmpeg -i lowtide.mp4 -vf "select=eq(n\,72),scale=1280:720:flags=lanczos" -frames:v 1 -q:v 3 ../../../../public/previews/hallmark.jpg
```

## Explainer

The explainer's result starts 0.1 s into the film (past the first fade).

```sh
ffmpeg -ss 0.1 -i lowtide.mp4 -c:v libx264 -crf 8 -preset slow -pix_fmt yuv420p result.mp4
cd ../../../..   # repo root
node tools/preview-frame/record.mjs tools/preview-frame/configs/hallmark.json \
  --result tools/preview-frame/sources/hallmark/result.mp4 --size 1920x1080 --crf 24 \
  --master /tmp/hallmark-explainer.mkv --out public/previews/hallmark-explainer.webm
```
