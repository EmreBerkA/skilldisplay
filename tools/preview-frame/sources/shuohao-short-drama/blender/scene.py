# Ting Yu teahouse (S01) for "The Seventh Cup": set, previs figures and the storyboard key shots.
# Blender 4.5 LTS, Cycles, background mode only: blender -b --disable-autoexec --factory-startup --python scene.py -- --shot master
import bpy, bmesh, math, os, sys, random
from mathutils import Vector, Euler
A = os.environ['ASSETS']
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(k, d):
    return argv[argv.index(k) + 1] if k in argv else d
SHOT = arg('--shot', 'master'); OUT = arg('--out', '/tmp/shot'); SAMPLES = int(arg('--samples', '64'))
RES = [int(v) for v in arg('--res', '1920x1080').split('x')]
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# ---------- helpers
def mat_tex(name, folder, scale=1.0, rough_mul=1.0, tint=None, bump=0.6):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (scale, scale, scale)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    def img(suffix, col=True):
        f = [x for x in os.listdir(os.path.join(A, folder)) if suffix in x][0]
        n = nt.nodes.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(os.path.join(A, folder, f))
        if not col: n.image.colorspace_settings.name = 'Non-Color'
        n.projection = 'BOX'; n.projection_blend = 0.3
        nt.links.new(mp.outputs['Vector'], n.inputs['Vector']); return n
    d = img('Diffuse'); r = img('Rough', False); nn = img('nor_gl', False)
    if tint:
        mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'
        mix.inputs['Factor'].default_value = 1.0; mix.inputs[7].default_value = (*tint, 1)
        nt.links.new(d.outputs['Color'], mix.inputs[6]); nt.links.new(mix.outputs[2], b.inputs['Base Color'])
    else:
        nt.links.new(d.outputs['Color'], b.inputs['Base Color'])
    mr = nt.nodes.new('ShaderNodeMath'); mr.operation = 'MULTIPLY'; mr.inputs[1].default_value = rough_mul
    nt.links.new(r.outputs['Color'], mr.inputs[0]); nt.links.new(mr.outputs[0], b.inputs['Roughness'])
    nm = nt.nodes.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = bump
    nt.links.new(nn.outputs['Color'], nm.inputs['Color']); nt.links.new(nm.outputs['Normal'], b.inputs['Normal'])
    return m
