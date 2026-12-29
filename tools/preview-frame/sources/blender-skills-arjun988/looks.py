"""One model, three looks. blender -b --disable-autoexec --factory-startup -P looks.py -- <out> <console|blocks|comic> <frames a-b[/step] or a,b> [width]
console: few polygons, 64 px textures without smoothing, corners that snap to the pixel grid, fog, one lamp (320x180).
blocks: every shape filled into one 0.13 m grid, 24 flat colours. comic: colour, light and shape as separate plates; ink.py prints them."""
import bpy, sys, os, math, numpy as np
from mathutils import Matrix, Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import model as M
a = sys.argv[sys.argv.index('--')+1:]; OUT, LOOK, fr = a[:3]; FR = [int(x) for x in fr.split(',')] if '-' not in fr else list(range(int(fr.split('-')[0]), int(fr.split('-')[1].split('/')[0])+1, int(fr.split('/')[1]) if '/' in fr else 1)); PX = int(a[3]) if len(a) > 3 else {'console': 320, 'blocks': 1280, 'comic': 1920}[LOOK]
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.use_denoising = LOOK == 'blocks'; c.samples = {'console': 12, 'blocks': 14, 'comic': 6}[LOOK]; c.max_bounces = 3 if LOOK == 'blocks' else 1; c.caustics_reflective = c.caustics_refractive = False
sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = -.12 if LOOK == 'blocks' else 0; sc.render.resolution_x, sc.render.resolution_y = PX, PX*9//16; sc.render.image_settings.file_format = 'PNG'; sc.render.filter_size = .5 if LOOK == 'console' else 1.5
w = bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True; BG = w.node_tree.nodes['Background']; lin = lambda h: tuple((int(h[i:i+2], 16)/255)**2.2 for i in (1, 3, 5))
cd = bpy.data.cameras.new('C'); CO = bpy.data.objects.new('C', cd); sc.collection.objects.link(CO); sc.camera = CO; cd.sensor_width = 36
def lamp(kind, loc, tgt, e, col, size):
    d = bpy.data.lights.new('L', kind); d.energy = e; d.color = col
    if kind == 'SUN': d.angle = size
    elif kind == 'AREA': d.size = size
    else: d.shadow_soft_size = size
    o = bpy.data.objects.new('L', d); o.location = loc; o.rotation_euler = (Vector(tgt)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o); return o
