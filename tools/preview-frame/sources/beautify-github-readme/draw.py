"""Draws the three pictures of the mayday page as pure SVG (letters as outlines, nothing remote). The tape shows the real mayday.txt."""
import math, re, sys
from fontTools.ttLib import TTFont; from fontTools.pens.svgPathPen import SVGPathPen; from fontTools.pens.transformPen import TransformPen
OUT, TXT = sys.argv[1], sys.argv[2]; FD = {n: TTFont(n+'.ttf') for n in ('sten', 'mono', 'monob', 'sans', 'sansb')}; NIGHT, ORANGE, PAPER, INK, DIM = '#11151a', '#ff5b1c', '#f3ecdd', '#1a1714', '#8d949b'
def T(font, s, x, y, size, fill, anchor='start', M=None, track=0, extra=''):   # text as one outline; M = 2x3 matrix for lettering on a side of the box
    f = FD[font]; gs, cm, u = f.getGlyphSet(), f.getBestCmap(), f['head'].unitsPerEm; k = size/u; adv = [gs[cm[ord(c)]].width*k+track for c in s]; w = sum(adv)-track; x -= {'start': 0, 'middle': w/2, 'end': w}[anchor]; a, b, c_, d, e, g = M or (1, 0, 0, 1, 0, 0); pen = SVGPathPen(gs, lambda v: f'{v:.1f}'.rstrip('0').rstrip('.'))
    for c, q in zip(s, adv): gs[cm[ord(c)]].draw(TransformPen(pen, (a*k, b*k, -c_*k, -d*k, a*x+c_*y+e, b*x+d*y+g))); x += q
    return f'<path d="{pen.getCommands()}" fill="{fill}" {extra}/>'
def mixc(a, b, k): A, B = ([int(h[i:i+2], 16) for i in (1, 3, 5)] for h in (a, b)); return '#'+''.join(f'{round(p+(q-p)*k):02x}' for p, q in zip(A, B))
poly = lambda P, fill, x='': f'<polygon points="{" ".join(f"{a:.1f},{b:.1f}" for a, b in P)}" fill="{fill}" {x}/>'
svg = lambda w, h, title, body, defs='': f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="{title}"><title>{title}</title><defs>{defs}</defs>{body}</svg>'
C, S_ = math.cos(math.radians(24)), math.sin(math.radians(24))
class Iso:
    def __init__(s, ox, oy, k): s.o = ox, oy, k
    def p(s, x, y, z): ox, oy, k = s.o; return ox+(x-y)*C*k, oy+(x+y)*S_*k-z*k
    def M(s, o, u, v): a, b, c = s.p(*o), s.p(*[o[i]+u[i] for i in range(3)]), s.p(*[o[i]+v[i] for i in range(3)]); return b[0]-a[0], b[1]-a[1], c[0]-a[0], c[1]-a[1], a[0], a[1]
