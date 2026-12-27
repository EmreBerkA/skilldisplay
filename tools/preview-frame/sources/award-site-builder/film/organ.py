# Halm: organ pipes in Blender. 1 unit = 1 foot. Usage:
#   blender -b --disable-autoexec --factory-startup -P organ.py -- <ph dir> <out dir> <forest|mouth|bench> <width> <samples>
import bpy, sys, math, os, random
from mathutils import Vector
PH, OUT, SHOT, W, SPP = sys.argv[sys.argv.index('--')+1:]
W, SPP = int(W), int(SPP)
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = SPP
S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = 0.02
S.cycles.max_bounces = 6; S.cycles.glossy_bounces = 5; S.cycles.diffuse_bounces = 2
S.cycles.caustics_reflective = False; S.cycles.sample_clamp_indirect = 3
S.view_settings.view_transform = 'Raw'
VL = S.view_layers[0]

# ---------- materials ----------
def nodes(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    return m, m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes['Principled BSDF']

def metal(name, col, rough, spots=0.0, brushed=0.0):
    m, n, l, b = nodes(name)
    b.inputs['Metallic'].default_value = 1
    tc = n.new('ShaderNodeTexCoord'); oi = n.new('ShaderNodeObjectInfo')
    add = n.new('ShaderNodeVectorMath'); add.operation = 'ADD'
    mul = n.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = 40
    l.new(oi.outputs['Random'], mul.inputs[0]); l.new(tc.outputs['Object'], add.inputs[0]); l.new(mul.outputs[0], add.inputs[1])
    # hand-planed sheet: long faint streaks and slow waviness
    mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (26, 26, .7); l.new(add.outputs[0], mp.inputs[0])
    ns = n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 1.5; ns.inputs['Detail'].default_value = 6; l.new(mp.outputs[0], ns.inputs[0])
    big = n.new('ShaderNodeTexNoise'); big.inputs['Scale'].default_value = 1.6; big.inputs['Detail'].default_value = 3; l.new(add.outputs[0], big.inputs[0])
    r = n.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value = rough*.86; r.inputs['To Max'].default_value = rough*1.2; l.new(ns.outputs[0], r.inputs[0])
    rr = r.outputs[0]; c = n.new('ShaderNodeMix'); c.data_type = 'RGBA'
    c.inputs[6].default_value = (*[x*.84 for x in col], 1); c.inputs[7].default_value = (*col, 1); l.new(big.outputs[0], c.inputs[0]); cc = c.outputs[2]
    if spots:   # "spotted metal": the flower of a half tin, half lead sheet
        v = n.new('ShaderNodeTexVoronoi'); v.feature = 'SMOOTH_F1'; v.inputs['Scale'].default_value = 21; v.inputs['Smoothness'].default_value = .35
        dn = n.new('ShaderNodeTexNoise'); dn.inputs['Scale'].default_value = 20
        mx = n.new('ShaderNodeMix'); mx.data_type = 'VECTOR'; mx.inputs[0].default_value = .035
        l.new(add.outputs[0], dn.inputs[0]); l.new(add.outputs[0], mx.inputs[4]); l.new(dn.outputs[1], mx.inputs[5]); l.new(mx.outputs[1], v.inputs[0])
        rs = n.new('ShaderNodeMapRange'); rs.interpolation_type = 'SMOOTHSTEP'; rs.inputs['From Min'].default_value = .30; rs.inputs['From Max'].default_value = .60; l.new(v.outputs[0], rs.inputs[0])
        m1 = n.new('ShaderNodeMath'); m1.operation = 'MULTIPLY_ADD'; m1.inputs[1].default_value = .16*spots; l.new(rs.outputs[0], m1.inputs[0]); l.new(rr, m1.inputs[2]); rr = m1.outputs[0]
        c2 = n.new('ShaderNodeMix'); c2.data_type = 'RGBA'; c2.blend_type = 'MULTIPLY'; c2.inputs[7].default_value = (.66, .68, .72, 1)
        m2 = n.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; m2.inputs[1].default_value = .8*spots; l.new(rs.outputs[0], m2.inputs[0]); l.new(m2.outputs[0], c2.inputs[0]); l.new(cc, c2.inputs[6]); cc = c2.outputs[2]
    l.new(rr, b.inputs['Roughness']); l.new(cc, b.inputs['Base Color'])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .10; bp.inputs['Distance'].default_value = .02
    sm = n.new('ShaderNodeMath'); sm.operation = 'MULTIPLY_ADD'; sm.inputs[1].default_value = .035; l.new(ns.outputs[0], sm.inputs[0]); l.new(big.outputs[0], sm.inputs[2])
    l.new(sm.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    return m

def wood(name, tex, scale, rot=0, dark=1.0):
    m, n, l, b = nodes(name)
    tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); l.new(tc.outputs['Object'], mp.inputs[0])
    mp.inputs['Scale'].default_value = (scale,)*3; mp.inputs['Rotation'].default_value = (0, 0, rot)
    def img(s, cs):
        t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{PH}/{tex}_{s}.jpg'); t.image.colorspace_settings.name = cs
        t.projection = 'BOX'; t.projection_blend = .1; l.new(mp.outputs[0], t.inputs[0]); return t
    g = n.new('ShaderNodeHueSaturation'); g.inputs['Value'].default_value = dark; l.new(img('diff', 'sRGB').outputs[0], g.inputs['Color']); l.new(g.outputs[0], b.inputs['Base Color'])
    l.new(img('rough', 'Non-Color').outputs[0], b.inputs['Roughness'])
    return m

TIN = metal('tin', (.86, .87, .87), .17)
SPOT = metal('spotted', (.80, .81, .83), .20, spots=.62 if SHOT in ('forest', 'score') else 1.0)
COPPER = metal('copper', (.70, .37, .24), .17)
GILT = metal('gilt', (.95, .66, .26), .30)
def leaf(m):                                            # gold leaf: overlapping squares, each laid a little differently
    n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']
    tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); cb = n.new('ShaderNodeCombineXYZ'); l.new(tc.outputs['Object'], sp.inputs[0]); l.new(sp.outputs[0], cb.inputs[0]); l.new(sp.outputs[2], cb.inputs[1])
    wob = n.new('ShaderNodeTexNoise'); wob.inputs['Scale'].default_value = 9; wob.inputs['Detail'].default_value = 5; mx = n.new('ShaderNodeMix'); mx.data_type = 'VECTOR'; mx.inputs[0].default_value = .025
    l.new(cb.outputs[0], wob.inputs[0]); l.new(cb.outputs[0], mx.inputs[4]); l.new(wob.outputs[1], mx.inputs[5])
    br = n.new('ShaderNodeTexBrick'); br.offset = .37; br.inputs['Scale'].default_value = 1; br.inputs['Brick Width'].default_value = .21; br.inputs['Row Height'].default_value = .19; br.inputs['Mortar Size'].default_value = .0035; br.inputs['Mortar Smooth'].default_value = .8
    br.inputs['Color1'].default_value = (.98, .68, .27, 1); br.inputs['Color2'].default_value = (.80, .50, .17, 1); br.inputs['Mortar'].default_value = (1, .78, .38, 1); l.new(mx.outputs[1], br.inputs[0]); l.new(br.outputs[0], b.inputs['Base Color'])
    fine = n.new('ShaderNodeTexNoise'); fine.inputs['Scale'].default_value = 62; fine.inputs['Detail'].default_value = 9; l.new(tc.outputs['Object'], fine.inputs[0])
    mr = n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .3; mr.inputs['From Max'].default_value = .7; mr.inputs['To Min'].default_value = .20; mr.inputs['To Max'].default_value = .35; l.new(fine.outputs[0], mr.inputs[0]); l.new(mr.outputs[0], b.inputs['Roughness'])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .07; bp.inputs['Distance'].default_value = .012; l.new(fine.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
if SHOT == 'mouth': leaf(GILT)
DARK, _, _, b_ = nodes('inside'); b_.inputs['Base Color'].default_value = (.006, .006, .007, 1); b_.inputs['Roughness'].default_value = .9
WALNUT = wood('walnut', 'smoked_walnut_veneer', .45, 0, .75)

# ---------- one flue pipe ----------
SEG = {'mouth': 640, 'bench': 220, 'score': 420, 'forest': 420}.get(SHOT, 260)
NL, NU = {'mouth': (120, 200), 'forest': (110, 170), 'score': (120, 180)}.get(SHOT, (40, 60))
def pipe(L, D, foot, mat, at, gilt=True, name='pipe', turn=0.0):
    """Speaking length L, diameter D, foot height; front of the mouth faces -Y. Origin at the toe."""
    R = D/2; mw = math.radians(45)                      # mouth: a quarter of the circumference
    cut = D*math.pi/4*.27                               # cut-up, about a quarter of the mouth width
    up, low = D*1.75, min(D*1.25, foot*.72)             # heights of the pressed upper and lower lip
    zs = [0, .012*D, .04*D] + [foot*k/14 for k in range(1, 14) if foot*k/14 < foot-low]
    zs += [foot-low + low*k/NL for k in range(NL+1)]
    zs += [foot + cut*k/4 for k in range(1, 5)]
    zs += [foot+cut + up*k/NU for k in range(1, NU+1)]
    top = foot+L; z0 = foot+cut+up
    zs += [z0 + (top-z0)*k/max(2, int((top-z0)/.6)) for k in range(1, max(2, int((top-z0)/.6))+1)]
    zs = sorted(set(round(z, 5) for z in zs))
    V, F, M = [], [], []
    def lipw(z):                                        # half-angle of the pressed lip at height z (a pointed arch)
        if z >= foot+cut: k = (z-foot-cut)/up
        elif z <= foot: k = (foot-z)/low
        else: return mw
        if k >= 1: return 0
        return mw*math.sqrt(max(0, 1-k**1.55))
    for z in zs:
        r = R if z >= foot else R*(.24 + .76*(z/foot)**.92)
        a0 = lipw(z)
        for s in range(SEG):
            a = -math.pi + 2*math.pi*(s+.5)/SEG           # 0 = front
            rr = r
            if a0 > 0 and abs(a) < a0:
                flat = r*math.cos(a0)/math.cos(a); rr = r + (flat-r)*.94
            V.append((rr*math.sin(a), -rr*math.cos(a), z))
    n = len(zs)
    for i in range(n-1):
        zc = (zs[i]+zs[i+1])/2; a0 = lipw(zc)
        for s in range(SEG):
            a = -math.pi + 2*math.pi*(s+1)/SEG
            if foot < zc < foot+cut and abs(a) < mw*.98: continue
            t = (s+1) % SEG
            F.append((i*SEG+s, i*SEG+t, (i+1)*SEG+t, (i+1)*SEG+s))
            M.append(1 if gilt and a0 > 0 and abs(a) < a0*.965 and not foot < zc < foot+cut else 0)
    me = bpy.data.meshes.new(name); me.from_pydata(V, [], F); me.update()
    me.materials.append(mat); me.materials.append(GILT); me.materials.append(DARK)
    me.polygons.foreach_set('material_index', M); me.polygons.foreach_set('use_smooth', [True]*len(F))
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    o.location = at; o.rotation_euler[2] = turn
    sol = o.modifiers.new('t', 'SOLIDIFY'); sol.thickness = max(.008, D*.018); sol.offset = -1
    # languid: the flat plate behind the lower lip
    bpy.ops.mesh.primitive_cylinder_add(radius=R*.62, depth=.03*D, vertices=160, location=(0, 0, foot-.03*D)); d = bpy.context.object
    d.data.materials.append(mat); d.parent = o; d.location = (0, R*.34, foot-.03*D)
    # dark lining, so the mouth reads as a real opening
    bpy.ops.mesh.primitive_cylinder_add(radius=R*.80, depth=L*.98, vertices=48, end_fill_type='NOTHING', location=(0, 0, 0)); d = bpy.context.object
    d.data.materials.append(DARK); d.parent = o; d.location = (0, R*.12, foot+L*.49)
    # ears
    for sg in (-1, 1):
        bpy.ops.mesh.primitive_cube_add(size=1); e = bpy.context.object
        e.scale = (.016*D, D*.17, cut*2.3); e.parent = o
        e.location = (sg*R*math.sin(mw)*1.03, -R*math.cos(mw)-D*.045, foot+cut*.45); e.data.materials.append(mat)
    return o

def dia(L): return .50*(L/8)**.75                      # real pipe scaling: diameter halves about every 16 notes

# ---------- lights: every lamp is its own light group ----------
def area(group, loc, target, sx, sy, power, col=(1, 1, 1)):
    d = bpy.data.lights.new(group, 'AREA'); d.shape = 'RECTANGLE'; d.size = sx; d.size_y = sy; d.energy = power; d.color = col
    o = bpy.data.objects.new(group, d); bpy.context.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False
    if group not in [g.name for g in VL.lightgroups]: VL.lightgroups.add(name=group)
    o.lightgroup = group; return o

def env(name, strength, rot):
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; n, l = w.node_tree.nodes, w.node_tree.links
    t = n.new('ShaderNodeTexEnvironment'); t.image = bpy.data.images.load(f'{PH}/{name}.exr')
    mp = n.new('ShaderNodeMapping'); tc = n.new('ShaderNodeTexCoord'); l.new(tc.outputs['Generated'], mp.inputs[0]); mp.inputs['Rotation'].default_value[2] = rot
    l.new(mp.outputs[0], t.inputs[0]); l.new(t.outputs[0], n['Background'].inputs[0]); n['Background'].inputs[1].default_value = strength
    VL.lightgroups.add(name='env'); w.lightgroup = 'env'

def camera(loc, target, lens, w, h, fstop=None, focus=None):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); S.camera = o
    o.location = loc; o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); c.lens = lens; c.sensor_width = 36; c.clip_end = 400
    S.render.resolution_x, S.render.resolution_y = w, h
    if fstop: c.dof.use_dof = True; c.dof.aperture_fstop = fstop; c.dof.focus_distance = focus
    return o

