#!/usr/bin/env python3
"""Alcove (an invented bouldering hall): logo concepts and the final kit, written as SVG geometry.

Built by following the logo-design skill: black first on a 256 canvas, exact angles (60 / 75 / 90 deg),
one grid unit (8), real holes with fill-rule="evenodd", letters constructed as paths (no <text>).
  python3 gen.py OUT_DIR [--v N]
"""
import math, os, sys

OUT = sys.argv[1] if len(sys.argv) > 1 else "out"
os.makedirs(OUT, exist_ok=True)
T60, T75 = math.tan(math.radians(60)), math.tan(math.radians(75))
INK, CHALK, GRAPHITE, TAPE, AMBER = "#111111", "#ecebe8", "#1a1918", "#f2b134", "#b8650f"
# TAPE (route-tape yellow) only on dark grounds; AMBER replaces it on light grounds (audit: TAPE is 1.6:1 on chalk)

def f(v):
    return f"{v:.2f}".rstrip("0").rstrip(".")

def P(*pts):
    return "M" + " L".join(f"{f(x)} {f(y)}" for x, y in pts) + " Z"

def svg(vb, body, title):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img">'
            f'<title>{title}</title>{body}</svg>\n')

def write(name, text):
    with open(os.path.join(OUT, name), "w") as fh:
        fh.write(text)

# ------------------------------------------------------------------ concept A: the alcove A
# Outer: flat apex y=24; left side a 60 deg slab, right side a steep 75 deg wall; ground y=232.
# Counter: the cave under the A, roof rounded by one arc; the crossbar is a single hold.
TOP, GND = 24.0, 232.0
H = GND - TOP

def alcove_a(ox=0.0, oy=0.0, s=1.0, apex_l=138.0, apex_w=44.0, t=48.0, roof_y=112.0, hold=(0.6, 160.0, 20.0)):
    xl_top, xr_top = apex_l, apex_l + apex_w
    xl_g = xl_top - H / T60
    xr_g = xr_top + H / T75
    # inner edges, horizontal thickness t
    il = lambda y: xl_g + t + (GND - y) / T60
    ir = lambda y: xr_g - t - (GND - y) / T75
    L0, R0 = (il(GND), GND), (ir(GND), GND)
    Lr, Rr = (il(roof_y), roof_y), (ir(roof_y), roof_y)
    chord = Rr[0] - Lr[0]
    r = chord * 0.62   # roof arc radius: a low cave vault
    tr = lambda x, y: (ox + x * s, oy + y * s)
    outer = [tr(xl_g, GND), tr(xl_top, TOP), tr(xr_top, TOP), tr(xr_g, GND)]
    d = P(*outer)
    a, b, c, e = tr(*L0), tr(*Lr), tr(*Rr), tr(*R0)
    d += (f" M{f(a[0])} {f(a[1])} L{f(b[0])} {f(b[1])} A{f(r*s)} {f(r*s)} 0 0 1 {f(c[0])} {f(c[1])}"
          f" L{f(e[0])} {f(e[1])} Z")
    # the hold is bolted to the slab wall: a disc whose centre sits 0.6 r inside the cave from the left inner edge
    hx = il(hold[1]) + hold[2] * hold[0]
    hc = tr(hx, hold[1])
    hr = hold[2] * s
    hold_d = (f"M{f(hc[0]-hr)} {f(hc[1])} A{f(hr)} {f(hr)} 0 1 0 {f(hc[0]+hr)} {f(hc[1])}"
              f" A{f(hr)} {f(hr)} 0 1 0 {f(hc[0]-hr)} {f(hc[1])} Z")
    return d, hold_d, dict(xl_g=xl_g, xr_g=xr_g, xl_top=xl_top, xr_top=xr_top, Lr=Lr, Rr=Rr, r=r, L0=L0, R0=R0, hold=(hx, hold[1], hold[2]))

def concept_a(color=INK, hold_color=None, name="a-symbol.svg", **kw):
    d, hd, g = alcove_a(**kw)
    hold_color = hold_color or color
    body = f'<path fill="{color}" fill-rule="evenodd" d="{d}"/><path fill="{hold_color}" d="{hd}"/>'
    write(name, svg("0 0 256 256", body, "Alcove logo"))
    return g

