# Claude Drawing Skill preview source: The Salt Window

The result film of the Claude Drawing Skill preview: a three-light Gothic stained-glass window for an
invented salt-makers' hall, painted entirely in code with the skill's `StainedGlass` library
(`lib/stainedglass.py`), no image model. The three lights tell how sea salt is made, night to dusk:
MARE (the sea under a crescent moon), SOL (the noon sun over the evaporation pans, sea-green far away,
rose in the middle, white crystallising pans in front) and SAL (salt heaps lit gold at dusk, a rake, a
basket, the evening star). Made by the preview job on 2026-12-14.

## Files (ours, written for this preview)

- `salt_window.py`: the scene script, written the way the skill's workflow asks (plan, write a scene
  script, render, look at the PNG, fix). It imports the skill's `lib/` from `$DRAWING_LIB`
  (default `~/.claude/skills/claude-drawing/lib`). `--stages DIR` writes the skill's own stage snapshots:
  stone, cut-line cartoon, glass, trace, matt, lead, iron, final (daylight).
- `film.py`: turns those eight real stages into the 11 s draw-on film (soft wipes light by light for the
  cartoon and the glass, cross-fades for paint, lead and iron, the daylight coming on last, a slow
  5.5 % push-in, a short dip from and to `#141413` so the card loops). It adds no picture of its own.

Nothing from the skill is copied here.

## Render again

The skill at the reviewed commit `6af36dc717b63d6ddafb54d2eaa120cacd99ab4d`
(https://github.com/cloveric/claude-drawing-skill, MIT), Python 3.13 with exactly `numpy==2.3.5` and
`Pillow==12.0.0` (the review covered numpy and Pillow; the repo pins only lower bounds), FFmpeg:

```sh
git clone https://github.com/cloveric/claude-drawing-skill.git ~/.claude/skills/claude-drawing
git -C ~/.claude/skills/claude-drawing checkout 6af36dc717b63d6ddafb54d2eaa120cacd99ab4d
python3 -m venv venv && venv/bin/pip install --only-binary=:all: numpy==2.3.5 Pillow==12.0.0
export INKPAINT_FONT_ROMAN=/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf   # label letters
venv/bin/python -I salt_window.py salt_window.jpg --stages stages        # "saved salt_window.jpg 13.2s"
venv/bin/python -I film.py stages | ffmpeg -f rawvideo -pix_fmt rgb24 -s 1920x1080 -r 30 -i - \
  -c:v ffv1 -pix_fmt yuv444p result.mkv
```

The render is deterministic (fixed seeds): the stages come out byte-identical every run. Then, from the
skilldisplay repo root:

```sh
node tools/preview-frame/record.mjs tools/preview-frame/configs/claude-drawing-skill.json \
  --result result.mkv --size 1920x1080 --crf 16 --out public/previews/claude-drawing-skill-explainer.webm
ffmpeg -i result.mkv -an -vf "fps=30,scale=1280:720:flags=lanczos" -c:v libvpx-vp9 -crf 26 -b:v 0 \
  -row-mt 1 -deadline good -cpu-used 1 -pix_fmt yuv420p public/previews/claude-drawing-skill.webm
ffmpeg -ss 10.2 -i result.mkv -frames:v 1 -vf scale=1280:720:flags=lanczos -q:v 4 public/previews/claude-drawing-skill.jpg
```

## Images and fonts

No photos and no outside images: every pixel of the window and the wall is painted by the skill's
library. The label letters (MARE, SOL, SAL) use Liberation Serif Bold (SIL OFL), a system font, set
through the skill's `INKPAINT_FONT_ROMAN` variable; the font file is not in this repo. Fonts in the
explainer frame: IBM Plex Sans and Mono (OFL, from npm). No music.
