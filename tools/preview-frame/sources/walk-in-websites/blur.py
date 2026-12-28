"""Average the pictures of each frame in linear light: python blur.py in out from to"""
import glob, sys, numpy as np
from PIL import Image
a, b, f0, f1 = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); L = (np.arange(256) / 255.0).astype("f") ** 2.2
for f in range(f0, f1):
    p = sorted(glob.glob(f"{a}/{f:04d}_*.png")); s = sum(L[np.asarray(Image.open(x).convert("RGB"))] for x in p) / len(p)
    Image.fromarray((s ** (1 / 2.2) * 255 + .5).astype("u1")).save(f"{b}/{f:04d}.png", compress_level=1)
