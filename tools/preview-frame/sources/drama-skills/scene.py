# Cast at Dawn: illustrations of three storyboard shots (SHOT-EP001-001, -002, -007).
# Run: blender -b --disable-autoexec --factory-startup --python scene.py -- <assets> <shot> <variant> <out.png> <samples> <w> <h>
#   shot: tower | crack | pour ; variant: a | b  (tower b = lightning lit, crack b = cracked bell)
import bpy, bmesh, math, sys, os
from mathutils import Vector, Euler

argv = sys.argv[sys.argv.index('--') + 1:]
ASSETS, SHOT, VAR, OUT = argv[0], argv[1], argv[2], argv[3]
SAMPLES, W, H = int(argv[4]), int(argv[5]), int(argv[6])
PH = os.path.join(ASSETS, 'ph')

for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = SAMPLES
scene.cycles.use_adaptive_sampling = True
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 6
scene.render.resolution_x, scene.render.resolution_y = W, H
scene.render.resolution_percentage = 100
scene.render.film_transparent = False
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_depth = '16'


def tex(name, kind):
    return os.path.join(PH, f'{name}_{kind}_2k.jpg')


def pbr(name, scale=1.0, tint=None, rough_mul=1.0, nor=1.0, coords='Object', metallic=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (scale, scale, scale)
    nt.links.new(tc.outputs[coords], mp.inputs['Vector'])

    def img(kind, colour):
        n = nt.nodes.new('ShaderNodeTexImage')
        n.image = bpy.data.images.load(tex(name, kind))
        if coords == 'Object':
            n.projection = 'BOX'
            n.projection_blend = 0.25
        if not colour:
            n.image.colorspace_settings.name = 'Non-Color'
        nt.links.new(mp.outputs['Vector'], n.inputs['Vector'])
        return n
    d = img('diff', True)
    col = d.outputs['Color']
    if tint:
        mix = nt.nodes.new('ShaderNodeMixRGB')
        mix.blend_type = 'MULTIPLY'
        mix.inputs['Fac'].default_value = 1.0
        mix.inputs['Color2'].default_value = (*tint, 1)
        nt.links.new(col, mix.inputs['Color1'])
        col = mix.outputs['Color']
    nt.links.new(col, b.inputs['Base Color'])
    r = img('rough', False)
    mr = nt.nodes.new('ShaderNodeMath')
    mr.operation = 'MULTIPLY'
    mr.inputs[1].default_value = rough_mul
    nt.links.new(r.outputs['Color'], mr.inputs[0])
    nt.links.new(mr.outputs[0], b.inputs['Roughness'])
    n = img('nor_gl', False)
    nm = nt.nodes.new('ShaderNodeNormalMap')
    nm.inputs['Strength'].default_value = nor
    nt.links.new(n.outputs['Color'], nm.inputs['Color'])
    nt.links.new(nm.outputs['Normal'], b.inputs['Normal'])
    b.inputs['Metallic'].default_value = metallic
    return m


def emission(name, colour, strength):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    e = nt.nodes.new('ShaderNodeEmission')
    e.inputs['Color'].default_value = (*colour, 1)
    e.inputs['Strength'].default_value = strength
    o = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(e.outputs[0], o.inputs[0])
    return m


def bell_material(cracked_bronze=False):
    """Bronze under a green-brown patina: green_metal_rust texture masked by noise over polished bronze."""
    m = bpy.data.materials.new('bell')
    m.use_nodes = True
    nt = m.node_tree
    out = nt.nodes['Material Output']
    nt.nodes.remove(nt.nodes['Principled BSDF'])
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (2.6, 2.6, 2.6)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    bronze = nt.nodes.new('ShaderNodeBsdfPrincipled')
    bronze.inputs['Base Color'].default_value = (0.55, 0.36, 0.2, 1)
    bronze.inputs['Metallic'].default_value = 1.0
    bronze.inputs['Roughness'].default_value = 0.32
    pat = nt.nodes.new('ShaderNodeBsdfPrincipled')
    imgs = {}
    for kind in ('diff', 'rough', 'nor_gl'):
        n = nt.nodes.new('ShaderNodeTexImage')
        n.image = bpy.data.images.load(tex('green_metal_rust', kind))
        n.projection = 'BOX'
        n.projection_blend = 0.3
        if kind != 'diff':
            n.image.colorspace_settings.name = 'Non-Color'
        nt.links.new(mp.outputs['Vector'], n.inputs['Vector'])
        imgs[kind] = n
    # warm the green toward a brown-green patina
    hue = nt.nodes.new('ShaderNodeHueSaturation')
    hue.inputs['Hue'].default_value = 0.5
    hue.inputs['Saturation'].default_value = 0.9
    hue.inputs['Value'].default_value = 0.42
    nt.links.new(imgs['diff'].outputs['Color'], hue.inputs['Color'])
    nt.links.new(hue.outputs['Color'], pat.inputs['Base Color'])
    nt.links.new(imgs['rough'].outputs['Color'], pat.inputs['Roughness'])
    nm = nt.nodes.new('ShaderNodeNormalMap')
    nm.inputs['Strength'].default_value = 0.8
    nt.links.new(imgs['nor_gl'].outputs['Color'], nm.inputs['Color'])
    nt.links.new(nm.outputs['Normal'], pat.inputs['Normal'])
    nt.links.new(nm.outputs['Normal'], bronze.inputs['Normal'])
    noise = nt.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = 3.0
    noise.inputs['Detail'].default_value = 9.0
    noise.inputs['Roughness'].default_value = 0.62
    nt.links.new(mp.outputs['Vector'], noise.inputs['Vector'])
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = 0.28
    ramp.color_ramp.elements[1].position = 0.50
    nt.links.new(noise.outputs['Fac'], ramp.inputs['Fac'])
    # the lip is worn back to bronze by the clapper and by hands
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['Object'], sep.inputs['Vector'])
    mr = nt.nodes.new('ShaderNodeMapRange')
    mr.inputs['From Min'].default_value = 0.015
    mr.inputs['From Max'].default_value = 0.11
    nt.links.new(sep.outputs['Z'], mr.inputs['Value'])
    mul = nt.nodes.new('ShaderNodeMath')
    mul.operation = 'MULTIPLY'
    nt.links.new(ramp.outputs['Color'], mul.inputs[0])
    nt.links.new(mr.outputs['Result'], mul.inputs[1])
    mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(mul.outputs[0], mix.inputs['Fac'])
    nt.links.new(bronze.outputs[0], mix.inputs[1])
    nt.links.new(pat.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs['Surface'])
    return m


