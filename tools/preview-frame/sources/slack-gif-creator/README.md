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
- `compose.py`: lays the four finished GIFs out on a 1920x1080 board on `#141413` and writes PNG frames. GIF frames are shown for their stored durations with pixels doubled (nearest neighbour), nothing redrawn. Every offset is even, so each doubled pixel covers exactly one 4:2:0 chroma sample of the video. 9.6 s = three loops of the message GIF and ten of each emoji, so the card loops seamlessly; the emoji start 320 ms apart.

## Rebuild

Python 3.11 with `pillow==11.3.0`, `numpy==2.2.6`, `imageio==2.37.0`; FFmpeg 6.1.

```sh
git clone --filter=blob:none --sparse https://github.com/anthropics/skills /tmp/skills
git -C /tmp/skills sparse-checkout set skills/slack-gif-creator && git -C /tmp/skills checkout e4bb5d960d87126ff3b3a8af1a104b7db67560ba
mkdir /tmp/gifs && cp -r /tmp/skills/skills/slack-gif-creator/core tools/preview-frame/sources/slack-gif-creator/*.py /tmp/gifs/
python3 -m venv /tmp/gifvenv && /tmp/gifvenv/bin/pip install pillow==11.3.0 numpy==2.2.6 imageio==2.37.0
cd /tmp/gifs && /tmp/gifvenv/bin/python make_gifs.py && /tmp/gifvenv/bin/python compose.py frames
# lossless RGB master of the board (no 4:2:0 or lossy step before the one real encode)
ffmpeg -framerate 30 -i frames/f%04d.png -c:v libx264rgb -qp 0 -preset veryfast master1080.mkv

# card: result only, 1280x720, two-pass VP9 with the HyperFrames tuning, CRF 10: 2.4 MB
M="scale=1280:720:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p"
V="-c:v libvpx-vp9 -crf 10 -b:v 0 -row-mt 1 -tile-columns 1 -auto-alt-ref 1 -lag-in-frames 25 -g 150 -deadline good \
   -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -r 30"
ffmpeg -y -i master1080.mkv -an -vf "$M" $V -cpu-used 4 -pass 1 -f null -
ffmpeg -y -i master1080.mkv -an -vf "$M" $V -cpu-used 1 -pass 2 slack-gif-creator.webm
# poster: frame 33 (t = 1.1 s), the falcon crossing the sun (kept from v1)
ffmpeg -i frames/f0033.png -vf scale=1280:720:flags=lanczos -q:v 3 slack-gif-creator.jpg
```

Explainer, from the repo root (two-pass VP9 in `record.mjs`, same tuning):

```sh
node tools/preview-frame/record.mjs tools/preview-frame/configs/slack-gif-creator.json \
  --result /tmp/gifs/master1080.mkv --size 1920x1080 --crf 12 \
  --master /tmp/slack-gif-creator-explainer.mkv --out public/previews/slack-gif-creator-explainer.webm
```

16.4 s, 1920x1080, 4.4 MB at CRF 12. The board arrives at exactly 1920x1080, so `record.mjs` draws it 1:1: the GIF pixels stay hard 2x2 blocks (nearest neighbour, never resampled), and the frame's text and UI are rendered natively at 1080p (device scale 1.5), not upscaled.

## v2 (2026-12-02): sharper encode

- **Cause.** The board was handed on as x264 CRF 8 in 4:2:0, and the hero GIF sat at an odd x (277), so every 2x2 GIF pixel straddled two chroma samples and its colour bled into the neighbour; the card was single-pass CRF 24, the explainer CRF 18.
- **Fix.** Even offsets (hero at x 278, emoji at x 1388: a 1 px shift, nothing else moves), a lossless RGB master instead of the CRF 8 one, and two-pass VP9 with the HyperFrames tuning (alt-ref, lag 25, g 150): card CRF 24 -> 10, explainer CRF 18 -> 12.
- **Result** (SSIM, Y, against the lossless master of the same layout): card whole frame 0.986 -> 0.993, hero GIF crop 0.973 -> 0.987; explainer whole film 0.994 -> 0.997, hero GIF crop in the result part 0.981 -> 0.991. Card 1.3 -> 2.4 MB, explainer 3.1 -> 4.4 MB. Poster kept.
