# The front page on the breakfast table. blender ... -P newsscene.py -- <assets> <page.png> <out.png> [spp] [scale]
import bpy, sys, math, glob
from mathutils import Vector
a = sys.argv[sys.argv.index('--')+1:]; A, PG, OUT = a[:3]; SPP = int(a[3]); SC = float(a[4])
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; c = sc.cycles; c.samples = SPP; c.use_denoising = True; c.device = 'CPU'; c.max_bounces = 6; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .5
def mat(n, col=(.8, .8, .8), r=.5, coat=0): m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = r; b.inputs['Coat Weight'].default_value = coat; return m
def tex(m, p, sock, s=1, data=False, nor=False):
    n, l = m.node_tree.nodes, m.node_tree.links; t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(p); tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (s, s, 1); l.new(tc.outputs['UV'], mp.inputs[0]); l.new(mp.outputs[0], t.inputs[0])
    if data: t.image.colorspace_settings.name = 'Non-Color'
    if nor: q = n.new('ShaderNodeNormalMap'); l.new(t.outputs[0], q.inputs[1]); l.new(q.outputs[0], n['Principled BSDF'].inputs['Normal'])
    else: l.new(t.outputs[0], n['Principled BSDF'].inputs[sock])
def grid(w, h, m, sx=1, sy=1): bpy.ops.mesh.primitive_grid_add(x_subdivisions=sx, y_subdivisions=sy, size=1); o = bpy.context.object; o.scale = (w, h, 1); bpy.ops.object.transform_apply(scale=True); o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
wd = mat('wood'); g = lambda k: glob.glob(f'{A}/wood_table_001/*{k}*')[0]; tex(wd, g('diff'), 'Base Color', 2.4); tex(wd, g('rough'), 'Roughness', 2.4, True); tex(wd, g('nor_gl'), 0, 2.4, True, True); grid(140, 140, wd)
W, H = 34, 34*3400/2600; pm = mat('page', r=.9); tex(pm, PG, 'Base Color') if PG != 'TOOTH' else None; under = mat('u', (.62, .60, .54), .9)
for k in range(4):
    o = grid(W, H, pm if k == 3 else under, 60, 80); o.location = (k*.12-.2, -.1*k, .10+k*.09); o.rotation_euler[2] = math.radians(3.5+[-1.0, .6, -.5, 0][k])
    for v in o.data.vertices: u, w = v.co.x/(W/2), v.co.y/(H/2); v.co.z += .55*math.exp(-(u/.05)**2)*.35+.07*math.sin(u*5+w*2+k)+.05*math.sin(w*7-u*3)+(1.1*max(0, u+(-w)-1.35)**1.5)*(k == 3)
b = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=glob.glob(f'{A}/pot_enamel_01/*.gltf')[0]); nn = set(bpy.data.objects)-b; e = bpy.data.objects.new('pot', None); sc.collection.objects.link(e); [setattr(o, 'parent', e) for o in nn if o.parent is None]; e.scale = (62,)*3; e.location = (-26.5, 15, 0); e.rotation_euler = (0, 0, 2.2)
def lathe(prof, m, loc, n=96):
    V = [(r*math.cos(2*math.pi*k/n), r*math.sin(2*math.pi*k/n), z) for r, z in prof for k in range(n)]; Fc = [(i*n+k, i*n+(k+1) % n, (i+1)*n+(k+1) % n, (i+1)*n+k) for i in range(len(prof)-1) for k in range(n)]; me = bpy.data.meshes.new('l'); me.from_pydata(V, [], Fc); me.polygons.foreach_set('use_smooth', [True]*len(Fc)); o = bpy.data.objects.new('l', me); o.location = loc; sc.collection.objects.link(o); me.materials.append(m); return o
glass = mat('glass', (1, 1, 1), 0); glass.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = 1; glass.node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value = 1.46; water = mat('water', (1, 1, 1), 0); water.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = 1; water.node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value = 1.33
X, Y = 23.5, 8.5; lathe([(.01, 0), (3.2, 0), (3.45, .3), (3.8, 9.5), (3.62, 9.5), (3.25, .8), (.01, .7)], glass, (X, Y, .02)); lathe([(.01, .72), (3.22, .82), (3.5, 6.4), (.01, 6.4)], water, (X, Y, .03))
tm = mat('tooth', (.93, .90, .82), .22, .5); tm.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value = .4
def tooth(loc, s, rot):       # crown with four cusps, two short roots
    mb = bpy.data.metaballs.new('t'); mb.resolution = mb.render_resolution = .07; mb.threshold = .6; o = bpy.data.objects.new('t', mb); sc.collection.objects.link(o)
    def ball(x, y, z, r, st=2): e_ = mb.elements.new(); e_.co = (x, y, z); e_.radius = r; e_.stiffness = st
    for sx in (-1, 1):
        for sy in (-1, 1): ball(sx*.36, sy*.26, .62, .56); ball(sx*.34, sy*.24, .22, .60)
        for k in range(7): t = k/6; ball(sx*(.36+.10*math.sin(t*3)), 0, -.08-t*1.05, .47*(1-.55*t))
    bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); me.materials.clear(); me.materials.append(tm)
    o = bpy.data.objects.new('t', me); o.location = loc; o.scale = (s,)*3; o.rotation_euler = rot; sc.collection.objects.link(o); return o
tooth((X+.3, Y-.4, 1.45), .95, (math.radians(78), 0, .7))
if PG == 'TOOTH':             # the picture on the page itself
    [bpy.data.objects.remove(o) for o in list(bpy.data.objects)]; bk = mat('bk', (.10, .10, .11), .8); q = grid(200, 200, bk); tooth((0, 0, 1.52), 1.18, (math.radians(5), 0, .42)).name = 'T'; L = (-6, -5, 7)
    d = bpy.data.lights.new('k', 'AREA'); d.size = 3; d.energy = 900; o = bpy.data.objects.new('k', d); o.location = L; o.rotation_euler = (Vector((0, 0, 1.4))-o.location).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o); d = bpy.data.cameras.new('C'); d.lens = 85; o = bpy.data.objects.new('C', d); o.location = (0, -12, 4); o.rotation_euler = (Vector((0, 0, 1.45))-o.location).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o); sc.camera = o; sc.render.resolution_x, sc.render.resolution_y = 1230, 900
else:
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.72, .83, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .38
    d = bpy.data.lights.new('k', 'AREA'); d.size = 9; d.energy = 52000; d.color = (1, .90, .74); o = bpy.data.objects.new('k', d); o.location = (-52, 40, 34); o.rotation_euler = (-o.location).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
    d = bpy.data.cameras.new('C'); d.lens = 50; o = bpy.data.objects.new('C', d); o.location = (1.5, -22, 50); o.rotation_euler = (Vector((.6, 8.0, 0))-o.location).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o); sc.camera = o; d.dof.use_dof = True; d.dof.focus_distance = 56; d.dof.aperture_fstop = 2.0
    sc.render.resolution_x, sc.render.resolution_y = int(2400*SC), int(1350*SC)
sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = OUT; bpy.ops.render.render(write_still=True)
