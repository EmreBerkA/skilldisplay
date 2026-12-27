"""Make the Film preview: "A snail hurries home before the rain."  Every frame is drawn here, in the manner of a woodblock print.
python film.py <font.ttf> <outdir> <from> <to> [step]     (1920x1080 PNG, 30 fps; skia-python, numpy, opencv for the paper and the wood)"""
import sys, math, os, random
import numpy as np, cv2, skia as sk
W, H, N = 1920, 1080, 372
clamp = lambda x, a=0., b=1.: min(b, max(a, x)); seg = lambda f, a, b: clamp((f-a)/(b-a)); io = lambda x: x*x*(3-2*x); out3 = lambda x: 1-(1-x)**3; inn = lambda x: x**3; mix = lambda a, b, k: a+(b-a)*k
def back(x, s=1.9): x -= 1; return x*x*((s+1)*x+s)+1
C = dict(paper='#efe3c8', ink='#1b2436', indigo='#23486b', deep='#152c47', mist='#a9bcb8', slate='#5d7f8c', ochre='#d79a3e', brown='#8c4f2c', verm='#c4472d', moss='#6d8a55', dmoss='#3f5c43', skin='#cdb08a', skin2='#a98560', wood='#a8743f', wood2='#7d4f2b', cream='#f7ecd2')
def col(c, a=1.): c = C.get(c, c).lstrip('#'); return sk.Color(int(c[:2], 16), int(c[2:4], 16), int(c[4:6], 16), int(255*clamp(a)))
def fill(c, a=1.): return sk.Paint(AntiAlias=True, Color=col(c, a))
def ink(w=5, c='ink', a=1., cap=True, seed=None):
    p = sk.Paint(AntiAlias=True, Color=col(c, a), Style=sk.Paint.kStroke_Style, StrokeWidth=w, StrokeCap=sk.Paint.kRound_Cap if cap else sk.Paint.kButt_Cap, StrokeJoin=sk.Paint.kRound_Join)
    if seed is not None: p.setPathEffect(sk.DiscretePathEffect.Make(26, 1.5, seed))         # the wobble of a hand-cut line
    return p
def grad(p0, p1, stops): return sk.Paint(AntiAlias=True, Shader=sk.GradientShader.MakeLinear([sk.Point(*p0), sk.Point(*p1)], [col(c, a) for _, c, a in stops], [t for t, _, _ in stops]))
def smooth(P, close=True):          # Catmull-Rom through the points
    q = sk.Path(); n = len(P); g = lambda i: P[i % n] if close else P[max(0, min(n-1, i))]; q.moveTo(*P[0])
    for i in range(n if close else n-1):
        a, b, c, d = g(i-1), g(i), g(i+1), g(i+2); q.cubicTo(b[0]+(c[0]-a[0])/6, b[1]+(c[1]-a[1])/6, c[0]-(d[0]-b[0])/6, c[1]-(d[1]-b[1])/6, c[0], c[1])
    if close: q.close()
    return q
T = dict(paper=(38, 54), start=40, frog=(92, 150), drop=158, look=(150, 176), rain=(176, 232), stop=216, glance=(222, 244), tuck=(252, 266), light=288, end=N)

# ---------- paper and wood: the print's own texture ----------
rng = np.random.default_rng(5)
def noise(w, h, sx, sy, seed): r = np.random.default_rng(seed); a = cv2.resize(r.random((max(2, int(h/sy)), max(2, int(w/sx)))).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC); return a
GRAIN = sum(noise(W, H, 460/2**i, 7/1.5**i, 10+i)/1.6**i for i in range(4)); GRAIN = (GRAIN-GRAIN.mean())/GRAIN.std()
FIB = sum(noise(W, H, 3*2**i, 3*2**i, 20+i) for i in range(3)); FIB = (FIB-FIB.mean())/FIB.std()
TEX = np.clip(1+.016*GRAIN+.018*FIB, .8, 1.15)[:, :, None].astype(np.float32)

