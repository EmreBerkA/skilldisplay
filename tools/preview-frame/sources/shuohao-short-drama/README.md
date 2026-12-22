# The Seventh Cup (Shuohao Short-drama Skills preview)

The source behind `public/previews/shuohao-short-drama.webm` (card), `shuohao-short-drama-explainer.webm` and
`shuohao-short-drama.jpg`. Skill: eternityspring/shuohao-skills at `d40251d278d60b0e88c812685fb005e835334125`
(review #67), free path only: the six text skills (`novel-outline`, `novel-characters`, `novel-art`, `novel-script`,
`novel-staging`, `novel-storyboard`) with Node 22 and the session's own model. `character-refs` was not run (it needs
an image model); no key of any kind; `scripts/install.sh` not run; the skill was cloned into a scratch folder, not
`~/.claude`.

Brief: "Turn my short story The Seventh Cup into a short-drama plan: cast, sets, script, staging and storyboard."

The story is original (written for this preview, in Chinese because the skills are Chinese-first): 《第七盏茶》, a
1930s rain-night suspense story in an invented teahouse, 听雨楼 (Ting Yu). No real people, places or brands.

## What is the skill's output, and what is ours

| Thing | Who made it |
|---|---|
| `plan/*.json` | written by the agent following each skill's SKILL.md and references, checked by the skill's own `validate` (outline 14/14 gates, characters 5/5 cards, art 10 gates, script 10/10, staging 8/8, storyboard 18/18 with the optional recipe gate skipped) |
| the HTML review reports and Markdown | rendered by the skill's scripts from those JSON files (`render … --html --lang en`, `render … --md`), shown in the film as screenshots, graded only for contrast on the printed sheets |
| the export pack (`export`: one `prompt.md` per segment) | the skill's script; quoted in the explainer's process panel |
| the teahouse set, previs figures and every 3D still | ours: Blender, built from CC0 assets to match `novel-art` (anchors) and `novel-staging` (positions) |
| storyboard frames in the report (E01-01 f1/f2, E01-03 f3) and the staging set picture | ours: the Blender stills placed in the slots the skill reads (`--frames`, `images/<place>-sheet.png`). The skill makes no images; the film says so next to the frame |

## Files

| Path | What it is |
|---|---|
| `story/第七盏茶.txt` | the original story (input) |
| `story/roster.py`, `cards.py`, `art.py`, `script.py`, `staging.py`, `storyboard.py` | the agent's writing for each step as small generators (roster pass, five character cards, sets and props, episode 1 script, opening staging read off the set picture, the 5-segment / 23-cut storyboard with H3 prompts). Run from the run folder after the skill's `seed`/`chunk`/`merge` steps |
| `plan/` | the six validated JSON files, enough to re-render every report |
| `blender/scene.py` | the S01 hall (听雨楼大堂) built in Blender 4.5 LTS (Cycles): room, lattice rain window, outside street and rain, lantern light, furniture placed on the staging plan, porcelain cups and a coin (made), previs figures (made, faceless grey clay), haze, cameras per shot (`set`, `master`, `cupsclose`, `door`, `desk`; `guest` and `top` exist but were not used). `--boxes` prints where each piece lands in the `set` picture (the staging item boxes). `desk` lays the report crops on the tea table as printed sheets |
| `blender/render_all.sh` | renders the five stills used |
| `blender/ph_get.py` | the Poly Haven fetcher from the Take One source, plus one change: a glTF `.bin` is checked against the byte length its glTF declares instead of `file` (libmagic called one vertex buffer "DOS executable"; the MD5 had already matched) |
| `film/film.html` | the 10 s result film, every state a pure function of t: the previs frame E01-03 · 3, which flies into its slot in the real storyboard report card; then the plan on the table with Cast / Script / Staging / Storyboard and the title |
| `film/record-film.cjs` | records `film.html` frame by frame into a 1080p H.264 master |
| `film/snap.cjs`, `snap-card.cjs`, `frames.sh`, `stills.cjs` | report screenshots (local files only, network blocked), the E01-03 card screenshot with "Show all segments" opened, previs stills into frame slots, review stills |
| `film/package.json` | pinned fonts: `@fontsource/noto-serif-sc` 5.2.8 and `@fontsource/ibm-plex-mono` 5.2.7 (SIL OFL) |

Not kept: the skill's files, reports and Markdown (re-render from `plan/`), renders, screenshots, fonts, assets.

## Rebuild

