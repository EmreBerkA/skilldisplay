"""Three upright films side by side: map, game, graph. python compose.py outdir"""
import os, sys
from PIL import Image
o = sys.argv[1]; os.makedirs(o, exist_ok=True); X = (24, 656, 1288); n = lambda t, m: min(m, max(1, int(round(t * 30)) + 1))
for f in range(330):
    t = f / 30; im = Image.new("RGB", (1920, 1080), (20, 20, 19))
    for x, (d, i) in zip(X, (("map", n(t - .25, 121)), ("game", f + 1), ("graph", n((t - .9) * 4 / 5.6, 121)))):
        p = Image.open(f"f_{d}/{i:04d}.png").convert("RGB"); im.paste(p.resize((608, 1081), Image.LANCZOS).crop((0, 0, 608, 1080)), (x, 0))
    im.save(f"{o}/{f + 1:04d}.png", compress_level=1)
