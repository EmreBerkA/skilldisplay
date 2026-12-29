"""Ninety-Nine: the field of swords before the cave, and the one who walks out. Our own models, two scanned props.
blender -b --disable-autoexec --factory-startup -P plates.py -- <assets> <out> <field|mouth|knight> <samples> <scale> <frames: a-b[/step] or a,b,c>"""
import bpy, sys, math, random, glob
from mathutils import Vector, noise, Matrix
a = sys.argv[sys.argv.index('--')+1:]; A, OUT, SHOT = a[:3]; SPP, SC = int(a[3]), float(a[4])
fr = a[5]; FR = [int(x) for x in fr.split(',')] if '-' not in fr else list(range(int(fr.split('-')[0]), int(fr.split('-')[1].split('/')[0])+1, int(fr.split('/')[1]) if '/' in fr else 1))
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; random.seed(9)
sc.render.engine = 'CYCLES'; c = sc.cycles; c.samples = SPP; c.use_denoising = True; c.device = 'CPU'; c.max_bounces = 4; c.transparent_max_bounces = 6; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.render.image_settings.file_format = 'PNG'
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1920, 1080, round(100*SC); sc.render.use_persistent_data = True; sc.render.fps = 30
w = bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True; n, l = w.node_tree.nodes, w.node_tree.links; e = n.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(glob.glob(f'{A}/kloofendal_overcast_puresky/*.hdr')[0]); mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; l.new(e.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (.50, .68, 1, 1); l.new(mx.outputs[2], n['Background'].inputs[0]); n['Background'].inputs[1].default_value = .17
def mat(name, col=(.5,)*3, rough=.6, **k):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough
    for q, v in k.items(): b.inputs[q.replace('_', ' ')].default_value = v
    return m
def tex(m, name, scale, dark=1., bump=.5, sat=1.):
    n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; g = n.new('ShaderNodeNewGeometry'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale,)*3; l.new(g.outputs['Position'], mp.inputs[0])
    t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(glob.glob(f'{A}/{name}/*diff*.jpg')[0]); t.projection = 'BOX'; t.projection_blend = .35; l.new(mp.outputs[0], t.inputs[0])
    h = n.new('ShaderNodeHueSaturation'); h.inputs['Value'].default_value = dark; h.inputs['Saturation'].default_value = sat; l.new(t.outputs[0], h.inputs['Color']); bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .12; l.new(t.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal']); l.new(h.outputs[0], b.inputs['Base Color']); return h, g, bp
def snowy(m, h, g, lo, hi):          # snow lies on whatever faces the sky
    n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; s = n.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Normal'], s.inputs[0]); ns = n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 1.7; ns.inputs['Detail'].default_value = 8; l.new(g.outputs['Position'], ns.inputs['Vector'])
    ad = n.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; l.new(ns.outputs[0], ad.inputs[0]); ad.inputs[1].default_value = .5; l.new(s.outputs[2], ad.inputs[2]); r = n.new('ShaderNodeMapRange'); r.inputs[1].default_value = lo; r.inputs[2].default_value = hi; l.new(ad.outputs[0], r.inputs[0])
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; l.new(r.outputs[0], mx.inputs[0]); l.new(h.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (.62, .68, .76, 1); l.new(mx.outputs[2], b.inputs['Base Color'])
def add(name, v, f, m, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update(); me.materials.append(m); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    if smooth: me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
    return o
def grid(NX, NY, fn, m, name='g'):
    v = [fn(i/NX, j/NY) for i in range(NX+1) for j in range(NY+1)]; f = [(i*(NY+1)+j, (i+1)*(NY+1)+j, (i+1)*(NY+1)+j+1, i*(NY+1)+j+1) for i in range(NX) for j in range(NY)]; return add(name, v, f, m)
def light(kind, loc, tgt, power, col, size):
    d = bpy.data.lights.new('L', kind); d.energy = power; d.color = col
    if kind == 'AREA': d.size = size
    elif kind == 'SUN': d.angle = size
    else: d.shadow_soft_size = size
    o = bpy.data.objects.new('L', d); o.location = loc; o.rotation_euler = (Vector(tgt)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; sc.collection.objects.link(o); return o
def gltf(name):
    s = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=glob.glob(f'{A}/{name}/*.gltf')[0]); o = [o for o in bpy.data.objects if o not in s]; bpy.context.view_layer.update(); return o
def smooth(x): x = min(1, max(0, x)); return x*x*(3-2*x)
fbm = lambda p, o=5: sum(noise.noise(p*(2.03**i))*.5**i for i in range(o)); rdg = lambda p, o=5: sum((1-2*abs(noise.noise(p*(2.07**i))))*.5**i for i in range(o))
CY = 26.                                   # the cliff stands 26 m away
gz = lambda x, y: .22*fbm(Vector((x*.16, y*.16, 4)), 4)+.05*noise.noise(Vector((x*1.3, y*1.3, 2)))-.20*math.exp(-(x/1.3)**2)*(1 if y > 0 else 1)+.9*smooth((abs(x)-6)/14)*1.6
if SHOT in ('field', 'mouth', 'back'):
    sn = mat('snow', rough=.7); h, g, bp = tex(sn, 'snow_02', .35, 1.0, .4, .5); n, l = sn.node_tree.nodes, sn.node_tree.links     # ash and trodden ground down the middle
    bt = n.new('ShaderNodeTexImage'); bt.image = bpy.data.images.load(glob.glob(f'{A}/burned_ground_01/*diff*.jpg')[0]); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.4,)*3; l.new(g.outputs['Position'], mp.inputs[0]); l.new(mp.outputs[0], bt.inputs[0]); s = n.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Position'], s.inputs[0]); ab = n.new('ShaderNodeMath'); ab.operation = 'ABSOLUTE'; l.new(s.outputs[0], ab.inputs[0]); ns = n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 1.1; ns.inputs['Detail'].default_value = 7; l.new(g.outputs['Position'], ns.inputs['Vector']); ad = n.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; l.new(ns.outputs[0], ad.inputs[0]); ad.inputs[1].default_value = -4.6; l.new(ab.outputs[0], ad.inputs[2]); mr = n.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -2.0; mr.inputs[2].default_value = -.5; l.new(ad.outputs[0], mr.inputs[0]); mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; l.new(mr.outputs[0], mx.inputs[0]); l.new(bt.outputs[0], mx.inputs[6]); l.new(h.outputs[0], mx.inputs[7]); l.new(mx.outputs[2], n['Principled BSDF'].inputs['Base Color'])
    grid(420, 420, lambda u, v: (lambda x, y: (x, y, gz(x, y)))(-34+68*u, -9+46*v), sn, 'ground')
    rk = mat('rock', rough=.8); h, g, bp = tex(rk, 'rock_face_03', .11, .42, .9, .5); snowy(rk, h, g, .86, .98)
    def cliff(u, v):
        x = -46+92*u; z = -1+38*v; p = Vector((x*.07, z*.05, 1.7)); y = CY-3.2*rdg(p, 6)-.4*abs(x)*.35+z*.10+1.3*rdg(Vector((x*.25, z*.12, 8)), 4)*.5
        r = math.hypot((x+.5*noise.noise(Vector((z*.4, 0, 3))))/3.9, max(z, 0)/7.0)*(1+.22*noise.noise(Vector((x*.35, z*.35, 5)))); k = smooth((1.10-r)/.42); y = y*(1-k)+(CY+15)*k; return (x, y, z)
    cl_ = grid(560, 300, cliff, rk, 'cliff'); import bmesh; bm = bmesh.new(); bm.from_mesh(cl_.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y > CY+13.5], context='VERTS'); bm.to_mesh(cl_.data); bm.free()
    fm = bpy.data.materials.new('fire'); fm.use_nodes = True; n, l = fm.node_tree.nodes, fm.node_tree.links; n.clear(); o_ = n.new('ShaderNodeOutputMaterial'); em = n.new('ShaderNodeEmission'); l.new(em.outputs[0], o_.inputs[0]); g_ = n.new('ShaderNodeNewGeometry'); mp = n.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (0, 0, -2.2/4.6); mp.inputs['Scale'].default_value = (1/3.4, 0, 1/4.6); l.new(g_.outputs['Position'], mp.inputs[0]); ln = n.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; l.new(mp.outputs[0], ln.inputs[0]); ns = n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = .55; ns.inputs['Detail'].default_value = 7; l.new(g_.outputs['Position'], ns.inputs['Vector']); ad = n.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; l.new(ns.outputs[0], ad.inputs[0]); ad.inputs[1].default_value = .42; l.new(ln.outputs['Value'], ad.inputs[2]); rp = n.new('ShaderNodeValToRGB'); e_ = rp.color_ramp.elements; e_.new(.5); e_.new(.75)
    for q_, (p_, c_) in zip(e_, ((.12, (1, .46, .10)), (.45, (.95, .17, .015)), (.80, (.26, .024, .003)), (1., (.05, .004, .001)))): q_.position = p_; q_.color = (*c_, 1)
    l.new(ad.outputs[0], rp.inputs[0]); l.new(rp.outputs[0], em.inputs[0]); em.inputs[1].default_value = 1.9; add('fireplane', [(-12, CY+8.6, -2), (12, CY+8.6, -2), (12, CY+8.6, 14), (-12, CY+8.6, 14)], [(0, 1, 2, 3)], fm, False)
    for o in [light('AREA', (0, CY+7, 2.2), (0, 2, 0), 1500, (1, .30, .05), 2.4), light('POINT', (0, CY+5.0, 1.4), (0, 0, 0), 60, (1, .30, .05), .8)]: o.name = 'fire'
    light('AREA', (-14, -6, 20), (0, 14, 0), 1500, (.55, .75, 1), 9)
    S = gltf('antique_estoc'); body = [o for o in S if o.type == 'MESH'][0]; vs = [body.matrix_world@v.co for v in body.data.vertices]; zmin, zmax = min(v.z for v in vs), max(v.z for v in vs); wid = lambda lo, hi: max([abs(v.x) for v in vs if lo <= (v.z-zmin)/(zmax-zmin) <= hi] or [0]); up = wid(.6, 1) > wid(0, .4); print('SWORD', zmin, zmax, 'hilt up' if up else 'hilt down')
    base = body.matrix_world.copy(); base.translation = Vector(); body.hide_render = True
    SH = gltf('kite_shield'); shm = [o for o in SH if o.type == 'MESH']
    for o in shm: o.hide_render = True
    pts = [(-1.35, -3.6), (1.75, -2.2), (-2.6, -.6)]; k = 0
    while len(pts) < 99 and k < 60000:
        k += 1; y = -2+22*random.random()**.85; x = random.uniform(-1, 1)*(3.0+y*.50)
        if abs(x) < .95+.02*y or any(math.hypot(x-p, (y-q)) < .62 for p, q in pts): continue
        pts.append((x, y))
    print('SWORDS', len(pts))
    for i, (x, y) in enumerate(pts):
        q = body.copy(); sc.collection.objects.link(q); q.parent = None; q.hide_render = False; sk = random.uniform(1.12, 1.34); tilt = Matrix.Rotation(random.gauss(0, .13), 4, 'X')@Matrix.Rotation(random.gauss(0, .15), 4, 'Y')@Matrix.Rotation(random.uniform(0, 6.28) if i > 2 else .5*i, 4, 'Z'); fl = Matrix.Identity(4) if up else Matrix.Rotation(math.pi, 4, 'X'); zl = zmin if up else -zmax
        q.matrix_world = Matrix.Translation((x, y, gz(x, y)-.30-random.random()*.12))@tilt@Matrix.Diagonal((sk, sk, sk, 1))@Matrix.Translation((0, 0, -zl))@fl@base
        if i in (1, 7) or (i > 8 and random.random() < .10):
            T = Matrix.Translation((x+random.uniform(-.1, .1), y-.16, gz(x, y)+.02))@Matrix.Rotation(random.uniform(-.9, .9), 4, 'Z')@Matrix.Rotation(-.27, 4, 'X')@Matrix.Rotation(random.uniform(-.25, .25), 4, 'Y')
            bb = [o.matrix_world@Vector(b_) for o in shm for b_ in o.bound_box]; zl2 = min(b_.z for b_ in bb)
            for o in shm: r = o.copy(); sc.collection.objects.link(r); r.parent = None; r.hide_render = False; r.matrix_world = T@Matrix.Translation((0, 0, -zl2-.12))@o.matrix_world
if SHOT == 'field': c.max_bounces = 2; c.use_adaptive_sampling = True; c.adaptive_threshold = .1
KN = None
if SHOT in ('knight',):
    steel = mat('steel', (.20, .205, .215), .34, Metallic=1.); n, l = steel.node_tree.nodes, steel.node_tree.links; ns = n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 9; ns.inputs['Detail'].default_value = 9; rp = n.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = .35; rp.color_ramp.elements[0].color = (.22,)*3+(1,); rp.color_ramp.elements[1].position = .7; rp.color_ramp.elements[1].color = (.62,)*3+(1,); tc = n.new('ShaderNodeTexCoord'); l.new(tc.outputs['Object'], ns.inputs['Vector']); l.new(ns.outputs[0], rp.inputs[0]); l.new(rp.outputs[0], n['Principled BSDF'].inputs['Roughness']); bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .16; bp.inputs['Distance'].default_value = .01; l.new(ns.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], n['Principled BSDF'].inputs['Normal'])
    mail = mat('mail', (.09, .09, .095), .45, Metallic=.9); n, l = mail.node_tree.nodes, mail.node_tree.links; vo = n.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 95; tc = n.new('ShaderNodeTexCoord'); l.new(tc.outputs['Object'], vo.inputs['Vector']); bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .9; bp.inputs['Distance'].default_value = .008; l.new(vo.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], n['Principled BSDF'].inputs['Normal'])
    cloth = mat('cloth', (.050, .044, .042), .9, Sheen_Weight=.3); brass = mat('brass', (.42, .25, .09), .38, Metallic=1.); ember = mat('ember', (0, 0, 0), 1, Emission_Color=(1, .28, .04, 1), Emission_Strength=9.)
    n, l = cloth.node_tree.nodes, cloth.node_tree.links; tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Object'], sp.inputs[0])
    def mth(op, a_, b_=None):
        x = n.new('ShaderNodeMath'); x.operation = op
        for i, q in enumerate((a_, b_)):
            if q is None: continue
            if isinstance(q, (int, float)): x.inputs[i].default_value = q
            else: l.new(q, x.inputs[i])
        return x.outputs[0]
    ax = mth('ABSOLUTE', sp.outputs[0]); zz = sp.outputs[2]; up_ = mth('MULTIPLY', mth('LESS_THAN', ax, .024), mth('GREATER_THAN', zz, .62)); ac = mth('MULTIPLY', mth('LESS_THAN', mth('ABSOLUTE', mth('SUBTRACT', zz, 1.27)), .026), mth('LESS_THAN', ax, .115)); cr = mth('MULTIPLY', mth('MAXIMUM', up_, ac), mth('LESS_THAN', sp.outputs[1], 0.)); ns = n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 14; ns.inputs['Detail'].default_value = 9; l.new(tc.outputs['Object'], ns.inputs['Vector']); cr = mth('MULTIPLY', cr, mth('MULTIPLY', mth('GREATER_THAN', ns.outputs[0], .40), ns.outputs[0])); mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; l.new(cr, mx.inputs[0]); mx.inputs[6].default_value = (.050, .044, .042, 1); mx.inputs[7].default_value = (.85, .80, .70, 1); l.new(mx.outputs[2], n['Principled BSDF'].inputs['Base Color']); bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .35; bp.inputs['Distance'].default_value = .02; l.new(ns.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], n['Principled BSDF'].inputs['Normal'])
    skin = bpy.data.materials.new('wing'); skin.use_nodes = True; n, l = skin.node_tree.nodes, skin.node_tree.links; b = n['Principled BSDF']; b.inputs['Base Color'].default_value = (.035, .02, .018, 1); b.inputs['Roughness'].default_value = .5; tr = n.new('ShaderNodeBsdfTranslucent'); mix = n.new('ShaderNodeMixShader'); mix.inputs[0].default_value = .55; l.new(b.outputs[0], mix.inputs[1]); l.new(tr.outputs[0], mix.inputs[2]); l.new(mix.outputs[0], n['Material Output'].inputs[0])
    uv = n.new('ShaderNodeUVMap'); vo = n.new('ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = 13.; vo.inputs['Randomness'].default_value = 1.0; l.new(uv.outputs[0], vo.inputs['Vector']); rp = n.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = .0; rp.color_ramp.elements[0].color = (.20, .030, .010, 1); rp.color_ramp.elements[1].position = .035; rp.color_ramp.elements[1].color = (.46, .095, .028, 1); l.new(vo.outputs[0], rp.inputs[0]); ns = n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 2.6; ns.inputs['Detail'].default_value = 10; l.new(uv.outputs[0], ns.inputs['Vector']); mm = n.new('ShaderNodeMix'); mm.data_type = 'RGBA'; mm.blend_type = 'MULTIPLY'; mm.inputs[0].default_value = 1.; l.new(rp.outputs[0], mm.inputs[6]); l.new(ns.outputs[0], mm.inputs[7]); l.new(mm.outputs[2], tr.inputs[0]); bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .03; l.new(ns.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal']); l.new(bp.outputs[0], tr.inputs[1])
    bone = mat('bone', (.022, .016, .014), .4, Coat_Weight=.3)
    def loft(secs, m, seg=96, fold=None, name='loft', cap=True):
        v, f = [], []
        for cx, cy, z, rx, ry in secs:
            for j in range(seg): q = 2*math.pi*j/seg; k = 1+(fold(q, z) if fold else 0); v.append((cx+rx*k*math.cos(q), cy+ry*k*math.sin(q), z))
        for i in range(len(secs)-1):
            for j in range(seg): k = (j+1) % seg; f.append((i*seg+j, i*seg+k, (i+1)*seg+k, (i+1)*seg+j))
        if cap: f += [tuple(range(seg-1, -1, -1)), tuple(range((len(secs)-1)*seg, len(secs)*seg))]
        return add(name, v, f, m)
    def lerpk(K, z):
        for p, q in zip(K, K[1:]):
            if p[0] <= z <= q[0]: t = smooth((z-p[0])/(q[0]-p[0])); return [x+(y-x)*t for x, y in zip(p[1:], q[1:])]
        return K[-1][1:]
    def tube(P, R, m, seg=20, name='tube', wob=0):
        P = [Vector(p) for p in P]; v, f = [], []
        for i, p in enumerate(P):
            t = (P[min(i+1, len(P)-1)]-P[max(i-1, 0)]).normalized(); s = t.cross(Vector((.02, 1, .01))).normalized(); u = s.cross(t)
            for j in range(seg): q = 2*math.pi*j/seg; v.append(p+(s*math.cos(q)+u*math.sin(q))*R[i]*(1+wob*noise.noise((i*.7, math.cos(q)*2, math.sin(q)*2))))
        for i in range(len(P)-1):
            for j in range(seg): k = (j+1) % seg; f.append((i*seg+j, i*seg+k, (i+1)*seg+k, (i+1)*seg+j))
        f += [tuple(range(seg-1, -1, -1)), tuple(range((len(P)-1)*seg, len(P)*seg))]; return add(name, v, f, m)
    def spl(P, N):
        P = [Vector(p) for p in P]; o = []
        for i in range(N+1):
            t = i/N*(len(P)-1); k = min(int(t), len(P)-2); u = t-k; a_, b_, c_, d_ = P[max(0, k-1)], P[k], P[k+1], P[min(len(P)-1, k+2)]; o.append(.5*((2*b_)+(c_-a_)*u+(2*a_-5*b_+4*c_-d_)*u*u+(3*b_-a_-3*c_+d_)*u**3))
        return o
    def ball(p, s, m):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=28, radius=1, location=p); o = bpy.context.object; o.scale = s; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
    B0 = set(sc.objects)
    # great helm: flat crown, sloped sides, keel in front, slit and breaths
    def helm(q, z): fr = max(0, -math.sin(q)); return .10*fr**8+.02*fr**2
    loft([(0, 0, z, r, r*1.10) for z, r in ((1.565, .118), (1.57, .124), (1.62, .127), (1.70, .130), (1.792, .131), (1.796, .136), (1.806, .136), (1.81, .131), (1.88, .118), (1.905, .108), (1.915, .085), (1.92, .02))], steel, 120, helm, 'helm')
    for s in (-1, 1):
        v, f = [], []                             # the slit: a glowing strip just proud of the steel
        for i in range(17):
            q = -math.pi/2+s*(.10+.80*i/16); k = 1+helm(q, 0); r = .1335; x, y = r*k*math.cos(q), r*1.10*k*math.sin(q); h = .0075*math.sin(math.pi*(i+1.2)/18)**.5; v += [(x, y, 1.762-h), (x, y, 1.762+h)]
        for i in range(16): f.append((2*i, 2*i+2, 2*i+3, 2*i+1))
        add('slit', v, f, ember, False)
        for i in range(4):
            for j in range(3): q = -math.pi/2+s*(.24+.15*i); k = 1+helm(q, 0); ball((.128*k*math.cos(q), .128*1.1*k*math.sin(q), 1.69-.030*j), (.0052, .0052, .0052), ember)
    tube([(0, -.1335*1.1*1.122-.002, z) for z in (1.60, 1.70, 1.80)], [.0085]*3, brass, 10); 
    loft([(0, 0, z, x, y) for z, x, y in ((1.40, .235, .165), (1.46, .215, .155), (1.52, .165, .135), (1.57, .128, .125), (1.60, .122, .122))], mail, 80, lambda q, z: .02*math.sin(9*q)*(z < 1.5))
    K = [(.30, .30, .22), (.62, .265, .20), (1.0, .205, .155), (1.06, .20, .152), (1.25, .245, .172), (1.42, .235, .15), (1.50, .15, .12)]
    SUR = loft([(0, 0, z, *lerpk(K, z)) for z in [.30+1.2*i/120 for i in range(121)]], cloth, 160, lambda q, z: max(0, 1-z)**1.0*(.11*math.sin(8*q+1.3*noise.noise((z*2, 1, 0)))+.05*math.sin(15*q+3*z))+.035*noise.noise((math.cos(q)*2, math.sin(q)*2, z*4))-.35*max(0, .95-z)*max(0, math.cos((q+math.pi/2)*1))**40)
    loft([(0, 0, z, r*1.03, r*.78) for z, r in ((1.0, .212), (1.005, .216), (1.045, .216), (1.05, .212))], brass, 80)
    for s in (-1, 1):
        for k in range(4): ball((s*(.262+.012*k), 0, 1.445-.052*k), (.112-.008*k, .118-.006*k, .066), steel)
        tube(spl([(s*.24, 0, 1.42), (s*.33, -.01, 1.24), (s*.345, -.05, 1.07)], 14), [.068]*8+[.062]*7, mail); ball((s*.342, -.03, 1.085), (.066, .07, .066), steel); tube(spl([(s*.343, -.05, 1.08), (s*.335, -.12, .94), (s*.325, -.17, .84)], 10), [.056, .060, .062, .061, .058, .054, .050, .046, .052, .058, .062], steel); ball((s*.322, -.19, .79), (.050, .056, .062), steel)
    # the sword he carries, point down
    S = gltf('antique_estoc'); body = [o for o in S if o.type == 'MESH'][0]; vs = [body.matrix_world@v.co for v in body.data.vertices]; zmin, zmax = min(v.z for v in vs), max(v.z for v in vs); wid = lambda lo, hi: max([abs(v.x) for v in vs if lo <= (v.z-zmin)/(zmax-zmin) <= hi] or [0]); up = wid(.6, 1) > wid(0, .4); mw = body.matrix_world.copy(); body.parent = None
    fl = Matrix.Identity(4) if up else Matrix.Rotation(math.pi, 4, 'X'); zt = zmax if up else -zmin; body.matrix_world = Matrix.Translation((.322, -.19, .95))@Matrix.Rotation(-.20, 4, 'X')@Matrix.Rotation(.10, 4, 'Y')@Matrix.Rotation(.6, 4, 'Z')@Matrix.Translation((0, 0, -zt+.02))@fl@mw
    KN = bpy.data.objects.new('kn', None); sc.collection.objects.link(KN)
    for o in set(sc.objects)-B0-{KN}:
        if o.parent is None: m0 = o.matrix_world.copy(); o.parent = KN; o.matrix_world = m0
    LEGS = []
    for s in (-1, 1):
        e = bpy.data.objects.new('leg', None); sc.collection.objects.link(e); e.location = (s*.115, 0, .78); e.parent = KN; b4 = set(sc.objects)
        tube([(0, 0, z) for z in (0, -.12, -.26, -.36)], [.095, .09, .078, .068], steel); ball((0, -.02, -.375), (.072, .078, .075), steel); tube([(0, .0, z) for z in (-.38, -.46, -.56, -.66, -.73)], [.062, .068, .062, .050, .048], steel); tube([(0, y, -.745+.006*(y < -.1)) for y in (.05, 0, -.06, -.13, -.19, -.22)], [.045, .050, .050, .046, .034, .012], steel)
        for o in set(sc.objects)-b4: o.parent = e; o.matrix_parent_inverse = Matrix.Identity(4)
        LEGS.append(e)
    # the wings: bones and skin, from folded (a cloak on his back) to spread
    F0 = dict(sh=(.13, .16, 1.44), el=(.30, .25, 1.10), wr=(.25, .27, 1.50), t=[(.36, .34, .20), (.30, .38, .12), (.21, .42, .10), (.12, .42, .16)], hip=(.05, .24, .75))
    F1 = dict(sh=(.13, .16, 1.44), el=(.92, .42, 1.86), wr=(1.72, .38, 2.92), t=[(4.55, .55, 3.20), (4.35, .62, 1.72), (3.35, .66, .62), (2.05, .60, .22)], hip=(.14, .24, .80))
    def wing(s, lift, fan, wind):
        pt = lambda a_, b_, k: Vector(a_).lerp(Vector(b_), k); sh = pt(F0['sh'], F1['sh'], lift); el = pt(F0['el'], F1['el'], lift); wr = pt(F0['wr'], F1['wr'], lift); wr.x += .35*math.sin(math.pi*lift)*-.4; hip = pt(F0['hip'], F1['hip'], lift); tips = []
        for i, (p, q) in enumerate(zip(F0['t'], F1['t'])):
            d0, d1 = Vector(p)-Vector(F0['wr']), Vector(q)-Vector(F1['wr']); L_ = d0.length+(d1.length-d0.length)*smooth((lift+fan)/2); a0 = math.atan2(d0.x, -d0.z); a1 = math.atan2(d1.x, -d1.z); g_ = a0+(a1-a0)*(fan*(1-.10*i)+(.10*i)*fan**2); y_ = d0.y+(d1.y-d0.y)*fan; tips.append(wr+Vector((math.sin(g_)*L_, y_+.10*wind*math.sin(i*1.3+wind*2), -math.cos(g_)*L_)))
        mir = lambda p: Vector((p.x*s, p.y, p.z)); C = []
        for i, tp in enumerate(tips): mid = wr.lerp(tp, .5)+Vector((.10*(tp-wr).length*(.5 if i < 2 else .2)*fan, -.05, .09*(tp-wr).length*fan)); C.append(spl([wr, mid, tp], 26))
        C.append(spl([wr, wr.lerp(el, .55)+Vector((0, .02, -.04)), el, hip], 26)); ob = []
        ob.append(tube([mir(p) for p in spl([sh, el], 6)], [.060, .054, .048, .044, .044, .048, .052], bone, wob=.25)); ob.append(tube([mir(p) for p in spl([el, el.lerp(wr, .5)+Vector((.04, 0, .02)), wr], 12)], [.050-.0016*i for i in range(13)], bone, wob=.25)); ob.append(tube([mir(wr+Vector((-.02, 0, 0))), mir(wr+Vector((-.03, -.06, .14))*(.12+.88*lift)), mir(wr+Vector((.05, -.10, .24))*(.12+.88*lift))], [.03, .02, .002], bone))
        for cv in C[:-1]: ob.append(tube([mir(p) for p in cv], [.027*(1-.78*i/26)+.003 for i in range(27)], bone, 12, wob=.2))
        for i in range(4):
            A_, B_ = C[i], C[i+1]; M_, N_ = 20, 26; v, f, uvs = [], [], []
            for a1 in range(N_+1):
                for b1 in range(M_+1):
                    v_ = b1/M_; u_ = a1/N_*(1-(.20+.16*fan)*math.sin(math.pi*v_)**.8*(1 if i < 3 else .55)); x_ = u_*N_; k_ = min(int(x_), N_-1); t_ = x_-k_; p = A_[k_].lerp(A_[k_+1], t_).lerp(B_[k_].lerp(B_[k_+1], t_), v_); p = p+Vector((0, (.24*fan+.05)*math.sin(math.pi*v_)*u_+.03*noise.noise((u_*5, v_*4+i, wind)), 0)); v.append(mir(p)); uvs.append((u_*2.4+i*.3, v_*1.1+i))
            for a1 in range(N_):
                for b1 in range(M_): q = a1*(M_+1)+b1; f.append((q, q+1, q+M_+2, q+M_+1))
            o = add('skin', v, f, skin); ul = o.data.uv_layers.new(name='UVMap'); 
            for lp in o.data.loops: ul.data[lp.index].uv = uvs[lp.vertex_index]
            ob.append(o)
        for o in ob: o.parent = KN
        return ob
    fire = light('AREA', (0, 7.5, 2.7), (0, 0, 1.5), 1500, (1, .36, .08), 4.4); fire2 = light('AREA', (-3.4, 3.2, .5), (0, 0, 1.2), 210, (1, .30, .06), 1.2); fire3 = light('AREA', (3.4, 3.2, .5), (0, 0, 1.2), 210, (1, .30, .06), 1.2); cold = light('AREA', (-5, -7, 5.5), (0, 0, 1.3), 300, (.50, .70, 1), 3.2)
    sc.render.film_transparent = True; sc.render.image_settings.color_mode = 'RGBA'
    def pose(f):     # f 0..150: he walks out, stands, and then they open
        wk = min(1, f/62); y = 4.2*(1-wk)**1.0; ph = f/62*3*math.pi if f < 62 else 3*math.pi; amp = .34*min(1, (62-f)/10) if f < 62 else 0; KN.location = (0, y, .022*abs(math.cos(ph))*(amp > 0)*(amp/.34)); KN.rotation_euler = (0, .012*math.sin(ph)*(amp/.34), 0)
        for s, L_ in zip((-1, 1), LEGS): L_.rotation_euler = (s*amp*math.sin(ph), 0, 0)
        lift = smooth((f-70)/30); fan = smooth((f-80)/40); over = .05*math.sin(max(0, f-104)*.16)*math.exp(-max(0, f-104)/22)*(f > 104); wind = .25*math.sin(f*.09); fan = min(1.03, fan+over)
        for o in [o for o in sc.objects if o.get('w')]: bpy.data.objects.remove(o)
        for s in (-1, 1):
            for o in wing(s, lift, fan, wind+(.1 if s > 0 else 0)): o['w'] = 1
        ember.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 3.0+9*smooth((f-66)/40)+.7*math.sin(f*1.7)
