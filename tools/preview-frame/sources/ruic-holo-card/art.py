"""Kevin: the five registered layers of the card, drawn in code (skia-python). python art.py <font dir> <out dir>"""
import math, sys, numpy as np, skia as sk, cv2
FD, OUT = sys.argv[1:3]; W, H = 1024, 1536; rng = np.random.default_rng(11)
def col(h, a=255): return sk.Color(int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), a)
INK = '#131734'
def fill(h, a=255): return sk.Paint(AntiAlias=True, Color=col(h, a))
def pen(w, h=INK, a=255): return sk.Paint(AntiAlias=True, Color=col(h, a), Style=sk.Paint.kStroke_Style, StrokeWidth=w, StrokeCap=sk.Paint.kRound_Cap, StrokeJoin=sk.Paint.kRound_Join)
def lin(p, q, cs, st=None): return sk.Paint(AntiAlias=True, Shader=sk.GradientShader.MakeLinear([sk.Point(*p), sk.Point(*q)], [col(c) for c in cs], st))
def rad(p, r, cs, st=None): return sk.Paint(AntiAlias=True, Shader=sk.GradientShader.MakeRadial(sk.Point(*p), r, [col(c) for c in cs], st))
def P(d):
    p, t, i = sk.Path(), d.replace(',', ' ').split(), 0; n = {'M': 2, 'L': 2, 'Q': 4, 'C': 6, 'Z': 0}; f = {'M': p.moveTo, 'L': p.lineTo, 'Q': p.quadTo, 'C': p.cubicTo, 'Z': p.close}
    while i < len(t): k = n[t[i]]; f[t[i]](*map(float, t[i+1:i+1+k])); i += 1+k
    return p
def mix(a, b, k): return '#'+''.join(f'{round(int(a[i:i+2], 16)*(1-k)+int(b[i:i+2], 16)*k):02x}' for i in (1, 3, 5))
def ramp(cs, t): t = max(0, min(.9999, t))*(len(cs)-1); return mix(cs[int(t)], cs[int(t)+1], t-int(t))
def layer(fn, name, bg=None):
    s = sk.Surface(W*2, H*2); c = s.getCanvas(); c.scale(2, 2); c.clear(bg or 0); fn(c); im = s.makeImageSnapshot(); im.save(f'{OUT}/{name}.png'); return cv2.imread(f'{OUT}/{name}.png', -1)

def feather(c, x, y, a, l, w, h, edge=None, rib=True):                     # one rounded feather, root at x,y, pointing along a
    c.save(); c.translate(x, y); c.rotate(a); p = P(f'M 0 {-w*.35} C {l*.4} {-w*.62} {l*.86} {-w*.6} {l} 0 C {l*.86} {w*.6} {l*.4} {w*.62} 0 {w*.35} Z')
    c.drawPath(p, fill(h)); c.drawPath(p, pen(3.2, edge or INK));
    if rib: c.drawLine(l*.1, 0, l*.8, 0, pen(1.8, edge or INK, 120))
    c.restore()

BODY = P('M 452 452 C 392 560 300 640 246 800 C 214 900 160 1010 92 1120 L 214 1170 C 300 1130 360 1110 430 1098 C 560 1080 700 1010 768 890 C 836 770 800 650 716 570 C 684 540 676 500 672 452 Z')
def cape(c):                                                               # a stolen picnic napkin: warped checks
    def S(u, v): x = 520-u*590-v*30*(1-u); y = 520+v*(120+420*u)-150*u+34*math.sin(u*7+v*1.6)*u+30*math.sin(v*9+u*2)*u; return x, y+u*u*70
    nu, nv = 14, 10; sub = 5; tone = {0: '#fff6ea', 1: '#f0888a', 2: '#d3263f'}
    for i in range(nu):
        for j in range(nv):
            pts = [S((i+k/sub)/nu, j/nv) for k in range(sub+1)]+[S((i+1)/nu, (j+k/sub)/nv) for k in range(sub+1)]+[S((i+1-k/sub)/nu, (j+1)/nv) for k in range(sub+1)]+[S(i/nu, (j+1-k/sub)/nv) for k in range(sub+1)]
            q = sk.Path(); q.addPoly([sk.Point(*p) for p in pts], True); u, v = (i+.5)/nu, (j+.5)/nv; sh = .5+.5*math.sin(v*9+u*2+.8); h = mix(tone[i % 2+j % 2], '#3a1030', .34*sh*(.35+u*.65)); c.drawPath(q, fill(h)); c.drawPath(q, pen(1.2, h))
    e = sk.Path(); e.addPoly([sk.Point(*S(k/60, 0)) for k in range(61)]+[sk.Point(*S(1, k/40)) for k in range(41)]+[sk.Point(*S(1-k/60, 1)) for k in range(61)], True); c.drawPath(e, pen(8))
    for j in (.24, .5, .77): f = sk.Path(); f.addPoly([sk.Point(*S(.25+.72*k/40, j+.03*math.sin(k/9))) for k in range(41)], False); c.drawPath(f, pen(4, INK, 150))
