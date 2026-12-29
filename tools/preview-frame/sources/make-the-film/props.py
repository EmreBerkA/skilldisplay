"""The things on the table, from straight above: a needle, a crown, a reel of thread, the wood. Our own models.
blender -b --disable-autoexec --factory-startup -P props.py -- <assets> <out> <needle|crown|table> <samples> <width px>"""
import bpy, sys, math, glob, random
from mathutils import Vector, noise
a = sys.argv[sys.argv.index('--')+1:]; A, OUT, W, SPP, PX = a[0], a[1], a[2], int(a[3]), int(a[4]); random.seed(3)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; c = sc.cycles; c.samples = SPP; c.use_denoising = True; c.device = 'CPU'; c.max_bounces = 4
sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.color_mode = 'RGBA'
w = bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.20, .15, .11, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
def mat(name, col, rough, **k):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough
    for q, v in k.items(): b.inputs[q.replace('_', ' ')].default_value = v
    return m
def bump(m, scale, st, dist=.01):
    n, l = m.node_tree.nodes, m.node_tree.links; t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 9; b = n.new('ShaderNodeBump'); b.inputs['Strength'].default_value = st; b.inputs['Distance'].default_value = dist; tc = n.new('ShaderNodeTexCoord'); l.new(tc.outputs['Object'], t.inputs['Vector']); l.new(t.outputs[0], b.inputs['Height']); l.new(b.outputs[0], n['Principled BSDF'].inputs['Normal'])
def add(name, v, f, m, sm=True):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update(); me.materials.append(m); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    if sm: me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
    return o
def area(loc, tgt, size, p, col):
    d = bpy.data.lights.new('L', 'AREA'); d.size = size; d.energy = p; d.color = col; o = bpy.data.objects.new('L', d); o.location = loc; o.rotation_euler = (Vector(tgt)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; sc.collection.objects.link(o)
def cam(width, ratio, h=30):
    d = bpy.data.cameras.new('C'); d.lens = 36*h/width; o = bpy.data.objects.new('C', d); o.location = (0, 0, h); sc.collection.objects.link(o); sc.camera = o; sc.render.resolution_x = PX; sc.render.resolution_y = round(PX*ratio)
def catcher(): bpy.ops.mesh.primitive_plane_add(size=80); o = bpy.context.object; o.is_shadow_catcher = True; sc.render.film_transparent = True
area((-9, 7, 10), (0, 0, 0), 1.6, 1900, (1, .74, .42)); area((8, -9, 14), (0, 0, 0), 7, 420, (.62, .72, 1))      # the candle, and a little of the night
if W == 'needle':        # 10 long, point to the left; lies on nothing, the film puts it down
    st = mat('steel', (.78, .77, .75), .16, Metallic=1.); bump(st, 30, .05); v, f = [], []; N, M = 160, 40
    for i in range(N+1):
        t = i/N; x = -5+10*t; r = .105*min(1, (t/.22))**.62+.0015; flat = 1-.45*max(0, (t-.80)/.2); wide = 1+.75*math.exp(-((t-.915)/.06)**2)
        if t > .97: k = math.sqrt(max(0, 1-((t-.97)/.03)**2)); r *= k
        for j in range(M): q = 2*math.pi*j/M; v.append((x, r*wide*math.cos(q), r*flat*math.sin(q)+.3))
    for i in range(N):
        for j in range(M): k = (j+1) % M; f.append((i*M+j, i*M+k, (i+1)*M+k, (i+1)*M+j))
    o = add('needle', v, f, st); bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(4.15, 0, .3)); h = bpy.context.object; h.scale = (.46, .075, 1); h.hide_render = True; bo = o.modifiers.new('b', 'BOOLEAN'); bo.object = h; bo.operation = 'DIFFERENCE'; bo.solver = 'EXACT'
    sc.render.film_transparent = True; cam(10.6, .12)
