"""Draw Your Font preview, the cut: the sheet, the letters lifting off it, the font, and the font at work.
python film.py <work dir> <outdir> <from> <to> [step]   work dir: photo.png, seg/blobs.json, seg/labels.json, mia.ttf, stop.png, news.png, gantry.png"""
import sys, json, math, os, numpy as np, cv2, skia as sk
D, OUT, F0, F1 = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); ST = int(sys.argv[5]) if len(sys.argv) > 5 else 1
W, H, N = 1920, 1080, 366; clamp = lambda x, a=0., b=1.: min(b, max(a, x)); seg = lambda f, a, b: clamp((f-a)/(b-a)); io = lambda x: x*x*x*(x*(6*x-15)+10); out3 = lambda x: 1-(1-x)**3; mix = lambda a, b, k: a+(b-a)*k
rd = lambda n: cv2.imread(f'{D}/{n}').astype(np.float32)/255
PH = rd('photo.png'); PIC = {n: rd(n+'.png') for n in ('stop', 'news', 'gantry') if os.path.exists(f'{D}/{n}.png')}
CX, CY = 460, 180                                              # where the crop given to the skill sits in the photo
lab = json.load(open(f'{D}/seg/labels.json')); bl = json.load(open(f'{D}/seg/blobs.json')); bl = bl['blobs'] if isinstance(bl, dict) else bl; box = {}
for b in bl:
    q = b['box']; box[lab[str(b['id'])]] = (int(q['x0'])+CX, int(q['y0'])+CY, int(q['x1']-q['x0']), int(q['y1']-q['y0']))
def cut(ch):                                                    # the crayon letter itself, lifted off the paper
    x, y, w, h = box[ch]; p = 14; im = PH[y-p:y+h+p, x-p:x+w+p]; paper = np.median(np.concatenate([im[:6].reshape(-1, 3), im[-6:].reshape(-1, 3)]), 0); d = (paper-im).max(2); a = np.clip((d-.07)/.16, 0, 1)
    c = np.clip((im-paper*(1-a[:, :, None]*.97))/np.maximum(a[:, :, None]*.97, .02)+0, 0, 1); c = np.where(a[:, :, None] > .5, im, cv2.blur(np.where(a[:, :, None] > .5, im, 0), (9, 9))/np.maximum(cv2.blur((a > .5).astype(np.float32), (9, 9)), .02)[:, :, None]); return np.dstack([np.clip(c, 0, 1)*a[:, :, None], a]).astype(np.float32), (x+w/2, y+h/2), (w, h)
FT = sk.Typeface.MakeFromFile(f'{D}/mia.ttf'); TXT = 'I AM A FONT NOW!'; SZ = 198; font = sk.Font(FT, SZ); MONO = sk.Font(sk.Typeface.MakeFromFile(f'{D}/mono.ttf'), 38)
tw = font.measureText(TXT); x = W/2-tw/2; BASE = 580; L = []
for ch in TXT:
    g = font.textToGlyphs(ch); r = font.getBounds(g)[0]; adv = font.getWidths(g)[0]
    if ch != ' ': s, c, wh = cut(ch); L.append(dict(ch=ch, x=x, r=(x+r.left(), BASE+r.top(), r.width(), r.height()), s=s, c=c, wh=wh))
    x += adv
Z0 = (1920/2880, 960, 540); CREAM = np.array([.86, .93, .955], np.float32); INK = np.array([.12, .10, .10], np.float32)
T = dict(fly=48, ink=104, stop=140, news=192, sign=252)
def view(im, z, cx, cy):                                       # a slow camera on a still: cx, cy in the picture, z output px per picture px
    M = np.float32([[z, 0, W/2-z*cx], [0, z, H/2-z*cy]]); return cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_AREA if z < .8 else cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
