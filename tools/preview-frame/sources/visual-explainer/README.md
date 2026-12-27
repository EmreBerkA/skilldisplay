# Only the right key opens (Visual Explainer source)

The source behind `public/previews/visual-explainer.webm` (card), `visual-explainer-explainer.webm` and
`visual-explainer.jpg`: one interactive page that explains a pin tumbler lock.

Made with nicobailon/visual-explainer at `916b21212eac7ed002d00ef5dd12695099775521`, used unchanged from a sandbox clone.

Brief: "Explain how a lock knows the right key."

Idea: the headline is missing its last word. The word sits on the lock's five pins, cut in two where each pin splits,
so it reads O P E N S in one line only when the right key is in. Then light runs along the line, the key turns, and
the page itself opens along that line onto all 100,000 possible keys.

v2 (2026-12-27): same story, beats and timing; the lock and both keys are redrawn. They are now modelled in Blender as a
real half-section (housing with five drilled and capped chambers, plug with keyway and ward, retaining clip, tailpiece,
turned steel drivers, bronze key pins cut to the key's depths, wound springs, keys with a milled bitting, two grooves and
a sunk bow) and rendered part by part. The page moves those parts itself, so it stays interactive.

| Path | What it is |
|---|---|
| `lock-knows-its-key.src.html` | the page source, on the skill's kit (editorial register, stepper, figures, captions) |
| `model.py` | the lock and keys as Blender geometry, materials and light; renders every moving part as its own transparent picture |
| `masks.mjs` | draws the pin letters and key numbers that `model.py` engraves |
| `pack.mjs` | turns the renders into WebP and lays the spring's 37 heights in one strip |
| `lock.js` | the movement: pins that ride the real edge of the key and fall back with weight, springs, contact shadows, light, the rendered quarter turn, the opening, and the field of keys |
| `glyphs.mjs` | reads the letter and digit outlines from the font file, so letters can be cut in two like metal |
| `build.mjs` | puts the script and the parts into the page and runs the skill's own `kit/render.mjs` |
| `film.mjs` | records the built page frame by frame on a paused clock, clicking the page's own buttons |

The drawing is not to scale. 100,000 is 10 depths to the power of 5 cuts; real makers leave some combinations out.
Each key in the field is drawn from its own number, 00000 to 99999. The lit one is 43690, the key from the lock.

## Pictures and fonts

No photos, downloaded models, textures or HDRIs: the lock and keys are our own model and materials, rendered in Blender
4.5.17 LTS (download.blender.org, SHA-256 `b7d09d1aa7c346fed1e56390e815dbf1589d47324734fbad9e2007fe75ca0b8d`, checked against
`blender-4.5.17.sha256`). It is a render, not a photograph of a lock. The rest is SVG and canvas drawn in code.
Fonts from Google Fonts, all SIL OFL 1.1: Rokkitt (headline, pin letters), Instrument Sans and JetBrains Mono (from the kit).

## Rebuild (in a sandbox folder, not in this repo)

1. Clone the skill at the commit above. For its visual check, put `playwright-core` 1.63.0 in
   `plugins/visual-explainer/node_modules` (the page also builds without it).
2. Copy this folder to a scratch folder and fetch Rokkitt 800 beside it as `rokkitt-800.ttf`:
   `https://fonts.gstatic.com/s/rokkitt/v39/qFdb35qfgYFjGy5hukqqhw5XeRgdi1pycJDL.ttf`
   (SHA-256 `51fe333bedf9099a4204f3cf8f64080abcea9aca48eeac6334f441ae3f88f28c`)
3. `node masks.mjs`, then
   `blender -b --disable-autoexec --factory-startup -P model.py -- r right,wrong,pins,springs,plug,housing 40 1.5` and
   `blender -b --disable-autoexec --factory-startup -P model.py -- r turn:0:1 12 1.5` (the 31 frames of the quarter turn)
4. `node pack.mjs r`, then `node build.mjs <clone>/plugins/visual-explainer` writes `out/lock-knows-its-key.html`
5. `node film.mjs out/lock-knows-its-key.html frames 1.5 0-359`, join the frames into a lossless RGB clip at 30 fps,
   then encode as `docs/preview-protocol.md` and `tools/preview-frame/README.md` say, but with `-g 600 -arnr-maxframes 15
   -arnr-strength 6` (both videos CRF 20): a forced keyframe on the field of keys alone would cost over 1 MB