# ------------------------------------------------------------------ concept B: overhang steps
def concept_b():
    # three slabs, each 64 tall, each stepping 32 further out: a wall tipping into a roof
    rects = [(32, 168, 160, 64), (64, 96, 160, 64), (96, 24, 128, 64)]
    d = " ".join(P((x, y), (x + w, y), (x + w, y + h), (x, y + h)) for x, y, w, h in rects)
    write("b-symbol.svg", svg("0 0 256 256", f'<path fill="{INK}" d="{d}"/>', "Alcove logo, concept B"))

# ------------------------------------------------------------------ concept C: lowercase wordmark, o as a hold
def concept_c():
    sw = 30  # monoline stroke (exploration, flagged: expand before delivery)
    x = 20
    parts = []
    def ring(cx, cy, r):
        return f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r)}" fill="none" stroke="{INK}" stroke-width="{sw}"/>'
    r = 46; cy = 170
    # a
    parts.append(ring(x + r, cy, r)); parts.append(f'<rect x="{f(x+2*r-sw/2)}" y="{f(cy-r-sw/2)}" width="{sw}" height="{f(2*r+sw)}" fill="{INK}"/>')
    x += 2 * r + 34
    # l
    parts.append(f'<rect x="{f(x)}" y="40" width="{sw}" height="{f(cy+r+sw/2-40)}" fill="{INK}"/>'); x += sw + 30
    # c (open ring, 60 deg gap on the right)
    a0, a1 = math.radians(-40), math.radians(40)
    cx = x + r
    p0 = (cx + r * math.cos(a1), cy + r * math.sin(a1)); p1 = (cx + r * math.cos(a0), cy + r * math.sin(a0))
    parts.append(f'<path fill="none" stroke="{INK}" stroke-width="{sw}" d="M{f(p0[0])} {f(p0[1])} A{r} {r} 0 1 1 {f(p1[0])} {f(p1[1])}"/>')
    x += 2 * r + 34
    # o as a solid hold with a thumb-sized dimple
    cx = x + r + sw / 2
    R = r + sw / 2
    parts.append(f'<path fill="{INK}" fill-rule="evenodd" d="M{f(cx-R)} {cy} A{f(R)} {f(R)} 0 1 1 {f(cx+R)} {cy} A{f(R)} {f(R)} 0 1 1 {f(cx-R)} {cy} Z '
                 f'M{f(cx+6)} {cy-18} A20 20 0 1 0 {f(cx+6.01)} {cy-18} Z"/>')
    x += 2 * R + 30
    # v
    parts.append(f'<path fill="none" stroke="{INK}" stroke-width="{sw}" stroke-linejoin="miter" d="M{f(x)} {cy-r-sw/2} L{f(x+r*0.9)} {cy+r} L{f(x+r*1.8)} {cy-r-sw/2}"/>')
    x += r * 1.8 + 34
    # e
    cx = x + r
    parts.append(f'<path fill="none" stroke="{INK}" stroke-width="{sw}" d="M{f(cx-r)} {cy} H{f(cx+r)} A{r} {r} 0 1 0 {f(cx+r*0.77)} {f(cy+r*0.64)}"/>')
    x += 2 * r + 20
    W = math.ceil(x + 4)
    write("c-wordmark.svg", svg(f"0 0 {W} 256", "".join(parts), "Alcove logo, concept C (strokes, exploration)"))

