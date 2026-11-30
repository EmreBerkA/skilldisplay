# Three.js Skills preview source: Orra 50

The scene behind `public/previews/threejs-skills.webm` (card), `threejs-skills-explainer.webm` and `threejs-skills.jpg`: a 10-second product reveal for Orra 50, an invented 50 mm f/1.2 camera lens, on a dark stage. Written with the Three.js Skills (CloudAI-X/threejs-skills at `0e181866f095b5f06d005133876e926515390d95`): fundamentals, geometry, materials, lighting, textures, postprocessing and performance. No skill files are copied here.

- `scene.html`: the page: import map to the local `three`, the two fonts, and the type lockup (HTML over the canvas).
- `scene.js`: the scene. WebGLRenderer with AgX tone mapping and PCF shadows; a studio environment made once with `PMREMGenerator.fromScene` (softbox strips in a dark room) and turned over time so the highlights travel; the lens built from lathe profiles, knurled cylinders (radius modulated around the axis) and canvas-texture engravings; a `MeshPhysicalMaterial` front element (transmission, iridescent coating, clearcoat); a nine-blade iris; one shadow-casting spot light and a warm rim light; EffectComposer: RenderPass → BokehPass (depth of field) → UnrealBloomPass (low strength, high threshold) → OutputPass → vignette and frame-seeded grain. Every state is a pure function of time: `window.renderFrame(n)` draws t = n / 30 s. Nothing runs on `requestAnimationFrame` time, so a render is frame-exact however slow it is.
- `render.mjs`: serves the folder on localhost, opens `scene.html` in headless Chromium with software WebGL (SwiftShader: `--use-angle=swiftshader --enable-unsafe-swiftshader`; the job has no GPU) at 1920×1080 and writes one PNG per frame.

## Storyboard (10 s, 300 frames)

| Time | Shot |
|---|---|
| 0–2.3 s | Macro on the rubber focus ring in the dark; the light comes up and a strip highlight slides across the ribs. Shallow focus. |
| 2.3–4.4 s | The camera rises along the barrel past the distance scale (∞ in amber) and cranes over the front lip. |
| 4.0–5.9 s | Looking down into the front element: coated glass reflects the studio strips, the iris opens from f/16 to f/1.2. |
| 5.9–8.0 s | Pull back and down to the hero three-quarter view: bronze aperture ring, long shadow on the stage. |
| 7.35–10 s | "Orra 50" sets in letter by letter, a hairline, then 50 mm · 1:1.2 · 9 blades; the camera keeps drifting. |

## npm packages

| Package | Version | Used for |
|---|---|---|
| `three` | 0.186.1 | the scene and its addons (`EffectComposer`, `RenderPass`, `BokehPass`, `UnrealBloomPass`, `ShaderPass`, `OutputPass`) |
| `@fontsource/instrument-serif` | 5.3.0 | the name (OFL) |
| `@fontsource-variable/instrument-sans` | 5.3.0 | engravings and spec line (OFL) |
| `playwright` | the pre-installed one, with its Chromium | `render.mjs` |

FFmpeg 6.1 for encoding.

## Rebuild

```sh
cd tools/preview-frame/sources/threejs-skills
npm i --no-package-lock --ignore-scripts      # node_modules stays untracked (.gitignore)
# 300 PNGs, f0000.png .. f0299.png. About 5.5 s a frame in one process; two halves in parallel took ~23 min here.
node render.mjs --out frames --from 0 --to 150 &
node render.mjs --out frames --from 150 --to 300
# studying stills only: node render.mjs --out study --only 45,150,299

# 1080p master (for the explainer and the poster)
ffmpeg -framerate 30 -i frames/f%04d.png -c:v libx264 -crf 12 -preset slow -pix_fmt yuv420p master1080.mp4
# card: result only, 1280x720 VP9, 10 s
ffmpeg -framerate 30 -i frames/f%04d.png -an -vf "scale=1280:720:flags=lanczos,format=yuv420p" \
  -c:v libvpx-vp9 -crf 26 -b:v 0 -row-mt 1 -deadline good -cpu-used 1 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 ../../../../public/previews/threejs-skills.webm
# poster: frame 285 (t = 9.5 s), the hero view with the name set
ffmpeg -i frames/f0285.png -vf scale=1280:720:flags=lanczos -q:v 3 ../../../../public/previews/threejs-skills.jpg
```

Card: 10.0 s, 1280x720, 1.7 MB at CRF 26 (CRF 22 gave 3.0 MB). Poster: 59 KB.

## Explainer

The explainer's result starts 1.2 s into the film (frame 36), so the Result window opens on the lit focus ring instead of the dark first second; the card keeps the full 10 s.

```sh
ffmpeg -framerate 30 -start_number 36 -i frames/f%04d.png -c:v libx264 -crf 12 -preset slow -pix_fmt yuv420p result_from1.2.mp4
cd ../../../..   # repo root
node tools/preview-frame/record.mjs tools/preview-frame/configs/threejs-skills.json \
  --result tools/preview-frame/sources/threejs-skills/result_from1.2.mp4 --size 1920x1080 --crf 21 \
  --master /tmp/threejs-skills-explainer.mkv --out public/previews/threejs-skills-explainer.webm
```

15.8 s, 1920x1080, 4.6 MB at CRF 21.
