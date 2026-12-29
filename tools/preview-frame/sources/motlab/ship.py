# The ship from straight above, by moonlight and by its own lanterns. blender -b ... -P ship.py -- <assets> <out> <spp> <px>
import bpy, sys, math, glob
from mathutils import Vector
a = sys.argv[sys.argv.index('--')+1:]; A, OUT, SPP, PX = a[0], a[1], int(a[2]), int(a[3])
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'; sc.cycles.max_bounces = 5
sc.view_settings.view_transform = 'Standard'; sc.render.film_transparent = True; sc.render.image_settings.color_mode = 'RGBA'
bpy.ops.import_scene.gltf(filepath=glob.glob(f'{A}/dutch_ship_large_02/*.gltf')[0]); M = [o for o in sc.objects if o.type == 'MESH']; bpy.context.view_layer.update()
P = [o.matrix_world@Vector(b) for o in M for b in o.bound_box]; lo = Vector([min(p[i] for p in P) for i in range(3)]); hi = Vector([max(p[i] for p in P) for i in range(3)]); c = (lo+hi)/2; print('BOX', lo, hi)
L = max(hi.x-lo.x, hi.y-lo.y); w = bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.42, .60, 1, 1)
cd = bpy.data.cameras.new('C'); cd.lens = 190; co = bpy.data.objects.new('C', cd); co.location = (c.x, c.y, lo.z+L*6.2); co.rotation_euler = (0, 0, math.pi/2 if hi.y-lo.y > hi.x-lo.x else 0); sc.collection.objects.link(co); sc.camera = co; cd.clip_end = 1e5; sc.render.resolution_x = PX; sc.render.resolution_y = PX*2//3
s = bpy.data.lights.new('S', 'SUN'); s.angle = .03; so = bpy.data.objects.new('S', s); so.rotation_euler = (math.radians(38), math.radians(34), 0); s.color = (.70, .83, 1); sc.collection.objects.link(so)
W = hi.z-lo.z; pts = []
ax = 0 if hi.x-lo.x > hi.y-lo.y else 1
for t, z in ((.44, .34), (.30, .26), (.05, .24), (-.18, .24), (-.36, .28)):
    p = c.copy(); p[ax] = c[ax]+t*L; p.z = lo.z+z*W; d = bpy.data.lights.new('P', 'POINT'); d.energy = .55*L*L; d.color = (1, .52, .17); d.shadow_soft_size = .01*L; o = bpy.data.objects.new('P', d); o.location = p; sc.collection.objects.link(o); pts.append(o)
for n, sun, sky, lan in (('moon', 2.4, .16, 0), ('lamp', 0, 0, 1)):
    s.energy = sun; bg.inputs[1].default_value = sky
    for o in pts: o.hide_render = not lan
    sc.render.filepath = f'{OUT}/ship_{n}.png'; bpy.ops.render.render(write_still=True)
