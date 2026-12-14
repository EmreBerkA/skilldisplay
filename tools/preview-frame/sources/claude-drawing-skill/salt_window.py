"""The Salt Window: a three-light stained-glass window for an invented salt-makers' hall, painted with the
Claude Drawing skill's StainedGlass library (lib/stainedglass.py). Our own scene script, written for the
skilldisplay preview; nothing from the skill is copied here.

The three lights tell how sea salt is made, from night to dusk:
  MARE (left)   the sea at night under a crescent moon, waves rolling in, a moonlit path on the water
  SOL (centre)  the noon sun over the evaporation pans: far pans sea-green, then rose, then the white
                crystallising pans in front, heat rising from them toward the sun
  SAL (right)   heaps of harvested salt at dusk, lit gold on one side, a salt rake and a basket, the evening star

python salt_window.py out.jpg [--stages DIR]
The skill's lib/ folder is taken from $DRAWING_LIB (default ~/.claude/skills/claude-drawing/lib).
"""
import os, sys, time
LIB = os.environ.get('DRAWING_LIB', os.path.expanduser('~/.claude/skills/claude-drawing/lib'))
sys.path.insert(0, LIB)
import numpy as np
from stainedglass import StainedGlass

out = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else 'salt_window.jpg'
stages = sys.argv[sys.argv.index('--stages') + 1] if '--stages' in sys.argv else None
t0 = time.time()

g = StainedGlass(1920, 1080, seed=7, record=bool(stages), ambient=0.1)
rng = np.random.default_rng(31)
g.wall('#8c8272', '#6a6256')

BOT = 920
L1 = g.lancet(470, 170, BOT, 380, splay=28, sill=44, hood=14)      # MARE
L2 = g.lancet(960, 70, BOT, 440, splay=28, sill=44, hood=14)       # SOL
L3 = g.lancet(1450, 170, BOT, 380, splay=28, sill=44, hood=14)     # SAL
LIGHTS = [L1, L2, L3]
g.string_course(BOT + 44, 24)
g.stage('stone')

BORDER, FILLET = 30, 42


def label_y(L):
    h = L.height
    return (h - 100, h - 48)


def wave_line(x, base, amp, ph, k=1.0):
    return base + amp * np.sin(x / (34 * k) + ph) + amp * 0.45 * np.sin(x / (15 * k) + ph * 1.7)


def area_below(L, xs, ys, y_bottom):
    pts = np.vstack([np.stack([xs, ys], 1), [(xs[-1], y_bottom), (xs[0], y_bottom)]])
    return g.poly(L.P(pts))


def label_band(L, field):
    a, b = label_y(L)
    band = g.poly(L.P([(-240, a), (240, a), (240, b + 40), (-240, b + 40)])) * field
    g.glass(band, '#ece6d2', streak=0.3)


def border(L, cols, flashed=False):
    g.glass(L.band(BORDER, FILLET), '#efeadb', sites=L.outline((BORDER + FILLET) / 2, 140), streak=0.3)
    bs = L.outline(BORDER / 2 + 2, 40)
    g.glass(L.band(-2, BORDER), cols, sites=bs, streak=0.5, flashed=flashed)
    return bs


XS = np.linspace(-200, 200, 41)

# ====================================================================== MARE: the sea at night
f1 = L1.inner(FILLET)
g.glass(f1, ['#1d3b88', '#22449a', '#19347c', '#26499e'], cell=54, streak=0.6)
MOON = (-44, 168, 32)
mx, my = L1.pt(MOON[0], MOON[1])
crescent = np.clip(g.circle(mx, my, MOON[2]) - g.circle(mx + 15, my - 8, MOON[2] * 0.86), 0, 1) * f1
g.glass(crescent, '#efeedd', streak=0.2, seeds=0.5)
STARS = [(46, 112, 7), (96, 236, 6), (-92, 270, 6), (20, 318, 7), (-6, 190, 5), (104, 342, 5)]
for (x, y, r) in STARS:                                         # small stars cut in white glass
    g.glass(g.circle(*L1.pt(x, y), r) * f1, '#f2f0e2', streak=0.1)
