# Slack GIF Creator preview source: Kestrel launch night

The GIF set behind `public/previews/slack-gif-creator.webm` (card), `slack-gif-creator-explainer.webm` and `slack-gif-creator.jpg`. Made with the Slack GIF Creator skill (anthropics/skills `skills/slack-gif-creator` at `e4bb5d960d87126ff3b3a8af1a104b7db67560ba`) for the launch night of Kestrel, an invented falcon racing game.

How the skill was followed:

- **Drawn from scratch with PIL primitives** (polygons, ellipses, arcs, lines), no emoji fonts, no outside images, as the skill asks. Its "make graphics look good" advice is applied: a gradient sky, layered shapes, glows built from stacked translucent discs, a rim of sunlight on the falcon, thick lines.
- **The skill's own tools:** `GIFBuilder` (frames drawn at 2x or 4x, then resized by the builder with LANCZOS; global 128-colour palette for the message GIF, emoji mode with 48 colours for the emoji), `validate_gif` for Slack's limits, and `core.easing` (`ease_back_out`, `ease_in_out_cubic`, `interpolate`).
- **Animation concepts from the skill:** a stoop and pull-up along an eased path, a wingbeat, an explode/particle burst with gravity and fading, a spin, a shudder.

Outputs of `make_gifs.py` (in `out/`, not kept here):

| File | Size | Frames | What |
|---|---|---|---|
| `kestrel-shipped.gif` | 480x480, 1.7 MB | 64 @ 20 fps, 3.2 s | message GIF: a low-poly falcon folds into a stoop, flares its wings in front of the setting sun, threads a glowing ring that bursts into sparks, and climbs away; three ridge layers scroll at three speeds and loop seamlessly |
| `kestrel-flag.gif` | 128x128, 47 KB | 12 @ 12 fps | emoji: a checkered flag with a travelling wave, squares shaded by the slope of the cloth |
| `kestrel-ring.gif` | 128x128, 49 KB | 12 @ 12 fps | emoji: the finish ring making a half turn, three sparks orbiting |
| `kestrel-boost.gif` | 128x128, 31 KB | 12 @ 12 fps | emoji: a boost gauge, the needle overshoots into the red, shudders, falls back |

Palette: warm graphite `#141313`, rust, one ember accent `#e2622c`, pale gold `#ffcc80`.

Refine passes: 1) the ring sat on the sun and the falcon was a small dark dart lost in the sky: sun moved left, ring right, flight path routed across the sun; 2) the side-view falcon still read as a missile: redrawn seen from above with pointed swept wings and a fan tail, the wingbeat as foreshortened span, the stoop as wings folded back, flaring open in front of the sun; rim light narrowed; 3) falcon darkened so its silhouette holds against the dusk, gauge arc made flat (the blended colour dithered into speckles at 48 colours), the shudder fixed (it fell on identical frames and the GIF writer merged them), the ring emoji's glow softened.

## Files

- `make_gifs.py`: draws and builds the four GIFs. It imports the skill's `core/` package, which must sit next to it (not copied into this repo).
- `compose.py`: lays the four finished GIFs out on a 1920x1080 board on `#141413` and writes PNG frames. GIF frames are shown for their stored durations with pixels doubled (nearest neighbour), nothing redrawn. 9.6 s = three loops of the message GIF and ten of each emoji, so the card loops seamlessly; the emoji start 320 ms apart.

## Rebuild

Python 3.11 with `pillow==11.3.0`, `numpy==2.2.6`, `imageio==2.37.0`; FFmpeg 6.1.

```sh
git clone --filter=blob:none --sparse https://github.com/anthropics/skills /tmp/skills
git -C /tmp/skills sparse-checkout set skills/slack-gif-creator && git -C /tmp/skills checkout e4bb5d960d87126ff3b3a8af1a104b7db67560ba
mkdir /tmp/gifs && cp -r /tmp/skills/skills/slack-gif-creator/core tools/preview-frame/sources/slack-gif-creator/*.py /tmp/gifs/
python3 -m venv /tmp/gifvenv && /tmp/gifvenv/bin/pip install pillow==11.3.0 numpy==2.2.6 imageio==2.37.0
cd /tmp/gifs && /tmp/gifvenv/bin/python make_gifs.py && /tmp/gifvenv/bin/python compose.py frames

# card: result only, 1280x720 VP9, 9.6 s
ffmpeg -framerate 30 -i frames/f%04d.png -an -vf "scale=1280:720:flags=lanczos,format=yuv420p" \
  -c:v libvpx-vp9 -crf 24 -b:v 0 -row-mt 1 -deadline good -cpu-used 1 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 slack-gif-creator.webm
# poster: frame 33 (t = 1.1 s), the falcon crossing the sun
ffmpeg -i frames/f0033.png -vf scale=1280:720:flags=lanczos -q:v 3 slack-gif-creator.jpg
# 1080p master for the explainer
ffmpeg -framerate 30 -i frames/f%04d.png -c:v libx264 -crf 8 -preset slow -pix_fmt yuv420p master1080.mp4
```

Explainer, from the repo root:

```sh
node tools/preview-frame/record.mjs tools/preview-frame/configs/slack-gif-creator.json \
  --result /tmp/gifs/master1080.mp4 --size 1920x1080 --crf 18 \
  --master /tmp/slack-gif-creator-explainer.mkv --out public/previews/slack-gif-creator-explainer.webm
```

16.4 s, 1920x1080, 3.1 MB at CRF 18 (CRF 24 gave 2.3 MB; the lower CRF keeps the GIF dither crisp).
