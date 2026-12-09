# python3 -I grade.py in.f32 w h out.jpg --ex 0.55 [--flip] [--crop x,y,w,h] [--size W,H] [--cool 0..1]
import sys, argparse, numpy as np
from PIL import Image
ap = argparse.ArgumentParser()
ap.add_argument("f"); ap.add_argument("w", type=int); ap.add_argument("h", type=int); ap.add_argument("out")
ap.add_argument("--ex", type=float, default=0.55); ap.add_argument("--flip", action="store_true")
ap.add_argument("--crop"); ap.add_argument("--size"); ap.add_argument("--cool", type=float, default=0.0)
ap.add_argument("--grain", type=float, default=0.010); ap.add_argument("--vig", type=float, default=0.18)
a = ap.parse_args()
x = np.fromfile(a.f, dtype=np.float32).reshape(a.h, a.w, 3)[::-1].astype(np.float64) * a.ex
x = np.nan_to_num(np.maximum(x, 0))
y = (x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14)
y = np.clip(y, 0, 1) ** (1/2.2)
lum = (y @ np.array([0.2126, 0.7152, 0.0722]))[..., None]
# gentle S-curve on luminance
c = lum + 0.18*(lum - 0.5)*(1 - np.abs(2*lum - 1))
y = y * (c / np.maximum(lum, 1e-4))
# split tone: cool, deep shadows toward the app's night; warm, creamy highlights
sh = np.array([0.075, 0.095, 0.14]); hi = np.array([1.0, 0.965, 0.92])
ws = np.clip(1 - lum*1.6, 0, 1)**2; wh = np.clip((lum - 0.55)/0.45, 0, 1)
y = y*(1 - 0.35*ws) + sh*0.35*ws
y = y*(1 - 0.25*wh) + (y*hi)*0.25*wh
# saturation down a touch, a little more cool if asked
l2 = (y @ np.array([0.2126, 0.7152, 0.0722]))[..., None]
y = l2 + (y - l2)*0.88
if a.cool: y = y*np.array([1 - 0.06*a.cool, 1 - 0.01*a.cool, 1 + 0.04*a.cool])
# black floor near the app's night (#151514)
y = 0.03 + y*(1 - 0.03)
H, W = y.shape[:2]
yy, xx = np.mgrid[0:H, 0:W]
r = np.sqrt(((xx - W/2)/(W/2))**2 + ((yy - H/2)/(H/2))**2)
y *= (1 - a.vig*np.clip(r - 0.45, 0, 1)**1.6)[..., None]
img = Image.fromarray((np.clip(y, 0, 1)*255 + 0.5).astype(np.uint8))
if a.flip: img = img.transpose(Image.FLIP_LEFT_RIGHT)
if a.crop:
    cx, cy, cw, ch = map(int, a.crop.split(",")); img = img.crop((cx, cy, cx+cw, cy+ch))
if a.size:
    img = img.resize(tuple(map(int, a.size.split(","))), Image.LANCZOS)
if a.grain:
    g = np.random.default_rng(7).normal(0, a.grain*255, (img.size[1], img.size[0], 1))
    img = Image.fromarray(np.clip(np.asarray(img).astype(np.float64) + g, 0, 255).astype(np.uint8))
img.save(a.out, quality=93, subsampling=0)
print(a.out, img.size)
