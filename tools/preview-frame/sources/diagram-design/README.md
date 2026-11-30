# Diagram Design preview source: Sorrel 33

The diagram behind `public/previews/diagram-design.webm` (card), `diagram-design-explainer.webm` and `diagram-design.jpg`. Made with the Diagram Design skill (cathrynlavery/diagram-design `skills/diagram-design` at `795eec47fd376e5dda0b9e056a49520060cd2f13`): an exploded axonometric of *Sorrel 33*, an invented belt-drive turntable, drawn for its launch in a custom dark skin with one copper accent, as a 16:9 slide that opens as the assembled object and explodes once. Product, figures and name are invented.

How the skill was followed:

- **Style-guide gate (§0):** the shipped tokens were replaced by pasted brand tokens (onboarding option d), written into the installed copy's `references/style-guide.md` under `Custom tokens`: paper `#161514`, paper-2 `#23211f`, ink `#ece7df`, muted `#aaa398`, soft `#8f897f`, accent `#d98a4e` (copper; 6.7:1 on paper), rule `rgba(236,231,223,0.12)`. Fonts stay the skill's own: Instrument Serif, Geist, Geist Mono.
- **Type and plan (§3):** exploded axonometric (`type-exploded.md`), size preset `slide-16x9`, 4 parts on 4 levels (plinth with tonearm, platter, record, dust cover), one focal part (the platter), motion mode `reveal` per `animation.md` (top level lifts first, one step a second, labels fade in after each part settles).
- **Geometry:** every coordinate comes from the skill repository's own projection helpers (`scripts/axonometry.py`, `scripts/build-exploded-examples.py`: gap rule, paint order, labels, trace lines); `build.py` only adds the turntable's parts and their top-face detail. The page starts from the skill's `assets/template-motion.html`, controller verbatim.
- **Checks, all passing:** `scripts/self_check.py`, `scripts/verify_geometry.py` (0 findings), and from the repository `scripts/verify-exploded.py` and `scripts/verify-motion.py`. `scripts/lint-skin.py` reports only the custom brand colours (it lints against the shipped default palette).

## Files

- `build.py`: writes `sorrel-33.html`, the skill's deliverable (one self-contained HTML file with inline SVG). It reads the helpers and the motion template from a checkout of the skill repository, so no skill file is stored here; that is also why the generated HTML (which contains the template's controller) is not kept.
- `film.mjs`: films the page at 1920x1080, 30 fps, 9.5 s. The page plays its own one-time reveal; the controller's timers run on Playwright's fake clock and every CSS transition is paused and set to the film time, so each frame is exact. The film adds only a camera: a slow 4.5 % push-in, a 1 s hold on the closed object before the reveal, and a dip from and to the ground so the card loops. Google Fonts requests are answered from local `@fontsource` files.

Quirk noted while filming: the skill's exploded motion CSS starts a 600 ms transform transition once at load (before the controller sets the start frame), so in a browser the object first collapses, then explodes. `film.mjs` settles that before frame 0.

## npm packages

| Package | Version | Used for |
|---|---|---|
| `@fontsource/instrument-serif` | 5.3.0 | title, subtitle (OFL-1.1) |
| `@fontsource/geist` | 5.3.0 | part names (OFL-1.1) |
| `@fontsource/geist-mono` | 5.3.0 | eyebrow, sublabels, facts (OFL-1.1) |
| `playwright` | the pre-installed one, with its Chromium | `film.mjs` |

Python 3.11 (standard library only) for `build.py`; FFmpeg 6.1 for encoding.

## Rebuild

```sh
git clone https://github.com/cathrynlavery/diagram-design /tmp/dd && git -C /tmp/dd checkout 795eec47fd376e5dda0b9e056a49520060cd2f13
cd tools/preview-frame/sources/diagram-design
python3 build.py /tmp/dd out/sorrel-33.html                  # the diagram; open it in a browser to see the reveal
python3 /tmp/dd/scripts/verify-exploded.py out/sorrel-33.html
npm i --no-save --ignore-scripts @fontsource/instrument-serif@5.3.0 @fontsource/geist@5.3.0 @fontsource/geist-mono@5.3.0
FONTS=node_modules/@fontsource node film.mjs --html out/sorrel-33.html --out sorrel-33.mp4   # 285 frames (~30 s)
# study stills only: node film.mjs --html out/sorrel-33.html --stills 0.6,2.2,8.0 --out study

# card: result only, 1280x720 VP9, 9.5 s
ffmpeg -i sorrel-33.mp4 -an -vf "fps=30,scale=1280:720:flags=lanczos,format=yuv420p" \
  -c:v libvpx-vp9 -crf 18 -b:v 0 -row-mt 1 -deadline good -cpu-used 1 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 ../../../../public/previews/diagram-design.webm
# poster: frame 225 (t = 7.5 s), fully exploded with every label
ffmpeg -i sorrel-33.mp4 -vf "select=eq(n\,225),scale=1280:720:flags=lanczos" -frames:v 1 -q:v 3 ../../../../public/previews/diagram-design.jpg
```

## Explainer

The explainer's result starts 0.4 s into the film (past the fade-in), so its window opens on the closed turntable. The hand-off clip must carry **no colour tags**: with BT.709 tags, FFmpeg writes `cICP`/`gAMA` chunks into the PNG stills `record.mjs` extracts, Chromium honours them and the result comes out much darker (ground 20 → 7).

```sh
ffmpeg -ss 0.4 -i sorrel-33.mp4 -vf "setparams=color_primaries=unknown:color_trc=unknown:colorspace=unknown" \
  -c:v libx264 -crf 8 -preset slow -pix_fmt yuv420p result_from0.4.mp4
cd ../../../..   # repo root
node tools/preview-frame/record.mjs tools/preview-frame/configs/diagram-design.json \
  --result tools/preview-frame/sources/diagram-design/result_from0.4.mp4 --size 1920x1080 --crf 16 \
  --master /tmp/diagram-design-explainer.mkv --out public/previews/diagram-design-explainer.webm
```
