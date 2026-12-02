#!/bin/sh
# the 9:16 beside the 16:9 for the last 3.5 s (from the cut at 6.5 s), then joined after the 16:9 head
set -e
P="python3 $SKILL/scripts"
Q="--quality 12 --preset slow --overwrite --json-brief"
F=fonts/IBMPlexSans-500.ttf
$P/cut.py teaser.mp4 --start 0 --end 6.5 -o teaser_head.mp4 $Q
$P/cut.py teaser.mp4 --start 6.5 --end 10.0 -o teaser_end.mp4 $Q
$P/cut.py reel.mp4 --start 6.5 --end 10.0 -o reel_end.mp4 $Q
$P/background.py --color 0x141413 --width 1920 --height 1080 --fps 24 --duration 3.5 -o canvas.mp4 $Q
$P/overlay.py canvas.mp4 --video teaser_end.mp4 --position 66,130 --margin 0 --scale 1316 -o pair1.mp4 $Q
$P/overlay.py pair1.mp4 --video reel_end.mp4 --position 1438,130 --margin 0 --scale 416 -o pair2.mp4 $Q
$P/overlay.py pair2.mp4 --text "16:9  ·  YouTube" --font-file $F --font-size 22 --position 66,890 --margin 0 --opacity 0.62 -o pair3.mp4 $Q
$P/overlay.py pair3.mp4 --text "9:16  ·  Reels" --font-file $F --font-size 22 --position 1438,890 --margin 0 --opacity 0.62 -o pair4.mp4 $Q
$P/overlay.py pair4.mp4 --text "Footage: Tears of Steel, © Blender Foundation | mango.blender.org, CC BY 3.0" --font-file $F \
  --font-size 20 --position bottom --margin 64 --opacity 0.5 --start 1.9 --end 3.5 --fade 0.3 -o pair.mp4 $Q
$P/join.py teaser_head.mp4 pair.mp4 --transition none -o result.mp4 $Q
