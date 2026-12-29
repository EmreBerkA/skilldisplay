"""The Needle: a battle told on an embroidered cloth, and the one who can change it. Every stitch on screen is worked out here.
python film.py <plates> <font.ttf> <out> <from> <to> [step]        1920x1080, 30 fps, 372 frames"""
import sys, math, os
PL, FONT, OUT, F0, F1 = sys.argv[1:6]; F0, F1 = int(F0), int(F1); STEP = int(sys.argv[6]) if len(sys.argv) > 6 else 1
import numpy as np, cv2, skia as sk
cv2.setNumThreads(1); W, H, N = 1920, 1080, 372
cl = lambda x, a=0., b=1.: min(b, max(a, x)); seg = lambda f, a, b: cl((f-a)/(b-a)); io = lambda x: x*x*(3-2*x); io5 = lambda x: x*x*x*(x*(6*x-15)+10); out3 = lambda x: 1-(1-x)**3; mix = lambda a, b, k: a+(b-a)*k
# wools, dyed with plants: madder, woad, weld, and the plain fleece
RED, RUST, BLUE, TEAL, SAGE, GOLD, BUFF, INK, CREAM, PINK = [tuple(c) for c in ((150, 44, 34), (178, 88, 52), (38, 58, 92), (54, 96, 98), (112, 128, 78), (206, 152, 52), (198, 160, 104), (42, 36, 46), (226, 208, 170), (196, 120, 96))]
T = dict(arch=(64, 104), loose=102, hit=144, fall=(147, 171), word=(150, 176), needle=(186, 204), unpick=(204, 242), rise=(224, 242), sew=(246, 268), drag=(248, 300), fire=(296, 312), back=(304, 346))

# ---------- a cloth with three pictures: colour, direction of the thread, outline ----------
class Cloth:
    """One layer of embroidery. Shapes are drawn once in colour and once with the angle of their stitches."""
    def __init__(s, cam):
        s.c, s.a = np.zeros((H, W, 4), np.uint8), np.zeros((H, W, 4), np.uint8); s.sc, s.sa = [sk.Surface.MakeRasterDirect(sk.ImageInfo.Make(W, H, sk.kRGBA_8888_ColorType, sk.kPremul_AlphaType), x) for x in (s.c, s.a)]; s.g = [q.getCanvas() for q in (s.sc, s.sa)]
        cx, cy, z = cam; s.z = z
        for g in s.g: g.translate(W/2, H/2); g.scale(z, z); g.translate(-cx, -cy)
    def push(s, x=0, y=0, sx=1., sy=1., rot=0):
        for g in s.g: g.save(); g.translate(x, y); g.rotate(rot); g.scale(sx, sy)
    def pop(s):
        for g in s.g: g.restore()
    def fill(s, p, col, ang=0., ow=4.2, oc=INK):
        k = int((ang % 180)/180*200)+20                       # 20..219: laid thread at this angle; 255: a line of stem stitch
        s.g[0].drawPath(p, sk.Paint(AntiAlias=True, Color=sk.ColorSetARGB(255, *col))); s.g[1].drawPath(p, sk.Paint(AntiAlias=False, Color=sk.ColorSetARGB(255, k, 0, 0)))
        if ow: s.line(p, oc, ow)
    def line(s, p, col, w=4.2):
        s.g[0].drawPath(p, sk.Paint(AntiAlias=True, Style=sk.Paint.kStroke_Style, StrokeWidth=w, StrokeJoin=sk.Paint.kRound_Join, StrokeCap=sk.Paint.kRound_Cap, Color=sk.ColorSetARGB(255, *col)))
        tw = sk.Paint(AntiAlias=True, Style=sk.Paint.kStroke_Style, StrokeWidth=w*.55, StrokeCap=sk.Paint.kButt_Cap, Color=sk.ColorSetARGB(255, *[min(255, int(c*1.38+16)) for c in col]), PathEffect=sk.DashPathEffect.Make([w*1.5, w*.75], 0)); s.g[0].drawPath(p, tw)
        s.g[1].drawPath(p, sk.Paint(AntiAlias=False, Style=sk.Paint.kStroke_Style, StrokeWidth=w, StrokeJoin=sk.Paint.kRound_Join, StrokeCap=sk.Paint.kRound_Cap, Color=sk.ColorSetARGB(255, 255, 0, 0)))
    def get(s): s.sc.flushAndSubmit(); s.sa.flushAndSubmit(); c = s.c.astype(np.float32)/255; return c, s.a[:, :, 0]
P = lambda d: sk.Path() if not d else __import__('skia').ParsePath.FromSVGString(d) if hasattr(sk, 'ParsePath') else svg(d)
def svg(d):
    import re
    tk = re.findall(r'[MLCQZHV]|-?\d*\.?\d+', d); p = sk.Path(); i = 0; cur = (0, 0); c = None
    def n(): nonlocal i; v = float(tk[i]); i += 1; return v
    while i < len(tk):
        if tk[i].isalpha(): c = tk[i]; i += 1
        if c == 'Z': p.close(); continue
        if c == 'M': cur = (n(), n()); p.moveTo(*cur); c = 'L'
        elif c == 'L': cur = (n(), n()); p.lineTo(*cur)
        elif c == 'H': cur = (n(), cur[1]); p.lineTo(*cur)
        elif c == 'V': cur = (cur[0], n()); p.lineTo(*cur)
        elif c == 'Q': a, b = n(), n(); cur = (n(), n()); p.quadTo(a, b, *cur)
        elif c == 'C': a = [n() for _ in range(4)]; cur = (n(), n()); p.cubicTo(*a, *cur)
    return p
