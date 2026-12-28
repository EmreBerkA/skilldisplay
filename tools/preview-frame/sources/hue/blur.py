"""Average the pictures of each frame in linear light: python blur.py in out from to"""
import glob, sys, numpy as np
from PIL import Image, ImageFilter
a, b, f0, f1 = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); L = (np.arange(256) / 255.0).astype("f") ** 2.2
for f in range(f0, f1):
    p = sorted(glob.glob(f"{a}/{f:04d}_*.png")); s = sum(L[np.asarray(Image.open(x).convert("RGB"))] for x in p) / len(p)
    im = Image.fromarray((s ** (1 / 2.2) * 255 + .5).astype("u1")); mv = np.abs(np.asarray(Image.open(p[0]).convert("L"), "f") - np.asarray(Image.open(p[-1]).convert("L"), "f")).mean() if len(p) > 1 else 0
    if mv > 2: im = im.filter(ImageFilter.GaussianBlur(float(min(1.5, .4 + mv / 12))))  # nobody sees sharp wool in a fast move
    im.save(f"{b}/{f:04d}.png", compress_level=1)
