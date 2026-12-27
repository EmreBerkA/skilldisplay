"""The clip handed to the skill: "Tomorrow: sunny", 8 s, 1280x720, 30 fps. Drawn with skia-python, no HTML involved.
python source.py <font 800 ttf> <font 600 ttf> | ffmpeg ... (raw RGBA frames on stdout)"""
import math, sys
import skia as sk
B, SB = (sk.Font(sk.Typeface.MakeFromFile(p), s) for p, s in zip(sys.argv[1:3], (196, 50)))
W, H, FPS, DUR, SPEED = 1280, 720, 30, 8, 360
S, C, PI = math.sin, math.cos, math.pi
def col(h): return sk.Color(*(int(h[i:i + 2], 16) for i in (1, 3, 5)))
def fill(h): return sk.Paint(AntiAlias=True, Color=col(h))
def line(h, w): return sk.Paint(AntiAlias=True, Color=col(h), Style=sk.Paint.kStroke_Style, StrokeWidth=w, StrokeCap=sk.Paint.kRound_Cap, StrokeJoin=sk.Paint.kRound_Join)
def P(d): return sk.Path(sk.ParsePath.FromSVGString(d)) if hasattr(sk, 'ParsePath') else path(d)
def path(d):
    p, t, i = sk.Path(), d.split(), 0
    n = {'M': 2, 'L': 2, 'Q': 4, 'C': 6, 'Z': 0}; f = {'M': p.moveTo, 'L': p.lineTo, 'Q': p.quadTo, 'C': p.cubicTo, 'Z': p.close}
    while i < len(t): k = n[t[i]]; f[t[i]](*map(float, t[i + 1:i + 1 + k])); i += 1 + k
    return p
P = path
INK, RED, SUN, SKIN, TAN, DARK, BLK = '#20304A', '#E4572E', '#F9B233', '#F2C199', '#A85A32', '#6E3519', '#14141C'
def hill(base, amp, w):
    d = f'M {-w} 1080 L {-w} {base}'; h = w / 2; k = h * .45
    for x in range(-w, 1920 + w, w): d += f' C {x + k} {base} {x + h - k} {base - amp} {x + h} {base - amp} C {x + h + k} {base - amp} {x + w - k} {base} {x + w} {base}'
    return P(d + f' L {1920 + w} 1080 Z')
FAR, NEAR = hill(800, 150, 960), hill(850, 84, 720)
HOUSE = [(150, 120, 150), (330, 90, 210), (980, 170, 120), (1500, 100, 170), (1640, 130, 130), (2330, 100, 200), (2470, 150, 130)]
TREE = [(620, 1), (760, .8), (1250, 1.1), (1980, .9), (2110, 1.15), (2720, 1)]
SHOE = P('M -24 0 C -26 -30 -4 -38 18 -30 L 52 -18 C 68 -12 66 0 58 0 Z')
def foot(p, A, up):
    p %= 1
    if p < .5: return A - 4 * A * p, 0, 0
    q = (p - .5) * 2; e = q * q * (3 - 2 * q); return -A + 2 * A * e, -up * S(PI * q), 26 * S(2 * PI * q) * (1 if q < .5 else .8)
def leg(hx, hy, fx, fy, l):
    dx, dy = fx - hx, fy - hy; d = min(math.hypot(dx, dy), 2 * l - .5); a = math.atan2(dy, dx) - math.acos(d / 2 / l)
    return P(f'M {hx} {hy} L {hx + l * C(a)} {hy + l * S(a)} L {fx} {fy}')
def bounce(x):
    n, d = 7.5625, 2.75
    if x < 1 / d: return n * x * x
    if x < 2 / d: x -= 1.5 / d; return n * x * x + .75
    if x < 2.5 / d: x -= 2.25 / d; return n * x * x + .9375
    x -= 2.625 / d; return n * x * x + .984375
def hop(t, i):
    for at in (2, 6):
        u = t - at - i * .09
        if 0 <= u < .22: return -34 * (1 - (1 - u / .22) ** 2)
        if .22 <= u < .62: return -34 * (1 - bounce((u - .22) / .4))
    return 0
