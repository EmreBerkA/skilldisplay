# Make the Film preview: The Needle

Source of the Make the Film preview (`public/previews/make-the-film.webm`, `make-the-film-explainer.webm`,
`make-the-film.jpg`). No renders, fonts or audio are kept here.

- **Signature feature:** one line turned into a finished short film, every frame drawn by code written for that film.
- **Brief given to the skill:** "A battle on an old embroidered tapestry, and the king is losing." (twelve seconds, with a twist)
- **The film:** the camera runs along the cloth: "Here the army rides. Here the arrows fly. Here the king falls." Then a real
  needle comes down. It unpicks the arrow, unpicks FALLS, sews WINS, and sews the king a dragon, which burns the archers.
  The camera pulls back: the cloth lies on a table by candlelight, and beside the needle lies a crown. The king has been
  sewing his own history.

The skill (`18052c9c516e76eda87ab2a2f76941ecb3ae00d3`, two Markdown files) is a way of working, not a tool, so there is
nothing of it to run. As it asks, the hardest shot (the stitches) was tested first, then a rough cut, then the fixes.
`film.py` draws all 372 frames: every shape is drawn once in colour and once with the direction of its threads, and the
wool, the linen and the light on them are worked out from that. The needle, the crown and the table are our own Blender
models (`props.py`). No sound was made: published previews are silent.

```sh
pip install --only-binary :all: skia-python==138.0 opencv-python-headless==4.10.0.84      # and numpy
blender -b --disable-autoexec --factory-startup -P props.py -- <assets> pl needle 96 1800 ; ... crown 40 1100 ; ... table 16 800
python film.py pl m.ttf frames 0 372        # frames/f_0000.png …, 1920x1080, 30 fps
```

Blender 5.3.1 from download.blender.org, SHA-256 checked. `m.ttf` is Metamorphous 400 (OFL, npm `@fontsource/metamorphous`),
converted to TTF. The look follows medieval embroidery in general; no real tapestry is copied.

| Asset (Poly Haven, CC0; MD5 and file header checked; not committed) | File |
|---|---|
| Dark Wooden Planks, https://polyhaven.com/a/dark_wooden_planks | 2k JPG diff `e6ae2fe585184c16343c56b833eddbf8` |
