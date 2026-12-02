#!/usr/bin/env python3
"""Slack GIF set for launch night of Kestrel, an invented falcon racing game.

Made with the Slack GIF Creator skill: frames are drawn with PIL primitives,
moved with the skill's easing functions, assembled and squeezed with its
GIFBuilder and checked with its validators (the skill's `core/` package must
sit next to this file; it is not copied into this repo).

Outputs (in ./out):
  kestrel-shipped.gif   480x480 message GIF, 20 fps, 3.2 s loop
  kestrel-flag.gif      128x128 emoji, checkered flag
  kestrel-ring.gif      128x128 emoji, the finish ring
  kestrel-boost.gif     128x128 emoji, boost gauge
"""

import math
import random
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from core.easing import interpolate, ease_in_out_cubic, ease_out_cubic, ease_back_out
from core.gif_builder import GIFBuilder
from core.validators import validate_gif

OUT = Path(__file__).parent / "out"

# palette: warm graphite night, one ember accent, one pale gold
INK = (20, 19, 19)
EMBER = (226, 98, 44)
GOLD = (255, 204, 128)
CREAM = (236, 228, 214)


def lerp(a, b, t):
    return a + (b - a) * t


def mix(c1, c2, t):
    return tuple(int(round(lerp(a, b, t))) for a, b in zip(c1, c2))


def clamp01(x):
    return max(0.0, min(1.0, x))


def phase(t, a, b):
    """0..1 progress of t through the window [a, b]."""
    return clamp01((t - a) / (b - a))


def glow(layer, center, radius, color, strength, rings=10):
    """Light that comes from a source: stacked translucent discs."""
    d = ImageDraw.Draw(layer)
    cx, cy = center
    for i in range(rings, 0, -1):
        r = radius * i / rings
        a = int(strength * (1 - i / (rings + 1)) ** 1.6 * 255 / rings * 2.2)
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=color + (min(a, 255),))


# ----------------------------------------------------------------------------
# message GIF: a falcon dives out of the dusk, threads the finish ring, sparks
# ----------------------------------------------------------------------------
W = 480
SS = 2  # draw at 2x; GIFBuilder resizes each frame to 480 with LANCZOS
FPS = 20
N = 64  # 3.2 s


def sky(size):
    """Three-stop dusk: graphite top, rust, ember at the horizon."""
    h = size
    y = np.linspace(0, 1, h)[:, None]
    top, mid, hor = np.array(INK), np.array((64, 30, 24)), np.array((214, 92, 44))
    k1 = np.clip(y / 0.48, 0, 1) ** 1.4
    k2 = np.clip((y - 0.48) / 0.24, 0, 1) ** 1.8
    col = top * (1 - k1) + mid * k1
    col = col * (1 - k2) + hor * k2
    img = np.repeat(col[:, None, :], size, axis=1).reshape(h, size, 3)
    return Image.fromarray(img.astype(np.uint8))


def ridge(period, amp, base, seed, n_harm=4):
    """A periodic mountain line, so the scroll loops seamlessly."""
    rng = random.Random(seed)
    terms = [(k, rng.uniform(0.3, 1.0) / k ** 0.9, rng.uniform(0, 2 * math.pi))
             for k in range(1, n_harm + 1)]

    def f(x):
        v = sum(a * math.sin(2 * math.pi * k * x / period + p) for k, a, p in terms)
        return base - amp * v
    return f


RIDGES = [  # (function, colour, px per loop)
    (ridge(240, 16, 318, 3, 5), (120, 50, 34), 80),
    (ridge(240, 22, 352, 7, 5), (66, 30, 24), 240),
    (ridge(480, 26, 392, 11, 6), (28, 21, 20), 480),
]

SUN = (148, 300, 58)
RING = (340, 192, 66, 22)  # cx, cy, ry, rx (seen at an angle)
T_PASS = 0.50

# the flight path: Catmull-Rom through these points, in 480 space
PATH = [(-110, 30), (-40, 64), (60, 150), (150, 244), (248, 268), (340, 192),
        (408, 112), (500, 36), (590, -24), (650, -64)]


