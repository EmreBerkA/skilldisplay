# Kami preview source: Kelda Mill, one brief

The documents and film behind `public/previews/kami.webm` (card), `kami-explainer.webm` and `kami.jpg`. Made with the Kami skill (tw93/kami at `c75d3c7a832c0452ac59a545667f76e488f04ea8`, version 1.21.0), following its own workflow: update check, brand profile, contract, `content.json` per document checked with `--check-content`, the skill's own templates copied and filled (CSS untouched apart from one image height and one image rule, both noted below), then `build.py --deliver` until READY and a look at every page image.

**Brief given to the skill:** "Kelda Mill's autumn cloth launch, from my notes and cloth renders: a one-pager, a letter to tailors, a deck and social cards." The notes are `brief/notes.md`; the brand profile (`~/.config/kami/brand.md`) is `brief/brand.md`. Kelda Mill, the Fell range, the River Kelda, the Varne valley, Ines Garrow and every number are invented. No real organisation, logo or product appears.

**Signature feature:** one brief typeset into several finished, print-quality formats in one house style (parchment, ink-blue accent, one serif), each checked by the skill before delivery.

## What is here

- `brief/`: the source notes and the invented brand profile.
- `documents/`: what was written for each document. `fill.py` copies a Kami template from a checkout of the skill, keeps its head and CSS, and puts in the body (`*.body.html`); a `*.body.html.css` file lists the only CSS lines changed (`old ==> new`). `*.content.json` is the content IR each document was checked against.
  - one-pager (`one-pager-en.html`): product-shot frame height 110 mm to 95 mm, so the page stays one page with the bunch image.
  - letter (`letter-en.html`), social cards (`social-cards-en.html`, espresso paper): no CSS change.
  - slides (`slides-weasy-en.html`): one added rule block for a swatch row and a hero image (design.md section 10 crops), five slides.
- `imagery/`: the cloth renders (below). `make.mjs` writes them into a folder; copy `bunch.png`, `bunch-stack.png` and `swatch-*.png` into `images/` next to the document folders, and crop `swatch-rigg-wide.png` from `swatch-rigg.png` (`ffmpeg -i swatch-rigg.png -vf crop=1400:1120:0:140 swatch-rigg-wide.png`).
- `film/`: `film.html` lays the delivered pages on a dark desk and moves a camera over them; every state is a function of time (`window.__frame(t)`). `film.mjs` films it frame by frame into an x264 master. `?credits` (explainer only) shows the image credit line at the end.

Not stored: Kami's templates, scripts and fonts (they come from the skill checkout), the rendered PDFs and page images, the cloth images, the fonts.

## Images

No photos. The job tried Wikimedia Commons and Openverse first; the sandbox refused both (403), so every image was **made for this preview**: procedural cloth renders drawn yarn by yarn in `imagery/cloth.html` (2D canvas, seeded, so a re-render is identical). Each yarn is a shaded cylinder that dives under the crossing yarn at the end of its float, with ply twist, slubs, heathered fibre colours, tweed flecks and a layer of loose wool hairs. None is AI-generated, a photo or traced from one; the documents caption them as cloth renders ("Cloth renders, not photographs", "cloth renders" on the slides).

| File | Shows |
|---|---|
| `swatch-scaur.png`, `swatch-gill.png`, `swatch-tarn.png`, `swatch-rigg.png` (1400x1400) | the four invented cloths flat: herringbone (peat and oat), barleycorn (moss and bark), houndstooth (slate and bone), twill with an overcheck (bracken and loch blue) |
| `bunch.png` (2600x1500) | the four cloths as a pinked sample bunch on a dark board, with directional shadows and cut fibres at the pinked edges |
| `bunch-stack.png` (1600x1420) | the same bunch stacked tighter, for the square social cover |

Credit line in the explainer: "Cloth images: procedural renders made for this preview, no photos. Kelda Mill is invented. Credits in the source README."

## Install and run (what the job did)

