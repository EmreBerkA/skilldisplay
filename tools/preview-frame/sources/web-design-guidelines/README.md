# Web Design Guidelines preview source: Hall Nine

The material behind `public/previews/web-design-guidelines.webm` (card), `web-design-guidelines-explainer.webm` and `web-design-guidelines.jpg`. The skill (vercel-labs/agent-skills `skills/web-design-guidelines` at `5a37a6329fbad3666c3207392a6a7c0110e92efb`) reviews UI code against the rules in its `references/command.md` (104 rules, pinned upstream snapshot `434b7f9`, SHA-256 checked) and answers with terse `file:line` findings. It writes no code of its own, so the film shows a real page and the real review of it.

- `site/`: the page under review, a seat picker for *Orvelle* (an invented artist) playing *Tidewrack* at Hall Nine (an invented venue). Three files written as a quick first draft, the kind of code someone would ask to have reviewed: it looks finished, but seats are clickable `<div>`s, icon buttons have no names, the email field has no label, prices and dates are formatted by hand. Open `site/index.html` in a browser to use it.
- `review.md`: the skill's output for `index.html styles.css seats.js`, run from `site/`: 35 findings, grouped by file in the format the skill asks for. Every finding was checked against the line it names.
- `film.mjs`: films the page at 1920x1080, 30 fps, 11 s. The page's own code runs untouched (its timer on a Playwright clock, its CSS animation set per frame); the script wraps it in a camera layer and draws the review on top. Six findings are pinned to the elements they name, quoted word for word from `review.md` (the script fails if a line is missing); then the full report rolls.

Storyboard: 0–1.1 s the page as built, a slow push; 1.1–6.3 s in close, six findings land one by one on the seats, the date, the total, the email field, the button and the close icon; 6.3–7.6 s pull back, all marks lit; 7.6–11 s the page sinks back and the whole report rolls up; dip to the ground for the loop.

The skill's own files are not stored here.

## npm packages

| Package | Version | Used for |
|---|---|---|
| `@fontsource/fraunces` | 5.3.0 | the page's display type (OFL-1.1), 400, 400 italic, 900 |
| `@fontsource/ibm-plex-mono` | 5.3.0 | the page's text and the review marks (OFL-1.1) |
| `playwright` | the pre-installed one, with its Chromium | `film.mjs` |

FFmpeg 6.1 for encoding.

## Rebuild

```sh
cd tools/preview-frame/sources/web-design-guidelines
npm i --ignore-scripts --no-package-lock     # fonts from package.json; node_modules stays untracked
node film.mjs --out review.mp4               # 330 frames, 1920x1080, x264 CRF 8 master (~30 s)
# study stills only: node film.mjs --stills 2.0,4.2,7.3 --out study

# card: result only, 1280x720 VP9, 11 s
ffmpeg -i review.mp4 -an -vf "fps=30,scale=1280:720:flags=lanczos,format=yuv420p" \
  -c:v libvpx-vp9 -crf 24 -b:v 0 -row-mt 1 -deadline good -cpu-used 1 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 ../../../../public/previews/web-design-guidelines.webm
# poster: frame 128 (t = 4.27 s), close on the order column with the email finding
ffmpeg -i review.mp4 -vf "select=eq(n\,128),scale=1280:720:flags=lanczos" -frames:v 1 -q:v 3 ../../../../public/previews/web-design-guidelines.jpg
```

## Explainer

```sh
cd ../../../..   # repo root
node tools/preview-frame/record.mjs tools/preview-frame/configs/web-design-guidelines.json \
  --result tools/preview-frame/sources/web-design-guidelines/review.mp4 --size 1920x1080 --crf 18 \
  --master /tmp/web-design-guidelines-explainer.mkv --out public/previews/web-design-guidelines-explainer.webm
```