# ---------- the far bank: mountain, village, home with its light ----------
def hills(c, off, dark):
    P = [(-200, 640), (60, 560), (240, 470), (410, 330), (500, 296), (600, 350), (690, 330), (800, 214), (880, 176), (980, 262), (1090, 390), (1290, 490), (1560, 540), (1900, 470), (2300, 520), (2700, 640)]
    c.save(); c.translate(-off*.10, 0); m = smooth(P, False); m.lineTo(2700, 900); m.lineTo(-200, 900); m.close(); c.drawPath(m, grad((0, 230), (0, 660), [(0, 'deep', 1), (.45, 'indigo', 1), (1, 'mist', 1)]))
    for S_ in ([(880, 176), (944, 226), (972, 300), (940, 286), (916, 344), (884, 292), (852, 336), (838, 268), (806, 268), (832, 206)], [(500, 296), (556, 324), (566, 372), (534, 352), (508, 390), (484, 350), (446, 366), (452, 316)]):
        q = sk.Path(); q.moveTo(*S_[0]); [q.lineTo(*z) for z in S_[1:]]; q.close(); c.drawPath(q, fill('cream', .92))
    c.restore()
    c.save(); c.translate(-off*.18, 0); P = [(-200, 700), (200, 640), (520, 668), (900, 628), (1300, 660), (1700, 610), (2150, 650), (2600, 620), (3000, 700)]; m = smooth(P, False); m.lineTo(3000, 900); m.lineTo(-200, 900); m.close(); c.drawPath(m, grad((0, 600), (0, 760), [(0, 'dmoss', 1), (1, 'slate', 1)])); c.restore()
def pine(c, x, y, s, seed):
    r = random.Random(seed); c.save(); c.translate(x, y); c.scale(s, s); t = smooth([(-8, 0), (-6, -60), (-14, -120), (4, -190), (10, -190), (4, -120), (10, -60), (10, 0)]); c.drawPath(t, fill('wood2')); c.drawPath(t, ink(3))
    for dx, dy, w in ((-6, -100, 74), (12, -134, 62), (-10, -166, 54), (6, -198, 40)):
        P = [(dx-w, dy+8), (dx-w*.6, dy-16), (dx-w*.15, dy-26), (dx+w*.35, dy-22), (dx+w*.85, dy-4), (dx+w, dy+10), (dx+w*.3, dy+14), (dx-w*.4, dy+15)]; q = smooth(P); c.drawPath(q, fill('dmoss')); c.drawPath(q, ink(3)); [c.drawLine(dx-w*.7+k*w*.2, dy+8, dx-w*.62+k*w*.2, dy-6, ink(2, 'moss')) for k in range(8)]
    c.restore()
def hut(c, x, y, s, lit, f=0, wet=0.):
    c.save(); c.translate(x, y); c.scale(s, s); c.drawRect(sk.Rect.MakeLTRB(-70, -70, 70, 0), fill('#c9b48c')); c.drawRect(sk.Rect.MakeLTRB(-70, -70, 70, 0), ink(4))
    for k in (-35, 40): c.drawLine(k, -70, k, 0, ink(3))
    w = sk.Rect.MakeLTRB(-26, -54, 30, -14); c.drawRect(w, fill('#ffcf6b' if lit else 'indigo'))
    if lit: c.drawRect(w, sk.Paint(AntiAlias=True, Color=col('#ffb03a', .55), MaskFilter=sk.MaskFilter.MakeBlur(sk.kNormal_BlurStyle, 22)))
    c.drawRect(w, ink(3)); c.drawLine(2, -54, 2, -14, ink(2.5)); c.drawLine(-26, -34, 30, -34, ink(2.5))
    r = smooth([(-112, -58), (-70, -98), (-34, -142), (0, -152), (34, -142), (70, -98), (112, -58), (60, -66), (0, -70), (-60, -66)]); c.drawPath(r, grad((0, -152), (0, -58), [(0, 'brown', 1), (1, 'ochre', 1)])); c.drawPath(r, ink(4)); [c.drawLine(k*13, -136+abs(k)*7.5, k*17, -72, ink(1.8, 'wood2')) for k in range(-5, 6)]; c.restore()