def ledge(c):
    p = P('M 236 1172 L 800 1160 L 838 1206 L 820 1262 L 700 1300 L 560 1286 L 430 1310 L 280 1276 L 214 1216 Z'); c.drawPath(p, lin((0, 1160), (0, 1310), ['#c9b7a4', '#5d4c63'])); c.drawPath(P('M 236 1172 L 800 1160 L 838 1206 L 214 1216 Z'), fill('#ecdcc4')); c.drawPath(p, pen(8)); c.drawPath(P('M 214 1216 L 838 1206'), pen(5)); c.drawPath(P('M 470 1212 L 486 1244 L 462 1262 L 476 1296 M 690 1210 L 676 1238 L 698 1258'), pen(4))
def leg(c, x0, y0, x1, y1):
    c.drawPath(P(f'M {x0} {y0} L {x1} {y1}'), pen(34)); c.drawPath(P(f'M {x0} {y0} L {x1} {y1}'), pen(20, '#ff7f73'))
    toes = [(86, 14), (60, 34), (-52, 14)]
    for tx, ty in toes: c.drawPath(P(f'M {x1} {y1-4} Q {x1+tx*.5} {y1-14} {x1+tx} {y1+ty}'), pen(29))
    for tx, ty in toes: c.drawPath(P(f'M {x1} {y1-4} Q {x1+tx*.5} {y1-14} {x1+tx} {y1+ty}'), pen(16, '#ff7f73'))
    for tx, ty in toes: c.drawPath(P(f'M {x1+tx} {y1+ty} l'.replace(' l', f' L {x1+tx*1.16} {y1+ty+9}')), pen(8))
    for k in (.35, .6, .85): x, y = x0+(x1-x0)*k, y0+(y1-y0)*k; c.drawLine(x-9, y, x+9, y+2, pen(3, '#a33a4a'))
