# The Vesper Gull (Cinematic Skill source)

The source behind `public/previews/cinematic-skill.webm` (card), `cinematic-skill-explainer.webm` and
`cinematic-skill.jpg`: a 12 second opening for an invented documentary. In 1741 a ship sails with 31 men; after 94 days
she comes home, lamps lit, table set, nobody aboard. The ship, the voyage and the crew are fiction. No people are shown.

Made with Cinematic Skill (Moh4696/cinematic-skill at `bf435561c6203f90f971300efe952b68b5ec3417`): its engine,
renderer, map tool, image grade, timing tools and caption burner, all used unchanged. The script, the scene, the chart
engraving and the four pictures are our own.

Brief: "Make a narrated documentary opening about a ship that sailed home with no one aboard."

The site's videos are silent, so the narration is read on screen: the skill's `burn_captions.py` swipes each word as the
narrator says it. A scratch voice (espeak-ng) was used only to time the film and is not in any published file.

| Path | What it is |
|---|---|
| `script.json`, `map.json`, `photos.json` | the narration, the chart and the picture list the skill's tools read |
| `scene.py` | the film: one wall, five clusters, the camera, every hit timed to a spoken word; `ChartInk` draws the compass rose and rhumb lines |
| `sea.py`, `lamps.py` | the ship pictures: a real CC0 ship model on a simulated sea, under real CC0 skies, in scattering fog |
| `cabin.py` | the cabin table |
| `ph.py` | fetches the Poly Haven files and checks each MD5 |
| `grade.sh` | runs the skill's own grade, then tints two pictures |
| `endline.sh` | the card's one plain-words line over the last shot |

## Pictures

All four pictures are **3D renders made for this film, not photographs**, rendered with Blender 4.5.17 LTS
(download.blender.org, SHA-256 `b7d09d1a…ca0b8d` checked against `blender-4.5.17.sha256`; always `-b
--disable-autoexec --factory-startup`). The ship model has a painted name on its stern that resembles a real ship's; a
plain board covers it.

Assets, all from Poly Haven (`https://polyhaven.com/a/<id>`), licence CC0, not in this repo. MD5 is of the `.gltf`,
`.exr` or `Diffuse.jpg`:

| Id | Author | MD5 |
|---|---|---|
| `ship_pinnace` (4k) | James Ray Cock, Rico Cilliers, Nicolò Zubbini, Yann Kervran | `5b517b10cb059ccf29ddc7788a591269` |
| `belfast_sunset_puresky` (sky, 4k) | Greg Zaal, Dimitrios Savva, Jarod Guest | `b9581a5489c421cf0cd8745ba8b00ef6` |
| `qwantani_moonrise_puresky` (sky, 4k) | Greg Zaal, Jarod Guest | `a2eb9798e1cf0c3837fbaa25b6645018` |
| `wooden_table_02` (4k) | Serhii Khromov | `e94564b0ef39d1f991379d19f4295150` |
| `WoodenChair_01` (2k) | Jake Mobley | `93fb8c2762ef2b8ad64ba6d664f46c6b` |
| `wooden_lantern_01` (2k) | James Ray Cock | `e3d9a2c5ed27fffd16b1ac399cd72971` |
| `wooden_candlestick` (2k) | Josh Dean | `2ac24353ff64f5910c1ea477acbb3ba5` |
| `carved_wooden_plate` (2k) | Jan Martens | `cad726680f59f1e6f368a1ae594d5cfa` |
| `brass_goblets` (2k) | Tina | `c74dda716b4ce8f6a4e070b130f32de1` |
| `food_apple_01` (2k) | Oliver Harries | `232d6d1f976643c6095a68605828598b` |
| `fish_knife` (2k) | Mateusz Sadek | `521d2fa0468e061e35406b786d2dc1d8` |
| `seadogs_compass` (2k) | Benny Weimer | `45347756defbdd18a01c7b9b35d9dbfa` |
| `vintage_pocket_watch` (2k) | Tal Swicegood | `d913acb4ce780f87cad4e32bba1abca7` |
| `dark_wooden_planks` (2k) | Amal Kumar | `e6ae2fe585184c16343c56b833eddbf8` |
| `dark_wood` (2k) | Dario Barresi, Dimitrios Savva, Rico Cilliers | `f6e205a05ff7f1b45c675795b18ea0f5` |
| `wood_floor_worn` (2k) | Dimitrios Savva | `980427517934e2e6441da8915b0b2283` |

