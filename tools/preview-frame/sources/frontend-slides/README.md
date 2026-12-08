# Frontend Slides preview source: What the lamp found

The decks and film behind `public/previews/frontend-slides.webm` (card), `frontend-slides-explainer.webm` and `frontend-slides.jpg`. Made with the Frontend Slides skill (zarazhangrui/frontend-slides at `9906a34d640d2111f724544cbc50f7f130569ae1`), following its own workflow: Phase 1 answers, three title-slide previews in Phase 2 (one safe preset, one bold template read from its `preview.md` only, one custom wildcard), the wildcard picked, then the full deck in Phase 3 on the fixed 1920x1080 stage, with keyboard, swipe and wheel navigation and inline editing.

Merrow Deep Survey, the Oriel Trench, the submersible Lantern and every number are invented. No real organisation, logo or product appears. See `SPEC.md` for the brief, the design system and the storyboard.

- `style-a.html`, `style-b.html`, `style-c.html`: the three previews (the skill saves them in `.frontend-slides/slide-previews/`).
- `what-the-lamp-found.html`: the finished five-slide deck.
- `film.html`: the film stage. It holds the four pages in iframes, lays out the previews, the pick and the push-in, and drives each page's CSS animations and transitions from one clock (`window.__frame(t)`), so every frame is exact and repeatable. With `?film` the pages wait to be started instead of revealing themselves.
- `film.mjs`: serves this folder on localhost and films `film.html` frame by frame into an x264 master.
- `package.json`: the six font packages, pinned.

**Not stored here:** the skill's `viewport-base.css`, which the skill requires in full in every deck. The pages carry the placeholder `/*@viewport-base.css@*/`; `film.mjs` fills it in from a checkout of the skill at the reviewed commit (`--skill`), and `--export` writes the finished, self-contained HTML files. Fonts: the decks link Google Fonts as the skill says; while filming, `film.mjs` answers those requests with the same OFL fonts from `@fontsource`, so the recording needs no network.

## npm packages

| Package | Version | Used for |
|---|---|---|
| `@fontsource/gloock` | 5.3.1 | deck display type (OFL-1.1) |
| `@fontsource-variable/martian-mono` | 5.3.1 | deck readouts and body, `wdth` axis (OFL-1.1) |
| `@fontsource/archivo` | 5.3.1 | preview A (OFL-1.1) |
| `@fontsource/nunito` | 5.3.1 | preview A (OFL-1.1) |
| `@fontsource/stardos-stencil` | 5.3.1 | preview B (OFL-1.1) |
| `@fontsource/barlow-condensed` | 5.3.1 | preview B (OFL-1.1) |
| `playwright` | the pre-installed one, with its Chromium | `film.mjs` |

FFmpeg 6.1 for encoding.

## Rebuild

```sh
git clone https://github.com/zarazhangrui/frontend-slides /tmp/fs && git -C /tmp/fs checkout 9906a34d640d2111f724544cbc50f7f130569ae1
cd tools/preview-frame/sources/frontend-slides
npm i --no-package-lock --ignore-scripts                 # fonts into node_modules (untracked)
node film.mjs --skill /tmp/fs --out lamp.mp4             # 354 frames, 11.8 s, x264 CRF 8 master
# study stills (ascending): node film.mjs --skill /tmp/fs --stills 2.9,4.6,8.5,10.8 --out study
# finished decks to open in a browser: node film.mjs --skill /tmp/fs --export out/

# card: result only, 1280x720 VP9
ffmpeg -i lamp.mp4 -an -vf "fps=30,scale=1280:720:flags=lanczos,format=yuv420p" \
  -c:v libvpx-vp9 -crf 24 -b:v 0 -row-mt 1 -deadline good -cpu-used 1 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 ../../../../public/previews/frontend-slides.webm
# poster: frame 255 (t = 8.5 s), the descent slide after landing
ffmpeg -i lamp.mp4 -vf "select=eq(n\,255),scale=1280:720:flags=lanczos" -frames:v 1 -q:v 3 ../../../../public/previews/frontend-slides.jpg
```

## Explainer

```sh
cd ../../../..   # repo root
node tools/preview-frame/record.mjs tools/preview-frame/configs/frontend-slides.json \
  --result tools/preview-frame/sources/frontend-slides/lamp.mp4 --size 1920x1080 --crf 14 \
  --master /tmp/frontend-slides-explainer.mkv --out public/previews/frontend-slides-explainer.webm
```
