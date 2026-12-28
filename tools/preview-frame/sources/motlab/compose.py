"""The recorded session with a camera on it, then motlab's own frames of the changed scene. python compose.py outdir from to"""
import sys, os
from PIL import Image
o, f0, f1 = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); os.makedirs(o, exist_ok=True)
ss = lambda a, b, t: (lambda x: x * x * x * (x * (6 * x - 15) + 10))(min(1, max(0, (t - a) / (b - a)))); mix = lambda a, b, k: a + (b - a) * k
# film second -> picture of the session
def ui(t):
    if t < 1.85: return 1 + int(t * 30 * 54 / 55.5)
    if t < 2.05: return 55
    if t < 2.95: return 56 + int((t - 2.05) * 30)
    if t < 3.45: return 83
    if t < 4.75: return 84 + int((t - 3.45) / 1.3 * 20)
    if t < 5.25: return 103
    return 105 + int((t - 5.25) * 30 * .6) if t < 6.2 else 121
for f in range(f0, f1):
    t = f / 30
    if t < 6.2:
        im = Image.open(f"ui/{min(121, ui(t)):04d}.jpg"); k = ss(2.9, 3.6, t) * (1 - ss(4.95, 5.35, t)); w = mix(mix(1920, 1860, ss(0, 2.5, t)), 860, k); h = w * 9 / 16; cx, cy = mix(mix(960, 985, ss(0, 2.5, t)), 985, k), mix(mix(540, 535, ss(0, 2.5, t)), 760, k); x, y = min(1920 - w, max(0, cx - w / 2)) * 2, min(1080 - h, max(0, cy - h / 2)) * 2
        im = im.resize((1920, 1080), Image.LANCZOS, box=(x, y, x + w * 2, y + h * 2))
    else:
        n = min(149, int((t - 6.2) * 30)); im = Image.open(f"v2/{n:04d}.png").convert("RGB"); k = 1 - ss(6.2, 6.75, t)
        if k > 0:  # it grows out of the viewer's preview
            bg = Image.open("ui/0122.jpg").resize((1920, 1080), Image.LANCZOS); x, y, w = mix(0, 495, k), mix(0, 104, k), mix(1920, 1398, k); bg.paste(im.resize((round(w), round(w * 9 / 16)), Image.LANCZOS), (round(x), round(y))); im = bg
    im.save(f"{o}/{f + 1:04d}.png", compress_level=1)
