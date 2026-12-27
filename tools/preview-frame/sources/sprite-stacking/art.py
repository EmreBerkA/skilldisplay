"""Shared pixel helpers: a canvas addressed by (u, z) with z up, ramps, outline, sheet writer."""
import numpy as np
from PIL import Image

def hx(s): return tuple(int(s[i:i+2], 16) for i in (0, 2, 4))
# ramps: deep cool shadow -> mid -> warm light
RED   = [hx(c) for c in ("4a1230", "7d1a31", "b52a2f", "d8452f", "f07a48")]
CREAM = [hx(c) for c in ("6d5560", "a88a7c", "dcc39a", "f3e2bb", "fff5da")]
SLATE = [hx(c) for c in ("1f2138", "2c3150", "3f4a70", "5b6b94", "8497ba")]
STEEL = [hx(c) for c in ("15151f", "23242f", "363947", "555b6b", "8a93a3")]
WOOD  = [hx(c) for c in ("2b1622", "4a2628", "71402f", "9a6038", "c98a4c")]
SNOW  = [hx(c) for c in ("6f86bd", "98b1de", "c3d6f2", "e4effc", "ffffff")]
STONE = [hx(c) for c in ("2a2a3c", "43455a", "62667c", "878ca0", "b3b8c6")]
PINE  = [hx(c) for c in ("0d2430", "143a3c", "1f5646", "347352", "5b9660")]
BRASS = [hx(c) for c in ("6a3f22", "b0742c", "e8b445", "ffe08a")]
YEL   = [hx(c) for c in ("a8641c", "e39a22", "ffc83a", "ffe680")]
# light-emitting colours: used nowhere else, so the renderer can key on them exactly
GLOW  = [hx(c) for c in ("d9651e", "f58f2a", "ffb93f", "ffdb70", "fff3b8")]
LAMP  = hx("fffbe0"); TAIL = hx("ff3b2e"); SIGN = hx("ffc24a")
BULB  = [hx(c) for c in ("ff5a4a", "ffd34a", "5ad8ff", "7dff8a")]
EMIT  = GLOW + [LAMP, TAIL, SIGN] + BULB
BULBS = BULB

class C:
    def __init__(s, w, h): s.w, s.h = w, h; s.a = np.zeros((h, w, 4), np.uint8)
    def p(s, u, z, c):
        if c is not None and 0 <= u < s.w and 0 <= z < s.h: s.a[s.h-1-int(z), int(u)] = (*c, 255)
    def r(s, u0, u1, z0, z1, c):
        for z in range(z0, z1+1):
            for u in range(u0, u1+1): s.p(u, z, c)
    def h_(s, u0, u1, z, c): s.r(u0, u1, z, z, c)
    def v(s, u, z0, z1, c): s.r(u, u, z0, z1, c)
    def clr(s, u, z):
        if 0 <= u < s.w and 0 <= z < s.h: s.a[s.h-1-z, u] = 0
    def on(s, u, z): return 0 <= u < s.w and 0 <= z < s.h and s.a[s.h-1-z, u, 3] > 0
    def art(s, u, ztop, rows, key):
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                if ch in key: s.p(u+i, ztop-j, key[ch])

def outline(a, col=(18, 16, 28)):
    b = np.zeros((a.shape[0]+2, a.shape[1]+2, 4), np.uint8); b[1:-1, 1:-1] = a
    m = b[..., 3] > 0; g = m.copy()
    g[1:] |= m[:-1]; g[:-1] |= m[1:]; g[:, 1:] |= m[:, :-1]; g[:, :-1] |= m[:, 1:]
    b[g & ~m] = (*col, 255); return b

def sheet(path, top, side, front, back, k=8, gap=6):
    vs = [outline(v) for v in (top, side, front, back)]
    H = max(v.shape[0] for v in vs)+2*gap; W = sum(v.shape[1] for v in vs)+5*gap
    s = np.full((H, W, 4), 255, np.uint8); x = gap
    for v in vs:
        y = (H-v.shape[0])//2; m = v[..., 3] > 0
        s[y:y+v.shape[0], x:x+v.shape[1]][m] = v[m]; x += v.shape[1]+gap
    Image.fromarray(s).resize((W*k, H*k), Image.NEAREST).save(path)
    for n, v in zip(("top", "side", "front", "back"), vs): Image.fromarray(v).save(str(path).replace(".png", f"_{n}.png"))
    return vs[1].shape[0]
