# Models the cut-open lock and its two keys and renders every moving part as its own transparent picture.
# blender -b --disable-autoexec --factory-startup --python-exit-code 1 -P model.py -- <out dir> <parts, comma separated> [samples] [scale]
# All sizes are in page pixels (1280 x 720): x right, y down, z towards the viewer. The cut plane is z = 0.
import bpy, bmesh, sys, os, math
import numpy as np
from mathutils import Matrix, Vector
A = sys.argv[sys.argv.index('--') + 1:]
OUT, WANT = A[0], A[1].split(','); SPP = int(A[2]) if len(A) > 2 else 96; SCALE = float(A[3]) if len(A) > 3 else 2
HERE = os.path.dirname(os.path.abspath(__file__)); os.makedirs(OUT, exist_ok=True)

RIGHT, WRONG = [4, 3, 6, 9, 0], [8, 0, 2, 4, 6]
X0, PX, Y, R = 330, [432, 592, 752, 912, 1072], 360, 110
BASE, STEP, BLANK, BLADE_B, FLOOR, DRV, CAP, LEN = 66, 7.5, Y + 60, Y + 196, Y + 138, 80, 152, 820
PR, FACE, T, B, X1, XE = 48, 296, 138, 606, 1174, 1196     # pin radius, plug face, housing top / bottom / end, plug end
CY = Y + R; BC = Y + 128
U = [x - X0 for x in PX]

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; col = sc.collection
P = lambda x, y, z=0: ((x - 640) / 100, (360 - y) / 100, z / 100)

# ---------- geometry ----------
def finish(bm, name, smooth=32):
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); return obj(me, name, smooth)
def obj(me, name, smooth=32):
    for p in me.polygons: p.use_smooth = True
    me.set_sharp_from_angle(angle=math.radians(smooth)); o = bpy.data.objects.new(name, me); col.objects.link(o); return o
def prism(pts, z0, z1, name='prism', end=None):            # outline in x,y pushed along z, optionally to another outline (sloped walls)
    bm = bmesh.new(); a = [bm.verts.new(P(x, y, z0)) for x, y in pts]; b = [bm.verts.new(P(x, y, z1)) for x, y in end or pts]; n = len(pts)
    bm.faces.new(a); bm.faces.new(b[::-1])
    for i in range(n): bm.faces.new((a[i], b[i], b[(i + 1) % n], a[(i + 1) % n]))
    return finish(bm, name)
def box(x0, x1, y0, y1, z0, z1): return prism([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], z0, z1, 'box')
def lathe(prof, cx=0, cy=0, axis='y', seg=128, name='lathe', smooth=32):   # profile of (radius, along)
    bm = bmesh.new(); rings = []
    for r, a in prof:
        ring = []
        for k in range(seg if r > 1e-6 else 1):
            t = 2 * math.pi * k / seg; c, s = r * math.cos(t), r * math.sin(t)
            ring.append(bm.verts.new(P(cx + c, cy + a, s) if axis == 'y' else P(cx + a, cy + c, s)))
        rings.append(ring)
    for a, b in zip(rings, rings[1:]):
        for k in range(seg):
            q = [a[k % len(a)], a[(k + 1) % len(a)], b[(k + 1) % len(b)], b[k % len(b)]]; q = list(dict.fromkeys(q))
            if len(q) > 2: bm.faces.new(q)
    return finish(bm, name, smooth)
def boolean(a, cutters, op='DIFFERENCE', smooth=32):
    for c in cutters:
        m = a.modifiers.new('b', 'BOOLEAN'); m.operation = op; m.solver = 'EXACT'; m.object = c
        me = bpy.data.meshes.new_from_object(a.evaluated_get(bpy.context.evaluated_depsgraph_get())); a.modifiers.clear(); a.data = me
        bpy.data.objects.remove(c)
        bpy.context.view_layer.update()
    for p in a.data.polygons: p.use_smooth = True
    a.data.set_sharp_from_angle(angle=math.radians(smooth)); return a
