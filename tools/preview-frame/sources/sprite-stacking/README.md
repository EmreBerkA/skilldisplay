# Sprite Stacking preview source: the snowplough tram

The film behind `public/previews/sprite-stacking.webm` (card), `sprite-stacking-explainer.webm` and `sprite-stacking.jpg`, made with the sprite-stacking skill (danielwh2/sprite-stacking at `d375859b6950fd9b33c91dbf69a991bbf1e4a784`). No skill files are copied here. The tram and the town are invented; every drawing is made by the scripts below, with no downloaded models, photos or generated images.

| File | Job |
|---|---|
| `art.py` | Colour ramps, a small pixel canvas, the 1 px outline, and the four-view sheet (TOP, SIDE, FRONT, BACK on white, as the skill asks). |
| `tram.py` | The tram, drawn pixel by pixel in four flat views. |
| `props.py` | The town in the same way: four houses, a clock tower, four trees, a lamp, a snowman. The skill's `views_to_slices.py` carves each sheet. |
| `pack.py` | Slice strips, normals and lit pixels as raw buffers. Also builds the ground, the turning deck and the wire poles directly as slices: these are not carved from views. |
| `engine.mjs` | The skill's `runtime.js` draws every stack into one depth buffer. This file lights it: moonlight and lamps with shadows, the headlamp beam, bloom. |
| `scenes.mjs`, `film.mjs` | The three scenes and the cut, rendered at 640 x 360 art pixels on four workers. |
| `label.cjs`, `labels.json`, `build.sh` | Captions as pixel masks; the build steps in order. |

The scene lighting, snow and camera are ours. The shapes, slices, normals and rasteriser are the skill's.

## Storyboard (card, 12 s)

| Time | Beat |
|---|---|
| 0-2.0 s | The effect: the finished tram turns on a railway turntable in the snow, its headlamp sweeping the yard. |
| 2.0-3.7 s | "Four flat pixel drawings": top, side, front, back. |
| 3.7-6.3 s | "cut into 62 slices": a line climbs the drawings and each slice flies out to the stack, which then drops shut. |
| 6.3-8.4 s | "stacked into a sprite you can spin": it lands, the lights come on, it turns. |
| 8.4-12 s | A town where every object is a slice stack; the tram ploughs its loop as the camera orbits. |

In the exploded stack the slices are spread in groups of six, so the paint stays readable. The explainer uses the same scenes without the opening.

## Rebuild

```sh
git clone https://github.com/danielwh2/sprite-stacking && git -C sprite-stacking checkout d375859b6950fd9b33c91dbf69a991bbf1e4a784
python3 -m venv venv && venv/bin/pip install --only-binary :all: pillow==12.0.0 numpy==2.2.6
npm i --ignore-scripts --save-exact @fontsource/jersey-10@6.0.0 @fontsource/silkscreen@6.0.0   # both OFL
export SKILL=$PWD/sprite-stacking/skills/sprite-stacking PY=$PWD/venv/bin/python FONTS=$PWD/node_modules/@fontsource
mkdir work && cp <this folder>/* work/ && cd work && sh build.sh
node film.mjs card card.rgb && node film.mjs explainer explainer.rgb
```

The masters are raw RGB, 640 x 360, 30 fps. Scale them with `flags=neighbor`, 2x for the card and 3x for the explainer, so the pixels stay hard. Card: two-pass VP9, CRF 43. Explainer: `tools/preview-frame/record.mjs --size 1920x1080 --master`, then two-pass VP9 at a target bitrate (CRF 20 does not fit 6 MB). Poster: card frame 6.
