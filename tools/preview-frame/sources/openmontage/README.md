# OpenMontage preview source: The Waggle Dance

The result film for the OpenMontage preview: a 12-second narrated explainer on how a
honeybee's waggle dance tells the hive where the flowers are. Made with OpenMontage at
commit `2e003e65fa99a0f329478a2c1cdcf26bc481933a`, `animated-explainer` pipeline,
Remotion runtime, atelier (hand-authored) composition mode.

## Files

- `art-direction.md`: taste profile, palette, type, motion, signature device and the four
  scenes, written before the composition (OpenMontage's atelier rule).
- `Composition.tsx`, `Root.tsx`, `index.tsx`: the composition (`// @ts-nocheck` on top only for the site's type check). Every frame is a pure
  function of time; no stock OpenMontage scene components are imported.
- `artifacts/narration_segments.json`: the four narration lines and their measured lengths.
- `artifacts/props.json`: the props the render reads (line start times, durations, audio).
- `artifacts/edit_decisions.json`: what was passed to `video_compose`.
- `scripts/narrate.py`: makes the narration through `tts_selector` (Piper, free, local).
- `scripts/render.py`: renders through `video_compose` (`operation: render`, atelier path).

Not kept: the narration WAVs (regenerate with `narrate.py`), renders, fonts, node_modules.

## Rebuild

In an OpenMontage checkout at the commit above, after `make setup`:

1. `python -c "from lib.checkpoint import init_project; init_project('waggle-dance', title='The Waggle Dance', pipeline_type='animated-explainer')"`
   and `python scripts/scaffold_atelier_project.py waggle-dance --composition-id WaggleDance`.
2. Copy these files over `projects/waggle-dance/` (same layout).
3. Voice: `pip install piper-tts==1.3.0` and put `en-us-ryan-high.onnx` (+ `.onnx.json`) in
   `~/.piper/models/`. In the sandbox it came from the `voice-en-us-ryan-high.tar.gz` asset of
   the rhasspy/piper GitHub release `v0.0.2` (Hugging Face was not reachable). Run
   `PYTHONPATH=. python ../path/to/scripts/narrate.py` from the checkout root, then copy
   `assets/audio/s*.wav` to `projects/waggle-dance/public/`.
4. Fonts into `projects/waggle-dance/public/` from npm: `@fontsource/instrument-serif@5.3.0`
   (`instrument-serif-latin-400-normal.woff2`, `-400-italic.woff2`) and
   `@fontsource/atkinson-hyperlegible-next@5.3.0` (`…-latin-400-normal.woff2`, `…-600-normal.woff2`).
5. `REMOTION_DISABLE_TELEMETRY=1 PYTHONPATH=. python scripts/render.py` (edit the browser path in
   it if Chromium lives elsewhere). Output: `projects/waggle-dance/renders/final.mp4`, 1920×1080,
   30 fps, 11.6 s, with narration.

## Preview files

The preview is rendered from the same composition and props, but as lossless PNG frames
(Remotion's default render takes JPEG frames at quality 80 and then H.264 4:2:0, which
softened the type and thin lines). Remotion command, as `video_compose` builds it for the
atelier path, from `remotion-composer/` with the project staged at `projects/waggle-dance/`:

```sh
REMOTION_DISABLE_TELEMETRY=1 npx remotion render projects/waggle-dance/index.tsx WaggleDance /tmp/om-frames \
  --sequence --image-format=png --props=$PWD/projects/waggle-dance/artifacts/props.json \
  --public-dir=$PWD/projects/waggle-dance/public --concurrency=2 --browser-executable=<chromium headless shell>
ffmpeg -framerate 30 -i /tmp/om-frames/element-%03d.png -c:v libx264rgb -qp 0 -preset veryfast final.mkv   # lossless master
```

The frames depend only on `props.json` (line starts and measured durations), not on the audio,
so for a video-only re-render silent WAVs of the same lengths (2.357, 2.891, 2.415, 1.347 s)
can stand in for `s1.wav`…`s4.wav`; the preview has no sound anyway.

- Card: `final.mkv` → 1280×720, two-pass VP9 with the HyperFrames tuning (as in the GSAP Skills
  README: lanczos, alt-ref, lag 25, g 150, BT.709), **CRF 6**: 1.9 MB.
- Poster: frame at 11.1 s (title on the map), kept from v1.
- Explainer: `record.mjs configs/openmontage.json --result final.mkv --size 1920x1080 --crf 8`
  (two-pass VP9, same tuning): 17.8 s, 4.0 MB.

## v2 (2026-12-02): sharper encode

- **Cause.** The render went through JPEG frames (quality 80) and an H.264 CRF 12 4:2:0 file
  before the preview encode, so edges of the serif type, the 1 px ruler and the waggle trace were
  already soft and ringing; the VP9 encode (card CRF 14, explainer CRF 10) then spent its bits on
  that JPEG noise.
- **Fix.** PNG frames into a lossless master, then card CRF 14 -> 6 and explainer CRF 10 -> 8,
  both two-pass. Nothing in the composition changed.
- **Result** (SSIM, Y, against the lossless master): explainer whole film 0.9958 -> 0.9986,
  chart and numbers crop in the result part 0.9919 -> 0.9977; card whole 0.9958 -> 0.9982,
  chart crop 0.9951 -> 0.9980. Card 1.9 -> 1.9 MB, explainer 5.3 -> 4.0 MB (the clean source
  compresses better).
