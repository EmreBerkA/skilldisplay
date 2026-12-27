"""Slice strips -> raw RGBA + normals + emissive mask for the Node renderer; also draws the two grounds."""
import json, math, sys, os, numpy as np
from PIL import Image
from art import *
os.makedirs("bin", exist_ok=True); meta = {}
def dump(name, rgba, nrm, w, l, h):
    em = np.zeros(rgba.shape[:2], bool)
    for c in EMIT: em |= (rgba[..., :3] == c).all(-1) & (rgba[..., 3] > 0)
    e = np.zeros_like(rgba); e[em] = 255
    rgba.tofile(f"bin/{name}.rgba"); nrm.tofile(f"bin/{name}.nrm"); e.tofile(f"bin/{name}.emi"); meta[name] = dict(w=w, l=l, h=h)
import props
hs = {n: Image.open(f"sheets/{n}_side.png").height for n in ["tram", *props.P]}
for n, h in hs.items():
    a = np.array(Image.open(f"strips/{n}.png").convert("RGBA")); q = np.array(Image.open(f"strips/{n}_n.png").convert("RGBA"))
    dump(n, a, q, a.shape[1]//h, a.shape[0], h)

def noise(shape, cell, seed):
    r = np.random.default_rng(seed); g = r.random((shape[0]//cell+3, shape[1]//cell+3))
    y, x = np.mgrid[0:shape[0], 0:shape[1]]/cell; yi, xi = y.astype(int), x.astype(int); f = y-yi; k = x-xi; f = f*f*(3-2*f); k = k*k*(3-2*k)
    return (g[yi, xi]*(1-k)+g[yi, xi+1]*k)*(1-f)+(g[yi+1, xi]*(1-k)+g[yi+1, xi+1]*k)*f

def ground(name, hgt, col, H, solid, depthcol=None):
    """height field -> volume. hgt = top slice index per cell, col = its colour"""
    l, w = hgt.shape; hi = np.clip(np.rint(hgt).astype(int), 0, H-1)
    hs_ = np.where(solid, hgt, G if depthcol else hgt).astype(float)
    for _ in range(3): hs_ = (hs_*2+np.roll(hs_, 1, 0)+np.roll(hs_, -1, 0)+np.roll(hs_, 1, 1)+np.roll(hs_, -1, 1))/6
    gy, gx = np.gradient(hs_); nz = np.ones_like(gx); q = np.sqrt(gx**2+gy**2+1)
    N = np.stack([-gx/q, -gy/q, nz/q], -1)
    rgba = np.zeros((l, w*H, 4), np.uint8); nrm = np.zeros((l, w*H, 4), np.uint8); nrm[..., 3] = 255
    yy, xx = np.mgrid[0:l, 0:w]; cx, cy = (w-1)/2, (l-1)/2; r = np.hypot(xx-cx, yy-cy)+1e-6
    out = np.stack([(xx-cx)/r, (yy-cy)/r, np.zeros_like(r)], -1)
    lo = np.full_like(hi, 0)
    nb = np.minimum.reduce([np.roll(hi, 1, 0), np.roll(hi, -1, 0), np.roll(hi, 1, 1), np.roll(hi, -1, 1)])
    sb = solid.copy(); sb[1:] &= solid[:-1]; sb[:-1] &= solid[1:]; sb[:, 1:] &= solid[:, :-1]; sb[:, :-1] &= solid[:, 1:]
    lo = np.where(sb, np.clip(np.minimum(nb, hi)-2, 0, None), 0)
    for _ in range(2):                                     # a rim three cells thick, so no angle samples through it
        e = sb.copy(); e[1:] &= sb[:-1]; e[:-1] &= sb[1:]; e[:, 1:] &= sb[:, :-1]; e[:, :-1] &= sb[:, 1:]; sb = e
    for z in range(H):
        m = solid & (z <= hi) & (z >= np.minimum(lo, hi))
        if depthcol is not None and z < 12: m |= solid & ~sb & (z <= hi)
        sl = rgba[:, z*w:(z+1)*w]; nl = nrm[:, z*w:(z+1)*w]
        c = col.copy()
        if depthcol is not None:
            e = ~sb & (z < hi-1); c[e] = depthcol(z, yy, xx)[e]
        sl[m, :3] = c[m]; sl[m, 3] = 255
        n = np.where((~sb & (z < hi-1))[..., None] if depthcol else np.zeros((l, w, 1), bool), out, N); nl[..., :3] = np.clip((n*.5+.5)*255, 0, 255)
    dump(name, rgba, nrm, w, l, H)

def snowcol(shape, seed):
    a = noise(shape, 37, seed)*.6+noise(shape, 11, seed+1)*.4; r = np.random.default_rng(seed+2).random(shape)
    c = np.zeros((*shape, 3), np.uint8); c[:] = SNOW[3]
    c[a > .56] = SNOW[4]; c[a < .40] = tuple(int(v*.96) for v in SNOW[3]); c[(r > .994)] = SNOW[4]; c[(r < .004)] = SNOW[2]
    return c
G = 12                                  # ground level (top slice) in both scenes
def rails(r, along, h, c, on, seed=0):
    """r = signed distance across the track, along = distance along it; on = mask"""
    bed = on & (np.abs(r) < 17); h[bed] = G-1
    n = np.random.default_rng(seed).random(r.shape)
    c[bed] = SNOW[2]; c[bed & (n < .22)] = SNOW[1]; c[bed & (n > .93)] = STONE[2]
    sl = bed & (np.abs(r) < 15) & (np.mod(along, 11) < 5); h[sl] = G; c[sl] = WOOD[2]; c[sl & (np.mod(along, 11) < 1)] = WOOD[1]; c[sl & (n < .16)] = SNOW[3]
    ra = on & (np.abs(np.abs(r)-11) < 1.3); h[ra] = G+1; c[ra] = STEEL[4]; c[on & (np.abs(np.abs(r)-10) < .8)] = SNOW[2]
    bk = np.exp(-((np.abs(r)-21)/3.6)**2)*(1.6+1.6*noise(r.shape, 17, seed+4)); bank = on & (np.abs(r) >= 17); h[bank] = np.maximum(h[bank], (G+bk)[bank]); c[bank & (bk > 1.2)] = SNOW[4]

# --- the town, a round island ---
D = 453; yy, xx = np.mgrid[0:D, 0:D]-(D-1)/2; r = np.hypot(xx, yy); a = np.arctan2(yy, xx)
R = 222+3*np.sin(a*5+.4)+2*np.sin(a*11); solid = r < R
h = G+1.1*(noise((D, D), 46, 3)-.5)*2; h += np.where(r > 174, 2.6*noise((D, D), 26, 9), 0); c = snowcol((D, D), 21)
# cobbled square round the clock tower and the tree
n = np.random.default_rng(5).random((D, D)); sq = np.hypot(xx*1.0, (yy-12)*.92) < 58+3*np.sin(a*7)
ring = (np.floor(np.hypot(xx, yy-12)/5)); cob = np.mod(np.arctan2(yy-12, xx)*np.maximum(1, ring)*1.25+ring*.5, 1) < .14
c[sq] = STONE[3]; c[sq & (n < .3)] = STONE[2]; c[sq & (cob | (np.mod(np.hypot(xx, yy-12), 5) < 1))] = STONE[1]
sn = noise((D, D), 13, 40); c[sq & (sn > .56)] = SNOW[3]; h[sq] = G-.4
rails(r-150, a*150, h, c, solid & (np.abs(r-150) < 26), 8)
# footprints
def steps(x0, y0, x1, y1, bend=0):
    k = int(math.hypot(x1-x0, y1-y0)/5)
    for i in range(k):
        t = i/k; x = x0+(x1-x0)*t+bend*math.sin(t*3.14); y = y0+(y1-y0)*t; s = 1.6*(-1)**i; q = math.atan2(y1-y0, x1-x0)
        X = int(x-s*math.sin(q)+D/2); Y = int(y+s*math.cos(q)+D/2); c[Y:Y+2, X:X+2] = SNOW[1]
steps(-120, 72, -40, 40, 6); steps(116, -60, 52, 5, -8); steps(-30, 178, 60, 196, 6); steps(100, 62, 45, 40)
def cliff(z, Y, X):
    q = np.zeros((*Y.shape, 3), np.uint8); k = (X*3+Y*5+z*7) % 11
    q[:] = STONE[1] if z < 5 else WOOD[1]; q[k < 3] = STONE[2] if z < 5 else WOOD[2]; q[k == 5] = STONE[0]
    if z >= 9: q[:] = SNOW[2]; q[k < 4] = SNOW[1]
    return q
ground("town", h, c, 19, solid, cliff)

# --- the yard with the turntable ---
Dy, Dx = 420, 420; yy, xx = np.mgrid[0:Dy, 0:Dx]; yy = yy-(Dy-1)/2; xx = xx-(Dx-1)/2; r = np.hypot(xx, yy); a = np.arctan2(yy, xx)
h = G+1.4*(noise((Dy, Dx), 40, 13)-.5)*2+np.clip((r-90)/40, 0, 1)*3*noise((Dy, Dx), 24, 17); c = snowcol((Dy, Dx), 31); all_ = np.ones((Dy, Dx), bool)
for ang in (math.radians(-128), math.radians(-52), math.radians(20), math.radians(158)):
    u = xx*math.cos(ang)+yy*math.sin(ang); v = -xx*math.sin(ang)+yy*math.cos(ang); rails(v, u, h, c, (u > 60) & (np.abs(v) < 25), int(ang*10)+90)
kerb = (r >= 63.5) & (r < 70); h[kerb] = G+1; j = np.mod(a*67/6, 1) < .14; n = np.random.default_rng(4).random(r.shape)
c[kerb] = STONE[3]; c[kerb & (n < .3)] = STONE[2]; c[kerb & j] = STONE[1]; c[kerb & (noise(r.shape, 9, 77) > .55)] = SNOW[4]
pit = r < 63.5; h[pit] = G-7; c[pit] = STONE[0]
ground("yard", h, c, 18, all_)
# turning deck
D = 125; yy, xx = np.mgrid[0:D, 0:D]-(D-1)/2; r = np.hypot(xx, yy); solid = r < 61.5
h = np.full((D, D), G-1.); c = np.zeros((D, D, 3), np.uint8); pl = np.floor((yy+200)/5).astype(int); n = np.random.default_rng(6).random((D, D)); pn = np.random.default_rng(8).random(200)
c[:] = WOOD[2]; c[pn[pl] > .62] = WOOD[3]; c[pn[pl] < .2] = WOOD[1]; c[np.mod(yy+200, 5) < 1] = WOOD[0]; c[(n < .05)] = WOOD[1]
sn = noise((D, D), 12, 55); s_ = (sn > .58) & (np.abs(xx) > 19); c[s_] = SNOW[3]; h[s_] = G
rim = r > 58.5; c[rim] = STEEL[2]; c[rim & (np.mod(a[:D, :D]*0+np.arctan2(yy, xx)*60, 9) < 2)] = BRASS[1]; h[rim] = G
ra = np.abs(np.abs(xx)-11) < 1.3; c[ra & solid] = STEEL[4]; h[ra] = G+1
ground("deck", h, c, 16, solid)

# overhead-wire pole with an arm and a hanging lantern; built here, not carved (an arm hides from no view)
W_, L_, H_ = 5, 36, 70; v = np.zeros((H_, L_, W_, 4), np.uint8)
v[0:66, 30:33, 1:4] = (*STEEL[2], 255); v[0:66, 30:33, 1] = (*STEEL[4], 255); v[0:4, 29:34] = (*STEEL[1], 255); v[62:64, 4:33, 1:4] = (*STEEL[3], 255); v[64, 4:33, 1:4] = (*SNOW[4], 255)
for i in range(10): v[52+i, 30-i:32-i, 2:4] = (*STEEL[3], 255)
v[66:68, 30:33, 1:4] = (*SNOW[4], 255)
rg = np.concatenate(list(v), 1); nn = np.zeros_like(rg); nn[..., :] = (128, 128, 255, 255)
dump("pole", rg, nn, W_, L_, H_)
json.dump(meta, open("bin/meta.json", "w")); print(meta)
for n in ("top", "side", "front", "back"): np.array(Image.open(f"sheets/tram_{n}.png").convert("RGBA")).tofile(f"bin/view_{n}.rgba")