cam = bpy.data.cameras.new('C'); co = bpy.data.objects.new('C', cam); sc.collection.objects.link(co); sc.camera = co
def look(loc, tgt, lens, foc=None, stop=2.): co.location = loc; co.rotation_euler = (Vector(tgt)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); cam.lens = lens; cam.dof.use_dof = foc is not None; cam.dof.focus_distance = foc or 1; cam.dof.aperture_fstop = stop
for f in FR:
    if SHOT == 'field': t = f/84; look((-.15+.25*t, -8.4+5.2*t, .62+.85*t), (0, 16, 3.6-.5*t), 30, 6.5, .9)
    elif SHOT == 'mouth': t = f/60; look((0, 7.0+1.7*t, .95), (0, 26, 3.1), 40, 15, 1.2)
    elif SHOT == 'back': look((0, 11.5, .62), (0, 26, 3.6), 32)
    elif SHOT == 'knight' and len(a) > 6: pose(f); [setattr(o, 'hide_render', True) for o in sc.objects if o.get('w')]; t = (f-60)/50; look((0, -5.6+.5*t, 1.35), (0, 0, 1.52+.05*t), 125)
    else: pose(f); look((0, -5.6, .55), (0, 0, 1.62), 34)
    for o in sc.objects:
        if o.name.startswith('fire') and SHOT in ('field', 'mouth', 'back') and o.type == 'LIGHT': pass
    if SHOT == 'knight' and len(a) <= 6: r = sc.render; r.use_border = f < 74; r.use_crop_to_border = False; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = .34, .66, 0, .80
    sc.render.filepath = f'{OUT}/{SHOT}{"_close" if len(a) > 6 else ""}_{f:04d}.png'; bpy.ops.render.render(write_still=True)