def catmull(points, s):
    n = len(points) - 3
    s = clamp01(s) * n
    i = min(int(s), n - 1)
    u = s - i
    p0, p1, p2, p3 = points[i:i + 4]

    def c(a, b, cc, d):
        return 0.5 * ((2 * b) + (-a + cc) * u + (2 * a - 5 * b + 4 * cc - d) * u * u
                      + (-a + 3 * b - 3 * cc + d) * u ** 3)
    return c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])


# path parameter where the falcon is inside the ring (point index 5 of 7 spans)
S_RING = (5 - 1) / (len(PATH) - 3)


def flight_s(t):
    """Time -> path position. Glide in, the dive accelerates, a fast pass through
    the ring, then it eases off as it climbs away. Off-screen after ~0.86."""
    t0, t1 = 0.0, 0.84
    if t < T_PASS:
        u = phase(t, t0, T_PASS)
        return S_RING * (u ** 1.7)                   # ease in: the dive builds
    u = phase(t, T_PASS, t1)
    return S_RING + (1 - S_RING) * (1 - (1 - u) ** 1.5)  # ease out: climb away


def falcon_poly(cx, cy, heading, scale, flap, tuck):
    """Low-poly falcon seen from above, heading along +x: pointed swept wings,
    a fan tail. `flap` -1..1 foreshortens the span (the wingbeat); `tuck` 0..1
    folds the wings back into the stoop. Returns facets [(points, shade)]."""
    span = 0.70 + 0.30 * flap

    def wing(side):
        lead_open, tip_open, trail_open = (10, 30 * span), (-16, 64 * span), (-10, 30 * span)
        lead_tuck, tip_tuck, trail_tuck = (4, 16), (-42, 21), (-16, 12)
        lead = (lerp(lead_open[0], lead_tuck[0], tuck), lerp(lead_open[1], lead_tuck[1], tuck))
        tip = (lerp(tip_open[0], tip_tuck[0], tuck), lerp(tip_open[1], tip_tuck[1], tuck))
        trail = (lerp(trail_open[0], trail_tuck[0], tuck), lerp(trail_open[1], trail_tuck[1], tuck))
        f = lambda q: (q[0], side * q[1])
        inner = [f((14, 5)), f(lead), f(trail), f((-10, 5))]
        outer = [f(lead), f(tip), f(trail)]
        return inner, outer

    body = [(36, 0), (28, -5), (8, -7), (-18, -5), (-24, 0), (-18, 5), (8, 7), (28, 5)]
    tail = [(-18, -4), (-38, -10), (-43, 0), (-38, 10), (-18, 4)]
    head = [(36, 0), (28, -5), (24, 0), (28, 5)]
    li, lo = wing(-1)
    ri, ro = wing(1)
    # sun-side wing (screen-lower) catches more light
    facets = [(tail, 0.30), (li, 0.32), (lo, 0.20), (ri, 0.55), (ro, 0.42),
              (body, 0.26), (head, 0.6)]
    ch, sh = math.cos(heading), math.sin(heading)
    out = []
    for pts, shade in facets:
        tp = [(cx + scale * (x * ch - y * sh), cy + scale * (x * sh + y * ch)) for x, y in pts]
        out.append((tp, shade))
    return out


def draw_falcon(img, facets, k):
    """Rim light from the sun behind: an ember copy nudged toward the sun first,
    then the dark facets on top, so only a thin lit edge shows."""
    d = ImageDraw.Draw(img)
    rim = mix(EMBER, GOLD, 0.35)
    for pts, _ in facets:
        d.polygon([(x - 1.3 * k, y + 1.3 * k) for x, y in pts], fill=rim)
    for pts, shade in facets:
        d.polygon(pts, fill=mix((11, 10, 10), (84, 46, 35), shade))


def spark_set(seed, n):
    rng = random.Random(seed)
    out = []
    for _ in range(n):
        a = rng.uniform(-math.pi, math.pi)
        v = rng.uniform(70, 190)
        out.append((a, v, rng.uniform(0.35, 0.75), rng.uniform(1.6, 3.2)))
    return out


SPARKS = spark_set(4, 34)


