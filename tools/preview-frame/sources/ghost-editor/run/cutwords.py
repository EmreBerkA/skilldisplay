"""raw word times -> edit seconds through the cut's own build/edl_map.json (writes build/words.cut.json)"""
import json, sys
P = sys.argv[1]
m = json.load(open(f"{P}/build/edl_map.json"))
d = json.load(open(f"{P}/build/words.whisper.json"))
ws = [w for s in d["segments"] for w in s["words"]]
out = []
for w in ws:
    for p in m:
        if p["a"] - 0.05 <= w["start"] and w["end"] <= p["b"] + 0.05:
            s = round(w["start"] - p["a"] + p["start"], 3); e = round(min(w["end"], p["b"]) - p["a"] + p["start"], 3)
            out.append({"word": w["word"], "start": max(s, p["start"]), "end": e, "probability": 1.0}); break
json.dump({"segments": [{"start": out[0]["start"], "end": out[-1]["end"], "words": out}], "_note": d.get("_note", "")},
          open(f"{P}/build/words.cut.json", "w"), indent=1)
for w in out: print(f"{w['start']:6.3f} {w['end']:6.3f} {w['word']}")
