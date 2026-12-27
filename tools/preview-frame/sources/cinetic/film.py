"""Cinetic preview: Nightjar. A sentence becomes the lit windows of a night train and wakes up as another sentence.
python film.py <skill scripts dir> <assets> <car plates> <font.ttf> <outdir> <from> <to> [step]        (frames as PNG, 1920x1080, 30 fps)"""
import sys, math, os
SK, A, CAR, FONT, OUT, F0, F1 = sys.argv[1:8]; F0, F1 = int(F0), int(F1); STEP = int(sys.argv[8]) if len(sys.argv) > 8 else 1
sys.path.insert(0, SK)
import numpy as np, cv2, skia as sk
import lettering, graphic, kinetic                       # the skill's own tools: shaping, the moving gap, ink transport
cv2.setNumThreads(1)
W, H, N = 1920, 1080, 366
RAIL, S = 792, .74                                        # rail height on screen, scale of the car
clamp = lambda x, a=0., b=1.: min(b, max(a, x)); seg = lambda f, a, b: clamp((f-a)/(b-a)); io = lambda x: x*x*(3-2*x); out3 = lambda x: 1-(1-x)**3; inn = lambda x: x**3
T = dict(car=(26, 74), go=80, words=(116, 152), night=(96, 158), sleep=(168, 214), dawn=(208, 256), wake=(230, 268), stop=274, t=(284, 298), brand=(308, 324))

# ---------- the clock of the journey: speed of the near ground, px a frame ----------
def speed(f): return 96*io(seg(f, T['go'], T['go']+62))*(1-io(seg(f, 214, T['stop'])))
DIST = np.concatenate([[0], np.cumsum([speed(f) for f in range(N)])])

# ---------- three real skies ----------
def sky(name, x0, expo, tint, hor=2048, k=1.3, sat=1.):
    im = cv2.imread(f'{A}/{name}/{name}_8k.hdr', cv2.IMREAD_UNCHANGED)[:, :, ::-1]
    top = int(hor-332/k); strip = im[top:top+int(H/k)+2]; strip = np.roll(strip, -x0, 1)[:, :int(2700/k)]
    strip = cv2.resize(strip, None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC)[:H]
    strip = np.clip(strip, 0, None); expo = expo/np.percentile(strip[:300].mean(2), 80); c = strip*expo*np.array(tint, np.float32); c = 1-np.exp(-c); c = np.clip(c, 0, 1)**(1/2.2); g = c.mean(2, keepdims=True); return np.clip(g+(c-g)*sat, 0, 1).astype(np.float32)
SKY = [sky('qwantani_dusk_2', 3500, .42, (1, .92, .96), sat=1.25), sky('clarens_night_02', 1900, .085, (.62, .85, 1.35), hor=2075, sat=.9), sky('kiara_1_dawn', 4100, .62, (1.02, .96, .95), hor=2040, sat=1.25)]
def weights(f): a, b = io(seg(f, *T['night'])), io(seg(f, *T['dawn'])); return ((1-a), a*(1-b), b)

# ---------- the car, lit by the same three skies ----------
def plate(n):
    p = cv2.imread(f'{CAR}/car_{n}.png', cv2.IMREAD_UNCHANGED).astype(np.float32)/255; p = p[:, :, [2, 1, 0, 3]]; p[:, :, :3] *= p[:, :, 3:]
    return cv2.resize(p, (int(3400*S), int(570*S)), interpolation=cv2.INTER_AREA)
CARS = [plate(n) for n in ('qwantani_dusk_2', 'clarens_night_02', 'kiara_1_dawn')]; CH, CW = CARS[0].shape[:2]; CY = RAIL-int(565*S)
GAIN = [.80, .42, .95]

# ---------- type and windows ----------
SIZE, BASE = 196, int(RAIL-2.42*100*S)
def line(t): return lettering.shape(FONT, t, tracking=-.004).place(SIZE, W/2, BASE, align=.5)
L1, L2, L3 = line('Fall asleep here.'), line('Wake up here.'), line('Wake up there.')
SLOT = graphic.Slot(L2, 'Wake up ', 'here.', to=L3)
Y0, Y1 = BASE-190, BASE+70                                 # the band all masks live in
def mask(*paths, alpha=1.):
    a = np.zeros((Y1-Y0, W), np.uint8); s = sk.Surface.MakeRasterDirect(sk.ImageInfo.MakeA8(W, Y1-Y0), a); c = s.getCanvas(); c.translate(0, -Y0); p = sk.Paint(AntiAlias=True, Color=sk.ColorBLACK)
    for q in paths: c.drawPath(q, p)
    s.flushAndSubmit() if hasattr(s, 'flushAndSubmit') else None; return a.astype(np.float32)/255