def cam(f): k = io(seg(f, 0, 110)); return mix(.690, .80, k), mix(1440, 1440, k), mix(900, 900, k)
def frame(f):
    if f < T['stop']:
        z, cx, cy = cam(f); im = view(PH, z, cx, cy); g = io(seg(f, T['fly']+4, T['fly']+34)); im = im*(1-g)+CREAM*g
        a = np.zeros((H, W, 4), np.uint8); sf = sk.Surface(a); c = sf.getCanvas(); inkp = sk.Paint(AntiAlias=True, Color=sk.Color(26, 24, 30))
        for i, l in enumerate(L):
            t = seg(f, T['fly']+i*2.2, T['fly']+26+i*2.2); k = io(t); done = seg(f, T['ink']+i*1.1, T['ink']+5+i*1.1); s, (px, py), (w, h) = l['s'], l['c'], l['wh']; X, Y, Rw, Rh = l['r']; sx = (px-cx)*z+W/2; sy = (py-cy)*z+H/2; tx, ty = X+Rw/2, Y+Rh/2; arc = -math.sin(math.pi*k)*(70+20*(i % 3)); ux, uy = mix(sx, tx, k), mix(sy, ty, k)+arc; kx, ky = mix(z, Rw/w, k), mix(z, Rh/h, k); lift = math.sin(math.pi*k); kx *= 1+.18*lift; ky *= 1+.18*lift
            if t <= 0 or done >= 1: 
                if done >= 1: c.drawString(l['ch'], l['x'], BASE, font, inkp)
                continue
            hh, ww = s.shape[:2]; rot = math.radians(9*math.sin(math.pi*k)*(1 if i % 2 else -1)); M = np.float32([[kx*math.cos(rot), -ky*math.sin(rot), 0], [kx*math.sin(rot), ky*math.cos(rot), 0]]); M[:, 2] = np.array([ux, uy])-M[:, :2]@np.array([ww/2, hh/2]); sp = cv2.warpAffine(s, M, (W, H), flags=cv2.INTER_AREA); al = sp[:, :, 3:]*(1-done)
            if lift > .02: q = np.roll(np.roll(sp[:, :, 3], int(26*lift), 0), int(16*lift), 1); y0, y1, x0, x1 = max(0, int(uy-260)), min(H, int(uy+320)), max(0, int(ux-260)), min(W, int(ux+300)); q = cv2.GaussianBlur(q[y0:y1, x0:x1], (0, 0), 4+9*lift)[:, :, None]; im[y0:y1, x0:x1] *= 1-.30*q
            im = im*(1-al)+sp[:, :, :3]*(1-done)
            if done > 0: p = sk.Paint(AntiAlias=True, Color=sk.Color(26, 24, 30, int(255*done))); c.drawString(l['ch'], l['x'], BASE, font, p)
        m = seg(f, T['ink']+8, T['ink']+18)
        if m > 0: s = "Mia'sHand.ttf"; c.drawString(s, W/2-MONO.measureText(s)/2, 760, MONO, sk.Paint(AntiAlias=True, Color=sk.Color(120, 104, 96, int(255*m))))
        o = sf.toarray(colorType=sk.kBGRA_8888_ColorType).astype(np.float32)/255; al = o[:, :, 3:]; im = im*(1-al)+o[:, :, :3]*al                                  # skia hands back straight alpha
    else:
        n, a, b, z0, z1, (x, y), (x2, y2) = [q for q in (('stop', T['stop'], T['news'], .80, .86, (1200, 675), (1170, 668)), ('news', T['news'], T['sign'], .80, .92, (1200, 675), (1200, 640)), ('gantry', T['sign'], N, .80, .97, (1200, 675), (1190, 560))) if q[1] <= f < q[2]][0]
        k = seg(f, a, b+20); im = view(PIC[n], mix(z0, z1, k), mix(x, x2, k), mix(y, y2, k))
    im = im+np.random.default_rng(f).normal(0, .006, (H, W, 1)).astype(np.float32); e = seg(f, N-7, N-1); return (np.clip(im*(1-io(e)), 0, 1)*255+.5).astype(np.uint8)
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for f in range(F0, F1, ST): cv2.imwrite(f'{OUT}/f{f:04d}.png', frame(f), [cv2.IMWRITE_PNG_COMPRESSION, 1])