```sh
git clone https://github.com/tw93/kami /tmp/kami-src && git -C /tmp/kami-src checkout c75d3c7a832c0452ac59a545667f76e488f04ea8
cp -r /tmp/kami-src/skills/kami /tmp/skill-kami          # what `npx skills add` installs, at the reviewed commit
python3 -m venv /tmp/kvenv && /tmp/kvenv/bin/pip install --only-binary=:all: weasyprint==66.0 pypdf==5.9.0 pymupdf==1.26.4
bash /tmp/skill-kami/scripts/check-update.sh             # the daily check; printed nothing
/tmp/kvenv/bin/python /tmp/skill-kami/scripts/build.py --doctor
```

- Transitive packages that pip resolved: brotli 1.2.1, cffi 2.1.1, cssselect2 0.10.1, fonttools 4.69.1, pillow 13.0.0, pycparser 3.12, pydyf 0.13.0, pyphen 0.19.0, tinycss2 1.5.1, tinyhtml5 2.1.0, webencodings 0.6.1, zopfli 0.4.3 (wheels only).
- Not installed or run: `ensure-fonts.sh` (English only, no CJK fonts needed), MathJax (no formulas), python-pptx, Pygments, Marp, `brand_extract.py` (the brand profile was written by hand), the MCP server.
- **Font.** Kami's English serif is Charter. This sandbox has Charter only as Type 1 files that Pango cannot use, so the run used **Charis SIL** (SIL's OFL font built on Bitstream Charter; `@fontsource/charis-sil@5.3.1`, latin 400 and 700 converted from WOFF2 to TTF with fontTools) and a fontconfig alias `Charter → Charis SIL`, so the templates stayed as they are. `pdffonts` shows Charis SIL embedded. JetBrains Mono comes with the skill.

```sh
cat > fonts.conf <<EOF
<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd">
<fontconfig><include ignore_missing="yes">/etc/fonts/fonts.conf</include>
<dir>/path/to/charis-ttf</dir><dir>/tmp/skill-kami/assets/fonts</dir>
<alias binding="same"><family>Charter</family><prefer><family>Charis SIL</family></prefer></alias></fontconfig>
EOF
export FONTCONFIG_FILE=$PWD/fonts.conf
```

## Build the documents