WAVES = [  # base y, amplitude, phase, colours (back to front)
    (408, 9, 0.3, ['#2a6aa2', '#245e98']),
    (468, 12, 2.1, ['#2b82a0', '#257494']),
    (536, 14, 4.0, ['#1f5e96', '#1b528a', '#24689e']),
    (604, 15, 1.2, ['#2a7a9e', '#236c92']),
]
sea_top = []
for (base, amp, ph, cols) in WAVES:
    ys = wave_line(XS, base, amp, ph)
    sea_top.append((base, amp, ph))
    body = area_below(L1, XS, ys, 760) * f1
    g.glass(body, cols, cell=58, aspect=2.4, angle=0.0, streak=0.5, streak_dir=0.0)
    # a foam cap along the crest, cut as long pieces
    cap = np.clip(body - area_below(L1, XS, ys + 17, 760), 0, 1) * f1
    g.glass(cap, ['#dfe9e6', '#cfe0df'], cell=70, aspect=3.5, angle=0.0, streak=0.3, streak_dir=0.0)
label_band(L1, f1)
bs1 = border(L1, ['#1f4fa0', '#e8e2cc'])

# ====================================================================== SOL: the sun over the pans
f2 = L2.inner(FILLET)
g.glass(f2, ['#3f90cf', '#4a9dd8', '#3684c6', '#55a6dc'], cell=48, streak=0.6)
SUN = (0, 236, 60)
sx, sy = L2.pt(SUN[0], SUN[1]); sr = SUN[2]
for k in range(16):
    a = k * 2 * np.pi / 16 + 0.1
    tip = sr * (1.9 if k % 2 == 0 else 1.5)
    ray = [(sx + np.cos(a - 0.15) * sr * 0.92, sy + np.sin(a - 0.15) * sr * 0.92), (sx + np.cos(a) * tip, sy + np.sin(a) * tip),
           (sx + np.cos(a + 0.15) * sr * 0.92, sy + np.sin(a + 0.15) * sr * 0.92)]
    g.glass(g.poly(ray) * f2, '#f0a828' if k % 2 == 0 else '#f6cf48', streak=0.4)
g.glass(g.circle(sx, sy, sr) * f2, '#f5d44c', streak=0.3, seeds=0.6)
HOR = 520
sea2 = g.poly(L2.P([(-240, HOR), (240, HOR), (240, HOR + 22), (-240, HOR + 22)])) * f2
g.glass(sea2, ['#2c64a8', '#275a9e'], cell=90, aspect=4, streak=0.4, streak_dir=0.0)
# evaporation pans in perspective, toward a vanishing point on the horizon
VY = HOR - 60
NEAR = label_y(L2)[0]
ROWS = [HOR + 22, HOR + 44, HOR + 72, HOR + 108, HOR + 154, NEAR]
COLS = [-2.2, -1.25, -0.42, 0.42, 1.25, 2.2]           # column edges at the near line, in units of 90 px
ROW_COLS = [['#6fb7a4', '#7cc0ab'], ['#8cc6a6', '#b9c7a0'], ['#e3a2a6', '#d9909c'], ['#e9b2b6', '#de97a4'],
            ['#f7f4ec', '#efebe2']]
pans = []
for r in range(len(ROWS) - 1):
    ya, yb = ROWS[r], ROWS[r + 1]
    sa, sb = (ya - VY) / (NEAR - VY), (yb - VY) / (NEAR - VY)
    for c in range(len(COLS) - 1):
        xa, xb = COLS[c] * 90, COLS[c + 1] * 90
        quad = [(xa * sa, ya), (xb * sa, ya), (xb * sb, yb), (xa * sb, yb)]
        col = ROW_COLS[r][(r + c) % 2]
        g.glass(g.poly(L2.P(quad)) * f2, col, streak=0.35, seeds=0.5)
        pans.append((r, c, quad))
