# Make the Film preview: Home Before the Rain

Source of the Make the Film preview (`public/previews/make-the-film.webm`, `make-the-film-explainer.webm`,
`make-the-film.jpg`). No renders, fonts or audio are kept here.

- **Signature feature:** one line turned into a finished short film, every frame drawn by code written for that film.
- **Brief given to the skill:** "A snail hurries home before the rain."
- **The film in two sentences:** a snail hurries across a bridge towards a lit house while the rain comes on, and is caught
  halfway. It pulls into its shell and a window lights up there: it was home all along.

The skill (`04f6df4952349a4f6a3abfb4e542f7e1d3817f78`, two Markdown files) is a way of working, not a tool, so there is
nothing of it to run. `film.py` draws all 372 frames in the manner of a woodblock print (flat colour, graded skies, a dark
key line that wobbles like a hand-cut block, wood grain over everything). `sound.py` makes the sound (plucked strings,
wood, rain, a small bell); it was used for the workprint and measured, and the published videos are silent.

```sh
pip install --only-binary :all: skia-python==138.0 opencv-python-headless==4.10.0.84      # and numpy
python film.py mincho.ttf frames 0 372        # frames/f0000.png …, 1920x1080, 30 fps
python sound.py sound.wav
```

`mincho.ttf` is Shippori Mincho 600 (OFL, npm `@fontsource/shippori-mincho@5.3.0`), converted to TTF. No pictures, models
or footage were downloaded.