```sh
git clone https://github.com/eternityspring/shuohao-skills skill && git -C skill checkout d40251d278d60b0e88c812685fb005e835334125
K=skill/skills; mkdir -p run/out run/work && cp <this folder>/plan/*.json run/out/ && cd run/out
node ../../$K/novel-outline/scripts/novel-outline.mjs render 第七盏茶-outline.json --html --lang en > outline-report.html
node ../../$K/novel-characters/scripts/novel-characters.mjs render 第七盏茶-cast.json --html --lang en > cast-report.html
node ../../$K/novel-art/scripts/novel-art.mjs render 第七盏茶-art.json --html --lang en > art-report.html
node ../../$K/novel-script/scripts/novel-script.mjs render 第七盏茶-script.json --html --lang en --outline 第七盏茶-outline.json --art 第七盏茶-art.json --cast 第七盏茶-cast.json > script-report.html
node ../../$K/novel-storyboard/scripts/novel-storyboard.mjs render 第七盏茶-storyboard.json --html --lang en --script 第七盏茶-script.json --outline 第七盏茶-outline.json --art 第七盏茶-art.json > storyboard-report.html
# assets (below) with ph_get.py; Blender 4.5.17 LTS from download.blender.org, SHA-256
# b7d09d1aa7c346fed1e56390e815dbf1589d47324734fbad9e2007fe75ca0b8d checked; background mode only
ASSETS=../assets BLENDER=blender SHEETS=../sheets_g bash render_all.sh shots      # set, master, cupsclose, door; desk needs the sheet crops
# staging report with the set picture: images/听雨楼大堂-sheet.png = shots/set.png
node ../../$K/novel-staging/scripts/novel-staging.mjs render 第七盏茶-staging.json --lang en --images images > staging-report.html
# sheet crops for desk: top 1800 px (staging 1880) of each report screenshot at 1440 px x2, gamma 2.2, contrast 1.15
bash frames.sh <scratch> frames   # then render the storyboard report again with --frames frames, snap-card.cjs … E01-03
node record-film.cjs film.mp4
node tools/preview-frame/record.mjs tools/preview-frame/configs/shuohao-short-drama.json --result film.mp4 --size 1920x1080 --crf 16 --out public/previews/shuohao-short-drama-explainer.webm
ffmpeg -i film.mp4 -an -vf "fps=30,scale=1280:720:flags=lanczos" -c:v libvpx-vp9 -crf 24 -b:v 0 -row-mt 1 -deadline good -cpu-used 1 -pix_fmt yuv420p public/previews/shuohao-short-drama.webm
ffmpeg -ss 9.3 -i film.mp4 -frames:v 1 -vf scale=1280:720:flags=lanczos -q:v 4 public/previews/shuohao-short-drama.jpg
```

## Assets (downloaded, never committed)

Fetched with `ph_get.py` from `api.polyhaven.com` / `dl.polyhaven.org` into a folder outside the repo; each file checked
against the MD5 the API publishes and by header (glTF `.bin` by declared size); glTF reference only their own `.bin`
and textures. All CC0, credited anyway. `tea_set_01` (glTF 2k) was also downloaded but not used (a Western set).
Nothing in the film is a photo; no AI-generated images.

