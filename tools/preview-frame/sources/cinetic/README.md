# Cinetic preview: Nightjar

Source of the Cinetic preview (`public/previews/cinetic.webm`, `cinetic-explainer.webm`, `cinetic.jpg`).
No renders, fonts, images or skill files are kept here.

- **Signature feature:** launch films in which the words on screen turn into the picture.
- **Brief given to the skill:** "A launch film for Nightjar, our sleeper train. Fall asleep in one place, wake up in
  another."
- **Idea:** "Fall asleep here." is a line of type at dusk. A dark carriage rolls in behind it, and the letters are its lit
  windows. The train leaves, the letters settle into eight windows, the lights go out one by one, and at dawn the windows
  open their eyes as "Wake up here." One more window flickers on, a t: "Wake up there."
- Nightjar is invented.

## Build

Cinetic Studio at `07e41b240ad41e3831732b2257e491882b6c4ef3` (`skills/cinetic-studio`), cloned into a scratch folder.
`film.py` uses the skill's own tools: `lettering.shape` (type), `kinetic.InkFlow` (letters into windows and back) and
`graphic.Slot` (room for the t).

```sh
pip install --only-binary :all: skia-python==138.0 uharfbuzz==0.51.6 scipy==1.16.2 opencv-python-headless==4.10.0.84   # and numpy
blender -b --disable-autoexec --factory-startup -P car.py -- <assets> r3 qwantani_dusk_2 180 1.2 40 1
blender ... clarens_night_02 180 1.2 40 1 ; blender ... kiara_1_dawn 180 1.2 40 1
python film.py <skill>/scripts <assets> r3 barlow600.ttf frames 0 366
```

The carriage is our own Blender model (5.3.1 from download.blender.org, SHA-256 checked), rendered three times, each lit by
the sky it stands under. `barlow600.ttf` is Barlow 600 (OFL, npm `@fontsource/barlow@5.3.0`), converted to TTF. There is
no music: published previews are silent.

## Assets (Poly Haven, CC0; MD5 and file header checked; not committed)

| Asset | Authors | File |
|---|---|---|
| Qwantani Dusk 2, https://polyhaven.com/a/qwantani_dusk_2 | Greg Zaal, Jarod Guest | 8k HDR `a7870f257b85904f22f61b276e371689` |
| Clarens Night 02, https://polyhaven.com/a/clarens_night_02 | Dimitrios Savva, Jarod Guest | 8k HDR `42ae484f6ee2cb40760a2b9ee67d53ba` |
| Kiara 1 Dawn, https://polyhaven.com/a/kiara_1_dawn | Greg Zaal | 8k HDR `266f5bc5c3ae307800047738207ca3c8` |
| Gravel Floor 02, https://polyhaven.com/a/gravel_floor_02 | Jenelle van Heerden, Dimitrios Savva | 2k JPG diff `db7865191e53523b2b9eabc85a7f73c3` |

The landscapes are real photos, graded; nothing in them is added or removed.
