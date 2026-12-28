# RuiC Holo Card preview: Kevin

Source of the RuiC Holo Card preview (`public/previews/ruic-holo-card.webm`, `ruic-holo-card-explainer.webm`,
`ruic-holo-card.jpg`). No renders, fonts, pictures, packages or `.blend` files are kept here.

- **Signature feature:** a picture turned into a 3D holographic trading card.
- **Brief given to the skill:** "This is Kevin, the pigeon from my windowsill. He steals chips. Make him a legendary holo card."
- **Idea:** the most ordinary bird in town gets the full treatment: napkin cape, chip in his beak, "Stare 120". A pigeon's neck
  shines like foil anyway.

Kevin is invented and drawn by us in code (`art.py`), not a photo and not AI-made.

## The card (skill at commit 8f31e323ccab637671ee5553772873d448868dd4, in a scratch folder)

```sh
python art.py <font folder> kevin/assets                      # the five layers, 2048x3072, all on one canvas
cp card-config.json kevin/
python scripts/run_pipeline.py --project kevin --blender <Blender 4.5> --skip-npm
node scripts/verify_web.mjs kevin --browser <Chromium>        # 33/33 checks passed
```

The skill needs Blender 4.5 (a call it uses is gone in 5.x): 4.5.18 from download.blender.org, SHA-256 checked, started with
`-b --disable-autoexec --factory-startup`. The page uses the bundle the skill ships.

## The film

`film.html` first shows the layers apart, then the finished card. The turning card is rendered from the skill's own
`card.blend` by `card.py`: `blender card.blend -P card.py -- <out> 1 8 126 366`. In the browser page the foil is much
quieter; for the film we turned it up in the material (more and brighter bands, a full rainbow), as an owner of the file can.
`node cap.cjs <folder> <frames> 0 366` saves the frames; the folder needs the layers, the font and the card frames in `c/`.

Fonts (npm `@fontsource` 5.3.0, OFL): Cinzel 700 and 900, Alegreya Sans 500 italic and 700.
Python: `skia-python` 138.0, `opencv-python-headless`, `pillow` 12.0.0.