| Asset (Poly Haven, CC0) | Used as | Files (MD5) |
|---|---|---|
| [cobblestone_street_night](https://polyhaven.com/a/cobblestone_street_night) | HDRI, 2k .hdr: dim night world light | `cobblestone_street_night_2k.hdr` 739ade89e23a42a52e1ffb051eef8dcd |
| [dark_wooden_planks](https://polyhaven.com/a/dark_wooden_planks) | texture 2k: the floor | `dark_wooden_planks_Diffuse_2k.jpg` e6ae2fe585184c16343c56b833eddbf8<br>`dark_wooden_planks_nor_gl_2k.jpg` c7b2e77045b0983cd7c9c408c0361a59<br>`dark_wooden_planks_Rough_2k.jpg` 9999def4fb6e250016bb21e2d4625a55 |
| [plastered_wall_04](https://polyhaven.com/a/plastered_wall_04) | texture 2k: walls, the street facade, the blank scrolls frame | `plastered_wall_04_Diffuse_2k.jpg` 895416a6d0f0b41c8a53a3436bed5a05<br>`plastered_wall_04_nor_gl_2k.jpg` 119d0993d303caadcfe73003db001c42<br>`plastered_wall_04_Rough_2k.jpg` f471836a79416eecb11b9863e7f79160 |
| [dark_paneled_wood](https://polyhaven.com/a/dark_paneled_wood) | texture 2k: wainscot | `dark_paneled_wood_Diffuse_2k.jpg` 60fac9e191fc31d2538ab8d6fcceead7<br>`dark_paneled_wood_nor_gl_2k.jpg` 8ed37c7519141387b7248667d9cc3995<br>`dark_paneled_wood_Rough_2k.jpg` 96c64b9a5f123a01bb9096cc3a868478 |
| [cobblestone_floor_08](https://polyhaven.com/a/cobblestone_floor_08) | texture 1k: the wet street outside door and window | `cobblestone_floor_08_Diffuse_1k.jpg` bb640125356d18e3ad8515b9d5bfccef<br>`cobblestone_floor_08_nor_gl_1k.jpg` 7a90780c7c49a1307e928d4d32c4773c<br>`cobblestone_floor_08_Rough_1k.jpg` 1471921512da4a43e94ec08c32c273f7 |
| [chinese_tea_table](https://polyhaven.com/a/chinese_tea_table) | glTF 2k: the tea table of the seven cups (and two more) | `chinese_tea_table_2k.gltf` 0776a66d0f8eb2340506de53ed4eafe8<br>`textures/chinese_tea_table_diff_2k.jpg` adb3c90c197dd4a44140b0ea89991d6a<br>`chinese_tea_table.bin` 8dcb405bff1e509e3c846278ce2f3ad9<br>`textures/chinese_tea_table_nor_gl_2k.jpg` d3f1289d154858c79915d58aad86366b<br>`textures/chinese_tea_table_arm_2k.jpg` f005012cff95323a9e6b451a8b562826 |
| [chinese_armchair](https://polyhaven.com/a/chinese_armchair) | glTF 1k: the empty chair, the guest chair, two more | `chinese_armchair_1k.gltf` ecad26c95dbf2c7e631f848711700678<br>`textures/chinese_armchair_arm_1k.jpg` ed3bece412754abf3aa2c5f6bc6aa9de<br>`textures/chinese_armchair_nor_gl_1k.jpg` ba905cf32062cf2869ec39f7adbb95b8<br>`chinese_armchair.bin` 7575b1f0e7de094e7c1cbebf610e5da0<br>`textures/chinese_armchair_diff_1k.jpg` 5ae99f09fe8a767d4ecd49c86539d46d |
| [chinese_screen_panels](https://polyhaven.com/a/chinese_screen_panels) | glTF 1k: the lattice screens | `chinese_screen_panels_1k.gltf` 757c0dbdcbb0eae54e6dfa8ea812caaa<br>`textures/chinese_screen_panels_arm_1k.jpg` 2280069ab77f92ddab27cd93098d5253<br>`textures/chinese_screen_panels_diff_1k.jpg` 5aa7494de265d99a25e0c86daa2137a5<br>`chinese_screen_panels.bin` f3ec2d7d0c14165e764e930112a31616<br>`textures/chinese_screen_panels_nor_gl_1k.jpg` 5aefa3e752c297f545890b23f1d3397d |
| [chinese_chandelier](https://polyhaven.com/a/chinese_chandelier) | glTF 1k: the lantern over the table | `chinese_chandelier_1k.gltf` c7e2ba009f318a55d56831c4c7d3adf2<br>`textures/chinese_chandelier_arm_1k.jpg` 95b8a35eade01967c372d110e07e5be1<br>`chinese_chandelier.bin` bcc8236d67568f8c8a320bf986503df3<br>`textures/chinese_chandelier_nor_gl_1k.jpg` 92945c99d1079cdece6d39c4184c1de3<br>`textures/chinese_chandelier_diff_1k.jpg` 266a8032eda876ee3e6e2ea5132b47e0 |
| [chinese_cabinet](https://polyhaven.com/a/chinese_cabinet) | glTF 1k: two tea cabinets | `chinese_cabinet_1k.gltf` d805bdf4ffa5df0e8b5bd40d2b463d4c<br>`textures/chinese_cabinet_diff_1k.jpg` 940dbb968436533fc5b5f54727c90fd0<br>`textures/chinese_cabinet_nor_gl_1k.jpg` 307d1e6c77603c15d8d21de38b791464<br>`textures/chinese_cabinet_arm_1k.jpg` dd5157ff4dd4c36359c2d912760d39a3<br>`chinese_cabinet.bin` 392eda89aa40550e7c193efd4075235a |
| [chinese_stool](https://polyhaven.com/a/chinese_stool) | glTF 1k: three stools | `chinese_stool_1k.gltf` 260547e2e492af393aedd6a6a460c3a1<br>`textures/chinese_stool_diff_1k.jpg` 10519c09d42b36c461540f3e727df211<br>`textures/chinese_stool_arm_1k.jpg` d73e325e36b12467d98283648bf98c10<br>`chinese_stool.bin` a2951579ea0f4421b754331fb748d6f2<br>`textures/chinese_stool_nor_gl_1k.jpg` 8b15a90085107867de316844cf03b3d7 |
| [chinese_console_table](https://polyhaven.com/a/chinese_console_table) | glTF 1k: the north wall console | `chinese_console_table_1k.gltf` 7afbbc2473741124afb17b8b7a92f1dd<br>`textures/chinese_console_table_arm_1k.jpg` 3aa4e460645083b231b20846b4d01df0<br>`textures/chinese_console_table_diff_1k.jpg` 1b6e339d5610bff8fd018ad8cbd7022c<br>`textures/chinese_console_table_nor_gl_1k.jpg` ae12146cca5c94fd82b9de395e46b994<br>`chinese_console_table.bin` 08e53d44d181263d5d4e731f7cd713c3 |
| [antique_ceramic_vase_01](https://polyhaven.com/a/antique_ceramic_vase_01) | glTF 1k: vase on the console | `antique_ceramic_vase_01_1k.gltf` b5a82c883c3a29b54eccd2f8400bd479<br>`textures/antique_ceramic_vase_01_nor_gl_1k.jpg` 07fef9d384b8e73d1b03604103ed0b65<br>`antique_ceramic_vase_01.bin` 0758bc04ce9826b1ae61c931aed19715<br>`textures/antique_ceramic_vase_01_diff_1k.jpg` a3de8212967f9e230364c5948e1581a5<br>`textures/antique_ceramic_vase_01_arm_1k.jpg` ca1d7269913774a351bdf10058d7f06f |
| [wooden_lantern_01](https://polyhaven.com/a/wooden_lantern_01) | glTF 1k: lantern on the counter | `wooden_lantern_01_1k.gltf` e31edca6461023e076183cb74721b0b9<br>`textures/wooden_lantern_01_nor_gl_1k.jpg` 9db1fa975880b3cf6da5e6c30853e0cf<br>`textures/wooden_lantern_01_diff_1k.jpg` 8f9f537ab312b1ec85acb1f5aaf7ad17<br>`textures/wooden_lantern_01_glass_nor_gl_1k.jpg` 38549e36957f90dc61587010c3a8ff3a<br>`textures/wooden_lantern_01_glass_arm_1k.jpg` 890c1dd6ad9c37521f9f0a0d9d08fba2<br>`textures/wooden_lantern_01_arm_1k.jpg` 87b5bdc9f3d5853caef38a00589541ae<br>`textures/wooden_lantern_01_glass_diff_1k.jpg` c1e45d48f344f86726d02c81679af6a4<br>`wooden_lantern_01.bin` 3784667126369ce5c21db3c7436409cb |
| [brass_candleholders](https://polyhaven.com/a/brass_candleholders) | glTF 1k: candleholders on the console | `brass_candleholders_1k.gltf` c813a8f9856bcab38f87da3ca8aef74d<br>`textures/brass_candleholders_03_arm_1k.jpg` 679498824b44b9745329c07a33a72445<br>`textures/brass_candleholders_03_nor_gl_1k.jpg` 93384d7e37ff13a50b4cf6ec108bc6d9<br>`textures/brass_candleholders_flame_diff_1k.jpg` e03f12b1e6cb00ebbcf72dbe68370d34<br>`textures/brass_candleholders_candles_nor_gl_1k.jpg` 5245cfc43c3e9ac52990b65d7c9e2d2f<br>`textures/brass_candleholders_candles_arm_1k.jpg` 7cfc5157dec680365b92b45ae4d1340a<br>`textures/brass_candleholders_02_arm_1k.jpg` 7f9e6b7d4e7c2f1debfbbc9a062f5dce<br>`textures/brass_candleholders_01_diff_1k.jpg` 27a666093ce421d4200c1dab13356436<br>`textures/brass_candleholders_03_diff_1k.jpg` f78d864f46a832d39c06303ca8aa5da9<br>`textures/brass_candleholders_01_nor_gl_1k.jpg` 8631362fee28487f801c851b7a9254dc<br>`textures/brass_candleholders_02_nor_gl_1k.jpg` 5747f3304a49c81ccf1191224f56f4cb<br>`textures/brass_candleholders_02_diff_1k.jpg` 8cff396b57f26ae7e54e99c5547162f3<br>`textures/brass_candleholders_candles_diff_1k.jpg` 0945ff49048efed6df37564563012a7a<br>`textures/brass_candleholders_01_arm_1k.jpg` 8c97455ce6143e39d8185d7096f8b17b<br>`brass_candleholders.bin` ea4f625bd0ef542c0026bbcf61370b71 |

Made, not downloaded: the room shell, window lattice, rain, columns, counter, shelf and jars, blank scrolls (noise
wash, no writing), the cups and the coin, the previs figures. Credit line in the film: "3D previs: Blender · assets:
Poly Haven (CC0)".