def cyl(r, y0, y1, x): return lathe([(0, y0), (r, y0), (r, y1), (0, y1)], x)

# ---------- materials ----------
def nodes(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
    def N(kind, inputs=None, **kw):
        n = t.nodes.new('ShaderNode' + kind)
        for k, v in kw.items(): setattr(n, k, v)
        for k, v in (inputs or {}).items():
            if isinstance(v, bpy.types.NodeSocket): t.links.new(v, n.inputs[k])
            else: n.inputs[k].default_value = v
        return n
    return m, t, N
def M(N, op, a, b=0.0, c=None): return N('Math', {0: a, 1: b} if c is None else {0: a, 1: b, 2: c}, operation=op).outputs[0]
def groove(x0, x1, y, r, depth, flat=.35):                 # a milled channel with sloped walls, from the front face z = 20 down
    k = 1 + (1 - flat) * 2 / depth
    return prism(slot(x0, x1, y, r * flat), 20 - depth, 22, 'groove', slot(x0, x1, y, r * k))
def metal(name, base, rough=.26, grain=(1.2, 60, 60), gamt=.5, bevel=1.3, cut=None, mask=None, edge=.5, dark=None, sheen=(.5, 1.12)):
    """base: linear rgb. cut: (hatch angle, tint) paints the sawn face. mask: [(file, cx, cy, w, h)] is engraved and filled black."""
    m, t, N = nodes(name); tc = N('TexCoord'); ob = tc.outputs['Object']
    bev = N('Bevel', {'Radius': bevel / 100}, samples=8)
    g = N('TexNoise', {'Vector': N('Mapping', {'Vector': ob, 'Scale': grain}).outputs[0], 'Scale': 1.0, 'Detail': 6.0, 'Roughness': .62}).outputs[0]
    blot = N('TexNoise', {'Vector': ob, 'Scale': 1.3, 'Detail': 3.0}).outputs[0]
    ro = M(N, 'ADD', M(N, 'MULTIPLY', M(N, 'SUBTRACT', g, .5), gamt * .5), M(N, 'ADD', rough, M(N, 'MULTIPLY', M(N, 'SUBTRACT', blot, .5), .16)))
    v = M(N, 'ADD', .9, M(N, 'MULTIPLY', g, .2))
    c = N('Mix', {'Factor': 1.0, 6: (*base, 1), 7: N('CombineColor', {0: v, 1: v, 2: v}).outputs[0]}, data_type='RGBA', blend_type='MULTIPLY').outputs[2]
    # flat faces mirror one direction only, so the long soft bands a machinist's lamp leaves on them are laid in by hand
    o3 = N('SeparateXYZ', {0: ob}); dg = M(N, 'ADD', M(N, 'MULTIPLY', o3.outputs[0], .86), M(N, 'MULTIPLY', o3.outputs[1], -.62)); dg = M(N, 'ADD', dg, M(N, 'MULTIPLY', M(N, 'SUBTRACT', blot, .5), .5))
    bands = M(N, 'ADD', M(N, 'MULTIPLY', M(N, 'SINE', M(N, 'MULTIPLY_ADD', dg, 1.55, .6)), .32), M(N, 'MULTIPLY', M(N, 'SINE', M(N, 'MULTIPLY_ADD', dg, 3.7, 1.9)), .18)); fall = M(N, 'MULTIPLY', o3.outputs[1], .07)
    sh = N('MapRange', {'Value': M(N, 'ADD', M(N, 'ADD', bands, .5), fall), 'From Min': 0.0, 'From Max': 1.0, 'To Min': sheen[0], 'To Max': sheen[1]}, clamp=False).outputs[0]
    flat = N('MapRange', {'Value': N('SeparateXYZ', {0: tc.outputs['Normal']}).outputs[2], 'From Min': .6, 'From Max': 1.0}, interpolation_type='SMOOTHSTEP').outputs[0]
    c = N('Mix', {'Factor': flat, 6: c, 7: N('Mix', {'Factor': 1.0, 6: c, 7: N('CombineColor', {0: sh, 1: sh, 2: sh}).outputs[0]}, data_type='RGBA', blend_type='MULTIPLY').outputs[2]}, data_type='RGBA').outputs[2]
    # fine edges: where the bevelled normal leaves the true one, the metal is polished brighter
    geo = N('NewGeometry'); d = N('VectorMath', {0: bev.outputs[0], 1: geo.outputs['Normal']}, operation='DOT_PRODUCT').outputs['Value']
    e = N('MapRange', {'Value': d, 'From Min': .995, 'From Max': .8, 'To Min': 0.0, 'To Max': edge}).outputs[0]
    c = N('Mix', {'Factor': e, 6: c, 7: (*[min(1, x * 1.25 + .12) for x in base], 1)}, data_type='RGBA').outputs[2]
    h = M(N, 'MULTIPLY', g, gamt * .1); ink = None; metallic = 1.0
    if cut:
        sep = N('SeparateXYZ', {0: ob}); nz = N('SeparateXYZ', {0: tc.outputs['Normal']}).outputs[2]
        face = M(N, 'MULTIPLY', M(N, 'GREATER_THAN', sep.outputs[2], -.004), M(N, 'GREATER_THAN', nz, .98))
        k = math.radians(cut[0]); s = M(N, 'ADD', M(N, 'MULTIPLY', sep.outputs[0], math.cos(k) * 100), M(N, 'MULTIPLY', sep.outputs[1], math.sin(k) * 100))
        w = M(N, 'PINGPONG', s, 4.5); line = M(N, 'LESS_THAN', w, .42)
        c = N('Mix', {'Factor': face, 6: c, 7: N('Mix', {'Factor': 1.0, 6: c, 7: (*cut[1], 1)}, data_type='RGBA', blend_type='MULTIPLY').outputs[2]}, data_type='RGBA').outputs[2]
        lf = M(N, 'MULTIPLY', M(N, 'MULTIPLY', line, face), .62)
        c = N('Mix', {'Factor': lf, 6: c, 7: (.055, .026, .006, 1)}, data_type='RGBA').outputs[2]
        ro = M(N, 'ADD', ro, M(N, 'MULTIPLY', face, .14))
    if dark:                                                 # bores and keyway: unpolished, tarnished walls; the plug's outside stays bright
        yy = M(N, 'SUBTRACT', sep.outputs[1], P(0, CY)[1]); rad = M(N, 'SQRT', M(N, 'ADD', M(N, 'MULTIPLY', yy, yy), M(N, 'MULTIPLY', sep.outputs[2], sep.outputs[2])))
        inner = M(N, 'MULTIPLY', M(N, 'SUBTRACT', 1.0, face), 1.0 if dark == 'all' else M(N, 'LESS_THAN', rad, (R - 8) / 100))
        c = N('Mix', {'Factor': inner, 6: c, 7: N('Mix', {'Factor': 1.0, 6: c, 7: (.27, .2, .15, 1)}, data_type='RGBA', blend_type='MULTIPLY').outputs[2]}, data_type='RGBA').outputs[2]
        ro = M(N, 'ADD', ro, M(N, 'MULTIPLY', inner, .12))
    for f, cx, cy, w, hh in mask or []:
        X, Yy, _ = P(cx, cy); mp = N('Mapping', {'Vector': ob, 'Location': (.5 - X * 100 / w, .5 - Yy * 100 / hh, 0), 'Scale': (100 / w, 100 / hh, 1)}).outputs[0]
        tex = lambda s: N('TexImage', {'Vector': mp}, image=img(f + s), extension='CLIP', interpolation='Cubic').outputs[0]
        z = M(N, 'GREATER_THAN', N('SeparateXYZ', {0: tc.outputs['Normal']}).outputs[2], .15)
        a = M(N, 'MULTIPLY', tex(''), z); ink = a if ink is None else M(N, 'MAXIMUM', ink, a)
        h = M(N, 'SUBTRACT', h, M(N, 'MULTIPLY', M(N, 'MULTIPLY', tex('_b'), z), 1.6))
    if ink is not None:
        c = N('Mix', {'Factor': ink, 6: c, 7: (.012, .010, .009, 1)}, data_type='RGBA').outputs[2]; metallic = M(N, 'SUBTRACT', 1.0, M(N, 'MULTIPLY', ink, .85)); ro = M(N, 'ADD', ro, M(N, 'MULTIPLY', ink, .2))
    bump = N('Bump', {'Strength': 1.0, 'Distance': .012, 'Height': h, 'Normal': bev.outputs[0]})
    bs = N('BsdfPrincipled', {'Base Color': c, 'Metallic': metallic, 'Roughness': ro, 'Normal': bump.outputs[0]})
    N('OutputMaterial', {0: bs.outputs[0]}); return m
def img(n):
    i = bpy.data.images.get(n + '.png') or bpy.data.images.load(f'{HERE}/masks/{n}.png'); i.colorspace_settings.name = 'Non-Color'; return i

BRASS, BRASS2 = (.76, .50, .19), (.66, .385, .125)
BRONZE, STEEL, NICKEL, BLUED = (.80, .36, .17), (.66, .67, .66), (.62, .60, .55), (.24, .275, .31)

# ---------- key shapes ----------
def surface(code, u):
    y = BLANK
    for i in range(5): y = max(y, Y + BASE + code[i] * STEP - max(0, abs(u - U[i]) - 21) * .8)
    return max(y, BLANK + max(0, u - (LEN - 62)) * 1.25)
smin = lambda a, b, k: min(a, b) - max(k - abs(a - b), 0) ** 2 / (4 * k)
def bow_sdf(kind, x, y, stem=True):
    y -= BC; rb = lambda cx, w, h, r: math.hypot(max(abs(x - cx) - w + r, 0), max(abs(y) - h + r, 0)) + min(max(abs(x - cx) - w + r, abs(y) - h + r), 0) - r
    neck = rb(250, 64, 78, 5) if stem else math.hypot(x - 204, y) - 60
    if kind:   # three soft lobes
        c = lambda cx, cy, r: math.hypot(x - cx, y - cy) - r
        return smin(smin(smin(c(122, 0, 64), c(188, -52, 60), 34), c(188, 52, 60), 34), neck, 40)
    return smin(max(rb(166, 106, 100, 10), (abs(x - 166) + abs(y) - 158) / 1.4142), neck if stem else 1e3, 22)
def contour(kind, off, cx=180, n=420, stem=True):
    pts = []
    for k in range(n):
        a = 2 * math.pi * k / n; lo, hi = 0, 240
        for _ in range(40):
            m = (lo + hi) / 2; lo, hi = (m, hi) if bow_sdf(kind, cx + m * math.cos(a), BC + m * math.sin(a), stem) < off else (lo, m)
        pts.append((cx + lo * math.cos(a), BC + lo * math.sin(a)))
    return pts
def slot(x0, x1, y, r, n=14):
    return [(x0 + r * math.cos(t), y + r * math.sin(t)) for t in np.linspace(math.pi / 2, 1.5 * math.pi, n)] + [(x1, y - r), (x1, y + r)]
def key(code, kind):
    top = [(FACE - 6, BLANK)] + [(X0 + u, surface(code, u)) for u in np.arange(-33, LEN + .1, .5) if surface(code, u) < BLADE_B - 30]
    keep = [top[0]]                                           # only the corners of the cuts matter
    for a, b, c in zip(top, top[1:], top[2:]):
        if abs((b[1] - a[1]) / (b[0] - a[0]) - (c[1] - b[1]) / (c[0] - b[0])) > .02: keep.append(b)
    tip = top[-1]; keep += [tip, (tip[0] - 4, BLADE_B - 14), (tip[0] - 26, BLADE_B), (FACE - 6, BLADE_B)]
    k = prism(keep, -20, 20, 'blade')
    b = prism([(min(x, FACE - 1), y) for x, y in contour(kind, 0)], -20, 20, 'bow')
    # the bow: a raised rim around a sunk panel, and a hole for the ring
    boolean(b, [prism(contour(kind, -18, 160, stem=False), 13, 21, 'panel', contour(kind, -11, 160, stem=False))])
    hole = [(100 + 19 * math.cos(t), BC + 19 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 97)[:-1]] if kind else [(82, BC - 26), (86, BC - 30), (102, BC - 30), (106, BC - 26), (106, BC + 26), (102, BC + 30), (86, BC + 30), (82, BC + 26)]
    boolean(b, [prism(hole, -40, 40)])
    boolean(k, [b], 'UNION')
    # milled wards run the length of the blade and die out in the stem
    boolean(k, [groove(FACE - 22, 1300, Y + 152, 9, 11), groove(FACE - 10, 1300, Y + 177, 5.5, 7, .25)])
    k.name = 'key'; n = ''.join(map(str, code))
    k.data.materials.clear(); k.data.materials.append(metal('nickel' if kind else 'blued', NICKEL if kind else BLUED, .25 if kind else .28, (1.0, 55, 55), .5, 2.6, edge=.9, sheen=(.5, 1.2), mask=[(n, 186, BC, 120, 40)]))
    return k

# ---------- the lock ----------
def housing():
    F = [(304, T - 5), (307, T - 8), (330, T - 8), (333, T - 5), (333, T), (X1 - 4, T), (X1, T + 4), (X1, B - 4), (X1 - 4, B), (333, B), (333, B + 5), (330, B + 8), (307, B + 8), (304, B + 5)]
    h = prism(F, -150, 0, 'housing'); boolean(h, [lathe([(0, 200), (R + 1, 200), (R + 1, 1300), (0, 1300)], 0, CY, 'x', 256)])
    boolean(h, [cyl(PR + 3, T - 30, CY, x) for x in PX])
    h.data.materials.clear(); h.data.materials.append(metal('brass', BRASS, .3, (.8, 34, 34), .45, 1.2, cut=(45, (1.0, .97, .9)), dark='all', edge=1.0)); out = [h]
    cap = metal('cap', (.74, .55, .28), .28, (30, 1, 30), .5, 1.6, cut=(-45, (.95, .9, .8)))
    for x in PX:
        c = boolean(cyl(PR + 2.4, T + 1.5, CAP, x), [box(x - 90, x + 90, 0, 300, 0, 90)]); c.data.materials.clear(); c.data.materials.append(cap); out.append(c)
    st = metal('clip', STEEL, .3, cut=(45, (.9, .9, .9)))
    for y0, y1 in ((Y - 13, Y + 7), (Y + 2 * R - 7, Y + 2 * R + 13)):
        c = box(X1 + 4, X1 + 12, y0, y1, -20, 0); c.data.materials.append(st); out.append(c)
    return out
def plug():
    p = lathe([(0, FACE), (R - 5, FACE), (R - .8, FACE + 4), (R - .8, X1 + 3), (R - 7, X1 + 3.01), (R - 7, X1 + 13), (R - .8, X1 + 13.01), (R - .8, XE - 4), (R - 5, XE), (0, XE)], 0, CY, 'x', 256)
    boolean(p, [box(200, 1300, 200, 700, 0, 200)])
    boolean(p, [lathe([(0, 300), (PR + 3, 300), (PR + 3, FLOOR - 20), (16, FLOOR + 3), (0, FLOOR + 3)], x) for x in PX])
    boolean(p, [box(200, X0 + LEN + 6, Y + 54, BLADE_B + 3, -24, 60)])
    # the ward: a rib the key's groove slides over
    rib = [box(FACE + 5, X0 + LEN + 5, Y + 155, Y + 169, -26, -13), box(FACE + 5, X0 + LEN + 5, Y + 184, BLADE_B + 5, -26, -17)]
    brass = metal('brass2', BRASS2, .3, (.8, 34, 34), .45, 1.2, cut=(-45, (1.0, .95, .88)), dark='in', edge=1.0); out = [p] + rib
    for o in out: o.data.materials.clear(); o.data.materials.append(brass)
    t = box(XE - 2, XE + 25, CY - 16, CY + 16, -7, 7)
    boolean(t, [prism([(XE + 14 + 5 * math.cos(a), CY + 5 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 41)[:-1]], -30, 30)]); t.data.materials.clear(); t.data.materials.append(metal('tail', STEEL, .3, (1, 40, 40))); out.append(t)
    return out
def keypin(i):
    l = BASE + RIGHT[i] * STEP; h = PR
    o = lathe([(0, .7), (h - 2, .7), (h, 2.7), (h, l - 24), (h - 1, l - 21.8), (17, l - 1.4), (14.5, l), (0, l)], PX[i], Y, 'y', 192, 'kp', 25)
    o.data.materials.append(metal(f'bronze{i}', BRONZE, .24, (.7, 26, .7), .5, 1.2, mask=[('OPENS'[i], PX[i], Y, 120, 120)])); return o
def driver(i):
    h = PR
    o = lathe([(0, -DRV), (h - 8, -DRV), (h - 3, -DRV + 5), (h - 3, -DRV + 13), (h - 7, -DRV + 15), (h - 7, -DRV + 19), (h, -DRV + 22), (h, -2.7), (h - 2, -.7), (0, -.7)], PX[i], Y, 'y', 192, 'dp', 25)
    o.data.materials.append(metal(f'steel{i}', STEEL, .22, (.7, 26, .7), .5, 1.2, mask=[('OPENS'[i], PX[i], Y, 120, 120)])); return o
def spring(L, x=752, y0=CAP):
    r, w, turns = PR - 9, 3.4, 4.9; n = 900; pts = []
    for k in range(n + 1):                                   # one closed coil at each end, open coils between
        a = k / n * (turns + 1.6); lead = lambda q: 2 * w * .98 * min(q, .8) + (L - 2 * w - 4 * w * .98 * .8) * min(max((q - .8) / turns, 0), 1) + 2 * w * .98 * min(max(q - .8 - turns, 0), .8)
        t = 2 * math.pi * a - math.pi * .04; pts.append(P(x + r * math.cos(t), y0 + w + lead(a), r * math.sin(t)))
    cu = bpy.data.curves.new('spring', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = w / 100; cu.bevel_resolution = 6; cu.use_fill_caps = True
    s = cu.splines.new('POLY'); s.points.add(n)
    for q, p in zip(s.points, pts): q.co = (*p, 1)
    s.use_smooth = True; o = bpy.data.objects.new('spring', cu); col.objects.link(o)
    cu.materials.append(bpy.data.materials.get('wire') or metal('wire', STEEL, .2, (4, 4, 4), .1, 0.01, edge=0)); return o

# ---------- light: softboxes, and a graded card behind the camera that flat metal mirrors ----------
def card(name, loc, look, sx, sy, power, stops=None, colr=(1, 1, 1), ang=0):
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=.5); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); col.objects.link(o); o.location = loc; o.scale = (sx, sy, 1); o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False
    m, t, N = nodes(name); s = power
    if stops:
        ob = N('SeparateXYZ', {0: N('Mapping', {'Vector': N('TexCoord').outputs['Object'], 'Rotation': (0, 0, math.radians(ang))}).outputs[0]}).outputs[0]
        r = N('ValToRGB', {0: M(N, 'ADD', ob, .5)}); r.color_ramp.interpolation = 'EASE'; el = r.color_ramp.elements
        while len(el) < len(stops): el.new(.5)
        for e, (p, v) in zip(el, stops): e.position = p; e.color = (v, v, v, 1)
        s = M(N, 'MULTIPLY', r.outputs[0], power)
    N('OutputMaterial', {0: N('Emission', {'Color': (*colr, 1), 'Strength': s}).outputs[0]}); me.materials.append(m); return o
