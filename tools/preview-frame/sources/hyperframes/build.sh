#!/bin/sh
# Fills assets/ with everything the repo does not keep: GSAP and the fonts from npm, and the two
# procedural textures (grain.png, plaster.jpg) from make-textures.sh. Run from anywhere; needs Node and FFmpeg.
set -e
cd "$(dirname "$0")"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
( cd "$tmp" && npm init -y >/dev/null && npm install --ignore-scripts --no-audit --no-fund \
    gsap@3.15.0 @fontsource/big-shoulders-display@5.3.0 @fontsource/fraunces@5.3.0 >/dev/null )
mkdir -p assets/fonts
cp "$tmp/node_modules/gsap/dist/gsap.min.js" assets/
cp "$tmp/node_modules/@fontsource/big-shoulders-display/files/big-shoulders-display-latin-600-normal.woff2" \
   "$tmp/node_modules/@fontsource/big-shoulders-display/files/big-shoulders-display-latin-800-normal.woff2" \
   "$tmp/node_modules/@fontsource/fraunces/files/fraunces-latin-400-italic.woff2" assets/fonts/
./make-textures.sh
echo "assets ready"
