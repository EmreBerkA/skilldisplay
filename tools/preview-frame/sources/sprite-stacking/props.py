"""The town: every prop is its own four-view sheet, carved by the skill like the tram."""
import sys, math, numpy as np
from art import *
rng = np.random.default_rng(11)

def win(c, u, z, w=8, h=10, lit=True, shutter=None, box=False):
    c.r(u-1, u+w, z-1, z+h, WOOD[1]); c.h_(u-1, u+w, z+h, WOOD[3])
    for j in range(h):
        k = j/(h-1); g = (GLOW[4] if k > .8 else GLOW[3] if k > .45 else GLOW[2] if k > .15 else GLOW[1]) if lit else SLATE[1 if k < .6 else 2]
        c.h_(u, u+w-1, z+j, g)
    c.v(u+w//2, z, z+h-1, WOOD[2]); 
    if h > 6: c.h_(u, u+w-1, z+h//2, WOOD[2])
    if lit: c.p(u, z+h-1, RED[2]); c.p(u+w-1, z+h-1, RED[2]); c.p(u, z+h-2, RED[2]); c.p(u+w-1, z+h-2, RED[2])   # curtains
    c.h_(u-1, u+w, z-1, SNOW[4]); c.p(u+1, z, SNOW[2]); c.p(u+w-2, z, SNOW[2])
    if shutter:
        for a in (u-4, u+w+1):
            c.r(a, a+2, z-1, z+h, shutter[2])
            for q in range(z, z+h, 2): c.h_(a, a+2, q, shutter[1])
            c.v(a, z-1, z+h, shutter[3])
    if box: c.r(u-1, u+w, z-3, z-2, WOOD[2]); [c.p(q, z-1, PINE[3] if q % 2 else BULBS[0]) for q in range(u, u+w)]

def stonebase(c, u0, u1, h=6):
    for z in range(h):
        for u in range(u0, u1+1):
            j = z % 3 == 0 or (u+(z//3)*3) % 6 == 0
            c.p(u, z, STONE[1] if j else STONE[2 if (u*7+z*3) % 5 else 3])
    c.h_(u0, u1, h-1, STONE[4])

def house(L, W, wall, eave, wallramp, timber=True, roof=SLATE, door=RED, storeys=2, chim=True):
    """L along the ridge, W across the gable. Walls sit 3 px inside the eaves."""
    rise = W//2-1; H = eave+rise+(9 if chim else 1); i = 3
    def walls(c, u0, u1, ztop):
        for z in range(5, ztop):
            for u in range(u0, u1+1):
                if c.on(u, z) : continue
                n = (u*13+z*7+u*z) % 23
                c.p(u, z, wallramp[3] if n == 0 else wallramp[1] if n == 5 or z > ztop-3 else wallramp[2])
        stonebase(c, u0, u1)
    s = C(L, H)
    walls(s, i, L-1-i, eave)
    if timber:
        for u in (i, i+1, L-2-i, L-1-i, L//2, L//2+1): s.v(u, 6, eave-1, WOOD[1 if u % 2 else 2])
        s.r(i, L-1-i, eave//2+2, eave//2+3, WOOD[2]); s.h_(i, L-1-i, eave//2+3, WOOD[3])
    for zz in ([9, eave//2+7] if storeys == 2 else [10]):
        for u in (i+6, L//2+6) if L < 60 else (i+6, L//2-4, L-i-15):
            win(s, u, zz, 8, 9 if storeys == 2 else 11, True, door if zz > 12 or storeys == 1 else None)
    # roof, courses of slate under snow
    for k in range(rise+1):
        z = eave+k
        for u in range(L):
            edge = 2 + int(1.6+1.6*math.sin(u*.55)+1.0*math.sin(u*1.7))
            if k < edge: col = roof[1 + (u+k*2) % 2] if (u+(k//2)*3) % 5 else roof[3]
            else: col = SNOW[2] if k == edge else SNOW[4] if (u*5+k*11) % 17 else SNOW[3]
            s.p(u, z, col)
        if k == 0:
            s.h_(0, L-1, z, WOOD[1])
    for u in range(4, L-3, 6): s.v(u, eave-3, eave-1, SNOW[2]); s.p(u, eave-3, SNOW[1])
    s.h_(0, L-1, eave+rise, SNOW[4])
    if chim:
        cu = L-16
        for z in range(eave+rise-3, H-2):
            for u in range(cu, cu+7): s.p(u, z, STONE[1] if (z % 3 == 0 or (u+z//3*2) % 4 == 0) else RED[1])
        s.r(cu, cu+6, H-3, H-2, STONE[3]); s.h_(cu, cu+6, H-1, SNOW[4])
    def gable(front):
        c = C(W, H); m = (W-1)/2
        for k in range(rise+1):
            half = m - k*(m-1)/rise
            for x in range(W):
                if abs(x-m) <= half+.01:
                    e = half-abs(x-m)
                    col = SNOW[4] if e < 1.2 else SNOW[2] if e < 2.2 else WOOD[2] if e < 4 else WOOD[1] if e < 5 else (wallramp[2] if (x*13+k*7) % 23 else wallramp[3])
                    c.p(x, eave+k, col)
        walls(c, i, W-1-i, eave+1)
        if timber:
            for u in (i, i+1, W-2-i, W-1-i): c.v(u, 6, eave, WOOD[1 if u % 2 else 2])
            c.r(i, W-1-i, eave, eave+1, WOOD[2]); c.h_(i, W-1-i, eave+1, WOOD[3])
            c.r(i, W-1-i, eave//2+2, eave//2+3, WOOD[2])
        win(c, W//2-3, eave+5, 6, 7, True)
        if front:
            d = W//2-5
            c.r(d-1, d+10, 4, 21, WOOD[1]); c.r(d, d+9, 4, 19, door[2]); c.v(d+4, 4, 19, door[1]); c.v(d, 4, 19, door[3])
            c.r(d+1, d+8, 14, 18, GLOW[2]); c.h_(d+1, d+8, 18, GLOW[3]); c.v(d+4, 14, 18, door[1]); c.p(d+8, 11, BRASS[3])
            c.r(d-1, d+10, 2, 3, STONE[4]); c.h_(d-1, d+10, 21, SNOW[4]); c.r(d+3, d+6, 23, 25, LAMP)
            if storeys == 2 and eave > 34:
                for u in (i+5, W-i-12): win(c, u, eave//2+6, 7, 8, True, None)
            for u in (i+3, W-i-9):
                if W > 42: win(c, u, 9, 6, 9, True)
        else:
            for u in (i+6, W-i-14):
                win(c, u, 9, 8, 9, True)
                if storeys == 2: win(c, u, eave//2+7, 8, 8, u > W//2)
        if chim:
            a = W//2-3
            for z in range(eave+rise-3, H-2):
                for x in range(a, a+7): c.p(x, z, STONE[1] if (z % 3 == 0 or (x+z//3*2) % 4 == 0) else RED[1])
            c.r(a, a+6, H-3, H-2, STONE[3]); c.h_(a, a+6, H-1, SNOW[4])
        return c.a
    t = C(L, W); m = (W-1)/2
    for x in range(W):
        for u in range(L):
            q = abs(x-m); k = m-q
            edge = 2 + int(1.6+1.6*math.sin(u*.55)+1.0*math.sin(u*1.7))
            col = (roof[1+(u % 2)] if (u+int(k)//2*3) % 5 else roof[3]) if k < edge else SNOW[2] if k < edge+1 else SNOW[4] if q < 1.6 or (u*5+int(k)*11) % 17 else SNOW[3]
            t.p(u, x, col)
    if chim:
        cu = L-16; a = W//2-3
        t.r(cu, cu+6, a, a+6, SNOW[3]); t.r(cu+2, cu+4, a+2, a+4, STEEL[0])
    return np.rot90(t.a, 1).copy(), s.a, gable(True), gable(False)

def tower():
    W = 30; H = 104; b = 62
    def face(front):
        c = C(W, H)
        for z in range(0, b):
            for x in range(3, 27):
                j = z % 5 == 0 or (x+(z//5)*4) % 8 == 0
                c.p(x, z, STONE[1] if j else STONE[2 if (x*7+z*3) % 9 else 3])
        for z in range(0, b, 5):
            for x in (3, 4, 5, 24, 25, 26): c.p(x, z+1, STONE[4]); c.p(x, z+2, STONE[3])
        c.r(1, 28, 0, 5, STONE[1]); c.h_(1, 28, 5, SNOW[3])
        c.r(2, 27, 36, 38, STONE[3]); c.h_(2, 27, 38, SNOW[4])
        for z in (14, 25): win(c, 13, z, 4, 7, True)
        if front: c.r(10, 19, 1, 14, WOOD[1]); c.r(11, 18, 1, 13, WOOD[2]); c.v(14, 1, 13, WOOD[0]); c.r(12, 17, 10, 12, GLOW[2])
        # the clock
        for z in range(40, 60):
            for x in range(5, 25):
                d = math.hypot(x-14.5, z-49.5)
                if d < 9.4: c.p(x, z, BRASS[1] if d > 8.4 else BRASS[3] if d > 7.5 else LAMP)
        for a in range(12):
            q = a*math.pi/6; c.p(round(14.5+6.2*math.sin(q)), round(49.5+6.2*math.cos(q)), WOOD[1])
        for k in range(0, 5): c.p(14, 50+k, WOOD[0]); c.p(15, 50+k, WOOD[0])
        for k in range(0, 4): c.p(15+k, 49-k//2, WOOD[0])
        c.r(1, 28, b-2, b, WOOD[2]); c.h_(1, 28, b, WOOD[3])
        # steep cap
        for k in range(0, 34):
            half = 14.5*(1-k/34)**1.15+.8
            for x in range(W):
                if abs(x-14.5) <= half:
                    e = half-abs(x-14.5)
                    c.p(x, b+1+k, PINE[1+(k//2+x//2) % 2] if k % 7 < 3 + (x*5 % 3) else SNOW[4] if (x+k) % 9 else SNOW[3])
        c.r(14, 15, b+34, H-1, BRASS[2]); c.r(13, 16, b+36, b+37, BRASS[3])
        return c.a
    t = C(W, W)
    for y in range(W):
        for x in range(W):
            q = max(abs(x-14.5), abs(y-14.5)); k = 34*(1-(max(0, q-.8)/14.5)**(1/1.15)) if q > .8 else 34
            t.p(x, y, PINE[2] if int(k) % 7 < 3 + ((x+y)*5 % 3) else SNOW[4])
    t.r(13, 16, 13, 16, BRASS[2])
    return t.a, face(False), face(True), face(False)

def pine(R, H, lights=False, seed=0):
    r = np.random.default_rng(seed); D = 2*R+1; tiers = max(3, H//12); t0 = 5; span = (H-t0)/tiers
    prof = []
    for z in range(H):
        if z < t0: prof.append(2); continue
        k = (z-t0)/span; i = int(k); f = k-i
        base = R*(1-i/tiers*.86); prof.append(max(1, base*(1-f*.62)))
    def face(s):
        c = C(D, H); rr = np.random.default_rng(seed+s)
        for z in range(H):
            h = prof[z]; k = (z-t0)/span; f = k-int(k)
            for x in range(D):
                q = abs(x-R)
                if q > h+.2: continue
                if z < t0: c.p(x, z, WOOD[1 if x != R else 2]); continue
                n = rr.random()
                if f < .16: col = PINE[0] if n < .6 else PINE[1]
                elif f < .55: col = PINE[1] if n < .3 else PINE[2] if n < .85 else PINE[3]
                else: col = SNOW[4] if n < .62 else SNOW[3] if n < .82 else SNOW[2] if n < .92 else PINE[3]
                c.p(x, z, col)
            if lights and z >= t0 and .22 < f < .5:
                for x in range(D):
                    if abs(x-R) <= h and (x*3+z*5+s*2) % 13 == 0: c.p(x, z, BULBS[(x+z) % 4])
        if lights: 
            for z, w in ((H-1, 0), (H-2, 1), (H-3, 2), (H-4, 1), (H-5, 1)): c.r(R-w, R+w, z, z, LAMP)
        return c.a
    t = C(D, D)
    for y in range(D):
        for x in range(D):
            q = math.hypot(x-R, y-R)
            if q <= R+.3:
                n = r.random()
                t.p(x, y, SNOW[4] if n < .6 else SNOW[3] if n < .78 else PINE[3] if n < .9 else PINE[2])
    if lights: t.r(R-1, R+1, R-1, R+1, LAMP)
    return t.a, face(1), face(2), face(3)

def lamp():
    W = 9; H = 30
    c = C(W, H)
    c.r(2, 6, 0, 2, STEEL[1]); c.h_(2, 6, 2, STEEL[3]); c.r(3, 5, 3, 19, STEEL[2]); c.v(3, 3, 19, STEEL[4]); c.r(2, 6, 18, 19, STEEL[3])
    c.r(1, 7, 20, 26, LAMP); c.v(1, 20, 26, STEEL[1]); c.v(7, 20, 26, STEEL[1]); c.v(4, 20, 26, GLOW[4]); c.h_(1, 7, 20, GLOW[2])
    c.r(0, 8, 27, 27, STEEL[1]); c.r(0, 8, 28, 28, SNOW[4]); c.r(2, 6, 29, 29, SNOW[4])
    t = C(W, W); t.r(0, 8, 0, 8, SNOW[4]); t.r(0, 8, 0, 0, SNOW[2])
    return t.a, c.a, c.a, c.a

def snowman():
    W = 15; H = 25
    def f(front, side=False):
        c = C(W, H)
        for cz, R in ((6, 6.8), (15, 4.8)):
            for z in range(H):
                for x in range(W):
                    if math.hypot(x-7, z-cz) <= R: c.p(x, z, SNOW[4] if x+z-cz > 4 else SNOW[2] if z-cz < -R*.5 else SNOW[3])
        c.r(3, 11, 11, 12, RED[2]); c.h_(3, 11, 12, RED[3])
        c.r(3, 11, 19, 19, STEEL[1]); c.r(5, 9, 20, 24, STEEL[1]); c.h_(5, 9, 20, RED[2])
        if front:
            c.p(5, 16, STEEL[0]); c.p(9, 16, STEEL[0]); c.r(7, 8, 14, 15, YEL[1])
            for z in (3, 6, 9): c.p(7, z, STEEL[0])
            c.r(9, 10, 6, 10, RED[2])
        return c.a
    t = C(W, W)
    for y in range(W):
        for x in range(W):
            if math.hypot(x-7, y-7) <= 7.3: t.p(x, y, SNOW[4])
    t.r(5, 9, 5, 9, STEEL[2]); 
    return t.a, f(False), f(True), f(False)

OCHRE = [hx(c) for c in ("6b3a30", "a8673a", "d49a4e", "ebbd72", "f7dc9c")]
ROSE = [hx(c) for c in ("5c2c3e", "93495062"[:6], "c2706a", "db9488", "efc0ac")]
TEAL = [hx(c) for c in ("173443", "24545f", "39797c", "5c9f98", "96c9b8")]
P = {
 "inn":    (lambda: house(66, 48, 0, 42, CREAM, True, SLATE, RED), []),
 "house1": (lambda: house(50, 40, 0, 36, ROSE, False, SLATE, TEAL), []),
 "house2": (lambda: house(46, 36, 0, 24, TEAL, False, RED, OCHRE, 1), []),
 "house3": (lambda: house(54, 42, 0, 38, OCHRE, True, SLATE, PINE), []),
 "tower":  (tower, []),
 "bigtree": (lambda: pine(21, 74, True, 5), ["--round"]),
 "pine1":  (lambda: pine(14, 50, False, 1), ["--round"]),
 "pine2":  (lambda: pine(11, 38, False, 2), ["--round"]),
 "pine3":  (lambda: pine(16, 60, False, 3), ["--round"]),
 "lamp":   (lamp, []),
 "snowman": (snowman, ["--round"]),
}
if __name__ == "__main__":
    import subprocess
    from concurrent.futures import ThreadPoolExecutor
    sk = sys.argv[1]
    def one(kv):                       # four carves at a time, one per core
        n, (f, extra) = kv
        h = sheet(f"sheets/{n}.png", *f())
        r = subprocess.run([sys.executable, f"{sk}/views_to_slices.py", f"sheets/{n}.png", f"strips/{n}.png", "--slices", str(h), "--order", "reading",
            "--top-nose", "down", "--colours", "0", "--shade", "0", "--preview", f"check/{n}.png", "--normals", f"strips/{n}_n.png", *extra], capture_output=True, text=True)
        print(n, r.stdout.splitlines()[0] if r.stdout else r.stderr[-400:], [l for l in r.stdout.splitlines() if "warning" in l][:2])
    list(ThreadPoolExecutor(4).map(one, P.items()))