def message_frame(i):
    S = SS
    t = i / N
    img = sky(W * S).convert("RGBA")
    light = Image.new("RGBA", img.size, (0, 0, 0, 0))

    # sun with its glow
    sx, sy, sr = SUN
    glow(light, (sx * S, sy * S), sr * 3.4 * S, (255, 150, 80), 0.55)
    img = Image.alpha_composite(img, light)
    d = ImageDraw.Draw(img)
    d.ellipse([(sx - sr) * S, (sy - sr) * S, (sx + sr) * S, (sy + sr) * S], fill=(255, 190, 118))
    d.ellipse([(sx - sr * 0.8) * S, (sy - sr * 0.8) * S, (sx + sr * 0.8) * S, (sy + sr * 0.8) * S],
              fill=(255, 214, 150))

    # ridges, scrolling at three speeds (whole periods per loop)
    for f, col, travel in RIDGES:
        off = travel * t
        pts = [(x * S, f(x + off) * S) for x in range(0, W + 1, 4)]
        d.polygon(pts + [(W * S, W * S), (0, W * S)], fill=col)

    # the ring: flash and a small kick when the falcon threads it
    cx, cy, ry, rx = RING
    bob = 3 * math.sin(2 * math.pi * t)
    cy += bob
    hit = phase(t, T_PASS - 0.005, T_PASS + 0.28)
    flash = (1 - hit) ** 2 if t >= T_PASS - 0.005 else 0.0
    ring_w = (6 + 5 * flash) * S
    ring_col = mix(mix(EMBER, GOLD, 0.55), (255, 244, 220), flash)
    box = [(cx - rx) * S, (cy - ry) * S, (cx + rx) * S, (cy + ry) * S]

    ring_glow = Image.new("RGBA", img.size, (0, 0, 0, 0))
    glow(ring_glow, (cx * S, cy * S), (ry + 30 + 40 * flash) * S, (255, 170, 90), 0.22 + 0.5 * flash)
    img = Image.alpha_composite(img, ring_glow)
    d = ImageDraw.Draw(img)
    # back half (right side of the tilted ring) behind the falcon
    d.arc(box, -90, 90, fill=mix(ring_col, (120, 60, 40), 0.35), width=int(ring_w))

    # falcon
    s = flight_s(t)
    on = t < 0.86
    if on:
        x, y = catmull(PATH, s)
        x2, y2 = catmull(PATH, min(1, s + 0.004))
        heading = math.atan2(y2 - y, x2 - x)
        dive = phase(t, 0.05, 0.15) * (1 - phase(t, 0.27, 0.36))  # stoop, then flare
        flap_rate = 3.0
        flap = math.cos(2 * math.pi * flap_rate * t)
        # speed lines: the recent path, tapering away
        trail = Image.new("RGBA", img.size, (0, 0, 0, 0))
        td = ImageDraw.Draw(trail)
        prev = None
        for j in range(14):
            tt = t - j * 0.006
            if tt < 0:
                break
            px, py = catmull(PATH, flight_s(tt))
            if prev is not None:
                a = int(150 * (1 - j / 14) * (0.35 + 0.65 * dive + 0.6 * flash))
                td.line([prev, (px * S, py * S)], fill=GOLD + (min(a, 255),),
                        width=max(1, int((5 - j * 0.3) * S)))
            prev = (px * S, py * S)
        img = Image.alpha_composite(img, trail)
        facets = falcon_poly(x * S, y * S, heading, 1.6 * S, flap, dive)
        draw_falcon(img, facets, S)
    d = ImageDraw.Draw(img)

    # front half of the ring over the falcon
    d.arc(box, 90, 270, fill=ring_col, width=int(ring_w))

    # sparks from the ring, with gravity, fading into the dusk
    if t >= T_PASS:
        st = (t - T_PASS) * N / FPS  # seconds since the pass
        sp = Image.new("RGBA", img.size, (0, 0, 0, 0))
        spd = ImageDraw.Draw(sp)
        for a, v, life, w in SPARKS:
            if st > life:
                continue
            k = st / life
            vx, vy = math.cos(a) * v, math.sin(a) * v * 0.8 + 40
            px = cx + vx * st * (1 - 0.35 * k)
            py = cy + vy * st * (1 - 0.35 * k) + 90 * st * st
            tail = 0.05
            qx = cx + vx * (st - tail) * (1 - 0.35 * k)
            qy = cy + vy * (st - tail) * (1 - 0.35 * k) + 90 * max(0, st - tail) ** 2
            col = mix((255, 240, 205), EMBER, k)
            spd.line([(qx * S, qy * S), (px * S, py * S)], fill=col + (int(255 * (1 - k) ** 0.7),),
                     width=int(w * S))
        img = Image.alpha_composite(img, sp)
    return img.convert("RGB")


