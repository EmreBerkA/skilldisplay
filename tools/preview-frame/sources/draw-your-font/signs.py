# Draw Your Font preview: the new font out in the world. blender -b --disable-autoexec --factory-startup -P signs.py -- <assets> <font.ttf> <out dir> <gantry|stop> [spp] [scale]
import bpy, sys, math, random, glob
from mathutils import Vector
a = sys.argv[sys.argv.index('--')+1:]; A, FT, OUT, WHAT = a[:4]; SPP = int(a[4]); SC = float(a[5]); random.seed(3)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; c = sc.cycles; c.samples = SPP; c.use_denoising = True; c.device = 'CPU'; c.max_bounces = 6
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .35
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; n, l = w.node_tree.nodes, w.node_tree.links; e = n.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(f'{A}/autumn_road/autumn_road_8k.hdr'); l.new(e.outputs[0], n['Background'].inputs[0])
TH = math.radians((.5-.147)*360); root = bpy.data.objects.new('root', None); sc.collection.objects.link(root); root.rotation_euler = (0, 0, TH-math.pi/2)       # local: x right, y along the road, z up, the eye at 0
def mat(name, col, r=.45, m=0., dirt=0., coat=0.):
    q = bpy.data.materials.new(name); q.use_nodes = True; n, l = q.node_tree.nodes, q.node_tree.links; b = n['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = m; b.inputs['Coat Weight'].default_value = coat
    if dirt:
        g = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.3, 1.3, .35); l.new(g.outputs['Object'], mp.inputs[0]); t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 1.7; t.inputs['Detail'].default_value = 10; t.inputs['Roughness'].default_value = .65; l.new(mp.outputs[0], t.inputs['Vector']); rr = n.new('ShaderNodeValToRGB'); rr.color_ramp.elements[0].position = .34; rr.color_ramp.elements[1].position = .62; rr.color_ramp.elements[0].color = (*[v*(1-dirt)+.03*dirt for v in col], 1); rr.color_ramp.elements[1].color = (*col, 1); l.new(t.outputs[0], rr.inputs[0]); l.new(rr.outputs[0], b.inputs['Base Color'])
    return q
def add(o): o.parent = root; return o
def box(x0, x1, y0, y1, z0, z1, m, bev=.01, rnd=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0+x1)/2, (y0+y1)/2, (z0+z1)/2)); o = bpy.context.object; o.scale = (x1-x0, y1-y0, z1-z0); bpy.ops.object.transform_apply(scale=True); o.data.materials.append(m)
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 3
    return add(o)
def cyl(p, q, r, m, v=20): p, q = Vector(p), Vector(q); d = q-p; bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d.length, location=(p+q)/2, vertices=v); o = bpy.context.object; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); o.data.materials.append(m); bpy.ops.object.shade_auto_smooth(); return add(o)
def poly(pts, y, m, th=.004):    # a flat shape facing the driver
    me = bpy.data.meshes.new('p'); me.from_pydata([(x, y, z) for x, z in pts], [], [tuple(range(len(pts)))]); o = bpy.data.objects.new('p', me); sc.collection.objects.link(o); me.materials.append(m); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = th; return add(o)
def rrect(x0, x1, z0, z1, r, k=10):
    P = []
    for cx, cz, a0 in ((x1-r, z1-r, 0), (x0+r, z1-r, 90), (x0+r, z0+r, 180), (x1-r, z0+r, 270)): P += [(cx+r*math.cos(math.radians(a0+90*i/k)), cz+r*math.sin(math.radians(a0+90*i/k))) for i in range(k+1)]
    return P
F = bpy.data.fonts.load(FT)
def text(s, x, y, z, size, m, al='LEFT', sp=1.0):
    t = bpy.data.curves.new('t', 'FONT'); t.body = s; t.font = F; t.size = size; t.align_x = al; t.space_character = sp; t.offset = size*.006; t.extrude = .002; o = bpy.data.objects.new('t', t); sc.collection.objects.link(o); o.location = (x, y, z); o.rotation_euler = (math.pi/2, 0, 0); t.materials.append(m); return add(o)