def slab(size, loc, mat, bevel=.04):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.object; o.scale = size; bpy.ops.object.transform_apply(scale=True, location=False)
    o.data.materials.append(mat); b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 4; return o

LENGTHS = lambda top, n: [top*2**(-k/12) for k in range(n)]

if SHOT == 'forest':
    # four ranks, each half as long as the one behind it: 16, 8, 4 and 2 feet
    def rank(L0, n, xs, y, mat, foot):
        for L, x in zip(LENGTHS(L0, n), xs): pipe(L, dia(L), foot, mat, (x, y, 0))
    def run(x0, L0, n, gap, sgn=1):
        xs, x = [], x0
        for k, L in enumerate(LENGTHS(L0, n)):
            d = dia(L); x += sgn*d/2 if k else 0; xs.append(x); x += sgn*(d/2+gap)
        return xs
    rank(16, 7, run(-3.75, 16, 7, .28), 4.6, COPPER, 1.9)
    rank(14.2, 5, run(4.9, 14.2, 5, .28, -1), 6.6, TIN, 1.9)
    rank(8, 9, run(4.05, 8, 9, .17, -1), 2.3, SPOT, 1.45)
    rank(8, 1, [-4.35], 2.3, SPOT, 1.45)
    rank(4, 11, run(-3.95, 4, 11, .12), .6, TIN, 1.0)
    rank(2, 13, run(3.9, 2, 13, .085, -1), -.7, SPOT, .72)
    slab((14, 11, .5), (0, 3.4, -.25), WALNUT); slab((14, .5, .9), (0, -2.0, -.62), WALNUT); slab((14, .22, .16), (0, -2.1, -.04), WALNUT, .05)
    slab((60, .4, 60), (0, 14, 10), DARK)
    H = int(W*18.6/8.27)
    dist = 34; cam = camera((0, -dist, 8.35), (0, 0, 8.35), 36*(dist-.0)/8.27/(H/W) if H > W else 50, W, H)
    S.camera.data.sensor_fit = 'VERTICAL'; S.camera.data.sensor_height = 36; S.camera.data.lens = 36*dist/18.6
    env('afrikaans_church_interior', .22, 1.2)
    for i in range(6):                                  # six tall slots of light, left to right
        x = -10 + i*4; area(f'l{i}', (x, -13 - 3*math.cos(x/10*1.2), 9), (x*.25, 2, 8), .34, 21, 900)
    area('low', (0, -7, -1.2), (0, 2, 2.4), 9, .6, 260)