# the outermost strips beyond the grid: clay banks
for side in (-1, 1):
    x_out = COLS[-1] * 90 * side
    bank = [(x_out * (HOR + 22 - VY) / (NEAR - VY), HOR + 22), (side * 260, HOR + 22), (side * 260, NEAR), (x_out, NEAR)]
    g.glass(g.poly(L2.P(bank)) * f2, ['#b08a58', '#a07c4c'], cell=80, aspect=2, streak=0.5)
label_band(L2, f2)
bs2 = border(L2, ['#b3182c', '#f2c230'], flashed=True)

# ====================================================================== SAL: the salt heaps at dusk
f3 = L3.inner(FILLET)
g.glass(f3, ['#4d3f8e', '#574896', '#45397f', '#5f4f9c'], cell=54, streak=0.6)
GLOW_Y = 352
gx = XS
gy = GLOW_Y + 10 * np.sin(gx / 46 + 0.8) + 5 * np.sin(gx / 19)
g.glass(area_below(L3, gx, gy, 760) * f3, ['#e08a66', '#e9a06a', '#d4786a', '#eab070'], cell=44, aspect=1.8, streak=0.5)
STAR = (58, 150)
stx, sty = L3.pt(*STAR)
g.glass(g.circle(stx, sty, 10) * f3, '#f4f0dc', streak=0.2)
GROUND = 470
g.glass(g.poly(L3.P([(-240, GROUND - 16), (240, GROUND - 16), (240, GROUND), (-240, GROUND)])) * f3,
        ['#cf8aa0', '#c27a94'], cell=90, aspect=4, streak=0.4, streak_dir=0.0)
gyy = GROUND + 3 * np.sin(XS / 30)
g.glass(area_below(L3, XS, gyy, 760) * f3, ['#9c7546', '#8b6840', '#a8814e'], cell=52, aspect=2.2, streak=0.5, streak_dir=0.0)


def heap(cx, apex_y, base_y, half, lean=0.0, n=40):
    """a heap of salt: a cone with gently convex sides and a rounded top"""
    t = np.linspace(-1, 1, n)
    x = cx + t * half
    prof = 1 - np.abs(t) ** 1.6
    y = base_y - (base_y - apex_y) * prof ** 1.1
    y += lean * t * (base_y - apex_y) * 0.06
    pts = np.stack([x, y], 1)
    return np.vstack([pts, [(cx + half, base_y + 6), (cx - half, base_y + 6)]])


HEAPS = [(-96, 468, 590, 92, '#e6e1d6'), (104, 478, 594, 86, '#e6e1d6'), (-14, 418, 628, 150, '#f4f0e6')]
heap_masks = []
for (hx, ha, hb, hh, col) in HEAPS:
    m = g.poly(L3.P(heap(hx, ha, hb, hh))) * f3
    g.glass(m, col, cell=110, streak=0.25, seeds=0.4, vary=0.4)
    heap_masks.append(m)
# the salt rake leaning on the big heap: a handle cut in wood, the board at its foot
RAKE = [(78, 360), (104, 480), (126, 600)]
handle = g.branch(L3.P(RAKE), 18, 18, smooth=False) * f3
g.glass(handle, '#7a4e2c', streak=0.5, streak_dir=np.pi / 2.6)
board = g.poly(L3.P([(86, 596), (162, 604), (160, 626), (84, 618)])) * f3
g.glass(board, '#6e4526', streak=0.5)
# a basket of salt in front, left
BX, BY = -98, 616
basket = g.poly(L3.P([(BX - 40, BY - 14), (BX + 40, BY - 14), (BX + 32, BY + 22), (BX - 32, BY + 22)])) * f3
g.glass(basket, ['#8a5a2c', '#7c4f26'], streak=0.5)
fill = g.ellipse(*L3.pt(BX, BY - 14), 40, 13) * f3
g.glass(fill, '#f3efe6', streak=0.2)
label_band(L3, f3)
bs3 = border(L3, ['#6a3c8c', '#e0922a'])

