# Archify preview source: Mount Tolva

The result film for the Archify card and explainer, made with the skill itself at the reviewed commit
(`tt-a1i/archify` `3dccf81688933b5a019b2487c806ccf2c54e840b`, skill folder `archify/`, v3.3.4).
Everything here is our own demo input; nothing from the skill is copied.

- `network.architecture.json`: Archify architecture candidate, the monitoring network of an invented volcano (Mount Tolva, observatory in Varden). Editorial preset, hand-placed grid.
- `alert.lifecycle.json`: Archify lifecycle candidate, the aviation colour code (Green, Yellow, Orange, Red) with its up and down transitions.
- `tolva.story.json`: the story choreography over both views (3 steps, 11.2 s): sensors enter and the waveform trace reaches the observatory; camera pushes along detector, locator and duty volcanologist with a 4 → 186 events-per-hour metric; the alert-level node morphs into "Orange" in the colour-code view while the trace climbs Green → Yellow → Orange.

## Render

```sh
export ARCHIFY_UPDATE_CHECK_DISABLED=1 ARCHIFY_CHROME=/path/to/chromium ARCHIFY_CHROME_NO_SANDBOX=1
A=/path/to/archify/bin/archify.mjs
node $A finalize architecture network.architecture.json network.html --quality showcase
node $A finalize lifecycle alert.lifecycle.json alert.html --quality showcase
node $A story video tolva.story.json tolva.webm --fps 30 --theme dark   # 1920x1080 VP9
```

Then, from the repo root: the explainer with `tools/preview-frame/record.mjs tools/preview-frame/configs/archify.json --result tolva.webm --size 1920x1080 --crf 12`, the card and poster with the ffmpeg lines in `tools/preview-frame/README.md` (card CRF 26, poster at 5.4 s).