def mat(name, col, rough=0.5, metal=0.0, emit=None, es=0.0, trans=0.0, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = es
    if trans: b.inputs['Transmission Weight'].default_value = trans
    return m
def box(name, loc, size, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o.scale = (size[0] / 2, size[1] / 2, size[2] / 2)
    bpy.ops.object.transform_apply(scale=True); o.data.materials.append(m); return o
def load(name, loc, rotz=0.0, scale=1.0):
    before = set(bpy.data.objects)
    f = [x for x in os.listdir(os.path.join(A, name)) if x.endswith('.gltf')][0]
    bpy.ops.import_scene.gltf(filepath=os.path.join(A, name, f))
    new = [o for o in bpy.data.objects if o not in before]
    root = bpy.data.objects.new(name + '_root', None); sc.collection.objects.link(root)
    for o in new:
        if o.parent is None: o.parent = root
    root.location = loc; root.rotation_euler = (0, 0, rotz); root.scale = (scale,) * 3
    return root, new

# ---------- room: x west(-5)..east(5), y south(-4)..north(4)
W, D, H = 10.0, 8.0, 3.6
floor_m = mat_tex('floor', 'dark_wooden_planks', scale=0.45, rough_mul=0.75, tint=(0.62, 0.5, 0.42))
plaster = mat_tex('plaster', 'plastered_wall_04', scale=0.5, tint=(0.36, 0.29, 0.22), bump=0.8)
panel = mat_tex('panel', 'dark_paneled_wood', scale=0.6, rough_mul=0.8, tint=(0.55, 0.38, 0.28))
wood = mat('lacquer', (0.09, 0.035, 0.02), rough=0.35, coat=0.4)
beam = mat('beam', (0.05, 0.03, 0.02), rough=0.7)
box('floor', (0, 0, -0.05), (W, D, 0.1), floor_m)
box('ceiling', (0, 0, H + 0.05), (W, D, 0.1), beam)
for i in range(7):
    box(f'beam{i}', (-4.5 + i * 1.5, 0, H - 0.12), (0.22, D, 0.24), beam)
def wall(name, loc, size):
    box(name + '_plaster', loc, size, plaster)
# north wall with window opening x -2..1.2, z 0.8..3.0
wx0, wx1, wz0, wz1 = -2.0, 1.2, 0.8, 3.0
wall('n_l', ((-5 + wx0) / 2, 4.05, H / 2), (wx0 + 5, 0.1, H))
wall('n_r', ((5 + wx1) / 2, 4.05, H / 2), (5 - wx1, 0.1, H))
wall('n_b', ((wx0 + wx1) / 2, 4.05, wz0 / 2), (wx1 - wx0, 0.1, wz0))
wall('n_t', ((wx0 + wx1) / 2, 4.05, (H + wz1) / 2), (wx1 - wx0, 0.1, H - wz1))
wall('east', (5.05, 0, H / 2), (0.1, D, H))
wall('south', (0, -4.05, H / 2), (W, 0.1, H))
# west wall with door y -2.0..-0.6, z 0..2.5
dy0, dy1, dz = -2.0, -0.6, 2.5
wall('w_n', (-5.05, (4 + dy1) / 2, H / 2), (0.1, 4 - dy1, H))
wall('w_s', (-5.05, (-4 + dy0) / 2, H / 2), (0.1, dy0 + 4, H))
wall('w_t', (-5.05, (dy0 + dy1) / 2, (H + dz) / 2), (0.1, dy1 - dy0, H - dz))
# wainscot
for n, loc, size in [('wn', (0, 3.97, 0.45), (W, 0.06, 0.9)), ('we', (4.97, 0, 0.45), (0.06, D, 0.9)), ('ws', (0, -3.97, 0.45), (W, 0.06, 0.9))]:
    o = box(n, loc, size, panel)
box('wwn', (-4.97, (4 + dy1) / 2, 0.45), (0.06, 4 - dy1, 0.9), panel)
box('wws', (-4.97, (-4 + dy0) / 2, 0.45), (0.06, dy0 + 4, 0.9), panel)
box('doorway', (-5.05, (dy0 + dy1) / 2, dz / 2), (0.1, dy1 - dy0, dz), mat('marker', (0, 0, 0))).hide_render = True
# window lattice frame + fret grid
frame = mat('frame', (0.06, 0.03, 0.018), rough=0.55)
box('win_frame_b', ((wx0 + wx1) / 2, 4.0, wz0), (wx1 - wx0 + 0.2, 0.18, 0.12), frame)
box('win_frame_t', ((wx0 + wx1) / 2, 4.0, wz1), (wx1 - wx0 + 0.2, 0.18, 0.12), frame)
for x in [wx0, (wx0 + wx1) / 2, wx1]:
    box('win_post', (x, 4.0, (wz0 + wz1) / 2), (0.12, 0.18, wz1 - wz0), frame)
nx, nz = 16, 11
for i in range(1, nx):
    x = wx0 + (wx1 - wx0) * i / nx
    box('lat_v', (x, 4.0, (wz0 + wz1) / 2), (0.025, 0.05, wz1 - wz0), frame)
for j in range(1, nz):
    z = wz0 + (wz1 - wz0) * j / nz
    box('lat_h', ((wx0 + wx1) / 2, 4.0, z), (wx1 - wx0, 0.05, 0.025), frame)
# glass with rain streaks (roughness and bump from stretched noise)
g = bpy.data.materials.new('rainglass'); g.use_nodes = True; nt = g.node_tree; gb = nt.nodes['Principled BSDF']
gb.inputs['Base Color'].default_value = (0.8, 0.9, 0.92, 1); gb.inputs['Transmission Weight'].default_value = 1.0
gb.inputs['IOR'].default_value = 1.33
tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (40, 1, 3.5)
nz_ = nt.nodes.new('ShaderNodeTexNoise'); nz_.inputs['Scale'].default_value = 3.0; nz_.inputs['Detail'].default_value = 6
nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], nz_.inputs['Vector'])
ramp = nt.nodes.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].position = 0.45; ramp.color_ramp.elements[1].position = 0.62
nt.links.new(nz_.outputs['Fac'], ramp.inputs['Fac'])
inv = nt.nodes.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 0.35
nt.links.new(ramp.outputs['Color'], inv.inputs[1]); nt.links.new(inv.outputs[0], gb.inputs['Roughness'])
bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.35
nt.links.new(nz_.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], gb.inputs['Normal'])
box('glass', ((wx0 + wx1) / 2, 4.03, (wz0 + wz1) / 2), (wx1 - wx0, 0.01, wz1 - wz0), g)

