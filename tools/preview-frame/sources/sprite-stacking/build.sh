#!/bin/sh
# SKILL = the skill folder of the reviewed clone, PY = python of the venv, FONTS = node_modules/@fontsource
# Run from an empty work folder that holds a copy of these files.
set -e; mkdir -p sheets strips check bin
$PY tram.py sheets/tram.png
$PY "$SKILL/scripts/views_to_slices.py" sheets/tram.png strips/tram.png --slices 62 --order reading --top-nose down \
  --colours 0 --shade 0 --preview check/tram.png --normals strips/tram_n.png --html check/tram.html
$PY props.py "$SKILL/scripts"
$PY pack.py
node label.cjs