def village(c, off):
    c.save(); c.translate(-off*.30, 0)
    b = smooth([(1050, 742), (1240, 700), (1500, 690), (1800, 684), (2140, 690), (2600, 700), (2900, 730)], False); b.lineTo(2900, 900); b.lineTo(1050, 900); b.close(); c.drawPath(b, grad((0, 684), (0, 780), [(0, 'moss', 1), (1, 'dmoss', 1)])); c.drawPath(b, ink(3))
    pine(c, 1390, 700, .8, 1); hut(c, 1500, 694, .55, 0); pine(c, 1880, 690, 1.05, 2); hut(c, 1700, 690, .92, 1); pine(c, 2060, 694, .8, 3); c.restore()
def water(c, off, f):
    c.drawRect(sk.Rect.MakeLTRB(0, 726, W, H), grad((0, 726), (0, 1000), [(0, 'mist', .0), (.12, 'slate', .9), (1, 'indigo', 1)]))
    r = random.Random(9)
    for k in range(62):
        y = 742+(k/62)**1.5*230; l = r.uniform(50, 230)*(.6+(y-740)/200); x = (r.uniform(0, 2600)-off*(.32+(y-740)/900)+8*math.sin(f*.05+k)) % 2400-240; q = sk.Path(); q.moveTo(x, y); q.quadTo(x+l*.25, y-5, x+l*.5, y); q.quadTo(x+l*.75, y+5, x+l, y); c.drawPath(q, ink(2.4, 'cream' if k % 3 else 'deep', .55))

# ---------- the rail it walks on ----------
RY = 838
def rail(c, off, wet, glow):
    for i in range(-1, 6):
        x = i*520-(off % 520)+90; r = sk.Rect.MakeLTRB(x-34, RY+58, x+34, H+20); c.drawRect(r, grad((x-34, 0), (x+34, 0), [(0, 'wood', 1), (1, 'wood2', 1)])); c.drawRect(r, ink(5)); [c.drawLine(x-20+k*13, RY+70, x-22+k*13, H, ink(1.8, 'wood2')) for k in range(4)]
    r = sk.Rect.MakeLTRB(-10, RY, W+10, RY+74); c.drawRect(r, grad((0, RY), (0, RY+74), [(0, '#c99557', 1), (.3, 'wood', 1), (1, 'wood2', 1)])); rr = random.Random(4)
    for k in range(120):
        x = (rr.uniform(0, 3000)-off) % 3000-400; y = RY+rr.uniform(9, 68); l = rr.uniform(80, 420); q = sk.Path(); q.moveTo(x, y); q.quadTo(x+l*.5, y+rr.uniform(-4, 4), x+l, y); c.drawPath(q, ink(rr.uniform(1, 2.2), 'wood2', .75))
    for k in range(7):
        x = (k*431-off) % 3000-300; [c.drawOval(sk.Rect.MakeXYWH(x-20+j*6, RY+26+j*2.6, 40-j*12, 17-j*5), ink(2, 'wood2')) for j in range(3)]
    if wet > 0: c.drawRect(sk.Rect.MakeLTRB(0, RY, W, RY+74), fill('deep', .30*wet)); c.drawRect(sk.Rect.MakeLTRB(0, RY+2, W, RY+13), grad((0, RY), (0, RY+13), [(0, 'cream', .5*wet), (1, 'cream', 0)]))
    c.drawLine(-10, RY, W+10, RY, ink(6)); c.drawLine(-10, RY+74, W+10, RY+74, ink(6))