# outside: street backdrop + lamps + rain
street = mat('street', (0.02, 0.03, 0.035), rough=0.9)
box('facade', (0, 9.0, 3), (24, 0.3, 8), mat_tex('facade', 'plastered_wall_04', scale=0.3, tint=(0.18, 0.25, 0.27)))
box('street_floor', (0, 6.5, -0.1), (24, 5, 0.1), mat_tex('cobble', 'cobblestone_floor_08', scale=0.6, rough_mul=0.25, tint=(0.4, 0.5, 0.52)))
box('street_w', (-9, -1.3, -0.1), (8, 10, 0.1), mat_tex('cobble2', 'cobblestone_floor_08', scale=0.6, rough_mul=0.25, tint=(0.4, 0.5, 0.52)))
box('facade_w', (-12.5, -1.3, 3), (0.3, 14, 8), mat_tex('facade2', 'plastered_wall_04', scale=0.3, tint=(0.18, 0.25, 0.27)))
for (x, y, z, c, p) in [(-1.6, 8.6, 3.3, (0.55, 0.9, 0.85), 900), (3.5, 8.6, 3.1, (1.0, 0.75, 0.45), 250), (-11.8, -0.4, 3.2, (0.55, 0.9, 0.85), 900)]:
    bpy.ops.object.light_add(type='POINT', location=(x, y, z)); l = bpy.context.object; l.data.color = c; l.data.energy = p; l.data.shadow_soft_size = 0.2
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.12, location=(x, y - 0.25 if y > 0 else y, z))
    bpy.context.object.data.materials.append(mat('lampglow', c, emit=c, es=30))
rainm = mat('rain', (0.7, 0.85, 0.9), rough=0.1, emit=(0.6, 0.85, 0.9), es=0.35)
bpy.ops.mesh.primitive_cylinder_add(radius=0.0025, depth=0.32, vertices=5); drop = bpy.context.object; drop.data.materials.append(rainm); drop.location = (0, 100, 0)
for i in range(900):
    o = drop.copy(); sc.collection.objects.link(o)
    o.location = (random.uniform(-6, 6), random.uniform(4.4, 8.6), random.uniform(0, 4.5)); o.rotation_euler = (0.08, 0.04, 0)
for i in range(500):
    o = drop.copy(); sc.collection.objects.link(o)
    o.location = (random.uniform(-11.5, -5.4), random.uniform(-4.5, 2.0), random.uniform(0, 4.0)); o.rotation_euler = (0.06, -0.05, 0); o.scale = (1, 1, random.uniform(0.5, 1.3))
# cold window light shining in
bpy.ops.object.light_add(type='AREA', location=(-0.4, 5.2, 2.6)); l = bpy.context.object
l.data.shape = 'RECTANGLE'; l.data.size = 3.4; l.data.size_y = 2.2; l.data.energy = 650; l.data.color = (0.25, 0.68, 0.78)
l.rotation_euler = (math.radians(-110), 0, 0); l.visible_camera = False; l.visible_glossy = False; l.visible_transmission = False
bpy.ops.object.light_add(type='AREA', location=(-6.2, -1.3, 1.8)); l = bpy.context.object
l.data.size = 1.6; l.data.size_y = 2.6; l.data.shape = 'RECTANGLE'; l.data.energy = 300; l.data.color = (0.3, 0.7, 0.78)
l.rotation_euler = (0, math.radians(-90), 0); l.visible_camera = False; l.visible_glossy = False; l.visible_transmission = False