# ----------------------------------------------------------------------------
# emoji, 128x128, 12 frames (the skill's emoji mode keeps ~12)
# ----------------------------------------------------------------------------
E = 128
ES = 4
EN = 12
EFPS = 12


def tile(size):
    """Emoji ground: graphite, warming toward the bottom."""
    y = np.linspace(0, 1, size)[:, None]
    col = np.array((30, 26, 24)) * (1 - y ** 2) + np.array((70, 34, 24)) * y ** 2
    img = np.repeat(col[:, None, :], size, axis=1)
    return Image.fromarray(img.astype(np.uint8)).convert("RGBA")


def flag_frame(i):
    S = E * ES
    img = tile(S)
    d = ImageDraw.Draw(img)
    u = S / 128
    t = i / EN
    # pole
    d.line([(26 * u, 18 * u), (26 * u, 116 * u)], fill=(150, 140, 128), width=int(5 * u))
    d.ellipse([22 * u, 13 * u, 31 * u, 22 * u], fill=GOLD)
    cols, rows = 6, 4
    x0, y0, fw, fh = 29, 24, 84, 54

    def pt(c, r):
        fx = c / cols
        wave = math.sin(2 * math.pi * (fx * 1.15 - t)) * 7 * fx
        x = x0 + fx * fw - abs(wave) * 0.25 * fx
        y = y0 + r / rows * fh + wave
        return x * u, y * u

    for r in range(rows):
        for c in range(cols):
            q = [pt(c, r), pt(c + 1, r), pt(c + 1, r + 1), pt(c, r + 1)]
            # shade by the local slope of the wave: cloth catching the light
            fx = (c + 0.5) / cols
            slope = math.cos(2 * math.pi * (fx * 1.15 - t))
            lit = 0.5 + 0.5 * slope * fx
            if (r + c) % 2 == 0:
                col = mix((150, 140, 128), CREAM, lit)
            else:
                col = mix((14, 13, 13), (58, 50, 46), lit)
            d.polygon(q, fill=col)
    # cream outline so the black squares hold on the dark ground
    edge = [pt(c, 0) for c in range(cols + 1)] + [pt(cols, r) for r in range(1, rows + 1)] \
        + [pt(c, rows) for c in range(cols - 1, -1, -1)]
    d.line(edge + [edge[0]], fill=CREAM, width=int(2.5 * u), joint="curve")
    return img.convert("RGB")


def ring_frame(i):
    S = E * ES
    img = tile(S)
    u = S / 128
    t = i / EN
    g = Image.new("RGBA", img.size, (0, 0, 0, 0))
    glow(g, (64 * u, 64 * u), 58 * u, (255, 150, 70), 0.22)
    img = Image.alpha_composite(img, g)
    d = ImageDraw.Draw(img)
    # a half turn per loop: a ring at 180 degrees looks the same, so it loops
    ang = math.pi * ease_in_out_cubic(t)
    rx = 42 * abs(math.cos(ang)) + 6
    ry = 42
    box = [(64 - rx) * u, (64 - ry) * u, (64 + rx) * u, (64 + ry) * u]
    edge = abs(math.sin(ang))
    d.ellipse(box, outline=mix(EMBER, (120, 50, 34), edge * 0.5), width=int(11 * u))
    inner = [(64 - rx + 3) * u, (64 - ry + 3) * u, (64 + rx - 3) * u, (64 + ry - 3) * u]
    d.ellipse(inner, outline=mix(GOLD, (255, 246, 226), 1 - edge), width=int(4 * u))
    # three sparks orbiting the ring
    for k in range(3):
        a = 2 * math.pi * (t + k / 3)
        px, py = 64 + 54 * math.cos(a), 64 + 54 * math.sin(a) * 0.9
        r = 3.2
        d.ellipse([(px - r) * u, (py - r) * u, (px + r) * u, (py + r) * u], fill=(255, 236, 196))
    return img.convert("RGB")


