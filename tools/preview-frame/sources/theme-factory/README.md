# Theme Factory preview source: Stage 9 route book

The deck behind `public/previews/theme-factory.webm` (card), `theme-factory-explainer.webm` and `theme-factory.jpg`. Made with the Theme Factory skill (anthropics/skills `skills/theme-factory` at `e4bb5d960d87126ff3b3a8af1a104b7db67560ba`): a four-slide route book for Stage 9 of the Kessel Tour, Varo to Col Sarne. Race, places and numbers are invented.

- `themes.js`: the ten themes as the skill's `themes/*.md` define them (hex codes and font pairs, unchanged), each mapped to roles on the slides, plus the draft look and the custom theme.
- `themes/summit-asphalt.md`: the custom theme the skill made for this deck, in the same format as its own theme files.
- `contrast.mjs`: the skill's "ensure proper contrast" step (WCAG ratios of each text colour on the slide ground). It caught Desert Rose's clay secondary text (2.4), which was replaced by burgundy.
- `index.html`: the deck and the film in one page (draft, showcase sheet, wipe, camera). Every state is a pure function of time (`window.__frame(t)`).
- `film.mjs`: films the page at 1920x1080, 30 fps, 11 s into an x264 CRF 8 master.

The skill's own files (SKILL.md, theme files, showcase PDF) are not copied here.

## Fonts and packages

| Package / font | Version | Used for |
|---|---|---|
| `@fontsource/barlow-condensed` | 5.3.0 | custom theme headings (OFL-1.1), 800 italic |
| `@fontsource/barlow` | 5.3.0 | custom theme body (OFL-1.1), 400 and 500 |
| `@fontsource/ibm-plex-mono` | repo dependency | showcase card numbers and sheet labels |
| DejaVu Sans / Serif, GNU FreeSans / FreeSerif | system (Debian `fonts-dejavu`, `fonts-freefont-ttf`) | the fonts the skill's themes name |
| `playwright` | the pre-installed one, with its Chromium | `film.mjs` |

FFmpeg 6 for encoding. The page loads the fontsource files from the repo root's `node_modules`.

## Rebuild

```sh
# from the repo root
npm ci --ignore-scripts
npm i --no-save --ignore-scripts --no-package-lock @fontsource/barlow-condensed@5.3.0 @fontsource/barlow@5.3.0
cd tools/preview-frame/sources/theme-factory
node contrast.mjs
node film.mjs --out deck.mp4                 # 330 frames (~30 s)
# study stills: node film.mjs --stills 3.0,4.8,10.0 --out stills

# card: result only, 1280x720 VP9, 11 s
ffmpeg -i deck.mp4 -an -vf "fps=30,scale=1280:720:flags=lanczos,format=yuv420p" \
  -c:v libvpx-vp9 -crf 30 -b:v 0 -row-mt 1 -deadline good -cpu-used 1 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 ../../../../public/previews/theme-factory.webm
# poster: frame 300 (t = 10 s), the four themed decks side by side
ffmpeg -i deck.mp4 -vf "select=eq(n\,300),scale=1280:720:flags=lanczos" -frames:v 1 -q:v 4 ../../../../public/previews/theme-factory.jpg

# explainer (from the repo root)
node tools/preview-frame/record.mjs tools/preview-frame/configs/theme-factory.json \
  --result tools/preview-frame/sources/theme-factory/deck.mp4 --size 1920x1080 --crf 22 \
  --master /tmp/theme-factory-explainer.mkv --out public/previews/theme-factory-explainer.webm
```