g.stage('cartoon', cartoon=True)
g.stage('glass')

# ====================================================================== trace lines
# MARE: moon edge, wave crest curls, a moonlit path of glints
g.trace(np.array([(mx + 32 * np.cos(t), my + 32 * np.sin(t)) for t in np.linspace(1.9, 4.6, 24)]), 1.8, taper=(0.3, 0.3))
for (base, amp, ph) in sea_top:
    ys = wave_line(XS, base, amp, ph)
    g.trace(L1.P(np.stack([XS, ys + 2], 1)), 2.0, taper=(0, 0), clip=f1)
    for x in np.arange(-150, 160, 52) + (ph * 9) % 26:        # curling crests
        y = wave_line(np.array([x]), base, amp, ph)[0]
        P = [(x - 16, y + 18), (x - 6, y + 6), (x + 6, y + 2), (x + 13, y + 8), (x + 9, y + 15)]
        g.trace(L1.P(P), 1.7, taper=(0.4, 0.5), clip=f1)
    for j in range(3):                                         # swell lines inside the wave
        yy = ys + 26 + j * 12
        g.trace(L1.P(np.stack([XS, yy + 2 * np.sin(XS / 11 + j)], 1)), 1.1, taper=(0.1, 0.1), opacity=0.55, clip=f1)
L, S_ = L2, SUN
# SOL: sun disc, a face-less double ring; pan banks
t = np.linspace(0, 2 * np.pi, 48)
g.trace(np.stack([sx + (sr - 8) * np.cos(t), sy + (sr - 8) * np.sin(t)], 1), 2.2, taper=(0, 0))
g.trace(np.stack([sx + (sr - 20) * np.cos(t), sy + (sr - 20) * np.sin(t)], 1), 1.3, taper=(0, 0), opacity=0.7)
for (r, c, quad) in pans:                                       # a ripple line in each near pan
    if r >= 2:
        (x0, y0), (x1, _), (x2, y2), (x3, _) = quad
        for k in range(1, r):
            fy = y0 + (y2 - y0) * k / r
            fx0 = x0 + (x3 - x0) * k / r + 6; fx1 = x1 + (x2 - x1) * k / r - 6
            g.trace(L2.P([(fx0, fy), ((fx0 + fx1) / 2, fy + 1.5), (fx1, fy)]), 1.0, taper=(0.2, 0.2), opacity=0.45)
# heat rising from the pans toward the sun
for k, x in enumerate([-120, -60, 0, 60, 120]):
    P = [(x + 8 * np.sin(v / 14 + k), v) for v in np.linspace(HOR - 12, 360 + abs(x) * 0.25, 18)]
    g.trace(L2.P(P), 1.8, taper=(0.6, 0.1), opacity=0.7, clip=f2)
# SAL: star rays, heap contours, rake board, basket weave
for k in range(8):
    a = k * np.pi / 4
    ln = 22 if k % 2 == 0 else 13
    g.trace(np.array([(stx + 12 * np.cos(a), sty + 12 * np.sin(a)), (stx + ln * np.cos(a), sty + ln * np.sin(a))]), 1.6, taper=(0.1, 0.6))
for (hx, ha, hb, hh, col), m in zip(HEAPS, heap_masks):
    for j in range(5):                                          # strata of shovelled salt
        yy = ha + (hb - ha) * (0.3 + j * 0.15)
        w = hh * (0.3 + j * 0.15) * 0.95
        g.trace(L3.P([(hx - w, yy + 3), (hx - w * 0.3, yy - 2), (hx + w * 0.4, yy + 1), (hx + w, yy - 3)]), 1.2,
                taper=(0.3, 0.3), opacity=0.45, clip=m)
