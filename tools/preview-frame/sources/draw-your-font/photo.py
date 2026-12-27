# Draw Your Font preview: the sheet on the kitchen table, photographed from above. blender -b --disable-autoexec --factory-startup -P photo.py -- <assets> <sheet.png> <out.png> [spp] [scale]
import bpy, sys, math, random, glob
from mathutils import Vector
a = sys.argv[sys.argv.index('--')+1:]; A, SH, OUT = a[:3]; SPP = int(a[3]); SC = float(a[4]); random.seed(8)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; c = sc.cycles; c.samples = SPP; c.use_denoising = True; c.device = 'CPU'; c.max_bounces = 5
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .75
def mat(n, col=(.8, .8, .8), r=.5, coat=0):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = r; b.inputs['Coat Weight'].default_value = coat; return m
def tex(m, p, sock, s=(1, 1, 1), data=False, nor=False):
    n, l = m.node_tree.nodes, m.node_tree.links; t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(p); tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = s; l.new(tc.outputs['UV'], mp.inputs[0]); l.new(mp.outputs[0], t.inputs[0])
    if data: t.image.colorspace_settings.name = 'Non-Color'
    if nor: q = n.new('ShaderNodeNormalMap'); l.new(t.outputs[0], q.inputs[1]); l.new(q.outputs[0], n['Principled BSDF'].inputs['Normal'])
    else: l.new(t.outputs[0], n['Principled BSDF'].inputs[sock])
def plane(w, h, z, m, sub=0):
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=max(1, sub), y_subdivisions=max(1, sub), size=1, location=(0, 0, z)); o = bpy.context.object; o.scale = (w, h, 1); bpy.ops.object.transform_apply(scale=True); o.data.materials.append(m); return o
wd = mat('wood'); g = lambda k: glob.glob(f'{A}/wood_table_001/*{k}*')[0]; tex(wd, g('diff'), 'Base Color', (3, 2.2, 1)); tex(wd, g('rough'), 'Roughness', (3, 2.2, 1), True); tex(wd, g('nor_gl'), 0, (3, 2.2, 1), True, True); plane(90, 66, 0, wd)
pp = mat('paper', r=.85); tex(pp, SH, 'Base Color'); o = plane(28, 21, .06, pp, 60); o.rotation_euler[2] = math.radians(-1.6)
for v in o.data.vertices:      # a sheet that has been carried about: it lifts at the corners
    u, w = v.co.x/14, v.co.y/10.5; v.co.z += .55*max(0, abs(u)+abs(w)-1.55)**1.6+.05*math.sin(u*4+w*3)*abs(w)
bpy.ops.object.shade_smooth()
def crayon(x, y, rot, col, L=8.2, worn=.4):
    m, wr = mat('wax', col, .42, .2), mat('wrap', tuple(.75*v+.18 for v in col), .8); e = bpy.data.objects.new('c', None); sc.collection.objects.link(e); P = []
    def lathe(prof, mm):
        n = 40; V = [(px, r*math.cos(2*math.pi*k/n), r*math.sin(2*math.pi*k/n)) for px, r in prof for k in range(n)]; F = [(i*n+k, i*n+(k+1) % n, (i+1)*n+(k+1) % n, (i+1)*n+k) for i in range(len(prof)-1) for k in range(n)]; me = bpy.data.meshes.new('l'); me.from_pydata(V, [], F); ob = bpy.data.objects.new('l', me); sc.collection.objects.link(ob); me.materials.append(mm); me.polygons.foreach_set('use_smooth', [True]*len(F)); ob.parent = e
    lathe([(0, .001), (0, .40), (L-1.35, .40), (L-1.3, .34), (L-worn*.6, .17), (L-worn*.35, .12), (L-worn*.3, .001)], m); lathe([(.35, .405), (.36, .43), (L-1.7, .43), (L-1.69, .405)], wr); bk = mat('b', (.03, .03, .035), .7)
    for k in (.7, L-2.05): lathe([(k, .432), (k, .436), (k+.13, .436), (k+.13, .432)], bk)
    e.location = (x, y, .43); e.rotation_euler = (random.uniform(0, 6), 0, math.radians(rot))
crayon(-17.6, 4.5, -78, (.62, .03, .035), 7.6); crayon(15.4, -3.2, 71, (.02, .12, .50), 8.4); crayon(-9.5, -12.6, 6, (.01, .28, .10), 6.4, 1.0); crayon(2.2, 12.6, -5, (.36, .04, .33), 8.0); crayon(9.0, -12.9, 172, (.80, .19, .01), 7.2); crayon(16.6, 7.6, 100, (.95, .62, .03), 7.9)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.75, .85, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .42
d = bpy.data.lights.new('k', 'AREA'); d.size = 16; d.energy = 26000; d.color = (1, .93, .82); q = bpy.data.objects.new('k', d); q.location = (-34, 26, 34); q.rotation_euler = (-q.location).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(q)
d = bpy.data.cameras.new('C'); d.lens = 60; q = bpy.data.objects.new('C', d); q.location = (0, -1.5, 66); q.rotation_euler = (Vector((0, 0, 0))-q.location).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(q); sc.camera = q
sc.render.resolution_x = int(2880*SC); sc.render.resolution_y = int(1800*SC); sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = OUT; bpy.ops.render.render(write_still=True)