# ---------- the snail ----------
def shell(c, f, lamp, seed):
    cx, cy = -26, -150; rad = lambda th: 142*math.exp(-.150*th); a0 = math.radians(48); pt = lambda th, k=1.: (cx+rad(th)*k*math.cos(a0+th)*1.04, cy+rad(th)*k*math.sin(a0+th))
    P = [pt(i/40*2*math.pi) for i in range(41)]; o = sk.Path(); o.moveTo(P[0][0]+26, P[0][1]+14); [o.lineTo(*p) for p in P]; o.close()
    if lamp > 0: c.drawCircle(cx, cy, 190, sk.Paint(AntiAlias=True, Color=col('#ffb23c', .62*lamp), MaskFilter=sk.MaskFilter.MakeBlur(sk.kNormal_BlurStyle, 60)))
    c.save(); c.clipPath(o, doAntiAlias=True); c.drawPath(o, sk.Paint(AntiAlias=True, Shader=sk.GradientShader.MakeRadial(sk.Point(cx+36, cy-60), 250, [col('#e9b65a'), col('ochre'), col('brown'), col('#5a2e1e')], [0, .38, .78, 1])))
    for i in range(58):                                          # growth lines, whorl by whorl
        th = i*.205+.1; p, q = pt(th, .985), pt(th+.10, math.exp(-.150*2*math.pi)*1.05); m = ((p[0]+q[0])/2+8*math.cos(a0+th+1.5), (p[1]+q[1])/2+8*math.sin(a0+th+1.5)); l = sk.Path(); l.moveTo(*p); l.quadTo(*m, *q); c.drawPath(l, ink(2.2 if i < 34 else 1.5, 'brown', .8))
    c.restore()
    for a, b, w in ((0, 6.4, 6.5), (6.4, 11, 5), (11, 15.5, 3.6)):
        s = sk.Path(); s.moveTo(*pt(a)); n = 60; [s.lineTo(*pt(a+(b-a)*k/n)) for k in range(1, n+1)]; c.drawPath(s, ink(w, seed=seed if a == 0 else None))
    c.drawLine(P[0][0]+26, P[0][1]+14, *P[-1], ink(6)); c.drawLine(P[0][0]+26, P[0][1]+14, *P[0], ink(6))
    if lamp > 0:                                                  # it was home all along
        x, y, r = cx-4, cy-2, 50; c.drawCircle(x, y, r*1.25, sk.Paint(AntiAlias=True, Color=col('#ffd070', .55*lamp), MaskFilter=sk.MaskFilter.MakeBlur(sk.kNormal_BlurStyle, 16)))
        c.drawCircle(x, y, r+9, fill('wood2')); c.drawCircle(x, y, r+9, ink(4.5)); c.drawCircle(x, y, r, sk.Paint(AntiAlias=True, Shader=sk.GradientShader.MakeRadial(sk.Point(x+6, y-10), r*1.3, [col('#fff0b4'), col('#ffc650'), col('#ee9030')]), Alphaf=1)) 
        c.drawCircle(x, y, r, fill('deep', 1-clamp(lamp))) if lamp < 1 else None
        if lamp >= 1:                                              # eyes at the window
            for dx in (-19, 19): c.drawLine(x+dx*.75, y+r-3, x+dx, y+16, ink(9, 'brown')); c.drawCircle(x+dx, y+13, 12.5, fill('ink')); c.drawCircle(x+dx, y+13, 9.5, fill('cream' if not (330 <= f < 334) else 'brown')); c.drawCircle(x+dx+3, y+14, 5, fill('ink')) if not (330 <= f < 334) else None
        c.drawLine(x-r, y+1, x+r, y+1, ink(5, 'wood2')); c.drawLine(x, y-r, x, y+r, ink(5, 'wood2')); c.drawCircle(x, y, r, ink(4))
