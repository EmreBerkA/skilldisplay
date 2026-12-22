#!/bin/bash
# renders every key shot; ASSETS, BLENDER and SHEETS (the report crops for the table shot) must be set
set -e
out=${1:-shots}
r() { ASSETS=$ASSETS $BLENDER -b --disable-autoexec --factory-startup --python "$(dirname "$0")/scene.py" -- "$@" 2>&1 | grep -E "RENDERED|Error" ; }
r --shot set --state open --samples 40 --out $out/set.png
r --shot master --state open --samples 56 --out $out/master.png
r --shot cupsclose --state cups --samples 64 --out $out/cupsclose.png
r --shot door --state none --samples 48 --out $out/door.png
SHEETS=${SHEETS:?set SHEETS to the folder of report crops} r --shot desk --state desk --samples 64 --out $out/desk.png