# ---------- furniture (positions follow the staging plan, see README)
CH, _ = load('chinese_armchair', (-0.5, 2.95, 0), rotz=0)        # the empty chair by the window
CH2, _ = load('chinese_armchair', (-0.5, 0.85, 0), rotz=math.pi) # the guest chair
load('chinese_tea_table', (-0.5, 1.9, 0))
load('chinese_chandelier', (-0.5, 1.9, H - 0.25))
load('chinese_screen_panels', (3.2, 2.0, 0), rotz=math.pi / 2)
load('chinese_screen_panels', (3.2, 3.3, 0), rotz=math.pi / 2)
load('chinese_cabinet', (4.68, -0.9, 0), rotz=-math.pi / 2)
load('chinese_cabinet', (4.68, -2.3, 0), rotz=-math.pi / 2)
load('chinese_console_table', (-3.6, 3.78, 0), rotz=math.pi)
load('antique_ceramic_vase_01', (-4.1, 3.78, 0.66))
load('brass_candleholders', (-3.3, 3.8, 0.66), rotz=math.pi, scale=0.5)
load('chinese_tea_table', (-3.2, -2.3, 0))
load('chinese_stool', (-3.9, -2.3, 0), rotz=math.pi / 2)
load('chinese_stool', (-2.5, -2.3, 0), rotz=-math.pi / 2)
load('chinese_stool', (1.8, -2.6, 0))
# columns (red-brown lacquer) and a second seating group
col = mat('column', (0.16, 0.035, 0.02), rough=0.38, coat=0.5)
for (x, y) in [(-2.4, 0.3), (1.6, 0.3)]:
    bpy.ops.mesh.primitive_cylinder_add(radius=0.14, depth=H, location=(x, y, H / 2), vertices=32); bpy.context.object.data.materials.append(col)
    for p in bpy.context.object.data.polygons: p.use_smooth = True
    box('plinth', (x, y, 0.06), (0.36, 0.36, 0.12), beam)
load('chinese_tea_table', (-3.6, 1.2, 0))
load('chinese_armchair', (-4.3, 1.2, 0), rotz=-math.pi / 2)
load('chinese_armchair', (-2.9, 1.2, 0), rotz=math.pi / 2)
# blank hanging scrolls (made: paper with a faint ink wash, no writing)
scroll = bpy.data.materials.new('scroll'); scroll.use_nodes = True; snt = scroll.node_tree; sb = snt.nodes['Principled BSDF']
sn = snt.nodes.new('ShaderNodeTexNoise'); sn.inputs['Scale'].default_value = 2.5; sn.inputs['Detail'].default_value = 8
sr = snt.nodes.new('ShaderNodeValToRGB'); sr.color_ramp.elements[0].color = (0.18, 0.17, 0.15, 1); sr.color_ramp.elements[1].color = (0.62, 0.55, 0.42, 1)
sr.color_ramp.elements[0].position = 0.35; sr.color_ramp.elements[1].position = 0.6
snt.links.new(sn.outputs['Fac'], sr.inputs['Fac']); snt.links.new(sr.outputs['Color'], sb.inputs['Base Color']); sb.inputs['Roughness'].default_value = 0.9
for (x, y, rz) in [(-4.94, 2.2, math.pi / 2), (-4.94, -3.0, math.pi / 2)]:
    box('scroll', (x, y, 2.0), (0.01, 0.62, 1.5), scroll)
    box('scroll_rod', (x + 0.02, y, 1.24), (0.04, 0.72, 0.04), beam)
box('scroll_n', (-3.6, 3.97, 2.05), (0.7, 0.01, 1.6), scroll)
# shelf of tea jars on the east wall north of the counter
box('shelf1', (4.82, 0.9, 1.3), (0.32, 1.6, 0.04), wood); box('shelf2', (4.82, 0.9, 1.75), (0.32, 1.6, 0.04), wood)
jar = mat('jar', (0.12, 0.16, 0.13), rough=0.25, coat=0.4)
for z in (1.32, 1.77):
    for i in range(5):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.11, location=(4.82, 0.3 + i * 0.3, z + 0.11), segments=24, ring_count=12)
        o = bpy.context.object; o.scale = (1, 1, 1.1); o.data.materials.append(jar)
        for p in o.data.polygons: p.use_smooth = True