O1, O2, O3 = '#ff7a3c', '#f4511a', '#b93208'                     # top, front (toward the light), side
def recorder(ox, oy, k):
    I = Iso(ox, oy, k); p = I.p; o = []
    def box(x, y, z, w, d, h, c=(O1, O2, O3), e='#ffb48a'):
        X, Y, Z = x+w, y+d, z+h; o.append(poly([p(x, Y, Z), p(X, Y, Z), p(X, Y, z), p(x, Y, z)], c[1])); o.append(poly([p(X, y, Z), p(X, Y, Z), p(X, Y, z), p(X, y, z)], c[2])); o.append(poly([p(x, y, Z), p(X, y, Z), p(X, Y, Z), p(x, Y, Z)], c[0])); a, b, q = p(x, Y, Z), p(X, Y, Z), p(X, y, Z); o.append(f'<path d="M{a[0]:.1f} {a[1]:.1f}L{b[0]:.1f} {b[1]:.1f}L{q[0]:.1f} {q[1]:.1f}" fill="none" stroke="{e}" stroke-width="{1.6*k:.1f}" stroke-linejoin="round"/>')
    def face(pts, fill): o.append(poly([p(*q) for q in pts], fill))
    def drum(x, y, z, r, L, base, dark, n=140, band=()):               # lies along x
        for i in range(n):
            a0, a1 = 2*math.pi*i/n, 2*math.pi*(i+1.08)/n; am = (a0+a1)/2; ny, nz = math.cos(am), math.sin(am)
            if ny*S_*1.0+nz*C < -.02 and ny < 0: continue
            if (ny*.62+nz*.78) < -.30: continue
            sh = max(0, ny*.35+nz*.94); spec = max(0, math.cos(am-1.05))**26; q = [(x+l, y+r*math.cos(a), z+r*math.sin(a)) for l, a in ((0, a0), (L, a0), (L, a1), (0, a1))]; face(q, mixc(mixc(dark, base, .12+.88*sh), '#fff1e2', .75*spec))
            for b0, b1, col in band: q = [(x+l, y+r*1.004*math.cos(a), z+r*1.004*math.sin(a)) for l, a in ((b0, a0), (b1, a0), (b1, a1), (b0, a1))]; face(q, mixc(mixc('#5d5a55', col, .15+.85*sh), '#ffffff', .6*spec))
        cap = lambda rr, xx: [(xx, y+rr*math.cos(2*math.pi*i/40), z+rr*math.sin(2*math.pi*i/40)) for i in range(40)]; face(cap(r, x+L), mixc(dark, base, .30)); face(cap(r*.80, x+L+.5), mixc(dark, base, .16)); face(cap(r*.72, x+L+1), mixc(dark, base, .38))
        for i in range(6): a = 2*math.pi*i/6+.3; c = p(x+L+1, y+r*.90*math.cos(a), z+r*.90*math.sin(a)); o.append(f'<circle cx="{c[0]:.1f}" cy="{c[1]:.1f}" r="{2.6*k:.1f}" fill="#4a1503"/>')
    for i, (g, a) in enumerate(((34, .16), (22, .22), (10, .30))): face([(-g, -g, 0), (330+g, -g, 0), (330+g, 170+g, 0), (-g, 170+g, 0)], '#000'); o[-1] = o[-1].replace('/>', f'opacity="{a}"/>')
    box(0, 0, 0, 330, 170, 16, ('#3b4148', '#2a2f35', '#1b1f24'), '#6a737c'); box(8, 10, 16, 168, 150, 128)          # base plate, electronics box
    for a, b in ((22, 52), (60, 90)):                              # reflective strips, folded over the edge
        face([(a, 10, 144.2), (b, 10, 144.2), (b, 160, 144.2), (a, 160, 144.2)], '#f6f1e6'); face([(a, 160.2, 144), (b, 160.2, 144), (b, 160.2, 16), (a, 160.2, 16)], '#d9d1c2')
    m = I.M((97, 160.5, 118), (1, 0, 0), (0, 0, -1)); o.append(T('sten', 'FLIGHT', 0, 0, 20.5, '#fff4e6', M=m)); o.append(T('sten', 'RECORDER', 0, 20, 13.4, '#fff4e6', M=m)); face([(97, 160.4, 80), (167, 160.4, 80), (167, 160.4, 50), (97, 160.4, 50)], '#fff4e6'); o.append(T('sten', 'DO OPEN', 4.5, 60.5, 14.6, '#c2380a', M=m))
    for (x, z) in ((14, 138), (14, 22), (170, 138), (170, 22)): c = p(x, 160.6, z); o.append(f'<circle cx="{c[0]:.1f}" cy="{c[1]:.1f}" r="{2.4*k:.1f}" fill="#6e1f05"/>')
    box(176, 46, 16, 26, 78, 34, ('#565e67', '#3b4249', '#252a30'), '#88929c'); drum(196, 85, 82, 60, 112, '#ff7434', '#7c1f04', band=((16, 38, '#f6f1e6'), (74, 96, '#f6f1e6')))
    box(214, 142, 16, 84, 12, 8, ('#565e67', '#3b4249', '#252a30'), '#88929c'); drum(210, 150, 34, 13, 92, '#dfe3e6', '#4c5257', 30)   # the beacon
    a, b, c, d = p(30, 85, 144), p(30, 85, 176), p(150, 85, 176), p(150, 85, 144); q = f'M{a[0]:.1f} {a[1]:.1f}L{b[0]:.1f} {b[1]:.1f}L{c[0]:.1f} {c[1]:.1f}L{d[0]:.1f} {d[1]:.1f}'; o.append(f'<path d="{q}" fill="none" stroke="#20252a" stroke-width="{11*k:.1f}" stroke-linejoin="round" stroke-linecap="round"/><path d="{q}" fill="none" stroke="#5a646d" stroke-width="{4*k:.1f}" stroke-linejoin="round" stroke-linecap="round" transform="translate({-1.5*k:.1f} {-2*k:.1f})"/>')
    return ''.join(o)
LOG = [re.match(r'\s?-?([\d.]+) s  (.*)', l).groups() for l in open(TXT).read().splitlines()]; H = [(float(t), float(re.search(r'height=([\d.]+)', c)[1])) for t, c in LOG if 'height' in c]
def tape(x0, y0, w, h, trace=True):                              # paper strip with sprocket holes
    b = f'<rect x="{x0}" y="{y0}" width="{w}" height="{h}" fill="{PAPER}"/>'; b += ''.join(f'<circle cx="{x:.0f}" cy="{y}" r="4.2" fill="{NIGHT}"/>' for x in range(int(x0)+14, int(x0+w), 28) for y in (y0+13, y0+h-13)); return b
