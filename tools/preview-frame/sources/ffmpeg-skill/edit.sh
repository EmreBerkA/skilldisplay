#!/bin/sh
# The edit, as run for the preview: every step is a script of ffmpeg-skill (kajisho5/ffmpeg-skill at
# 6337b6e05274b99398f1fc12e6775323bbd527cf). SKILL=path to the installed skill. Run from a work folder holding
# the files of this directory and fonts/ (see README); SAMPLES=path to docs/samples.
set -e
P="python3 $SKILL/scripts"
Q="--quality 12 --overwrite --json-brief"

# 0. look at the sources: real numbers, not assumptions (normal SDR, not Log; 1920x800, 24 fps, no audio)
for n in 1 2 3 4; do $P/probe.py $SAMPLES/tos-0$n.mp4 --analyze --json-brief; done

# 1. one grade for four shots from four different scenes: balance each shot first, then the same look LUT on all
python3 -I steel_lut.py steel.cube
$P/color.py $SAMPLES/tos-01.mp4 --correct --temperature 4800 --exposure 0.15 -o bal-01.mp4 $Q
$P/color.py $SAMPLES/tos-02.mp4 --correct --temperature 7400               -o bal-02.mp4 $Q
$P/color.py $SAMPLES/tos-03.mp4 --correct --temperature 7800               -o bal-03.mp4 $Q
$P/color.py $SAMPLES/tos-04.mp4 --correct --temperature 9000 --exposure 0.25 -o bal-04.mp4 $Q
for n in 1 2 3 4; do $P/color.py bal-0$n.mp4 --lut steel.cube -o graded-0$n.mp4 $Q; done

# 2. the 16:9 teaser: cut (frame-exact), join (hard cuts on 2.5 / 4.5 / 6.5 s), letterbox to 16:9,
#    captions (the film's own subtitle lines), title, YouTube export
$P/render.py teaser.json --json > teaser.run.json

# 3. the 9:16 Reel: the same cut at the source size, reframed with a crop path that follows each subject
#    (new shot = a cut in the path), then captions, title and the Reels export
$P/render.py cut.json --json-brief
$P/fit.py cut.mp4 --aspect 9:16 --width 1080 --fit crop --crop-path crop.json -o reel_cut.mp4 $Q
$P/render.py reel.json --json > reel.run.json

# 4. contact sheets to look at, and the platform checks
$P/look.py cut.mp4 --tiles 5x4
$P/look.py reel_cut.mp4 --tiles 10x2
$P/check.py teaser.mp4 --platform youtube
$P/check.py reel.mp4 --platform reels

# 5. the result clip for the preview: the 16:9 head, then both versions side by side
SKILL=$SKILL sh pair.sh