P = svg
def circ(x, y, r, r2=None): return sk.Path().addOval(sk.Rect.MakeLTRB(x-r, y-(r2 or r), x+r, y+(r2 or r)))
def taper(pts, ws):                                            # a limb: a line with a width at each point
    pts = [np.array(p, float) for p in pts]; L, R = [], []
    for i, p in enumerate(pts): t = pts[min(i+1, len(pts)-1)]-pts[max(i-1, 0)]; t = t/(np.linalg.norm(t)+1e-6); n = np.array([-t[1], t[0]]); L.append(p+n*ws[i]/2); R.append(p-n*ws[i]/2)
    q = L+R[::-1]; p = sk.Path(); m = lambda a, b: (a+b)/2; s0 = m(q[-1], q[0]); p.moveTo(*s0)
    for i in range(len(q)): e = m(q[i], q[(i+1) % len(q)]); p.quadTo(*q[i], *e)
    p.close(); return p

# ---------- thread ----------
yy, xx = np.meshgrid(np.arange(H, dtype=np.float32), np.arange(W, dtype=np.float32), indexing='ij')
def h2(a, b): v = np.sin(a*127.1+b*311.7)*43758.5453; return v-np.floor(v)
LD = np.array([-.55, -.62, .56]); LD = LD/np.linalg.norm(LD)      # candlelight from the upper left
nz = [cv2.resize(cv2.GaussianBlur(np.random.default_rng(s).random((270, 480)).astype(np.float32), (0, 0), r), (1024, 1024)) for s, r in ((1, 2), (2, 7), (3, 1))]; nz = [(q-q.mean())/q.std() for q in nz]
def noise(i, X, Y, s): return cv2.remap(nz[i], (X/s*1024 % 1024).astype(np.float32), (Y/s*1024 % 1024).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
def linen(X, Y, z):
    p = 5.2; u, v = X/p+.10*noise(0, X, Y, 700), Y/p+.10*noise(1, X, Y, 800); iu, iv = np.floor(u), np.floor(v); fu, fv = u-iu, v-iv; k = np.clip((z*p-1.7)/2.6, 0, 1); over = ((iu+iv) % 2)
    a = np.sqrt(np.clip(1-(2*fu-1)**2, 0, 1))*(.62+.38*np.sin(math.pi*fv)); b = np.sqrt(np.clip(1-(2*fv-1)**2, 0, 1))*(.62+.38*np.sin(math.pi*fu)); w = np.where(over > 0, a, b); t = .87+.13*np.where(over > 0, h2(iu, 3.), h2(iv, 7.))
    s = (.80+.22*w)*(.94+.06*t/.93)*k+(1-k)*.93; s = s*(1+.030*noise(1, X, Y, 2600)+.022*noise(0, X, Y, 1100)); return np.float32([.80, .705, .545])[None, None]*s[:, :, None]
def wool(col, ang, X, Y, z):
    th = (ang.astype(np.float32)-20)/200*math.pi; c, s = np.cos(th), np.sin(th); PT, SL = 6.0, 58.; al, ac = X*c+Y*s, -X*s+Y*c; ac = ac+.9*noise(0, X, Y, 500); u = ac/PT; k = np.floor(u); f = u-k; r = h2(k, np.floor(th*9)); v = al/SL+r*7.; m = np.floor(v); g = v-m
    n = 2*f-1; hz = np.sqrt(np.clip(1-n*n, 0, 1)); lx, ly = LD[0]*c+LD[1]*s, -LD[0]*s+LD[1]*c; lam = np.clip(n*ly+hz*LD[2], 0, 1); tone = .86+.28*h2(k, m)*.9+.05*np.sin((al*.9+k*2.1)); end = 1-.42*np.exp(-(np.minimum(g, 1-g)*SL/2.6)**2)
    tie = np.floor(al/26); ft = al/26-tie; couch = np.exp(-((ft-.5)*26/1.9)**2)*.0                                                                     # the couching thread that holds the laid ones down
    spec = np.clip(hz*.86+n*ly*.5, 0, 1)**22*.16; sh = (.34+.92*lam)*tone*end+spec; kz = np.clip((z*PT-1.5)/2.4, 0, 1); sh = sh*kz+(1-kz)*(.90*(.93+.14*h2(k, m)))
    tb = np.floor(al/30.); q = np.abs(al/30.-tb-.5)*30.; cl_ = np.clip(1.5-q/1.5, 0, 1)*kz; sh = sh*(1-.30*cl_)+.0; line = ang > 230; L_ = .92+.10*noise(2, X, Y, 260); return col*np.where(line, L_, sh)[:, :, None]
def grid(cam): cx, cy, z = cam; return (xx-W/2)/z+cx, (yy-H/2)/z+cy

# ---------- horses, men, a king ----------
def leg(c, hip, a, b, L1, L2, w, col, ang=80):
    k = (hip[0]+L1*math.sin(a), hip[1]+L1*math.cos(a)); f = (k[0]+L2*math.sin(b), k[1]+L2*math.cos(b)); c.fill(taper([hip, ((hip[0]+k[0])/2, (hip[1]+k[1])/2), k, ((k[0]+f[0])/2, (k[1]+f[1])/2), f], [w, w*.74, w*.42, w*.34, w*.36]), col, ang)
    c.fill(taper([f, (f[0]+8, f[1]+9), (f[0]+17, f[1]+14)], [w*.36, w*.5, w*.40]), INK, 0, 0)
GAL = [((.75, .20), (.35, -.5), (-.75, -.15), (-.35, .35)), ((.35, -.45), (.85, .30), (-.25, .45), (-.80, -.25)), ((.05, -.9), (.45, -.35), (.30, -.20), (-.15, .55))]
def horse(c, col, far, ph, mane=RUST, rear=0.):
    g = GAL[int(ph) % 3] if rear <= 0 else ((1.35, .1), (1.75, .65), (.42, -.10), (.05, -.42)); fh = 1 if rear <= 0 else .92
    leg(c, (92, -118), *g[1], 66*fh, 60*fh, 44, far); leg(c, (-118, -122), *g[3], 70, 66, 50, far)
    c.line(P('M-160 -168 C-206 -176 -226 -140 -232 -96'), mane, 13); c.line(P('M-160 -160 C-196 -160 -212 -124 -214 -84'), mane, 9)
    body = P('M-168 -146 C-172 -190 -120 -198 -84 -190 C-30 -178 10 -184 48 -196 C76 -214 92 -252 118 -284 C126 -296 134 -304 140 -318 L150 -298 C176 -290 200 -262 218 -240 C226 -228 214 -214 200 -218 C184 -222 172 -230 158 -230 C150 -204 146 -176 136 -146 C126 -106 88 -90 40 -92 C-10 -94 -46 -98 -84 -92 C-136 -84 -166 -110 -168 -146 Z')
    c.fill(body, col, 18); leg(c, (100, -112), *g[0], 68*fh, 62*fh, 48, col); leg(c, (-104, -118), *g[2], 72, 68, 54, col)
    for i in range(7): x, y = 134-i*13.5, -312+i*17.5; c.line(P(f'M{x} {y} C{x-22} {y-4} {x-30} {y+14} {x-34} {y+26}'), mane, 8)
    c.line(circ(172, -268, 5), INK, 4); c.line(P('M206 -222 C196 -214 190 -218 186 -224 M150 -244 C168 -262 186 -262 200 -246 M150 -244 C120 -224 84 -212 40 -206'), RED, 5)
def mailman(c, col=TEAL, arm=None, helm=True, face=CREAM):
    c.fill(P('M-34 -84 C-38 -30 -38 -8 -34 6 L34 8 C36 -12 36 -40 30 -84 C16 -96 -20 -96 -34 -84 Z'), col, 90)
    for y in range(-74, 4, 17):
        for x in (range(-24, 28, 17) if (y//17) % 2 else range(-16, 28, 17)): c.line(circ(x, y, 5.6), INK, 3)
    c.fill(circ(2, -108, 20, 23), face, 0); c.line(P('M10 -112 L14 -112 M22 -106 L26 -100 L20 -99 M10 -92 L20 -93'), INK, 3.4)
    if helm: c.fill(P('M-22 -112 C-22 -140 -8 -152 4 -164 C14 -152 26 -140 26 -114 Z'), BUFF, 60); c.line(P('M-24 -112 H28 M23 -112 L25 -98'), INK, 6)
def kite(c, col, dev, x=-14, y=-34, s=.92, rot=12):
    c.push(x, y, s, s, rot); c.fill(P('M-36 -56 C-20 -78 20 -78 36 -56 C38 -10 20 60 0 98 C-20 60 -38 -10 -36 -56 Z'), col, 90, 7, GOLD if col != GOLD else RED); 
    if dev == 0: c.line(P('M0 -62 V78 M-32 -22 H32'), CREAM, 9)
    elif dev == 1: c.line(P('M-16 40 C22 34 14 6 -4 2 C-26 -4 -20 -38 4 -40 L16 -48 M4 -40 L14 -32'), CREAM, 8)
    else: c.fill(circ(0, -22, 13), GOLD, 0); [c.line(circ(24*math.cos(q), -22+24*math.sin(q), 3.4), CREAM, 4) for q in np.arange(0, 6.2, 1.05)]
    c.pop()
def rider(c, x, y, i, f, s=1.):
    cs = [(RUST, BLUE, GOLD, RED, 0), (BLUE, RED, RUST, GOLD, 1), (SAGE, RUST, BLUE, BLUE, 2), (GOLD, TEAL, RED, TEAL, 0), (TEAL, GOLD, RED, RUST, 1)][i % 5]; ph = f//4+i*2; b = [0, -9, -4][int(ph) % 3]; c.push(x, y+b, s, s, [-1.5, 1.5, 0][int(ph) % 3]); horse(c, cs[0], cs[1], ph, cs[2]); c.push(-22, -196)
    c.fill(taper([(4, 0), (26, 40), (22, 92), (40, 98)], [34, 28, 19, 15]), cs[3], 80); mailman(c, [TEAL, SAGE, RUST][i % 3]); kite(c, cs[3], cs[4]); tip = (212, -112+10*math.sin(i*2.)); c.line(P(f'M-96 -34 L{tip[0]} {tip[1]}'), BUFF, 7); c.fill(P(f'M{tip[0]} {tip[1]-9} L{tip[0]+34} {tip[1]-9} L{tip[0]} {tip[1]+7} Z'), INK, 0, 0)
    fl = 7*math.sin(f/4.+i); c.fill(P(f'M{tip[0]-14} {tip[1]-2} L{tip[0]-22} {tip[1]-48} C{tip[0]-50} {tip[1]-54+fl} {tip[0]-70} {tip[1]-34} {tip[0]-104} {tip[1]-30+fl} L{tip[0]-72} {tip[1]-16} L{tip[0]-96} {tip[1]+2+fl} C{tip[0]-60} {tip[1]-2} {tip[0]-40} {tip[1]+8} {tip[0]-14} {tip[1]+4} Z'), cs[2], 0); c.pop(); c.pop()
def archer(c, x, y, i, f, draw):
    k = io5(seg(f, 309-i*3, 319-i*3)); c.push(x-60*k, y+6*k, 1, 1, -84*k); col = [RED, SAGE, BLUE][i % 3]; c.fill(taper([(-10, -92), (-24, -44), (-34, 0)], [32, 24, 15]), [BUFF, RED, GOLD][i % 3], 80); c.fill(taper([(12, -92), (26, -46), (30, 0)], [32, 24, 15]), [BUFF, RED, GOLD][i % 3], 80); c.fill(P('M-44 4 L-36 -8 L-14 2 Z M20 4 L26 -8 L50 2 Z'), INK, 0, 0)
    c.push(0, -96, 1.05, 1.05, -6); mailman(c, col, helm=i != 1); 
    if i == 1: c.fill(P('M-22 -112 C-26 -142 24 -146 26 -116 C10 -124 -8 -124 -22 -112 Z'), RUST, 30)
    c.pop(); hx, hy = 84, -196; sx = mix(66, 4, draw); c.fill(taper([(8, -166), (46, -184), (hx, hy)], [22, 18, 14]), col, 0); c.fill(taper([(-6, -164), (-34, -170), (sx, -194)], [22, 18, 13]), col, 0); c.line(P(f'M{hx-22} {hy-92} C{hx+30} {hy-50} {hx+30} {hy+50} {hx-22} {hy+92}'), RUST, 9); c.line(P(f'M{hx-22} {hy-92} L{sx} {hy} L{hx-22} {hy+92}'), INK, 3); 
    if draw > .3: c.line(P(f'M{sx} {hy} L{sx+126} {hy-4}'), BUFF, 5)
    c.pop()
def arrow(c, x, y, rot, s=1.): c.push(x, y, s, s, rot); c.line(P('M-74 0 L60 0'), BUFF, 6); c.fill(P('M56 -9 L88 0 L56 9 Z'), INK, 0, 0); c.line(P('M-74 0 L-90 -11 M-62 0 L-78 -11 M-74 0 L-90 11 M-62 0 L-78 11'), RED, 4.5); c.pop()
KX, KY = 3900, 792
def king(c, f):
    """the king on his rearing horse; fallen 0..1 tips him back over the tail"""
    fall = io5(seg(f, *T['fall']))*(1-io5(seg(f, *T['rise']))); fall = round(fall*7)/7; win = seg(f, 262, 276) > 0; c.push(KX, KY, 1.28, 1.28); c.push(0, 0, 1, 1, -24); horse(c, GOLD, RUST, 0, RED, rear=1); c.fill(P('M-64 -194 C-30 -178 20 -182 40 -192 L46 -150 C10 -138 -40 -138 -70 -152 Z'), RED, 90); c.pop()
    c.push(-58, -186, 1.1, 1.1, -8-82*fall); c.push(-54*fall, 40*fall)
    c.fill(P(f'M-18 -78 C-60 -66 -92 -10 -124 {34-30*fall} C-96 40 -70 30 -44 36 C-34 10 -28 -20 -16 -60 Z'), BLUE, 60); c.fill(taper([(4, 0), (30, 36), (24, 88), (44, 94)], [36, 30, 20, 16]), BLUE, 80); c.fill(P('M-34 -86 C-40 -30 -40 -8 -38 12 L36 14 C38 -12 38 -40 30 -86 C16 -98 -20 -98 -34 -86 Z'), RED, 90); c.line(P('M-36 -14 H34 M-38 4 H36'), GOLD, 7); c.line(P('M-2 -88 V-16'), GOLD, 7)
    c.fill(circ(2, -112, 21, 24), CREAM, 0); c.line(P('M10 -116 L15 -116 M23 -110 L27 -103 L21 -102') if fall < .5 else P('M8 -119 L15 -112 M15 -119 L8 -112 M23 -110 L27 -103 L21 -102'), INK, 3.6); c.fill(P('M-6 -100 C2 -92 14 -94 23 -99 C24 -76 10 -66 4 -62 C-6 -72 -12 -88 -6 -100 Z'), RUST, 90, 3); c.fill(P('M-26 -128 L-34 -166 L-15 -147 L0 -176 L14 -147 L34 -164 L27 -126 C10 -134 -10 -134 -26 -128 Z'), GOLD, 90)
    for q in ((-34, -168), (0, -179), (34, -167)): c.fill(circ(*q, 5.5), RED, 0, 0)
    up = -1.05-.9*fall+(.35 if win else 0); e = (22+44*math.cos(up), -66+44*math.sin(up)); h = (e[0]+42*math.cos(up-.15), e[1]+42*math.sin(up-.15)); c.fill(taper([(18, -68), e, h], [26, 21, 14]), RED, 0); d = up-.25; t = (h[0]+122*math.cos(d), h[1]+122*math.sin(d)); c.fill(taper([h, ((h[0]+t[0])/2, (h[1]+t[1])/2), t], [13, 12, 3]), (150, 158, 160), math.degrees(d), 3.4); n = (-math.sin(d), math.cos(d)); g = (h[0]+9*math.cos(d), h[1]+9*math.sin(d)); c.line(P(f'M{g[0]-19*n[0]} {g[1]-19*n[1]} L{g[0]+19*n[0]} {g[1]+19*n[1]}'), GOLD, 8)
    c.pop(); c.pop(); c.pop()
# ---------- the dragon, sewn from the tail to the teeth ----------
DP = [(KX+x, y) for x, y in ((930, 730), (1010, 620), (930, 500), (770, 480), (640, 580), (480, 690), (260, 680), (60, 600), (-120, 500), (-270, 410), (-420, 410), (-540, 470))]
def spline(P_, n):
    P_ = [np.array(p, float) for p in P_]; o = []
    for i in range(n+1): t = i/n*(len(P_)-1); k = min(int(t), len(P_)-2); u = t-k; a, b, c, d = P_[max(0, k-1)], P_[k], P_[k+1], P_[min(len(P_)-1, k+2)]; o.append(.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
    return np.array(o)
def dragon(c, f, k):
    if k <= 0: return
    p = spline(DP, 220); w = .5*np.sin(np.arange(221)/16-f/9.)*6; p[:, 1] += w*np.linspace(1, .2, 221); th = np.interp(np.arange(221), [0, 30, 90, 140, 175, 205, 220], [3, 22, 54, 82, 74, 48, 44]); m = int(220*min(1, k/.72)); 
    if m < 4: return
    wk = seg(k, .55, .85)
    if wk > 0:                                                 # the wing behind
        fl = 10*math.sin(f/7.); b = p[112]; Q = lambda x, y, q=1.: f'{b[0]+x*wk:.1f} {b[1]+y*wk+fl*q:.1f}'; tips = [(270, -300), (365, -190), (330, -70)]
        c.fill(P(f'M{Q(-60, -6, 0)} C{Q(-40, -170)} {Q(90, -290)} {Q(*tips[0])} C{Q(240, -230)} {Q(270, -200)} {Q(*tips[1])} C{Q(270, -150)} {Q(270, -110)} {Q(*tips[2])} C{Q(230, -70)} {Q(150, -20)} {Q(70, 0, 0)} Z'), GOLD, 155); [c.line(P(f'M{Q(-20, -10, 0)} Q{Q(t[0]*.35, t[1]*.75)} {Q(*t)}'), RED, 6) for t in tips]
    idx = np.linspace(0, m, 46).astype(int); c.fill(taper(p[idx], th[idx]), RED, 32, 5.5)
    for i in range(10, m-4, 7):                                # scales, belly, the comb down its back
        q, t = p[i], p[min(i+2, 220)]-p[i]; t = t/np.linalg.norm(t); n_ = np.array([t[1], -t[0]])*-1; n_ = -n_; r = th[i]/2; a, b = q-n_*r*.95, q-n_*r*1.0-t*3; c.fill(P(f'M{a[0]-t[0]*9} {a[1]-t[1]*9} L{(a-n_*(10+r*.30)-t*9)[0]} {(a-n_*(10+r*.30)-t*9)[1]} L{a[0]+t[0]*9} {a[1]+t[1]*9} Z'), GOLD, 90, 3); 
        if r > 14: u, v = q-n_*r*.42, q+n_*r*.30; c.line(P(f'M{u[0]} {u[1]} Q{(q+t*13)[0]} {(q+t*13)[1]} {v[0]} {v[1]}'), GOLD, 4.2)
    if k > .72:                                                # the head
        hk = io(seg(k, .72, .95)); q = p[220]; c.push(q[0]+6, q[1]+4, -hk, hk, -10); jaw = 16+14*seg(f, *T['fire']); c.push(10, 8, 1, 1, jaw); c.fill(P('M-20 -8 C20 4 70 10 128 4 C120 22 60 34 10 26 C-10 22 -24 8 -20 -8 Z'), RED, 0, 5); [c.fill(P(f'M{x} 6 L{x+7} -14 L{x+14} 7 Z'), CREAM, 90, 3) for x in (52, 78, 102)]; c.pop()
        c.fill(P('M-34 -28 C-20 -52 20 -58 48 -46 C84 -42 124 -34 140 -14 C142 0 128 6 112 2 C70 0 30 6 -10 12 C-34 10 -42 -8 -34 -28 Z'), RED, 8, 5.5); [c.fill(P(f'M{x} 0 L{x+8} 22 L{x+15} -1 Z'), CREAM, 90, 3) for x in (58, 84, 108)]; c.fill(P('M-18 -44 C-40 -70 -66 -78 -92 -74 C-72 -60 -56 -40 -34 -24 Z'), GOLD, 20, 4); c.fill(P('M12 -50 C-2 -80 -22 -96 -46 -100 C-34 -80 -24 -58 -10 -44 Z'), GOLD, 20, 4); c.fill(circ(38, -28, 11), GOLD, 0, 3.4); c.fill(circ(41, -28, 4), INK, 0, 0); c.line(P('M122 -18 L128 -14'), INK, 5); c.pop()
FIRE = [(KX-672, 505), (KX-800, 560), (KX-950, 625), (KX-1120, 690), (KX-1300, 735)]
def fire(c, f, k):
    if k <= 0: return
    p = spline(FIRE, 40); m = max(3, int(40*k)); 
    for j, (col, w, o) in enumerate(((RED, 1., 0), (RUST, .70, 6), (GOLD, .40, 10))):
        q = p[:m+1].copy(); q[:, 1] += o; ws = [w*(10+150*(i/40)**.8+20*math.sin(i*.9+f//3*1.7+j))*(1 if i < m-1 else .3) for i in range(m+1)]; ii = np.linspace(0, m, 16).astype(int); c.fill(taper(q[ii], np.array(ws)[ii]), col, 20+j*10, 4 if j == 0 else 0)
# ---------- letters and borders ----------
tf = sk.Typeface.MakeFromFile(FONT) if hasattr(sk.Typeface, 'MakeFromFile') else sk.FontMgr().makeFromFile(FONT)
def word(t, x, y, size, tr=6):
    fo = sk.Font(tf, size); o = []; 
    for ch in t:
        g = fo.unicharToGlyph(ord(ch)); 
        if ch != ' ': p = sk.Path(); fo.getPath(g, None).transform(sk.Matrix.Translate(x, y), p) if False else p.addPath(fo.getPath(g), x, y); o.append((p, x)) 
        x += fo.getWidths([g])[0]+tr
    return o, x
def text(c, t, cx, y, size, cols, n=None, only=None):
    _, w = word(t, 0, 0, size); L_, _ = word(t, cx-w/2, y, size)
    for i, (p, x) in enumerate(L_):
        if n is not None and i >= n: break
        c.fill(p, cols[i % len(cols)], 90 if i % 2 else 0, 2.6)
LINES = [(1000, 'HERE THE ARMY RIDES'), (2540, 'HERE THE ARROWS FLY')]
def border(c, x0, x1):
    for y0, y1, s in ((62, 158, 1), (922, 1018, -1)):
        c.line(P(f'M{x0} {y0} H{x1}'), INK, 5); c.line(P(f'M{x0} {y1} H{x1}'), INK, 5); i0 = int(x0//150)
        for i in range(i0, int(x1//150)+1):
            x = i*150; c.line(P(f'M{x} {y1-4} L{x+44} {y0+4} M{x+16} {y1-4} L{x+60} {y0+4}'), [RED, TEAL, GOLD][i % 3], 6); X_, Y_ = x+104, (y0+y1)/2; c.push(X_, Y_, .9 if (i % 2) else -.9, .9); col = [RUST, SAGE, BLUE, GOLD][i % 4]
            if i % 3 == 0: c.fill(P('M-34 14 C-40 -8 -20 -20 0 -14 C10 -34 26 -34 30 -24 L42 -18 L30 -14 C28 4 14 18 -4 18 C-14 30 -26 28 -34 14 Z'), col, 20, 3.4); c.line(P('M-28 10 C-10 12 4 4 10 -8 M0 18 V34 M-10 18 V34'), INK, 3)
            elif i % 3 == 1: c.fill(P('M-40 12 C-30 -10 -10 -12 10 -10 C16 -26 34 -28 42 -16 C36 -10 30 -6 26 -2 C22 12 8 16 -8 14 L-16 30 L-22 14 Z'), col, 40, 3.4); c.line(P('M-40 12 C-56 4 -52 -20 -34 -24 C-24 -24 -22 -14 -30 -12 M10 14 L14 30'), INK if col != BLUE else GOLD, 4)
            else: c.line(P('M0 34 V-8 M0 6 C-20 4 -26 -10 -22 -24 M0 6 C20 4 26 -10 22 -24 M0 -8 C-8 -20 -4 -30 0 -36 C4 -30 8 -20 0 -8'), SAGE, 6); [c.fill(circ(x_, y_, 6), RED, 0, 0) for x_, y_ in ((-22, -26), (22, -26), (0, -38))]
            c.pop()
CX0, CX1, CY0, CY1 = -700, 5620, -40, 1120                    # the cloth itself
def cam(f):
    if f < T['loose']+4: k = io5(seg(f, 58, 106)); x = mix(700+3.0*f, 2640, k); return x, 540, mix(1.0, 1.16, k)
    k = io5(seg(f, T['loose'], T['hit']+2)); x, y, z = mix(2640, KX-60, k), mix(540, 520, k), mix(1.16, 1.10, k); k = io5(seg(f, 176, 204)); x, z, y = mix(x, KX+20, k), mix(z, 1.0, k), mix(y, 540, k); k = io5(seg(f, *T['back'])); return mix(x, 3960, k), mix(y, 540, k), z*(.548/1.0)**k
def chest(f):
    fall = io5(seg(f, *T['fall']))*(1-io5(seg(f, *T['rise']))); fall = round(fall*7)/7; r = math.radians(-8-82*fall); x, y = -34-54*fall, -58+40*fall; x, y = 1.1*(x*math.cos(r)-y*math.sin(r)), 1.1*(x*math.sin(r)+y*math.cos(r)); return KX+1.28*(x-58), KY+1.28*(y-186), -82*fall
CH = chest(0); AR = lambda k: (mix(2790, CH[0]-62, k), mix(612, CH[1]-34, k)-150*math.sin(k*math.pi), mix(-20, 29, k))
def needle_at(f):   # point of the needle on the cloth, tilt, height above it
    w = lambda a, b, x0, y0, x1, y1, n: (mix(x0, x1, seg(f, a, b)), mix(y0, y1, seg(f, a, b))+0, abs(math.sin(seg(f, a, b)*math.pi*n)))
    if f < T['needle'][0]: return None
    if f < T['unpick'][0]: k = out3(seg(f, *T['needle'])); return mix(4900, AXY[0]+60, k), mix(-300, AXY[1]-20, k), -38, 1-.75*k
    if f < 222: x, y, h = w(204, 222, AXY[0]+60, AXY[1]-20, AXY[0]-70, AXY[1]-70, 4); return x, y, -38, h*.35
    if f < T['unpick'][1]: x, y, h = w(222, 242, WORDX[1], 282, WORDX[0], 282, 5); return x, y-16*h, -38, h*.35
    if f < T['sew'][0]: k = io(seg(f, 242, 246)); return WORDX[0], 282, -38, .2
    if f < T['sew'][1]: x, y, h = w(246, 268, WORDX[0], 282, WORDX[0]+(WORDX[1]-WORDX[0])*.86, 282, 4); return x, y-16*h, -38, h*.35
    if f < 300: p = spline(DP, 220); k = seg(f, 266, 296); q = p[int(220*(.25+.75*k))]; h = abs(math.sin(k*math.pi*6)); return q[0]+20, q[1]-10, -38, h*.4
    k = io5(seg(f, 300, 330)); return mix(DP[-1][0], 4640, k), mix(DP[-1][1], 420, k), mix(-38, -28, k), .25*(1-k)
AXY = (chest(200)[0]-10, chest(200)[1]-30); WORDX = (4205, 4510); WCX = KX-60; Y_T = 300
def rdp(n): p = cv2.imread(f'{PL}/{n}.png', -1).astype(np.float32)/255; a = p[:, :, 3:] if p.shape[2] == 4 else np.ones(p.shape[:2]+(1,), np.float32); return np.dstack([p[:, :, 2::-1]*a, a])
NEE, CRO, TAB = rdp('needle'), rdp('crown'), rdp('table')
_h, _w = CRO.shape[:2]; _u, _v = np.linspace(0, 1, _w)[None], np.linspace(0, 1, _h)[:, None]; CRO *= np.clip(np.minimum(np.minimum(_u, 1-_u), np.minimum(_v, 1-_v))/.09, 0, 1)[:, :, None].astype(np.float32)      # its shadow ends softly
def paste(im, p, x, y, w, rot, camv, ax=.5, ay=.5, k=1.):      # a plate at a place on the table; w wide in cloth pixels, (ax, ay) is its anchor
    cx, cy, z = camv; h_, w_ = p.shape[:2]; s = w/w_*z; r = math.radians(rot); c, q = s*math.cos(r), s*math.sin(r); X_, Y_ = (x-cx)*z+W/2, (y-cy)*z+H/2; M = np.float32([[c, -q, X_-c*ax*w_+q*ay*h_], [q, c, Y_-q*ax*w_-c*ay*h_]]); o = cv2.warpAffine(p, M, (W, H), flags=cv2.INTER_LINEAR if s > .6 else cv2.INTER_AREA); im *= (1-o[:, :, 3:]*k); im += o[:, :, :3]*k; return o[:, :, 3]
def lin(c): g = c.mean(2, keepdims=True); return np.clip(g+(c-g)*.86, 0, 1)**2.2
def stitch(base, lay, X, Y, z, hold=None, rel=1.):
    col, ang = lay; a = col[:, :, 3].copy(); 
    if hold is not None: a *= hold
    if a.max() <= 0: return base
    rgb = col[:, :, :3]/np.maximum(col[:, :, 3:], .02); b = cv2.GaussianBlur(a, (0, 0), 3.2*z+.4); d = 4.2*z; M = np.float32([[1, 0, d], [0, 1, d*1.1]]); sh = np.clip(cv2.warpAffine(b, M, (W, H))-a*.6, 0, 1); pk = np.clip(cv2.GaussianBlur(a, (0, 0), 7*z)-a, 0, 1)
    base = base*(1-.46*sh-.05*pk)[:, :, None]; w = wool(lin(rgb), ang, X, Y, z); return base*(1-a[:, :, None])+w*a[:, :, None]
def thr(X, Y, x0, x1, k, jit=60):                               # a front that crosses from x0 to x1, a thread at a time
    r = h2(np.floor(Y/6.), 5.)*jit; return np.clip((x0+(x1-x0)*k*(1+jit/abs(x1-x0))-X-r)/3+.5, 0, 1) if x1 > x0 else np.clip((X-r-(x0+(x1-x0)*k))/3+.5, 0, 1)
def visible(cv_, x0, x1): cx, cy, z = cv_; return x1 > cx-W/2/z-60 and x0 < cx+W/2/z+60
def frame(f):
    cv_ = cam(f); cx, cy, z = cv_; X, Y = grid(cv_); im = linen(X, Y, z)
    s = Cloth(cv_); xa, xb = max(CX0+60, cx-W/2/z-200), min(4760, cx+W/2/z+200); border(s, xa, xb)
    s.line(P(f'M{xa} {806} C{xa+300} {798} {xb-500} {816} {xb} {806}'), RUST, 8); s.line(P(f'M{xa} {822} C{xa+400} {814} {xb-300} {834} {xb} {822}'), SAGE, 6)
    if visible(cv_, 0, 2300):
        for i in range(5, -1, -1): rider(s, -170+i*318+4.6*min(f, 112), 800+(i % 2)*8, i, min(f, 112), .98)
        if visible(cv_, 600, 1500): text(s, LINES[0][1], 1010, Y_T, 92, (RED, BLUE, TEAL))
    if visible(cv_, 1900, 3250):
        for i in range(3): archer(s, 2370+i*165, 806, i, f, 1-.98*(f >= T['loose']+[4, 2, 0][i]))
        text(s, LINES[1][1], 2525, Y_T, 92, (BLUE, RED, TEAL))
    im = stitch(im, s.get(), X, Y, z)
    if f >= T['drag'][0]:
        k = seg(f, *T['drag']); d = Cloth(cv_); dragon(d, f, k); fire(d, f, io(seg(f, *T['fire']))); im = stitch(im, d.get(), X, Y, z)
    if visible(cv_, 3150, 4600):
        s = Cloth(cv_); king(s, f); text(s, 'HERE THE KING', WCX-140, Y_T, 92, (RED, BLUE, TEAL)); im = stitch(im, s.get(), X, Y, z)
        # the arrow, the word: sewn, unpicked, sewn again
        if f >= T['hit'] and f < T['unpick'][1]:
            s = Cloth(cv_); fk = io5(seg(f, *T['fall'])); q = chest(f); r = 29+q[2]; x, y = q[0]-70*math.cos(math.radians(r)), q[1]-70*math.sin(math.radians(r))
            arrow(s, x, y, r, 1.25); u = seg(f, 206, 224); im = stitch(im, s.get(), X, Y, z, thr(X, Y, x+130, x-150, u, 40) if 0 < u < 1 else None if u <= 0 else X*0)
            loose(im, f, u, (x+60, y+50), (x-80, y-60), RED, cv_)
        if f >= T['word'][0] and f < T['unpick'][1]:
            s = Cloth(cv_); text(s, 'FALLS', (WORDX[0]+WORDX[1])/2, Y_T, 92, (RED,), n=int(seg(f, *T['word'])*5.99)); u = seg(f, 224, 242); im = stitch(im, s.get(), X, Y, z, 1-thr(X, Y, WORDX[1]+60, WORDX[0]-60, 1-u, 40)*0 if u <= 0 else thr(X, Y, WORDX[0]-70, WORDX[1]+90, 1-u, 30)); loose(im, f, u, (mix(WORDX[1]+40, WORDX[0], u), 270), None, RED, cv_)
        if f >= T['sew'][0]:
            s = Cloth(cv_); text(s, 'WINS', (WORDX[0]+WORDX[1])/2-10, Y_T, 92, (RED,)); u = seg(f, *T['sew']); im = stitch(im, s.get(), X, Y, z, None if u >= 1 else thr(X, Y, WORDX[0]-60, WORDX[1]+60, u, 30))
    if T['loose'] <= f < T['hit']:                                 # the arrow in flight
        s = Cloth(cv_); [arrow(s, AR(cl(k))[0]-dx, AR(cl(k))[1]+dy, AR(cl(k))[2], 1.25) for k, dx, dy in ((io(seg(f, T['loose'], T['hit']))*.35+.65*seg(f, T['loose'], T['hit']), 0, 0),)]; im = stitch(im, s.get(), X, Y, z)
    # what lies on the cloth, and the edge of the cloth on the table
    if z < .97 or f > 176:
        e = np.minimum(np.minimum(X-CX0, CX1-X+3*noise(1, Y*0, Y, 1500)), np.minimum(Y-CY0-1.6*noise(1, X, X*0, 1900)-1.2*noise(0, X, X*0, 500), CY1-Y+2.*noise(1, X, X*0+9, 1700)))*z; ed = np.clip(e, 0, 1)[:, :, None]; tb = np.zeros_like(im); paste(tb, TAB, 3960, 540, 4300, 0, cv_); tb = lin(np.clip(tb, 0, 1))*1.0; sh = np.clip(1-np.exp(-np.maximum(-e, 0)/(26*z)), 0, 1)[:, :, None]; hem = 1-.30*np.exp(-((e/z-15)/2.6)**2)[:, :, None]*(np.sin(X/7.)[:, :, None] > -.2); im = im*hem*ed+tb*(.30+.70*sh)*(1-ed)
        im = np.sqrt(np.clip(im, 0, None)) if False else im; tmp = np.clip(im, 0, 1)**(1/2.2); paste(tmp, CRO, 5262, 800, 1000, 0, cv_, .5, .5); im = tmp**2.2*np.maximum(1, im)
    n = needle_at(f)
    if n: tmp = np.clip(im, 0, 1)**(1/2.2); needle(tmp, f, n, cv_); im = tmp**2.2
    # ---- candlelight, lens
    fl = 1+.020*math.sin((f//6*6)*.13)*math.sin((f//6*6)*.047); lx, ly = (W*.34, H*.20); d = np.hypot((xx-lx)/1500, (yy-ly)/1150); L_ = (1.0*np.exp(-d*d*1.35)+.13)*fl; far = io(seg(f, *T['back'])); L_ = L_*(1-.10*far); im = im*L_[:, :, None]*np.float32([1.05, .92, .74])*1.16; im = im*(1+.0*im); im = np.clip(im/(1+.10*im), 0, 1); im = np.where(im < .0031308, im*12.92, 1.055*im**(1/2.4)-.055); im = im+((h2(xx, yy)-.5)*.006)[:, :, None]
    b = io(seg(f, 0, 10)); return np.clip(im*b, 0, 1)
def strand(im, pts, col, w, cv_, sh=6.):                         # a loose thread lying over the cloth, with its twist and its shadow
    cx, cy, z = cv_; q = [((x-cx)*z+W/2, (y-cy)*z+H/2) for x, y in pts]; a = np.zeros((H, W, 4), np.uint8); s = sk.Surface.MakeRasterDirect(sk.ImageInfo.Make(W, H, sk.kRGBA_8888_ColorType, sk.kPremul_AlphaType), a); g = s.getCanvas(); p = sk.Path(); p.moveTo(*q[0]); [p.lineTo(*t) for t in q[1:]]; mk = lambda c, w_, e=None, bl=0: sk.Paint(AntiAlias=True, Style=sk.Paint.kStroke_Style, StrokeWidth=w_*z, StrokeCap=sk.Paint.kRound_Cap if e is None else sk.Paint.kButt_Cap, StrokeJoin=sk.Paint.kRound_Join, Color=c, PathEffect=e, MaskFilter=sk.MaskFilter.MakeBlur(sk.kNormal_BlurStyle, bl) if bl else None)
    g.save(); g.translate(sh*z, sh*1.2*z); g.drawPath(p, mk(sk.ColorSetARGB(120, 30, 16, 8), w*1.3, None, 2.2+sh*.25)); g.restore(); g.drawPath(p, mk(sk.ColorSetARGB(255, *[int(c*.62) for c in col]), w)); g.drawPath(p, mk(sk.ColorSetARGB(255, *col), w*.72)); g.drawPath(p, mk(sk.ColorSetARGB(255, *[min(255, int(c*1.45+20)) for c in col]), w*.36, sk.DashPathEffect.Make([w*1.3*z, w*.8*z], 0))); s.flushAndSubmit(); o = a.astype(np.float32)/255; im *= 1-o[:, :, 3:]; im += o[:, :, :3]
def loose(im, f, u, p0, p1, col, cv_):                           # what has been pulled out curls up beside the needle
    if u <= 0 or u >= 1.: return
    tmp = np.clip(im, 0, 1)**(1/2.2); n = needle_at(f); a = p0 if p1 is None else (mix(p0[0], p1[0], u), mix(p0[1], p1[1], u)); L_ = 40+260*u; pts = [(a[0]+L_*t*.5+30*math.sin(t*9+f*.15)*t, a[1]+70*t+44*math.sin(t*7+1+f*.1)*t+30*t*t) for t in np.linspace(0, 1, 40)]; strand(tmp, pts, col, 6, cv_, 8); im[:] = tmp**2.2
def needle(im, f, n, cv_):
    x, y, r, h = n; LN = 760; ra = math.radians(r); up = 60*h; ex, ey = x+LN*.915*math.cos(ra), y+LN*.915*math.sin(ra)-up; sew = f >= T['sew'][0]; col = GOLD if f < 268 else RED
    s = NEE.copy(); k = np.zeros_like(s); k[:, :, 3] = cv2.GaussianBlur(np.pad(s[:, :, 3], 0), (0, 0), 5+10*h)*.55; paste(im, k, x+10+70*h, y+14+90*h, LN, r, cv_, .057*0+.03, .5)
    if sew and f < 301: pts = [(ex+(ex+500-ex)*t, ey-(70*math.sin(t*3.1))+(-420-ey)*t*t) for t in np.linspace(0, 1, 40)]; strand(im, pts, col, 6.5, cv_, 26)
    if f >= 301: k = seg(f, 301, 332); pts = [(ex+330*t+40*math.sin(t*8), ey+90*math.sin(t*6.5)*t-30*t+150*t*t) for t in np.linspace(0, 1, 60)]; strand(im, pts, RED, 6.5, cv_, 5)
    paste(im, s, x, y-up, LN, r, cv_, .03, .5)
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for f in range(F0, F1, STEP): im = frame(f); cv2.imwrite(f'{OUT}/f_{f:04d}.png', (im[:, :, ::-1]*255+.5).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 2])
