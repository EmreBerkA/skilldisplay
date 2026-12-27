# Draw Your Font preview: Mia's Hand

Source of the Draw Your Font preview (`public/previews/draw-your-font.webm`, `draw-your-font-explainer.webm`,
`draw-your-font.jpg`). No renders, fonts, images or packages are kept here.

- **Signature feature:** a photo of handwriting turned into a real, installable font.
- **Brief given to the skill:** "Mia is six and just wrote her whole alphabet in crayon. Turn the photo into a real font."
- **Idea:** the crayon letters lift off the sheet, say "I AM A FONT NOW!" and then turn up where only grown-up letters go:
  a stop sign, a newspaper front page, a motorway sign (Bedtime, 2 km).

**The sheet is ours, not a child's and not a real photo.** `sheet.py` draws the 38 characters stroke by stroke as crayon on
paper; `photo.py` renders that sheet lying on a table (Blender). Mia is invented. Everything after that is the skill's real
work on that picture.

## The font (the skill's run)

npm `draw-your-font@0.2.0` (`--save-exact --ignore-scripts`), in a scratch folder:

```sh
draw-your-font segment photo.png -d work                 # the dark table and pale crayon gave 165 pieces
ffmpeg -i photo.png -vf crop=1960:1440:460:180 crop.png  # crop to the sheet, as the skill's own notes advise
draw-your-font segment crop.png -d work --delta 14       # Found 38 glyph candidates
draw-your-font build -d work --labels work/labels.json --name "Mia's Hand" --smooth 1     # Built 38 glyphs
```

The labels run A to Z, `!`, `-`, 0 to 9.

## The film

`film.py` (Python, `skia-python` 138.0, `numpy`, `opencv-python-headless` 4.10.0.84) cuts it together; the flying letters are
cut out of the picture of the sheet, the black ones are typed in the font. The signs (`signs.py`), the front page
(`news.py`, `newsscene.py`) and the tooth are our own Blender models and type. Blender 5.3.1 from download.blender.org,
SHA-256 checked, `-b --disable-autoexec --factory-startup`.

Other fonts (npm `@fontsource` 5.3.0, OFL): Playfair Display 900, Source Serif 4 400, IBM Plex Mono 500.

## Assets (Poly Haven, CC0; MD5 and file header checked; not committed)

| Asset | Authors | Used for |
|---|---|---|
| Autumn Road, https://polyhaven.com/a/autumn_road | Sergej Majboroda | the road behind both signs (8k HDR `b6d7dc80121b077157ad55d88dab026d`) |
| Wood Table 001, https://polyhaven.com/a/wood_table_001 | Dimitrios Savva, Rico Cilliers | both tables (4k JPG) |
| Pot Enamel 01, https://polyhaven.com/a/pot_enamel_01 | Kuutti Siitonen | the pot beside the newspaper |

The road is a real photo; the signs, the newspaper and the sheet are made.
