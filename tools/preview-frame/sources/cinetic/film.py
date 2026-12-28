"""Cinetic preview: Vigil. THE LIGHT becomes a lighthouse, 1911 becomes the three men who kept it.
python film.py <skill scripts> <assets> <plates> <font.ttf> <outdir> <from> <to> [step]     (PNG frames, 1920x1080, 30 fps)"""
import sys, math, os
SK, A, PL, FONT, OUT, F0, F1 = sys.argv[1:8]; F0, F1 = int(F0), int(F1); STEP = int(sys.argv[8]) if len(sys.argv) > 8 else 1
sys.path.insert(0, SK)
import numpy as np, cv2, skia as sk
import lettering, kinetic                                     # the skill's own tools: type, and ink that flows from one shape into another
cv2.setNumThreads(1)
W, H, N, HZ, F, HC = 1920, 1080, 372, 700, 1700, 1.2          # frame, horizon line, focal length in px, camera height in metres
clamp = lambda x, a=0., b=1.: min(b, max(a, x)); seg = lambda f, a, b: clamp((f-a)/(b-a)); io = lambda x: x*x*(3-2*x); out3 = lambda x: 1-(1-x)**3; inn = lambda x: x**3
T = dict(grow=(34, 66), sea=(36, 74), on=74, p1=96, o1=(134, 144), p2=148, o2=(180, 190), move=(182, 204), p3=214, men=(208, 230), o3=(246, 252), p4=262, turn=282, title=(296, 312))
gy = lambda Z: HZ+F*HC/Z                                      # where the water line sits at depth Z

# ---------- type ----------
def path(t, size, x, y, align=.5, tr=0.): return lettering.shape(FONT, t, tracking=tr).place(size, x, y, align=align)
def mask(p, w=W, h=H):
    a = np.zeros((h, w), np.uint8); s = sk.Surface.MakeRasterDirect(sk.ImageInfo.MakeA8(w, h), a); s.getCanvas().drawPath(p, sk.Paint(AntiAlias=True, Color=sk.ColorBLACK)); s.flushAndSubmit(); return a.astype(np.float32)/255
def bx(p): b = p.computeTightBounds(); return b.fLeft, b.fTop, b.fRight, b.fBottom
ZT = 95; WT = gy(ZT)                                          # the tower's depth and water line
probe = path('VIGIL', 1000, W/2, 0, tr=.03); b0 = bx(probe.path); CAP = -b0[1]
TOPY, FOOT = 128, 706                                          # cap line and foot of the title
SV = 1000*(FOOT-TOPY)/CAP; VIG = path('VIGIL', SV, W/2, FOOT, tr=.03); l, _, r, _ = bx(VIG.select('I', 1).path); TX = (l+r)/2
p1 = path('THE LIGHT', 1000, 0, 0); l, _, r, _ = bx(p1.select('I').path); S1 = 340.; X1 = W/2; BL = 690; SLIDE = TX-(X1+(l+r)/2*S1/1000)
S1K = path('THE LIGHT', S1, X1, BL)

# ---------- plates ----------
def rd(n):
    p = cv2.imread(f'{PL}/{n}.png', -1).astype(np.float32)/255; rgb = p[:, :, 2::-1]; return np.dstack([rgb**2.2*p[:, :, 3:], p[:, :, 3]])       # linear, premultiplied
def fit(p, scale, x, y, ax, ay, w=W, h=H):                     # put plate pixel (ax, ay) on frame pixel (x, y)
    M = np.float32([[scale, 0, x-ax*scale], [0, scale, y-ay*scale]]); q = cv2.GaussianBlur(p, (0, 0), .42/scale) if scale < .9 else p; q = cv2.warpAffine(q, M, (w, h), flags=cv2.INTER_CUBIC, borderValue=(0, 0, 0, 0)).clip(0, None); q[:, :, 3] = q[:, :, 3].clip(0, 1); return q
