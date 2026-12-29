# Showtime preview: Ninety-Nine

Source of the Showtime preview (`public/previews/showtime.webm`, `showtime-explainer.webm`, `showtime.jpg`). No renders, fonts,
packages or files of the skill are kept here.

- **Signature feature:** one request becomes a finished film, planned, checked and rendered on your own computer. Here: its trailer
  workflow.
- **Brief given to the skill:** "A movie trailer: ninety-nine knights went into the dragon's cave. One came out. It was not a knight."
- **Idea:** a field of ninety-nine swords in the snow before a burning cave (there are exactly 99). "One came out": two slits of fire
  light up in a great helm. He walks out of the cave, and what looked like his cloak opens: wings. "It was not one of them."
- The film is invented.

## How it was made (skill at commit 2efdb115bec3c8024b766dd93044619cd7ee00f7, in a scratch folder)

- `plates.py`: the pictures, rendered in Blender: the field and the camera over it, the helm up close, the walk and the wings, the cave.
  The knight, his armour, the wings, the cliff and the ground are our own models. The frames go to `img/` as `field_0000.jpg`,
  `knight_close_0062.png`, `knight_0000.png`, `back_0000.jpg`.
- `index.html`, `film.js`, `showtime.json`: a Showtime project: titles as timed clips; `film.js` puts the frames together and adds
  smoke, embers, snow and firelight, all drawn from the time alone.
- `showtime check` passed with two small warnings (a black first frame; the third title is up 0.2 s less than it advises); `showtime render` made the film (372 frames, 1920x1080).
- `showtime setup` (1.4 to 1.8 GB) was not run. The checker and the renderer were pointed at the browser, FFmpeg and Python already
  on the machine, with `playwright` 1.63.0 from npm (`--ignore-scripts`), the version the skill pins.

```sh
blender -b --disable-autoexec --factory-startup -P plates.py -- <assets> out back 32 1 0
blender ... knight 40 1 62 close ; blender ... knight 10 .667 0-149 ; blender ... field 6 .667 0-85     # the first three frames at 10
```

Not used: its job folder and review steps (`job init`, `qa`, the critic), voice, music, captions, footage cutting. A trailer lives
from its sound; this one is silent only because all previews here are.

Blender 5.3.1 from download.blender.org, SHA-256 checked. Font (npm `@fontsource/cinzel` 5.3.0, OFL): Cinzel.

| Asset (Poly Haven, CC0; MD5 and file header checked; not committed) | File |
|---|---|
| Antique Estoc, https://polyhaven.com/a/antique_estoc (Ulan Cabanilla, James Ray Cock) | 2k glTF `08edf3b12176b3e1cb63ddea700a450f` with its .bin and textures |
| Kite Shield, https://polyhaven.com/a/kite_shield (Ulan Cabanilla) | 2k glTF `a23476647d58cc91dadf32e83ff0e7bc` with its .bin and textures |
| Snow 02, https://polyhaven.com/a/snow_02 | 2k JPG diff `5541e560…` |
| Rock Face 03, https://polyhaven.com/a/rock_face_03 | 2k JPG diff `657add9e…` |
| Burned Ground 01, https://polyhaven.com/a/burned_ground_01 | 2k JPG diff `4a7e6f86…` |
| Kloofendal Overcast (Pure Sky), https://polyhaven.com/a/kloofendal_overcast_puresky | 2k HDR `26462123fc5ce757a331553d05e4db37` |