FIRE = None
if LOOK == 'console': BG.inputs[0].default_value = (*lin('#1d2b33'), 1); BG.inputs[1].default_value = .75; lamp('SUN', (-6, -8, 9), (0, 0, 0), 2.4, (1, .80, .55), .02); lamp('POINT', (4.5, -3.4, 2.2), (0, 0, 0), 260, (1, .62, .2), .1)
elif LOOK == 'blocks': BG.inputs[0].default_value = (*lin('#6f8fc4'), 1); BG.inputs[1].default_value = .55; lamp('SUN', (-7, -8, 8), (0, 0, 0), 3.1, (1, .83, .62), .03); N_, L_ = w.node_tree.nodes, w.node_tree.links; tc = N_.new('ShaderNodeTexCoord'); sx = N_.new('ShaderNodeSeparateXYZ'); rp = N_.new('ShaderNodeValToRGB'); L_.new(tc.outputs['Generated'], sx.inputs[0]); L_.new(sx.outputs['Z'], rp.inputs[0]); L_.new(rp.outputs[0], BG.inputs[0]); e_ = rp.color_ramp.elements; e_[0].position, e_[0].color = .0, (*lin('#ffc08a'), 1); e_[1].position, e_[1].color = .42, (*lin('#3f6fc0'), 1); q_ = e_.new(.14); q_.color = (*lin('#b7a4bb'), 1); FIRE = lamp('POINT', (0, 0, 0), (0, 0, 0), 0, (1, .42, .10), .5)
else: BG.inputs[0].default_value = (1, 1, 1, 1); SUN = lamp('SUN', (-7, -7, 8.5), (0, 0, 0), 3.0, (1, 1, 1), .004)
MAT = {}
def emis(m, col): n, l = m.node_tree.nodes, m.node_tree.links; n.clear(); o = n.new('ShaderNodeOutputMaterial'); e = n.new('ShaderNodeEmission'); l.new(e.outputs[0], o.inputs[0]); e.inputs[0].default_value = (*col, 1); return n, l, e, o
def mat(col):
    if col in MAT: return MAT[col]
    m = bpy.data.materials.new(col); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; L = lin(M.PAL[col]); b = n['Principled BSDF']; b.inputs['Roughness'].default_value = 1. if LOOK == 'console' else .75; b.inputs['Specular IOR Level'].default_value = 0 if LOOK == 'console' else .25; glow = {'fire1': 3.6, 'fire2': 3.0, 'fire3': 2.6, 'spark': 5, 'eye': 1.6}.get(col)
    if LOOK == 'comic' or LOOK == 'blocks' and col[:4] == 'fire':     # flat colour plate
        n, l, e, o = emis(m, L); e.inputs[1].default_value = {'fire1': 1.5, 'fire2': 1.35, 'fire3': 1.25}[col] if LOOK == 'blocks' else 1
    elif LOOK == 'console':                                       # a 64 px texture, no smoothing; fog by distance
        r = np.random.RandomState(abs(hash(col)) % 999 if False else sum(map(ord, col))); g = r.rand(64, 64)*.5+np.kron(r.rand(16, 16), np.ones((4, 4)))*.5
        if col in ('stone', 'ground'): g[::16] *= .35; g[:, ::16] *= .45
        if col in ('dragon', 'belly', 'wing'): yy, xx = np.mgrid[0:64, 0:64]; g = g*.6+.4*(((xx+(yy//8 % 2)*4) % 8 > 1) & (yy % 8 > 1))
        px = np.ones((64, 64, 4), np.float32); px[:, :, :3] = np.array([int(M.PAL[col][i:i+2], 16)/255 for i in (1, 3, 5)])*(.58+.60*g[:, :, None]); im = bpy.data.images.new(col, 64, 64); im.pixels = px.clip(0, 1).ravel(); t = n.new('ShaderNodeTexImage'); t.image = im; t.interpolation = 'Closest'; uv = n.new('ShaderNodeUVMap'); l.new(uv.outputs[0], t.inputs[0]); l.new(t.outputs[0], b.inputs['Base Color'])
        if glow: b.inputs['Emission Color'].default_value = (*L, 1); b.inputs['Emission Strength'].default_value = glow*.5
        z = n.new('ShaderNodeCameraData'); mr = n.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 14.5; mr.inputs[2].default_value = 29; l.new(z.outputs['View Z Depth'], mr.inputs[0]); e = n.new('ShaderNodeEmission'); e.inputs[0].default_value = (*lin('#22323a'), 1); mx = n.new('ShaderNodeMixShader'); l.new(mr.outputs[0], mx.inputs[0]); l.new(b.outputs[0], mx.inputs[1]); l.new(e.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], n['Material Output'].inputs[0])
    else:
        at = n.new('ShaderNodeAttribute'); at.attribute_name = 'tone'; h = n.new('ShaderNodeHueSaturation'); h.inputs['Color'].default_value = (*L, 1); l.new(at.outputs['Fac'], h.inputs['Value']); l.new(h.outputs[0], b.inputs['Base Color'])
        if glow: b.inputs['Emission Color'].default_value = (*L, 1); b.inputs['Emission Strength'].default_value = glow*.55
        if col in ('steel', 'gold', 'blade'): b.inputs['Metallic'].default_value = .5; b.inputs['Roughness'].default_value = .42
    MAT[col] = m; return m
def mesh(v, f, col, uv=None, smooth=False, tone=None):
    me = bpy.data.meshes.new('m'); me.from_pydata(v.tolist(), [], f); me.materials.append(mat(col)); smooth and me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
    if uv is not None: u = me.uv_layers.new(name='UVMap'); ix = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', ix); u.data.foreach_set('uv', np.asarray(uv, np.float32)[ix].ravel())
    if tone is not None: me.attributes.new('tone', 'FLOAT', 'FACE').data.foreach_set('value', np.asarray(tone, np.float32))
    me.update(); o = bpy.data.objects.new('m', me); sc.collection.objects.link(o); TMP.append(o); return o
TMP = []; VX = .13
def tris(v, f):
    t = []
    for q in f:
        for i in range(1, len(q)-1): t.append((q[0], q[i], q[i+1]))
    return v[np.array(t)]
CUBE = [((1, 0, 0), [(1, 0, 0), (1, 1, 0), (1, 1, 1), (1, 0, 1)]), ((-1, 0, 0), [(0, 0, 0), (0, 0, 1), (0, 1, 1), (0, 1, 0)]), ((0, 1, 0), [(0, 1, 0), (0, 1, 1), (1, 1, 1), (1, 1, 0)]), ((0, -1, 0), [(0, 0, 0), (1, 0, 0), (1, 0, 1), (0, 0, 1)]), ((0, 0, 1), [(0, 0, 1), (1, 0, 1), (1, 1, 1), (0, 1, 1)]), ((0, 0, -1), [(0, 0, 0), (0, 1, 0), (1, 1, 0), (1, 0, 0)])]
KEYS = list(M.PAL); PRI = {k: i for i, k in enumerate(['ground', 'gold', 'stone', 'dragon', 'belly', 'wing', 'steel', 'cape', 'leather', 'spike', 'horn', 'tongue', 'tooth', 'blade', 'eye', 'dark', 'spark', 'fire3', 'fire2', 'fire1'])}
def voxels(parts):
    P_, K_ = [], []
    for v, f, col, uv, s in parts:
        T = tris(v, f); A = T[:, 1]-T[:, 0]; B = T[:, 2]-T[:, 0]; L_ = np.maximum(np.linalg.norm(A, axis=1), np.linalg.norm(B, axis=1)); n = np.clip(np.ceil(L_/(VX*.55)).astype(int), 1, 60)
        for q in np.unique(n):
            i = n == q; g = np.array([(x, y) for x in range(q+1) for y in range(q+1-x)], float)/q; pts = T[i, 0][:, None]+A[i][:, None]*g[None, :, :1]+B[i][:, None]*g[None, :, 1:]; pts = np.floor(pts.reshape(-1, 3)/VX).astype(np.int64); pts = np.unique(pts, axis=0); P_.append(pts); K_.append(np.full(len(pts), PRI[col]))
    P = np.concatenate(P_); K = np.concatenate(K_); O = 400; key = ((P[:, 0]+O)*1000+P[:, 1]+O)*1000+P[:, 2]+O; o = np.lexsort((-K, key)); key, K, P = key[o], K[o], P[o]; first = np.r_[True, key[1:] != key[:-1]]; return key[first], K[first], P[first]
def blocks(parts):
    key, K, P = voxels(parts); F0 = PRI['fire3']; r_ = np.random.RandomState(int(sc.get('f', 0))).rand(len(K)); hot = K >= F0; keep = ~(hot & (r_ > .93)); K = np.where(hot, np.where(r_ < .16, F0+2, np.where(r_ < .60, F0+1, F0)), K)*1; K[hot & (K == F0) & (np.r_[0, np.diff(P[:, 0])] == 0) & (r_ > .80)] = F0+1; key, K, P = key[keep], K[keep], P[keep]; names = {v: k for k, v in PRI.items()}; off = {(1, 0, 0): 1000000, (-1, 0, 0): -1000000, (0, 1, 0): 1000, (0, -1, 0): -1000, (0, 0, 1): 1, (0, 0, -1): -1}; h = np.sin(key*12.9898)*43758.5453; tone = .84+.32*(h-np.floor(h)); acc = {}
    for d, q in CUBE:
        nb = key+off[d]; j = np.clip(np.searchsorted(key, nb), 0, len(key)-1); vis = key[j] != nb
        if d == (0, 0, -1): vis &= P[:, 2] > 2
        for k_ in np.unique(K[vis]): i = vis & (K == k_); v = (P[i][:, None]+np.array(q)[None])*VX; acc.setdefault(k_, []).append((v.reshape(-1, 3), tone[i]))
    for k_, L_ in acc.items(): v = np.concatenate([x for x, _ in L_]); mesh(v, [(4*i, 4*i+1, 4*i+2, 4*i+3) for i in range(len(v)//4)], names[k_], tone=np.concatenate([t for _, t in L_]))
def override(kind):
    m = bpy.data.materials.new(kind); m.use_nodes = True
    if kind == 'normal': n, l, e, o = emis(m, (1, 1, 1)); g = n.new('ShaderNodeNewGeometry'); t = n.new('ShaderNodeVectorTransform'); t.vector_type = 'NORMAL'; t.convert_from, t.convert_to = 'WORLD', 'CAMERA'; l.new(g.outputs['Normal'], t.inputs[0]); q = n.new('ShaderNodeVectorMath'); q.operation = 'MULTIPLY_ADD'; l.new(t.outputs[0], q.inputs[0]); q.inputs[1].default_value = (.5,)*3; q.inputs[2].default_value = (.5,)*3; l.new(q.outputs[0], e.inputs[0])
    if kind == 'depth': n, l, e, o = emis(m, (1, 1, 1)); z = n.new('ShaderNodeCameraData'); mr = n.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 5; mr.inputs[2].default_value = 25; l.new(z.outputs['View Z Depth'], mr.inputs[0]); l.new(mr.outputs[0], e.inputs[0])
    if kind == 'light': b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.8, .8, .8, 1); b.inputs['Specular IOR Level'].default_value = 0; b.inputs['Roughness'].default_value = 1
    return m
OV = {k: override(k) for k in ('normal', 'depth', 'light')} if LOOK == 'comic' else {}
for f in FR:
    for o in TMP: m_ = o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(m_)
    TMP.clear(); t = f/30; loc, tgt, lens = M.CAM(t); CO.location = loc; CO.rotation_euler = (Vector(tgt)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); cd.lens = lens; bpy.context.view_layer.update(); tq = math.floor(t*15)/15 if LOOK == 'console' else t; parts, p = M.scene(tq, {'console': 0, 'blocks': 1, 'comic': 2}[LOOK])
    if LOOK == 'blocks':
        sc['f'] = f; blocks(parts); FIRE.data.energy = 2600*p['fire']*(1+.15*math.sin(t*31)); mo = M.HEAD['mouth']; FIRE.location = (mo+M.V(p['kx'], -1.45, 1))/2+M.V(0, -.9, .5)
    elif LOOK == 'console':
        W = np.array(CO.matrix_world); iv = np.linalg.inv(W); fx = lens/36*2*PX/2                # corners snap to whole pixels, as that machine did
        for v, fa, col, uv, s in parts: q = (np.c_[v, np.ones(len(v))]@iv.T)[:, :3]; z = np.minimum(q[:, 2], -.5); sx, sy = np.round(q[:, 0]/-z*fx), np.round(q[:, 1]/-z*fx); q = np.c_[sx/fx*-z, sy/fx*-z, z]; v2 = (np.c_[q, np.ones(len(q))]@W.T)[:, :3]; mesh(v2, fa, col, uv)
    else:
        for v, fa, col, uv, s in parts: mesh(v, fa, col, None, s)
    if LOOK == 'comic':
        vl = bpy.context.view_layer
        for k in ('colour', 'normal', 'depth', 'light'): vl.material_override = OV.get(k); c.samples = 5 if k == 'light' else 8; BG.inputs[1].default_value = 0 if k == 'light' else 1; sc.render.filepath = f'{OUT}/{f:04d}_{k}.png'; bpy.ops.render.render(write_still=True)
    else: sc.render.filepath = f'{OUT}/{f:04d}.png'; bpy.ops.render.render(write_still=True)