def boost_frame(i):
    S = E * ES
    img = tile(S)
    u = S / 128
    t = i / EN
    cx, cy, R = 64, 74, 46
    a0, a1 = 150, 390  # degrees, PIL arcs run clockwise from 3 o'clock
    # needle: rises with an overshoot, shudders at the redline, falls back
    if t < 0.42:
        v = min(1.06, ease_back_out(phase(t, 0, 0.42)))
    elif t < 0.84:
        v = 1 + (0.03 if i % 2 else -0.025)  # shudder at the redline
    else:
        v = interpolate(1, 0, phase(t, 0.84, 1.0), "ease_in")
    v = max(0.0, v)
    heat = clamp01((v - 0.6) / 0.4)
    g = Image.new("RGBA", img.size, (0, 0, 0, 0))
    glow(g, (cx * u, cy * u), (R + 14) * u, (255, 120, 50), 0.15 + 0.55 * heat)
    img = Image.alpha_composite(img, g)
    d = ImageDraw.Draw(img)
    box = [(cx - R) * u, (cy - R) * u, (cx + R) * u, (cy + R) * u]
    d.arc(box, a0, a1, fill=(62, 54, 50), width=int(9 * u))
    a_now = a0 + (a1 - a0) * min(v, 1.0)
    d.arc(box, a0, a_now, fill=EMBER if heat > 0.5 else GOLD, width=int(9 * u))  # flat: no dither
    # ticks, the last two in ember: the redline
    for k in range(9):
        a = math.radians(a0 + (a1 - a0) * k / 8)
        r1, r2 = R - 12, R - 19
        col = EMBER if k >= 7 else (170, 160, 148)
        d.line([((cx + r1 * math.cos(a)) * u, (cy + r1 * math.sin(a)) * u),
                ((cx + r2 * math.cos(a)) * u, (cy + r2 * math.sin(a)) * u)], fill=col, width=int(3 * u))
    a = math.radians(a0 + (a1 - a0) * v)
    tipx, tipy = cx + (R - 8) * math.cos(a), cy + (R - 8) * math.sin(a)
    bx, by = math.cos(a + math.pi / 2) * 4, math.sin(a + math.pi / 2) * 4
    d.polygon([((cx + bx) * u, (cy + by) * u), (tipx * u, tipy * u), ((cx - bx) * u, (cy - by) * u)],
              fill=CREAM)
    d.ellipse([(cx - 7) * u, (cy - 7) * u, (cx + 7) * u, (cy + 7) * u], fill=GOLD)
    d.ellipse([(cx - 3) * u, (cy - 3) * u, (cx + 3) * u, (cy + 3) * u], fill=(40, 30, 26))
    return img.convert("RGB")


def build(name, draw, n, size, fps, emoji, colors):
    b = GIFBuilder(width=size, height=size, fps=fps)
    for i in range(n):
        b.add_frame(draw(i))
    path = OUT / name
    b.save(path, num_colors=colors, optimize_for_emoji=emoji, remove_duplicates=False)
    validate_gif(path, is_emoji=emoji, verbose=True)
    return path


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    only = sys.argv[1:]
    jobs = {
        "kestrel-shipped.gif": (message_frame, N, W, FPS, False, 128),
        "kestrel-flag.gif": (flag_frame, EN, E, EFPS, True, 48),
        "kestrel-ring.gif": (ring_frame, EN, E, EFPS, True, 48),
        "kestrel-boost.gif": (boost_frame, EN, E, EFPS, True, 48),
    }
    for name, job in jobs.items():
        if only and not any(o in name for o in only):
            continue
        build(name, *job)
