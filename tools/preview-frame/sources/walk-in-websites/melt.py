"""Fast moves: melt the averaged pictures together, by speed; the navigation stays sharp. python melt.py in out from to"""
import sys, numpy as np
from PIL import Image, ImageFilter
a, b, f0, f1 = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); g = lambda f: np.asarray(Image.open(f"{a}/{min(345, max(1, f)):04d}.png").convert("L").resize((480, 270)), "f")
m = np.full((1080, 1920), 255, "u1"); m[:78, 40:430] = 0; m[:78, 1340:1900] = 0; m = Image.fromarray(m).filter(ImageFilter.GaussianBlur(9))
for f in range(f0, f1):
    im = Image.open(f"{a}/{f:04d}.png").convert("RGB"); v = np.abs(g(f + 1) - g(f - 1)).mean() / 2; s = min(3.4, max(0, v - 1.2) * .33)
    if s > .3: im = Image.composite(im.filter(ImageFilter.GaussianBlur(float(s))), im, m)
    im.save(f"{b}/{f:04d}.png", compress_level=1)
