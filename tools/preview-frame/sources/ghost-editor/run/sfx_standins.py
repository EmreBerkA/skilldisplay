"""Silent stand-ins (same length) for the library SFX that library_restore.py would fetch from Mixkit (refused here).
Written only into the scratch clone; the site's videos are silent, so nothing visible changes."""
import json, os, subprocess, sys
lib = sys.argv[1]
man = json.load(open(os.path.join(lib, "manifest.json")))
n = 0
for k, m in man.items():
    if not isinstance(m, dict) or "file" not in m: continue
    p = os.path.join(lib, m["file"])
    if os.path.exists(p): continue
    d = float(m.get("dur") or m.get("duration") or 1.0)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", f"{d:.3f}", p], check=True)
    n += 1
print(n, "stand-ins")
