"""The reference picture: Poly Haven's Garden Gnome, once on a plain ground (to cut out) and once in a garden (the "photo").
blender -P gnome.py -- <assets> <out dir> <plain|photo> <samples>"""
import bpy, sys, math
A, OUT, MODE, SPP = sys.argv[sys.argv.index('--')+1:]; bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=f'{A}/garden_gnome/garden_gnome_2k.gltf'); obs = [o for o in sc.objects if o.type == 'MESH']; from mathutils import Vector
bb = [o.matrix_world @ Vector(c) for o in obs for c in o.bound_box]; lo = Vector([min(v[i] for v in bb) for i in range(3)]); hi = Vector([max(v[i] for v in bb) for i in range(3)]); h = hi.z-lo.z; mid = (lo+hi)/2; print('GNOME', [round(x, 3) for x in (*lo, *hi)], [o.name for o in obs])
w = sc.world = bpy.data.worlds.new('w'); w.use_nodes = True; bg = w.node_tree.nodes['Background']; cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam
sc.render.engine = 'CYCLES'; sc.cycles.samples = int(SPP); sc.cycles.use_denoising = True; sc.view_settings.view_transform = 'Standard' if MODE == 'plain' else 'AgX'
def light(loc, e, s, col=(1, 1, 1)): l = bpy.data.lights.new('l', 'AREA'); l.energy = e*h*h; l.size = s*h; l.color = col; o = bpy.data.objects.new('l', l); sc.collection.objects.link(o); o.location = mid+Vector(loc)*h; o.rotation_euler = (mid-o.location).to_track_quat('-Z', 'Y').to_euler()
if MODE == 'plain':
    bg.inputs[0].default_value = (.55, .6, .7, 1); bg.inputs[1].default_value = .55; light((-1.6, -2, 1.8), 34, 1.2, (1, .95, .86)); sc.render.film_transparent = True; cam.data.type = 'ORTHO'; cam.data.ortho_scale = h*1.12; cam.location = mid+Vector((0, -5*h, .35*h)); sc.render.resolution_x, sc.render.resolution_y = 1000, 1000
else:
    n = w.node_tree; e = n.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(f'{A}/{sys.argv[-1] if 0 else "autumn_road"}/autumn_road_8k.hdr' if 0 else next(__import__('glob').iglob(f'{A}/autumn_road/*.hdr'))); m = n.nodes.new('ShaderNodeMapping'); t = n.nodes.new('ShaderNodeTexCoord'); m.inputs['Rotation'].default_value[2] = math.radians(100); n.links.new(t.outputs['Generated'], m.inputs[0]); n.links.new(m.outputs[0], e.inputs[0]); n.links.new(e.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = 1.0
    bpy.ops.mesh.primitive_plane_add(size=60*h, location=(mid.x, mid.y, lo.z)); g = bpy.context.object; mt = bpy.data.materials.new('g'); mt.use_nodes = True; b = mt.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.035, .07, .015, 1); b.inputs['Roughness'].default_value = .9; g.data.materials.append(mt)
    import random; random.seed(4); v, f = [], []
    for i in range(60000): 
        x, y = random.uniform(-3.4, 3.4)*h, random.uniform(-2.4, 7)*h
        if abs(x) < .16*h and abs(y) < .16*h: continue
        q, L, a = len(v), random.uniform(.05, .17)*h, random.uniform(0, 6.28); dx, dy = math.cos(a)*.006*h, math.sin(a)*.006*h; lx, ly = random.gauss(0, .03)*h, random.gauss(0, .03)*h; v += [(x-dx, y-dy, 0), (x+dx, y+dy, 0), (x+lx, y+ly, L)]; f.append((q, q+1, q+2))
    me = bpy.data.meshes.new('gr'); me.from_pydata(v, [], f); o = bpy.data.objects.new('gr', me); o.location = (mid.x, mid.y, lo.z); sc.collection.objects.link(o); mg = bpy.data.materials.new('gr'); mg.use_nodes = True; b = mg.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.12, .24, .035, 1); b.inputs['Roughness'].default_value = .6; me.materials.append(mg)
    light((-2, -2.5, 2.2), 26, .8, (1, .9, .72)); cam.data.lens = 60; cam.location = mid+Vector((.9*h, -3.9*h, .25*h)); cam.rotation_euler = (mid+Vector((.42*h, 0, .06*h))-cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.dof.use_dof = True; cam.data.dof.focus_distance = (mid-cam.location).length; cam.data.dof.aperture_fstop = 1.8*h; sc.render.resolution_x, sc.render.resolution_y = 1920, 1080
if MODE == 'plain': cam.rotation_euler = (mid-cam.location).to_track_quat('-Z', 'Y').to_euler()
sc.render.filepath = f'{OUT}/{MODE}.png'; bpy.ops.render.render(write_still=True)
