"""The snowplough tram: four flat views, drawn pixel by pixel. No image tool, no photo, no brand."""
import sys, math, numpy as np
from art import *
L, W, H = 106, 34, 60
BF, BB = 12, 105           # body front / back along the length (u, front at 0)
rng = np.random.default_rng(7)

def pane(c, u0, u1, z0, z1, who=None, lit=True):
    """a lit window: hot at the top where the lamp is, frost in the corners, a figure inside"""
    n = z1-z0
    for z in range(z0, z1+1):
        k = (z-z0)/max(1, n)
        g = GLOW[4] if k > .82 else GLOW[3] if k > .5 else GLOW[2] if k > .2 else GLOW[1]
        c.h_(u0, u1, z, g)
    if who:                      # passenger: head and shoulders, seat back
        x = u0+who
        coat = (SLATE[1], PINE[1], RED[0])[u0 % 3]
        c.r(x, x+2, z0+3, z0+4, WOOD[3]); c.r(x-1, x+3, z0, z0+2, coat); c.r(x, x+2, z0+5, z0+5, coat)
    c.p(u0, z0, SNOW[2]); c.p(u1, z0, SNOW[2]); c.p(u0+1, z0, SNOW[1]); c.p(u0, z0+1, SNOW[1])
    c.p(u1-1, z1-1, LAMP); c.p(u1-2, z1-2, GLOW[4])

def wheel(c, x, r=4):
    for z in range(0, 2*r+1):
        for u in range(x-r, x+r+1):
            d = math.hypot(u-x, z-r)
            if d <= r+.3:
                c.p(u, z, STEEL[1] if d > r-.9 else STEEL[3] if d > r-1.9 else STEEL[2])
    c.p(x, r, BRASS[2]); c.p(x-1, r+1, STEEL[4]); c.p(x-2, r+2, STEEL[4])