def draw(c, t):
    class at:
        def __init__(s, x=0, y=0, r=0, k=1): s.a = (x, y, r, k)
        def __enter__(s): c.save(); c.translate(*s.a[:2]); c.rotate(s.a[2]); c.scale(s.a[3], s.a[3])
        def __exit__(s, *_): c.restore()
    c.clear(col('#A9D8CF'))
    with at(1200, 500, 72 * t / DUR):
        for i in range(20): c.drawPath(P('M -17 -306 L 17 -306 L 0 -372 Z' if i % 2 else 'M -25 -306 L 25 -306 L 0 -430 Z'), fill(SUN)); c.rotate(18)
    c.drawCircle(1200, 500, 262, fill(RED))
    with at(-(t * 120) % 960 - 960): c.drawPath(FAR, fill('#7DBBA4')); c.translate(0, 0)
    with at(-(t * 180) % 720 - 720): c.drawPath(NEAR, fill('#4E9A82'))
    for o in (0, 2880):
        for x, w, h in HOUSE:
            with at((x + o - t * SPEED + 400) % 5760 - 400, 884):
                c.drawRect(sk.Rect.MakeXYWH(0, -h, w, h), fill('#F6EBD2')); c.drawPath(P(f'M -14 {-h} L {w / 2} {-h - 74} L {w + 14} {-h} Z'), fill('#D9583B')); c.drawRect(sk.Rect.MakeXYWH(w / 2 - 16, -h + 30, 32, 40), fill(INK))
        for x, s in TREE:
            with at((x + o - t * SPEED + 400) % 5760 - 400, 884):
                c.drawLine(0, 0, 0, -130 * s, line(DARK, 11)); c.drawPath(P(f'M 0 {-270 * s} C {50 * s} {-270 * s} {58 * s} {-80 * s} 0 {-80 * s} C {-58 * s} {-80 * s} {-50 * s} {-270 * s} 0 {-270 * s} Z'), fill('#4E9A82'))
    c.drawRect(sk.Rect.MakeXYWH(0, 884, 1920, 196), fill('#F4E4BE'))
    for i in range(18): c.drawRect(sk.Rect.MakeXYWH((i * 120 - t * SPEED + 120) % 2160 - 120, 1004, 84, 12), fill('#DDC48E'))
    G, mx = 938, 1130; hy = G - 236 + 7 * C(4 * PI * t); sw = S(2 * PI * t + PI); dx, dy = 1580 + 10 * S(PI * t / 2), G + 26 + 4 * C(8 * PI * t)
    with at(dx, dy, S(4 * PI * t)):
        wag = 26 * S(8 * PI * t); c.drawPath(P(f'M -140 -92 Q -196 -112 {-204 + wag * .5} {-176 + abs(wag) * .3}'), line(TAN, 17))
        def paws(o, h):
            for x in (-116, 92): a, b, _ = foot(t * 2 + o + (.25 if x > 0 else 0), 45, 26); c.drawPath(P(f'M {x} -62 L {x + a * .5} -34 L {x + a} {-12 + b} L {x + a + 14} {-12 + b}'), line(h, 25))
        paws(.5, DARK); c.drawPath(P('M -128 -112 C -160 -112 -168 -60 -140 -46 C -90 -36 40 -34 104 -50 C 140 -62 140 -122 104 -122 C 60 -122 -80 -116 -128 -112 Z'), fill(TAN)); paws(0, TAN)
        with at(122, -128, -8 + 4 * S(4 * PI * t + .6)):
            c.drawPath(P('M -34 18 C -40 -40 -14 -72 26 -72 C 58 -72 66 -48 88 -42 L 136 -32 C 154 -28 152 0 134 4 C 100 12 70 10 48 14 C 30 22 10 40 -6 44 Z'), fill(TAN)); c.drawCircle(143, -24, 13, fill(BLK)); c.drawCircle(52, -38, 6.5, fill(BLK))
            with at(0, 0, 5 * S(4 * PI * t)): c.drawPath(P('M 10 -62 C -22 -62 -34 -22 -30 18 C -28 40 6 38 14 16 C 22 -8 34 -44 10 -62 Z'), fill(DARK))
        c.drawLine(78, -128, 112, -92, line(RED, 13))
    lx, ly, cx, cy = mx + 34, hy - 90, dx + 94, dy - 112; c.drawPath(P(f'M {lx} {ly} Q {(lx + cx) / 2 - 20} {cy + 60 + 8 * S(4 * PI * t)} {cx} {cy}'), line(RED, 6))
    with at(mx, 0):
        c.drawPath(P(f'M 6 {hy - 238} Q 52 {hy - 170} 34 {ly}'), line('#18253A', 42))
        def limb(o, h): x, y, r = foot(t + o, 90, 64); c.drawPath(leg(-4, hy, x - 4, G - 22 + y, 122), line(h, 46)); return x, y, r
        for o, h in ((.5, '#44535F'), (0, '#5A6B7C')):
            x, y, r = limb(o, h)
            with at(x - 2, G + y, r): c.drawPath(SHOE, fill(BLK))
        with at(0, hy, 1.5 + 1.2 * S(4 * PI * t)):
            c.drawPath(P('M -44 -300 C -74 -292 -82 -240 -88 -160 L -112 66 C -60 84 60 84 104 66 L 70 -170 C 66 -250 62 -292 34 -300 Z'), fill(INK)); c.drawPath(P('M -48 -312 C -20 -296 20 -296 46 -314 L 48 -284 C 20 -266 -24 -266 -50 -284 Z'), fill(SUN))
            c.save(); c.skew(0, math.tan(math.radians(7 * S(4 * PI * t + 1)))); c.drawPath(P('M -40 -300 L -152 -286 L -146 -250 L -38 -272 Z'), fill('#E09A1C')); c.restore()
            c.drawPath(P('M -44 -396 L 50 -396 L 50 -372 L 76 -352 L 52 -344 C 52 -308 26 -296 0 -296 C -30 -296 -44 -318 -44 -350 Z'), fill(SKIN)); c.drawPath(P('M 22 -336 C 36 -350 58 -348 74 -332 C 56 -326 36 -324 22 -336 Z'), fill(DARK)); c.drawCircle(34, -366, 6.5, fill(BLK))
            c.drawPath(P('M -84 -388 C -62 -402 -48 -400 -46 -402 C -44 -470 -30 -478 4 -470 C 38 -480 52 -466 52 -402 C 60 -400 82 -400 92 -386 C 60 -376 -52 -376 -84 -388 Z'), fill(INK)); c.drawRect(sk.Rect.MakeXYWH(-47, -416, 100, 18), fill(SUN))
        hx, hY = 56 + 34 * sw, hy - 44 - 10 * abs(sw)
        with at(hx, hY, 168 + 14 * sw, .8):
            c.drawPath(P('M 0 26 C 0 54 30 54 30 30 M 0 26 L 0 -268'), line(BLK, 11)); c.drawPath(P('M 0 -300 C -11 -296 -17 -136 -18 -60 L 18 -60 C 17 -136 11 -296 0 -300 Z'), fill(RED)); c.drawLine(0, -300, 0, -326, line(BLK, 10))
        c.drawPath(P(f'M -2 {hy - 248} Q {-14 + 14 * sw} {hy - 138} {hx} {hY}'), line('#2C4163', 46)); c.drawCircle(hx, hY, 23, fill(SKIN))
    x = 118
    for ch in 'TOMORROW': c.drawString(ch, x, 140, SB, fill(INK)); x += SB.measureText(ch) + 9
    c.save(); c.clipRect(sk.Rect.MakeXYWH(90, 150, 860, 196))
    for i in range(5): c.drawString('SUNNY'[i], 108 + B.measureText('SUNNY'[:i]), 330 + hop(t, i), B, fill(INK))
    c.restore()
sf = sk.Surface(W, H)
for f in range(FPS * DUR):
    with sf as c: c.save(); c.scale(W / 1920, H / 1080); draw(c, f / FPS); c.restore()
    sys.stdout.buffer.write(sf.toarray(colorType=sk.kRGBA_8888_ColorType).tobytes())
