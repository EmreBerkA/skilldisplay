# Kinetograph preview: 1 Metre Final

Source of the Kinetograph preview (`public/previews/kinetograph.webm`, `kinetograph-explainer.webm`, `kinetograph.jpg`).
No renders, fonts, images or packages are kept here.

- **Signature feature:** motion graphics written as code (TypeScript components) and drawn by the skill's own engine.
- **Brief given to the skill:** "A sports-broadcast graphic for the world's slowest race: one metre, bamboo against hair,
  a continent and a stalactite."
- **Idea:** a stadium final in which nothing runs. The five lines of code on screen are the film's own `src/index.tsx`;
  each line turns into its lane. The clock jumps from hours to years, and the last runner has 9,960 years to go.

## The numbers

Usual textbook rates, rounded: fastest bamboo 91 cm a day, hair 15 cm a year, a continent on a slow plate 2.5 cm a year,
a stalactite 0.1 mm a year. `src/lib/pace.ts` works the times out from them: 26 hours, 6.7, 40 and 10,000 years.

## Run

`npm install kinetograph@0.4.4 --save-exact --ignore-scripts`, `npx --no-install kinetograph init film`, then these files over
its `src/`. `KINETOGRAPH_NO_UPDATE_CHECK=1`; no `skills update`, no registry items. The sandbox has no GPU, so Vulkan ran on
Mesa lavapipe (`VK_ICD_FILENAMES`).

```sh
kinetograph check src/index.tsx      # no type errors
kinetograph lint src/index.tsx
kinetograph strip src/index.tsx -n 12
kinetograph render src/index.tsx --crf 6 -o out/renders/Final.mp4
```

Fonts in `public/fonts/` (npm `@fontsource`, OFL): Saira Extra Condensed 600 and 700, IBM Plex Mono 500.

**v2 (2026-12-29):** the hard cut to the close-up is now one camera move (`fly`), so the zoom finishes instead of being cut.

## The plates

The runners, the starting gate, the track and the close-up are our own Blender models (`plates/runners.py`), rendered as
pictures into `public/images/`; Kinetograph moves, lights, blurs and composes them. Blender 5.3.1 from
download.blender.org, SHA-256 checked, `-b --disable-autoexec --factory-startup`:

```sh
blender -b --disable-autoexec --factory-startup -P plates/runners.py -- <assets> <out> <what> <samples> <scale>
# gate 64 1.5 | bamboo 96 1.5 | hair 64 1.5 | continent 96 1.5 | plate 48 1.25 | macro 40 1.0 200 .3 | drop 24 1.0 200 .3
# fly 12 1.0 200 .3 30      (v2: the dive from above the track to the close-up, 30 frames, into public/images/fly/;
#                            frames 5 to 23 are the fast, blurred ones: 9 samples at 1280x720, scaled up)
```

`<assets>/fonts/num.ttf` is Saira Extra Condensed 700 converted to TTF.

## Assets (Poly Haven, CC0; MD5 and file header checked; not committed)

| Asset | Authors | Files |
|---|---|---|
| Running Track, https://polyhaven.com/a/running_track | Dimitrios Savva, Rico Cilliers | 4k JPG: diff `d31ce850…`, nor_gl `e870b297…`, rough `1fe459cd…` |
| Stadium 01 HDRI, https://polyhaven.com/a/stadium_01 | Sergej Majboroda | 4k HDR `1e7ea7a8…` |
| Aerial Rocks 02, https://polyhaven.com/a/aerial_rocks_02 | Rob Tuytel | 2k JPG diff `f493fa9b…` |
| Aerial Grass Rock, https://polyhaven.com/a/aerial_grass_rock | Rob Tuytel | 2k JPG diff `02401855…` |
| Aerial Beach 01, https://polyhaven.com/a/aerial_beach_01 | Rob Tuytel | 2k JPG diff `b06496ad…` |
| Snow Field Aerial, https://polyhaven.com/a/snow_field_aerial | Rob Tuytel | 1k JPG col `62563cb0…` |
