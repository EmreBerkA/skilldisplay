# Logo Design preview source: Alcove

The film behind `public/previews/logo-design.webm` (card), `logo-design-explainer.webm` and `logo-design.jpg`. Made by following the Logo Design skill (kaankiziltug/logo-design-skill `skills/logo-design` at `e9eaddc07895575253d6663320354a708f53e955`) for *Alcove*, an invented bouldering hall that stays open till midnight.

Brief given to the skill: "Design a logo for Alcove, our late-night bouldering hall: three concepts, then the full kit." Adjectives: bold, honest, raw, late-night. Category clichés listed as off-limits: mountains, carabiners, ropes, chalky hand prints.

How the skill was followed:

- **Research:** `search_library.py` for letter A marks, negative-space exemplars and mountain marks (the climbing cliché to avoid).
- **Concepts, black first** (`gen.py`, 256 canvas, grid 8, exact 60° / 75° / 90° angles, letters built as paths): A *Alcove A*, an A whose counter is the alcove (a cave with a rounded roof) with one hold bolted to its slab wall; B *Overhang*, three slabs stepping out like a wall tipping into a roof; C *Chalk o*, a lowercase wordmark whose o is a hold with a thumb dimple (strokes, flagged as exploration).
- **Test and refine** with `svg_audit.py`, `preview_sheet.py` (size ladder, pixel test, backgrounds, treatments, shelf) and `render_png.py`:
  1. the first A had a centred jug hold that read as a keyhole and a face; the hold moved onto the slab wall, the cave was raised (roof at y 112, legs 48);
  2. the wordmark's own A doubled the symbol (AALCOVE); the symbol became the A of the wordmark, and a parallel-stroke V replaced a pinched one; A to L spacing opened;
  3. audit: off-centre by 10 units, fixed; tape yellow hold only 1.6:1 on chalk, so on light grounds the hold turns amber `#b8650f` (3.6:1);
  4. pixel test: at 16 px the cave closed, so a small-size cut (legs 42, roof 96, hold r 26) feeds the favicon and app icon.
- **Checkpoint:** `concept_sheet.py … --recommend 1 --greyscale` (A recommended).
- **Kit:** palette graphite `#1a1918`, chalk `#ecebe8`, tape `#f2b134` (dark grounds), amber `#b8650f` (light grounds); horizontal lockup in two colourways; `export_variants.py` for black, white, amber mono, square, favicon, app icon and the full web icon set; `presentation_board.py spec.json --png-dir board` for the final board with mock-ups (signage, app icon, T-shirt, social, tote, badge).

## Files

- `gen.py`: writes every logo SVG (concepts, lockups, colourways, small cut) and `geometry.json` for the construction guides.
- `spec.json`: the presentation-board spec (paths point at `../v2/`).
- `film.mjs`: films the real files in the site's dark frame, 1920×1080, 11.2 s, frame-exact: the three concepts and the pick; the A's construction (grid, 60° and 75° guides, roof arc, hold) filling in chalk with the tape hold landing last; one camera move out to the lockup as LCOVE wipes in; the skill's "in use" board slide; an end card with the app icon, the 32 / 16 px cut, the chalk and one-colour versions and the palette. Fonts: IBM Plex Mono from the repo's `@fontsource` packages.

No renders, SVG outputs or fonts are kept here.

## Rebuild

Python 3, FFmpeg, Chromium (the skill's `render_png.py` uses `google-chrome` on PATH), Playwright through `NODE_PATH`.

```sh
git clone https://github.com/kaankiziltug/logo-design-skill /tmp/lds && git -C /tmp/lds checkout e9eaddc07895575253d6663320354a708f53e955
SK=/tmp/lds/skills/logo-design/scripts; W=/tmp/alcove; mkdir -p $W/src $W/kit $W/board
cp gen.py film.mjs spec.json $W/src/ && cd $W
python3 src/gen.py v2
python3 $SK/concept_sheet.py v2/a-symbol.svg v2/b-symbol.svg v2/c-wordmark.svg --lockups v2/a-lockup.svg "" "" \
  --names "Alcove A" "Overhang" "Chalk o" --recommend 1 --greyscale -o concepts.png
python3 $SK/export_variants.py v2/alcove-symbol.svg --out-dir kit --name alcove-symbol --only black white mono square --mono "#b8650f"
python3 $SK/export_variants.py v2/alcove-symbol-on-dark.svg --out-dir kit --name alcove --only app-icon favicon \
  --icon-bg "#1a1918" --icon-fg keep --favicon-source v2/alcove-symbol-small-on-dark.svg --web-icons --png 512
python3 $SK/presentation_board.py src/spec.json -o board/board.html --png-dir board
NODE_PATH=$(npm root -g) node src/film.mjs --dir . --fonts <repo>/node_modules/@fontsource --out film.mp4

# card (repo root)
ffmpeg -i $W/film.mp4 -an -vf "fps=30,scale=1280:720:flags=lanczos,format=yuv420p" -c:v libvpx-vp9 -crf 20 -b:v 0 \
  -row-mt 1 -deadline good -cpu-used 1 -colorspace bt709 -color_primaries bt709 -color_trc bt709 public/previews/logo-design.webm
ffmpeg -ss 6.6 -i $W/film.mp4 -frames:v 1 -vf scale=1280:720:flags=lanczos -q:v 3 public/previews/logo-design.jpg
node tools/preview-frame/record.mjs tools/preview-frame/configs/logo-design.json --result $W/film.mp4 \
  --size 1920x1080 --crf 14 --out public/previews/logo-design-explainer.webm
```