PX = 1160*60/36/75; SCT = F/ZT/PX; AY = 580+(15.2-0)*PX                                             # plate px per metre, plate row of z = 0
pt = lambda n: fit(rd(n), SCT, TX, WT-.9*F/ZT, 540, AY)
TOW, TOWL, ROCK = pt('tower_moon'), pt('tower_lamp'), pt('rock_moon'); LY = WT-F*(31.1+.9)/ZT                 # LY: the lamp on screen
st = rd('stacks_moon'); STK = np.zeros((H, W, 4), np.float32); LET = [S1K.select(c, k) for c, k in (('T', 0), ('H', 0), ('E', 0), ('L', 0), ('G', 0), ('H', 1), ('T', 1))]
for i, (q, order) in enumerate(zip(LET, (3, 0, 5, 1, 6, 2, 4))):
    l, t, r, b = bx(q.path); c = st[:, 30+int((order+.0)*375.0):30+int((order+1)*375.0)-20]; c = c.copy(); ax = np.average(np.arange(c.shape[1]), weights=c[:, :, 3].sum(0)+1e-6); hh = {0: .92, 1: .7, 2: 1.05, 3: .62, 4: .72, 5: .98, 6: .8}[i]
    s_ = 1.02*hh; STK = np.maximum(STK, fit(c, s_, (l+r)/2+SLIDE+{0: -330, 1: -190, 2: -60, 3: -40, 4: 95, 5: 190, 6: 340}[i], WT+6, ax, 180+4*30))
MEN = {k: {q: rd(f'man_{k}_{q}') for q in ('back', 'warm', 'front')} for k in 'abc'}
MPX = 1800*128/36/9                                            # plate px per metre for the men at scale 1.5
def place_man(k, x, Z, dx=0):
    s = F/Z/MPX; return {q: fit(MEN[k][q], s, x, gy(Z), 750-.1*MPX, 900+.955*MPX) for q in MEN[k]}

# ---------- sky ----------
hd = cv2.imread(f'{A}/kloppenheim_07_puresky/kloppenheim_07_puresky_8k.hdr', -1)[:, :, ::-1]; PR = 8192/(2*math.pi); MOON = 1.18
def skyview(yaw):
    xx, yy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32)); dx, dy = (xx-W/2)/F, (HZ-yy)/F; az = np.arctan(dx)+yaw; el = np.arctan2(np.abs(dy), np.sqrt(1+dx*dx))
    return cv2.remap(hd, ((az*PR) % 8192).astype(np.float32), (2048-el*PR).astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_WRAP).clip(0, None)
SKYR = skyview(1.05); del hd; SKYR *= .5/np.percentile(SKYR.mean(2), 85); lum = SKYR.mean(2, keepdims=True); SKYR = (lum+(SKYR-lum)*.55)*np.float32([.55, .84, 1.12]); SKYR = SKYR**1.6*.25
SKYR *= (1-.35*np.linspace(1, 0, H)[:, None, None]**1.5)
haze = np.exp(-np.abs(np.arange(H)-HZ)/95.)[:, None, None]*np.float32([.012, .024, .034])

# ---------- the sea: a tile of summed waves, 90 m wide, animated by its own dispersion ----------
G, TILE = 1024, 90.; rng = np.random.default_rng(8); k1 = np.fft.fftfreq(G, 1/G)*2*math.pi/TILE; KX, KZ = np.meshgrid(k1, k1); KK = np.hypot(KX, KZ); KK[0, 0] = 1
wd = np.array([.55, -.83]); V = 6.2; Lw = V*V/9.81; P = np.exp(-1/(KK*Lw)**2)/KK**4*(.25+.75*((KX*wd[0]+KZ*wd[1])/KK)**2)*np.exp(-(KK*.045)**2); P[0, 0] = 0
A0 = np.sqrt(P)*(rng.normal(size=P.shape)+1j*rng.normal(size=P.shape)); OM = np.sqrt(9.81*KK); hh = np.fft.ifft2(A0).real; A0 *= .085/hh.std()
def sea(t):
    a = A0*np.exp(1j*OM*t*.8); f3 = lambda q: np.fft.ifft2(q).real.astype(np.float32); return np.dstack([f3(a), f3(1j*KX*a), f3(1j*KZ*a)])
Y0 = HZ+1; SS = 2; yy, xx = np.meshgrid((np.arange((H-Y0)*SS)+.5)/SS+Y0, np.arange(W)+.5, indexing='ij'); ZW = (F*HC/(yy-HZ)).astype(np.float32); XW = ((xx-W/2)/F*ZW).astype(np.float32); FOOTP = ZW*ZW/(F*HC)/SS
def sample(s, mips, x, z):
    lv = np.clip(np.log2(np.maximum(FOOTP, 1e-3)*G/TILE), 0, 4.99); out = 0; u, v = (x/TILE*G).astype(np.float32), (z/TILE*G).astype(np.float32)
    for i, m in enumerate(mips):
        w_ = np.clip(1-np.abs(lv-i), 0, 1)
        if w_.max() > 0: out = out+cv2.remap(m, u % G, v % G, cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)*w_[:, :, None]
    return out