def subject(c):
    c.translate(512, 600-32); c.scale(.95, .95); c.translate(-512, -600); cape(c); ledge(c)
    for i, a in enumerate((128, 122, 116, 110, 104)): feather(c, 262+i*14, 948+i*20, a, 276-i*10, 66, ['#6b7c97', '#7889a3', '#8595ae', '#7889a3', '#6b7c97'][i])   # tail
    c.save(); c.translate(0, 0); c.restore()
    leg(c, 508, 1070, 486, 1178); leg(c, 622, 1040, 640, 1172)
    c.drawPath(BODY, pen(16)); c.save(); c.clipPath(BODY, True); c.drawPath(BODY, lin((740, 560), (260, 1120), ['#c3d0df', '#93a5bd', '#5d6e8c']))
    for r in range(17):                                                    # chest and belly: soft rows of feathers
        for k in range(16): x, y = 800-k*46-(r % 2)*23, 1130-r*34; c.drawPath(P(f'M {x-26} {y-16} Q {x-22} {y+16} {x} {y+20} Q {x+22} {y+16} {x+26} {y-16}'), pen(2.6, '#4f6080', 150))
    for r in range(15, -1, -1):                                            # the neck: a pigeon's own foil
        t = r/15
        for k in range(17):
            x, y = 800-k*36-(r % 2)*18, 418+r*26+18*math.sin(k*.5); h = ramp(['#4d5b86', '#1f9c8f', '#3fd59b', '#7a62e0', '#d04fc0', '#8f7bd0', '#b9c6da'], t*.92+.07*math.sin(k*.9))
            p = P(f'M {x-24} {y-20} L {x-21} {y+8} Q {x} {y+34} {x+21} {y+8} L {x+24} {y-20} Z'); c.drawPath(p, fill(h, 255 if t < .72 else int(255*(1-t)/.28))); c.drawPath(p, pen(2.8, INK, 210 if t < .72 else int(210*(1-t)/.28))); c.drawPath(P(f'M {x-12} {y+8} Q {x} {y+22} {x+12} {y+8}'), pen(3, '#ffffff', 90 if t < .7 else 0))
    c.drawPath(P('M 768 890 C 836 770 800 650 716 570 C 760 680 760 800 690 900 C 600 1010 470 1060 360 1090 L 430 1110 Z'), fill('#2b2f63', 70)); c.restore()
    WING = P('M 452 668 C 560 650 652 716 640 830 C 628 930 520 1000 400 1050 C 320 1084 236 1120 150 1168 C 176 1060 232 960 276 860 C 312 776 372 690 452 668 Z')
    for i in range(7): feather(c, 420-i*20, 1000+i*4, 146+i*2.4, 300-i*14, 58, mix('#3b4766', '#6d7e9b', i/7))
    c.drawPath(WING, pen(14)); c.save(); c.clipPath(WING, True); c.drawPath(WING, fill('#a9b8cb'))
    for r in range(12, -1, -1):
        for k in range(-2, 12):
            d = r*42; a = 128; ux, uy = math.cos(math.radians(a)), math.sin(math.radians(a)); x, y = 600+ux*d-uy*(k*44-190+(r % 2)*22), 690+uy*d+ux*(k*44-190+(r % 2)*22); bar = r in (5, 6, 9); h = '#262c4c' if bar else mix('#d5deea', '#8797b0', min(1, r/11)); feather(c, x-ux*28, y-uy*28, a, 74, 46, h, rib=not bar)
    c.restore(); c.drawPath(WING, pen(7))
    HEAD = P('M 452 470 C 428 330 500 246 590 250 C 674 254 712 318 706 372 C 702 420 690 450 676 480 Q 560 540 452 470 Z'); c.drawPath(HEAD, pen(16)); c.drawPath(HEAD, lin((640, 250), (470, 500), ['#8ea3c4', '#5b6f99', '#3d4a78']))
    c.drawPath(P('M 520 296 Q 566 266 620 276'), pen(10, '#dbe6f5', 150))
    c.drawPath(P('M 466 474 Q 560 540 672 482 L 684 530 Q 560 590 446 522 Z'), pen(14)); c.drawPath(P('M 466 474 Q 560 540 672 482 L 684 530 Q 560 590 446 522 Z'), fill('#e23a50')); c.drawPath(P('M 470 498 Q 560 562 678 506'), pen(6, '#fff6ea', 200))      # the knot of the napkin
    c.drawCircle(676, 520, 25, pen(14)); c.drawCircle(676, 520, 25, fill('#e23a50')); c.drawCircle(669, 512, 7, fill('#fff6ea', 210))
    # the chip, carried like a sword
    c.save(); c.translate(764, 384); c.rotate(24); c.drawRoundRect(sk.Rect(-52, -21, 176, 21), 5, 5, pen(15)); c.drawRoundRect(sk.Rect(-52, -21, 176, 21), 5, 5, lin((0, -21), (0, 21), ['#ffe48a', '#f8b731'])); c.drawRect(sk.Rect(-50, 7, 174, 20), fill('#dd8a1e')); c.drawLine(-30, -10, 120, -10, pen(5, '#fff6cf')); c.restore()
    c.drawPath(P('M 690 336 C 730 326 780 344 812 392 C 780 384 740 384 702 388 Z'), pen(14)); c.drawPath(P('M 690 336 C 730 326 780 344 812 392 C 780 384 740 384 702 388 Z'), fill('#3c3b52')); c.drawPath(P('M 700 396 C 736 394 762 402 780 414 C 752 424 720 424 698 418 Z'), pen(12)); c.drawPath(P('M 700 396 C 736 394 762 402 780 414 C 752 424 720 424 698 418 Z'), fill('#58546c')); c.drawPath(P('M 720 346 Q 756 350 782 372'), pen(5, '#9a97b5'))
    c.drawPath(P('M 680 342 C 690 306 730 312 734 338 C 722 352 694 356 680 342 Z'), pen(10)); c.drawPath(P('M 680 342 C 690 306 730 312 734 338 C 722 352 694 356 680 342 Z'), fill('#f7f1ea'))
    c.drawCircle(612, 346, 40, pen(10)); c.drawCircle(612, 346, 40, rad((612, 346), 40, ['#ffd24a', '#ff8b2e', '#e2491f'])); c.drawCircle(618, 346, 18, fill('#0c0e22')); c.drawCircle(626, 337, 7, fill('#ffffff'))
    c.drawPath(P('M 556 318 Q 606 286 668 320 L 662 306 Q 606 262 552 302 Z'), fill(INK))                                                                                                    # the look
