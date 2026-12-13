# Anidoodle preview source: Kite day on the dunes

The result film of the Anidoodle preview: a 16:9 ukiyo-e woodblock print of kites over a dune
coast that pulls itself block by block (13 blocks, keyblock first, bokashi last), then catches the
wind for six seconds. Drawn entirely in code with the skill's woodblock kit, scored in code with
its music engine. Made by the nightly preview job on 2026-12-13.

## Files (ours, written for this preview)

- `kites.ts`: the film module (`src/canvas-core/kites.ts` in an Anidoodle project): the geometry,
  the 13 blocks, the pulls, the wind.
- `kiteDay.ts`: the score (`src/canvas-core/music/pieces/kiteDay.ts`): six bars of 4/4 at 120 bpm.
- `BRIEF.md`: the brief the skill asks for before drawing.

Both start with a `// @ts-nocheck` line added here so this repo's `astro check` skips them (their
imports only resolve inside an Anidoodle project); it changes nothing when they run.

Nothing from the skill itself is copied here. The film imports the skill's engine
(`core`, `film`, `woodcutKit`, `music/render`, `music/compose`, `music/plan`), which a scaffolded
project provides.

## Render again

Anidoodle at the reviewed commit `4ae27d2c281fcfd01bce87ab13dc5ad4df81a795`
(https://github.com/alexgreensh/anidoodle), Node 22, FFmpeg, a Playwright Chromium:

```sh
git clone https://github.com/alexgreensh/anidoodle && cd anidoodle && git checkout 4ae27d2c281fcfd01bce87ab13dc5ad4df81a795
node skills/anidoodle/engine/tools/scaffold.mjs ../art --film kites --format 16x9 --duration 12 --bpm 90
cd ../art && npm ci --ignore-scripts          # the skill's lock file; esbuild works without its install script
cp <this folder>/kites.ts src/canvas-core/kites.ts
mkdir -p src/canvas-core/music/pieces && cp <this folder>/kiteDay.ts src/canvas-core/music/pieces/kiteDay.ts
node tools/music.mjs check src/canvas-core/music/pieces/kiteDay.ts#kiteDayScore --payoff 6   # CHECK PASS
node tools/render.mjs kites --out out/kites.mp4     # with the score, for listening
node tools/render.mjs kites --out out/kites.apng    # lossless picture, the preview's master
node tools/gate.mjs kites                           # GATE: PASS 15/15
node tools/verify-export.mjs out/kites.mp4          # VERIFY-EXPORT: PASS 9/9
ffmpeg -r 30 -i out/kites.apng -c:v ffv1 -pix_fmt yuv444p result.mkv
```

The scaffold's `--bpm 90` is overwritten: the film module sets 120 bpm itself. Then, from the
skilldisplay repo root:

```sh
node tools/preview-frame/record.mjs tools/preview-frame/configs/anidoodle.json \
  --result result.mkv --size 1920x1080 --crf 18 --out public/previews/anidoodle-explainer.webm
ffmpeg -i result.mkv -an -vf "fps=30,scale=1280:720:flags=lanczos" -c:v libvpx-vp9 -crf 30 -b:v 0 \
  -row-mt 1 -deadline good -cpu-used 1 -pix_fmt yuv420p public/previews/anidoodle.webm
ffmpeg -ss 11.2 -i result.mkv -frames:v 1 -vf scale=1280:720:flags=lanczos -q:v 4 public/previews/anidoodle.jpg
```

The explainer is CRF 18 (5.82 MB; CRF 16 was 6.32 MB) because the plank grain and washi fibres
of the print take the 6 MB budget; it is checked at 100 % for blocking.

## Not used

The optional real-instrument sound pack (373 MB) was not downloaded: the score plays the skill's
code-built instruments. No narration, no voice service, no Figma import, no outside images. The
videos carry no audio, so the score is only heard in `out/kites.mp4`; nobody has listened to it,
its checks are measurements only.

Fonts in the explainer frame: IBM Plex Sans and Mono (OFL, from npm). No photos.
