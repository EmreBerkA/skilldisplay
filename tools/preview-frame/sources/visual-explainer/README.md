# Only the right key opens (Visual Explainer source)

The source behind `public/previews/visual-explainer.webm` (card), `visual-explainer-explainer.webm` and
`visual-explainer.jpg`: one interactive page that explains a pin tumbler lock.

Made with nicobailon/visual-explainer at `916b21212eac7ed002d00ef5dd12695099775521`, used unchanged from a sandbox clone.

Brief: "Explain how a lock knows the right key."

Idea: the headline is missing its last word. The word sits on the lock's five pins, cut in two where each pin splits,
so it reads O P E N S in one line only when the right key is in. Then light runs along the line, the key turns, and
the page itself opens along that line onto all 100,000 possible keys.

| Path | What it is |
|---|---|
| `lock-knows-its-key.src.html` | the page source, on the skill's kit (editorial register, stepper, figures, captions) |
| `lock.js` | the lock: key shapes from their five-digit codes, pins that ride the real edge of the key, springs, light, the opening, and the field of keys |
| `glyphs.mjs` | reads the letter and digit outlines from the font file, so letters can be cut in two like metal |
| `build.mjs` | puts the script into the page and runs the skill's own `kit/render.mjs` |
| `film.mjs` | records the built page frame by frame on a paused clock, clicking the page's own buttons |

The drawing is not to scale. 100,000 is 10 depths to the power of 5 cuts; real makers leave some combinations out.
Each key in the field is drawn from its own number, 00000 to 99999. The lit one is 43690, the key from the lock.

## Pictures and fonts

No photos, 3D models or downloaded textures: everything is SVG and canvas drawn in code, not a photograph of a lock.
Fonts from Google Fonts, all SIL OFL 1.1: Rokkitt (headline, pin letters), Instrument Sans and JetBrains Mono (from the kit).

## Rebuild (in a sandbox folder, not in this repo)

1. Clone the skill at the commit above. For its visual check, put `playwright-core` 1.63.0 in
   `plugins/visual-explainer/node_modules` (the page also builds without it).
2. Copy this folder to a scratch folder and fetch Rokkitt 800 beside it as `rokkitt-800.ttf`:
   `https://fonts.gstatic.com/s/rokkitt/v39/qFdb35qfgYFjGy5hukqqhw5XeRgdi1pycJDL.ttf`
   (SHA-256 `51fe333bedf9099a4204f3cf8f64080abcea9aca48eeac6334f441ae3f88f28c`)
3. `node build.mjs <clone>/plugins/visual-explainer` writes `out/lock-knows-its-key.html`
4. `node film.mjs out/lock-knows-its-key.html frames 1.5 0-359`, join the frames into a lossless RGB clip at 30 fps,
   then encode as `docs/preview-protocol.md` and `tools/preview-frame/README.md` say
