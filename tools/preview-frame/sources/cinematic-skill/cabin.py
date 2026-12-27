# The table in the great cabin: CC0 props, lamplight, a cold moonlit window. Nobody there.
#   blender ... -P cabin.py -- <polyhaven dir> <out.png> <width> <samples>
import bpy, sys, math, random
from mathutils import Vector
P, out, W, SPP = sys.argv[sys.argv.index('--') + 1:]; W, SPP = int(W), int(SPP)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; link = sc.collection.objects.link
sc.render.engine = 'CYCLES'; c = sc.cycles; c.samples = SPP; c.use_denoising = True; c.max_bounces = 8; c.sample_clamp_indirect = 5
sc.render.resolution_x = W; sc.render.resolution_y = int(W / 1.6 / 2) * 2
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .1
def pbr(name, scale, dark=1, rough=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree; b = n.nodes['Principled BSDF']
    tc = n.nodes.new('ShaderNodeTexCoord'); mp = n.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = scale; n.links.new(tc.outputs['UV'], mp.inputs[0])
    def tex(f, cs):
        t = n.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{P}/{name}/{f}.jpg'); t.image.colorspace_settings.name = cs; n.links.new(mp.outputs[0], t.inputs[0]); return t
    d = tex('Diffuse', 'sRGB'); h = n.nodes.new('ShaderNodeHueSaturation'); h.inputs['Value'].default_value = dark; n.links.new(d.outputs[0], h.inputs['Color']); n.links.new(h.outputs[0], b.inputs['Base Color'])
    n.links.new(tex('Rough', 'Non-Color').outputs[0], b.inputs['Roughness'])
    nm = n.nodes.new('ShaderNodeNormalMap'); n.links.new(tex('nor_gl', 'Non-Color').outputs[0], nm.inputs['Color']); n.links.new(nm.outputs[0], b.inputs['Normal']); return m
def emis(col, k):
    m = bpy.data.materials.new('e'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = k; b.inputs['Base Color'].default_value = (0, 0, 0, 1); return m
def add(name, loc, rot=0, scale=1, tilt=(0, 0), only=None):
    old = set(sc.objects); bpy.ops.import_scene.gltf(filepath=f'{P}/{name}/{name}.gltf'); new = [o for o in sc.objects if o not in old]
    bpy.context.view_layer.update()
    if only is not None:
        ms = sorted([o for o in new if o.type == 'MESH'], key=lambda o: o.name)
        for o in ms:
            if ms.index(o) not in only: bpy.data.objects.remove(o)
        new = [o for o in sc.objects if o not in old]
    ms = [o for o in new if o.type == 'MESH']; pts = [o.matrix_world @ Vector(q) for o in ms for q in o.bound_box]
    lo = Vector(map(min, zip(*pts))); hi = Vector(map(max, zip(*pts))); ctr = Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z))
    e = bpy.data.objects.new(name, None); link(e)
    for o in new:
        if o.parent is None: o.parent = e; o.location -= ctr
    e.location = loc; e.scale = (scale,) * 3; e.rotation_euler = (math.radians(tilt[0]), math.radians(tilt[1]), math.radians(rot))
    print('PROP', name, [round(v, 3) for v in hi - lo], [o.name for o in ms]); return e
def box(size, loc, mat, rot=(0, 0, 0), bevel=.006):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = size; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel: m = o.modifiers.new('b', 'BEVEL'); m.width = bevel; m.segments = 2
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.cube_project(cube_size=1.0); bpy.ops.object.mode_set(mode='OBJECT')
    o.data.materials.append(mat); return o
