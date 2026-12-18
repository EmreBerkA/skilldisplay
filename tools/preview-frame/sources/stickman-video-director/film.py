#!/usr/bin/env python3
"""Orrin Skerry Light: a B3 Retro TV short made with the Stickman Video Director skill.

Project-local renderer for the B3 route. It imports the skill's own
`scripts/b3_crt_engine.py` (drawing helpers, palette, fonts) from the installed
skill folder and renders the same design at 1920x1080 instead of 1280x720:
the shots are authored on the skill's 1280x720 design plane, drawn on a 3x
supersampled canvas (3840x2160) and finished with the engine's CRT recipe
(chromatic offset, dual phosphor bloom, scanlines, vignette, rounded bezel),
every pixel constant scaled by 1.5.

Usage:
  python3 film.py --skill /path/to/skills/directing-stickman-videos --out film.mp4
  python3 film.py --skill ... --stills 1.2,5.0,9.0 --stills-dir stills/   (quick frame checks)
"""
import argparse
import importlib.util
import json
import math
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
TIMELINE = json.load(open(os.path.join(HERE, "timeline.json")))

ap = argparse.ArgumentParser()
ap.add_argument("--skill", required=True)
ap.add_argument("--out", default="film.mp4")
ap.add_argument("--stills", default="")
ap.add_argument("--stills-dir", default="stills")
ap.add_argument("--clean", action="store_true", help="no CRT finish (clean motion check)")
ap.add_argument("--from", dest="t_from", type=float, default=0.0)
ap.add_argument("--to", dest="t_to", type=float, default=None)
args = ap.parse_args()

spec = importlib.util.spec_from_file_location("b3", os.path.join(args.skill, "scripts", "b3_crt_engine.py"))
E = importlib.util.module_from_spec(spec)
spec.loader.exec_module(E)

# --- 1080p: design plane stays 1280x720, supersample 3x -> 3840x2160 -> 1920x1080
E.SS = 3
SS = 3
OW, OH = 1920, 1080
K = OW / 1280.0
SW, SH = 1280 * SS, 720 * SS

BG, WHITE, MID, SLATE, DARK, DIM, RED, RED_DIM = E.BG, E.WHITE, E.MID, E.SLATE, E.DARK_SLATE, E.DIM, E.RED, E.RED_DIM
seg, lerp, clamp = E.seg, E.lerp, E.clamp
rrect, circle, line, limb, text = E.draw_rrect, E.draw_circle, E.draw_line, E.draw_round_limb, E.draw_text

SHOTS = TIMELINE["shots"]
CAPS = TIMELINE["captions"]
DUR = TIMELINE["duration"]
FPS = 30


def P(pts):
    return [(x * SS, y * SS) for x, y in pts]


def poly(d, pts, fill=None, outline=None, width=2.0):
    d.polygon(P(pts), fill=fill, outline=outline, width=max(1, int(width * SS)) if outline else 0)


def mix(c1, c2, t):
    t = clamp(t)
    return tuple(int(round(a + (b - a) * t)) for a, b in zip(c1, c2))


def fade(c, a):
    return mix(BG, c, a)