def side():
    c = C(L, H)
    # running gear
    for b in (28, 84):
        wheel(c, b-8); wheel(c, b+8)
        c.r(b-13, b+13, 6, 8, STEEL[1]); c.h_(b-13, b+13, 8, STEEL[3])
        c.r(b-3, b+3, 3, 7, STEEL[2])
        for z in (3, 5): c.h_(b-3, b+3, z, STEEL[4])      # leaf springs
        c.p(b-8, 7, BRASS[2]); c.p(b+8, 7, BRASS[2])
    c.r(44, 68, 5, 8, STEEL[1]); c.h_(45, 67, 7, STEEL[2])     # battery box between the bogies
    for u in (48, 54, 60, 66): c.v(u, 5, 7, STEEL[0]); c.p(u+1, 7, STEEL[3])
    # body
    c.r(BF, BB, 9, 10, STEEL[1]); c.h_(BF, BB, 10, STEEL[2])
    ramp = {11: RED[0], 12: RED[1], 13: RED[1]}
    for z in range(11, 21): c.h_(BF, BB, z, ramp.get(z, RED[2]))
    c.h_(BF, BB, 19, RED[3]); c.h_(BF, BB, 20, RED[4])
    c.h_(BF, BB, 21, BRASS[2]); c.h_(BF, BB, 22, BRASS[1])
    for u in range(BF+3, BB, 9):                         # framed lower panels with a gilt line
        c.v(u, 12, 19, RED[1]); c.v(u+1, 12, 19, RED[3])
        c.h_(u+3, u+7, 13, BRASS[1]); c.h_(u+3, u+7, 18, BRASS[2]); c.v(u+3, 13, 18, BRASS[1]); c.v(u+7, 13, 18, BRASS[1])
    c.r(BF, BB, 23, 36, CREAM[2])
    c.h_(BF, BB, 23, CREAM[1]); c.h_(BF, BB, 35, CREAM[3]); c.h_(BF, BB, 36, RED[2]); c.h_(BF, BB, 37, BRASS[2])
    # windows
    who = {26: 3, 48: 2, 59: 4, 70: 3}
    for u in (15, 26, 48, 59, 70, 81):
        c.r(u-1, u+9, 24, 35, WOOD[2]); c.h_(u-1, u+9, 35, WOOD[3]); c.v(u+9, 24, 34, WOOD[1])
        pane(c, u, u+8, 25, 34, who.get(u))
        c.h_(u, u+8, 31, WOOD[2]); c.v(u+4, 32, 34, WOOD[2])         # top light
        c.h_(u-1, u+9, 24, SNOW[3]); c.p(u+2, 24, SNOW[4]); c.p(u+6, 24, SNOW[2])   # snow on the sill
    # folding doors, full height
    for u in (37, 92):
        c.r(u-1, u+9, 9, 35, WOOD[1]); c.r(u, u+8, 11, 34, WOOD[2]); c.h_(u, u+8, 34, WOOD[3])
        for a in (u+1, u+5):
            pane(c, a, a+2, 22, 33); c.r(a, a+2, 13, 19, WOOD[3]); c.r(a+1, a+2, 13, 18, WOOD[2]); c.h_(a, a+2, 20, WOOD[1])
        c.v(u+4, 11, 34, WOOD[0]); c.v(u-1, 15, 24, BRASS[3]); c.v(u+9, 15, 24, BRASS[3])
        c.r(u-1, u+9, 6, 8, STEEL[2]); c.h_(u-1, u+9, 8, STEEL[4])     # step
    # fleet number
    c.art(29, 17, ["###", "..#", ".#.", ".#."], {"#": BRASS[3]})
    # roof edge: snow lip and icicles
    c.r(BF, BB, 38, 39, SLATE[2]); c.h_(BF, BB, 38, SLATE[1])
    lip = [0,1,2,2,3,2,1,1,2,3,3,2,1,0,0,1,2,3,2,2,1]
    for u in range(BF, BB+1):
        n = lip[(u*1) % len(lip)]
        c.v(u, 40-min(2, n), 41, SNOW[3]); c.p(u, 40-min(2, n), SNOW[1]); c.p(u, 41, SNOW[4])
        if u % 7 in (2,) and 16 < u < 102: c.v(u, 36, 38, SNOW[2]); c.p(u, 35, SNOW[1])
    c.r(BF+3, BB-3, 42, 42, SNOW[4])
    # clerestory with its row of small lights
    c.r(24, 94, 43, 47, WOOD[2]); c.h_(24, 94, 43, SNOW[2])
    for u in range(27, 91, 7): c.r(u, u+4, 44, 46, GLOW[2]); c.h_(u, u+4, 46, GLOW[3]); c.p(u+4, 44, GLOW[1])
    c.h_(24, 94, 47, SNOW[3]); c.h_(26, 92, 48, SNOW[4])
    # bow collector
    for z in range(48, 60):
        u = round(66-(z-48)*.9); c.h_(u-1, u+1, z, STEEL[3]); c.p(u-1, z, STEEL[4])
    c.r(54, 56, 58, 59, BRASS[2])
    c.r(63, 70, 48, 49, STEEL[2])
    # plough: a leaning blade with hazard chevrons, snow riding on it
    for z in range(0, 17):
        u0 = round((16-z)*.18 if z > 3 else 0)
        for u in range(u0, 20):
            c.p(u, z, YEL[2] if ((u+z)//4) % 2 else STEEL[1])
        c.p(u0, z, STEEL[4])
    c.h_(0, 19, 0, STEEL[4]); c.h_(0, 19, 1, STEEL[3])
    c.h_(1, 19, 15, STEEL[3]); c.h_(1, 19, 16, STEEL[4])
    for u in range(1, 12): c.p(u, 17, SNOW[4 if u % 3 else 3])
    for u in range(2, 9): c.p(u, 18, SNOW[4])
    c.r(12, 19, 17, 20, RED[2]); c.h_(12, 19, 20, RED[4]); c.h_(12, 19, 21, BRASS[2])
    # tail lamp
    c.r(104, 105, 14, 16, TAIL)
    return c.a

ARCH = {38: 17, 39: 17, 40: 17, 41: 15, 42: 12, 43: 9, 44: 9, 45: 9, 46: 9, 47: 9, 48: 6}
def end(front=True):
    c = C(W, H); m = lambda x: W-1-x
    def sym(u0, u1, z0, z1, col): c.r(u0, u1, z0, z1, col); c.r(m(u1), m(u0), z0, z1, col)
    # wheels and frame
    sym(4, 8, 0, 8, STEEL[1]); sym(5, 6, 1, 7, STEEL[3]); c.r(3, 30, 6, 8, STEEL[1]); c.h_(3, 30, 8, STEEL[3])
    c.r(1, 32, 9, 10, STEEL[1])
    c.r(1, 32, 11, 20, RED[2]); c.r(1, 32, 11, 12, RED[0]); c.h_(1, 32, 13, RED[1]); c.h_(1, 32, 19, RED[3]); c.h_(1, 32, 20, RED[4])
    c.h_(1, 32, 21, BRASS[2]); c.h_(1, 32, 22, BRASS[1])
    c.r(1, 32, 23, 36, CREAM[2]); c.h_(1, 32, 23, CREAM[1]); c.h_(1, 32, 35, CREAM[3]); c.h_(1, 32, 36, RED[2]); c.h_(1, 32, 37, BRASS[2])
    for u in (1, 7, 26, 32): c.v(u, 11, 36, None)
    # three-light windscreen
    for u0, u1 in ((2, 8), (11, 22), (25, 31)):
        c.r(u0-1, u1+1, 24, 35, WOOD[2]); c.h_(u0-1, u1+1, 35, WOOD[3]); pane(c, u0, u1, 25, 34)
        c.h_(u0, u1, 24, SNOW[3])
    if front:
        c.r(14, 19, 25, 27, SLATE[0]); c.r(15, 18, 28, 30, CREAM[1]); c.r(14, 19, 31, 31, SLATE[0]); c.r(15, 18, 32, 32, SLATE[1])   # driver in a cap
        c.v(9, 11, 36, WOOD[3]); c.v(24, 11, 36, WOOD[3])
        # headlamp in a brass ring
        for z in range(11, 21):
            for x in range(11, 23):
                d = math.hypot(x-16.5, z-15.5)
                if d < 5.2: c.p(x, z, BRASS[1] if d > 4.4 else BRASS[3] if d > 3.5 else LAMP)
        c.r(4, 6, 14, 16, SIGN); c.r(27, 29, 14, 16, SIGN)
    else:
        c.v(16, 11, 35, WOOD[1]); c.v(17, 11, 35, WOOD[1])
        for x in (4, 27): c.r(x-1, x+3, 13, 17, STEEL[1]); c.r(x, x+2, 14, 16, TAIL); c.p(x+1, 16, GLOW[4])
        c.art(13, 19, ["###..###", "..#....#", ".#....#.", ".#....#."], {"#": BRASS[3]})
        c.r(12, 21, 9, 10, STEEL[3]); c.r(15, 18, 7, 10, STEEL[4])
    # route board
    # arched roof with snow
    for z, h in ARCH.items():
        for x in range(17-h, 17+h):
            c.p(x, z, SLATE[1] if z == 38 else SLATE[2] if z < 40 else SNOW[3] if z < 43 else WOOD[2])
    for x in range(0, W):
        n = [1, 2, 2, 1, 0, 0, 1, 2, 1, 1, 0][x % 11]
        c.v(x, 40-n, 40, SNOW[3]); c.p(x, 40-n, SNOW[1])
    c.h_(2, 31, 41, SNOW[4]); c.h_(5, 28, 42, SNOW[4])
    c.r(10, 23, 44, 46, GLOW[2]); c.h_(10, 23, 46, GLOW[3])
    for x in (13, 20): c.v(x, 44, 46, WOOD[2])
    c.v(8, 43, 47, WOOD[1]); c.v(25, 43, 47, WOOD[1])
    c.h_(8, 25, 47, SNOW[3]); c.h_(11, 22, 48, SNOW[4])
    if front:
        c.r(9, 24, 36, 40, STEEL[0]); c.r(10, 23, 37, 39, SIGN)
        for x in (12, 13, 15, 17, 18, 20, 21): c.p(x, 38, STEEL[0])
        c.h_(9, 24, 41, SNOW[4])
    # bow collector: two canted arms and a contact bar
    for z in range(48, 60):
        x = round(12-(z-48)*.62); c.r(x, x+1, z, z, STEEL[3]); c.r(m(x+1), m(x), z, z, STEEL[3])
        if z == 53: c.h_(x, m(x), z, STEEL[2]); 
    c.h_(4, 29, 58, BRASS[2]); c.h_(3, 30, 59, BRASS[3])
    c.r(11, 22, 48, 49, STEEL[2])
    if front:
        for z in range(0, 17):
            for x in range(0, W):
                q = abs(x-16.5)
                c.p(x, z, YEL[2] if (int(q+(16-z))//4) % 2 else STEEL[1])
        c.h_(0, 33, 0, STEEL[4]); c.h_(0, 33, 1, STEEL[3]); c.h_(0, 33, 14, STEEL[2]); c.h_(0, 33, 15, STEEL[4])
        c.v(16, 1, 15, STEEL[4]); c.v(17, 1, 15, STEEL[3])
        # the lamp sits above the blade
        c.r(0, 33, 16, 16, SNOW[4]); c.r(5, 28, 17, 17, SNOW[4]); c.r(10, 23, 18, 18, SNOW[3])
        for z in range(17, 27):
            for x in range(10, 24):
                d = math.hypot(x-16.5, z-21.5)
                if d < 5.3: c.p(x, z, BRASS[1] if d > 4.5 else BRASS[3] if d > 3.6 else LAMP)
    return c.a

def top():
    c = C(L, W)             # drawn lengthwise (front at u=0), turned at the end
    for x in range(W):
        q = abs(x-16.5)
        for u in range(L):
            if u < q*1.06: continue                       # V of the plough, chamfered nose
            if u > 105-max(0, q-12)*1.0: continue            # rounded tail
            if u < BF: col = STEEL[4] if u < q*1.06+1.5 else SNOW[4] if (u*3+x) % 7 else SNOW[3]
            else:
                col = SNOW[3] if 1 < q < 15.5 else SLATE[3]
                if q > 15.5: col = SNOW[2] if (u//5) % 3 else SLATE[3]
                elif q > 12: col = SNOW[3] if (u+int(q)) % 9 else SNOW[2]
                if 8 <= q < 10 and 22 < u < 96: col = SNOW[1]     # shade beside the clerestory
                if q < 9 and 23 < u < 95: col = SNOW[4] if q < 7 else SNOW[3]
            c.p(u, x, col)
    # windswept bare patches of roof, planked
    for (a, b, x0, x1) in ((30, 41, 3, 6), (56, 64, 27, 31), (74, 90, 2, 5), (84, 93, 27, 30), (44, 50, 12, 19), (78, 86, 13, 21), (30, 35, 14, 20)):
        for u in range(a, b):
            for x in range(x0, x1+1):
                if (u in (a, b-1)) and x in (x0, x1): continue
                c.p(u, x, SLATE[2] if (u % 4) else SLATE[1])
            c.p(u, x1+0, SLATE[3])
    for u in (38, 70, 90):                               # ventilators
        c.r(u-2, u+2, 15, 18, STEEL[2]); c.r(u-1, u+1, 16, 17, SNOW[4]); c.h_(u-2, u+2, 18, STEEL[4])
    c.r(62, 70, 11, 22, STEEL[2]); c.h_(62, 70, 22, STEEL[4])
    c.r(54, 56, 3, 30, BRASS[2]); c.v(54, 3, 30, BRASS[3])
    return np.rot90(c.a, 1).copy()                       # front pointing down

if __name__ == "__main__":
    h = sheet(sys.argv[1], top(), side(), end(True), end(False)); print(h)