NW, PITCH, WW, WH = 8, 196, 126, 124; WX = [W/2+(i-(NW-1)/2)*PITCH for i in range(NW)]; WT = BASE-128
def win(i): return sk.Path().addRRect(sk.RRect.MakeRectXY(sk.Rect.MakeXYWH(WX[i]-WW/2, WT, WW, WH), 15, 15))
MW = [mask(win(i)) for i in range(NW)]; MWALL = np.max(MW, 0); M1, M2 = mask(L1.path), mask(L2.path)
GUIDE = WT+WH/2-Y0
FL1 = kinetic.InkFlow(M1, MWALL, guide=GUIDE); FL2 = kinetic.InkFlow(MWALL, M2, guide=GUIDE)

xx, yy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(Y0, Y1, dtype=np.float32))
# what is behind the glass: a warm compartment, brighter under its lamp
v = (yy-(BASE-150))/190; ROOM = np.stack([1.0-.12*v, .76-.26*v, .40-.27*v], 2); lamp = np.zeros_like(xx)
for x in WX: lamp += np.exp(-(((xx-x)/58)**2+((yy-(WT+22))/38)**2))
def person(c, x, kind):                                    # heads and shoulders against the light
    p = sk.Paint(AntiAlias=True, Color=sk.ColorBLACK); y = WT+WH
    c.drawOval(sk.Rect.MakeXYWH(x-17, y-84, 34, 42), p); q = sk.Path(); q.moveTo(x-50, y+4); q.cubicTo(x-48, y-38, x-22, y-42, x, y-44); q.cubicTo(x+22, y-42, x+48, y-38, x+50, y+4); q.close(); c.drawPath(q, p)
    if kind == 1: b = sk.Path(); b.moveTo(x+20, y-32); b.lineTo(x+52, y-46); b.lineTo(x+56, y-10); b.lineTo(x+24, y+2); b.close(); c.drawPath(b, p)
def people():
    a = np.zeros((Y1-Y0, W), np.uint8); s = sk.Surface.MakeRasterDirect(sk.ImageInfo.MakeA8(W, Y1-Y0), a); c = s.getCanvas(); c.translate(0, -Y0)
    for i, (dx, k) in {1: (-14, 0), 2: (12, 0), 4: (-6, 1), 6: (14, 0)}.items(): person(c, WX[i]+dx, k)
    return cv2.GaussianBlur(a.astype(np.float32)/255, (0, 0), 1.6)
FOLK = people()

# ---------- the ground ----------
rng = np.random.default_rng(3); GW = 4096
g = cv2.imread(f'{A}/gravel_floor_02/gravel_floor_02_diff_2k.jpg')[:, :, ::-1].astype(np.float32)/255; g = cv2.resize(g, (2048, 512), interpolation=cv2.INTER_AREA); BAL = np.concatenate([g, g], 1)[:H-RAIL+2]*np.interp(np.arange(H-RAIL+2), [0, 120, 290], [.55, .9, .35])[:, None, None]
for x in range(0, GW, 64): BAL[4:15, x+8:x+40] = BAL[4:15, x+8:x+40]*.25+.10                          # sleeper ends
def grass():
    a = np.zeros((230, GW), np.float32)
    for k in range(15000):
        x = int(rng.integers(0, GW)); h = rng.uniform(16, 74)*(1+.7*math.sin(x*2*math.pi/GW*5)**2); y0 = rng.uniform(70, 230); lean = rng.normal(5, 13); sh = rng.uniform(.25, 1)*(.45+.55*y0/230)
        pts = np.array([[x+lean*t*t, y0-h*t] for t in np.linspace(0, 1, 6)], np.float32)
        for o in (0, -GW, GW): 
            if -80 < x+o < GW+80: cv2.polylines(a, [np.round((pts+[o, 0])*8).astype(np.int32)], False, float(sh), 1 if y0 < 150 else 2, cv2.LINE_AA, 3)
    b = np.clip((np.arange(230)-40)/150, 0, 1)[:, None]*.13; return np.maximum(a, b), a
GR, GA = grass(); GA = np.clip(cv2.GaussianBlur((GA > .05).astype(np.float32), (0, 0), .8), 0, 1); GA = np.maximum(GA, (lambda q: q*q*(3-2*q))(np.clip((np.arange(230)-52)/110, 0, 1))[:, None])
def smear(im, off, v):                                     # sample a tiling strip at an offset, box-blurred over the shutter
    n = max(1, int(v*.55)); off = off % GW; idx = (np.arange(W+n)+int(off)) % GW; r = im[:, idx].astype(np.float32)
    if n == 1: return r[:, :W]
    c = np.cumsum(np.pad(r, [(0, 0), (1, 0)]+[(0, 0)]*(r.ndim-2)), axis=1, dtype=np.float64); return ((c[:, n:]-c[:, :-n])/n)[:, :W].astype(np.float32)
