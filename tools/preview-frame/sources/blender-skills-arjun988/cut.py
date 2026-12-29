"""Cuts the film: console -> (sword slash) -> blocks -> (fire tears the page) -> comic -> the page with all three. python3 cut.py <out> <from> <to> <bangers.ttf>"""
import sys, os, math, glob, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
import ink
OUT, A, B, FT = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; W, H = 1920, 1080; os.makedirs(OUT, exist_ok=True); rd = ink.rd; hx = ink.hx; cl = lambda x: min(1., max(0., x)); sm = lambda a, b, x: (lambda q: q*q*q*(q*(6*q-15)+10))(cl((x-a)/(b-a))); Y, X = ink.Y, ink.X
BAY = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], np.float32)/16-.47
def console(f):                                                    # 320x180, 15-bit colour with the ordered dither of the time, enlarged without smoothing
    im = rd(f'con/{f:04d}.png'); im = np.clip(np.clip(im, 0, 1)**.86*1.08, 0, 1); d = np.tile(BAY, (45, 80))[:, :, None]; im = np.floor(np.clip(im*31+d+.5, 0, 31))/31; im = cv2.resize(im.astype(np.float32), (W, H), interpolation=cv2.INTER_NEAREST); return im
def blocks(f): im = cv2.resize(rd(f'blk/{f-f % 2:04d}.png'), (W, H), interpolation=cv2.INTER_LANCZOS4); b = cv2.GaussianBlur(np.clip(im-.72, 0, 1), (0, 0), 22); return np.clip(im+b*.9, 0, 1)
CACHE = {}
def comic(f):
    f -= f % 3
    if f not in CACHE: CACHE.clear(); CACHE[f] = ink.comic(f'com/{f:04d}', f//3)
    return CACHE[f]
def sheet(paint, SS=2):                                              # a flat print layer: colour, mask
    im = Image.new('RGBA', (W*SS, H*SS), (0, 0, 0, 0)); paint(ImageDraw.Draw(im), SS); a = np.asarray(im.resize((W, H), Image.LANCZOS), np.float32)/255; return a[:, :, :3], a[:, :, 3:]
over = lambda im, l, k=1.: im*(1-l[1]*k)+l[0]*l[1]*k
F = lambda s: ImageFont.truetype(FT, int(s)); C = lambda h: tuple(int(h[i:i+2], 16) for i in (1, 3, 5))+(255,)
def box(x, y, w, h, txt, s, col='#f7c04f'):
    def p(d, q): d.polygon([(a*q, b*q) for a, b in ((x+8, y+9), (x+w+8, y+9), (x+w+8, y+h+9), (x+8, y+h+9))], C('#17121c')); d.polygon([(a*q, b*q) for a, b in ((x, y), (x+w, y), (x+w, y+h), (x, y+h))], C(col), C('#17121c'), 5*q); d.text(((x+w/2)*q, (y+h/2)*q), txt, C('#17121c'), F(s*q), 'mm')
    return p
def bubble(cx, cy, rx, ry, tail, txt, s):
    def p(d, q):
        for o, col in ((6, '#17121c'), (0, '#fffaf0')): d.ellipse([(cx-rx-o)*q, (cy-ry-o)*q, (cx+rx+o)*q, (cy+ry+o)*q], C(col))
        (x0, y0), (x1, y1), (tx, ty) = tail; d.polygon([(x0*q, y0*q), (tx*q, ty*q), (x1*q, y1*q)], C('#fffaf0')); d.line([(x0*q, y0*q), (tx*q, ty*q), (x1*q, y1*q)], C('#17121c'), 6*q, 'curve'); d.ellipse([(cx-rx)*q, (cy-ry)*q, (cx+rx)*q, (cy+ry)*q], C('#fffaf0')); d.text((cx*q, cy*q), txt, C('#17121c'), F(s*q), 'mm')
    return p
LATER = sheet(box(58, 54, 250, 92, 'LATER.', 62)); KEEP = sheet(bubble(560, 440, 205, 104, ((420, 505), (505, 530), (436, 610)), 'KEEP IT.', 96))
SEAM = np.array([math.sin(i*1.7)*.5+math.sin(i*.61+1)*.9+math.sin(i*3.9)*.25 for i in range(400)], np.float32)
def slash(a, b, k):                                                 # a blade of light runs from upper left to lower right, the new look is behind it
    u = X*.86+Y*.52; e = -160+k*(1920*.86+1080*.52+330); m = np.clip((e-u)/2+.5, 0, 1)[:, :, None]; w = 60*math.sin(math.pi*cl(k))+4; g = np.exp(-((u-e)/w)**2)[:, :, None]; core = np.clip((w*.26-np.abs(u-e))/3+.5, 0, 1)[:, :, None]; im = a*(1-m)+b*m; return np.clip(im+g*np.array([.55, .62, .75])*.8+core, 0, 1)
def tear(a, b, k):                                                  # the block picture is torn away; paper fibre along the edge
    u = X*.96-Y*.28; j = np.interp((X*.28+Y*.96)/16+40, np.arange(400), SEAM)*20; e = 2080-k*(2080+420)+j; m = np.clip((u-e)/2+.5, 0, 1)[:, :, None]; lip = (np.clip((u-e+34+j*.6)/2+.5, 0, 1)[:, :, None]-m).clip(0, 1); sh = np.exp(-np.clip(u-e, 0, None)/46)[:, :, None]*m*.45; return (a*(1-m)+b*m)*(1-sh)*(1-lip)+hx('#fffaf0')*lip
PAGE = None
def page(cur, k):                                                   # the frame becomes the big panel of a page
    global PAGE
    if PAGE is None:
        P = np.ones((H, W, 3), np.float32)*ink.PAPER*1.0; P = P*ink.GRAIN[:, :, None]; G = []
        for x, im, t in ((330, console(110), 'AS AN OLD CONSOLE GAME'), (970, blocks(180), 'AS BLOCKS')): w, h = 620, 349; P[44:44+h, x:x+w] = cv2.resize(im, (w, h), interpolation=cv2.INTER_AREA); cv2.rectangle(P, (x, 44), (x+w, 44+h), ink.INK.tolist(), 5, cv2.LINE_AA); G.append((x, t))
        P = over(P, sheet(box(352, 336, 372, 50, G[0][1], 36, '#fffaf0'))); P = over(P, sheet(box(992, 336, 190, 50, G[1][1], 36, '#fffaf0'))); PAGE = np.clip(P, 0, 1)
    # target rectangle of the big panel on the page: 330..1590 x 418..1036 (crop of the frame, 16:7.85)
    tx, ty, tw = 330, 414, 1260; th = 626; z = (tw/W)**k; z0 = tw/W; q = (z-z0)/(1-z0); s = z/z0                # page scale so that the panel fills the screen at k=0
    ph = tw*9/16; y0f = ty+th-ph; cx, cy = tx+tw/2, y0f+ph/2; ox, oy = (W/2-cx*s)*q+(1-q)*(W/2-W/2*s), (H/2-cy*s)*q+(1-q)*(H/2-H/2*s); M = np.float32([[s, 0, ox], [0, s, oy]]); im = cv2.warpAffine(PAGE, M, (W, H), flags=cv2.INTER_AREA if s < 1 else cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    f = tw/W*s; Mp = np.float32([[f, 0, tx*s+ox], [0, f, y0f*s+oy]]); pan = cv2.warpAffine(cur, Mp, (W, H), flags=cv2.INTER_AREA); x0, y0, x1, y1 = tx*s+ox, (y0f*q+ty*(1-q))*s+oy, (tx+tw)*s+ox, (ty+th)*s+oy; m = (np.clip(X-x0+.5, 0, 1)*np.clip(x1-X+.5, 0, 1)*np.clip(Y-y0+.5, 0, 1)*np.clip(y1-Y+.5, 0, 1))[:, :, None]; im = im*(1-m)+pan*m; bw = 5*s; o = (np.clip(X-x0+bw, 0, 1)*np.clip(x1-X+bw, 0, 1)*np.clip(Y-y0+bw, 0, 1)*np.clip(y1-Y+bw, 0, 1))[:, :, None]; im = im*(1-(o-m).clip(0, 1))+ink.INK*(o-m).clip(0, 1); return im
def pop(im, l, k, cx, cy):                                          # a lettered layer lands with a small overshoot
    if k <= 0: return im
    s = 1+.10*math.sin(math.pi*cl(k))*(1-cl(k))+(cl(k*2.2)-1)*.55; M = np.float32([[s, 0, cx*(1-s)], [0, s, cy*(1-s)]]); a = cl(k*4); return over(im, (cv2.warpAffine(l[0], M, (W, H)), cv2.warpAffine(l[1][:, :, 0], M, (W, H))[:, :, None]), a)
def frame(f):
    t = f/30
    if f < 121: im = console(f)
    elif f < 133: im = slash(console(f), blocks(f), (f-120)/12)
    elif f < 244: im = blocks(f)
    else:
        c = comic(max(f, 243)); c = pop(c, LATER, (t-8.55)/.3, 180, 100) if t < 9.75 else c; c = pop(c, KEEP, (t-9.55)/.3, 436, 610)
        im = tear(blocks(f), c, sm(244, 258, f)) if f < 258 else page(c, sm(10.95, 11.75, t)) if t > 10.95 else c
    return np.clip(im, 0, 1)
for f in range(A, B): cv2.imwrite(f'{OUT}/{f:04d}.png', (frame(f)*255+.5).astype(np.uint8)[:, :, ::-1], [1, 1])
