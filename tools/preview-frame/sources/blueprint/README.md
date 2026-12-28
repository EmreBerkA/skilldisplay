# Blueprint preview: a house for Gerald

Source of the Blueprint preview (`public/previews/blueprint.webm`, `blueprint-explainer.webm`, `blueprint.jpg`). No renders,
fonts, pictures, .blend files or files of the skill (its kit) are kept here.

- **Signature feature:** a sketch becomes a 3D house that builds itself, part by part, on top of the sketch.
- **Brief given to the skill:** "Here is my sketch. A house for Gerald. He is a giraffe. Build it, and let me watch."
- **Idea:** the sizes in the sketch make sense once you know who lives there: a 5.7 m door (with a small one in it for guests), a
  letterbox at 5 m, a window under the roof. And then he looks out.

## How it was made (skill at commit 2d3463e42de902bef64157fdfb0dc1d09790b740, in a scratch folder)

```sh
python sketch.py caveat.ttf sketch.png       # the pen sketch, drawn by us in code, not a real one
blender -b --disable-autoexec --factory-startup -P film.py -- <skill>/kit sketch.png <hdri> <planks> <planks normal> out 33 366 8
python count.py out out/landings.json caveat.ttf counted      # the counter; frames 0 to 32 are the still sketch
```

- `film.py` is our own house on the skill's kit `bkit.py`: 737 separate parts (footings, floor boards, posts, rafters, cladding
  boards, tiles, trims), white clay first, then a wave that turns clay into wood and paper into grass, as in the skill's own
  courtyard film. The letterbox stands on the other side of the house than in the sketch, where the camera can see it.
- Gerald is our own model.
- Blender 5.3.1 from download.blender.org (SHA-256 checked), Cycles on the processor, 1920x1080, 8 samples and a denoiser. The
  skill expects a strong graphics card and more samples, so its own films are cleaner.

Not used: its example houses, its asset download, sound and music. The house is a picture of an idea, not a building plan.

Assets (Poly Haven, CC0, MD5 checked, not committed): Kiara 1 Dawn (HDRI), Wood Planks. Font (npm `@fontsource/caveat` 5.3.0,
OFL): Caveat.
