# Sallow: Deck No. 1 (Take One source, preview v2)

The source behind `public/previews/take-one.webm` (card), `take-one-explainer.webm` and `take-one.jpg`: a 20 s night
launch ad for **Sallow**, an invented skateboard brand, and its first deck (invented name, graphic and specs; no
people, places or real brands). Made with Take One (talsiach/take-one at `501b38e12119852efd52f7b66c2bb457f4bffe57`)
on free routes only: the skill's workflow (studio lines, words timed first, storyboard, build, stills gate, export,
own review), its `springs.js` for motion, its code music engine (`scripts/music.mjs`), its sound kit
(`scripts/sfx.mjs`) and its `frames.mjs` / `export.mjs` / `mux-audio.sh` to render. The skill's "pictures" route
(real-looking pictures for the shots) was filled with 3D shots rendered in Blender, lit and textured with CC0 assets
from Poly Haven, instead of a paid image model.

Brief: "Make a 20-second launch ad for Sallow, our first skateboard deck: night, concrete, sodium light, cut on the beat."

| Path | What it is |
|---|---|
| `STORYBOARD.md` | the studio lines, the words with their times, the 11-shot storyboard on the 120 bpm grid, the card cut |
| `scene.py` | the whole 3D set and every shot, built from code in Blender 4.5 LTS (Cycles): the deck (8.25 x 32 in outline, kicks, mid concave, 7 plies with the middle one dyed orange, grip tape, printed underside), trucks, 54 mm wheels with a printed arc, bolts, a steel kicker; a rooftop car park (Poly Haven concrete floor with painted bays and wet patches, slab-wall pillars and parapets, two concrete road barriers, three street lamps); a sodium lamp that flickers on; camera, focus and motion per shot (`--shot S1` … `S11`). The concave shot also writes the projected cross-section the edit traces (`meta.json`). |
| `graphic.html`, `snap-graphic.mjs` | the deck's underside print, drawn in code (Big Shoulders Display) and rendered to `graphic.png` for Blender |
| `score.mjs` | "Level Six": the score, 120 bpm, A minor, 10 bars = 20.000 s (build, breath at 13.5 s, drop on the landing at 14.0 s) |
| `sfx.json` | the sound cues on film frames: lamp flicker, wheel, pass-by, the name, three spec ticks, riser, landing impact, title glint |
| `film.html` | the edit: the Blender frames cut on the beat grid, a light bloom, vignette and grain, the words (slug, name, specs with leader lines, the traced concave, the end card). `?cut=card` is the 13 s card cut with its opening statement (a preview addition). |
| `studio.html` | the explainer's middle: the run's real material one job at a time (words and shot list, the 11 renders, the mix's waveform with the cues, the timeline, the review score), then the film |
| `REVIEW.md`, `REVIEW.json` | the own review: rubric scores, the three worst problems and what was fixed (no fresh reviewer: the job runs without subagents) |
| `POSTS.md` | the social copywriter's posts (the skill's delivery step) |
| `ph_get.py` | the asset fetcher: Poly Haven API only, https, MD5 checked, type checked by header, manifest written |

Not kept here: the skill's own files (`springs.js`, `serve.mjs`, `frames.mjs`, `export.mjs`, the music and sound
engines), renders, audio, fonts and the downloaded assets. Fonts come from npm: Big Shoulders Display
(`@fontsource/big-shoulders-display` 5.3.0, SIL OFL) and IBM Plex Mono (`@fontsource/ibm-plex-mono` 5.2.7, SIL OFL).

## Rebuild

```sh
git clone https://github.com/talsiach/take-one skill && git -C skill checkout 501b38e12119852efd52f7b66c2bb457f4bffe57
mkdir sallow && cp skill/scripts/{serve,frames,export}.mjs skill/scripts/springs.js sallow/ && cp <this folder>/* sallow/
cd sallow && echo '{"name":"sallow","private":true,"type":"module"}' > package.json
npm install --ignore-scripts --save-exact playwright-core@1.63.0 @fontsource/big-shoulders-display@5.3.0 @fontsource/ibm-plex-mono@5.2.7
# the skill launches Google Chrome (channel: 'chrome'); the sandbox has only Playwright's Chromium, so in the copied
# frames.mjs and export.mjs the launch option was changed to executablePath: '/opt/pw-browsers/chromium'
python3 -I ph_get.py ../assets hdri:rooftop_night:2k:hdr tex:concrete_floor_worn_001:2k:Diffuse,nor_gl,Rough \
  tex:concrete_slab_wall:2k:Diffuse,nor_gl,Rough model:street_lamp_01:1k model:concrete_road_barrier:1k
node snap-graphic.mjs ../build/graphic.png
# Blender 4.5.17 LTS from download.blender.org (SHA-256 b7d09d1a…ca0b8d checked), background mode only
for s in S1 S2 S3 S4 S6 S7 S8 S9 S10; do ASSETS=../assets GRAPHIC=../build/graphic.png \
  blender -b --disable-autoexec --factory-startup --python scene.py -- --shot $s --out ../build/shots/$s --samples 10; done
ASSETS=../assets GRAPHIC=../build/graphic.png blender -b --disable-autoexec --factory-startup --python scene.py -- --shot S5 --out ../build/shots/S5 --samples 40
ASSETS=../assets GRAPHIC=../build/graphic.png blender -b --disable-autoexec --factory-startup --python scene.py -- --shot S11 --out ../build/shots/S11 --samples 40 --res 2560x1440
ln -s ../build/shots shots && ln -s ../build/audio audio
node ../skill/scripts/music.mjs render score.mjs --tempo 120 --no-fit --out audio/score.wav   # check: PASS
node ../skill/scripts/sfx.mjs mix sfx.json audio/score.wav audio/mix.wav
node export.mjs 30 film.mp4 && bash ../skill/scripts/mux-audio.sh film.mp4 audio/mix.wav film-sound.mp4
FILM='film.html?cut=card' node export.mjs 30 card.mp4
FILM=studio.html node export.mjs 30 studio.mp4
```