def bell_mesh(name, scale=1.0):
    # Half-section of a church bell (radius, height) in metres for a 1.4 m bell: outer from lip up, inner back down.
    outer = [(0.70, 0.00), (0.705, 0.03), (0.69, 0.09), (0.64, 0.17), (0.56, 0.28), (0.49, 0.42), (0.455, 0.58),
             (0.44, 0.74), (0.43, 0.86), (0.40, 0.95), (0.33, 1.01), (0.20, 1.04), (0.0, 1.05)]
    inner = [(0.0, 0.98), (0.18, 0.97), (0.30, 0.93), (0.36, 0.86), (0.375, 0.74), (0.39, 0.58), (0.42, 0.42),
             (0.48, 0.28), (0.55, 0.17), (0.60, 0.09), (0.64, 0.02), (0.66, 0.00)]
    prof = outer + inner
    bm = bmesh.new()
    seg = 96
    rings = []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        rings.append([bm.verts.new((r * math.cos(a) * scale, r * math.sin(a) * scale, z * scale)) for r, z in prof])
    n = len(prof)
    for i in range(seg):
        A, B = rings[i], rings[(i + 1) % seg]
        for j in range(n - 1):
            try:
                bm.faces.new((A[j], A[j + 1], B[j + 1], B[j]))
            except ValueError:
                pass
        bm.faces.new((A[n - 1], A[0], B[0], B[n - 1]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    for p in me.polygons:
        p.use_smooth = True
    sub = ob.modifiers.new('sub', 'SUBSURF')
    sub.levels = sub.render_levels = 1
    return ob


def box(name, size, loc, mat=None, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if mat:
        o.data.materials.append(mat)
    return o


def boolean_cut(target, cutter):
    m = target.modifiers.new('cut', 'BOOLEAN')
    m.operation = 'DIFFERENCE'
    m.object = cutter
    m.solver = 'EXACT'
    m.use_self = True
    bpy.context.view_layer.objects.active = target
    bpy.ops.object.modifier_apply(modifier='cut')
    bpy.data.objects.remove(cutter, do_unlink=True)


def arch_cutter(w, h, depth, loc, rot_z=0.0):
    # a round-arched opening: box + cylinder on top
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
    b = bpy.context.object
    b.scale = (w, depth, h)
    bpy.ops.object.transform_apply(scale=True)
    bpy.ops.mesh.primitive_cylinder_add(radius=w / 2, depth=depth, vertices=48, location=(0, 0, h / 2), rotation=(math.pi / 2, 0, 0))
    c = bpy.context.object
    b.select_set(True)
    c.select_set(True)
    bpy.context.view_layer.objects.active = b
    bpy.ops.object.join()
    b.location = loc
    b.rotation_euler = (0, 0, rot_z)
    return b


def import_gltf(name):
    d = os.path.join(PH, name)
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(d, f'{name}_2k.gltf'))
    objs = [o for o in bpy.data.objects if o not in before]
    root = bpy.data.objects.new(name + '_root', None)
    scene.collection.objects.link(root)
    for o in objs:
        if o.parent is None:
            o.parent = root
    return root, objs


def world_hdri(path, strength, rot_z=0.0, tint=(1, 1, 1)):
    w = bpy.data.worlds.new('w')
    scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    bg = nt.nodes['Background']
    env = nt.nodes.new('ShaderNodeTexEnvironment')
    env.image = bpy.data.images.load(path)
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Rotation'].default_value = (0, 0, rot_z)
    nt.links.new(tc.outputs['Generated'], mp.inputs['Vector'])
    nt.links.new(mp.outputs['Vector'], env.inputs['Vector'])
    mul = nt.nodes.new('ShaderNodeMixRGB')
    mul.blend_type = 'MULTIPLY'
    mul.inputs['Fac'].default_value = 1
    mul.inputs['Color2'].default_value = (*tint, 1)
    nt.links.new(env.outputs['Color'], mul.inputs['Color1'])
    nt.links.new(mul.outputs['Color'], bg.inputs['Color'])
    bg.inputs['Strength'].default_value = strength


def world_flat(colour, strength):
    w = bpy.data.worlds.new('w')
    scene.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (*colour, 1)
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = strength


def camera(loc, look_at, lens, sensor=36, dof=None, fstop=2.8):
    cd = bpy.data.cameras.new('cam')
    cd.lens = lens
    cd.sensor_width = sensor
    c = bpy.data.objects.new('cam', cd)
    scene.collection.objects.link(c)
    c.location = loc
    d = Vector(look_at) - Vector(loc)
    c.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    if dof:
        cd.dof.use_dof = True
        cd.dof.focus_distance = dof
        cd.dof.aperture_fstop = fstop
    scene.camera = c
    return c


def light(kind, loc, energy, colour, size=0.2, rot=None, target=None):
    ld = bpy.data.lights.new(kind + 'L', kind)
    ld.energy = energy
    ld.color = colour
    if kind in ('AREA',):
        ld.size = size
    elif kind in ('POINT', 'SPOT'):
        ld.shadow_soft_size = size
    elif kind == 'SUN':
        ld.angle = size
    o = bpy.data.objects.new(kind, ld)
    scene.collection.objects.link(o)
    o.location = loc
    if target is not None:
        d = Vector(target) - Vector(loc)
        o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    elif rot:
        o.rotation_euler = rot
    return o


# ---------------------------------------------------------------- SHOT-EP001-001: the tower in the storm
def shot_tower():
    stone = pbr('rustic_stone_wall', scale=0.3, tint=(0.82, 0.84, 0.88), nor=1.2)
    slate = pbr('roof_slates_02', scale=0.7, tint=(0.7, 0.72, 0.78))
    grass = pbr('withered_grass', scale=0.6, tint=(0.22, 0.25, 0.2), nor=1.0)
    wood = pbr('medieval_wood', scale=1.2, tint=(0.6, 0.5, 0.42))
    T, Hh = 5.0, 21.0
    tower = box('tower', (T, T, Hh), (0, 0, Hh / 2), stone)
    # belfry openings on all four sides, plus a lower slit window
    for k in range(4):
        a = k * math.pi / 2
        d = Vector((math.sin(a), -math.cos(a), 0)) * (T / 2)
        boolean_cut(tower, arch_cutter(1.6, 2.6, 1.6, (d.x, d.y, Hh - 4.4), a))
        boolean_cut(tower, arch_cutter(0.35, 1.2, 1.6, (d.x, d.y, Hh - 11.0), a))
    # hollow belfry so light passes through
    boolean_cut(tower, box('hollow', (T - 1.2, T - 1.2, 5.2), (0, 0, Hh - 3.6)))
    # corner quoins and a plinth give the shaft some weight
    for sx in (-1, 1):
        for sy in (-1, 1):
            box('quoin', (0.5, 0.5, Hh - 0.4), (sx * (T / 2 - 0.12), sy * (T / 2 - 0.12), (Hh - 0.4) / 2), stone)
    box('plinth', (T + 0.8, T + 0.8, 1.6), (0, 0, 0.3), stone)
    # string course and parapet ledge
    box('ledge', (T + 0.35, T + 0.35, 0.35), (0, 0, Hh - 6.3), stone)
    box('cap', (T + 0.5, T + 0.5, 0.45), (0, 0, Hh + 0.2), stone)
    # pyramid roof
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=(T + 0.4) / math.sqrt(2) * 1.0 + 0.3, depth=5.0, location=(0, 0, Hh + 2.9),
                                    rotation=(0, 0, math.pi / 4))
    roof = bpy.context.object
    roof.data.materials.append(slate)
    # bell + headstock inside
    bell = bell_mesh('bell', 0.95)
    bell.data.materials.append(bell_material())
    bell.location = (0, 0, Hh - 4.6)
    bell.rotation_euler = (math.radians(-24), 0, 0)
    box('headstock', (3.6, 0.32, 0.36), (0, 0, Hh - 3.45), wood)
    # dim warm lamp inside the belfry (someone is ringing)
    light('POINT', (0.8, 0.9, Hh - 4.0), 160, (1.0, 0.62, 0.3), size=0.15)
    # ridge: displaced ground plane
    bpy.ops.mesh.primitive_plane_add(size=260, location=(0, 0, 0))
    g = bpy.context.object
    g.data.materials.append(grass)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.subdivide(number_cuts=120)
    bpy.ops.object.mode_set(mode='OBJECT')
    import random
    random.seed(7)
    for v in g.data.vertices:
        x, y = v.co.x, v.co.y
        ridge = -0.012 * (x * x * 0.35 + y * y) * 0.6  # falls away from the tower
        v.co.z = ridge + 0.35 * math.sin(x * 0.21) * math.cos(y * 0.17) + random.uniform(-0.05, 0.05)
    for p in g.data.polygons:
        p.use_smooth = True
    # a few rough stones in the grass
    for i, (x, y) in enumerate([(-3.5, -9), (4.2, -12), (-6, -16), (2.2, -7.5)]):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=0.5 + 0.2 * i % 3, location=(x, y, -0.012 * (x * x * .35 + y * y) * .6))
        s = bpy.context.object
        s.scale = (1.3, 0.9, 0.5)
        s.data.materials.append(stone)
    # far reservoir as a dark sheen at frame left
    bpy.ops.mesh.primitive_plane_add(size=600, location=(0, 0, -38))
    water = bpy.context.object
    wm = bpy.data.materials.new('water')
    wm.use_nodes = True
    wb = wm.node_tree.nodes['Principled BSDF']
    wb.inputs['Base Color'].default_value = (0.01, 0.015, 0.02, 1)
    wb.inputs['Roughness'].default_value = 0.08
    water.data.materials.append(wm)
    world_hdri(os.path.join(PH, 'kloofendal_overcast_puresky_4k.hdr'), 0.045, rot_z=math.radians(200), tint=(0.45, 0.6, 1.0))
    if VAR == 'b':  # lightning from frame right
        light('SUN', (0, 0, 0), 5.0, (0.78, 0.86, 1.0), size=math.radians(4), rot=Euler((math.radians(62), 0, math.radians(68))))
        scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.09
    else:
        light('SUN', (0, 0, 0), 0.35, (0.55, 0.66, 1.0), size=math.radians(10), rot=Euler((math.radians(55), 0, math.radians(60))))
    # fog
    vol = bpy.data.materials.new('fog')
    vol.use_nodes = True
    nt = vol.node_tree
    nt.nodes.remove(nt.nodes['Principled BSDF'])
    pv = nt.nodes.new('ShaderNodeVolumePrincipled')
    pv.inputs['Density'].default_value = 0.0035
    pv.inputs['Color'].default_value = (0.7, 0.78, 0.9, 1)
    nt.links.new(pv.outputs[0], nt.nodes['Material Output'].inputs['Volume'])
    fogbox = box('fogbox', (200, 200, 90), (0, 0, 10), vol)
    camera((-11.0, -33.0, 0.2 - 0.012 * (11.0 ** 2 * .35 + 33 ** 2) * .6 + 1.5), (-5.0, 0, Hh - 7.0), 30, dof=None)


