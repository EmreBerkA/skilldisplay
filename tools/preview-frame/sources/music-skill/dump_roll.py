# Reads the skill's own piano-roll layout and notes-as-played for a render folder and writes them as JSON.
# usage: python dump_roll.py <skill scripts dir> <render folder> <out.json> [W H]
import json, sys
sys.path.insert(0, sys.argv[1])
from musiclib.roll import Roll
W, H = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (1920, 1080)
r = Roll(sys.argv[2], width=W, height=H)
out = {k: getattr(r, k) for k in ('W', 'H', 'lo', 'hi', 'semitone', 'pitch_bottom', 'top', 'bottom', 'pps', 'playhead', 'length', 'total', 'bars', 'sections')}
out['parts'] = [{'name': q['name'], 'class': q['class'], 'notes': q['notes']} for q in r.parts]
json.dump(out, open(sys.argv[3], 'w'), indent=1)
print({k: out[k] for k in ('lo', 'hi', 'semitone', 'pitch_bottom', 'top', 'bottom', 'pps', 'playhead', 'length', 'total')})
