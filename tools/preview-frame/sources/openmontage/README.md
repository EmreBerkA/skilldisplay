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

- Card: `final.mp4` → 1280×720 VP9 (CRF 14, two-pass settings as in the README of the frame).
- Poster: frame at 11.1 s (title on the map).
- Explainer: `record.mjs configs/openmontage.json --result final.mp4 --size 1920x1080 --crf 10`.