# ---------------------------------------------------------------- SHOT-EP001-002: the crack
def shot_crack():
    stone = pbr('rustic_stone_wall', scale=0.9, tint=(0.75, 0.75, 0.78), nor=1.3)
    wood = pbr('medieval_wood', scale=1.0, tint=(0.16, 0.12, 0.09))
    bell = bell_mesh('bell', 1.0)
    bell.data.materials.append(bell_material())
    pivot = bpy.data.objects.new('pivot', None)
    scene.collection.objects.link(pivot)
    pivot.location = (0, 0, 1.25)
    bell.parent = pivot
    bell.location = (0, 0, -1.25)
    pivot.rotation_euler = (math.radians(-17), 0, 0)
    hs = box('headstock', (2.6, 0.34, 0.38), (0, 0, 1.30), wood)
    hs.visible_camera = False  # above frame; kept for its shadow only
    # clapper inside, near the lip
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.11, location=(0, 0.42, 0.22))
    cl = bpy.context.object
    im = bpy.data.materials.new('iron')
    im.use_nodes = True
    ib = im.node_tree.nodes['Principled BSDF']
    ib.inputs['Base Color'].default_value = (0.05, 0.045, 0.04, 1)
    ib.inputs['Metallic'].default_value = 0.9
    ib.inputs['Roughness'].default_value = 0.55
    cl.data.materials.append(im)
    # back wall with a round arch to the storm
    wall = box('wall', (6, 0.9, 5), (0, 2.6, 1.0), stone)
    boolean_cut(wall, arch_cutter(1.3, 2.4, 2.0, (0.55, 2.6, 0.2)))
    side = box('side', (0.9, 6, 5), (-2.8, 0, 1.0), stone)
    floor = box('floor', (6, 6, 0.3), (0, 0, -1.4), wood)
    # storm outside: dim blue emitter behind the arch
    bpy.ops.mesh.primitive_plane_add(size=8, location=(0.5, 5.5, 1.0), rotation=(math.pi / 2, 0, 0))
    sky = bpy.context.object
    sky.data.materials.append(emission('storm', (0.16, 0.24, 0.42), 0.12))
    world_flat((0.004, 0.006, 0.012), 1.0)
    # the storm lantern, hanging at frame left, its warm beam across the lip
    root, objs = import_gltf('vintage_oil_lamp')
    root.location = (-1.25, -0.15, -0.05)
    root.scale = (1.0, 1.0, 1.0)
    root.rotation_euler = (0, 0, math.radians(30))
    light('POINT', (-1.25, -0.15, 0.6), 60, (1.0, 0.58, 0.26), size=0.03)
    sl = light('SPOT', (-1.6, -1.4, 0.7), 650, (1.0, 0.66, 0.34), size=0.12, target=(0.2, 0.0, 0.25))
    sl.data.spot_size = math.radians(40)
    sl.data.spot_blend = 0.85
    light('AREA', (1.9, 1.2, 0.3), 45, (0.5, 0.65, 1.0), size=1.0, target=(0, 0, 0.2))
    if VAR == 'b':
        # the crack: a jagged line up from the rim, cut dark with a bright raw-bronze edge
        import random
        random.seed(11)
        pts = []
        a0 = math.radians(-148)  # angle around the bell, facing camera-left
        z = 0.0
        a = a0
        while z < 0.46:
            r_out = None
            # outer radius at z from profile (linear interp)
            prof = [(0.70, 0.00), (0.705, 0.03), (0.69, 0.09), (0.64, 0.17), (0.56, 0.28), (0.49, 0.42), (0.455, 0.58)]
            for (r1, z1), (r2, z2) in zip(prof, prof[1:]):
                if z1 <= z <= z2:
                    r_out = r1 + (r2 - r1) * (z - z1) / (z2 - z1)
            r = (r_out or 0.5) + 0.0015
            pts.append(Vector((r * math.cos(a), r * math.sin(a), z)))
            z += random.uniform(0.012, 0.03)
            a += random.uniform(-0.012, 0.016)
        for nm, depth, mat in (('crack_dark', 0.0026, emission('void', (0, 0, 0), 0.0)),
                               ('crack_edge', 0.0042, None)):
            cu = bpy.data.curves.new(nm, 'CURVE')
            cu.dimensions = '3D'
            sp = cu.splines.new('POLY')
            sp.points.add(len(pts) - 1)
            for i, p in enumerate(pts):
                taper = 1.0 - i / len(pts)
                sp.points[i].co = (p.x, p.y, p.z, 1)
                sp.points[i].radius = 0.25 + 0.75 * taper
            cu.bevel_depth = depth
            cu.bevel_resolution = 2
            o = bpy.data.objects.new(nm, cu)
            scene.collection.objects.link(o)
            o.parent = bell
            if mat is None:
                mat = bpy.data.materials.new('rawbronze')
                mat.use_nodes = True
                pb = mat.node_tree.nodes['Principled BSDF']
                pb.inputs['Base Color'].default_value = (0.95, 0.66, 0.34, 1)
                pb.inputs['Metallic'].default_value = 1.0
                pb.inputs['Roughness'].default_value = 0.18
                pb.inputs['Emission Color'].default_value = (1.0, 0.6, 0.28, 1)
                pb.inputs['Emission Strength'].default_value = 0.6
                o.location = (0, 0, 0)
            o.data.materials.append(mat)
        bpy.data.objects['crack_dark'].scale = (1.002, 1.002, 1.0)
    camera((-1.55, -2.35, 0.05), (0.0, 0.1, 0.38), 50, dof=2.65, fstop=2.8)