def snail(c, x, f, walk, tuck, look, fear, lamp):
    ph = walk*.045; st = .5+.5*math.sin(ph); sd = f//4; c.save(); c.translate(x, RY-2)
    k = 1-tuck; reach = 26*st*k; land = seg(f, T['tuck'][1], T['tuck'][1]+10); sq = .07*math.sin(land*math.pi*2)*(1-land) if land > 0 else 0
    def px(p): X, Y = p; X += reach*clamp((X-40)/200, -.5, 1); return (mix(22, X, k), mix(-46, Y, k))
    if k > .02:
        hx, hy = 0, -8*math.sin(ph)*k+look*-26
        B = [(-330, -2), (-240, -26), (-150, -50), (-40, -64), (70, -74), (140, -96), (178, -150+hy*.5), (212, -196+hy), (252, -206+hy), (284, -180+hy), (282, -140+hy), (250, -112+hy*.6), (222, -70), (214, -28), (232, -4)]
        foot = [(232-i*56, -2-6*max(0, math.sin(ph*3+i*1.1))*k) for i in range(1, 10)]; b = smooth([px(p) for p in B+foot])
        def horn(ax, ay, bx, by, w, eye):
            a, e = px((ax, ay+hy)), px((bx, by+hy)); m = ((a[0]+e[0])/2-10, (a[1]+e[1])/2); q = sk.Path(); q.moveTo(*a); q.quadTo(*m, *e); c.drawPath(q, ink(w+9)); c.drawPath(q, ink(w, 'skin'))
            if eye: c.drawCircle(*e, 19*k+2, fill('ink')); c.drawCircle(*e, 14.5*k, fill('cream')); dx, dy = (4, -7) if fear > .5 else (6, 1); c.drawCircle(e[0]+dx*k, e[1]+dy*k, 7.5*k, fill('ink'))
        sway = 6*math.sin(ph+1); up = look*22; horn(222, -196, 204+sway-look*26, -292-up, 13, 1); 
        c.drawPath(b, grad((0, -210), (0, 0), [(0, 'skin', 1), (.6, 'skin', 1), (1, 'skin2', 1)])); c.save(); c.clipPath(b, doAntiAlias=True)
        for i in range(15): p, q = px((-250+i*33, -44)), px((-262+i*33, -4)); c.drawLine(*p, *q, ink(2.4, 'skin2'))
        c.restore(); c.drawPath(b, ink(6, seed=sd)); horn(256, -200, 276+sway-look*30, -300-up, 13, 1); [(c.drawOval(sk.Rect.MakeXYWH(z[0]-9*k, z[1]-7*k, 20*k, 15*k), fill('skin')), c.drawOval(sk.Rect.MakeXYWH(z[0]-9*k, z[1]-7*k, 20*k, 15*k), ink(4))) for z in (px((284, -122+hy)),)]
        m = px((272, -146+hy)); q = sk.Path(); q.moveTo(m[0]-16*k, m[1]+(5 if fear > .5 else 0)); q.quadTo(m[0]-4*k, m[1]+(-6 if fear > .5 else 9)*k, m[0]+9*k, m[1]+(4 if fear > .5 else -2)); c.drawPath(q, ink(4.5)); c.drawCircle(*px((238, -150+hy)), 11*k, fill('verm', .45))
    c.translate(0, mix(0, 14, io(tuck))+0); c.scale(1+sq, 1-sq); c.rotate(-3+4*st*k-3*tuck); shell(c, f, lamp, sd)
    c.restore()

# ---------- a frog with a leaf for an umbrella, much faster ----------
def frog(c, x, y, air, rot):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(1.12, 1.12)
    leg = [(-26, -52), (-84, -44), (-112, -14), (-150, 34), (-196, 52), (-186, 60), (-202, 72), (-180, 74), (-180, 88), (-156, 76), (-132, 50), (-92, 12), (-58, 2), (-22, -8)] if air else [(-40, -40), (-88, -52), (-94, -16), (-46, -6), (-92, 0), (-20, 2), (-12, -20)]
    c.save(); c.rotate(-6); s = sk.Path(); s.moveTo(34, -42); s.quadTo(48, -120, 28, -190); c.drawPath(s, ink(15)); c.drawPath(s, ink(8, 'moss'))
    l = smooth([(-92, -172), (-46, -212), (24, -228), (92, -210), (138, -166), (84, -180), (24, -186), (-36, -182)]); c.drawPath(l, grad((0, -228), (0, -166), [(0, '#8fae5a', 1), (1, 'dmoss', 1)])); [c.drawLine(24, -226, dx, -178+abs(dx-24)*.06, ink(2.4, 'dmoss')) for dx in (-60, -24, 24, 66, 104)]; c.drawPath(l, ink(5)); c.restore()
    q = smooth(leg); c.drawPath(q, fill('dmoss')); c.drawPath(q, ink(5)); b = smooth([(-56, -26), (-34, -62), (12, -78), (52, -84), (82, -62), (80, -38), (44, -14), (-10, -4), (-48, -8)]); c.drawPath(b, grad((0, -84), (0, 0), [(0, '#8fae5a', 1), (.55, 'moss', 1), (1, 'cream', 1)])); c.drawPath(b, ink(5))
    a = smooth([(30, -30), (52, -14), (72, 14) if air else (54, 0), (56, 16) if air else (40, 2), (34, -6)]); c.drawPath(a, fill('moss')); c.drawPath(a, ink(4.5)); c.drawCircle(50, -86, 15, fill('ink')); c.drawCircle(50, -86, 11, fill('ochre')); c.drawCircle(53, -87, 5.5, fill('ink')); q = sk.Path(); q.moveTo(80, -50); q.quadTo(58, -40, 38, -46); c.drawPath(q, ink(4)); c.restore()

