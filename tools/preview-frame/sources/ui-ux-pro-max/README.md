# UI UX Pro Max preview source (v3): Recto, a reading app

The pages behind `public/previews/ui-ux-pro-max.webm` (card), `ui-ux-pro-max-explainer.webm` and `ui-ux-pro-max.jpg`. Made with the UI UX Pro Max skill (nextlevelbuilder/ui-ux-pro-max-skill `.claude/skills/ui-ux-pro-max` at `8dcc92c1970fa40d204dcdcce42bda9862371501`): Recto, an invented reader for long books, shown as a product: its launch landing page (hero, problem, features, readers' marked lines, pricing, closing call to action) and the reader itself in use. The book text is Moby-Dick, chapter 1 (Herman Melville, 1851, public domain, as in Project Gutenberg #2701); the quotes are Moby-Dick, Mrs Dalloway (Virginia Woolf, 1925) and Middlemarch (George Eliot, 1871-72), all public domain. The app, its numbers and notes are invented. No images: the visuals are type, colour, layout and the app's own UI.

v3 replaces v2 (Kade, a transit journey screen: clean but one utilitarian screen with no product identity) and v1 (Selvane meteorite auction: drawn meteorite images looked amateurish).

- `design-system/recto/`: what the skill wrote. `MASTER.md`, `tokens.css` and `tokens.json` are its output, unchanged, from
  `python3 scripts/search.py "reading app ebook" --design-system --variance 6 --motion 5 --density 4 --persist --tokens css -p "Recto" --page "landing" --output-dir <here>`
  (then the same with `--page "reader"`). It matched the "Book & Reading Tracker" profile: pattern Hero + Testimonials + CTA, style Swiss Modernism 2.0 (12-column grid), "Book brown + page amber" (`#78716C` / `#92400E` / accent `#D97706` on `#FFFBEB`, text `#0F172A`), Cormorant Garamond / Crimson Pro, avoid excessive decoration. Before choosing, the same lookup was tried for a finance app (Glassmorphism), a sleep app (indigo/violet), a focus planner, a writing app (Poppins / Open Sans) and others; the reading-app system was the most distinctive and fitted the product.
  `pages/landing.md` and `pages/reader.md` were created by the skill and then filled in with the page overrides, following its Master + Overrides pattern (testimonials replaced by real marked lines, no overshoot in the stagger, line length from `"line length readability" --domain ux`, night palette checked with `"dark mode contrast theme switch" --domain ux`).
- `index.html`: the landing page and the reader (plain HTML, CSS and JS, no libraries; tokens loaded from `design-system/recto/tokens.css`). Open it in a browser and it works: scroll the landing page, any call to action turns the page into the reader, click the last sentence of the second paragraph to select it, then Highlight or Note, and switch Day / Night. With `?film` it runs on a set clock (`window.__frame(t)`) so it can be filmed frame by frame; times before 0 draw the design-system build-up used in the explainer.
- `film.mjs`: films it at 1920x1080, 30 fps: the hero rises in and the reader window assembles, the page scrolls to the features and on to pricing, the pointer presses "Try Plus free", the reader turns over from the right, the pointer drags across "Yes, as every one knows, meditation and water are wedded for ever.", adds a note that types itself in the margin, then switches to Night.
- `package.json`: the two font packages, pinned.

Nothing from the skill itself (SKILL.md, scripts, CSV data) is stored here.

## npm packages

| Package | Version | Used for |
|---|---|---|
| `@fontsource-variable/cormorant-garamond` | 5.3.0 | display type and wordmark (OFL-1.1) |
| `@fontsource-variable/crimson-pro` | 5.3.0 | all other text (OFL-1.1) |
| `playwright` | the pre-installed one, with its Chromium | `film.mjs` |

FFmpeg 6.1 for encoding.

## Rebuild

```sh
cd tools/preview-frame/sources/ui-ux-pro-max
npm i --no-package-lock --ignore-scripts      # fonts into node_modules (untracked)
# open index.html in a browser to use it; or film it:
node film.mjs --out recto.mp4                                 # card film: 336 frames, 11.2 s, x264 CRF 8 master
node film.mjs --out recto-build.mp4 --from -1.7 --end 10.4    # explainer's result: build-up + product, 12.1 s
# study stills only: node film.mjs --stills 2.0,4.0,7.4,10.8 --out study

# card: result only, 1280x720 VP9
ffmpeg -i recto.mp4 -an -vf "fps=30,scale=1280:720:flags=lanczos,format=yuv420p" \
  -c:v libvpx-vp9 -crf 29 -b:v 0 -row-mt 1 -deadline good -cpu-used 1 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 ../../../../public/previews/ui-ux-pro-max.webm
# poster: frame 60 (t = 2.0 s), the landing page hero with the reader
ffmpeg -i recto.mp4 -vf "select=eq(n\,60),scale=1280:720:flags=lanczos" -frames:v 1 -q:v 3 ../../../../public/previews/ui-ux-pro-max.jpg
```

## Explainer

```sh
cd ../../../..   # repo root
node tools/preview-frame/record.mjs tools/preview-frame/configs/ui-ux-pro-max.json \
  --result tools/preview-frame/sources/ui-ux-pro-max/recto-build.mp4 --size 1920x1080 --crf 20 \
  --master /tmp/ui-ux-pro-max-explainer.mkv --out public/previews/ui-ux-pro-max-explainer.webm
```

CRF 20 is the lowest that fits the 6 MB budget (5.8 MB, 18.4 s): sharp serif text scrolling and zooming on a light ground is costly to encode.