wall = pbr('dark_wooden_planks', (.9, .9, 1), .62); beam = pbr('dark_wood', (1, 1, 1), .5); floor = pbr('wood_floor_worn', (.8, .8, 1), .5)
# room: back wall at y=1.7 with a wide stern window, side wall, ceiling beams
TZ = .80
for z0, z1 in ((0, 1.02), (1.98, 2.5)): box((5.4, .08, z1 - z0), (0, 1.7, (z0 + z1) / 2), wall)
for x0, x1 in ((-2.7, -1.35), (1.35, 2.7)): box((x1 - x0, .08, .96), ((x0 + x1) / 2, 1.7, 1.5), wall)
box((.08, 5, 2.5), (-2.3, 0, 1.25), wall); box((.08, 5, 2.5), (2.3, 0, 1.25), wall); box((6, 5, .06), (0, 0, -.03), floor); box((6, 5, .06), (0, 0, 2.5), wall)
for y in (-.4, .45, 1.3): box((5, .16, .2), (0, y, 2.38), beam)
for i in range(7): box((.045 if i % 2 else .09, .07, .96), (-1.35 + .45 * i, 1.67, 1.5), beam)
for z in (1.02, 1.34, 1.66, 1.98): box((2.76, .06, .035 if 1.1 < z < 1.9 else .09), (0, 1.67, z), beam)
g = bpy.data.materials.new('glass'); g.use_nodes = True; b = g.node_tree.nodes['Principled BSDF']; b.inputs['Transmission Weight'].default_value = 1; b.inputs['Roughness'].default_value = .12; b.inputs['IOR'].default_value = 1.05; b.inputs['Base Color'].default_value = (.75, .85, .82, 1)
box((2.7, .006, .96), (0, 1.70, 1.5), g, bevel=0)
# table and what is on it
add('wooden_table_02', (0, 0, 0), 0, 1.0); add('WoodenChair_01', (.95, .62, 0), -28, .52); add('WoodenChair_01', (-.88, .55, 0), 38, .52)
add('wooden_lantern_01', (-.33, .13, TZ), float(__import__('os').environ.get('LROT','204')), .8)
for px, py, r in ((.10, -.14, 10), (-.02, .27, 70)): add('carved_wooden_plate', (px, py, TZ), r, .85)
add('food_apple_01', (.11, -.13, TZ + .012), 40, .9); add('fish_knife', (.27, -.15, TZ + .004), 12, .9, (90, 0))
add('brass_goblets', (.33, .02, TZ), 30, .5, only=[0]); add('brass_goblets', (.17, .24, TZ), 0, .5, only=[2])
add('wooden_candlestick', (.38, .2, TZ), 0, 1.0)
add('seadogs_compass', (-.32, -.16, TZ), 145, 1.2); add('vintage_pocket_watch', (-.1, -.22, TZ + .004), 25, 1.0, (-90, 0))
# light: a flame in the lantern, a bounce, moonlight through the window
def lamp(loc, p, r, col): l = bpy.data.objects.new('l', bpy.data.lights.new('l', 'POINT')); l.data.energy = p; l.data.color = col; l.data.shadow_soft_size = r; l.location = loc; link(l)
bpy.ops.mesh.primitive_uv_sphere_add(radius=.012, location=(-.325, .028, TZ + .17)); f = bpy.context.object; f.scale = (1, .5, 2.4); f.data.materials.append(emis((1, .5, .15), 160)); f.visible_shadow = False
lamp((-.30, .02, TZ + .24), 9, .04, (1, .50, .19)); lamp((-.33, .13, TZ + .24), 14, .02, (1, .5, .19)); lamp((.38, .2, TZ + .27), 9, .012, (1, .5, .19)); lamp((-.9, -1.2, 2.0), 26, .35, (1, .50, .22)); lamp((.2, 1.0, 2.1), 8, .2, (1, .5, .22))
bpy.ops.mesh.primitive_uv_sphere_add(radius=.009, location=(.38, .2, TZ + .238)); f = bpy.context.object; f.scale = (1, 1, 2.4); f.data.materials.append(emis((1, .5, .15), 220)); f.visible_shadow = False
a = bpy.data.objects.new('moon', bpy.data.lights.new('moon', 'AREA')); a.data.energy = 150; a.data.color = (.42, .66, 1); a.data.size = 1.2; a.location = (1.2, 4.2, 3.1); a.rotation_euler = (Vector((.1, 0, .8)) - a.location).to_track_quat('-Z', 'Y').to_euler(); link(a)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; e = w.node_tree.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(f'{P}/qwantani_moonrise_puresky.exr')
mp = w.node_tree.nodes.new('ShaderNodeMapping'); tc = w.node_tree.nodes.new('ShaderNodeTexCoord'); w.node_tree.links.new(tc.outputs['Generated'], mp.inputs[0]); w.node_tree.links.new(mp.outputs[0], e.inputs[0])
mp.inputs['Rotation'].default_value[2] = (math.pi / 2 - (.85 - .5) * 2 * math.pi) - math.radians(82); w.node_tree.links.new(e.outputs[0], w.node_tree.nodes['Background'].inputs[0]); w.node_tree.nodes['Background'].inputs[1].default_value = .09
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); link(cam); sc.camera = cam; cam.location = (.28, -1.42, 1.32); aim = Vector((-.02, .15, .98)); cam.rotation_euler = (aim - cam.location).to_track_quat('-Z', 'Y').to_euler()
cam.data.lens = 34; cam.data.dof.use_dof = True; cam.data.dof.focus_distance = 1.42; cam.data.dof.aperture_fstop = 3.2
sc.use_nodes = True; t = sc.node_tree
for x in list(t.nodes): t.nodes.remove(x)
rl = t.nodes.new('CompositorNodeRLayers'); cmp = t.nodes.new('CompositorNodeComposite'); gl = t.nodes.new('CompositorNodeGlare'); gl.glare_type = 'BLOOM'; gl.quality = 'HIGH'
gl.inputs['Threshold'].default_value = 1; gl.inputs['Strength'].default_value = .4; gl.inputs['Size'].default_value = .6
t.links.new(rl.outputs['Image'], gl.inputs[0]); t.links.new(gl.outputs[0], cmp.inputs[0])
sc.render.filepath = out; bpy.ops.render.render(write_still=True)