steel = mat('steel', (.42, .44, .45), .42, .85, .35); white = mat('white', (.90, .91, .90), .38, 0, .10); blue = mat('blue', (.006, .075, .30), .36, 0, .22, .3); red = mat('red', (.52, .012, .012), .34, 0, .16, .4); grey = mat('back', (.30, .31, .32), .5, .6)
d = bpy.data.cameras.new('C'); cam = bpy.data.objects.new('C', d); sc.collection.objects.link(cam); cam.parent = root; sc.camera = cam; d.clip_end = 900; d.dof.use_dof = True
def look(p, t, lens, foc, f): cam.location = p; cam.rotation_euler = (Vector(t)-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); d.lens = lens; d.dof.focus_distance = foc; d.dof.aperture_fstop = f
if WHAT == 'gantry':
    Y, X0, X1, GZ = 21, -.6, 14.4, -1.65; ZB = 4.1
    for x in (X0, X1):
        for dx in (0, .62): cyl((x+dx, Y, GZ-.3), (x+dx, Y, ZB+3.5), .13, steel, 28)
        for k in range(8): z = GZ+.4+k*1.0; cyl((x, Y, z), (x+.62, Y, z+1.0), .04, steel); 
        box(x-.35, x+.97, Y-.4, Y+.4, GZ-.2, GZ+.12, grey, .03)
    for z in (ZB+1.0, ZB+2.5):
        for yy in (Y-.05, Y+.65): cyl((X0-.2, yy, z), (X1+.8, yy, z), .085, steel, 24)
    N = 18
    for k in range(N):
        x, x2 = X0+.3+k*(X1-X0)/N, X0+.3+(k+1)*(X1-X0)/N
        for yy in (Y-.05, Y+.65): cyl((x, yy, ZB+1.0), (x2, yy, ZB+2.5) if k % 2 == 0 else (x2, yy, ZB+1.0), .035, steel); cyl((x2, yy, ZB+1.0), (x2, yy, ZB+2.5), .035, steel)
        cyl((x, Y-.05, ZB+2.5), (x2, Y+.65, ZB+2.5), .03, steel)
    sx0, sx1, z0, z1, y = 1.15, 12.6, ZB+.05, ZB+3.75, Y-.36
    box(sx0+.02, sx1-.02, y, y+.06, z0+.02, z1-.02, grey, .02); poly(rrect(sx0, sx1, z0, z1, .28), y-.004, white); poly(rrect(sx0+.09, sx1-.09, z0+.09, z1-.09, .22), y-.010, blue)
    for k in range(5): x = sx0+.9+k*(sx1-sx0-1.8)/4; box(x-.05, x+.05, y+.06, y+.32, z0+.1, z1-.1, steel)
    text('BEDTIME', sx0+.60, y-.018, ZB+2.18, 1.10, white); text('2 KM', sx1-.60, y-.018, ZB+2.18, 1.10, white, 'RIGHT'); text('ICE CREAM', sx0+.60, y-.018, ZB+.62, 1.10, white)
    ax, az, r = sx1-1.45, ZB+.50, .16; q = [(-.62, -.42), (.18, .38), (-.30, .38), (-.30, .70), (.74, .70), (.74, -.34), (.42, -.34), (.42, .14), (-.38, -.66)]; poly([(ax+u*1.12, az+.50+v*1.12) for u, v in q], y-.018, white)
    for x in (3.2, 6.9, 10.6): cyl((x, y+.1, z0+.05), (x, y-1.1, z0-.35), .028, steel); box(x-.32, x+.32, y-1.3, y-1.02, z0-.44, z0-.32, grey, .03)
    look((0, 0, 0), (6.75, 21, 4.75), 45, 21, 5.6)
else:
    Y = 2.5; X = .0; Z = .62; R = .46
    oc = lambda r: [(X+r*math.cos(math.radians(22.5+45*i)), Z+r*math.sin(math.radians(22.5+45*i))) for i in range(8)]
    cyl((X, Y+.05, -1.8), (X, Y+.05, Z+.40), .032, steel, 28); poly(oc(R*.995), Y+.004, grey, .008); poly(oc(R), Y, white, .003); poly(oc(R*.945), Y-.004, red, .002)
    for z in (Z+.27, Z-.27): cyl((X, Y-.008, z), (X, Y+.02, z), .012, steel); box(X-.055, X+.055, Y+.02, Y+.05, z-.02, z+.02, steel, .004)
    text('STOP', X, Y-.007, Z-.075, .196, white, 'CENTER', .93)
    look((-.16, .05, .42), (.30, 2.5, .56), 44, 2.47, 2.0)
sc.render.resolution_x = int(2400*SC); sc.render.resolution_y = int(1350*SC); sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = f'{OUT}/{WHAT}.png'; bpy.ops.render.render(write_still=True)