R = [(random.Random(k).uniform(-300, W+500), random.Random(k+999).uniform(0, 1), random.Random(k+77).uniform(.7, 1.3)) for k in range(520)]
def rain(c, f, k, near):
    n = int(len(R)*k)
    for i, (x, p, s) in enumerate(R[:n]):
        if (i % 3 == 0) != near: continue
        l = (190 if near else 110)*s; y = ((p*1500+f*(74 if near else 52)*s) % 1500)-260; xx = x-(y+260)*.20; c.drawLine(xx, y, xx-l*.20, y+l, ink(3.2 if near else 2.0, 'ink' if i % 2 else 'cream', .62 if near else .5, cap=False))
def splashes(c, f, k):
    r = random.Random(31)
    for i in range(int(54*k)):
        t = (f+r.randrange(0, 14)) % 14; x = r.uniform(0, W); x = (x+(f+i*3)//14*377) % W
        if t < 6: h = 9+t*3.4; [c.drawLine(x+d*(7+t*2.4), RY-4-h*.35, x+d*(12+t*4.2), RY-4-h, ink(3, 'cream', 1-t/7)) for d in (-1, 1)]
FONT = None
def title(c, f):
    s = 'A snail hurries home before the rain.'; n = int(clamp((f+4)/20)*len(s)); ft = sk.Font(FONT, 92); w = ft.measureText(s); c.drawString(s[:n], W/2-w/2, 560, ft, fill('ink'))
def seal(c, a):
    pass
def frame(f):
    a = np.zeros((H, W, 4), np.uint8); sf = sk.Surface(a); c = sf.getCanvas(); c.clear(col('paper'))
    # where everybody is
    w1 = max(0, min(f, T['stop'])-T['start']); hurry = 1+1.0*seg(f, 178, 190); walk = 4.0*w1+(3.4*max(0, min(f, T['stop'])-184)); tuck = io(seg(f, *T['tuck'])); wet = io(seg(f, *T['rain'])); k = wet
    look = io(seg(f, T['drop']+4, T['drop']+12))*(1-io(seg(f, 182, 192)))*.9; fear = 1 if f > T['drop']+4 and f < T['glance'][0] else 0
    lamp = 0 if f < T['light'] else (.7 if f < T['light']+2 else .25 if f < T['light']+4 else 1)
    zoom = mix(1.0, 1.20, io(seg(f, 150, 172)))*mix(1, .84, io(seg(f, 200, 236)))*mix(1, 1.62, io(seg(f, 262, 334))); zx, zy = mix(900, 800, io(seg(f, 262, 334))), mix(700, 745, io(seg(f, 262, 334)))
    c.save(); c.translate(zx, zy); c.scale(zoom, zoom); c.translate(-zx, -zy); off = walk
    c.save(); c.scale(1.12, 1.12); c.translate(-100, -60)
    c.drawRect(sk.Rect.MakeLTRB(-200, -200, W+400, H), grad((0, -100), (0, 660), [(0, 'indigo', .95), (.28, 'slate', .8), (.62, '#e7b98a', .75), (1, 'paper', 1)])); 
    g = io(seg(f, 120, 210)); c.drawRect(sk.Rect.MakeLTRB(-200, -200, W+400, H), fill('deep', .50*g))
    for j, (x, y, s) in enumerate(((300, 90, 1.5), (980, 30, 1.9), (1650, 100, 1.6), (-160, 30, 1.7), (2200, 40, 1.8))):         # the cloud comes over
        yy = mix(-330, y, io(seg(f, 112+j*7, 196+j*7))); P = [(-260, 30), (-220, -34), (-130, -50), (-70, -96), (30, -90), (90, -48), (190, -56), (262, 0), (230, 42), (90, 58), (-80, 56), (-200, 52)]; q = smooth([(x+u*s-off*.06, yy+v*s) for u, v in P]); c.drawPath(q, grad((0, yy-150), (0, yy+100), [(0, 'ink', 1), (1, 'indigo', 1)])); c.drawPath(q, ink(4))
    hills(c, off, 0); village(c, off); water(c, off, f); c.restore()
    if k > 0: c.drawRect(sk.Rect.MakeLTRB(-300, -300, W+400, RY), fill('deep', .22*k)); rain(c, f, k, False)
    c.save(); c.translate(-240, 0); c.scale(1.25, 1); rail(c, off, k, 0); c.restore()
    a0, a1 = T['frog']; sx = 790
    if lamp > 0: c.drawOval(sk.Rect.MakeLTRB(sx-240, RY+2, sx+200, RY+60), sk.Paint(AntiAlias=True, Color=col('#ffb23c', .55*min(1, lamp)), MaskFilter=sk.MaskFilter.MakeBlur(sk.kNormal_BlurStyle, 24)))
    snail(c, sx, f, walk, tuck, look, fear, lamp)
    if a0 <= f < a1:                                                # three hops and gone
        t = (f-a0)/(a1-a0)*4; h = int(t); u = t-h; air = u > .22; uu = clamp((u-.22)/.78); hx = [-260, 330, 1120, 1720, 2350]; x = mix(hx[h], hx[min(4, h+1)], uu) if air else hx[h]; hgt = (440 if h == 1 else 250)*4*uu*(1-uu) if air else 0; frog(c, x, RY-4-hgt, air, (-22+50*uu) if air else 0)
    if lamp >= 1:                                                    # smoke from the top of the shell
        for i in range(4):
            t = ((f-T['light']-4)-i*15) % 60/60 if f-T['light']-4 > i*15 else -1
            if t >= 0: r = 10+26*t; c.drawCircle(sx-30-60*t+10*math.sin(t*7+i), RY-300-170*t, r, fill('cream', .75*(1-t))); c.drawCircle(sx-30-60*t+10*math.sin(t*7+i), RY-300-170*t, r, ink(3, a=.8*(1-t)))
    if k > 0: splashes(c, f, k); rain(c, f, k, True)
    d = T['drop']                                                     # the first drop
    if d-9 <= f < d: y = mix(120, RY-8, inn(seg(f, d-9, d))); c.drawLine(1250, y-70, 1250, y, ink(6, 'indigo'))
    if d <= f < d+9: t = (f-d)/9; [c.drawLine(1250+s*(10+40*t)*q, RY-6-(26+34*t)*math.sin(math.pi*min(1, t+.35))*q, 1250+s*(20+54*t)*q, RY-6-(40+44*t)*math.sin(math.pi*min(1, t+.35))*q, ink(5, 'indigo', 1-t*.6)) for s in (-1, 1) for q in (.5, 1)]
    if d <= f: c.drawOval(sk.Rect.MakeXYWH(1250-34-(walk-4*(d-T['start'])), RY+4, 68, 14), fill('deep', .5))
    c.restore()
    if f < T['paper'][1]:                                              # the one line it was given, on the bare sheet
        x = mix(0, -W-260, inn(seg(f, *T['paper']))); c.save(); c.translate(x, 0); c.drawRect(sk.Rect.MakeLTRB(-20, 0, W, H), sk.Paint(Color=col('#000000', .35), MaskFilter=sk.MaskFilter.MakeBlur(sk.kNormal_BlurStyle, 30))); c.drawRect(sk.Rect.MakeLTRB(-300, 0, W, H), fill('paper')); title(c, f); c.restore()
    im = sf.toarray(colorType=sk.kBGRA_8888_ColorType)[:, :, :3].astype(np.float32)/255; im = im*TEX
    e = seg(f, N-8, N-1); im = im*(1-io(e)) if e > 0 else im; return (np.clip(im, 0, 1)*255+.5).astype(np.uint8)
if __name__ == '__main__':
    FONT = sk.Typeface.MakeFromFile(sys.argv[1]); OUT = sys.argv[2]; os.makedirs(OUT, exist_ok=True)
    for f in range(int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]) if len(sys.argv) > 5 else 1): cv2.imwrite(f'{OUT}/f{f:04d}.png', frame(f), [cv2.IMWRITE_PNG_COMPRESSION, 1])