# counter
counter = mat('counter', (0.07, 0.03, 0.018), rough=0.4, coat=0.5)
box('counter_body', (3.3, -1.6, 0.52), (0.6, 2.6, 1.04), counter)
box('counter_top', (3.3, -1.6, 1.07), (0.72, 2.8, 0.06), wood)
load('wooden_lantern_01', (3.3, -0.65, 1.1))
bpy.ops.object.light_add(type='POINT', location=(3.3, -0.65, 1.35)); l = bpy.context.object; l.data.energy = 25; l.data.color = (1.0, 0.55, 0.25); l.data.shadow_soft_size = 0.05
# red paper labels on the cabinet drawers
paper = mat('redpaper', (0.35, 0.04, 0.03), rough=0.8)
for y in (-0.9, -2.3):
    for z in (1.0, 1.3):
        box('label', (4.36, y, z), (0.005, 0.12, 0.2), paper)
# wall lanterns either side of the window
silk = mat('silk', (0.6, 0.08, 0.03), rough=0.6, emit=(1.0, 0.35, 0.12), es=6)
for x in (-2.7, 1.9):
    bpy.ops.mesh.primitive_cylinder_add(radius=0.16, depth=0.42, location=(x, 3.75, 2.45)); bpy.context.object.data.materials.append(silk)
    bpy.ops.object.light_add(type='POINT', location=(x, 3.55, 2.45)); l = bpy.context.object; l.data.energy = 18; l.data.color = (1.0, 0.45, 0.18)
# main lantern light inside the chandelier
bpy.ops.object.light_add(type='POINT', location=(-0.5, 1.9, H - 0.62)); l = bpy.context.object
l.data.energy = 260; l.data.color = (1.0, 0.42, 0.15); l.data.shadow_soft_size = 0.18
bpy.ops.object.light_add(type='POINT', location=(-0.5, 1.9, 2.45)); l = bpy.context.object; l.data.energy = 380; l.data.color = (1.0, 0.52, 0.22); l.data.shadow_soft_size = 0.25
bpy.ops.object.light_add(type='SPOT', location=(-0.5, 1.9, H - 0.75)); l = bpy.context.object
l.data.energy = 650; l.data.color = (1.0, 0.55, 0.25); l.data.spot_size = math.radians(75); l.data.spot_blend = 0.8; l.data.shadow_soft_size = 0.1
# make the chandelier panels glow a little (lit from inside)
for m in bpy.data.materials:
    if 'chandelier' in m.name.lower() and m.use_nodes:
        b = m.node_tree.nodes.get('Principled BSDF')
        if b:
            b.inputs['Emission Color'].default_value = (1.0, 0.22, 0.06, 1); b.inputs['Emission Strength'].default_value = 0.9
            lk = [l for l in m.node_tree.links if l.to_socket == b.inputs['Base Color']]
            if lk:
                src = lk[0].from_socket; mix = m.node_tree.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'
                mix.inputs['Factor'].default_value = 0.85; mix.inputs[7].default_value = (0.9, 0.18, 0.08, 1)
                m.node_tree.links.new(src, mix.inputs[6]); m.node_tree.links.new(mix.outputs[2], b.inputs['Base Color'])

