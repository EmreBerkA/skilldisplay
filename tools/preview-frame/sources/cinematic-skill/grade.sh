#!/bin/bash
# grade.sh <plates dir> <project> [resize]: copy the plates in, run the skill's own grade (prep_assets.py), then tint two of them
for p in sail night cabin deck; do convert "$1/$p.png" ${3:+-resize $3x} "$2/assets/photos/$p.png"; done
"$PY" "$SKILL/scripts/prep_assets.py" --project "$2"
P="$2/assets/prep/photos"
mogrify -quality 95 -gamma .80 -channel R -evaluate multiply 1.0 -channel G -evaluate multiply .82 -channel B -evaluate multiply .62 +channel -modulate 100,112 "$P/SAIL.jpg"
mogrify -quality 95 -gamma 1.14 -modulate 100,112 "$P/NIGHT.jpg"
