#!/bin/sh
# Lays one still of each of the four raw sample clips (ungraded, frame at 2 s) as a strip under the typed request in part 1 of the explainer master.
# usage: strip.sh master.mkv samples_dir mono_font.ttf out.mkv
M=$1; D=$2; FONT=$3; OUT=$4
W=402; H=168; Y=738; X0=120; GAP=24
fil=""
for i in 0 1 2 3; do
  a=$(awk -v i=$i 'BEGIN{printf "%.2f", 0.60 + i*0.08}')
  fil="$fil[$((i+1)):v]trim=end_frame=1,tpad=stop_mode=clone:stop_duration=6,fps=30,scale=$W:$H:flags=lanczos,format=rgba,fade=t=in:st=$a:d=0.4:alpha=1,fade=t=out:st=4.30:d=0.2:alpha=1,setpts=PTS-STARTPTS[c$i];"
done
fil="$fil[0:v][c0]overlay=$X0:$Y:eof_action=pass[o0];"
for i in 1 2 3; do
  fil="$fil[o$((i-1))][c$i]overlay=$((X0+i*(W+GAP))):$Y:eof_action=pass[o$i];"
done
lab="YOUR FOOTAGE  ·  4 RAW CLIPS"
fil="$fil[o3]drawtext=fontfile=$FONT:text='$lab':fontsize=18:fontcolor=0x9d9a93:x=$X0:y=$((Y-36)):alpha='if(lt(t,0.55),0,if(lt(t,0.95),(t-0.55)/0.4,if(lt(t,4.30),1,if(lt(t,4.50),(4.50-t)/0.2,0))))'[out]"
ffmpeg -v error -y -i "$M" \
  -ss 2 -i "$D/tos-01.mp4" -ss 2 -i "$D/tos-02.mp4" -ss 2 -i "$D/tos-03.mp4" -ss 2 -i "$D/tos-04.mp4" \
  -filter_complex "$fil" -map "[out]" -t 4.6 -an -c:v libx264rgb -qp 0 -preset veryfast -r 30 head.mkv
ffmpeg -v error -y -ss 4.6 -i "$M" -an -c:v libx264rgb -qp 0 -preset veryfast -r 30 tail.mkv
printf "file '%s'\nfile '%s'\n" "$PWD/head.mkv" "$PWD/tail.mkv" > parts.txt
ffmpeg -v error -y -f concat -safe 0 -i parts.txt -c copy "$OUT"