Chart coastline: `land-50m.json` from `world-atlas@2.0.2` (npm, ISC; Natural Earth data, public domain). jsDelivr, the
skill's default source, is blocked in the sandbox, so the same package came from the npm registry.

## Fonts

From google/fonts at `d50d12f162efc7bde4ce60f64b03949c56c9f317`, copied to `<project>/fonts/`, not in this repo:

| Role | File | Licence |
|---|---|---|
| `cond.ttf` | `ofl/bebasneue/BebasNeue-Regular.ttf` (the skill's own choice: captions, counters) | SIL OFL 1.1 |
| `serif.ttf` | `ofl/imfelldoublepicasc/IMFeDPsc28P.ttf`, IM FELL Double Pica SC, Igino Marini (titles) | SIL OFL 1.1 |
| `label.ttf` | `ofl/imfellenglishsc/IMFeENsc28P.ttf`, IM FELL English SC, Igino Marini | SIL OFL 1.1 |
| `mono.ttf` | `ofl/courierprime/CourierPrime-Bold.ttf` | SIL OFL 1.1 |

## Rebuild (in a sandbox folder, not in this repo)

```sh
git clone https://github.com/Moh4696/cinematic-skill.git && git -C cinematic-skill checkout bf435561c6203f90f971300efe952b68b5ec3417
export SKILL=$PWD/cinematic-skill/skills/cinematic-film
python3 -m venv venv && venv/bin/pip install --only-binary=:all: skia-python==144.0.post2 numpy==2.2.6 pillow==12.0.0
export PY=$PWD/venv/bin/python     # system packages: ffmpeg, espeak-ng, libegl1, libgl1, imagemagick
cp <this folder>/*.{py,sh} .
python3 -I ph.py assets m:ship_pinnace:4k m:wooden_table_02:4k m:wooden_lantern_01:2k … h:belfast_sunset_puresky:4k h:qwantani_moonrise_puresky:4k t:dark_wooden_planks:2k …
mkdir plates; B="blender -b --disable-autoexec --factory-startup"
$B -P sea.py -- $PWD/assets $PWD/plates/sail.png sail 2240 32      # night 40 samples, deck 32
$B -P cabin.py -- $PWD/assets $PWD/plates/cabin.png 2240 90
$PY $SKILL/scripts/new_project.py vesper-gull && cp <this folder>/{scene.py,*.json} vesper-gull/   # + fonts, + land-50m.json as assets/data-land.json
P="--project vesper-gull"
$PY $SKILL/scripts/tts_say.py $P --rate 182 --pause 500 && $PY $SKILL/scripts/split_takes.py $P
$PY $SKILL/scripts/build_narration.py $P --lead 0.35 --tail 2.4 --target 12
$PY $SKILL/scripts/make_map.py $P && bash grade.sh plates vesper-gull
$PY $SKILL/scripts/render.py $P --size 3840x2160 --out out/final.mp4 --crf 12     # 4K, so the pictures stay sharp at 1080p
$PY $SKILL/scripts/burn_captions.py $P --video out/final.mp4 --style highlighter --out out/final_captions.mp4 --crf 12
```

`tts_say.py --cmd`, `fetch_commons.py`, `get_fonts.py`, `install.sh` and `npx skills add` were not used.

## Encode

`final_captions.mp4` is scaled to a lossless 1920x1080 clip (`f1080.mkv`). Card: `endline.sh f1080.mkv card.mkv
vesper-gull/fonts/serif.ttf`, then 1280x720, first 12 s, two-pass VP9 at CRF 25. Explainer: `tools/preview-frame/record.mjs`
with `--result f1080.mkv --size 1920x1080 --master exp.mkv`; at CRF 20 that was 6.5 MB, so the film grain in the master was
softened (`hqdn3d=1:1:2.5:2.5`) and re-encoded at CRF 20. Poster: `final.mp4` (no captions) at 11.3 s.
