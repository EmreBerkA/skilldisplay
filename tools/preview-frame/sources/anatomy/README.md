# Anatomy preview source: Lavender still and Florentine flask

The figure behind `public/previews/anatomy.webm` (card), `anatomy-explainer.webm` and `anatomy.jpg`: a live isometric figure of a wood-fired lavender still and its Florentine separating flask, built the way the Anatomy skill (wheresryan22/anatomy at `1482e8469b0a9e0d8cc18ea2740a01423d29ae80`) builds a framework-free figure: a Node build script that imports the skill's kit (`kit/iso-kit.mjs`, `lathe.mjs`, `tube.mjs`, `audit.mjs`, `gl.mjs`) and writes one standalone HTML page with the kit inlined by `scripts/inline-kit.mjs`. No skill files are copied here; the page itself (`still.html`) is not kept because it inlines the kit.

| File | Job |
|---|---|
| `model.mjs` | The truth, as a small pure module. 6 kg fresh lavender at 0.9 % yield, oil 0.885 g/ml: 61 ml if the run went on for ever, arriving with a 20-minute time constant after an 18-minute heat-up; 45 ml/min of distillate. The separator's hydrostatics: the side arm is open at the top, so ρw · arm = ρw · interface + ρo · oil, and the oil column in the 3 cm neck (7.07 cm²) grows downward, the interface dropping 0.885 of the oil's thickness while the top rises 0.115. Jar level, boiler and cooling-water temperatures. |
| `build.mjs` | The figure: deck on feet with ruler strip and label plate; firebox with an open door, recessed opening and rivets; flue; copper boiler, bolted flanges, charge column, elliptical helmet; sight glass; two face-up dial thermometers; swan neck with flanges and bands; worm tub on three legs with ports and hoses to an inlet block and a drain grate; the glass flask on its riser with graduated neck (one mark per 5 ml at the interface), funnel, inlet tube, side arm (water-filled up to its bend) and drip tips; lab stand with a jaw behind the neck; hydrosol jar. 118 drawn items, 61 recorded solids, 7 routed tubes. Every curved body has an analytic profile (cosine shoulders, an ellipse dome). Painter's order is settled by the kit's `A.settle`; `--audit` ends `audit passed` (two crowding pairs allowed by name, both lines landing on a port or gland that stands on the tub). |
| `live.js` | The page's live code: a WebGL fire seen through the firebox door (flame sheet over an ember bed on the grate plane, firelight on the deck, masked to the opening in the face plane), the oil and neck-water cylinders, jar level, sight-glass level and needles rebuilt from `model.mjs`, rising oil beads, drips at both tips, the readout. Hover scrubs the run; an idle tour loops; reduced motion holds minute 48. `window.__film(t)` poses everything as a pure function of film time, including the camera (a viewBox crop on both SVGs and the same crop passed to the shader as `uOrigin`/`uK`, so zooms stay vector-sharp). |
| `film.cjs` | Frame capture: opens `still.html?film` at 1920×1080 in headless Chromium (SwiftShader WebGL) and screenshots `__film(t)` frame by frame. |

## Storyboard (10.6 s, 318 frames at 30 fps)

| Time | Shot | Run (minutes, from `runMinute`) |
|---|---|---|
| 0–2.2 s | The whole still, a slow creep in; the fire takes, the boiler dial climbs | 0 → 18 by 2.4 s (heat-up) |
| 2.2–4.3 s | Push right along the swan neck to the worm tub; first drops at the spout | 18 → 27 by 4.4 s |
| 4.3–5.6 s | Push in to the flask | 27 → 62 from 4.4 to 8.6 s |
| 5.6–8.4 s | Close on the neck: oil beads rise, the gold column grows downward, water leaves through the arm | |
| 8.4–10.2 s, hold to 10.6 s | Pull back to the whole still | 62 → 80 by 10.4 s |

## Rebuild

```sh
git clone https://github.com/wheresryan22/anatomy anatomy && git -C anatomy checkout 1482e8469b0a9e0d8cc18ea2740a01423d29ae80
cp -r tools/preview-frame/sources/anatomy still
ANATOMY=$PWD/anatomy PLEX_MONO=node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2 node still/build.mjs --audit
node anatomy/scripts/lines.mjs still/still.html       # line ends: 0
mkdir frames && node still/film.cjs $PWD/still/still.html $PWD/frames --all 30 0 10.6
ffmpeg -framerate 30 -i frames/f%04d.png -c:v libx264 -crf 4 -preset slow -pix_fmt yuv420p master.mp4   # no colour tags: a bt709 transfer tag makes Chrome darken the frames in record.mjs
```

No npm packages beyond the repo's own (`@fontsource/ibm-plex-mono` for the card's type, embedded at build time) and the Playwright/Chromium the sandbox provides; the skill itself has no dependencies. Then encode as in `tools/preview-frame/README.md`: card = all 318 frames (VP9 CRF 16, 1280×720, 1.35 MB); poster = frame 312 (the whole still at minute 80); explainer = `record.mjs configs/anatomy.json --result master.mp4 --size 1920x1080 --crf 12` (17.6 s, 3.1 MB).

Not built: the light theme and a printable sheet (the film uses the dark page only).
