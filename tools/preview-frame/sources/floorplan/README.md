# Floorplan preview: Gary's Lunch

Source of the Floorplan preview (`public/previews/floorplan.webm`, `floorplan-explainer.webm`, `floorplan.jpg`).
No renders, fonts, images or skill files are kept here.

- **Signature feature:** a map of an app in which every cryptic file gets a plain name and one plain sentence.
- **Brief given to the skill:** "Gary retired. His code still runs our ski lifts, and nobody understands it. Draw us a map."
- **Idea:** every day at 12:20 lift 3 stops, and nobody knows why. The map finds the file that does it, `tmp_g.js`, and
  names it: "Gary's lunch. Stops lift 3 every day at 12:20, for 40 minutes." At 13:00 the lift moves again.

## The map (the skill's run)

`mkapp.mjs` writes the invented code base (24 small JavaScript files, "Hollow Peak"): the imports, addresses and rules on
the map are all really in it. Floorplan at `94f81b463b7617e06d873ac71323ce71644c8399`, cloned into a scratch folder,
`FLOORPLAN_NO_PROMPTS=1`:

```sh
node mkapp.mjs app && cd app && git init && git add -A && git commit -m wip
node <skill>/scripts/scan.mjs .
# architecture.json -> floorplan/architecture.json
node <skill>/scripts/build.mjs .  &&  node <skill>/scripts/describe.mjs .  &&  python ../describe.py
node <skill>/scripts/build.mjs .                       # files 24/24, routes 7/7, modules 10/10
node floorplan/serve.mjs --export                      # floorplan/hollow-peak-map.html
```

## The film

`film/film.html` loads the exported map twice (whole map, and the "Lifts" part) and only moves its camera. Changes for the
film, all in the page's style: buttons and side panel hidden, larger titles on the whole map, the old file name shown on a
card before its new name, an orange outline and the file path on the last card. `film/cap.cjs` takes the frames from a
server on 127.0.0.1 (`map.html`, `info.json`, `last.png` = frame 306, `fonts/`, `r/` with the rendered hut beside it).

The hut, the lift, the skiers and the clock at 12:20 are Blender (`plates/hut.py`, 5.3.1 from download.blender.org, SHA-256
checked, `-b --disable-autoexec --factory-startup`): `sky 1 1.5`, `room 64 1.5`, `lift 48 1 0 90`,
`lift 48 1 1000 1042` and `clock 40 1.5`, laid over one another in the film.

Fonts (npm `@fontsource`, OFL): IBM Plex Mono 500; Saira Extra Condensed 700 (`fonts/num.ttf`) on the lift sign; Permanent
Marker (Apache-2.0, `fonts/marker.ttf`) on the tape. The map uses its own Inter and JetBrains Mono.

## Assets (Poly Haven, CC0; MD5 and file header checked; not committed)

| Asset | Authors | Used for |
|---|---|---|
| Classic Laptop, https://polyhaven.com/a/classic_laptop | Arrangemonk | Gary's computer |
| Metal Office Desk, https://polyhaven.com/a/metal_office_desk | Ulan Cabanilla | the desk |
| Wall Clock, https://polyhaven.com/a/wall_clock | PierreB3D | the clock |
| Desk Lamp Arm 01, https://polyhaven.com/a/desk_lamp_arm_01 | Yann Kervran, Kuutti Siitonen | the lamp |
| Modified Thermos, https://polyhaven.com/a/modified_thermos | Alex Weber | the flask |
| Binoculars, https://polyhaven.com/a/binoculars | Derek Wight | the binoculars |
| Clipboard, https://polyhaven.com/a/clipboard | ProgrammerOnCoffee | the clipboard |
| Snowy Hillside, https://polyhaven.com/a/snowy_hillside | Andreas Mischok | the view and the daylight (8k HDR) |
| Brown Planks 09, https://polyhaven.com/a/brown_planks_09 | Rob Tuytel | the walls (2k) |
| Wood Planks, https://polyhaven.com/a/wood_planks | Amal Kumar | floor and ceiling (2k) |