def light():
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.085, .1, .092, 1)
    card('front', (0, 0, 8.5), (0, 0, 0), 16, 11, 1.0, [(0, .5), (.24, .8), (.36, 1.5), (.47, .62), (.58, .95), (.66, 1.45), (.78, .6), (1, .42)], (1, .985, .95), 32)
    card('key', (-11.5, 6, 6), (0, 0, 0), 5, 9, 11.0, [(0, .3), (.5, 1), (1, .3)], (1, .96, .88))
    card('rim', (11.5, 1, 4), (0, 0, 0), 2.6, 10, 6.0, None, (.86, .95, 1))
    card('low', (1, -9, 6), (0, 0, 0), 16, 3, 3.0, None, (1, .93, .84))
    card('top', (0, 10, 5), (0, 0, 0), 20, 2.4, 8.0, None, (1, .97, .9))

# ---------- render ----------
def setup():
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); col.objects.link(cam); cam.location = (0, 0, 15); cam.data.type = 'ORTHO'; cam.data.ortho_scale = 12.8; sc.camera = cam
    r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y, r.resolution_percentage = 1280, 720, int(SCALE * 100); r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.filter_size = 1.2; r.use_persistent_data = True
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    c = sc.cycles; c.samples = SPP; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 6; c.use_adaptive_sampling = True; c.adaptive_threshold = .015; c.sample_clamp_indirect = 4
def shoot(name, x0, y0, x1, y1, show, around=()):          # around: parts that only reflect and shade, not seen themselves
    for o in col.objects:
        if o.type in ('MESH', 'CURVE') and not o.get('lamp'): o.hide_render = o not in show and o not in around; o.visible_camera = o not in around
    r = sc.render; r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x = x0 / 1280, x1 / 1280; r.border_min_y, r.border_max_y = 1 - y1 / 720, 1 - y0 / 720
    r.filepath = f'{OUT}/{name}.png'; bpy.ops.render.render(write_still=True)

