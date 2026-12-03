# Teardown preview source: Deadbeat Regulator

The machine behind `public/previews/teardown.webm` (card), `teardown-explainer.webm` and `teardown.jpg`: a weight-driven skeleton regulator clock with a Graham deadbeat escapement and a seconds pendulum, built the way the Teardown skill (elvarofficial/teardown at `a91262ac1109051e014662d42ecb0b7bc1f113b1`) builds a machine: one folder, split by job, importing the skill's kit as `teardown-kit/…`, bundled by its `sims/build.mjs` and recorded by its `sims/capture.mjs`. No skill files are copied here; the clock is invented and unbranded.

| File | Job |
|---|---|
| `kin.js` | The math, no three.js. Seconds pendulum (L = gT²/4π² = 993.6 mm, T = 2 s, ±2.2°), 1.6° lift, 30-tooth escape wheel with the pallets spanning 7.5 teeth (pivot 35.4 mm above the wheel, where the tangents meet), pallet faces as curves round the pivot, and `escapement(tau)`: lock, impulse (the tooth tip solved on the impulse face by bisection), drop. 6.000° a beat: 5.5° impulse, 0.5° drop. Going train 75/10 × 80/10 = 60:1, great wheel 96/12. |
| `clock.js` | The geometry, all from code: skeleton plates, crossed-out wheels with clock teeth, leaning Graham escape teeth, the anchor whose pallets are the same curves `kin.js` solves on, seconds ring and blued hand, pendulum, crutch, barrel and weight. `update(state)` poses it; wheels mesh by phase. |
| `stage.js` | Warm plaster wall taking a raking key light's VSM shadow, softbox studio (PMREM) for the brass, MSAA, light bloom, neutral tone mapping. |
| `console.js` | The overlay in the skill's style (fixed 1600 × 900 CSS): pendulum angle and gauge, period, escapement state chips and beat chart, going train, seconds hand, callouts with leaders, the operator's pointer. Every number comes from `kin.js`. |
| `film.js` | The tour as a pure function of t: crane from the bob up the rod to the movement, pointer opens the escapement and drops to 0.25×, one entry-pallet beat, pull back to the train at 1×. Clock time is integrated from the speed. |
| `timeline.json` | The beats in seconds (also read by the skill's still sheets). |
| `main.js` | Entry for `build.mjs`. |
| `check-contact.mjs` | 2D check of the escapement over 4 s of clock time: no tooth inside a pallet (0.2 µm, numeric) and the tip always touching outside the drop. |

## Storyboard (11 s, 330 frames at 30 fps)

| Time | Shot |
|---|---|
| 0–0.45 s | The bob swinging over its shadow, the driving weight above. Callout: pendulum bob. |
| 0.45–3.6 s | Crane up the rod past the weight (callout) to the movement, real time; the seconds hand ticks each beat. |
| 3.6 s | Pointer clicks ESCAPEMENT; the camera pushes in, the front plate and seconds ring fade back, the working pallet turns blue. |
| 4.5 s | Pointer clicks 0.25×. Callouts: entry pallet, escape wheel, exit pallet. |
| 5.9–6.9 s | One beat at quarter speed: the entry pallet releases, the tooth drives across its impulse face (IMPULSE), drops (DROP) and the exit pallet locks (LOCK). |
| 7.7–8.0 s | Pointer clicks TRAIN, then 1×; the camera pulls back to a three-quarter view of the going train. |
| 9–11 s | Callouts: escape, third, centre and great wheel; slow orbit. |

## npm packages

| Package | Version | Used for |
|---|---|---|
| `@fontsource/fraunces` | 5.3.0 | names and readouts (OFL), embedded at build time |
| the skill's own: `three` 0.186.1, `esbuild` 0.28.1, `playwright` 1.58.2, `@fontsource/jetbrains-mono` 5.3.0 | pinned in its lock file | scene, bundle, capture, labels |

FFmpeg 6.1 for encoding.

## Rebuild

```sh
# the skill at the reviewed commit, next to this folder
git clone https://github.com/elvarofficial/teardown skill && git -C skill checkout a91262ac1109051e014662d42ecb0b7bc1f113b1
(cd skill && npm ci --ignore-scripts)
cp -r tools/preview-frame/sources/teardown regulator && (cd regulator && npm i --no-package-lock --ignore-scripts)
node regulator/check-contact.mjs
node skill/sims/build.mjs ./regulator            # teardown-out/dist/regulator.html, offline
# no GPU here: SwiftShader, about 2.4 s a frame per process; three chunks in parallel, then concatenated
node skill/sims/capture.mjs regulator --size 1600x900 --dpr 1.2 --fps 30 --crf 10 --from 0 --to 3.7 --out p1.mp4
node skill/sims/capture.mjs regulator --size 1600x900 --dpr 1.2 --fps 30 --crf 10 --from 3.7 --to 7.4 --out p2.mp4
node skill/sims/capture.mjs regulator --size 1600x900 --dpr 1.2 --fps 30 --crf 10 --from 7.4 --to 11 --out p3.mp4
ffmpeg -f concat -safe 0 -i list.txt -c copy regulator.mp4   # 1920x1080 master
# review sheets: node skill/sheet.mjs --video regulator.mp4 --every 0.5 --cols 6 --rows 4
```

Set `CHROMIUM` to the Chromium binary if Playwright's own is not installed. Then encode as in `tools/preview-frame/README.md`: card = the whole film (VP9 CRF 31, 1280×720, 1.9 MB); poster = the frame at 6.3 s (impulse on the entry pallet); explainer = `record.mjs configs/teardown.json --result clip.mp4 --size 1920x1080 --crf 20`, with `clip.mp4` cut from 0.4 s for 10.2 s (`ffmpeg -ss 0.4 -i regulator.mp4 -t 10.2 -crf 8 …`) so it fits 6 MB at CRF 20.
