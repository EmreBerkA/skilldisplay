# Stage 14, Col d'Orve (Remotion source)

The film behind `public/previews/remotion.webm` (card), `remotion-explainer.webm` and `remotion.jpg`: a 10 s broadcast result package for stage 14 of an invented stage race, Brena to Col d'Orve (186 km). Made following the Remotion skill (remotion-dev/skills `skills/remotion-best-practices` at `a3f4098a2afd0e13f6a6f8c8760e275f75457ea9`): one composition, every frame a function of `useCurrentFrame()`, `interpolate()` with `Easing.bezier()` inline on the elements, CSS `scale`/`translate` instead of `transform` strings, timing in `fps` units, local font through `@remotion/fonts`, named `<Sequence>` layers and an `Interactive.Div` so the film stays editable in Remotion Studio.

All names and numbers are invented and live in `src/data.ts` (the profile, the 14 gradients, the top five and their gaps). Change them there and the film re-renders with the new data.

| File | What it does |
|---|---|
| `src/Root.tsx`, `src/index.ts` | registers composition `Stage14`: 1920x1080, 30 fps, 300 frames |
| `src/Stage14.tsx` | the type layers (title, final climb, attack, result chart), light, grain, vignette |
| `src/Profile.tsx` | the stage profile drawn in screen space from the camera, gradient columns, riders, finish line |
| `src/camera.ts` | the camera: whole stage → final climb → last 6.6 km, zoomed in log space about a fixed point |
| `src/layout.ts` | race timing (attack, gap) and the result chart grid |
| `src/data.ts` | stage data |
| `src/theme.ts` | palette and the Archivo variable font (width and weight axes) |

Kept here: `package.json`, `tsconfig.json`, `remotion.config.ts`, `src/`. Not kept: the font file, `node_modules`, renders.
Each source file starts with `// @ts-nocheck` only because the site's `astro check` type-checks the whole repo, where Remotion is not installed; drop that line to type-check in the project.

## npm packages (exact versions)

| Package | Version |
|---|---|
| `remotion` | 4.0.547 |
| `@remotion/cli` | 4.0.547 |
| `@remotion/fonts` | 4.0.547 |
| `@remotion/paths` | 4.0.547 |
| `react`, `react-dom` | 19.2.0 |
| `@fontsource-variable/archivo` (OFL) | 5.3.0 (`files/archivo-latin-wdth-normal.woff2` → `public/fonts/`) |
| `typescript`, `@types/react` | 5.9.3, 19.2.2 (dev) |

All `remotion` and `@remotion/*` packages are on one exact version, as the skill asks.

## Rebuild and render

Copy this folder out of the repo first (the render writes `out/` and `public/fonts/` next to it), then:

```sh
npm install --ignore-scripts
mkdir -p public/fonts
cp node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2 public/fonts/
sed -i '1{/@ts-nocheck/d}' src/*.ts src/*.tsx remotion.config.ts && npx tsc -p .   # optional type check

# No --license-key: Remotion only sends its usage event when a license key is passed.
# Remotion normally downloads its own headless Chrome; here it used Playwright's.
npx remotion render Stage14 out/stage14.mp4 --codec=h264 --crf=12 --color-space=bt709 --concurrency=4 \
  --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
# 300 frames, 1920x1080, 30 fps, about 1 minute; two renders came out byte-identical
```

Preview and edit with `npx remotion studio`.

## Videos for the site

From the repo root (the explainer frame needs `npm ci` for IBM Plex):

```sh
# card: the film alone, 1280x720, two-pass VP9 CRF 12
M="scale=1280:720:flags=lanczos:in_color_matrix=bt709:in_range=tv:out_color_matrix=bt709:out_range=tv,format=yuv420p"
V="-c:v libvpx-vp9 -crf 12 -b:v 0 -row-mt 1 -tile-columns 1 -auto-alt-ref 1 -lag-in-frames 25 -g 150 -deadline good \
   -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -r 30"
ffmpeg -y -i <copy>/out/stage14.mp4 -an -vf "$M" $V -cpu-used 4 -pass 1 -f null -
ffmpeg -y -i <copy>/out/stage14.mp4 -an -vf "$M" $V -cpu-used 1 -pass 2 public/previews/remotion.webm

# poster: frame 200 (t = 6.67 s), Kesta at the line, +0:48 on the chasers
ffmpeg -y -i <copy>/out/stage14.mp4 -vf "select=eq(n\,200),scale=1280:720:flags=lanczos:in_color_matrix=bt709:in_range=tv:out_color_matrix=bt601:out_range=pc,format=yuvj420p" \
  -frames:v 1 -q:v 3 public/previews/remotion.jpg

# explainer: the result starts 0.3 s in (frame 9), so the Result window opens on the title building
ffmpeg -y -i <copy>/out/stage14.mp4 -vf "trim=start_frame=9,setpts=PTS-STARTPTS" -c:v libx264 -crf 10 -preset slow \
  -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv /tmp/result_from0.3.mp4
node tools/preview-frame/record.mjs tools/preview-frame/configs/remotion.json \
  --result /tmp/result_from0.3.mp4 --size 1920x1080 --crf 15 \
  --master /tmp/remotion-explainer.mkv --out public/previews/remotion-explainer.webm
```

Results: card 10.0 s, 1280x720, 1.5 MB; explainer 16.9 s, 1920x1080, 5.2 MB at CRF 15 (CRF 12 gave 7.1 MB, over the 6 MB budget); poster 59 KB.
