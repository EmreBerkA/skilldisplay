#!/usr/bin/env bash
# Render and encode: plates, rain loop, assembly, then the card, poster and 1080p result clip.
set -euo pipefail
B=${BLENDER_EXE:?path to blender 5.3.1}
F="$B -b blend/18_clouds.blend --factory-startup -P src/render_film.py --"
$F plate --flash 0 --samples 32
$F plate --flash 1 --samples 32
$F rain --frames 1-60 --samples 16
$F comp --frames 1-300
mkdir -p out
# lossless 1080p result for the explainer (tools/preview-frame/record.mjs --result)
ffmpeg -y -v error -framerate 30 -i render/film/frame_%04d.png -c:v ffv1 -level 3 -pix_fmt yuv444p out/result-1080p.mkv
# card: result only, 1280x720, VP9 two-pass
ffmpeg -y -v error -i out/result-1080p.mkv -an -vf "scale=1280:720:flags=lanczos" -c:v libvpx-vp9 -b:v 0 -crf 24 \
  -row-mt 1 -deadline good -cpu-used 1 -pix_fmt yuv420p -pass 1 -f null /dev/null
ffmpeg -y -v error -i out/result-1080p.mkv -an -vf "scale=1280:720:flags=lanczos" -c:v libvpx-vp9 -b:v 0 -crf 24 \
  -row-mt 1 -deadline good -cpu-used 1 -pix_fmt yuv420p -pass 2 out/blender-skills.webm
# poster: a frame just after the first stroke, bolt still lit
ffmpeg -y -v error -i render/film/frame_${POSTER_FRAME:-0102}.png -vf "scale=1280:720:flags=lanczos" -q:v 4 out/blender-skills.jpg
# explainer (from the skilldisplay repo root):
#   node tools/preview-frame/record.mjs tools/preview-frame/configs/blender-skills.json \
#     --result <work>/out/result-1080p.mkv --size 1920x1080 --crf 14 --out public/previews/blender-skills-explainer.webm
