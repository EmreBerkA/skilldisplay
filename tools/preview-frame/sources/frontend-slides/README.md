# Frontend Slides preview source: What the lamp found

The decks and film behind `public/previews/frontend-slides.webm` (card), `frontend-slides-explainer.webm` and `frontend-slides.jpg`. Made with the Frontend Slides skill (zarazhangrui/frontend-slides at `9906a34d640d2111f724544cbc50f7f130569ae1`), following its own workflow: Phase 1 answers, three title-slide previews in Phase 2 (one safe preset, one bold template read from its `preview.md` only, one custom wildcard), the wildcard picked, then the full deck in Phase 3 on the fixed 1920x1080 stage, with keyboard, swipe and wheel navigation and inline editing.

Merrow Deep Survey, the Oriel Trench, the submersible Lantern and every number are invented. No real organisation, logo or product appears. See `SPEC.md` for the brief, the design system and the storyboard.

**Redo (2026-12-09): images.** The first version was all type. The deck now carries images: a snailfish behind the title, the trench floor under the dive profile, a plate above each of the three finds, the sonar map with next season's sites on the closing slide, and a plate in each of the three style previews. In the brief, the user hands the skill a folder of survey plates and renders along with the notes (the skill's Phase 1 image step).

- `style-a.html`, `style-b.html`, `style-c.html`: the three previews (the skill saves them in `.frontend-slides/slide-previews/`). `style-c.html` is the deck's title slide; keep the two in step.
- `what-the-lamp-found.html`: the finished five-slide deck; images from `assets/`.
- `plates/plates.html`, `plates/make-images.mjs`: draw every image (below) into `assets/` (not stored; run it before filming).
- `film.html`: the film stage. It holds the four pages in iframes, lays out the previews, the pick and the push-in, and drives each page's CSS animations and transitions from one clock (`window.__frame(t)`), so every frame is exact and repeatable. With `?film` the pages wait to be started instead of revealing themselves; with `?credits` (explainer only) the image credit line shows at the end.
- `film.mjs`: serves this folder on localhost and films `film.html` frame by frame into an x264 master.
- `package.json`: the six font packages, pinned.

**Not stored here:** the skill's `viewport-base.css`, which the skill requires in full in every deck. The pages carry the placeholder `/*@viewport-base.css@*/`; `film.mjs` fills it in from a checkout of the skill at the reviewed commit (`--skill`), and `--export` writes the finished, self-contained HTML files plus `assets/`. Fonts: the decks link Google Fonts as the skill says; while filming, `film.mjs` answers those requests with the same OFL fonts from `@fontsource`, so the recording needs no network.

## Images

No photos are used. The job tried the open sources the protocol allows (Wikimedia Commons, Openverse, NASA and NOAA image libraries), but this run's sandbox network refused all of them, so every image was **made for this preview** instead, in one technique that suits a survey report: lamp-lit engravings. All are drawn procedurally on a 2D canvas by `plates/plates.html` (seeded, so a re-render is identical); none is AI-generated, none is a photo or traced from one, and the deck never presents them as photos (they are captioned "Plate" or "render").

| File | Shows | How it is made |
|---|---|---|
| `snailfish.png` (2600x1300) | Plate I: a hadal snailfish, side view, swimming right toward the lamp | A modelled 3D body (snout, belly, tapering tail) engraved as lines along the body; each line's width follows how much light from the lamp (top right) that point catches, plus rim light and organs seen through the skin. Dorsal, anal and pectoral fins drawn as rays and a faint membrane. |
| `snailfish-small.png` (1300x650) | the same plate, fewer and bolder lines | For preview A, which is only ever seen small; fine lines would alias there. |
| `amphipod.png` (1600x1100), `amphipod-small.png` (800x550) | Plate II: an amphipod | Arched segmented body engraved the same way, with overlapping segment edges, coxal plates on the flank, jointed legs, antennae, eye. The small one is for preview B. |
| `xenophyophore.png` (1600x1100) | Plate III: a xenophyophore on the sediment | A lumpy dome with ridged-noise folds; horizontal lines lifted by its height (relief engraving) over lamp-lit sediment lines. |
| `floor.png` (2880x1080) | The trench floor in the lamp (descent slide) | A seeded height field of a V-shaped trench, drawn in perspective as swath lines, far to near, each hiding what is behind it; lit by a lamp at the camera so the floor fades into the dark. |
| `bathymetry.png` (2400x1360) | Sonar map of the invented Oriel Trench (closing slide) | The same kind of height field in plan view: hillshade in the deck's palette with isobaths every 250 m. |

Credit line in the explainer: "Images: drawn for this preview (procedural plates and renders), no photos. See source README."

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
node plates/make-images.mjs                              # the images, into assets/ (untracked), ~4 s
node film.mjs --skill /tmp/fs --out lamp.mp4             # 360 frames, 12.0 s, x264 CRF 8 master (card)
node film.mjs --skill /tmp/fs --credits --out lamp-credits.mp4   # the same with the credit line (explainer)
# study stills (ascending): node film.mjs --skill /tmp/fs --stills 2.2,5.3,8.6,11.4 --out study
# one still per deck slide: node film.mjs --skill /tmp/fs --slides study
# finished decks to open in a browser: node film.mjs --skill /tmp/fs --export out/

# card: result only, 1280x720 VP9
ffmpeg -i lamp.mp4 -an -vf "fps=30,scale=1280:720:flags=lanczos,format=yuv420p" \
  -c:v libvpx-vp9 -crf 24 -b:v 0 -row-mt 1 -deadline good -cpu-used 1 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 ../../../../public/previews/frontend-slides.webm
# poster: frame 159 (t = 5.3 s), the title slide with the snailfish
ffmpeg -i lamp.mp4 -vf "select=eq(n\,159),scale=1280:720:flags=lanczos" -frames:v 1 -q:v 3 ../../../../public/previews/frontend-slides.jpg
```

## Explainer

```sh
cd ../../../..   # repo root
node tools/preview-frame/record.mjs tools/preview-frame/configs/frontend-slides.json \
  --result tools/preview-frame/sources/frontend-slides/lamp-credits.mp4 --size 1920x1080 --crf 14 \
  --master /tmp/frontend-slides-explainer.mkv --out public/previews/frontend-slides-explainer.webm
```