Explainer: `studio.mp4` then `film.mp4`, joined, as the result clip of `tools/preview-frame/record.mjs` (config
`configs/take-one.json`, `--size 1920x1080`). Card: `card.mp4` scaled to 1280x720. Poster: `card.mp4` at 12.4 s (the end card).
The site's videos are silent; the music and sound shape the cut (every cut on the score's beat grid, the landing on
the drop) and are shown as the waveform in the explainer.

## Assets (all CC0, Poly Haven; downloaded, never committed)

Fetched with `ph_get.py` from `api.polyhaven.com` / `dl.polyhaven.org` into a folder outside the repo, each file
checked against the MD5 the Poly Haven API publishes and by header. glTF files reference only their own `.bin` and
textures. Nothing is a photo; Poly Haven assets are CC0 (no credit required, credited anyway).

| Asset | Used as | Source | Files (MD5) |
|---|---|---|---|
| Rooftop Night (HDRI, 2k .hdr) | night light and reflections; dimmed 8x for the camera | https://polyhaven.com/a/rooftop_night | `rooftop_night_2k.hdr` 966095e85f971fbc00aeb67e7d60d1c9 |
| Concrete Floor Worn 001 (2k diffuse, normal GL, rough) | the car park floor | https://polyhaven.com/a/concrete_floor_worn_001 | `concrete_floor_worn_001_Diffuse_2k.jpg` 6a3645f19f2ac4b7f60f43419c5d09ec<br>`concrete_floor_worn_001_nor_gl_2k.jpg` 210fbc9fe40492177e79fdb4afda268e<br>`concrete_floor_worn_001_Rough_2k.jpg` 169cac76d6499d7d70d1dbb237fcc976 |
| Concrete Slab Wall (2k diffuse, normal GL, rough) | pillars and parapets | https://polyhaven.com/a/concrete_slab_wall | `concrete_slab_wall_Diffuse_2k.jpg` c7a28caa508136ab687028bd5322287c<br>`concrete_slab_wall_nor_gl_2k.jpg` 02944efcef3b8e33c21ff61ab81d4a02<br>`concrete_slab_wall_Rough_2k.jpg` 8c303d0ba72fd135ee3674d641ff00e9 |
| Street Lamp 01 (glTF 1k) | the sodium lamp and two far lamps | https://polyhaven.com/a/street_lamp_01 | `street_lamp_01_1k.gltf` d29d1fc30bbdad99a58371754f144e65<br>`street_lamp_01_arm_1k.jpg` 63d980174db10cf22a1b175743c465c9<br>`street_lamp_01_diff_1k.jpg` 82efb7531a25cda3ef8af2aff8ecccf7<br>`street_lamp_01_nor_gl_1k.jpg` c27d8102c7e851a8f0f654bb959b9d67<br>`street_lamp_01.bin` 324bc6295e3962322514ddcfc7037b23 |
| Concrete Road Barrier (glTF 1k) | the barrier the board flies over, the pack shot | https://polyhaven.com/a/concrete_road_barrier | `concrete_road_barrier_1k.gltf` 6d6feaf068f434e8dc163a1a9d983f4a<br>`concrete_road_barrier_nor_gl_1k.jpg` 5cc77a0a52de7f3e6c7405b5bfedfc6f<br>`concrete_road_barrier_arm_1k.jpg` a289412cc7fe2c265f0975b31d8edda1<br>`concrete_road_barrier_diff_1k.jpg` 0fc11541996e1ddbdb1875dff35bc1c9<br>`concrete_road_barrier.bin` f256cb4d2bd9e5623b062502605dfcf2 |

Made, not downloaded: the board and everything on it, the kicker, the set's layout and paint, the deck graphic, the
music and sound. Credits line in the explainer: "3D: Blender · HDRI and textures: Poly Haven (CC0)".
