# The skill's steps on our take: cut the two picks, build the captions with its build_ass.py, burn them in. cut.sh TAKE SKILL_REPO
i=0; for p in "2.68 2.97" "6.68 2.45"; do set -- "$1" "$2" $p; i=$((i+1))
  python3 - $3 $4 $i <<'P'
import json, sys
a, d, i = float(sys.argv[1]), float(sys.argv[2]), sys.argv[3]; w = [x for s in json.load(open("words.json"))["segments"] for x in s["words"] if a <= x["start"] < a + d]
json.dump({"segments": [{"words": [{**x, "start": round(x["start"] - a, 2), "end": round(x["end"] - a, 2)} for x in w]}]}, open(f"clip_{i}.json", "w"))
P
  python3 $2/scripts/build_ass.py clip_$i.json captions_$i.ass opus; sed -i 's/Arial Black/Archivo Black/' captions_$i.ass
  ffmpeg -v error -y -ss $3 -t $4 -i "$1" -vf "subtitles=captions_$i.ass:fontsdir=fonts" -an -c:v libx264 -preset fast -crf 12 clip_$i.mp4; done
