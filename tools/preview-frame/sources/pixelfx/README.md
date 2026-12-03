# pixelfx preview source: Deepcut, a geode split

The film behind `public/previews/pixelfx.webm` (card), `pixelfx-explainer.webm` and `pixelfx.jpg`: one moment from an invented pixel-art mining game, *Deepcut*, made the way the pixelfx skill (patch-gg/pixelfx at `5294518ce7c72e48b6100a744596e0acf57f2826`) makes effects. No skill files are copied here.

| File | Job |
|---|---|
| `geode-split.js` | The new effect, written with the skill's loop (`tools/new.mjs`, render, look at the contact sheet, `tools/act.mjs` strips, fix, `tools/check.mjs` until clean). A miner brings a sledgehammer down on a geode twice: the first blow cracks it and cold light leaks out of the cracks, the second splits it, the halves topple apart and show a hollow lined with crystal teeth, then crumble to dust so the one-shot ends empty. It has an `act` (wind-up, two hits with freeze and shake, recovery) for the stock character with the library's `hammer`. Goes in `src/fx/nature/`. |
| `scene.mjs` | The shot, 320 × 180 art pixels: the gallery drawn in code (rock plates, timber set, ore cart, rails), the library's `fire/torch` and `water/drip` (recoloured), the act, then the library's `pickups/gem-spin` and `pickups/collect-burst` recoloured to the geode's ramp, and a gem counter. Composited with the library's own `composite` (colour plus additive light), shaken by `act.shake`, scaled up nearest-neighbour (×4 for 1280 × 720, ×6 for 1920 × 1080) and piped to FFmpeg. |

## Storyboard (8.2 s, 246 frames at 30 fps)

| Time | Beat |
|---|---|
| 0–1.2 s | The gallery by torchlight, dust in the light, a drip from the cap; the miner waits by the stone, a glint on it. |
| 1.2–2.0 s | Wind-up over the shoulder, first blow: freeze, shake, chips and sparks; cracks open white, then glow cold and pulse. |
| 2.0–3.2 s | Second wind-up, second blow: a white flash, the geode splits, crystal shards and grit fly, dust rolls both ways, a cold light pool on the floor; he steps back. |
| 3.5–5.2 s | A gem rises out of the hollow and turns over it. |
| 5.2–6.2 s | Picked up: a collect burst, its light arcs up to the counter, which pops from 0 to 1. |
| 6.2–8.2 s | The empty halves crumble to dust; the torch and drip carry on; a short fade so the card loops. |

Palette: warm graphite rock, torch amber, one cold verdigris accent (`#04141a` → `#ffffff`, eight steps) for everything crystal. *Deepcut* and the scene are invented.

## Rebuild

```sh
git clone https://github.com/patch-gg/pixelfx && cd pixelfx && git checkout 5294518ce7c72e48b6100a744596e0acf57f2826
cp <this folder>/geode-split.js src/fx/nature/
node tools/check.mjs nature/geode-split          # ok, 0 warnings
PIXELFX=$PWD node <this folder>/scene.mjs result1080.mp4 6
PIXELFX=$PWD node <this folder>/scene.mjs result720.mp4 4
PIXELFX=$PWD node <this folder>/scene.mjs still.png 4 --still 4.3
```

No npm packages: pixelfx and this scene use only Node.js (22) built-ins. FFmpeg 6.1 for encoding. Card: `result720.mp4` → VP9 CRF 18, no rescale (keeps the pixels hard). Explainer: `tools/preview-frame/record.mjs` with `result1080.mp4`, `--size 1920x1080 --crf 12`. Poster: `result720.mp4` at 4.3 s.
