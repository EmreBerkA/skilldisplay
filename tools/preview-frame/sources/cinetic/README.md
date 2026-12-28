# Cinetic preview: Vigil

Source of the Cinetic preview (`public/previews/cinetic.webm`, `cinetic-explainer.webm`, `cinetic.jpg`).
No renders, fonts, images or skill files are kept here.

- **Signature feature:** launch films in which the words on screen turn into the picture.
- **Brief given to the skill:** "A launch film for Vigil, our ghost story game. Three lighthouse keepers, gone since 1911."
- **Idea:** "THE LIGHT" is a line of type; its I grows into the lighthouse and the other letters sink into the sea. The beam
  comes round and brings the next words out of the dark: "HAS BEEN DEAD", "SINCE 1911". But the light is on. The three
  ones of 1911 turn into the three keepers, and the 9 into the lamp one of them holds. At the end the tower is a letter
  again, the second I of VIGIL.
- Vigil is invented.

## Build

Cinetic Studio at `07e41b240ad41e3831732b2257e491882b6c4ef3` (`skills/cinetic-studio`), cloned into a scratch folder.
`film.py` uses the skill's own tools: `lettering.shape` (type) and `kinetic.InkFlow` (the I into the tower, the ones into
the men, the 9 into the lamp). The sea, the beam and the light on them are worked out in `film.py` itself.

```sh
pip install --only-binary :all: skia-python==138.0 uharfbuzz==0.51.6 scipy==1.16.2 opencv-python-headless==4.10.0.84   # and numpy
blender -b --disable-autoexec --factory-startup -P plates.py -- <assets> pl tower 48 1
blender ... men 48 1.5 a ; blender ... men 48 1.5 b ; blender ... men 48 1.5 c
python film.py <skill>/scripts <assets> pl lg.ttf frames 0 372
```

The lighthouse, its rock, the sea stacks and the keepers are our own Blender models (5.3.1 from download.blender.org,
SHA-256 checked), one plate per light. `lg.ttf` is League Gothic 400 (OFL, npm `@fontsource/league-gothic@5.3.1`),
converted to TTF. There is no music: published previews are silent.

## Assets (Poly Haven, CC0; MD5 and file header checked; not committed)

| Asset | File |
|---|---|
| Kloppenheim 07 (Pure Sky), https://polyhaven.com/a/kloppenheim_07_puresky | 8k HDR `975c3c5f9346078471b8fd88440ff2c0` |
| Plastered Wall 04, https://polyhaven.com/a/plastered_wall_04 | 2k JPG diff `895416a6…`, rough `f471836a…` |
| Rock Boulder Cracked, https://polyhaven.com/a/rock_boulder_cracked | 2k JPG diff `91b7d0b3…`, rough `750c4177…` |
| Coast Rocks 05, https://polyhaven.com/a/coast_rocks_05 | 2k glTF `07ab4133…` with its .bin and textures |
| Vintage Oil Lamp, https://polyhaven.com/a/vintage_oil_lamp | 2k glTF `0c6e5be1…` with its .bin and textures |

The night sky is a real photo, graded; nothing in it is added or removed.
