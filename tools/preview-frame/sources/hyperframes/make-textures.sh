#!/bin/sh
# Builds the two procedural textures into assets/ (deterministic: FFmpeg's noise filter uses a fixed seed).
#   grain.png   - 1024 px tile of soft mono film grain (about 1.5 px per speck at 1920x1080)
#   plaster.jpg - 3200x1800 plaster: low-frequency blotches plus a fine tooth, mid-grey (used with overlay)
set -e
cd "$(dirname "$0")"
ffmpeg -v error -y -f lavfi -i "color=c=0x808080:s=683x683" -frames:v 1 \
  -vf "noise=alls=60:allf=u+t,format=gray,scale=1024:1024:flags=bicubic" assets/grain.png
ffmpeg -v error -y -f lavfi -i "color=c=0x808080:s=160x90" -f lavfi -i "color=c=0x808080:s=800x450" \
  -f lavfi -i "color=c=0x808080:s=3200x1800" -frames:v 1 -filter_complex \
  "[0]noise=alls=100:allf=u,format=gray,gblur=sigma=1.6,eq=contrast=3.2,scale=3200:1800:flags=bicubic[lo];\
   [1]noise=alls=100:allf=u,format=gray,gblur=sigma=1.2,eq=contrast=2.0,scale=3200:1800:flags=bicubic[mid];\
   [2]noise=alls=40:allf=u,format=gray,gblur=sigma=1.1[hi];\
   [lo][mid]blend=all_mode=overlay:all_opacity=0.45[lm];[lm][hi]blend=all_mode=overlay:all_opacity=0.5" \
  -q:v 3 assets/plaster.jpg