# ---------- cups (made: small Chinese porcelain cups, crackle glaze)
glaze = bpy.data.materials.new('glaze'); glaze.use_nodes = True; nt = glaze.node_tree; gb = nt.nodes['Principled BSDF']
vor = nt.nodes.new('ShaderNodeTexVoronoi'); vor.feature = 'DISTANCE_TO_EDGE'; vor.inputs['Scale'].default_value = 60
cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (0.45, 0.5, 0.45, 1); cr.color_ramp.elements[0].position = 0.0
cr.color_ramp.elements[1].position = 0.04; cr.color_ramp.elements[1].color = (0.78, 0.84, 0.8, 1)
nt.links.new(vor.outputs['Distance'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], gb.inputs['Base Color'])
gb.inputs['Roughness'].default_value = 0.12; gb.inputs['Coat Weight'].default_value = 0.6
tea = mat('tea', (0.25, 0.12, 0.03), rough=0.02, trans=0.6)
def cup(loc, upside=False, full=True):
    prof = [(0.0, 0.0), (0.019, 0.0), (0.021, 0.006), (0.028, 0.008), (0.036, 0.02), (0.042, 0.04), (0.045, 0.052), (0.043, 0.052), (0.039, 0.04), (0.033, 0.02), (0.024, 0.012), (0.0, 0.011)]
    bm = bmesh.new(); verts = [bm.verts.new((r, 0, z)) for r, z in prof]
    for a, b in zip(verts, verts[1:]): bm.edges.new((a, b))
    bmesh.ops.spin(bm, geom=bm.verts[:] + bm.edges[:], cent=(0, 0, 0), axis=(0, 0, 1), angle=math.tau, steps=48)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    me = bpy.data.meshes.new('cup'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('cup', me); sc.collection.objects.link(o); me.materials.append(glaze)
    for p in me.polygons: p.use_smooth = True
    o.location = loc
    if upside: o.rotation_euler = (math.pi, 0, 0); o.location = (loc[0], loc[1], loc[2] + 0.052)
    elif full:
        bpy.ops.mesh.primitive_cylinder_add(radius=0.04, depth=0.002, location=(loc[0], loc[1], loc[2] + 0.044), vertices=48)
        bpy.context.object.data.materials.append(tea)
    return o
TOP = 0.50
STATE = arg('--state', 'open')
if STATE in ('cups', 'full'):
    for i in range(7):
        x = -0.5 - 0.3 + i * 0.1
        if STATE == 'cups' and i < 6: cup((x, 1.82, TOP), upside=True)
        elif STATE == 'cups': cup((-0.5, 2.18, TOP))
        else: cup((x, 1.82, TOP))
    if STATE == 'cups':
        coin = mat('coin', (0.55, 0.35, 0.18), rough=0.35, metal=1.0)
        bpy.ops.mesh.primitive_cylinder_add(radius=0.013, depth=0.002, location=(-0.24, 2.22, TOP + 0.001), vertices=40)
        c = bpy.context.object; c.data.materials.append(coin)
        h = box('hole', (-0.24, 2.22, TOP + 0.001), (0.007, 0.007, 0.01), coin)
        mod = c.modifiers.new('b', 'BOOLEAN'); mod.object = h; mod.operation = 'DIFFERENCE'; h.hide_render = True

# ---------- the plan on the table: the skill's real report pages as printed sheets (screenshots, see README)
if STATE == 'desk':
    SH = os.environ['SHEETS']
    def sheet(fname, loc, w, rz, z):
        img = bpy.data.images.load(os.path.join(SH, fname)); h = w * img.size[1] / img.size[0]
        bpy.ops.mesh.primitive_plane_add(size=1, location=(loc[0], loc[1], z)); o = bpy.context.object
        o.scale = (w, h, 1); o.rotation_euler = (0, 0, math.radians(rz))
        m = bpy.data.materials.new('sheet_' + fname); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = img; t.interpolation = 'Cubic'
        mul = nt.nodes.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs['Factor'].default_value = 1
        mul.inputs[7].default_value = (0.78, 0.76, 0.72, 1)
        nt.links.new(t.outputs['Color'], mul.inputs[6]); nt.links.new(mul.outputs[2], b.inputs['Base Color'])
        b.inputs['Roughness'].default_value = 0.72
        nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 900; bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.04
        nt.links.new(nz.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
        o.data.materials.append(m); return o
    sheet('script.png', (-0.69, 1.68), 0.36, -13, TOP + 0.0012)
    sheet('cast.png', (-0.29, 2.11), 0.36, 9, TOP + 0.0016)
    sheet('staging.png', (-0.64, 2.08), 0.38, -7, TOP + 0.0020)
    sheet('storyboard.png', (-0.45, 1.83), 0.40, 3, TOP + 0.0026)
    cup((-0.27, 1.70, TOP + 0.003))
    coin = mat('coin', (0.55, 0.35, 0.18), rough=0.35, metal=1.0)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.013, depth=0.002, location=(-0.19, 1.63, TOP + 0.004), vertices=40)
    bpy.context.object.data.materials.append(coin)

# ---------- previs figures (made, deliberately abstract: grey clay, no faces)
clay = mat('clay', (0.36, 0.34, 0.31), rough=0.6)
def figure(name, loc, facing_deg, h=1.65, sit=False, bun=False, umbrella=False, towel=False):
    root = bpy.data.objects.new(name, None); sc.collection.objects.link(root)
    parts = []
    s = h / 1.65
    def add(o): o.data.materials.append(clay); o.parent = root; [setattr(p, 'use_smooth', True) for p in o.data.polygons]; parts.append(o)
    if sit:
        bpy.ops.mesh.primitive_cone_add(radius1=0.26 * s, radius2=0.17 * s, depth=0.55 * s, location=(0, 0, 0.75 * s), vertices=32); add(bpy.context.object)
        bpy.ops.mesh.primitive_cylinder_add(radius=0.2 * s, depth=0.45 * s, location=(0, -0.2 * s, 0.5 * s), rotation=(math.pi / 2, 0, 0), vertices=24); add(bpy.context.object)
        base = 0.5 * s
    else:
        bpy.ops.mesh.primitive_cone_add(radius1=0.27 * s, radius2=0.16 * s, depth=1.0 * s, location=(0, 0, 0.5 * s), vertices=32); add(bpy.context.object)
        base = 0.0
    top = base + (0.55 if sit else 1.0) * s + (0.5 * s if sit else 0)
    top = (1.02 if sit else 1.02) * s + (0.0 if not sit else 0.0)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.19 * s, location=(0, 0, (1.12 if not sit else 1.0) * s), segments=32, ring_count=16)
    o = bpy.context.object; o.scale = (1, 0.75, 1.15); add(o)
    z_head = (1.5 if not sit else 1.38) * s
    bpy.ops.mesh.primitive_cylinder_add(radius=0.05 * s, depth=0.14 * s, location=(0, 0, z_head - 0.15 * s), vertices=16); add(bpy.context.object)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.105 * s, location=(0, 0, z_head), segments=32, ring_count=16)
    o = bpy.context.object; o.scale = (0.9, 1.0, 1.12); add(o)
    if bun:
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.05 * s, location=(0, 0.1 * s, z_head - 0.02 * s)); add(bpy.context.object)
    for side in (-1, 1):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.045 * s, depth=0.6 * s, location=(side * 0.21 * s, 0, z_head - 0.5 * s), rotation=(0, side * 0.12, 0), vertices=16); add(bpy.context.object)
    if towel:
        box('towel', (0.15 * s, 0, z_head - 0.25 * s), (0.08 * s, 0.2 * s, 0.03 * s), mat('towel', (0.8, 0.78, 0.72), rough=0.9)).parent = root
    if umbrella:
        um = mat('oilpaper', (0.55, 0.32, 0.12), rough=0.5, trans=0.0)
        bpy.ops.mesh.primitive_cone_add(radius1=0.62, radius2=0.03, depth=0.32, location=(0.12, -0.05, z_head + 0.35), vertices=24)
        u = bpy.context.object; u.data.materials.append(um); u.parent = root
        bpy.ops.mesh.primitive_cylinder_add(radius=0.008, depth=0.9, location=(0.12, -0.05, z_head - 0.05)); bpy.context.object.data.materials.append(beam); bpy.context.object.parent = root
    root.location = loc; root.rotation_euler = (0, 0, math.radians(facing_deg))
    return root