# ---------------------------------------------------------------- light layer
def light_layer(canvas, polys, color=(236, 240, 246), blur=10, glow=None, falloff=None):
    """Soft additive light: wedges drawn at quarter size, blurred, screened onto the canvas."""
    q = 4
    m = Image.new("L", (SW // q, SH // q), 0)
    md = ImageDraw.Draw(m)
    for pts, val in polys:
        md.polygon([(x * SS / q, y * SS / q) for x, y in pts], fill=int(val))
    if glow:
        for (gx, gy, gr, gv) in glow:
            md.ellipse(((gx - gr) * SS / q, (gy - gr) * SS / q, (gx + gr) * SS / q, (gy + gr) * SS / q), fill=int(gv))
    if blur:
        m = m.filter(ImageFilter.GaussianBlur(blur * SS / q))
    if falloff:
        fx0, fy0, fl = falloff
        yy, xx = np.mgrid[0:SH // q, 0:SW // q].astype(np.float32)
        dist = np.hypot(xx - fx0 * SS / q, yy - fy0 * SS / q) / (fl * SS / q)
        fall = np.clip(1.0 - dist, 0, 1) ** 1.6
        m = Image.fromarray((np.array(m, dtype=np.float32) * (0.25 + 0.75 * fall)).astype(np.uint8))
    m = m.resize((SW, SH), Image.Resampling.BILINEAR)
    canvas.paste(color, (0, 0, SW, SH), m)


# ---------------------------------------------------------------- figures
def keeper(d, x, foot_y, s=1.0, f=1, walk=0.0, amp=0.0, hand=None, arm_raise=0.0, col=WHITE, far=MID, bgc=BG):
    """Blank-head rounded pictogram in the B3 language; `hand` pins the near hand to a point."""
    stride = math.sin(walk) * 16.0 * amp
    la = max(0.0, -math.cos(walk)) * 7.0 * amp
    lb = max(0.0, math.cos(walk)) * 7.0 * amp
    limb(d, [(x + f * 3 * s, foot_y - 68 * s), (x + f * (4 - stride) * s, foot_y - (6 + lb) * s)], width=13 * s, fill=far)
    limb(d, [(x - f * 2 * s, foot_y - 68 * s), (x + f * (-2 + stride) * s, foot_y - (6 + la) * s)], width=13.5 * s, fill=col)
    rrect(d, x - 14 * s, foot_y - 132 * s, 28 * s, 70 * s, r=12 * s, fill=col)
    circle(d, x, foot_y - 160 * s, 18.5 * s, fill=col)
    sx, sy = x + f * 1 * s, foot_y - 118 * s
    if hand is None:
        ex = sx + f * lerp(7, 22, arm_raise) * s
        ey = sy + lerp(26, -6, arm_raise) * s
        hx = ex + f * lerp(5, 22, arm_raise) * s
        hy = ey + lerp(20, -24, arm_raise) * s
    else:
        hx, hy = hand
        # two-bone arm with fixed segment lengths, elbow bent downward
        l1, l2 = 31 * s, 31 * s
        dx, dy = hx - sx, hy - sy
        dist = max(1e-3, min(l1 + l2 - 0.5, math.hypot(dx, dy)))
        a = math.atan2(dy, dx)
        cosb = clamp((l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist), -1, 1)
        b = math.acos(cosb)
        bend = 1 if f > 0 else -1
        ex = sx + l1 * math.cos(a + bend * b)
        ey = sy + l1 * math.sin(a + bend * b)
    limb(d, [(sx, sy), (ex, ey), (hx, hy)], width=15.5 * s, fill=bgc)
    limb(d, [(sx, sy), (ex, ey), (hx, hy)], width=10.5 * s, fill=col)


def lighthouse(d, cx, base_y, h=262, bw=76, tw=50, lamp_on=1.0):
    top = base_y - h
    poly(d, [(cx - bw / 2, base_y), (cx + bw / 2, base_y), (cx + tw / 2, top), (cx - tw / 2, top)], fill=WHITE)
    # two slate bands (daymark)
    for b0, b1 in ((0.28, 0.42), (0.62, 0.76)):
        y0, y1 = base_y - h * b0, base_y - h * b1
        w0 = lerp(bw, tw, b0) / 2
        w1 = lerp(bw, tw, b1) / 2
        poly(d, [(cx - w0, y0), (cx + w0, y0), (cx + w1, y1), (cx - w1, y1)], fill=SLATE)
    # door
    rrect(d, cx - 10, base_y - 34, 20, 34, r=9, fill=BG)
    # small windows
    rrect(d, cx - 4, base_y - h * 0.52 - 9, 8, 15, r=3, fill=BG)
    rrect(d, cx - 4, base_y - h * 0.88 - 7, 8, 13, r=3, fill=BG)
    # gallery + railing
    rrect(d, cx - tw / 2 - 12, top - 7, tw + 24, 9, r=3, fill=WHITE)
    for i in range(7):
        px = cx - tw / 2 - 9 + i * (tw + 18) / 6
        line(d, px, top - 7, px, top - 22, fill=MID, width=2.2)
    line(d, cx - tw / 2 - 11, top - 22, cx + tw / 2 + 11, top - 22, fill=MID, width=2.4)
    # lantern room
    lw, lh = tw * 0.78, 34
    ly = top - 7 - lh
    glass = mix(DARK, (255, 250, 236), lamp_on)
    rrect(d, cx - lw / 2, ly, lw, lh, r=3, fill=glass, outline=WHITE, width=2.4)
    for i in (1, 2):
        px = cx - lw / 2 + i * lw / 3
        line(d, px, ly, px, ly + lh, fill=WHITE, width=1.8)
    # dome + vent ball
    d.chord(((cx - lw / 2 - 3) * SS, (ly - 17) * SS, (cx + lw / 2 + 3) * SS, (ly + 17) * SS), 180, 360, fill=WHITE)
    circle(d, cx, ly - 21, 4.2, fill=WHITE)
    line(d, cx, ly - 17, cx, ly - 13, fill=WHITE, width=2)
    return (cx, ly + lh / 2)


def beam_polys(lx, ly, theta, length=900, half=0.055, strength=1.0):
    """Two opposed beams rotating about a vertical axis, seen from the side."""
    out = []
    for k in (0, math.pi):
        a = theta + k
        sx = math.cos(a)            # screen x component
        tow = math.sin(a)           # towards camera
        if abs(sx) < 0.02:
            continue
        L = length * abs(sx)
        sgn = 1 if sx > 0 else -1
        spread = L * (half + 0.10 * max(0.0, tow))
        val = (60 + 70 * max(0.0, tow)) * strength
        out.append(([(lx, ly - 3), (lx + sgn * L, ly - spread), (lx + sgn * L, ly + spread), (lx, ly + 3)], val))
    return out


def lens_flash(theta):
    return max(0.0, max(math.sin(theta), math.sin(theta + math.pi))) ** 10


def waves(d, t, y0, y1, x0=70, x1=1210, rows=9, alpha=1.0, seed=3):
    rng = np.random.default_rng(seed)
    for r in range(rows):
        u = r / max(1, rows - 1)
        y = lerp(y0, y1, u ** 1.4)
        n = int(lerp(5, 11, u))
        L = lerp(16, 46, u)
        speed = lerp(5, 14, u) * (1 if r % 2 else -1)
        c = fade(mix(DARK, SLATE, 0.25 + 0.6 * u), alpha)
        offs = rng.uniform(0, 1, n)
        for i in range(n):
            span = x1 - x0
            x = x0 + ((offs[i] * span + i * span / n + speed * t) % span)
            line(d, x, y, min(x1, x + L), y, fill=c, width=lerp(1.6, 3.0, u))


def stars(d, t, alpha=1.0):
    rng = np.random.default_rng(11)
    for i in range(46):
        x, y = rng.uniform(80, 1200), rng.uniform(84, 330)
        tw = 0.55 + 0.45 * math.sin(t * rng.uniform(0.8, 2.2) + i)
        circle(d, x, y, rng.uniform(0.9, 1.7), fill=fade(mix(DARK, MID, tw), alpha))


def chrome(d, idx):
    E.draw_top_chrome(d, TIMELINE["case_label"], idx, total_shots=len(SHOTS))


def caption(d, t):
    for c in CAPS:
        if c["start"] <= t <= c["end"]:
            a = seg(t, c["start"], c["start"] + 0.12) * (1 - seg(t, c["end"] - 0.1, c["end"]))
            text(d, c["text"].upper(), 640, 646, size=30, weight="extrabold", fill=fade(WHITE, a), anchor="mm")
            return


# ---------------------------------------------------------------- shots
def shot_arrival(c, d, lt, t):
    # S1: night sea, the light turning, the new keeper walks the jetty to the door.
    stars(d, t)
    circle(d, 214, 150, 17, fill=WHITE)
    circle(d, 222, 145, 14.5, fill=BG)
    hz = 418
    line(d, 70, hz, 1210, hz, fill=SLATE, width=2.0)
    waves(d, t, hz + 10, 612)
    # rock
    poly(d, [(700, 520), (742, 482), (790, 470), (980, 466), (1040, 482), (1086, 524), (1100, 540), (690, 540)], fill=DARK)
    poly(d, [(742, 482), (790, 470), (980, 466), (1040, 482), (1000, 486), (800, 488)], fill=SLATE)
    theta = math.pi * 2 * (t / 10.0) + 2.25
    cx, base = 890, 476
    lx, ly = cx, base - 262 - 7 - 17
    light_layer(c, beam_polys(lx, ly, theta, length=1000, strength=1.5), blur=5, falloff=(lx, ly, 1000),
                glow=[(lx, ly, 18 + 34 * lens_flash(theta), 150 + 100 * lens_flash(theta))])
    d = ImageDraw.Draw(c)
    lighthouse(d, cx, base)
    # jetty
    jy = 540
    line(d, 250, jy, 742, jy, fill=MID, width=4.2)
    for px in range(272, 742, 58):
        line(d, px, jy + 2, px, jy + 30, fill=SLATE, width=3.4)
    # keeper walks in, stops at the rock, door light spills when he arrives
    p = seg(lt, 0.0, 2.9, "inout")
    kx = lerp(300, 772, p)
    amp = 1.0 if p < 0.98 else 0.0
    if lt > 2.6:
        a = seg(lt, 2.6, 3.3)
        light_layer(c, [([(cx - 10, base - 34), (cx + 10, base - 34), (cx + 10, base), (cx - 10, base)], 255 * a)],
                    color=(255, 248, 228), blur=0)
        light_layer(c, [([(cx - 10, base), (cx + 10, base), (cx - 40, base + 22), (cx - 120, base + 30)], 70 * a)],
                    color=(255, 246, 226), blur=3)
        d = ImageDraw.Draw(c)
    foot = jy if kx < 742 else lerp(jy, 488, seg(kx, 742, 772))
    keeper(d, kx, foot - 2, s=0.52, f=1, walk=lt * 7.6, amp=amp)
    return d


def shot_rule_one(c, d, lt, t):
    # S2: RULE 01 + the lens turning against a ten-second dial.
    a = seg(lt, 0.05, 0.45)
    text(d, "RULE", 330, 300, size=66, weight="extrabold", fill=fade(WHITE, a))
    text(d, "01", 330, 366, size=48, weight="extrabold", fill=fade(WHITE, a))
    ul = seg(lt, 0.3, 0.9)
    line(d, 330 - 92 * ul, 408, 330 + 92 * ul, 408, fill=RED, width=3.2)
    # lantern close-up
    cx, cy = 790, 300
    phase = 2 * math.pi * (t / 10.0) + 0.6
    flash = max(0.0, math.cos(phase)) ** 8
    light_layer(c, [], glow=[(cx, cy, 60 + 150 * flash, 60 + 170 * flash)], color=(255, 248, 230), blur=16)
    d = ImageDraw.Draw(c)
    # pedestal
    rrect(d, cx - 70, 438, 140, 18, r=5, fill=SLATE)
    rrect(d, cx - 36, 456, 72, 64, r=6, fill=DARK, outline=SLATE, width=2)
    line(d, 600, 520, 980, 520, fill=MID, width=3)
    # glazing frame
    rrect(d, cx - 150, 150, 300, 288, r=6, fill=None, outline=MID, width=2.4)
    for i in (1, 2):
        line(d, cx - 150 + i * 100, 150, cx - 150 + i * 100, 438, fill=DARK, width=2.2)
    d.chord(((cx - 158) * SS, 102 * SS, (cx + 158) * SS, 198 * SS), 180, 360, fill=WHITE)
    circle(d, cx, 96, 8, fill=WHITE)
    # the lens: a drum of prism rings; its bull's-eye travels round (cylinder projection)
    lw, lh = 116, 220
    x0, y0 = cx - lw / 2, cy - lh / 2 + 4
    rrect(d, x0, y0, lw, lh, r=16, fill=(28, 34, 42), outline=WHITE, width=2.6)
    for i in range(1, 10):
        yy = y0 + i * lh / 10
        if abs(yy - (cy + 4)) < 34:
            continue
        line(d, x0 + 6, yy, x0 + lw - 6, yy, fill=SLATE, width=2.0)
    for k in (0.0, math.pi):
        ph = phase + k
        fx = math.sin(ph)
        facing = math.cos(ph)
        if facing <= -0.05:
            continue
        bx = cx + fx * lw * 0.38
        rw = 30 * max(0.18, facing)
        col = mix(SLATE, WHITE, 0.35 + 0.65 * facing)
        d.ellipse(((bx - rw) * SS, (cy + 4 - 30) * SS, (bx + rw) * SS, (cy + 4 + 30) * SS), outline=col, width=int(2.4 * SS))
        rw2 = 14 * max(0.18, facing)
        d.ellipse(((bx - rw2) * SS, (cy + 4 - 14) * SS, (bx + rw2) * SS, (cy + 4 + 14) * SS), fill=col)
    # ten-second dial
    dx, dy, R = 1062, 236, 50
    circle(d, dx, dy, R, fill=None, outline=MID, width=2.4)
    for i in range(10):
        an = -math.pi / 2 + i * 2 * math.pi / 10
        line(d, dx + math.cos(an) * (R - 11), dy + math.sin(an) * (R - 11), dx + math.cos(an) * (R - 4), dy + math.sin(an) * (R - 4),
             fill=WHITE if i == 0 else SLATE, width=2.6)
    sweep = ((t / 10.0) % 1.0)
    an = -math.pi / 2 + sweep * 2 * math.pi
    d.arc(((dx - R + 18) * SS, (dy - R + 18) * SS, (dx + R - 18) * SS, (dy + R - 18) * SS), -90, -90 + 360 * sweep, fill=SLATE, width=int(5 * SS))
    line(d, dx, dy, dx + math.cos(an) * (R - 14), dy + math.sin(an) * (R - 14), fill=WHITE, width=3)
    circle(d, dx, dy, 4.5, fill=WHITE)
    text(d, "10 SEC", dx, dy + R + 24, size=15, weight="bold", fill=MID)
    # a thin connector: dial drives the lens
    line(d, dx - R - 4, dy + 18, cx + lw / 2 + 14, dy + 18, fill=SLATE, width=2)
    return d


def shot_never_stop(c, d, lt, t):
    # S3: the keeper winds the clockwork; the weight climbs away from the red STOP mark.
    floor = 540
    line(d, 160, floor, 1120, floor, fill=MID, width=3)
    # clockwork case
    bx, by, bw, bh = 560, 360, 160, 120
    rrect(d, bx, by, bw, floor - by, r=8, fill=DARK, outline=MID, width=2.4)
    for i in range(3):
        rrect(d, bx + 18 + i * 44, by + 22, 34, 34, r=17, fill=None, outline=SLATE, width=2)
    # crank wheel on the case front-left
    wx, wy, wr = 560, 440, 19
    circle(d, wx, wy, wr, fill=BG, outline=WHITE, width=3)
    turns = seg(lt, 0.25, 2.4, "inout") * 2.25
    ang = -math.pi / 2 - turns * 2 * math.pi
    hx, hy = wx + math.cos(ang) * wr, wy + math.sin(ang) * wr
    line(d, wx, wy, hx, hy, fill=WHITE, width=3.2)
    circle(d, wx, wy, 5, fill=WHITE)
    # chain: up from case to a pulley, down to the weight
    px, py = 900, 150
    line(d, bx + bw - 20, by, bx + bw - 20, py, fill=SLATE, width=2.2)
    line(d, bx + bw - 20, py, px, py, fill=SLATE, width=2.2)
    circle(d, px, py, 12, fill=BG, outline=MID, width=2.4)
    wy0 = lerp(470, 290, seg(lt, 0.25, 2.4, "inout"))
    for yy in range(int(py + 12), int(wy0), 9):
        circle(d, px + 12, yy, 2.4, fill=MID)
    rrect(d, px - 8, wy0, 40, 64, r=6, fill=WHITE)
    line(d, px - 8, wy0 + 14, px + 32, wy0 + 14, fill=SLATE, width=2)
    # stop mark: the weight must never reach it
    a = seg(lt, 0.1, 0.5)
    line(d, px - 40, 520, px + 70, 520, fill=fade(RED, a), width=3)
    text(d, "STOP", px + 108, 520, size=16, weight="extrabold", fill=fade(RED, a), anchor="mm")
    # keeper on the left, hand on the crank handle
    keeper(d, 517, floor, s=0.9, f=1, hand=(hx, hy))
    circle(d, hx, hy, 6, fill=WHITE)
    # lamp state icon at right top: the light keeps going while he winds
    theta = 2 * math.pi * t / 10.0 + 1.0
    light_layer(c, beam_polys(1060, 222, theta, length=150, half=0.07, strength=1.8), blur=2, falloff=(1060, 222, 160),
                glow=[(1060, 222, 10 + 16 * lens_flash(theta), 220)], color=(255, 248, 232))
    d = ImageDraw.Draw(c)
    poly(d, [(1048, 246), (1072, 246), (1068, 300), (1052, 300)], fill=None, outline=MID, width=2)
    rrect(d, 1050, 212, 20, 22, r=2, fill=(255, 248, 232), outline=WHITE, width=2)
    d.chord(((1046) * SS, 202 * SS, 1074 * SS, 222 * SS), 180, 360, fill=WHITE)
    rrect(d, 1044, 234, 32, 6, r=2, fill=WHITE)
    text(d, "LAMP TURNING", 1060, 326, size=13, weight="bold", fill=MID)
    return d


def shot_ship(c, d, lt, t):
    # S4: gallery camera, a ship flashes from the north; he reaches for the signal lamp, a red strike forbids it.
    fx, fy, fw, fh = 214, 96, 852, 482
    hz = 318
    # sea inside the frame
    line(d, fx + 20, hz, fx + fw - 20, hz, fill=SLATE, width=2)
    waves(d, t, hz + 10, fy + fh - 50, x0=fx + 26, x1=fx + fw - 26, rows=7, alpha=0.8, seed=7)
    for i in range(18):
        circle(d, fx + 40 + (i * 97) % (fw - 80), fy + 40 + (i * 53) % 150, 1.2, fill=SLATE)
    # compass marker
    text(d, "N", fx + fw / 2, fy + 34, size=18, weight="extrabold", fill=WHITE)
    poly(d, [(fx + fw / 2, fy + 50), (fx + fw / 2 - 6, fy + 60), (fx + fw / 2 + 6, fy + 60)], fill=WHITE)
    # the ship on the horizon
    sx, sy, k = 868, hz, 1.45
    poly(d, [(sx - 52 * k, sy - 12 * k), (sx + 56 * k, sy - 12 * k), (sx + 44 * k, sy), (sx - 40 * k, sy)], fill=MID)
    rrect(d, sx - 20 * k, sy - 26 * k, 34 * k, 14 * k, r=2, fill=MID)
    line(d, sx - 26 * k, sy - 12 * k, sx - 26 * k, sy - 58 * k, fill=MID, width=2.6)
    line(d, sx + 22 * k, sy - 12 * k, sx + 22 * k, sy - 46 * k, fill=MID, width=2.6)
    lx0, ly0 = sx - 26 * k, sy - 62 * k
    # its signal: three short flashes, a pause
    ph = (lt - 0.3) % 1.6
    on = 0 <= lt - 0.3 and (ph < 0.18 or 0.32 < ph < 0.5 or 0.64 < ph < 0.82)
    if on:
        light_layer(c, [], glow=[(lx0, ly0, 16, 255)], color=(255, 252, 240), blur=4)
        d = ImageDraw.Draw(c)
        circle(d, lx0, ly0, 5.5, fill=WHITE)
    else:
        circle(d, lx0, ly0, 3.2, fill=SLATE)
    # gallery rail in the foreground
    ry = 510
    line(d, fx + 20, ry, fx + fw - 20, ry, fill=MID, width=3)
    for i in range(9):
        xx = fx + 40 + i * (fw - 80) / 8
        line(d, xx, ry, xx, fy + fh - 8, fill=SLATE, width=2.2)
    # signal lamp on a stand
    lx, ly = 500, 418
    line(d, lx, ly + 24, lx - 24, ry, fill=MID, width=3.4)
    line(d, lx, ly + 24, lx + 24, ry, fill=MID, width=3.4)
    rrect(d, lx - 30, ly - 22, 66, 46, r=8, fill=WHITE)
    rrect(d, lx + 36, ly - 17, 11, 36, r=4, fill=MID)
    line(d, lx - 8, ly - 22, lx - 8, ly - 40, fill=WHITE, width=3.6)   # shutter lever
    lever = (lx - 8, ly - 40)
    # keeper reaches for the lever on "do not answer", then draws back
    reach = seg(lt, 2.0, 2.7, "inout") * (1 - seg(lt, 3.6, 4.2, "inout"))
    kx, ky = 384, ry
    rest = (kx + 12, ry - 64)
    hand = (lerp(rest[0], lever[0], reach), lerp(rest[1], lever[1], reach))
    keeper(d, kx, ky, s=0.92, f=1, hand=hand)
    # red prohibition over the lamp
    ra = seg(lt, 2.75, 3.05)
    if ra > 0:
        r = 58 * (0.86 + 0.14 * ra)
        col = fade(RED, ra)
        circle(d, lx + 4, ly, r, fill=None, outline=col, width=5)
        q = r * 0.7071
        line(d, lx + 4 - q, ly - q, lx + 4 + q, ly + q, fill=col, width=5)
    E.draw_cam_hud(d, fx, fy, fw, fh, "CAM 02 / GALLERY NORTH", "03:14:%02d" % int(7 + lt), top_hud=False)
    return d


def shot_chart(c, d, lt, t):
    # S5: the chart draws itself: land, not sea, north of the rock; the ship's mark sits on land.
    fx, fy, fw, fh = 300, 92, 680, 486
    rrect(d, fx, fy, fw, fh, r=10, fill=None, outline=MID, width=2)
    text(d, "CHART 7 / ORRIN SKERRY", fx + 22, fy + 24, size=13, weight="bold", fill=MID, anchor="lm")
    coast = []
    for i in range(121):
        x = fx + 14 + i * (fw - 28) / 120
        y = 290 + 14 * math.sin(i * 0.11) + 7 * math.sin(i * 0.29 + 1.3) + 3 * math.sin(i * 0.63)
        coast.append((x, y))
    # sea hatch south
    for r in range(7):
        yy = 340 + r * 30
        for i in range(10):
            xx = fx + 40 + i * 64 + (r % 2) * 32
            line(d, xx, yy, xx + 22, yy, fill=DARK if r > 3 else (46, 56, 68), width=2)
    text(d, "SEA", fx + fw - 60, fy + fh - 34, size=14, weight="bold", fill=SLATE)
    # coastline draws left -> right
    p = seg(lt, 0.15, 1.2, "inout")
    n = max(2, int(len(coast) * p))
    d.line(P(coast[:n]), fill=WHITE, width=int(3 * SS), joint="curve")
    # contour lines above (land), drawn in after the coast
    for k in range(1, 5):
        pk = seg(lt, 0.45 + 0.16 * k, 1.35 + 0.16 * k, "inout")
        if pk <= 0:
            continue
        pts = [(x, y - k * 32 - 9 * math.sin(x * 0.009 + k * 1.3) - 4 * k * math.sin(x * 0.021 + k)) for x, y in coast]
        nn = max(2, int(len(pts) * pk))
        d.line(P(pts[:nn]), fill=SLATE if k > 1 else MID, width=int(2 * SS), joint="curve")
    la = seg(lt, 1.3, 1.7)
    text(d, "LAND", fx + 60, 152, size=14, weight="bold", fill=fade(MID, la), anchor="lm")
    # the skerry and its light
    ix, iy = 640, 392
    d.ellipse(((ix - 24) * SS, (iy - 9) * SS, (ix + 26) * SS, (iy + 11) * SS), fill=SLATE)
    circle(d, ix, iy - 2, 6, fill=WHITE)
    text(d, "ORRIN SKERRY", ix, iy + 30, size=12, weight="bold", fill=MID)
    for rr in (16, 28):
        rp = ((t * 0.6 + rr / 40) % 1)
        circle(d, ix, iy - 2, rr + 18 * rp, fill=None, outline=fade(SLATE, 1 - rp), width=1.6)
    # compass rose
    cxr, cyr = fx + fw - 70, fy + 92
    line(d, cxr, cyr + 26, cxr, cyr - 26, fill=MID, width=2)
    poly(d, [(cxr, cyr - 34), (cxr - 7, cyr - 20), (cxr + 7, cyr - 20)], fill=WHITE)
    text(d, "N", cxr, cyr - 50, size=15, weight="extrabold", fill=WHITE)
    # bearing from the light to the ship's mark, then the mark on land
    sx, sy = 744, 196
    bp = seg(lt, 1.6, 2.2)
    if bp > 0:
        ex, ey = lerp(ix, sx, bp), lerp(iy - 2, sy, bp)
        steps = int(math.hypot(ex - ix, ey - iy) / 12)
        for i in range(steps):
            u0, u1 = i / max(1, steps), (i + 0.55) / max(1, steps)
            line(d, lerp(ix, ex, u0), lerp(iy - 2, ey, u0), lerp(ix, ex, u1), lerp(iy - 2, ey, u1), fill=RED_DIM, width=2)
    ma = seg(lt, 2.05, 2.35)
    if ma > 0:
        blink = 1.0 if (lt % 0.5) < 0.32 else 0.55
        poly(d, [(sx, sy - 12), (sx - 10, sy + 7), (sx + 10, sy + 7)], fill=fade(RED, ma * blink))
        circle(d, sx, sy - 1, 24 + 4 * (1 - ma), fill=None, outline=fade(RED, ma), width=3)
        text(d, "SHIP SIGNAL", sx + 36, sy - 1, size=13, weight="bold", fill=fade(RED, ma), anchor="lm")
    return d


# stairwell geometry shared by S6/S7 (cut-away tower, four flights)
SX = -130
STAIR = dict(x0=470 + SX, x1=810 + SX, top=118, bottom=588)
FLIGHTS = [((498 + SX, 196), (782 + SX, 286)), ((782 + SX, 286), (498 + SX, 376)), ((498 + SX, 376), (782 + SX, 466)), ((782 + SX, 466), (498 + SX, 556))]


def stair_point(u):
    """u in [0,1] along the whole descent -> foot point."""
    u = clamp(u) * len(FLIGHTS)
    i = min(len(FLIGHTS) - 1, int(u))
    (ax, ay), (bx, by) = FLIGHTS[i]
    v = u - i
    n = 12
    k = v * n
    step = math.floor(k)
    fr = k - step
    # body glides along the flight; the foot drops one riser near the end of each tread
    yv = (step + E.ease_in_out(clamp((fr - 0.6) / 0.4))) / n
    return lerp(ax, bx, v), lerp(ay, by, min(1.0, yv)), (1 if bx > ax else -1)


def draw_stairwell(d, lamp=1.0):
    s = STAIR
    poly(d, [(s["x0"] - 6, s["top"]), (s["x1"] + 6, s["top"]), (s["x1"] + 26, s["bottom"]), (s["x0"] - 26, s["bottom"])], fill=None, outline=MID, width=2.6)
    for (ax, ay), (bx, by) in FLIGHTS:
        n = 12
        prof = []
        for i in range(n):
            u0, u1 = i / n, (i + 1) / n
            x0, x1 = lerp(ax, bx, u0), lerp(ax, bx, u1)
            y0, y1 = lerp(ay, by, u0), lerp(ay, by, u1)
            prof += [(x0, y0), (x1, y0), (x1, y1)]
        under = [(bx, by + 16), (ax, ay + 16)]
        poly(d, prof + under, fill=DARK)
        d.line(P(prof), fill=WHITE, width=int(2.6 * SS), joint="curve")
        line(d, ax, ay + 16, bx, by + 16, fill=SLATE, width=2.2)
    # landing slabs
    for (x, y) in ((498 + SX, 196), (782 + SX, 286), (498 + SX, 376), (782 + SX, 466), (498 + SX, 556)):
        left = x < 640 + SX
        line(d, x - 26 if left else x - 10, y, x + 10 if left else x + 26, y, fill=WHITE, width=3)
    # lantern at the top
    rrect(d, 600 + SX, 70, 80, 40, r=6, fill=mix(DARK, (255, 248, 230), lamp), outline=WHITE, width=2.4)
    line(d, 640 + SX, 110, 640 + SX, s["top"], fill=MID, width=3)
    # slit window on the right wall
    rrect(d, 836 + SX, 380, 12, 52, r=5, fill=DARK, outline=SLATE, width=2)


def counter(d, n, red=0.0, a=1.0):
    col = mix(WHITE, RED, red)
    cx = 900
    text(d, "STEP", cx, 262, size=18, weight="bold", fill=fade(MID, a))
    text(d, "%03d" % n, cx, 330, size=84, weight="extrabold", fill=fade(col, a))
    line(d, cx - 80, 384, cx + 80, 384, fill=fade(mix(SLATE, RED, red), a), width=3)
    text(d, "OF 114", cx, 410, size=16, weight="bold", fill=fade(MID, a))


def shot_steps(c, d, lt, t):
    # S6: the cut-away tower; he goes down, the count climbs toward 114.
    draw_stairwell(d)
    u = lerp(0.03, 0.80, seg(lt, 0.1, 3.6, "inout"))
    n = int(round(lerp(1, 107, seg(lt, 0.1, 3.6, "inout"))))
    x, y, f = stair_point(u)
    keeper(d, x, y, s=0.5, f=f, walk=lt * 9.5, amp=0.9)
    counter(d, n)
    return d


def shot_115(c, d, lt, t):
    # S7: 114, then 115 in red; he stops dead. The lamp's sweep crosses the slit: someone below, then dark.
    sweep = seg(lt, 2.4, 3.6, "inout")
    lit = math.sin(math.pi * sweep) if 0 < sweep < 1 else 0.0
    draw_stairwell(d)
    # beam through the slit window, sweeping down across the lower flight
    if lit > 0.01:
        ang = lerp(-0.25, 0.55, sweep)
        cx, cy = 842 + SX, 406
        L = cx - STAIR["x0"] - 14
        pts = [(cx, cy - 20), (cx, cy + 20), (cx - L, cy + 20 + L * math.tan(ang) + 70), (cx - L, cy - 20 + L * math.tan(ang) - 70)]
        light_layer(c, [(pts, 120 * lit)], color=(236, 240, 246), blur=10)
        d = ImageDraw.Draw(c)
    # the second figure on the last flight, visible only in the light
    if lit > 0.02:
        ox, oy, of = stair_point(0.93)
        keeper(d, ox, oy, s=0.5, f=-1, col=fade(MID, lit), far=fade(SLATE, lit), bgc=BG)
    u_stop = 0.86
    walk_p = seg(lt, 0.0, 0.85, "inout")
    u = lerp(0.80, u_stop, walk_p)
    x, y, f = stair_point(u)
    moving = walk_p < 0.999
    keeper(d, x, y, s=0.5, f=f, walk=(t * 9.5), amp=0.9 if moving else 0.0)
    n = 107 + int(round(7 * seg(lt, 0.0, 0.7)))
    if lt >= 0.78:
        n = 115
    red = seg(lt, 0.78, 0.95)
    counter(d, n, red=red)
    return d


SHOT_FNS = [shot_arrival, shot_rule_one, shot_never_stop, shot_ship, shot_chart, shot_steps, shot_115]


# ---------------------------------------------------------------- finish (engine recipe, scaled to 1080p)
_Y, _X = np.mgrid[0:OH, 0:OW]
SCAN = np.where((_Y % 3) == 2, 0.862, 1.0).astype(np.float32)[:, :, None]
_RX = (_X - OW / 2.0) / (OW / 2.0)
_RY = (_Y - OH / 2.0) / (OH / 2.0)
VIG = np.clip(1.0 - 0.18 * (_RX * _RX * 0.75 + _RY * _RY * 0.95), 0.72, 1.0).astype(np.float32)[:, :, None]
_m = Image.new("L", (OW * 2, OH * 2), 0)
ImageDraw.Draw(_m).rounded_rectangle((15, 15, OW * 2 - 15, OH * 2 - 15), radius=72, fill=255)
BEZ = (np.array(_m.resize((OW, OH), Image.Resampling.LANCZOS), dtype=np.float32) / 255.0)[:, :, None]
_s = Image.new("RGBA", (OW * 2, OH * 2), (0, 0, 0, 0))
ImageDraw.Draw(_s).rounded_rectangle((18, 18, OW * 2 - 18, OH * 2 - 18), radius=72, outline=(28, 35, 44, 220), width=4)
BEZS = np.array(_s.resize((OW, OH), Image.Resampling.LANCZOS), dtype=np.float32)


def finish(canvas, twitch=0, crt=True):
    im = canvas.resize((OW, OH), Image.Resampling.LANCZOS)
    if not crt:
        return np.array(im, dtype=np.uint8)
    bt = np.array(im.filter(ImageFilter.GaussianBlur(3.6 * K)), dtype=np.float32)
    bw = np.array(im.filter(ImageFilter.GaussianBlur(12.0 * K)), dtype=np.float32)
    src = np.array(im, dtype=np.float32)
    if twitch:
        src = np.roll(src, twitch, axis=1)
    r = 0.65 * np.roll(src[:, :, 0], 3, axis=1) + 0.35 * np.roll(src[:, :, 0], 1, axis=1)
    g = 0.80 * src[:, :, 1] + 0.20 * np.roll(src[:, :, 1], 1, axis=1)
    b = 0.68 * np.roll(src[:, :, 2], -3, axis=1) + 0.32 * np.roll(src[:, :, 2], -1, axis=1)
    out = np.stack([r, g, b], axis=2) + bt * 0.24 + bw * 0.085
    out = out * SCAN * VIG
    a = BEZS[:, :, 3:4] / 255.0
    out = out * (1 - a) + BEZS[:, :, :3] * a
    out = out * BEZ
    return np.clip(out, 0, 255).astype(np.uint8)


def frame(t, crt=True):
    idx = 0
    for i, s in enumerate(SHOTS):
        if s["start"] <= t < s["end"]:
            idx = i
            break
    else:
        idx = len(SHOTS) - 1
    s = SHOTS[idx]
    lt = t - s["start"]
    c = Image.new("RGB", (SW, SH), BG)
    d = ImageDraw.Draw(c)
    d = SHOT_FNS[idx](c, d, lt, t) or ImageDraw.Draw(c)
    chrome(d, idx)
    caption(d, t)
    # fade in from black at the head, out at the tail
    a = seg(t, 0.0, 0.35) * (1 - seg(t, DUR - 0.5, DUR))
    f = int(round(t * FPS))
    cuts = {int(round(sh["start"] * FPS)) for sh in SHOTS[1:]}
    tw = int(round(4 * K)) if f in cuts else (-int(round(2 * K)) if (f - 1) in cuts else 0)
    arr = finish(c, tw, crt)
    if a < 1:
        arr = (arr.astype(np.float32) * a).astype(np.uint8)
    return arr


if args.stills:
    os.makedirs(args.stills_dir, exist_ok=True)
    for ts in args.stills.split(","):
        tt = float(ts)
        Image.fromarray(frame(tt, not args.clean)).save(os.path.join(args.stills_dir, "t%05.2f.png" % tt))
    sys.exit(0)

t1 = DUR if args.t_to is None else args.t_to
nf = int(math.ceil((t1 - args.t_from) * FPS))
proc = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pixel_format", "rgb24", "-video_size", f"{OW}x{OH}",
                         "-framerate", str(FPS), "-i", "pipe:0", "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "10",
                         "-pix_fmt", "yuv444p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
                         args.out], stdin=subprocess.PIPE)
for i in range(nf):
    tt = args.t_from + i / FPS
    proc.stdin.write(frame(tt, not args.clean).tobytes())
    if i % 60 == 0:
        print(f"frame {i}/{nf}", flush=True)
proc.stdin.close()
proc.wait()
print("Rendered", args.out, f"{nf} frames, {OW}x{OH}")