Folder layout: `kelda/images/`, `kelda/fonts/JetBrainsMono.woff2` (copied from the skill, for the slides template's relative `@font-face`), and one folder per document holding its `content.json`.

```sh
K=/tmp/skill-kami; T=$K/assets/templates; cd kelda
python3 documents/fill.py $T/one-pager-en.html documents/one-pager.body.html one-pager/kelda-one-pager.html \
  "DOC_TITLE=Kelda Mill · The Fell range, autumn 2027" "DESCRIPTION=Four tweeds from Kelda Mill, woven for one season: 1,200 metres, orders close 30 October." "KEYWORDS=tweed, Kelda Mill, Fell range, trade, autumn 2027"
python3 documents/fill.py $T/letter-en.html documents/letter.body.html letter/kelda-letter.html \
  "AUTHOR=Ines Garrow" "LETTER_SUBJECT=Kelda Mill · Letter to the trade, autumn 2027" "DESCRIPTION=Sample bunches of the Fell range and the date orders close, for tailors on the trade list." "KEYWORDS=tweed, Kelda Mill, trade letter, Fell range"
python3 documents/fill.py $T/slides-weasy-en.html documents/slides.body.html slides/kelda-open-day.html "Title=Kelda Mill · The Fell range, open day 2027"
python3 documents/fill.py $T/social-cards-en.html documents/cards.body.html cards/kelda-cards.html "Author=Kelda Mill" "Title=Four tweeds, woven for one season"
# in each document folder:
/tmp/kvenv/bin/python $K/scripts/build.py --deliver <file>.html content.json
```

Deliver results in this run: one-pager READY (1 page, one orphan warning on short table cells), letter READY (1 page), social cards READY (4 cards at 1242x1660). The deck renders (5 slides, fonts, density OK) but `--deliver` reports NOT READY with one error, a quirk of the skill's coverage check at this commit: it looks for every leaf of `content.json` in the page text, including each slide's required `layout` value (`cover`, `content`, `close`), which a slide never prints. Every other gate passed.

## Film

```sh
mkdir -p film/pages
pdftoppm -png -scale-to-y 1900 -scale-to-x -1 one-pager/kelda-one-pager.pdf film/pages/onepager
pdftoppm -png -scale-to-y 1900 -scale-to-x -1 letter/kelda-letter.pdf film/pages/letter
pdftoppm -png -scale-to-x 1800 -scale-to-y -1 slides/kelda-open-day.pdf film/pages/slide
for i in 1 2 3 4; do cp cards/kelda-cards-visual/page-0$i.png film/pages/card-0$i.png; done   # Kami's own 1242x1660 exports
cd film
node film.mjs --out kelda.mp4                      # 339 frames, 11.3 s, x264 CRF 8 master (card)
node film.mjs --credits --out kelda-credits.mp4    # the same with the credit line (explainer)
# study stills: node film.mjs --stills 0.6,3.0,5.0,6.8,8.6,11.0 --out study
```

Storyboard (11.3 s), quick camera moves between still holds: the one-pager slides up under a close camera on its title, metrics and sample bunch (hold 0 to 1.95 s); the camera moves down to the letter as it lands on top, and holds on its heading (2.75 to 3.75 s); it swings right as the deck drops in on its cover and clicks on to the swatch slide (hold 4.75 to 7.15 s); it drops to the four espresso social cards as they deal in (hold 7.85 to 9.55 s); then a cut to the whole spread, held to the end (9.55 to 11.3 s). The holds read better and keep the 1080p explainer within budget: an earlier always-moving camera with shifting grain cost 11.6 MB at CRF 20.

```sh
# card: result only, 1280x720 VP9
ffmpeg -i kelda.mp4 -an -vf "fps=30,scale=1280:720:flags=lanczos,format=yuv420p" -c:v libvpx-vp9 -crf 24 -b:v 0 -row-mt 1 \
  -deadline good -cpu-used 1 -colorspace bt709 -color_primaries bt709 -color_trc bt709 public/previews/kami.webm
# poster: frame 327 (t = 10.9 s), the whole spread
ffmpeg -i kelda.mp4 -vf "select=eq(n\,327),scale=1280:720:flags=lanczos" -frames:v 1 -q:v 3 public/previews/kami.jpg
# explainer, from the repo root
node tools/preview-frame/record.mjs tools/preview-frame/configs/kami.json --result <kelda-credits.mp4> --size 1920x1080 \
  --crf 18 --master /tmp/kami-explainer.mkv --out public/previews/kami-explainer.webm
```

## Preview v2 (2026-12-16): code scene fix

The explainer's "Kami at work" scene had the first file name, `one-pager/kelda-one-pager.html + content.json` (45 characters, about 536 px in 19 px Plex Mono), running past the 380 px files column into the code column at x = 510 (layout px, 1280x720). The frame's layout is shared, so the fix is in `configs/kami.json`: the first entry is now `one-pager/kelda-one-pager.html` and the last `content.json + *.pdf + *.png` (every document folder holds its `content.json`, PDF and page images). Widest file line now ends at x = 445, 65 px clear of the code. Nothing else changed: copy of the code lines, timing, colours, type, the result film.

Rebuilt from this source as described above (same pins, same font stand-in; deliver results identical), then only the explainer was re-recorded (`--crf 18`, two-pass VP9). The card `kami.webm` and poster `kami.jpg` show the result film only and were left as they were. Check: every text box in part 2 measured at every frame for overlap and clipping (none), and the request scene is bit-identical to v1.

## npm packages

| Package | Version | Used for |
|---|---|---|
| `@fontsource/charis-sil` | 5.3.1 | the documents' serif, standing in for Charter (OFL-1.1) |
| `@fontsource/ibm-plex-sans` | the repo's own | the explainer credit line (OFL-1.1) |
| `playwright` | the pre-installed one, with its Chromium | `make.mjs`, `film.mjs` |

FFmpeg 6.1 and poppler `pdftoppm` for the page images and encoding.