# facing: 0 = north(+y)... figures are built facing -y, so rotate by 180 for north
def face(d):
    return {'north': 180, 'south': 0, 'east': 90, 'west': -90, 'northwest': -135, 'southwest': -45}[d]
if STATE == 'open':
    figure('qinghe', (-0.05, 2.95, 0), face('west'), h=1.6, bun=True)
    figure('aman', (3.85, -1.2, 0), face('west'), h=1.5, towel=True)
if SHOT == 'door':
    figure('luming', (-5.6, -1.3, 0), face('east'), h=1.78, umbrella=True)
    figure('qinghe', (-0.05, 2.95, 0), face('west'), h=1.6, bun=True)
if STATE == 'cups' and SHOT != 'cupsclose':
    figure('luming', (-0.5, 0.92, 0.0), face('north'), h=1.78, sit=True)
    figure('qinghe', (0.6, 2.3, 0), face('west'), h=1.6, bun=True)

# ---------- haze
bpy.ops.mesh.primitive_cube_add(location=(0, 0, H / 2)); v = bpy.context.object; v.scale = (W / 2 - 0.02, D / 2 - 0.02, H / 2 - 0.02)
vm = bpy.data.materials.new('haze'); vm.use_nodes = True; vn = vm.node_tree
vn.nodes.remove(vn.nodes['Principled BSDF']); pv = vn.nodes.new('ShaderNodeVolumePrincipled')
pv.inputs['Density'].default_value = float(arg('--haze', '0.006' if SHOT == 'desk' else '0.018')); pv.inputs['Anisotropy'].default_value = 0.45
vn.links.new(pv.outputs[0], vn.nodes['Material Output'].inputs['Volume']); v.data.materials.append(vm)
v.visible_shadow = False