g.trace(L3.P([(88, 607), (158, 614)]), 1.6, taper=(0.1, 0.1))
for k in range(4):
    yy = BY - 4 + k * 8
    g.trace(L3.P([(BX - 36 + k * 2, yy), (BX, yy + 2), (BX + 36 - k * 2, yy)]), 1.3, taper=(0.1, 0.1), clip=basket)
for k in range(9):
    xx = BX - 32 + k * 8
    g.trace(L3.P([(xx, BY - 12), (xx * 0.97 + BX * 0.03, BY + 20)]), 1.0, taper=(0.1, 0.1), opacity=0.7, clip=basket)

# birds painted on the sky: two gulls over the pans, three birds flying home at dusk
def bird(L, x, y, s, flap=1.0):
    cx_, cy_ = L.pt(x, y)
    g.trace(np.array([(cx_ - 15 * s, cy_ - 7 * s * flap), (cx_ - 6 * s, cy_ - 1 * s), (cx_, cy_ + 2 * s),
                      (cx_ + 6 * s, cy_ - 1 * s), (cx_ + 15 * s, cy_ - 7 * s * flap)]), 2.6 * s, taper=(0.35, 0.35))
for (x, y, s, fl) in [(-104, 404, 2.0, 1.0), (-52, 446, 1.6, -0.3), (118, 386, 1.5, 0.8)]:
    bird(L2, x, y, s, fl)
for (x, y, s, fl) in [(-60, 226, 1.6, 0.9), (-10, 262, 1.3, -0.2), (-100, 284, 1.2, 0.7)]:
    bird(L3, x, y, s, fl)

# borders: a lozenge and dot on every piece; labels
for L, bs in ((L1, bs1), (L2, bs2), (L3, bs3)):
    ctr = np.array(L.pt(0, L.height * 0.6))
    for (x, y) in bs:
        n_ = ctr - [x, y]; n_ /= np.linalg.norm(n_) + 1e-6
        p_ = np.array([-n_[1], n_[0]])
        c_ = np.array([x, y]) + n_ * 2
        lz = np.array([c_ + p_ * 9, c_ + n_ * 6, c_ - p_ * 9, c_ - n_ * 6, c_ + p_ * 9])
        g.trace(lz, 1.6, taper=(0, 0), smooth=False, wobble=0)
        g.trace(np.array([c_, c_ + 0.4]), 3.4)
for L, name in ((L1, 'MARE'), (L2, 'SOL'), (L3, 'SAL')):
    a, b = label_y(L)
    lx, ly = L.pt(0, (a + b) / 2 + 1)
    g.inscribe(name, lx, ly, 36, font='roman', spacing=6.0)
g.stage('trace')

# ====================================================================== matt, scratch, silver stain
# MARE: badger the sky toward the edges, stars scratched out, a glitter path under the moon
edge = np.clip(1 - g.circle(*L1.pt(0, 330), 190), 0, 1)
g.matt(f1 * edge, 0.2, soft=30)
sky1 = f1 * (g.YY < L1.top + 390) * (1 - g.circle(mx, my, MOON[2] + 6))
for (x, y, r) in STARS:
    sky1 = sky1 * (1 - g.circle(*L1.pt(x, y), r + 3))
g.matt(sky1, 0.42, soft=4)
for (base, amp, ph) in sea_top:
    ys = wave_line(XS, base, amp, ph)
    trough = np.clip(area_below(L1, XS, ys + 30, 760) - area_below(L1, XS, ys + 62, 760), 0, 1) * f1
    g.matt(trough, 0.28, soft=6)
