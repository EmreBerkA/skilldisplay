"""The duel, as plain geometry: one knight, one dragon, one ruin. Every look gets the same model and pose; `lod` is the only knob here.
scene(t, lod) -> list of parts (verts Nx3, faces, colour name, uv, smooth)"""
import math, numpy as np
rs = np.random.RandomState(7); V = lambda *a: np.array(a, float); cl = lambda x: min(1., max(0., x)); sm = lambda a, b, t: (lambda x: x*x*x*(x*(6*x-15)+10))(cl((t-a)/(b-a))); mix = lambda a, b, k: a+(b-a)*k
nrm = lambda v: v/(np.linalg.norm(v)+1e-9)
def spline(P, n):
    P = [np.asarray(p, float) for p in P]; o = []
    for i in range(n+1): t = i/n*(len(P)-1); k = min(int(t), len(P)-2); u = t-k; a, b, c, d = P[max(0, k-1)], P[k], P[k+1], P[min(len(P)-1, k+2)]; o.append(.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
    return np.array(o)
class Kit:
    def __init__(s, lod): s.lod, s.parts = lod, []; s.seg = {0: 6, 1: 14, 2: 28}[lod]; s.sub = {0: .34, 1: .8, 2: 1.5}[lod]
    def add(s, v, f, col, uv=None, smooth=True): s.parts.append((np.asarray(v, float), f, col, uv if uv is not None else np.asarray(v, float)[:, [0, 2]]*.5, smooth and s.lod > 0))
    def tube(s, P, R, col, n=None, flat=1., up=V(0, 0, 1), seg=None, cap=True):
        n = max(2, int((n or 12)*s.sub)); seg = seg or s.seg; C = spline(P, n); r = np.interp(np.linspace(0, 1, n+1), np.linspace(0, 1, len(R)), R); v, uv, f = [], [], []
        for i in range(n+1):
            d = nrm(C[min(i+1, n)]-C[max(i-1, 0)]); a = nrm(np.cross(up, d)) if abs(d@up) < .97 else nrm(np.cross(V(0, 1, 0), d)); b = np.cross(d, a)
            for j in range(seg+1): q = 2*math.pi*j/seg; v.append(C[i]+(a*math.cos(q)+b*math.sin(q)*flat)*r[i]); uv.append((i/n*len(P)*.8, j/seg*2))
        for i in range(n):
            for j in range(seg): k = i*(seg+1)+j; f.append((k, k+1, k+seg+2, k+seg+1))
        if cap: f += [tuple(range(seg-1, -1, -1)), tuple(n*(seg+1)+j for j in range(seg))]
        s.add(v, f, col, np.array(uv)); return C, r
    def ball(s, c, r, col, M=np.eye(3)):
        m = max(4, s.seg); n = max(3, s.seg//2+1); v, uv, f = [], [], []
        for i in range(n+1):
            for j in range(m+1): a, b = math.pi*i/n, 2*math.pi*j/m; v.append(c+M@(np.asarray(r)*V(math.sin(a)*math.cos(b), math.sin(a)*math.sin(b), math.cos(a)))); uv.append((j/m*2, i/n))
        for i in range(n):
            for j in range(m): k = i*(m+1)+j; f.append((k, k+m+1, k+m+2, k+1))
        s.add(v, f, col, np.array(uv))
    def box(s, c, h, col, M=np.eye(3)):
        v = [np.asarray(c)+M@(np.asarray(h)*V(x, y, z)) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]; q = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]; vv, f, uv = [], [], []
        for a in q: f.append(tuple(len(vv)+i for i in range(4))); vv += [v[i] for i in a]; uv += [(0, 0), (1, 0), (1, 1), (0, 1)]
        s.add(vv, f, col, np.array(uv), False)
    def poly(s, P, col, th=.03, n=V(0, 1, 0)): P = np.asarray(P, float); m = len(P); v = np.concatenate([P-n*th, P+n*th]); f = [tuple(range(m)), tuple(range(2*m-1, m-1, -1))]+[(i, i+m, (i+1) % m+m, (i+1) % m) for i in range(m)]; s.add(v, f, col, None, False)
def frame(d, up=V(0, 0, 1)): d = nrm(d); a = nrm(np.cross(up, d)); return np.stack([d, a, np.cross(d, a)], 1)     # columns: forward, left, up
def ik(a, b, L1, L2, bend):                                          # the joint between two bones
    d = b-a; L = min(np.linalg.norm(d), (L1+L2)*.999); d = nrm(d); x = (L1*L1-L2*L2+L*L)/(2*L); h = math.sqrt(max(0, L1*L1-x*x)); p = nrm(bend-d*(bend@d)); return a+d*x+p*h, a+d*L

def sword(k, hilt, d, side=V(0, 1, 0), s=1.):
    d = nrm(d); a = nrm(np.cross(d, side)); n = np.cross(a, d); L = 1.55*s; w = .075*s
    k.poly([hilt+d*.16*s-a*w, hilt+d*(L*.86)-a*w*.8, hilt+d*L, hilt+d*(L*.86)+a*w*.8, hilt+d*.16*s+a*w], 'blade', .022*s, n); k.box(hilt+d*.15*s, (.035*s, .22*s, .04*s), 'gold', np.stack([d, a, n], 1)); k.tube([hilt-d*.14*s, hilt+d*.13*s], [.035*s, .035*s], 'leather', 2, seg=min(8, k.seg)); k.ball(hilt-d*.17*s, (.06*s,)*3, 'gold')

# ---------------------------------------------------------------- the poses: what everybody does at second t
def poses(t):
    p = {}
    # A 0-4.1 console: he sneaks in, the eye opens, he runs and swings. B 4.1-8.2 blocks: it did nothing; fire. C 8.2-12.4 comic: the sword has a new owner
    walk = mix(-7.6, -4.7, sm(0, 1.7, t)); run = sm(2.5, 3.7, t); p['kx'] = mix(walk, -1.0, run) if t < 4.1 else mix(-1.0, -3.4, sm(4.35, 4.9, t))-.5*sm(5.4, 7.6, t) if t < 8.2 else -3.2
    p['ph'] = (walk+7.6)*2.6 if t < 2.5 else run*3*math.pi+2.9*2.6; p['mv'] = (1 if .1 < t < 1.6 else 0)*.7+(1. if 2.5 < t < 3.7 else 0) if t < 4.1 else 0; p['jump'] = .9*math.sin(math.pi*cl((t-3.3)/.8)) if t < 4.1 else .35*math.sin(math.pi*cl((t-4.35)/.5)) if t < 8.2 else 0
    up = sm(2.0, 2.6, t); hit = sm(3.75, 4.05, t); p['sw'] = mix(mix(-.5, 1.9, up), .15, hit) if t < 4.1 else mix(.15, 1.0, sm(4.35, 4.9, t))-1.1*sm(5.2, 5.6, t); p['guard'] = 0 if t < 4.1 else sm(5.0, 5.5, t) if t < 8.2 else 0; p['armed'] = t < 8.2
    wake = sm(1.7, 2.6, t); rear = sm(4.3, 5.3, t); p['wake'] = wake; p['eye'] = sm(1.55, 1.75, t); p['breath'] = .06*math.sin(t*2.2)
    H0, H1, H2, H3 = V(1.0, -1.1, .75), V(.9, -.7, 3.5), V(1.4, -.3, 5.3), V(.4, -1.3, 3.15); D0, D1, D2, D3 = V(-1, -.25, -.05), V(-1, -.2, -.45), V(-1, -.12, -.62), V(-1, -.62, -.10)
    if t < 4.1: p['H'], p['D'] = mix(H0, H1, wake), mix(D0, D1, wake)
    elif t < 8.2: b = sm(5.3, 5.6, t); p['H'], p['D'] = mix(H1, H2, rear)+b*V(-.9, -.2, -.9), mix(D1, D2, rear)+b*V(0, 0, .10)
    else: q = .10*math.sin(t*5.6)*sm(8.9, 9.2, t); p['H'], p['D'] = H3+V(0, 0, .06*math.sin(t*2)), D3+V(0, q*.5, q)
    fire = sm(5.55, 5.7, t)*(1-sm(7.7, 8.0, t)) if 4.1 <= t < 8.2 else 0; p['fire'] = fire; p['jaw'] = .10+.10*wake+.25*rear*(t >= 4.1)+.75*fire if t < 8.2 else .52+.08*math.sin(t*5.6)
    p['wing'] = .05+.15*wake if t < 4.1 else mix(.2, 1., rear)+.05*math.sin(t*5) if t < 8.2 else .16; p['pick'] = t >= 8.2
    return p
HEAD = {}
def dragon(k, p, t):
    c = V(5.0, 1.1, 1.75+p['breath']); G = 'dragon'; k.ball(c, (2.7, 1.75, 1.6), G); k.ball(c+V(-.25, -.45, -.22), (2.35, 1.45, 1.42), 'belly')
    F = frame(p['D']); H = p['H']; base = c+V(-2.0, -.25, .75); N, r = k.tube([c+V(-1.0, 0, .45), base, base+V(-.9, .1, 1.2)*mix(.35, 1., p['wake'])+V(.4, 0, 0)*p['pick'], H-F[:, 0]*.9+V(0, .0, .25), H-F[:, 0]*.1], [1.15, .95, .62, .47, .44], G, 14)
    for i in range(1, len(N)-1, 1 if k.lod else 1): d = nrm(N[i+1]-N[i-1]); u = nrm(V(0, 0, 1)-d*d[2]); h = .30+.10*(i % 2); k.poly([N[i]+u*r[i]*.9-d*.22, N[i]+u*(r[i]+h)+d*-.10, N[i]+u*r[i]*.9+d*.16], 'spike', .045, nrm(np.cross(d, u)))
    for i in range(7): x = c[0]-1.5+i*.62; z = c[2]+1.6*math.sqrt(max(0, 1-((x-c[0])/2.7)**2)); k.poly([V(x-.24, c[1], z-.1), V(x+.10, c[1], z+.46), V(x+.26, c[1], z-.1)], 'spike', .05)
    T, tr = k.tube([c+V(1.6, .1, -.2), V(8.0, .9, .95), V(8.9, -.6, .55), V(7.2, -2.1, .42), V(4.6, -2.6, .32), V(2.7, -2.5+.25*math.sin(t*1.7), .26)], [1.05, .74, .52, .38, .24, .08], G, 18); d = nrm(T[-1]-T[-3]); a = V(-d[1], d[0], 0); k.poly([T[-1]-d*.3-a*.02, T[-1]-d*.05-a*.34, T[-1]+d*.55, T[-1]-d*.05+a*.34], 'spike', .05, V(0, 0, 1))
    # head: skull, muzzle, jaw, horns, eyes, teeth, all in the head's own frame
    L = lambda x, y, z: H+F@V(x, y, z); R = F; HEAD['mouth'] = L(1.25, 0, -.12); HEAD['F'] = F; k.ball(L(.1, 0, .06), (.62, .50, .46), G, R); k.tube([L(.1, 0, .08), L(.75, 0, .02), L(1.35, 0, -.02), L(1.55, 0, -.04)], [.46, .37, .30, .14], G, 6, flat=.72, up=F[:, 2])
    j = p['jaw']; J = lambda x, y, z: L(.05+x*math.cos(j)+z*math.sin(j), y, -.22-x*math.sin(j)+z*math.cos(j)); k.tube([J(0, 0, 0), J(.7, 0, -.02), J(1.25, 0, 0), J(1.40, 0, .03)], [.36, .29, .22, .10], G, 6, flat=.50, up=F[:, 2]); k.tube([J(.25, 0, .13), J(.8, 0, .13), J(1.12, 0, .10)], [.12, .15, .07], 'tongue', 4, flat=.45, up=F[:, 2])
    for s in (-1, 1):
        for i in range(5): x = .62+i*.18; w = .27-i*.028; k.poly([L(x-.06, s*w, -.17), L(x, s*w, -.17-(.24 if i in (3,) else .15)), L(x+.06, s*w, -.17)], 'tooth', .03, F[:, 1])
        for i in range(4): x = .62+i*.19; w = .23-i*.03; k.poly([J(x-.05, s*w, .08), J(x, s*w, .24), J(x+.05, s*w, .08)], 'tooth', .03, F[:, 1])
        k.tube([L(-.15, s*.26, .30), L(-.62, s*.42, .55), L(-1.15, s*.46, .62), L(-1.55, s*.40, .92)], [.14, .11, .07, .015], 'horn', 7); k.poly([L(-.2, s*.45, .05), L(-.75, s*.85, .16), L(-.62, s*.66, -.12), L(-.78, s*.62, -.38), L(-.1, s*.40, -.25)], 'wing', .035, nrm(F@V(.4, s*-.3, .8))); k.ball(L(1.38, s*.13, .13), (.075, .055, .06), 'dark', R)
        o = p['eye']; e = L(.42, s*.36, .20); k.ball(e, (.17, .10, .15*max(.12, o)), 'eye' if o > .3 else 'dark', R); k.ball(e+F@V(.035, s*.075, 0), (.045, .045, .12*max(.05, o)), 'dark', R); k.tube([L(.18, s*.34, .40), L(.44, s*.42, .38), L(.70, s*.33, .28)], [.07, .085, .05], G, 4)
    # wings
    w = p['wing']
    for s, y0 in ((1, 2.0), (-1, .35)):
        if s < 0 and w < .5: w_ = w*.9
        else: w_ = w
        sh = c+V(-.6, y0-c[1]+(0 if s > 0 else -.3), 1.25); el = sh+mix(V(1.0, s*.35, .75), V(.5, s*1.0, 2.0), w_); wr = el+mix(V(-1.3, s*.15, .45), V(-.3+(.8 if s > 0 else 0), s*1.0, 2.3), w_); k.tube([sh, el], [.24, .17], G, 2); k.tube([el, wr], [.17, .11], G, 2); tips = []
        for i in range(4): a = i/3; tips.append(wr+mix(V(2.6-a*.5, s*.10, -.9-a*.75), V(1.0+2.9*math.sin(a*1.7), s*(1.0+.5*a), 1.9-3.3*a), w_))
        for q in tips: k.tube([wr, (wr+q)/2+V(0, 0, .14), q], [.09, .065, .02], 'horn' if False else G, 4, seg=min(8, k.seg))
        hip = c+V(1.7, y0-c[1], .95); A = tips+[hip]
        for i in range(4):
            a, b = A[i], A[i+1]; n = max(2, int(6*k.sub)); vv, ff = [], []
            for u in range(n+1):
                for v_ in range(n+1): g = v_/n; e = mix(mix(wr, a, u/n), mix(wr if i < 3 else el, b, u/n), g); sag = math.sin(math.pi*g)*(u/n); e = e+(wr-mix(a, b, g))*.16*sag+V(0, s*.16*sag, 0); vv.append(e)
            for u in range(n):
                for v_ in range(n): q = u*(n+1)+v_; ff.append((q, q+1, q+n+2, q+n+1))
            k.add(vv, ff, 'wing', None)
    # legs: hind ones folded, the near fore leg is the one with manners
    for s, y in ((1, 2.35), (-1, -.55)):
        k.ball(V(6.4, y, 1.15), (.98, .55, .95), G); k.tube([V(6.2, y-.1*s, .75), V(5.4, y-.25*s, .30), V(4.75, y-.3*s, .22)], [.42, .30, .26], G, 4); [k.tube([V(4.8, y-.3*s+q*.2, .20), V(4.42, y-.3*s+q*.26, .07)], [.10, .02], 'horn', 2, seg=min(8, k.seg)) for q in (-1, 0, 1)]
    a = c+V(-1.7, 1.0, -.05); el, h = ik(a, V(2.3, 2.1, .30), 1.25, 1.2, V(.7, 0, .4)); k.tube([a, el, h], [.52, .32, .25], G, 5); [k.tube([h, h+V(-.42, q*.24, -.20)], [.13, .02], 'horn', 2, seg=min(8, k.seg)) for q in (-1, 0, 1)]
    a = c+V(-1.7, -1.15, -.05)
    if not p['pick']: el, h = ik(a, V(2.1, -1.5, .30), 1.25, 1.2, V(.7, 0, .4)); k.tube([a, el, h], [.52, .32, .25], G, 5); [k.tube([h, h+V(-.42, q*.24, -.20)], [.13, .02], 'horn', 2, seg=min(8, k.seg)) for q in (-1, 0, 1)]
    else:
        w_ = .13*math.sin(t*5.6)*sm(8.9, 9.2, t); tip = L(1.12, -.27, -.20); d = nrm(V(.42, .52, 1.0)+V(w_, 0, 0)); hilt = tip-d*1.38; el, h = ik(a, hilt+V(.34, .0, -.10), 1.62, 1.62, V(.5, -.6, -.6)); k.tube([a, el, h], [.52, .33, .22], G, 6); sword(k, hilt, d, nrm(V(1, -.4, 0)))
        for q, o in ((V(-.20, -.12, .10), 0), (V(-.10, -.20, -.02), 1), (V(.10, -.20, .12), 2)): k.tube([h+V(0, 0, .02), h+q*1.0, hilt+d*(-.02+.10*o)+V(-.04, -.05, 0)], [.13, .09, .025], 'horn' if o == 9 else G, 3, seg=min(8, k.seg))
def knight(k, p, t):
    x, y0 = p['kx'], -1.45; z = p['jump']; ph, mv = p['ph'], p['mv']; ls = lambda a: V(x, y0, z)+a; hip = .92+.03*abs(math.sin(ph))*mv; lean = .10*mv+.16*p['guard']+(.0 if p['armed'] else -.04); S_ = 'steel'
    ch = ls(V(lean*.9, 0, hip+.50)); pv = ls(V(0, 0, hip)); k.tube([pv-V(0, 0, .10), pv+V(lean*.4, 0, .22), ch, ch+V(lean*.1, 0, .16)], [.20, .19, .25, .12], S_, 6, flat=.8, up=V(0, 1, 0)); k.tube([pv+V(0, 0, .10), pv+V(.03, 0, -.10), pv+V(.05, 0, -.30)], [.215, .32, .42], 'cape', 3, flat=.8, up=V(0, 1, 0), cap=False)
    for s in (-1, 1):
        a = math.sin(ph+(0 if s > 0 else math.pi)); ft = ls(V(.52*a*mv+(.20*s if mv == 0 else 0)+(-.25*s if p['guard'] > .5 else 0), s*.13, .09+.22*max(0, math.cos(ph+(0 if s > 0 else math.pi)))*mv)); h0 = pv+V(0, s*.12, -.06); kn, an = ik(h0, ft+V(-.03, 0, .06), .44, .46, V(1, 0, .1)); k.tube([h0, kn], [.115, .09], S_, 2); k.ball(kn, (.105,)*3, S_); k.tube([kn, an], [.085, .07], S_, 2); k.box(ft+V(.06, 0, -.02), (.15, .07, .06), S_)
    hd = ch+V(lean*.25+(.05 if p['armed'] else 0), 0, .40); lo = 0 if p['armed'] else -.0; Fh = frame(V(1, 0, .02+.10*(t < 4.1)*p['wake']+(.34 if not p['armed'] else .15)))
    k.ball(hd, (.175, .16, .20), S_, Fh); k.tube([hd+Fh@V(.02, 0, .06), hd+Fh@V(.0, 0, -.17)], [.175, .165], S_, 2); k.box(hd+Fh@V(.15, 0, .03), (.050, .135, .026), 'dark', Fh); wv = .10*math.sin(t*7); k.tube([hd+Fh@V(.06, 0, .18), hd+Fh@V(-.10, 0, .40), hd+Fh@V(-.38, wv*.4, .36), hd+Fh@V(-.60, wv, .12)], [.03, .085, .075, .02], 'cape', 6)
    # cape
    n = max(3, int(5*k.sub)); vv, ff = [], []; fl = .35*mv+.18+.5*p['fire']
    for i in range(n+1):
        for j in range(4): u, w = i/n, j/3-.5; vv.append(ch+V(-.17-(.55*fl+.18)*u*u-.10*u+w*(.25+.75*u), w*(.40+.22*u), .12-(1.18-.35*fl)*u+.05*math.sin(u*5-t*8+j)*u*fl*2))
    for i in range(n):
        for j in range(3): q = i*4+j; ff.append((q, q+1, q+5, q+4))
    k.add(vv, ff, 'cape', None)
    for s in (-1, 1): k.ball(ch+V(0, s*.25, .06), (.13, .13, .11), S_)
    g = p['guard']; sh = ch+V(0, -.24, .03); a = p['sw']; tg = sh+.62*V(math.cos(a)*.75+.15, -.25, math.sin(a)*.85)
    if not p['armed']: tg = sh+V(.40, -.20, .02)
    el, h = ik(sh, tg, .33, .33, V(-.2, -.6, -.7)); k.tube([sh, el, h], [.085, .075, .065], S_, 4); k.ball(h, (.075,)*3, 'leather')
    if p['armed']: sword(k, h, V(math.cos(a+.55), -.10, math.sin(a+.55)))
    sh = ch+V(0, .24, .03); tg = sh+mix(V(.30, .06, -.18), V(.46, -.16, .02), g)
    if not p['armed']: tg = sh+V(.34, .16, -.02)
    el, h = ik(sh, tg, .33, .33, V(-.3, .6, -.7)); k.tube([sh, el, h], [.085, .075, .065], S_, 4); C = h+V(.09, 0, .02); tl = mix(V(1, .12, .0), V(1, 0, .55), g); M = frame(tl); q = [(0, -.33), (.27, -.36), (.33, -.05), (.24, .30), (0, .58), (-.24, .30), (-.33, -.05), (-.27, -.36)]
    if p['armed']: k.poly([C+M@V(0, a_, -b_)*1.12 for a_, b_ in q], 'cape', .035, M[:, 0]); k.poly([C+M@V(.05, a_*.26, -b_*.86) for a_, b_ in q], 'gold', .012, M[:, 0]); k.poly([C+M@V(.05, a_*.86, -b_*.22-.03) for a_, b_ in q], 'gold', .012, M[:, 0])
    else: k.ball(h, (.075,)*3, 'leather')
COINS = [(rs.uniform(2.2, 9.6), rs.uniform(-2.6, 3.4), rs.uniform(0, 3.1), rs.uniform(.6, 1.2)) for _ in range(420)]
ROCK = [(rs.uniform(-11, -5.5), rs.uniform(2, 6), rs.uniform(.25, .7)) for _ in range(8)]+[(rs.uniform(-3, 1), rs.uniform(2.6, 6), rs.uniform(.2, .6)) for _ in range(7)]+[(rs.uniform(-9, 0), rs.uniform(-4.2, -3.0), rs.uniform(.08, .22)) for _ in range(9)]
pile = lambda x, y: .95*max(0, 1-((x-6)/4.4)**2-((y-.4)/3.6)**2)
def ruin(k):
    n = {0: 10, 1: 44, 2: 26}[k.lod]; vv, ff, uv = [], [], []
    for i in range(n+1):
        for j in range(n+1): x, y = -16+34*i/n, -6+22*j/n; vv.append(V(x, y, -.02+.10*math.sin(x*.9)*math.sin(y*.7)*(abs(y+1.4) > 1.2))); uv.append((x*.5, y*.5))
    for i in range(n):
        for j in range(n): q = i*(n+1)+j; ff.append((q, q+n+1, q+n+2, q+1))
    k.add(vv, ff, 'ground', np.array(uv)); vv, ff, uv = [], [], []; n = {0: 8, 1: 40, 2: 30}[k.lod]
    for i in range(n+1):
        for j in range(n+1): x, y = 1.5+9*i/n, -3.3+7.4*j/n; vv.append(V(x, y, pile(x, y)-.06-.5*(pile(x, y) <= 0))); uv.append((x, y))
    for i in range(n):
        for j in range(n): q = i*(n+1)+j; ff.append((q, q+n+1, q+n+2, q+1))
    k.add(vv, ff, 'gold', np.array(uv))
    for x, y, a, s in COINS[:{0: 60, 1: 0, 2: 420}[k.lod]]: z = pile(x, y); m = 6 if k.lod == 0 else 10; k.poly([V(x+.11*s*math.cos(q), y+.11*s*math.sin(q), z+.02+.05*math.sin(q+a)) for q in np.linspace(0, 2*math.pi, m+1)[:-1]], 'gold', .012, V(0, 0, 1))
    for x, y, h, r in ((-9.4, 6.5, 6.8, .62), (-5.2, 7.2, 3.1, .62), (-1.0, 7.6, 7.4, .66), (3.4, 8.0, 7.4, .66), (9.6, 7.4, 4.6, .62)):
        k.tube([V(x, y, 0), V(x, y, h*.5), V(x, y, h)], [r, r*.94, r*.9], 'stone', 6, seg=8 if k.lod == 0 else 14); k.box(V(x, y, .22), (r*1.3, r*1.3, .22), 'stone'); (h > 6) and k.box(V(x, y, h+.16), (r*1.35, r*1.35, .2), 'stone')
    k.box(V(1.2, 7.8, 7.95), (3.3, .75, .42), 'stone')
    for x, y, r in ROCK: k.ball(V(x, y, r*.4), (r*1.3, r, r*.8), 'stone')
FL = [(rs.uniform(0, 1), rs.uniform(-1, 1), rs.uniform(-1, 1), rs.uniform(.5, 1.3), rs.uniform(0, 6.3)) for _ in range(150)]
def fire(k, p, t):
    f = p['fire']
    if f <= 0: return
    a = HEAD['mouth']; F = HEAD['F']; b = V(p['kx']+1.0, -1.45, 1.05); n = 0
    for u0, sx, sy, r, q in FL:
        u = (u0+t*1.35) % 1.; 
        if u > cl((t-5.55)/.45)*1.02: continue
        c = mix(a, b, u)+V(0, 0, .55*math.sin(u*math.pi)); hit = max(0, u-.86)/.14; s = .10+.62*u; c = c+V(hit*.12+sx*.22*u, sy*s*(.75+1.2*hit), sx*s*(.75+1.2*hit)+.7*hit); e = (.10+.34*u)*r; k.ball(c, (e,)*3, 'fire1' if u < .35 else 'fire2' if (n % 3) else 'fire3'); n += 1
def debris(k, t):
    if 4.1 <= t < 5.2:
        u = t-4.1
        for i in range(26): a, b, c, r, q = FL[i]; k.box(V(.6, -1.1, 2.3)+V(-1.2-2.6*a, b*2.2, 2.0+c*1.6)*u+V(0, 0, -4.9*u*u), (.07*r,)*3, 'spark' if i % 2 else 'dragon')
def scene(t, lod): p = poses(t); k = Kit(lod); ruin(k); dragon(k, p, t); knight(k, p, t); fire(k, p, t); debris(k, t); return k.parts, p
CAM = lambda t: (V(-2.2+.9*math.sin(t*.16), -14.6+.10*t, 2.7+.10*t) if t < 8.2 else V(-3.4+.10*(t-8.2), -10.2+.05*(t-8.2), 1.9), V(1.0, 0, 2.55) if t < 8.2 else V(-.15, -.3, 2.12), 38 if t < 8.2 else 36.5)
PAL = dict(dragon='#2f7d5b', belly='#d9bd6c', wing='#a63d2a', horn='#e8d9b0', spike='#174a3a', tongue='#c8485a', tooth='#fbf4e2', eye='#ffd23c', dark='#120d10', steel='#a9b4c2', cape='#c22b2b', gold='#e3a92f', blade='#e6edf4', leather='#6b4227', stone='#857d78', ground='#6a5d50', fire1='#ffd860', fire2='#ff8410', fire3='#d92a08', spark='#ffe08a')
