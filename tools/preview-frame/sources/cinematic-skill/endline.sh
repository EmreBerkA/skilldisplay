#!/bin/bash
# endline.sh <film.mp4> <out.mkv> <font.ttf> : the card's one plain-words line, over the last shot
T=${T:-10.35}; D="$(dirname "$2")"
convert -size 1920x1080 xc:none \( -size 1920x330 gradient:'rgba(8,7,6,0)-rgba(8,7,6,0.86)' \) -gravity south -composite \
  -font "$3" -fill '#f4ead6' -pointsize 74 -gravity south -annotate +0+72 "One story idea. A narrated film, built in code." "$D/endline.png"
ffmpeg -v error -y -i "$1" -loop 1 -framerate 30 -t 12.2 -i "$D/endline.png" -filter_complex \
 "[1]format=rgba,fade=in:st=$T:d=0.35:alpha=1,fade=out:st=11.72:d=0.28:alpha=1[l];[0][l]overlay=shortest=1:format=auto,format=yuv444p" -an -c:v libx264 -qp 0 -preset veryfast "$2"
