#!/usr/bin/env python3
"""Writes steel.cube: the one look shared by all four shots (33^3 3D LUT, BT.709 display-referred in and out).
Filmic contrast with a soft toe and shoulder, a slightly lifted matte black, saturation pulled back except
around skin hues, cool teal-steel shadows and warm highlights. Standard library only.
usage: python3 steel_lut.py steel.cube"""
import colorsys, math, sys

N = 33

def curve(y):
    # filmic S around a 0.42 pivot, then a matte toe (black at 0.035) and a soft shoulder (white at 0.955)
    p, k = 0.42, 1.36
    if y < p:
        s = p * (y / p) ** k
    else:
        s = 1 - (1 - p) * ((1 - y) / (1 - p)) ** (k * 0.9)
    return 0.035 + s * (0.955 - 0.035)

def grade(r, g, b):
    y = 0.2126 * r + 0.7152 * g + 0.0722 * b
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    # skin hues (orange, about 15-45 deg) keep more saturation than the rest
    hd = h * 360
    skin = math.exp(-((hd - 28) / 18) ** 2)
    sat = 0.70 + 0.22 * skin
    # rebuild around the new luminance
    ny = curve(y)
    cr, cg, cb = (y + (c - y) * sat for c in (r, g, b))
    sc = ny / y if y > 1e-4 else 0
    cr, cg, cb = cr * sc, cg * sc, cb * sc
    if y <= 1e-4:
        cr = cg = cb = ny
    # split tone: teal-steel shadows, warm highlights
    sh = (1 - ny) ** 2.2
    hi = ny ** 2.4
    cr += -0.040 * sh + 0.036 * hi
    cg += 0.010 * sh + 0.014 * hi
    cb += 0.034 * sh - 0.028 * hi
    return tuple(min(1.0, max(0.0, c)) for c in (cr, cg, cb))

def main(out):
    with open(out, "w") as f:
        f.write('TITLE "steel"\nLUT_3D_SIZE %d\nDOMAIN_MIN 0 0 0\nDOMAIN_MAX 1 1 1\n' % N)
        for bi in range(N):
            for gi in range(N):
                for ri in range(N):
                    f.write("%.6f %.6f %.6f\n" % grade(ri / (N - 1), gi / (N - 1), bi / (N - 1)))

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "steel.cube")
