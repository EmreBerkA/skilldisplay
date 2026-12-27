# Drama Skills preview: Cast at Dawn

Source of the Drama Skills preview (`public/previews/drama-skills.webm`, `drama-skills-explainer.webm`,
`drama-skills.jpg`). No renders, fonts, images or downloaded assets are kept here; everything below fetches or
rebuilds them.

- **Signature feature:** an idea or a novel in, a short drama planned out: script, look (visual settings),
  storyboard with first-frame prompts, video prompts, and a local dashboard that shows the project.
- **Brief given to the skill:** "Turn my idea into a short drama: in 1887 a bellfounder's daughter casts the village
  bell alone before dawn." (story, names and places invented: Mara and Aldous Penn, Harrow's Reach, Lowmere.)
- **Subject:** bell founding, a period drama (no bell, foundry or period-drama subject before on the site).

## The plan (the skill's run, free path only)

Drama Skills at `14bc7302948990ceb1fcde4f7ae6b7c9cee6d9fa`, cloned into a sandbox folder (not `~/.claude`).
System Python 3.13 (standard library only), every script run with `python3 -I`. No key of any kind;
`short-drama-produce` and adapter commands were not run; the optional Remotion overlay was not installed. The
suite has no telemetry.

```sh
S=<clone>/skills/short-drama/scripts
python3 -I $S/project_tool.py init ws/cast-at-dawn --title "Cast at Dawn" --language en --prompt-language en \
  --aspect-ratio 16:9 --episode-count 1 --target-seconds 60
python3 -I $S/project_tool.py configure ws/cast-at-dawn --json '{"pacing":…,"visual_direction":…,"rhythm_profile":{"form":"实拍","first_hook_seconds":4}}'
python3 -I $S/project_tool.py scaffold-episode ws/cast-at-dawn EP001      # empty five-document skeleton
# the documents were then written following the develop, write, assets, image-prompts, storyboard and
# video-prompts skills (SKILL.md and references read as data); they are kept in project/
python3 -I $S/creator_markdown_check.py ws/cast-at-dawn/剧集/EP001        # OK: 剧集/EP001
python3 -I $S/dashboard_server.py --workspace ws/cast-at-dawn --port 0 --detach   # 127.0.0.1 only, own token
python3 -I $S/dashboard_server.py --workspace ws/cast-at-dawn --stop
```

