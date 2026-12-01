import json, sys, wave
from tools.tool_registry import registry
registry.discover()
sel = registry._tools['tts_selector']
lines = [
 ("s1", "In the dark of the hive, a forager dances."),
 ("s2", "Her angle from straight up is the flowers' angle from the sun."),
 ("s3", "Each second of waggling means about a kilometre."),
 ("s4", "Her sisters fly the map."),
]
out = []
for sid, text in lines:
    p = f"projects/waggle-dance/assets/audio/{sid}.wav"
    r = sel.execute({"text": text, "preferred_provider": "piper", "model": "en-us-ryan-high", "length_scale": 1.0, "sentence_silence": 0.0, "output_path": p})
    if not r.success: print(sid, r.error); sys.exit(1)
    with wave.open(p) as w: d = w.getnframes()/w.getframerate()
    out.append({"id": sid, "text": text, "audio": p, "duration": round(d,3)})
    print(sid, round(d,2), r.data.get("provider") if r.data else "")
json.dump(out, open("projects/waggle-dance/artifacts/narration_segments.json","w"), indent=1)