def background(c):
    c.drawRect(sk.Rect(0, 0, W, H), lin((0, 0), (0, H), ['#141a4d', '#43307f', '#b8407a', '#ff8a56', '#ffd07a'], [0, .3, .52, .72, .86]))
    cx, cy = 560, 420
    for i in range(36): a, b = math.radians(i*10+1), math.radians(i*10+5.4); p = sk.Path(); p.moveTo(cx, cy); p.lineTo(cx+2200*math.cos(a), cy+2200*math.sin(a)); p.lineTo(cx+2200*math.cos(b), cy+2200*math.sin(b)); p.close(); c.drawPath(p, sk.Paint(AntiAlias=True, Shader=sk.GradientShader.MakeRadial(sk.Point(cx, cy), 1100, [col('#ffd98a', 150), col('#ff9a6b', 20)])))
    c.drawCircle(cx, cy, 372, pen(5, '#ffe2a0')); c.drawCircle(cx, cy, 340, rad((cx-60, cy-80), 460, ['#fff3c4', '#ffc85a', '#f58a4a'])); c.drawCircle(cx, cy, 340, pen(6, '#7a2f5c'))
    for i in range(60): a = i*6; c.save(); c.translate(cx, cy); c.rotate(a); c.drawCircle(0, -356, 4 if i % 5 else 8, fill('#ffe9b0')); c.restore()
    for j in range(26):
        for i in range(44): x, y = i*24+(j % 2)*12, 900+j*22; c.drawCircle(x, y, 1+j*.24, fill('#7d2f6e', 90))
    for band, (y0, h, st) in enumerate((('#8c3a78', 1010, 70), ('#4d2a68', 1090, 96), ('#241c4b', 1190, 130)) and (((1010, '#a4487f', 66)), (1092, '#5a2f70', 92), (1190, '#241c4b', 128))):
        y, hx, w0 = y0, h, st; x = -40
        while x < W+40:
            w = w0*rng.uniform(.6, 1.35); t = rng.uniform(-90, 60); kind = rng.integers(0, 4); top = y+t; c.drawRect(sk.Rect(x, top, x+w, H), fill(hx))
            if kind == 0: c.drawPath(P(f'M {x-5} {top} L {x+w/2} {top-w*.5} L {x+w+5} {top} Z'), fill(hx))
            if kind == 1: c.drawRect(sk.Rect(x+w*.6, top-46, x+w*.6+20, top), fill(hx)); c.drawRect(sk.Rect(x+w*.6-4, top-52, x+w*.6+24, top-44), fill(hx))
            if kind == 2: c.drawLine(x+w*.4, top, x+w*.4, top-74, pen(4, hx)); [c.drawLine(x+w*.4-20+q*4, top-70+q*16, x+w*.4+20-q*4, top-70+q*16, pen(3, hx)) for q in range(3)]
            for wy in range(int(top)+22, 1170, 34):
                for wx in range(int(x)+12, int(x+w)-16, 26):
                    if rng.random() < (.16+.10*band): c.drawRect(sk.Rect(wx, wy, wx+11, wy+16), fill('#ffd07a', 235))
            x += w+rng.uniform(0, 8)
def effects(c):
    for x, y, a, s in ((122, 470, 40, 1), (884, 590, 120, .9), (900, 250, 200, .7), (170, 250, -30, .75), (860, 1010, 60, 1.05)):
        c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); p = P('M -62 0 C -30 -30 40 -30 70 -4 C 40 26 -30 28 -62 0 Z'); c.drawPath(p, pen(9)); c.drawPath(p, lin((-60, 0), (70, 0), ['#eef3fa', '#8fa2be'])); c.drawPath(P('M -84 6 Q 0 -6 62 -4'), pen(4)); c.drawPath(P('M 6 -4 L 20 -20 M -14 0 L -26 16 M 26 -4 L 38 10'), pen(3)); c.restore()
    for x, y, a, s in ((930, 800, 30, .8), (96, 700, -50, .7), (820, 150, 70, .55)):
        c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); r = sk.Rect(-56, -13, 56, 13); c.drawRoundRect(r, 4, 4, pen(11)); c.drawRoundRect(r, 4, 4, lin((0, -13), (0, 13), ['#ffe48a', '#f3a92a'])); c.restore()