def hero():
    b = f'<rect width="1200" height="600" rx="22" fill="{NIGHT}"/><ellipse cx="880" cy="230" rx="470" ry="300" fill="url(#g)"/>'; b += f'<g id="rec">{recorder(876, 176, 1.0)}</g>'; b += '<g id="ttl">'+T('sten', 'mayday', 50, 212, 158, ORANGE)+'</g><g id="sub">'; b += T('sansb', 'Your program crashed.', 56, 286, 35, PAPER)+T('sansb', 'Here are its last 30 seconds.', 56, 332, 35, PAPER)+'</g>'
    x0, x1 = 118, 1082; b += f'<g id="tape">{tape(0, 430, 1200, 170)}</g>'; tm = H[0][0]; X = lambda t: x1-(t/tm)*(x1-x0); hi, lo = H[0][1], H[-1][1]; Y = lambda v: 474+(hi-v)/(hi-lo)*62
    for t in range(4): x = X(t); b += f'<line x1="{x:.1f}" y1="458" x2="{x:.1f}" y2="552" stroke="#cdbf9f" stroke-width="1.5"/>'+T('mono', f'-{t} s' if t else '0 s', x-8, 570, 18, '#6b5f49', 'end')
    pts = [];                                                       # the height really held its value between calls: a stepped line
    for i, (t, v) in enumerate(H): pts += [(X(t), Y(v))] if not i else [(X(t), Y(H[i-1][1])), (X(t), Y(v))]
    b += f'<path id="trace" d="M{" L".join(f"{a:.1f} {c:.1f}" for a, c in pts)}" fill="none" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>'; ex, ey = pts[-1]; b += f'<g id="end"><path d="M{ex-13} {ey-13}l26 26m0 -26l-26 26" stroke="{ORANGE}" stroke-width="8" stroke-linecap="round"/>'+T('monob', LOG[-1][1].split(':')[0], ex-30, ey+2, 21, '#c2380a', 'end')+'</g>'
    return svg(1200, 600, 'mayday. Your program crashed. Here are its last 30 seconds.', f'<g clip-path="url(#r)">{b}</g>', f'<clipPath id="r"><rect width="1200" height="600" rx="22"/></clipPath><radialGradient id="g"><stop offset="0" stop-color="#4a5a68" stop-opacity=".75"/><stop offset="1" stop-color="{NIGHT}" stop-opacity="0"/></radialGradient>')
def proof():
    rows = LOG[-6:]; b = f'<rect width="1200" height="470" rx="22" fill="{ORANGE}"/>'+T('sten', 'What is on the tape', 50, 92, 62, NIGHT)+tape(0, 132, 1200, 338); xs = (50, 250, 1010)
    for x, t in zip(xs, ('when', 'what ran, and with which values', '')): b += T('sans', t, x, 192, 21, '#7a6c53') if t else ''
    for i, (t, c) in enumerate(rows): y = 236+i*38; last = i == len(rows)-1; col = '#c2380a' if last else INK; b += '<g class="row">'+ (f'<rect x="30" y="{y-28}" width="1140" height="40" fill="#ffd9c4"/>' if last else '')+T('monob', ('' if last else '-')+f'{float(t):.2f} s', xs[0]+(15 if last else 0), y, 25, col)+T('monob' if last else 'mono', re.sub(r'(\d+\.\d)\d+', r'\1', c), xs[1], y, 25, col)+'</g>'
    return svg(1200, 470, 'What is on the tape: the time of each call, the function, its values, and the error.', f'<g clip-path="url(#r)">{b}</g>', '<clipPath id="r"><rect width="1200" height="470" rx="22"/></clipPath>')
def run():
    b = f'<rect width="1200" height="128" rx="22" fill="{NIGHT}"/>'; b += ''.join(poly([(1200-420+i*70, 128), (1200-420+i*70+35, 128), (1200-420+i*70+35+74, 0), (1200-420+i*70+74, 0)], PAPER if i % 2 else ORANGE) for i in range(7)); b += T('sten', 'One file. One command.', 50, 86, 58, PAPER)
    return svg(1200, 128, 'One file. One command.', f'<g clip-path="url(#r)">{b}</g>', '<clipPath id="r"><rect width="1200" height="128" rx="22"/></clipPath>')
for n, f in (('hero', hero), ('tape', proof), ('run', run)): open(f'{OUT}/{n}.svg', 'w').write(f())
