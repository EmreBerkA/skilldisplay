"""The recorded session with a camera on it, then motlab's own frames of the changed scene. python compose.py outdir from to"""
import sys, os, json
from PIL import Image
o, f0, f1 = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); os.makedirs(o, exist_ok=True)
ss = lambda a, b, t: (lambda x: x * x * x * (x * (6 * x - 15) + 10))(min(1, max(0, (t - a) / (b - a)))); mix = lambda a, b, k: a + (b - a) * k
L = {m: n for n, m in json.load(open("ui/log.json"))}; CX, CY = 1190, 650; CUT = 6.5       # the session ends here, the changed film starts
def ui(t):                                                             # film second -> picture of the session
    if t < 1.5: return L["play"] + int(t / 1.5 * (L["circle"] - 1 - L["play"]))
    if t < 1.7: return L["circle"] - 1
    if t < 2.65: return L["circle"] + int((t - 1.7) / .95 * (L["note"] - L["circle"]))
    if t < 3.05: return L["note"]
    if t < 4.75: return L["note"] + 1 + int((t - 3.05) / 1.7 * (L["saved"] - L["note"] - 1))
    if t < 5.15: return L["saved"] - 1
    if t < 5.4: return L["saved"]
    return min(L["done"] - 1, L["working"] + int((t - 5.4) * 16))
for f in range(f0, f1):
    t = f / 30
    if t < CUT:
        im = Image.open(f"ui/{ui(t):04d}.jpg"); k = ss(2.55, 3.2, t) * (1 - ss(5.0, 5.4, t)); w = mix(mix(1920, 1900, ss(0, 2.5, t)), 1010, k); h = w * 9 / 16; cx, cy = mix(960, CX, k), mix(540, CY, k); x, y = min(max(0, cx - w / 2), 1920 - w), min(max(0, cy - h / 2), 1080 - h)
        im = im.resize((1920, 1080), Image.LANCZOS, box=(x * 2, y * 2, (x + w) * 2, (y + h) * 2))
    else:
        n = int((t - CUT) * 30); im = Image.open(f"v2/{n:04d}.png").convert("RGB"); k = 1 - ss(CUT, CUT + .6, t)
        if k > 0:                                                      # it grows out of the viewer's preview
            bg = Image.open(f"ui/{L['done']:04d}.jpg").resize((1920, 1080), Image.LANCZOS); x, y, w = mix(0, 495, k), mix(0, 104, k), mix(1920, 1398, k); bg.paste(im.resize((round(w), round(w * 9 / 16)), Image.LANCZOS), (round(x), round(y))); im = bg
    im.save(f"{o}/{f + 1:04d}.png", compress_level=1)