light()
for o in col.objects: o['lamp'] = 1
setup(); has = lambda k: k in WANT
if has('housing'): shoot('housing', 300, 124, 1240, 620, housing())
if has('plug'): shoot('plug', 290, 356, 1240, 584, plug())
if has('right'): shoot('right', 50, 370, 1160, 610, [key(RIGHT, 1)])
if has('wrong'): shoot('wrong', 50, 370, 1160, 610, [key(WRONG, 0)])
if has('pins'):
    body = housing() + plug() + [key(RIGHT, 1)]
    for i in range(5): shoot(f'kp{i}', PX[i] - 52, Y - 4, PX[i] + 52, Y + 140, [keypin(i)], body); shoot(f'dp{i}', PX[i] - 52, Y - 84, PX[i] + 52, Y + 4, [driver(i)], body)
if has('springs'):
    for L in range(48, 196, 4): o = spring(L); shoot(f'sp{L:03d}', 700, 148, 804, 356, [o]); bpy.data.objects.remove(o)
turn = [w for w in WANT if w.startswith('turn')]
if turn:                                                     # the plug, its pins and the key turning together: turn:<first>:<step>
    _, a, s = turn[0].split(':'); N_T = 30; g = plug() + [key(RIGHT, 1)] + [keypin(i) for i in range(5)]
    piv = Matrix.Translation(P(640, CY)); base = [o.matrix_world.copy() for o in g]
    for f in range(int(a), N_T + 1, int(s)):
        rot = piv @ Matrix.Rotation(math.radians(90 * f / N_T), 4, 'X') @ piv.inverted()
        for o, b in zip(g, base): o.matrix_world = rot @ b
        shoot(f'turn{f:02d}', 50, 344, 1240, 616, g)