GROUND = [np.array(c, np.float32) for c in ((.46, .34, .38), (.10, .15, .25), (.66, .50, .46))]; BLADE = [np.array(c, np.float32) for c in ((.105, .072, .085), (.012, .024, .042), (.17, .115, .10))]
CREAM = np.array([.985, .955, .88], np.float32); LAMP = np.array([1., .66, .28], np.float32)
VIG = 1-.42*np.clip(np.hypot((np.arange(W)-W/2)[None]/(W*.62), (np.arange(H)-H*.5)[:, None]/(H*.72))-.45, 0, 1)[:, :, None]**1.5

def text_state(f):
    """light mask, how much each pixel's window is lit"""
    lit = np.ones((Y1-Y0, W), np.float32); a, b = T['words']
    if f < a:
        m = M1.copy(); cut = L1.path; k = out3(seg(f, 0, 12)); e = out3(seg(f, 14, 26)); hx = HERE; m[:, :hx] *= k; m[:, hx:] *= e; return m, lit, 0.
    if f < b: return FL1.at(seg(f, a, b), stagger=.45), lit, io(seg(f, b-10, b))
    if f < T['wake'][0]:
        for n, i in enumerate((6, 0, 3, 7, 1, 5, 2)): x = int(WX[i]-PITCH/2); t = T['sleep'][0]+n*6.2; lit[:, x:x+PITCH] = 1-(.0 if f < t else out3(seg(f, t, t+5)))
        return MWALL, lit, 1.
    if f < T['wake'][1]:
        r = np.linspace(0, 1, W)[None]; lit[:] = np.clip((seg(f, T['wake'][0]-2, T['wake'][1]-8)*1.35-r)/.3, 0, 1); x4 = int(WX[4]-PITCH/2); lit[:, x4:x4+PITCH] = 1; return FL2.at(seg(f, *T['wake']), stagger=.45), lit, 1-io(seg(f, T['wake'][0], T['wake'][0]+8))
    p = io(seg(f, *T['t'])); wn = SLOT.at(p); a = np.zeros((Y1-Y0, W), np.uint8); s = sk.Surface.MakeRasterDirect(sk.ImageInfo.MakeA8(W, Y1-Y0), a); c = s.getCanvas(); c.translate(0, -Y0); q = sk.Paint(AntiAlias=True); wn.draw(c, q)
    if p > .75: SLOT.insert(c, wn, q, incoming=True, clip=(wn.start, Y0, wn.stop, Y1)); 
    m = a.astype(np.float32)/255
    if p > .75: x0, x1 = int(wn.start), int(wn.stop)+1; lit[:, x0:x1] = 0 if f < 299 else (.75 if f < 301 else .25 if f < 303 else 1.)   # the last window: it flickers and comes on
    return m, lit, 0.
HERE = int(lettering.shape(FONT, 'Fall asleep ', tracking=-.004).width(SIZE)+L1.left-6)
BR = lettering.shape(FONT, 'Nightjar, the sleeper train', tracking=.0).place(62, W/2, 178, align=.5)
def brand():
    a = np.zeros((H, W), np.uint8); s = sk.Surface.MakeRasterDirect(sk.ImageInfo.MakeA8(W, H), a); s.getCanvas().drawPath(BR.path, sk.Paint(AntiAlias=True)); return (a.astype(np.float32)/255)[:, :, None]
BRAND = brand()