# ---------- world: night HDRI, dim
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; wn = w.node_tree
env = wn.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(os.path.join(A, 'cobblestone_street_night', 'cobblestone_street_night_2k.hdr'))
wn.links.new(env.outputs['Color'], wn.nodes['Background'].inputs['Color']); wn.nodes['Background'].inputs['Strength'].default_value = 0.08

# ---------- cameras
def cam(name, loc, target, lens, fstop=None, focus=None, ortho=None):
    cd = bpy.data.cameras.new(name); o = bpy.data.objects.new(name, cd); sc.collection.objects.link(o)
    o.location = loc; d = Vector(target) - Vector(loc); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    cd.lens = lens; cd.clip_end = 60
    if fstop: cd.dof.use_dof = True; cd.dof.aperture_fstop = fstop; cd.dof.focus_distance = focus or d.length
    if ortho: cd.type = 'ORTHO'; cd.ortho_scale = ortho
    return o
shots = {
    'master': lambda: cam('c', (2.3, -3.75, 1.5), (-0.7, 2.6, 1.15), 22, 4.0, 6.6),
    'cups': lambda: cam('c', (0.55, 0.15, 1.05), (-0.5, 2.25, 0.55), 40, 2.8, 2.35),
    'cupsclose': lambda: cam('c', (0.3, 1.12, 0.72), (-0.58, 2.1, 0.5), 38, 2.8, 1.05),
    'door': lambda: cam('c', (-1.4, -1.0, 1.5), (-5.2, -1.45, 1.4), 32, 4.0, 4.2),
    'guest': lambda: cam('c', (0.9, -0.55, 1.55), (-0.6, 2.4, 0.9), 32, 4.0, 3.2),
    'set': lambda: cam('c', (0.4, -3.92, 3.25), (-0.3, 1.6, 0.35), 13.5),
    'desk': lambda: cam('c', (0.08, 0.92, 1.08), (-0.5, 2.4, 0.66), 24, 4.0, 1.05),
    'top': lambda: cam('c', (0, 0, 30), (0, 0, 0), 50, ortho=10.0),
}
c = shots[SHOT](); sc.camera = c
if SHOT == 'top':
    c.rotation_euler = (0, 0, 0)
    for o in bpy.data.objects:
        if o.name.startswith(('ceiling', 'beam')): o.hide_render = True
    v.hide_render = True
    bpy.ops.object.light_add(type='SUN', location=(0, 0, 10)); l = bpy.context.object; l.data.energy = 1.6; l.data.color = (1.0, 0.85, 0.7); l.data.angle = 0.4
# ---------- optional: print where each piece of furniture lands in the picture (for the staging item boxes)
if '--boxes' in argv:
    from bpy_extras.object_utils import world_to_camera_view
    bpy.context.view_layer.update()
    for o in bpy.data.objects:
        if o.type == 'EMPTY' and '_root' in o.name or o.name.split('.')[0] in ('counter_body', 'glass', 'shelf1', 'doorway'):
            kids = [o] if o.type == 'MESH' else [k for k in o.children_recursive if k.type == 'MESH']
            pts = [world_to_camera_view(sc, c, k.matrix_world @ Vector(v)) for k in kids for v in k.bound_box]
            if not pts: continue
            xs = [min(max(p.x, 0), 1) for p in pts]; ys = [min(max(1 - p.y, 0), 1) for p in pts]
            print('BOX', o.name, tuple(round(v, 2) for v in o.location), [round(min(xs), 3), round(min(ys), 3), round(max(xs), 3), round(max(ys), 3)], 'behind' if min(p.z for p in pts) < 0 else '')
    raise SystemExit
# ---------- render
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
sc.cycles.denoiser = 'OPENIMAGEDENOISE'; sc.cycles.max_bounces = 6; sc.cycles.volume_step_rate = 4; sc.cycles.volume_max_steps = 96
sc.cycles.blur_glossy = 1.0; sc.cycles.sample_clamp_indirect = 8
sc.render.resolution_x, sc.render.resolution_y = RES; sc.render.resolution_percentage = 100
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - High Contrast'
sc.view_settings.exposure = float(arg('--exposure', '-0.3'))
sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print('RENDERED', OUT)
