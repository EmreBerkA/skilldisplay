#!/usr/bin/env bash
# the run, end to end (sandbox paths)
set -euo pipefail
G=/tmp/claude-0/ge; S=$G/skill; P=$G/reel; PY=$G/venv/bin/python
ffmpeg -v error -y -ss 228 -i $G/dl/tearsofsteel_4k.mov -t 21 -filter_complex "[0:v]split=3[a][b][c];[a]trim=0:6.5,setpts=PTS-STARTPTS,crop=964:1714:1238:0[a1];[b]trim=6.5:10.3,setpts=PTS-STARTPTS,crop=964:1714:1300:0[b1];[c]trim=10.3:21,setpts=PTS-STARTPTS,crop=964:1714:1290:0[c1];[a1][b1][c1]concat=n=3:v=1:a=0[v]" -map "[v]" -map 0:a -c:v libx264 -crf 12 -preset slow -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 256k $G/work/raw.mp4
rm -rf $P/assets $P/build/plates.json
bash $S/scripts/prep.sh $G/work/raw.mp4 $P | tail -2
ffmpeg -v error -y -i $P/assets/talk.mp4 -vn -ac 1 -ar 48000 $G/work/talk.wav
$PY $S/scripts/face_track.py $P/assets/talk.mp4 --out $P/build/face.json 2>&1 | grep face
python3 $G/work/mkwords.py
$PY $S/scripts/transcribe.py $P/assets/talk.mp4 --raw $P/build/words.whisper.json --out $P/build/words.whisper.json | tail -10
$PY $S/recipes/clean-os/assemble.py $P | tail -2
python3 $G/work/cutwords.py > /dev/null
ffmpeg -v error -y -i $P/assets/alt.mp4 -vf "tpad=stop_mode=clone:stop_duration=0.6" -c:v libx264 -crf 17 -preset medium -g 30 -keyint_min 30 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 $P/assets/plate.mp4
(cd $P && $PY tools/build.py)
cp $G/hf/node_modules/gsap/dist/gsap.min.js $P/assets/gsap.min.js
sed -i 's#https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js#assets/gsap.min.js#' $P/index.html