elif SHOT == 'mouth':
    for k, L in enumerate(LENGTHS(8, 9)):
        pipe(L, dia(L), 1.35, SPOT if k % 2 == 0 else TIN, (-.70 + k*.60, .0 + k*.34, 0))
    slab((20, 16, .5), (0, 5, -.25), WALNUT); slab((60, .4, 60), (0, 15, 10), DARK)
    camera((-2.05, -3.1, 1.62), (-.12, .2, 1.72), 58, W, int(W*10/16), 3.2, 3.55)
    env('afrikaans_church_interior', .25, 2.0)
    for i in range(6):
        a = math.radians(-78 + i*30); area(f'l{i}', (7*math.sin(a), -7*math.cos(a), 3.2), (0, 0, 1.8), .5, 7, 150)
    area('low', (0, -2.6, -.6), (0, 0, 1.4), 3, .3, 26)
elif SHOT == 'bench':
    FELT, n, l, b = nodes('felt'); b.inputs['Base Color'].default_value = (.33, .018, .022, 1); b.inputs['Roughness'].default_value = 1; b.inputs['Sheen Weight'].default_value = .5
    ns = n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 60; ns.inputs['Detail'].default_value = 8; bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .01
    tc = n.new('ShaderNodeTexCoord'); l.new(tc.outputs['Object'], ns.inputs[0]); l.new(ns.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    slab((14, 9, .1), (0, 0, -.05), FELT, .01)
    x = -3.42
    for L in LENGTHS(1.55, 49):                         # four octaves, C to c, toes on one line
        d = dia(L)*1.12; o = pipe(L, d, .20*(L/1.5)**.4, SPOT, (0, 0, 0)); x += d/2
        o.rotation_euler = (math.radians(90), math.radians(180), 0); o.location = (x, .86, d/2); x += d/2 + .042; print('KEY', round(x-d/2-.042, 4), round(d, 4), round(L, 4))
    print('ENDX', x)
    camera((0, 0, 12), (0, 0, 0), 36*12/7.2, W, int(W*2.28/7.2))
    env('afrikaans_church_interior', .3, .6)
    for i in range(6):
        x = -10+i*4; area(f'l{i}', (x, 1.2, 4.2), (x*.1, 0, 0), .6, 9, 330)
    area('low', (0, 9, 1.5), (0, 0, 0), 9, .5, 180)

if SHOT == 'score':
    # four pipes, each as long as its score (Design, Usability, Creativity, Content)
    for k, v in enumerate(float(x) for x in os.environ['SCORES'].split(',')):
        pipe(v*.35, .44, .85, SPOT, (-1.80 + k*1.2, 0, 0))
    slab((40, 6, .5), (0, 1.2, -.25), WALNUT)
    slab((60, .4, 60), (0, 9, 10), DARK)
    camera((0, -26, 2.0), (0, 0, 2.0), 36*26/8.6, W, int(W*9/16)); S.camera.data.shift_x = -.18
    env('afrikaans_church_interior', .22, 1.2)
    for i in range(6):
        x = -8 + i*3.2; area(f'l{i}', (x, -12, 4), (x*.2, 0, 2), .34, 14, 420)
    area('low', (0, -6, -1.0), (0, 0, 1.2), 9, .5, 120)

# ---------- passes: denoise every light group, write one EXR each ----------
VL.use_pass_z = True; VL.cycles.denoising_store_passes = True
S.use_nodes = True; T = S.node_tree; T.nodes.clear(); rl = T.nodes.new('CompositorNodeRLayers')
fo = T.nodes.new('CompositorNodeOutputFile'); fo.base_path = OUT; fo.format.file_format = 'OPEN_EXR'; fo.format.color_depth = '16'; fo.format.color_mode = 'RGB'; fo.file_slots.clear()
for g in [g.name for g in VL.lightgroups]:
    d = T.nodes.new('CompositorNodeDenoise'); T.links.new(rl.outputs['Combined_'+g], d.inputs[0]); T.links.new(rl.outputs['Denoising Normal'], d.inputs[1]); T.links.new(rl.outputs['Denoising Albedo'], d.inputs[2])
    fo.file_slots.new(f'{SHOT}_{g}_'); T.links.new(d.outputs[0], fo.inputs[-1])
fo.file_slots.new(f'{SHOT}_z_'); T.links.new(rl.outputs['Depth'], fo.inputs[-1])
fo.file_slots.new(f'{SHOT}_alb_'); T.links.new(rl.outputs['Denoising Albedo'], fo.inputs[-1])
S.render.filepath = f'{OUT}/{SHOT}_combined'; S.render.image_settings.file_format = 'OPEN_EXR'
bpy.ops.render.render(write_still=True)