SKB = cv2.GaussianBlur(np.concatenate([SKYR[HZ::-1], SKYR[HZ::-1][-1:]], 0), (0, 0), 6)                        # sky by elevation above the horizon
XL = (TX-W/2)/F*ZT; LH = 32.0                                                                       # the lamp in the world

# ---------- the beam ----------
q4 = 4; bxx, byy = np.meshgrid((np.arange(W//q4)+.5)*q4, (np.arange(H//q4)+.5)*q4); RAY = np.dstack([(bxx-W/2)/F, (HZ-byy)/F, np.ones_like(bxx)]); RAY /= np.linalg.norm(RAY, axis=2, keepdims=True); L0 = np.array([XL, LH-HC, ZT])
def shaft(psi, spread=.021, tilt=-.035):
    d = np.array([math.sin(psi), tilt, -math.cos(psi)]); d /= np.linalg.norm(d); b = RAY@d; w0 = L0; e = RAY@w0; dd = d@w0; den = np.maximum(1-b*b, 1e-4); s = np.clip((b*e-dd)/den, 0, 400); tc = np.maximum(e+b*s, .1)
    D2 = ((L0+d*s[:, :, None]-RAY*tc[:, :, None])**2).sum(2); w_ = .9+spread*s; vis = (s > 0); I = np.exp(-D2/(2*w_*w_))/(w_*np.sqrt(np.maximum(den, .004)))*np.exp(-s/150); return I*vis
PSI = np.zeros(N); 
def ang(f):                                                      # where the lens points: 0 = into the camera, negative = left
    key = [(0, -2.4), (T['on'], -2.0), (T['p1'], 0), (T['p2'], math.pi), (T['p3'], 2*math.pi), (T['p4'], 3*math.pi), (T['turn']+4, 4*math.pi), (N+170, 4*math.pi+3.4)]
    xs, ys = zip(*key); i = max(0, min(len(xs)-2, np.searchsorted(xs, f, side='right')-1)); m = [0]*len(xs)
    for j in range(len(xs)): m[j] = (ys[min(j+1, len(xs)-1)]-ys[max(j-1, 0)])/(xs[min(j+1, len(xs)-1)]-xs[max(j-1, 0)])
    h = xs[i+1]-xs[i]; u = (f-xs[i])/h; return (2*u**3-3*u*u+1)*ys[i]+(u**3-2*u*u+u)*h*m[i]+(-2*u**3+3*u*u)*ys[i+1]+(u**3-u*u)*h*m[i+1]
WARM = np.float32([1, .80, .50]); COOLB = np.float32([1, .90, .72])
FY, FX = np.mgrid[0:H, 0:W].astype(np.float32); LR = np.hypot(FX-TX, FY-LY)
fog = cv2.GaussianBlur(np.random.default_rng(2).random((68, 480)).astype(np.float32), (0, 0), 5); fog = (fog-fog.min())/np.ptp(fog); fog += .5*cv2.GaussianBlur(np.random.default_rng(3).random((68, 480)).astype(np.float32), (0, 0), 2)
gr = np.random.default_rng(4).normal(size=(8, H//1, W)).astype(np.float32); gr = np.stack([cv2.GaussianBlur(g, (0, 0), .7) for g in gr]); gr /= gr.std()

# ---------- the lines, standing on the water nine metres out ----------
ZW9 = 9.; BASE = gy(ZW9); SL = 318
LN1 = path('HAS BEEN DEAD', SL, W/2, BASE-4, tr=.012); LN2 = path('SINCE 1911', SL, W/2, BASE-4, tr=.012); ML1 = mask(LN1.path); YR = LN2.select('1911'); MS = mask(LN2.select('SINCE').path); MY = mask(YR.path)
SY = 400; YB = path('1911', SY, W/2, BASE-4, tr=.62); MYB = mask(YB.path); ONES = [YB.select('1', i) for i in range(3)]; NINE = YB.select('9')
# each 1 flows into a man; the 9 into the lamp he holds
MX = [(bx(o.path)[0]+bx(o.path)[2])/2 for o in ONES]; NX = (bx(NINE.path)[0]+bx(NINE.path)[2])/2
K0 = ZW9*1.0; FAR = {'a': place_man('a', NX-.645*F/K0, K0), 'b': place_man('b', MX[1], K0), 'c': place_man('c', MX[2], K0)}
MAN_A = FAR['a']['back'][:, :, 3].copy(); cut = int(NX-.13*F/K0); LAMPM = MAN_A.copy(); LAMPM[:, :cut] = 0; BODY = MAN_A.copy(); BODY[:, cut:] = 0
def flow(a, b): 
    ys = np.where((a+b).max(1) > 0)[0]; y0, y1 = ys[0]-4, ys[-1]+5; fl = kinetic.InkFlow(a[y0:y1], b[y0:y1], guide=(y1-y0)*.55)
    def at(p, **k): o = np.zeros((H, W), np.float32); o[y0:y1] = fl.at(p, **k); return o
    return at
shift = lambda m, dx: cv2.warpAffine(m, np.float32([[1, 0, dx], [0, 1, 0]]), (W, H))
AX = NX-.645*F/K0; 
def rowflow(digit, dst):                                        # the digit stretches to the figure's height; its ink runs sideways, row by row, into the outline
    ys, xs = np.where(dst > .3); y0, y1 = ys.min(), ys.max()+1; x0, x1 = xs.min()-40, xs.max()+40; dy, dx = np.where(digit > .3); d0, d1 = dy.min(), dy.max()+1; x0, x1 = min(x0, dx.min()-4), max(x1, dx.max()+4)
    a = np.clip(cv2.resize(digit[d0:d1, x0:x1], (x1-x0, y1-y0), interpolation=cv2.INTER_AREA), 0, 1); b = np.where(np.arange(H)[:, None] < y1, dst, 0)[y0:y1, x0:x1].copy(); rows = b.max(1) > 0; a[~rows] = 0; b[a.max(1) <= 0] = 0; fl = kinetic.InkFlow(a.T.copy(), b.T.copy(), guide=(dx.mean()-x0))
    def at(p, **k):
        if p >= 1: return dst
        m = fl.at(io(clamp((p-.15)/.85))).T; q = io(clamp(p/.7)); top, bot = d0+(y0-d0)*q, d1+(y1-d1)*q; o = cv2.warpAffine(m, np.float32([[1, 0, x0], [0, (bot-top)/(y1-y0), top]]), (W, H)); return o
    return at
shift = lambda m, dx: cv2.warpAffine(m, np.float32([[1, 0, dx], [0, 1, 0]]), (W, H))
AX = NX-.645*F/K0; F_MEN = [rowflow(shift(mask(ONES[0].path), AX-MX[0]), BODY), rowflow(mask(NINE.path), LAMPM), rowflow(mask(ONES[1].path), FAR['b']['back'][:, :, 3]), rowflow(mask(ONES[2].path), FAR['c']['back'][:, :, 3])]
# the I: a bar that stretches to the tower's height while its ink runs sideways, row by row, into the tower's outline
IB = bx(S1K.select('I').path); IL, IR = IB[0]+SLIDE, IB[2]+SLIDE; ttop = int(np.where(TOW[:, :, 3].max(1) > .3)[0][0]); tx0, tx1 = int(TX)-110, int(TX)+110; tow_a = TOW[ttop:int(WT), tx0:tx1, 3]
bar = np.clip(np.minimum(np.arange(tx0, tx1)+1-IL, IR-np.arange(tx0, tx1)), 0, 1).astype(np.float32); rows = tow_a.max(1) > 0; F_T = kinetic.InkFlow(np.where(rows[:, None], bar[None], 0).T.astype(np.float32), tow_a.T.astype(np.float32), guide=TX-tx0)
def F_TOW(p):
    a = F_T.at(io(clamp((p-.25)/.75))).T; top = IB[1]+(ttop-IB[1])*io(clamp(p/.8)); o = np.zeros((H, W), np.float32); hgt = WT-top; M = np.float32([[1, 0, tx0-SLIDE*(1-p)], [0, hgt/a.shape[0], top]]); a = cv2.warpAffine(a, M, (W, H), flags=cv2.INTER_LINEAR); a[int(BL+(WT-BL)*min(1, p*3)):] = 0; return a; LETM = sum(mask(q.path) for q in LET); 
FL = [flow(mask(q.path), LET_ST) for q, LET_ST in []]
NEAR = [('c', 1395, 4.6), ('b', 610, 4.25), ('a', 905, 3.55)]; NEARP = [(k, place_man(k, x, z), z) for k, x, z in NEAR]
del MEN; V_REST = mask(VIG.select('V').path)+mask(VIG.select('I', 0).path)+mask(VIG.select('G').path)+mask(VIG.select('L').path)
TAG = mask(path('STILL ON WATCH.  A GHOST STORY GAME, 31 OCTOBER', 60, W/2, 1012, tr=.085).path)

def over(dst, p, k=1.): dst *= (1-p[:, :, 3:]*k); dst += p[:, :, :3]*k
def frame(f):
    t = f/30; seaon = io(seg(f, *T['sea'])); psi = ang(f); lit = (f >= T['on'])*(1. if f > T['on']+9 else [.5, .1, .0, .8, .3, .05, .6, .9, 1., 1.][max(0, f-T['on'])]); title = io(seg(f, *T['title']))
    cam_n = [abs(((psi-math.pi*k+math.pi/2) % math.pi)-math.pi/2) for k in (0,)][0]                 # how far the nearer of the two beams is from the lens
    flare = lit*math.exp(-(cam_n/.16)**2); end = seg(f, T['turn']-6, T['turn']+4)
    if f > T['turn']+4: flare = lit*math.exp(-((f-T['turn']-4)/9.)**1.3)
    # ---- behind
    im = (SKYR+haze)*1.0
    beam = np.zeros((H//q4, W//q4), np.float32)
    if lit: 
        beam = shaft(psi)+shaft(psi+math.pi)*.8; drift = np.roll(fog, int(f*.8), 1)[:, :480]; beam = beam*(.55+.6*cv2.resize(drift, (W//q4, H//q4), interpolation=cv2.INTER_CUBIC)); beam = np.minimum(beam, 9)
    BM = cv2.resize(beam.astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)[:, :, None]*COOLB*.21*lit
    im = im+BM*.55
    # ---- the words that have turned to stone
    g = seg(f, *T['grow']); up = out3(g); stone = io(seg(f, T['grow'][0]+14, T['grow'][1]+6)); towlight = .42
    obj = np.zeros((H, W, 4), np.float32); isl = io(seg(f, T['grow'][0]+8, T['grow'][1]+4))
    tw = TOW*np.float32([towlight]*3+[1]); 
    st_ = STK*np.float32([.30]*3+[1]); 
    if f >= T['grow'][0]:
        sh = lambda p, d: cv2.warpAffine(p, np.float32([[1, 0, 0], [0, 1, d]]), (W, H)) if d > .3 else p
        s2 = sh(st_, (1-isl)*150); s2[int(WT)+2:] = 0; r2 = sh(ROCK*np.float32([.30]*3+[1]), (1-isl)*90); r2[int(WT)+3:] = 0
        over_o = lambda p: (obj.__imul__(1-p[:, :, 3:]), obj.__iadd__(p)); 
        if f >= T['on']+0 or stone >= 1: tt = tw.copy()
        else:
            m = F_TOW(io(g)); tt = np.dstack([tw[:, :, :3]*stone+np.float32([.86, .84, .78])*m[:, :, None]*(1-stone)*(1-.0*stone), m]); 
        over_o(s2); over_o(tt); over_o(r2)
        lampg = lit*(.55+.45*math.exp(-(cam_n/.5)**2)); obj[:, :, :3] += TOWL[:, :, :3]*WARM*lampg*1.3*(obj[:, :, 3:] > 0)
    obj[int(WT)+3:] = 0; fogk = .22*seaon; im = im*(1-obj[:, :, 3:])+obj[:, :, :3]*(1-fogk)+haze*fogk*obj[:, :, 3:]*1.2
    if title > 0:                                                  # the other four letters come out of the mist beside the tower
        k = V_REST[:, :, None]*title; k = k*(1-np.clip(ROCK[:, :, 3:], 0, 1)*1.); im = im*(1-k)+np.float32([.62, .66, .68])*k*(.40+.75*np.exp(-np.hypot(FX-TX, FY-LY)[:, :, None]/330)*WARM/.8)*(1-.35*np.clip((FY-300)/400, 0, 1))[:, :, None]
    im = im+BM*.45
    tg0 = io(seg(f, T['title'][1]+4, T['title'][1]+18))
    # ---- the sea
    s = sea(t); mips = [s]; 
    for i in range(4): mips.append(cv2.GaussianBlur(np.pad(s, ((40, 40), (40, 40), (0, 0)), 'wrap'), (0, 0), .8*2**i)[40:-40, 40:-40])
    x, z = XW, ZW; h = sample(s, mips, x, z)
    for _ in range(3): z = ZW*(HC-h[:, :, 0])/HC; x = XW*(HC-h[:, :, 0])/HC; h = sample(s, mips, x, z)
    n = np.dstack([-h[:, :, 1], np.ones_like(x), -h[:, :, 2]]); n /= np.linalg.norm(n, axis=2, keepdims=True); v = np.dstack([-x, HC-h[:, :, 0], -z]); dist = np.linalg.norm(v, axis=2, keepdims=True); v /= dist
    cos = np.clip((n*v).sum(2, keepdims=True), .02, 1); fr = .02+.98*(1-cos)**5; fr = np.minimum(fr, .82); r = 2*cos*n-v; r[:, :, 1] = np.abs(r[:, :, 1])+.004
    sx = np.clip(W/2+F*r[:, :, 0]/np.maximum(-r[:, :, 2]*-1, .15), 0, W-1); el = np.clip(F*r[:, :, 1]/np.maximum(np.abs(r[:, :, 2]), .15), 0, HZ-2)
    refl = cv2.remap(SKB, sx.astype(np.float32), (el).astype(np.float32), cv2.INTER_LINEAR); refl = np.minimum(refl, .10)
    # what stands above the water, mirrored about the tower's water line and broken by the slope
    k_ = np.clip(1-ZW/70, .0, 1); oy = 2*WT-yy-h[:, :, 2]*330*(.25+k_); ox = xx+h[:, :, 1]*260*(.25+k_); far = cv2.remap(np.dstack([obj[:, :, :3]*(1-fogk), obj[:, :, 3]]), ox.astype(np.float32), oy.astype(np.float32), cv2.INTER_LINEAR); refl = refl*(1-far[:, :, 3:])+far[:, :, :3]
    if title > 0: k = cv2.remap(V_REST, ox.astype(np.float32), oy.astype(np.float32), cv2.INTER_LINEAR)[:, :, None]*title*.7; k = k*(1-.75*tg0*np.clip((yy-900)/90, 0, 1))[:, :, None]; refl = refl*(1-k)+np.float32([.34, .37, .38])*k
    refl = refl+cv2.remap(BM, ox.astype(np.float32), np.clip(oy, 0, H-1).astype(np.float32), cv2.INTER_LINEAR)*.8
    wat = refl*fr+np.float32([.0035, .0085, .0115])
    # lamplight on the water: a glitter path under the tower, bright when the lens looks this way
    ld = np.dstack([XL-x, np.full_like(x, LH), ZT-z]); ld /= np.linalg.norm(ld, axis=2, keepdims=True); hv = ld+v; hv /= np.linalg.norm(hv, axis=2, keepdims=True); nh = np.clip((n*hv).sum(2, keepdims=True), 0, 1); rough = 260/(1+(ZW[:, :, None]/26)**1.2)
    toward = lit*(.05+1.0*math.exp(-(cam_n/.30)**2)); wat = wat+COOLB*(nh**rough)*toward*2.6*fr**.35
    wat = wat+COOLB*np.exp(-((x-XL*(1-(ZT-z)/ZT*.0))/(6+.35*np.abs(ZT-z)))**2)[:, :, None]*toward*.022
    hz = np.exp(-np.maximum(ZW-20, 0)/90)[:, :, None]; wat = wat*hz+(1-hz)*(haze[HZ]*1.1+SKYR[HZ-6].mean(0)*.6)
    wat = cv2.resize(wat, (W, H-Y0), interpolation=cv2.INTER_AREA); im[Y0:] = wat; h1 = cv2.resize(h, (W, H-Y0), interpolation=cv2.INTER_AREA)
    ys_ = slice(Y0, int(WT)+3); ko = obj[ys_, :, 3:]; im[ys_] = im[ys_]*(1-ko)+obj[ys_, :, :3]*(1-fogk)+(haze[HZ]*fogk*1.2)*ko
    # island, stacks: their feet and a line of foam over the water
    fo = np.exp(-((FY-WT-1.5-2*np.sin(FX*.05+t*2))/2.2)**2)*np.clip(cv2.GaussianBlur((np.maximum(STK, ROCK)[int(WT)-6, :, 3]*isl)[None], (0, 0), 3)[0], 0, 1)[None]; fk = np.interp(np.arange(W), np.arange(0, W, 6), rng2(f).random(W//6)); im += (fo*fk[None]*.07)[:, :, None]*np.float32([.8, .95, 1])
    # ---- the first line, before there is a sea
    im *= seaon; 
    ink = np.zeros((H, W), np.float32); col = np.float32([.90, .885, .83])
    if f < T['grow'][1]+8:
        a = io(seg(f, 0, 9)); 
        if g <= 0: ink = mask(S1K.path)*a
        else:
            m = F_TOW(io(g)); k = (1-stone); im = im*(1-m[:, :, None]*(1-0))+(np.dstack([tw[:, :, :3]*(1-fogk)*stone+col*k])*m[:, :, None] if 1 else 0)
            for i, q in enumerate(LET):                          # the other letters go down like rocks into the water
                g2 = seg(f, T['grow'][0]+[6, 3, 0, 0, 2, 5, 8][i], T['grow'][0]+[6, 3, 0, 0, 2, 5, 8][i]+17); 
                if g2 < 1: ink += cv2.warpAffine(LMASK[i], np.float32([[1, 0, SLIDE*io(g)], [0, 1, 330*inn(g2)]]), (W, H))
            ink[int(WT):] = 0; ink *= 1
    im = im*(1-ink[:, :, None])+col*ink[:, :, None]
    # ---- lines on the water: the beam brings them, the dark takes them
    def line(m, p, o, extra=1., arrive=True):
        rev = np.clip((f-p-(FX[0]-W/2)/W*13)/5+.8, 0, 1) if arrive else np.ones(W); rev = rev*rev*(3-2*rev); hot = np.exp(-np.clip(f-p-(FX[0]-W/2)/W*13, 0, None)/9.) if arrive else np.zeros(W)
        a = m*(rev*(1-io(seg(f, *o)))*extra)[None]; return a, col*.80+COOLB*.9*hot[None, :, None]
    def put(m, p, o, extra=1., arrive=True, c=None, rk=1.):
        nonlocal im
        a, cc = line(m, p, o, extra, arrive); cc = cc if c is None else c; im = im*(1-a[:, :, None])+cc*a[:, :, None]
        yb = BASE; sy = np.clip(2*yb-(FY[Y0:])-h1[:, :, 2]*420, 0, H-1); sx_ = FX[Y0:]+h1[:, :, 1]*300; rm = cv2.remap(a.astype(np.float32), sx_.astype(np.float32), sy.astype(np.float32), cv2.INTER_LINEAR); rm = rm*np.exp(-np.maximum(FY[Y0:]-yb, 0)/150)*(FY[Y0:] > yb-6); im[Y0:] += rm[:, :, None]*col*.42*rk
    if T['p1']-8 < f < T['o1'][1]: put(ML1, T['p1'], T['o1'])
    if T['p2']-8 < f < T['o2'][1]: put(MS, T['p2'], T['o2'])
    if T['p2']-8 < f < T['men'][0]:
        m = io(seg(f, *T['move'])); 
        if m <= 0: put(MY, T['p2'], (900, 901))
        else:
            a = np.zeros((H, W), np.uint8); s_ = sk.Surface.MakeRasterDirect(sk.ImageInfo.MakeA8(W, H), a); c = s_.getCanvas()
            for i, cl in enumerate(YR_C):
                l, t_, r_, b = bx(cl); l2, t2, r3, b2 = bx(YB_C[i]); x0, x1 = (l+r_)/2, (l2+r3)/2; k = 1+(SY/SL-1)*m; ddx = (AX-MX[0])*m if i == 0 else 0; c.save(); c.translate(x0+(x1-x0)*m+ddx, BASE-4); c.scale(k, k); c.translate(-x0, -(BASE-4)); c.drawPath(cl, sk.Paint(AntiAlias=True, Color=sk.ColorBLACK)); c.restore()
            s_.flushAndSubmit(); put(a.astype(np.float32)/255, 0, (900, 901), 1-.45*io(seg(f, 184, 200)), False)
    if T['men'][0] <= f < T['o3'][1]:
        gg = seg(f, *T['men']); fade = 1-io(seg(f, *T['o3'])); kk = io(seg(f, T['men'][0]+9, T['men'][1]+3)); base = .55+.45*io(seg(f, T['p3']-6, T['p3']+2)); wob = .92+.08*math.sin(f*.9)*math.sin(f*.37)
        plates = [('a', 0), ('a', 1), ('b', 2), ('c', 3)]
        for who, i in plates:
            m = F_MEN[i](clamp(gg*1.25-[0, .06, .14, .25][i]))*fade; P_ = FAR[who]; back = (.75+2.2*lit*math.exp(-(cam_n/.7)**2)); c = P_['back'][:, :, :3]*back+P_['front'][:, :, :3]*.3+P_['warm'][:, :, :3]*2.2*wob*kk
            a = P_['back'][:, :, 3:]; c = c/np.maximum(a, .05)*(a > .05); cc = col*.80*base*(1-kk)+c*kk; put(m, 0, (900, 901), 1, False, cc, 1-.93*kk)
        glow = kk*fade*wob; r2 = np.hypot(FX-NX, FY-(BASE-(1.14-.24)*F/K0)); im += (np.exp(-(r2/7)**2)*2.2+.42*np.exp(-r2/42)+.10*np.exp(-r2/170))[:, :, None]*np.float32([1, .52, .17])*glow
        yb = BASE; im[Y0:] += (np.exp(-((FX[Y0:]-NX+h1[:, :, 1]*200)/26)**2)*np.exp(-np.abs(FY[Y0:]-yb-60)/60)*(FY[Y0:] > yb-4)*np.clip(1+h1[:, :, 2]*9, 0, 3))[:, :, None]*np.float32([1, .5, .16])*.32*glow
    # ---- and now they are close
    on4 = seg(f, T['p4']-10, T['p4']-2)*(1-seg(f, T['turn']+2, T['turn']+5)); 
    # bloom from the lamp, on everything behind the men
    if lit: im += ((np.exp(-(LR/16)**2)*3+.55*np.exp(-LR/55)+.12*np.exp(-LR/240))[:, :, None]*WARM*lit*(.35+.65*math.exp(-(cam_n/.6)**2))*(1-.35*title)+(1.5*np.exp(-LR/210)+.42*np.exp(-LR/700)+.02)[:, :, None]*COOLB*flare*(.55 if f < T['turn']-14 else .55+5*end))
    if on4 > 0:
        push = 1+.05*seg(f, T['p4']-10, T['turn']+4); wob = .92+.08*math.sin(f*.9)*math.sin(f*.37)
        for who, P_, Z in NEARP:
            back = .5+3.0*lit*math.exp(-(cam_n/.75)**2); c = np.dstack([P_['back'][:, :, :3]*back+P_['front'][:, :, :3]*.13+P_['warm'][:, :, :3]*2.4*wob, P_['back'][:, :, 3]]); c = cv2.warpAffine(c, np.float32([[push, 0, (1-push)*TX], [0, push, (1-push)*HZ]]), (W, H)); im = im*(1-c[:, :, 3:]*on4)+c[:, :, :3]*on4
            if who == 'a':
                lx = TX+(905+.645*F/Z-TX)*push; ly = HZ+(gy(Z)-(1.14-.24)*F/Z-HZ)*push; r2 = np.hypot(FX-lx, FY-ly); im += (np.exp(-(r2/15)**2)*2.2+.5*np.exp(-r2/80)+.10*np.exp(-r2/330))[:, :, None]*np.float32([1, .52, .17])*on4*wob
        im += (np.exp(-LR/420)*.55)[:, :, None]*COOLB*flare*on4*(1+6*end)
    if f > T['turn']-6: im += (flare*(end if f <= T['turn']+4 else 1))*1.6*COOLB
    tg = io(seg(f, T['title'][1]+4, T['title'][1]+18)); im = im*(1-TAG[:, :, None]*tg)+np.float32([.72, .70, .64])*TAG[:, :, None]*tg
    # ---- grade
    vg = 1-.38*np.clip(np.hypot((FX-W/2)/(W*.66), (FY-H*.5)/(H*.78))-.4, 0, 1)**1.4; im = np.clip(im, 0, None)*vg[:, :, None]; im = 1-np.exp(-im*1.55); im = np.where(im < .0031308, im*12.92, 1.055*im**(1/2.4)-.055)
    im = np.clip(im, 0, 1)**1.13; im = np.clip(im+gr[f % 8][:, :, None]*.0065*(1-.5*im), 0, 1); q = np.float32([20, 20, 19])/255; k = 1-seaon*1.; return im+(q*(1-im))*max(k, 0)*.98
rng2 = lambda f: np.random.default_rng(100+f//3)
LMASK = [mask(q.path) for q in LET]; YR_C = [c.path for c in LN2.clusters][-4:]; YB_C = [c.path for c in YB.clusters]
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for f in range(F0, F1, STEP):
        im = frame(f); cv2.imwrite(f'{OUT}/f_{f:04d}.png', (im[:, :, ::-1]*255+.5).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 2])
