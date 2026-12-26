"""THE VESPER GULL: a 12 second documentary opening about a ship that came home empty (invented story).

One camera over one wall. Four prints and a chart stand round an empty space in the middle; the ship
herself drops into that space on the last line. Every hit asks the voiceover for its time.
"""
import math

import skia

from engine import (HILITE, BigText, Counter, Film, GeoMap, Item, Print, Route, StringLine, XMarker,
                    draw_text, ease_out_cubic, paint, ramp)

INK = (58, 34, 20)
BLOOD = (150, 30, 22)
CREAM = (244, 234, 214)
CHART = dict(sheet=(226, 212, 180), water=(213, 199, 166), land=(176, 146, 100), border=(104, 74, 44), relief=0.06,
             neighbor=(214, 204, 182), neighbor_line=(150, 124, 92), dark=(176, 160, 132), dark_line=(120, 96, 70), frame=(92, 64, 40))

SAIL, CHART_C, CABIN, DECK = (-4420, -1850), (-4300, 2250), (4000, 2150), (4420, -1850)
K = 4450


class ChartInk(Item):
    """What an engraver would add to the sheet: a graticule, rhumb lines and a compass rose."""
    z = 0.5

    def __init__(self, gm, rose, r):
        super().__init__(-1)
        self.box, self.rose, self.r, self.m = gm.sheet().makeInset(95, 95), rose, r, gm

    def bounds(self, res):
        return self.box

    def draw(self, c, res, t):
        c.save(); c.clipRect(self.box)
        x0, y0, x1, y1 = self.box.left(), self.box.top(), self.box.right(), self.box.bottom()
        step = math.radians(10) * self.m.K
        oy = self.m.oy + math.radians(-5) * self.m.K
        for i in range(-9, 10):
            y = oy + i * step
            c.drawLine(x0, y, x1, y, paint(INK, 0.20, stroke=3))
            x = self.m.ox + i * step * math.cos(math.radians(45))
            c.drawLine(x, y0, x, y1, paint(INK, 0.20, stroke=3))
        cx, cy = self.rose
        for i in range(16):
            a = i * math.pi / 8
            c.drawLine(cx, cy, cx + math.cos(a) * 9000, cy + math.sin(a) * 9000, paint(BLOOD if i % 4 == 0 else INK, 0.20, stroke=3))
        c.drawRect(self.box, paint(INK, 0.7, stroke=8))
        c.drawRect(self.box.makeInset(34, 34), paint(INK, 0.55, stroke=3))
        r = self.r
        c.drawCircle(cx, cy, r * 0.62, paint(CHART["water"], 1)); c.drawCircle(cx, cy, r * 0.62, paint(INK, 0.8, stroke=5)); c.drawCircle(cx, cy, r * 0.54, paint(INK, 0.6, stroke=2.5))
        for ring, (n, ln, wd, off) in enumerate(((8, 0.60, 0.13, math.pi / 8), (4, 0.74, 0.17, math.pi / 4), (4, 1.0, 0.2, 0))):
            for i in range(n):
                a = off + i * 2 * math.pi / n
                tip = (cx + math.cos(a) * r * ln, cy + math.sin(a) * r * ln)
                for s in (-1, 1):
                    b = a + s * math.pi / (8 if n == 8 else 4)
                    p = skia.Path(); p.moveTo(cx, cy); p.lineTo(cx + math.cos(b) * r * wd, cy + math.sin(b) * r * wd); p.lineTo(*tip); p.close()
                    c.drawPath(p, paint(INK if s > 0 else CREAM, 1)); c.drawPath(p, paint(INK, 1, stroke=3))
        draw_text(c, res, "N", cx, cy - r * 1.12, r * 0.42, "serif", INK, 1, 0, "center")
        c.restore()


