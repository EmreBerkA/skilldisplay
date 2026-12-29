"""Prints one comic frame from Blender's four plates (colour, light, normal, depth): ink line, flat shadow, halftone, off-register paper print."""
import numpy as np, cv2
rd = lambda p: cv2.imread(p, cv2.IMREAD_COLOR)[:, :, ::-1].astype(np.float32)/255
hx = lambda h: np.array([int(h[i:i+2], 16) for i in (1, 3, 5)], np.float32)/255
PAPER, INK = hx('#f6ecd6'), hx('#17121c'); W, H = 1920, 1080; Y, X = np.mgrid[0:H, 0:W].astype(np.float32); ss = lambda a, b, x: (lambda q: q*q*(3-2*q))(np.clip((x-a)/(b-a), 0, 1))
def dots(v, p, ang, soft=.9):                                     # v 0..1 = how much ink; round dots on a turned grid
    c, s = np.cos(ang), np.sin(ang); u, w = (X*c+Y*s)/p, (-X*s+Y*c)/p; d = np.hypot(u-np.round(u), w-np.round(w))*p; r = np.sqrt(np.clip(v, 0, 1)/np.pi)*p*1.08; return np.clip((r-d)/soft+.5, 0, 1)*(v > .01)
_g = cv2.GaussianBlur(np.random.RandomState(3).rand(H, W).astype(np.float32), (0, 0), 1.1); GRAIN = 1+(_g-_g.mean())*.16
_w = [cv2.resize(cv2.GaussianBlur(np.random.RandomState(20+i).randn(68, 120).astype(np.float32), (0, 0), 1.6), (W, H), interpolation=cv2.INTER_CUBIC) for i in range(4)]
def edge(im, th, width):                                           # difference across a pixel, as a mask
    g = np.zeros((H, W), np.float32)
    for dy, dx in ((0, 1), (1, 0), (1, 1), (1, -1)): d = np.abs(im-np.roll(im, (dy, dx), (0, 1))); g = np.maximum(g, d.max(2) if d.ndim == 3 else d)
    m = (g > th).astype(np.uint8); m[:2] = m[-2:] = 0; m[:, :2] = m[:, -2:] = 0; n, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8); keep = st[:, 4] > 26; keep[0] = False; m = keep[lab].astype(np.uint8)
    return cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (width, width))).astype(np.float32)
def comic(pre, k=0):
    col, li, no, de = (rd(f'{pre}_{q}.png') for q in ('colour', 'light', 'normal', 'depth')); de = de[:, :, 0]; bg = (no.min(2) > .985) & (de > .985); fg = 1-bg.astype(np.float32); L = cv2.bilateralFilter(li[:, :, 0], 9, .25, 5); L = cv2.GaussianBlur(L, (0, 0), 1.2)
    far = ss(.42, .62, de); lum = col@np.array([.3, .59, .11], np.float32); vivid = np.clip(lum[:, :, None]+(col-lum[:, :, None])*1.28, 0, 1); vivid = np.clip(vivid*1.12+.03, 0, 1); vivid = vivid*(1-.42*far[:, :, None])+hx('#c9b7c6')*.42*far[:, :, None]
    hard = 1-ss(.33, .37, L); half = np.clip((.74-L)/.36, 0, 1)*(1-hard); shade = vivid*np.array([.42, .36, .62], np.float32); tone = np.maximum(hard, dots(half*.62, 9.5, .35)); out = vivid*(1-tone[:, :, None])+shade*tone[:, :, None]
    hi = ss(.90, .94, L)*(1-far); out = out*(1-.30*hi[:, :, None])+.30*hi[:, :, None]*hx('#fff6dd')
    # sky: one warm sheet, rays from behind the dragon's head, dots growing toward the top
    a = np.arctan2(Y-430, X-1120); ray = np.clip((np.sin(a*15+.2)*np.hypot(X-1120, Y-430)*.067)+.5, 0, 1); sky = hx('#f2a23a')*(1-ray[:, :, None])+hx('#f7c04f')*ray[:, :, None]; d = dots(np.clip(.62-Y/700, 0, .62), 15, .35)[:, :, None]; sky = sky*(1-d)+hx('#dd6a2c')*d; out = out*fg[:, :, None]+sky*(1-fg[:, :, None])
    rel = de*(1-fg)*0+np.where(bg, 1.2, de); e = edge(rel, .022, 3); sil = edge(np.where(bg, 1.6, np.where(de < .52, 0., 1.)).astype(np.float32), .5, 6)*cv2.dilate(e, np.ones((7, 7))); cr = edge(no, .30, 3)*(1-.55*far); ce = edge(col, .16, 3)
    line = np.maximum.reduce([e, sil, cr, ce]); wx, wy = _w[k % 4]*2.2, _w[(k+1) % 4]*2.2; line = cv2.remap(line, X+wx, Y+wy, cv2.INTER_LINEAR); line = ss(.30, .75, cv2.GaussianBlur(line, (0, 0), 1.0))[:, :, None]
    lc = INK*(1-.35*far[:, :, None])+hx('#6a4f63')*.35*far[:, :, None]; out = out*(1-line)+lc*line; r = np.roll(out[:, :, 0], 2, 1); r[:, :2] = out[:, :2, 0]; out = np.dstack([out[:, :, 0]*.45+r*.55, out[:, :, 1], out[:, :, 2]]); out = np.clip(out, 0, 1)*PAPER*1.03
    return np.clip(out*GRAIN[:, :, None], 0, 1)
if __name__ == '__main__':
    import sys
    for a in sys.argv[2:]: cv2.imwrite(f'{sys.argv[1]}/c_{a[-4:]}.jpg', (comic(a)*255).astype(np.uint8)[:, :, ::-1], [1, 94])
