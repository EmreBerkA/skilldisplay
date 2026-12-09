#!/bin/sh
# Renders the four mountain images and grades them into <cornice>/img/.
# usage: sh make.sh <path-to-cornice-copy>     (needs Playwright's Chromium, Python 3 with NumPy and Pillow)
set -e
here="$(cd "$(dirname "$0")" && pwd)"; out="$1/img"; raw="$1/f32"; mkdir -p "$out" "$raw"
export NODE_PATH="$(npm root -g)"
for n in ridge slope cornice north; do node "$here/render.cjs" "$here/shots/$n.json" "$raw/$n.f32"; done
g="python3 -I $here/grade.py"
$g "$raw/ridge.f32"   2400 1350 "$out/ridge.jpg"   --ex 0.5 --grain 0.008
$g "$raw/slope.f32"   1920 1080 "$out/slope.jpg"   --ex 0.5 --grain 0.007 --crop 520,0,1000,1080
$g "$raw/cornice.f32" 2112 1188 "$out/cornice.jpg" --ex 0.5 --grain 0.008
$g "$raw/north.f32"   1280  720 "$out/north.jpg"   --ex 0.5 --grain 0.006 --cool 1