`project/` holds the documents of this run (our own writing, not the skill's files): `creative-brief.md`, and for
EP001 `剧本.md` (script, 4 scenes), `视觉设定.md` (look: 2 people, 1 costume, 3 places, 3 props), `图片提示词.md`
(4 boards), `分镜.md` (10 shots, 52 s, first-frame prompts) and `视频提示词.md` (10 motions and a music cue). The
field names and file names are the suite's fixed Chinese ones; the story and prompts are English. The dashboard
(dark theme) was captured with Playwright at 1600x900, device scale 2 (`#/EP001/board` with SHOT-EP001-002 open).

## The film

1. `scene.py`: illustrations of three planned shots (SHOT-EP001-001 tower in the storm, -002 the crack, -007 the
   pour), rendered in Blender 4.5.17 LTS (download.blender.org, SHA-256 `b7d09d1a…ca0b8d` checked against
   `blender-4.5.17.sha256`), only as
   `blender -b --disable-autoexec --factory-startup --python scene.py -- <assets> <shot> <a|b> <out.png> <samples> 2200 1238`.
   Variants: tower a/b (dark, lightning-lit), crack a/b (before and after the crack). The tower, bell, crucible,
   mould and stream are modelled in the script; Cycles, 64-96 samples, denoised, AgX, fog glow. These are
   illustrations of the plan, labelled "Blender illustration of the plan" in the film; the skill writes the plan,
   not the pictures.
2. `film.html`: 10.5 s at 1920x1080, every frame a function of its number. 0-2.85 s script (SC001 heading and
   line over the tower, rain, lightning); 2.55-5.55 s storyboard (SHOT-EP001-002, first-frame prompt, the crack
   runs up on the strike); 5.25-8.25 s video prompt (MOTION-EP001-007 over the pour, sparks); 7.95-10.5 s the
   skill's dashboard. Words on screen are taken from the documents, shortened with "…". Fonts:
   `@fontsource/im-fell-english@5.3.0` (OFL, npm, `--ignore-scripts --save-exact`, `package.json` here) and IBM
   Plex Mono from the repo's `@fontsource/ibm-plex-mono` (copied into `fonts/` for the render).
3. `record.mjs`: screenshots each frame with Playwright's Chromium from a local server
   (`python3 -m http.server 8765 --bind 127.0.0.1`) into a lossless FFV1 master. Spark sources:
   `CUP='[1160,781]' LIP='[980,365]'`.
4. `ph_get.py`: fetches the Poly Haven assets through the public API with curl, checks MD5 and file header.

Encodes: card = master 0-10.5 s, 1280x720, VP9 CRF 24 two-pass (2.2 MB); poster = 7.3 s (the pour); explainer =
`tools/preview-frame/record.mjs` with `configs/drama-skills.json`, the master as `--result`, `--size 1920x1080`, CRF 20 (5.3 MB; grain kept subtle so CRF 20 fits).

## Assets (CC0, Poly Haven; fetched with curl into a folder outside the repo, MD5 and file header checked; not committed)

| Asset | Author | Files (2k unless noted) and MD5 |
|---|---|---|
| Kloofendal Overcast (Pure Sky) HDRI, https://polyhaven.com/a/kloofendal_overcast_puresky | Greg Zaal | `kloofendal_overcast_puresky_4k.hdr` `6678d8e9a87f9b8cdfc4fc4038591d59` |
| Rustic Stone Wall, https://polyhaven.com/a/rustic_stone_wall | Dimitrios Savva | diff `c4975d0dbac510e746710050fcc8c955`, nor_gl `31c42224b560df2ef4db780686fb15ce`, rough `08b54fde78923b0960c60d2a2d47d482` |
| Roof Slates 02, https://polyhaven.com/a/roof_slates_02 | Rob Tuytel | diff `2bd2c8593d8cbaea04878203be4bc7ad`, nor_gl `1256041f95f300753b867934324c7b91`, rough `925f6de5f84f351c8d061086a278c005` |
| Withered Grass, https://polyhaven.com/a/withered_grass | Charlotte Baglioni | diff `503d5c7262c46351e5b0acdcc90dd30b`, nor_gl `dd239e55b44c9b9bb0e9f1e145bf3a22`, rough `5c065d1438f6d74ec9c67bf8051430fd` |
| Green Metal Rust (the patina), https://polyhaven.com/a/green_metal_rust | Rob Tuytel | diff `fed1afb0e3b6f5a5710cee229fd54897`, nor_gl `379dfb43f495a44569674717e974b920`, rough `eb6e02797c6edc1d99683ccc145e3521` |
| Medieval Wood, https://polyhaven.com/a/medieval_wood | Rob Tuytel | diff `81a7282eec920b55d045f5200a5a2bb5`, nor_gl `ee7c8fc47d1fea91797d3eb19bddbe46`, rough `2a565dfb799bbc26e01252cbcc96f4b3` |
| Damp Sand, https://polyhaven.com/a/damp_sand | eye-candy.xyz | diff `26f2e5edf4411da9f8c25baff39ad05d`, nor_gl `c81e38bd76624498f7f9f7758923090b`, rough `509150c8c375a8b409dd1661d5f9090c` |
| Dark Planks, https://polyhaven.com/a/dark_planks | Rob Tuytel | diff `009fe546ba9c27102552a6ce225fc83e`, nor_gl `14a6b692bc231baeb817f0ce9114335d`, rough `e42921553acc64d0bc30df92f4cc449a` |
| Vintage Oil Lamp (glTF), https://polyhaven.com/a/vintage_oil_lamp | Monsta3D | `.gltf` `0c6e5be1ae83ea8e9c3ecf50743b77ce`, `.bin` `b43f17a0f09d6c14d45eb1099eb1077f`, textures as listed in the glTF (MD5 checked) |
| Wooden Bucket 01 (glTF), https://polyhaven.com/a/wooden_bucket_01 | James Ray Cock | `.gltf` `52a2fe64f09c9480facc0631e121eaef`, `.bin` `a93114e5fadd149de908464de7b42550`, textures as listed |
| Sledgehammer 01 (glTF; in the pour scene, hidden by the mould), https://polyhaven.com/a/sledgehammer_01 | Dylan Guzman | `.gltf` `573187e3fe9c62d39bb8c4b68939fef9`, `.bin` `2194707d7c8362e9b212684204241e8f`, textures as listed |

No photos and no AI images. Rain, lightning timing, sparks and grain are drawn in `film.html`.