# ---------------------------------------------------------------- SHOT-EP001-007: the pour
def shot_pour():
    sand = pbr('damp_sand', scale=1.3, tint=(0.16, 0.13, 0.115), nor=1.6, rough_mul=1.1)
    beam = pbr('dark_planks', scale=0.8, tint=(0.28, 0.22, 0.18))
    wood = pbr('medieval_wood', scale=0.9, tint=(0.22, 0.17, 0.13))
    # floor with a shallow pit and the mould mound
    bpy.ops.mesh.primitive_plane_add(size=16, location=(0, 0, 0))
    g = bpy.context.object
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.subdivide(number_cuts=160)
    bpy.ops.object.mode_set(mode='OBJECT')
    import random
    random.seed(3)
    for v in g.data.vertices:
        x, y = v.co.x, v.co.y
        d = math.hypot(x - 0.35, y - 0.2)
        mound = 0.17 * math.exp(-(d / 1.0) ** 4)
        cup = -0.20 * math.exp(-(d / 0.11) ** 2)
        rim = 0.05 * math.exp(-((d - 0.16) / 0.05) ** 2)
        v.co.z = mound + cup + rim + random.uniform(-0.006, 0.006) - 0.03 * math.exp(-(math.hypot(x + 1.2, y - 1.0) / 1.2) ** 2)
    for p in g.data.polygons:
        p.use_smooth = True
    g.data.materials.append(sand)
    cup_c = Vector((0.35, 0.2, 0.19))
    # molten pool in the pouring cup
    bpy.ops.mesh.primitive_circle_add(vertices=48, radius=0.105, fill_type='NGON', location=(0.35, 0.2, 0.235))
    pool = bpy.context.object
    pool.location.z = 0.105
    pool.data.materials.append(emission('molten_pool', (1.0, 0.62, 0.22), 38))
    # crucible: a clay pot held in an iron shank, tilted toward the cup
    prof = [(0.0, 0.0), (0.17, 0.0), (0.21, 0.08), (0.235, 0.24), (0.24, 0.38), (0.255, 0.42), (0.24, 0.43),
            (0.215, 0.40), (0.205, 0.24), (0.18, 0.09), (0.0, 0.05)]
    bm = bmesh.new()
    seg = 64
    rings = [[bm.verts.new((r * math.cos(2 * math.pi * i / seg), r * math.sin(2 * math.pi * i / seg), z)) for r, z in prof] for i in range(seg)]
    for i in range(seg):
        A, B = rings[i], rings[(i + 1) % seg]
        for j in range(len(prof) - 1):
            try:
                bm.faces.new((A[j], A[j + 1], B[j + 1], B[j]))
            except ValueError:
                pass
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    me = bpy.data.meshes.new('crucible')
    bm.to_mesh(me)
    bm.free()
    cru = bpy.data.objects.new('crucible', me)
    scene.collection.objects.link(cru)
    for p in me.polygons:
        p.use_smooth = True
    cm = bpy.data.materials.new('clay')
    cm.use_nodes = True
    nt = cm.node_tree
    cb = nt.nodes['Principled BSDF']
    cb.inputs['Base Color'].default_value = (0.07, 0.05, 0.04, 1)
    cb.inputs['Roughness'].default_value = 0.9
    # heat: lower part glows dull red through soot (noise-masked emission)
    noise = nt.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = 14
    noise.inputs['Detail'].default_value = 6
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = 0.62
    ramp.color_ramp.elements[0].color = (0, 0, 0, 1)
    ramp.color_ramp.elements[1].position = 0.75
    ramp.color_ramp.elements[1].color = (1.0, 0.25, 0.05, 1)
    nt.links.new(noise.outputs['Fac'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], cb.inputs['Emission Color'])
    cb.inputs['Emission Strength'].default_value = 0.22
    me.materials.append(cm)
    cru.location = (-0.42, 0.14, 0.86)
    cru.rotation_euler = (0, math.radians(68), math.radians(-6))
    # molten surface inside the tilted crucible
    bpy.ops.mesh.primitive_circle_add(vertices=40, radius=0.2, fill_type='NGON', location=(0, 0, 0.36))
    ms = bpy.context.object
    ms.parent = cru
    ms.data.materials.append(emission('molten_in', (1.0, 0.7, 0.3), 30))
    # iron shank ring + two long handles out of frame left
    im = bpy.data.materials.new('iron')
    im.use_nodes = True
    ib = im.node_tree.nodes['Principled BSDF']
    ib.inputs['Base Color'].default_value = (0.04, 0.035, 0.03, 1)
    ib.inputs['Metallic'].default_value = 0.85
    ib.inputs['Roughness'].default_value = 0.5
    bpy.ops.mesh.primitive_torus_add(major_radius=0.26, minor_radius=0.022, location=(0, 0, 0.28))
    ring = bpy.context.object
    ring.parent = cru
    ring.data.materials.append(im)
    for s in (-1, 1):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.022, depth=2.6, location=(0, s * 0.27, 0.28 - 1.3), rotation=(0, 0, 0))
        h = bpy.context.object
        h.parent = cru
        h.rotation_euler = (0, math.radians(0), 0)
        h.location = (1.3 * 0.0 - 0.0, s * 0.27, 0.28)
        h.rotation_euler = (0, math.radians(90), 0)
        h.location = (-1.3, s * 0.27, 0.28)
        h.data.materials.append(im)
    bpy.context.view_layer.update()
    # the stream: from the crucible lip down into the cup
    lip = cru.matrix_world @ Vector((0.245, 0.0, 0.43))
    lip_world = Vector(lip)
    pts = []
    for i in range(24):
        t = i / 23
        # ballistic arc: leaves the lip moving slightly forward, falls into the cup
        p = lip_world.lerp(cup_c + Vector((0, 0, -0.06)), t)
        p.x += 0.10 * math.sin(t * math.pi) * (1 - t)
        p.z = lip_world.z + (cup_c.z - 0.06 - lip_world.z) * (t ** 1.6)
        pts.append(p)
    cu = bpy.data.curves.new('stream', 'CURVE')
    cu.dimensions = '3D'
    sp = cu.splines.new('NURBS')
    sp.points.add(len(pts) - 1)
    for i, p in enumerate(pts):
        sp.points[i].co = (p.x, p.y, p.z, 1)
        sp.points[i].radius = 1.25 - 0.55 * (i / 23)
    sp.use_endpoint_u = True
    sp.order_u = 4
    cu.bevel_depth = 0.021
    cu.bevel_resolution = 4
    st = bpy.data.objects.new('stream', cu)
    scene.collection.objects.link(st)
    st.data.materials.append(emission('molten', (1.0, 0.72, 0.36), 34))
    # light from the metal (helps the emitters light the scene cleanly)
    light('POINT', (cup_c.x, cup_c.y, cup_c.z + 0.08), 160, (1.0, 0.55, 0.2), size=0.08)
    light('POINT', (lip_world.x + 0.05, lip_world.y, lip_world.z - 0.2), 110, (1.0, 0.65, 0.3), size=0.06)
    # faint blue from the door far right (the night is ending)
    light('AREA', (4.5, 2.5, 1.6), 25, (0.45, 0.6, 1.0), size=2.5, target=(0, 0, 0.3))
    # beams overhead
    for i, y in enumerate((-0.8, 0.9, 2.6)):
        box(f'beam{i}', (9, 0.26, 0.3), (0.5, y, 2.4 + 0.05 * i), beam, rot=(0, 0, math.radians(4)))
    box('post', (0.28, 0.28, 3.0), (-2.3, 2.6, 1.3), wood)
    # props: bucket and sledgehammer on the sand
    r1, _ = import_gltf('wooden_bucket_01')
    r1.location = (1.35, 0.95, 0.0)
    r1.scale = (0.9, 0.9, 0.9)
    r2, _ = import_gltf('sledgehammer_01')
    r2.location = (1.05, -0.25, 0.01)
    r2.rotation_euler = (math.radians(90), 0, math.radians(-30))
    world_flat((0.002, 0.003, 0.006), 1.0)
    # haze to catch the glow
    vol = bpy.data.materials.new('haze')
    vol.use_nodes = True
    nt = vol.node_tree
    nt.nodes.remove(nt.nodes['Principled BSDF'])
    pv = nt.nodes.new('ShaderNodeVolumePrincipled')
    pv.inputs['Density'].default_value = 0.012
    nt.links.new(pv.outputs[0], nt.nodes['Material Output'].inputs['Volume'])
    box('haze', (12, 12, 6), (0, 0, 2.5), vol)
    camera((0.55, -2.45, 0.30), (0.0, 0.25, 0.55), 28, dof=2.55, fstop=2.0)


{'tower': shot_tower, 'crack': shot_crack, 'pour': shot_pour}[SHOT]()
# glare from the brightest sources (lantern, molten metal), as a lens would
scene.use_nodes = True
cnt = scene.node_tree
rl = cnt.nodes['Render Layers']
comp = cnt.nodes['Composite']
gl = cnt.nodes.new('CompositorNodeGlare')
gl.glare_type = 'FOG_GLOW'
gl.quality = 'HIGH'
try:
    gl.threshold = 1.0
    gl.size = 8
except Exception:
    pass
cnt.links.new(rl.outputs['Image'], gl.inputs['Image'])
cnt.links.new(gl.outputs['Image'], comp.inputs['Image'])
scene.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print('WROTE', OUT)