elif W == 'crown':       # lies on its side
    g = mat('gold', (.92, .58, .18), .24, Metallic=1.); bump(g, 14, .22, .02); red = mat('ruby', (.35, .005, .012), .06, Coat_Weight=1.); blu = mat('saph', (.01, .035, .22), .06, Coat_Weight=1.); pearl = mat('pearl', (.88, .84, .76), .2, Coat_Weight=.6); vel = mat('velvet', (.10, .008, .012), .95, Sheen_Weight=.8)
    R = 3.; H = 1.35; S_ = []; e = bpy.data.objects.new('crown', None); sc.collection.objects.link(e); M = 256
    def band(z0, z1, r0, r1, th, m):
        v, f = [], []
        for r, z in ((r0, z0), (r1, z1), (r1+th, z1), (r0+th, z0)):
            for j in range(M): q = 2*math.pi*j/M; v.append((r*math.cos(q), r*math.sin(q), z))
        for i in range(4):
            for j in range(M): k = (j+1) % M; f.append((i*M+j, i*M+k, ((i+1) % 4)*M+k, ((i+1) % 4)*M+j))
        return add('band', v, f, m, False)
    S_ += [band(0, H, R, R*1.04, .11, g), band(-.08, .12, R-.02, R-.02, .22, g), band(H-.12, H+.06, R*1.035, R*1.04, .22, g), band(.1, H*1.5, R*.97, R*.80, .02, vel)]
    def ball(p, r, m, s=(1, 1, 1)): bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, radius=r, location=p); o = bpy.context.object; o.scale = s; o.data.materials.append(m); bpy.ops.object.shade_smooth(); S_.append(o); return o
    def leaf(q, big):
        import mathutils
        pts = ([(-.16, 0), (-.14, .5), (-.62, .55), (-.82, .95), (-.60, 1.28), (-.30, 1.10), (-.30, 1.55), (0, 2.25), (.30, 1.55), (.30, 1.10), (.60, 1.28), (.82, .95), (.62, .55), (.14, .5), (.16, 0)] if big else [(-.12, 0), (-.10, .45), (0, .95), (.10, .45), (.12, 0)]); cu = bpy.data.curves.new('l', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = .05; cu.bevel_depth = .035; cu.bevel_resolution = 3; sp = cu.splines.new('BEZIER' if False else 'NURBS'); sp.points.add(len(pts)-1); sp.use_cyclic_u = True; sp.order_u = 3
        for p, (x, y) in zip(sp.points, pts): p.co = (x, y, 0, 1)
        o = bpy.data.objects.new('l', cu); sc.collection.objects.link(o); cu.materials.append(g); r = R*1.04+.09; o.location = (r*math.cos(q), r*math.sin(q), H-.02); o.rotation_euler = (math.pi/2-.10, 0, q+math.pi/2); S_.append(o)
        if not big: ball((r*1.03*math.cos(q), r*1.03*math.sin(q), H+1.0), .17, pearl)
        else: ball(((r+.10)*math.cos(q), (r+.10)*math.sin(q), H+.92), .20, red, (.6, .6, 1.2))
    for k in range(16): leaf(2*math.pi*k/16, k % 2 == 0)
    for k in range(16): q = 2*math.pi*k/16; r = R+.17; ball((r*math.cos(q), r*math.sin(q), H*.52), .30 if k % 2 == 0 else .19, (red if k % 4 == 0 else blu) if k % 2 == 0 else pearl, (1, 1, 1.25 if k % 2 == 0 else 1))
    for o in S_: o.parent = e
    e.rotation_euler = (math.radians(68), 0, math.radians(160)); bpy.context.view_layer.update(); zmin = min((o.matrix_world@Vector(b)).z for o in S_ for b in o.bound_box); e.location.z = -zmin; e.location.y = 1.9; catcher(); cam(15.5, 1.)
else:                    # the table, with the reel of red thread
    m = mat('wood', (.2, .1, .05), .5); n, l = m.node_tree.nodes, m.node_tree.links; g = n.new('ShaderNodeNewGeometry'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.085,)*3; l.new(g.outputs['Position'], mp.inputs[0]); t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(glob.glob(f'{A}/dark_wooden_planks/*diff*')[0]); l.new(mp.outputs[0], t.inputs[0]); h = n.new('ShaderNodeHueSaturation'); h.inputs['Value'].default_value = .55; l.new(t.outputs[0], h.inputs['Color']); l.new(h.outputs[0], n['Principled BSDF'].inputs['Base Color']); b = n.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .5; b.inputs['Distance'].default_value = .05; l.new(t.outputs[0], b.inputs['Height']); l.new(b.outputs[0], n['Principled BSDF'].inputs['Normal'])
    bpy.ops.mesh.primitive_plane_add(size=90); bpy.context.object.data.materials.append(m); n['Principled BSDF'].inputs['Roughness'].default_value = .85; cam(38.4, .5625, 60)
sc.render.filepath = f'{OUT}/{W}.png'; bpy.ops.render.render(write_still=True)