g.stain(crescent, 0.35)
# SOL: the sun stained, sky badgered, glints of the sun on the pans
g.stain(g.circle(sx, sy, sr) * (1 - g.circle(sx, sy, sr * 0.5) * 0.5), 1.0)
edge2 = np.clip(1 - g.circle(*L2.pt(0, 300), 200), 0, 1)
g.matt(f2 * edge2 * (g.YY < L2.top + HOR), 0.18, soft=30)
g.diaper(f2 * (g.YY < L2.top + HOR - 8) * (1 - g.circle(sx, sy, sr * 2.1)), spacing=30, motif='cross', size=3.2,
         paint=0.15, width=1.4)
glint = g.ellipse(*L2.pt(0, NEAR - 80), 22, 90) * f2 * (g.YY > L2.top + HOR + 40)
g.stain(glint, 0.35)
for k in range(18):
    y = rng.uniform(HOR + 60, NEAR - 14)
    w = rng.uniform(4, 10) * (y - VY) / (NEAR - VY)
    x = rng.normal(0, 14)
    g.scratch(L2.P([(x - w, y), (x + w, y)]), 1.6, smooth=False)
banks = f2 * np.clip((g.XX - L2.cx) ** 2 / 210 ** 2, 0, 1) * (g.YY > L2.top + HOR + 22)
g.matt(banks, 0.22, soft=8)
# SAL: heaps lit gold from the sunset on the left, shaded on the right; grains scratched on the lit side
for (hx, ha, hb, hh, col), m in zip(HEAPS, heap_masks):
    lit = m * np.clip((L3.pt(hx, 0)[0] - g.XX) / (hh * 1.6) + 0.45, 0, 1) ** 1.5
    g.stain(lit, 0.5)
    g.shade(m, offset=(hh * 0.45, 0), strength=0.22, soft=30)
    g.diaper(m * np.clip((L3.pt(hx, 0)[0] - g.XX) / hh + 0.2, 0, 1), spacing=11, motif='dot', size=1.3, paint=0.14,
             jitter=1.0, width=1.0)
g.shade(handle, offset=(5, 0), strength=0.5, soft=3)
g.shade(basket, offset=(0, 8), strength=0.5, soft=3)
g.stain(fill, 0.6)
g.matt(f3 * (g.YY > L3.top + GROUND) * np.clip((g.YY - (L3.top + GROUND)) / 160, 0, 1), 0.3, soft=6)
for k in range(30):                                             # cart ruts and footprints scratched in the clay
    x = rng.uniform(-140, 140); y = rng.uniform(GROUND + 14, label_y(L3)[0] - 8)
    g.scratch(L3.P([(x, y), (x + rng.uniform(4, 9), y + rng.normal(0, 0.8))]), 1.2, smooth=False)
g.stain(g.circle(stx, sty, 9), 0.6)
g.matt(f3 * np.clip(1 - g.circle(*L3.pt(0, 300), 190), 0, 1) * (g.YY < L3.top + GLOW_Y), 0.2, soft=30)
# all: label bands stained gold with ruled lines, borders deepened toward the stone
for L in LIGHTS:
    a, b = label_y(L)
    lb = g.poly(L.P([(-240, a), (240, a), (240, b), (-240, b)])) * L.inner(FILLET)
    g.stain(lb, 0.9)
    for yy in (a + 7, b - 7):
        g.trace(L.P([(-150, yy), (150, yy)]), 1.6, taper=(0.02, 0.02), smooth=False)
    g.matt(L.band(-2, BORDER) * np.clip(1 - (L.sdf() - 8) / 24, 0, 1), 0.3, soft=2)
g.stage('matt')

# ====================================================================== lead, iron, daylight
g.lead(width=6.0, rim=9.0)
g.stage('lead')
for L, ys_ in ((L1, (300, 560)), (L2, (360, 610)), (L3, (300, 560))):
    for y in ys_:
        g.saddle_bar(L, L.top + y, width=9)
g.stage('iron')
g.weather(grime=0.3, pits=0.35)
g.daylight(strength=1.0, spill=1.0, halation=1.0)
g.save(out, stages)
print('saved', out, f'{time.time() - t0:.1f}s')