def text(c):
    T9, T7, AI, AB = (sk.Typeface.MakeFromFile(f'{FD}/{n}.ttf') for n in ('cinzel-latin-900-normal', 'cinzel-latin-700-normal', 'alegreya-sans-latin-500-italic', 'alegreya-sans-latin-700-normal'))
    gold = lambda y0, y1: lin((0, y0), (0, y1), ['#fff4c2', '#f1c04e', '#a8701f', '#ffe493', '#c98c2c'], [0, .35, .52, .7, 1])
    def put(s, f, x, y, p, al=0): w = f.measureText(s); c.drawString(s, x-(w if al == 2 else w/2 if al == 1 else 0), y, f, p)
    def out(s, f, x, y, p, w=12, al=0): put(s, f, x, y, pen(w), al); put(s, f, x, y, p, al)
    fr = sk.Path(); fr.addRoundRect(sk.Rect(0, 0, W, H), 0, 0); fr.addRoundRect(sk.Rect(44, 44, W-44, H-44), 30, 30); fr.setFillType(sk.PathFillType.kEvenOdd); c.drawPath(fr, fill('#15193c')); c.drawRoundRect(sk.Rect(44, 44, W-44, H-44), 30, 30, sk.Paint(AntiAlias=True, Style=sk.Paint.kStroke_Style, StrokeWidth=9, Shader=sk.GradientShader.MakeLinear([sk.Point(0, 0), sk.Point(W, H)], [col(q) for q in ('#fff0b8', '#c98c2c', '#ffe493', '#9c661c', '#ffe9a8')]))); c.drawRoundRect(sk.Rect(58, 58, W-58, H-58), 22, 22, pen(2.5, '#ffe9a8', 200))
    out('KEVIN', sk.Font(T9, 142), 92, 196, gold(92, 200), 18)
    pl = P('M 78 1196 L 470 1196 L 512 1168 L 554 1196 L 946 1196 L 946 1436 Q 946 1458 924 1458 L 100 1458 Q 78 1458 78 1436 Z'); c.drawPath(pl, fill('#15193c', 244)); c.drawPath(pl, pen(5, '#e7b64c')); c.drawPath(P('M 512 1180 L 526 1197 L 512 1214 L 498 1197 Z'), fill('#ffe493'))
    put('LEGENDARY PIGEON', sk.Font(T7, 42), 512, 1258, gold(1226, 1262), 1); c.drawLine(120, 1282, 904, 1282, pen(2, '#e7b64c', 150)); cream = fill('#fff3dc')
    for s, n, y in (('Steal chips', '90', 1334), ('Stare', '120', 1386)): put(s, sk.Font(AB, 47), 126, y, cream); put(n, sk.Font(T9, 46), 898, y, fill('#ffd873'), 2)
    put('Lives above the bakery. Fears nothing.', sk.Font(AI, 33), 126, 1433, fill('#cfc6e6')); put('1 of 1', sk.Font(AB, 29), 898, 1433, fill('#cfc6e6'), 2)
s = layer(subject, 'subject'); layer(background, 'background', sk.ColorBLACK); layer(effects, 'effects'); layer(text, 'text')
b = cv2.imread(f'{OUT}/background.png'); cv2.imwrite(f'{OUT}/background.png', b)
l = s[:, :, :3].mean(2); ln = np.where((l < 62) & (s[:, :, 3] > 128), 0, 255).astype(np.uint8); cv2.imwrite(f'{OUT}/lineart.png', cv2.cvtColor(cv2.GaussianBlur(ln, (0, 0), .7), cv2.COLOR_GRAY2BGR))
im = b.astype(np.float32)
for n in ('subject', 'effects', 'text'): q = cv2.imread(f'{OUT}/{n}.png', -1).astype(np.float32); a = q[:, :, 3:]/255; im = im*(1-a)+q[:, :, :3]*a
cv2.imwrite(f'{OUT}/_flat.jpg', im)
