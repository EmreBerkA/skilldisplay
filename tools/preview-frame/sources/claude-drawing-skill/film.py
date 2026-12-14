"""Draw-on film from the real stage snapshots of salt_window.py (--stages DIR).
Writes raw RGB frames to stdout for FFmpeg: 1920x1080, 30 fps, 11 s.

python film.py STAGES_DIR | ffmpeg -f rawvideo -pix_fmt rgb24 -s 1920x1080 -r 30 -i - -c:v ffv1 result.mkv

Only transitions between the stages are added here (wipes, cross-fades, a slow push-in);
every pixel shown comes from a stage the skill's library rendered.
"""
import sys, os
import numpy as np
from PIL import Image

D = sys.argv[1]
W, H, FPS, DUR = 1920, 1080, 30, 11.0
names = ['00_stone', '01_cartoon', '02_glass', '03_trace', '04_matt', '05_lead', '06_iron', '07_final']
S = {n: np.asarray(Image.open(os.path.join(D, n + '.png')).convert('RGB'), np.float32) for n in names}

XX = np.arange(W, dtype=np.float32)[None, :]
YY = np.arange(H, dtype=np.float32)[:, None]
COLS = [(0, 715), (715, 1205), (1205, W)]          # the three lights


def smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


CM = [np.clip(np.minimum((XX - a) / 30 + 0.5 if a > 0 else 1e9, (b - XX) / 30 + 0.5 if b < W else 1e9), 0, 1)
      * np.ones((H, 1), np.float32) for a, b in COLS]


def staggered(a, b, t, t0, dur, gap, wipe=None):
    """blend stage a -> b light by light (left, centre, right), each starting `gap` s after the last"""
    out = a.copy()
    for i in range(3):
        u = (t - t0 - i * gap) / dur
        if wipe == 'down':                       # a soft edge travelling top to bottom, as if drawn
            edge = 60 + u * 1100
            m = smooth((edge - YY) / 120) * np.ones((1, W), np.float32)
        elif wipe == 'up':                       # glass laid from the bottom up
            edge = 1040 - u * 1100
            m = smooth((YY - edge) / 140) * np.ones((1, W), np.float32)
        else:
            m = np.full((H, W), smooth(u), np.float32)
        k = (m * CM[i])[..., None]
        out = out * (1 - k) + b * k
    return out


def fade(a, b, t, t0, dur):
    k = smooth((t - t0) / dur)
    return a * (1 - k) + b * k


def frame(t):
    if t < 0.7:
        img = S['00_stone']
    elif t < 2.2:
        img = staggered(S['00_stone'], S['01_cartoon'], t, 0.7, 0.9, 0.22, 'down')
    elif t < 3.75:
        img = staggered(S['01_cartoon'], S['02_glass'], t, 2.2, 0.85, 0.24, 'up')
    elif t < 4.6:
        img = fade(S['02_glass'], S['03_trace'], t, 3.75, 0.6)
    elif t < 5.45:
        img = fade(S['03_trace'], S['04_matt'], t, 4.6, 0.6)
    elif t < 6.3:
        img = fade(S['04_matt'], S['05_lead'], t, 5.45, 0.55)
    elif t < 7.0:
        img = fade(S['05_lead'], S['06_iron'], t, 6.3, 0.45)
    else:
        img = fade(S['06_iron'], S['07_final'], t, 7.0, 1.3)   # the daylight comes on
    # a slow push-in over the whole film, toward the centre light
    z = 1.0 + 0.055 * smooth(t / DUR)
    # a short dip from and to the page ground (#141413) so the card loops cleanly
    k = min(smooth(t / 0.3), smooth((DUR - t) / 0.4))
    img = img * k + np.array([20, 20, 19], np.float32) * (1 - k)
    im = Image.fromarray(np.clip(img + 0.5, 0, 255).astype(np.uint8))
    cx, cy = W / 2, H * 0.5
    w, h = W / z, H / z
    box = (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)
    return im.resize((W, H), Image.LANCZOS, box=box)


n = int(round(DUR * FPS))
for f in range(n):
    sys.stdout.buffer.write(frame(f / FPS).tobytes())
