# Draws the skill's own piano roll (musiclib.roll.Roll.frame, the picture `studio.py video` encodes) for a span of
# the piece and recolours it into the film's palette as RGBA PNGs: notes and playhead kept, ground and labels cleared.
# usage: python roll_frames.py <skill scripts dir> <render folder> <out dir> <t0> <seconds> [W H fps]
import sys, os
import numpy as np
sys.path.insert(0, sys.argv[1])
from musiclib.roll import Roll, COLOUR, TEXT, brighter
from PIL import Image
render, out, t0, dur = sys.argv[2], sys.argv[3], float(sys.argv[4]), float(sys.argv[5])
W, H, FPS = (int(sys.argv[6]), int(sys.argv[7]), int(sys.argv[8])) if len(sys.argv) > 8 else (2824, 1080, 30)
r = Roll(render, width=W, height=H, fps=FPS)
os.makedirs(out, exist_ok=True)
PAL = {  # the skill's class colour -> the film's: lead amber (the train's windows), harmony aurora green, bass ice
    'lead': ((255, 176, 92), (255, 222, 170)),
    'harmony': ((84, 226, 168), (190, 255, 226)),
    'bass': ((150, 192, 255), (214, 232, 255)),
}
pairs = []
ALPHA = {'lead': 1.0, 'harmony': 0.34, 'bass': 0.9}
LIT = {'lead': 1.0, 'harmony': 0.8, 'bass': 1.0}  # the theme in front, the accompaniment softer
for cls, (base, lit) in PAL.items():
    pairs.append((COLOUR[cls], base, ALPHA[cls]))
    pairs.append((brighter(COLOUR[cls]), lit, LIT[cls]))
pairs.append((TEXT, (255, 250, 240), 0.7))
n = int(round(dur * FPS)) + 1
for k in range(n):
    t = t0 + k / FPS
    a = r.frame(t)[r.top:r.bottom]
    rgba = np.zeros(a.shape[:2] + (4,), np.uint8)
    for src, dst, al in pairs:
        m = np.all(a == np.array(src, np.uint8), axis=2)
        rgba[m, :3] = dst
        rgba[m, 3] = int(255 * al)
    Image.fromarray(rgba, 'RGBA').save(f'{out}/r{k:04d}.png', compress_level=1)
print('frames', n, 'top', r.top, 'bottom', r.bottom, 'pps', r.pps, 'playhead', r.playhead, 'semitone', r.semitone, 'lo', r.lo, 'hi', r.hi)