def build_film(doc):
    L, E, W = doc.L, doc.E, doc.W
    film = Film(doc.duration, fps=30, look="wall")
    film.fade_in, film.fade_out = 0.25, 0.35
    film.look.update(grain=0.011, vignette=0.62, glow=0.12)

    # ------------------------------------------------------------ 1. she sails
    sx, sy = SAIL
    film.add(Print("SAIL", sx, sy, 3600, rot=-1.4, t_in=-2, sfx=False))
    film.add(BigText("1741", sx - 960, sy - 210, 530, W(1, "seventeen") - 0.05, font="serif", rgb=(52, 26, 14), track=0.02, shadow=False, grunge=False, z=12))

    # ------------------------------------------------------------ 2. ninety-four days
    gx, gy = CHART_C
    gm = film.add(GeoMap(doc.map("atlantic"), K, origin=(gx - 10, gy - 80), look=CHART, relief_tile=5200))
    film.add(ChartInk(gm, gm.place("Rose"), 330))
    legs = [gm.place(n) for n in ("Texel", "Dover", "Lizard", "Lost")]
    t0 = L(2) - 0.12
    for a, b, t, d, bend in ((legs[0], legs[1], t0, 0.16, 0), (legs[1], legs[2], t0 + 0.13, 0.18, 0), (legs[2], legs[3], t0 + 0.26, 0.60, -0.20)):
        film.add(Route(a, b, t, dur=d, bend=bend, width=15, rgb=INK, sfx=False))
    t1 = W(2, "she") - 0.28
    for a, b, t, d, bend in ((legs[3], legs[2], t1, 0.50, -0.07), (legs[2], legs[1], t1 + 0.42, 0.12, -0.10), (legs[1], legs[0], t1 + 0.52, 0.12, -0.16)):
        film.add(Route(a, b, t, dur=d, bend=bend, width=22, rgb=BLOOD, sfx=False))
    film.add(XMarker(*legs[0], None, t_in=t0 - 0.2, size=2.0))
    film.add(Counter(gm.place("Count")[0], gm.place("Count")[1], 700, 94, W(2, "ninety") - 0.1, dur=0.85, rgb=BLOOD, caption=None))
    film.add(BigText("DAYS AT SEA", gm.place("Count")[0], gm.place("Count")[1] + 220, 180, W(2, "days"), font="serif", rgb=INK, track=0.06, shadow=False, grunge=False))

    # ------------------------------------------------------------ 3. lamps lit, table set
    cx, cy = CABIN
    film.add(Print("CABIN", cx, cy, 3600, rot=1.3, t_in=L(3) - 0.75))

    # ------------------------------------------------------------ 4. no one on board
    dx, dy = DECK
    film.add(Print("DECK", dx, dy, 3600, rot=1.8, t_in=L(4) - 0.7))
    film.add(Counter(dx - 1130, dy - 150, 860, 0, L(4) + 0.05, start=31, dur=0.75, rgb=CREAM))
    film.add(BigText("CREW", dx - 1130, dy + 120, 220, L(4) + 0.05, font="serif", rgb=CREAM, track=0.10, grunge=False))

    # the strings that tie the wall together
    for a, b, t in (((sx - 200, sy + 1090), (gx - 200, gy - 1130), L(2) - 0.75), ((gx + 1950, gy + 700), (cx - 1700, cy + 700), L(3) - 0.75),
                    ((cx + 200, cy - 1100), (dx + 200, dy + 1130), L(4) - 0.7)):
        film.add(StringLine(a, b, t_in=t, dur=0.6, sag=0.03, width=18, persist=True, z=15))

    # ------------------------------------------------------------ the ship herself, and the title
    T = E(4) + 0.28
    film.add(Print("NIGHT", 0, 330, 5000, rot=-0.6, t_in=T, border=0.022, z=20))
    film.add(BigText("The Vesper Gull", -30, -1575, 640, T + 0.30, font="serif", rgb=CREAM, track=0.01, z=72))
    film.shake(T + 0.12, 9, 0.35)

    # ------------------------------------------------------------ camera and light
    s = film.shot
    s(0.0, sx + 40, sy + 130, 1.26, -1.0, 2600, 0.25)
    s(W(1, "sailed"), sx + 10, sy + 120, 1.19, -1.3, 2400, 0.35)
    s(E(1) - 0.16, sx, sy + 140, 1.12, -1.2, 2300, 0.4)
    s(E(1) + 0.14, (sx + gx) / 2, sy + 1500, 0.62, -0.5, 3600, 0.4)
    s(L(2) + 0.18, gx + 60, gy - 210, 0.93, 0.2, 2300, 0.45)
    s(E(2) - 0.12, gx + 90, gy - 170, 1.0, 0.5, 2300, 0.45)
    s(E(2) + 0.20, (gx + cx) / 2 - 900, gy - 350, 0.42, 0.8, 5200, 0.35)
    s(L(3) + 0.25, cx - 180, cy + 10, 1.14, 1.2, 2300, 0.45)
    s(E(3) - 0.16, cx + 40, cy + 40, 1.27, 1.5, 2300, 0.45)
    s(E(3) + 0.14, (cx + dx) / 2, (cy + dy) / 2, 0.62, 1.5, 3600, 0.4)
    s(L(4) + 0.22, dx - 60, dy - 20, 1.24, 1.6, 2300, 0.45)
    s(E(4) + 0.05, dx - 20, dy + 10, 1.14, 1.3, 2300, 0.45)
    s(T + 0.55, 0, -300, 0.50, -0.2, 3600, 0.5)
    s(T + 1.3, 0, -290, 0.545, -0.3, 3500, 0.5)
    s(doc.duration, 0, -255, 0.59, -0.4, 3400, 0.5)
    return film
