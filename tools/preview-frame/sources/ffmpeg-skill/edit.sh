#!/bin/sh
# The edit, as run for the preview: every step is a script of ffmpeg-skill (kajisho5/ffmpeg-skill at
# 6337b6e05274b99398f1fc12e6775323bbd527cf). SKILL=path to that checkout. Run from a work folder that
# holds raw/ (from render-footage.mjs and music.py) and fonts/ (see README).
set -e
P="python3 $SKILL/scripts"
cp raw/harbour.mp4 raw/bokeh.mp4 raw/tunnel.mp4 raw/night_ferry_bed.wav .

# 1. measure the music's beat grid (95.9 BPM; bar lines at 2.50, 5.00, 7.50 s)
$P/scenes.py night_ferry_bed.wav --beats --beat-range 80-120 --json > beats.json

# 2. one grade for all three flat shots
for c in harbour bokeh tunnel; do
  $P/color.py $c.mp4 --correct --levels-in-black 34 --contrast 1.2 --saturation 1.6 --tint 0.05 \
    --gamma 0.92 --lift -0.03 --quality 14 --preset slow -o ${c}_graded.mp4 --overwrite --json-brief
done

# 3. the 16:9 teaser and the 9:16 Reel, each one project: cut, join, (fit), captions, title, music,
#    loudness, export, platform check
$P/render.py teaser.json --work work_wide --keep --intermediate-preset medium --overwrite --json-brief
$P/render.py reel.json --work work_reel --keep --intermediate-preset medium --overwrite --json-brief

# 4. both on one 1920x1080 canvas, the way the skill's own showcase pairs a wide and a tall cut
Q="--quality 12 --preset slow --overwrite --json-brief"
$P/background.py --color 0x141413 --width 1920 --height 1080 --fps 30 --duration 10.5 -o canvas.mp4 $Q
$P/overlay.py canvas.mp4 --video night_ferry_teaser.mp4 --position 66,170 --margin 0 --scale 1316 -o pair1.mp4 $Q
$P/overlay.py pair1.mp4 --video night_ferry_reel.mp4 --position 1438,170 --margin 0 --scale 416 -o night_ferry_both.mp4 $Q