def frame(f):
    ws = weights(f); d = DIST[f]; v = speed(f); im = np.zeros((H, W, 3), np.float32); far = d*.036+f*.10
    for w, s in zip(ws, SKY):
        if w > 0: im += w*cv2.warpAffine(s, np.float32([[1, 0, -far], [0, 1, 0]]), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    gc = sum(w*c for w, c in zip(ws, GROUND)); bc = sum(w*c for w, c in zip(ws, BLADE))
    hz = np.clip((np.arange(H)-420)/200, 0, 1)[:, None, None]; im = im*(1-.55*hz)                       # the land behind sinks into shade
    # ballast and rail
    y = RAIL-2; b = smear(BAL, d, v)*gc*1.15; im[y:] = b; rl = np.linspace(.35, 1, 6)[:, None, None]; im[y-1:y+5] = rl*(gc*1.25+.05)
    # the car
    m, lit, isw = text_state(f); arrive = seg(f, *T['car']); bob = .9*math.sin(d*.011)*min(1, v/40)+.5*math.sin(d*.027)*min(1, v/40)
    if f >= T['car'][0]-2:
        cx = 2650*(1-out3(arrive)) if f < T['car'][1] else 0; cv = 2650*3*(1-arrive)**2/(T['car'][1]-T['car'][0]) if f < T['car'][1] else 0
        c = sum(w*g*p for w, g, p in zip(ws, [np.array([q, q, q, 1], np.float32) for q in GAIN], CARS))
        c[:, :, 3] = CARS[0][:, :, 3]; M_ = np.float32([[1, 0, W/2-CW/2+cx], [0, 1, CY+bob]]); c = cv2.warpAffine(c, M_, (W, H), flags=cv2.INTER_LINEAR)
        if cv > 6: c = cv2.blur(c, (int(cv*.5)|1, 1))
        al = c[:, :, 3:]; sh = cv2.GaussianBlur(np.roll(al[:, :, 0], 12, 0), (0, 0), 16)[:, :, None]; low = np.clip((np.arange(H)-RAIL+40)/40, 0, 1)[:, None, None]; im *= 1-.62*sh*low; im = im*(1-al)+c[:, :, :3]
        body = cv2.warpAffine(CARS[0][:, :, 3], M_, (W, H))[Y0:Y1]
        if cv > 6: body = cv2.blur(body, (int(cv*.5)|1, 1))
    else: body = np.zeros((Y1-Y0, W), np.float32)
    # light through the letters
    wb = im[Y0:Y1]; room = np.clip(ROOM+(.30*lamp*isw)[:, :, None]*np.array([1, .62, .28]), 0, 1.0); room = room*(1-.80*(FOLK*isw)[:, :, None])
    glass = (sum(w*s[90:90+Y1-Y0, :W]*k for w, s, k in zip(ws, SKY, (.45, .5, .55))))*.55+.012; q = (xx*.8+yy*1.6-d*.5) % 900; glass = glass+(np.clip(1-np.abs(q-450)/70, 0, 1)*.05)[:, :, None]
    L = lit[:, :, None]; inside = room*L+glass*(1-L); fill = CREAM*(1-body[:, :, None])+inside*body[:, :, None]
    ed = np.clip(m-np.roll(m, 3, 0), 0, 1)*body; ed2 = np.clip(m-np.roll(m, -2, 0), 0, 1)*body; fill = fill*(1-.62*ed[:, :, None])+.10*ed2[:, :, None]                   # the cut edge of the steel
    M = m[:, :, None]; wb[:] = wb*(1-M)+fill*M
    big = np.zeros((H//4, W//4), np.float32); src = np.zeros((H, W), np.float32); src[Y0:Y1] = m*lit*(.15+.85*body); big = cv2.resize(src, (W//4, H//4), interpolation=cv2.INTER_AREA); nt = .30+.70*ws[1]+.1*ws[2]
    gl = cv2.GaussianBlur(big, (0, 0), 5)*.34+cv2.GaussianBlur(big, (0, 0), 20)*.40; im += cv2.resize(gl, (W, H), interpolation=cv2.INTER_CUBIC)[:, :, None]*LAMP*nt*.8
    sp = cv2.GaussianBlur(cv2.resize(src[Y0:Y1].sum(0)[None]/120, (W, 1)), (0, 0), 46)[0]; yv = np.exp(-((np.arange(H)-(RAIL+74))/46.)**2); im += (yv[:, None]*sp[None])[:, :, None]*LAMP*(im*2.2+.02)*nt*1.5     # pools of light on the ballast
    # poles and grass on our side of the line
    G_, Ga = smear(GR, d*1.35, v*1.35), smear(GA, d*1.35, v*1.35); y = H-230; gx = bc*(.25+1.5*G_[:, :, None])+(sp[None]*np.exp(-np.arange(230)/60.)[:, None])[:, :, None]*LAMP*.16*nt; im[y:] = im[y:]*(1-Ga[:, :, None])+gx*Ga[:, :, None]
    if v > 20:
        x = 2300-((d*1.7) % 3900); n = v*1.7*.55; prof = np.clip((np.arange(W)-(x-13))/max(n, 1), 0, 1)-np.clip((np.arange(W)-(x+13+0))/max(n, 1), 0, 1); prof = np.clip(prof*1.0, 0, 1)*io(seg(v, 20, 60)); im = im*(1-prof[None, :, None])+bc*.5*prof[None, :, None]
    if f >= T['brand'][0]: b = BRAND*io(seg(f, *T['brand'])); im = im*(1-b)+CREAM*b
    im *= VIG; gr = np.random.default_rng(f).normal(0, .0085, (H, W, 1)).astype(np.float32); im = im+gr
    im = im*(1-io(seg(f, N-8, N-1))) if f > N-8 else im
    return (np.clip(im, 0, 1)*255+.5).astype(np.uint8)
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for f in range(F0, F1, STEP): cv2.imwrite(f'{OUT}/f{f:04d}.png', frame(f)[:, :, ::-1], [cv2.IMWRITE_PNG_COMPRESSION, 1])