# ------------------------------------------------------------------ wordmark: ALCOVE in constructed caps
CAP = 152.0       # cap height inside a 256-high lockup
ST = 36.0         # stem
def wordmark(x0, base, color):
    """Return (path d, end x). Caps share the A's angles; O and C share one ring; E arms thinner (optical)."""
    top = base - CAP
    ds = []
    x = x0
    # the A is the symbol itself (placed by lockup()); the wordmark starts at L
    # L
    ds.append(P((x, top), (x + ST, top), (x + ST, base - 32), (x + 92, base - 32), (x + 92, base), (x, base)))
    x += 92 + 8
    # C and O: rings, outer radius CAP/2 + overshoot 3
    R = CAP / 2 + 3; r_ = R - ST - 2
    cy = base - CAP / 2
    cx = x + R
    gap = math.radians(38)
    po = [(cx + R * math.cos(a), cy + R * math.sin(a)) for a in (gap, -gap)]
    pi = [(cx + r_ * math.cos(a), cy + r_ * math.sin(a)) for a in (-gap, gap)]
    ds.append(f"M{f(po[0][0])} {f(po[0][1])} A{f(R)} {f(R)} 0 1 1 {f(po[1][0])} {f(po[1][1])} L{f(pi[0][0])} {f(pi[0][1])} "
              f"A{f(r_)} {f(r_)} 0 1 0 {f(pi[1][0])} {f(pi[1][1])} Z")
    x = cx + R * math.cos(gap) + 10
    cx = x + R
    ds.append(f"M{f(cx-R)} {f(cy)} A{f(R)} {f(R)} 0 1 1 {f(cx+R)} {f(cy)} A{f(R)} {f(R)} 0 1 1 {f(cx-R)} {f(cy)} Z "
              f"M{f(cx-r_)} {f(cy)} A{f(r_)} {f(r_)} 0 1 0 {f(cx+r_)} {f(cy)} A{f(r_)} {f(r_)} 0 1 0 {f(cx-r_)} {f(cy)} Z")
    x = cx + R + 6
    # V: both strokes at 75 deg with parallel edges (horizontal thickness 42), flat foot 40
    tv, foot = 42.0, 40.0
    xl = x
    xm = xl + CAP / T75 + foot / 2
    xr = 2 * xm - xl
    yn = top + (CAP / T75 + foot / 2 - tv) * T75
    ds.append(P((xl, top), (xl + tv, top), (xm, yn), (xr - tv, top), (xr, top), (xm + foot / 2, base), (xm - foot / 2, base)))
    x = xr + 12
    # E: stem 36, arms 32 (horizontals thinner), middle arm shorter
    ds.append(P((x, top), (x + 92, top), (x + 92, top + 32), (x + ST, top + 32), (x + ST, cy - 15), (x + 80, cy - 15),
                (x + 80, cy + 15), (x + ST, cy + 15), (x + ST, base - 32), (x + 94, base - 32), (x + 94, base), (x, base)))
    x += 94
    return f'<path fill="{color}" fill-rule="evenodd" d="{" ".join(ds)}"/>', x

def lockup(mark_color, hold_color, word_color, name, title="Alcove logo"):
    """The symbol is the A of ALCOVE: scaled so its height equals the cap height, then LCOVE follows."""
    base = 204.0
    sc = CAP / H
    _, _, g0 = alcove_a()
    ox = 8 - g0["xl_g"] * sc
    d, hd, g = alcove_a(ox=ox, oy=base - GND * sc, s=sc)
    body = f'<path fill="{mark_color}" fill-rule="evenodd" d="{d}"/><path fill="{hold_color}" d="{hd}"/>'
    a_right = ox + g["xr_g"] * sc
    wm, end = wordmark(a_right + 14, base, word_color)
    W = math.ceil(end + 8)
    write(name, svg(f"0 0 {W} 256", body + wm, title))
    return W

def wordmark_only(color, name):
    wm, end = wordmark(8, 204, color)
    write(name, svg(f"0 0 {math.ceil(end+8)} 256", wm, "Alcove wordmark"))

if __name__ == "__main__":
    concept_a(); concept_b(); concept_c()
    lockup(INK, INK, INK, "a-lockup.svg")
    # final colour kit
    concept_a(GRAPHITE, AMBER, "alcove-symbol.svg")
    # small-size cut (16-32 px): thinner legs open the cave, a bigger hold survives the pixel grid
    concept_a(GRAPHITE, GRAPHITE, "alcove-symbol-small.svg", t=42.0, roof_y=96.0, hold=(0.75, 160.0, 26.0))
    concept_a(CHALK, TAPE, "alcove-symbol-on-dark.svg")
    concept_a(CHALK, TAPE, "alcove-symbol-small-on-dark.svg", t=42.0, roof_y=96.0, hold=(0.75, 160.0, 26.0))
    lockup(GRAPHITE, AMBER, GRAPHITE, "alcove-horizontal.svg")
    lockup(CHALK, TAPE, CHALK, "alcove-horizontal-on-dark.svg")
    wordmark_only(GRAPHITE, "alcove-wordmark.svg")
    _, _, g = alcove_a()
    import json
    write("geometry.json", json.dumps({k: v for k, v in g.items()}, indent=1))
    print("wrote", sorted(os.listdir(OUT)))
