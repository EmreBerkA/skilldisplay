# Cinetic preview: the sleeping car, side on, lit by a real sky. Blender 5.3.1.
# blender -b --disable-autoexec --factory-startup -P car.py -- <assets> <out> <hdri id> <rot deg> <strength> [spp] [scale]
# 1 unit = 100 px of the film. The car is 27 units long, its rails at z = 0.
import bpy, sys, math, random
from mathutils import Vector
a = sys.argv[sys.argv.index('--')+1:]; A, OUT, HD, ROT, ST = a[0], a[1], a[2], float(a[3]), float(a[4]); SPP = int(a[5]) if len(a) > 5 else 32; SC = float(a[6]) if len(a) > 6 else 1
random.seed(1); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; c = sc.cycles; c.samples = SPP; c.use_denoising = True; c.device = 'CPU'; c.max_bounces = 5
sc.render.film_transparent = True; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.render.image_settings.color_mode = 'RGBA'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; n, l = w.node_tree.nodes, w.node_tree.links; e = n.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(f'{A}/{HD}/{HD}_8k.hdr'); tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, math.radians(ROT)); l.new(tc.outputs['Generated'], mp.inputs[0]); l.new(mp.outputs[0], e.inputs[0]); l.new(e.outputs[0], n['Background'].inputs[0]); n['Background'].inputs[1].default_value = ST
def mat(name, col, rough=.4, metal=0., coat=0., bump=0., noise=0.):
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .08; b.inputs['Base Color'].default_value = (*col, 1)
    if noise or bump:
        g = n.new('ShaderNodeNewGeometry'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.2, 1.2, .35); l.new(g.outputs['Position'], mp.inputs[0]); t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 2.2; t.inputs['Detail'].default_value = 9; l.new(mp.outputs[0], t.inputs['Vector'])
        r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[1].position = .72; r.color_ramp.elements[0].color = (*[v*(1-noise) for v in col], 1); r.color_ramp.elements[1].color = (*[min(1, v*(1+noise)) for v in col], 1); l.new(t.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs['Base Color'])
        if bump: bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .02; l.new(t.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    return m
blue = mat('blue', (.018, .045, .10), .30, 0, .7, .10, .18); roofm = mat('roof', (.10, .11, .12), .55, .2, 0, .3, .3); steel = mat('steel', (.05, .055, .06), .5, .5, 0, .2, .35); brass = mat('brass', (.75, .50, .17), .28, 1.); black = mat('blk', (.010, .011, .013), .75); wheel = mat('wheel', (.13, .125, .12), .45, .9, 0, .2, .3); tread = mat('tread', (.55, .55, .55), .25, 1.); rust = mat('rust', (.075, .045, .03), .8, 0, 0, .4, .4)
def box(x0, x1, y0, y1, z0, z1, m, b=.02):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0+x1)/2, (y0+y1)/2, (z0+z1)/2)); o = bpy.context.object; o.scale = (abs(x1-x0), y1-y0, z1-z0); bpy.ops.object.transform_apply(scale=True); o.data.materials.append(m)
    if b: q = o.modifiers.new('b', 'BEVEL'); q.width = b; q.segments = 3
    return o
def cyl(x, y, z, r, d, m, axis='Y', v=48, b=0):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, location=(x, y, z), rotation={'Y': (math.pi/2, 0, 0), 'X': (0, math.pi/2, 0), 'Z': (0, 0, 0)}[axis], vertices=v); o = bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_auto_smooth()
    if b: q = o.modifiers.new('b', 'BEVEL'); q.width = b; q.segments = 3
    return o
def section(prof, x0, x1, m, name):   # extrude a (y, z) profile along x
    v = [(x, y, z) for x in (x0, x1) for y, z in prof]; k = len(prof); f = [(i, (i+1) % k, k+(i+1) % k, k+i) for i in range(k)]+[tuple(range(k))[::-1], tuple(range(k, 2*k))]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); me.materials.append(m); bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.shade_auto_smooth(angle=.6); return o
L = 13.35                              # half length
def side(z):  # tumblehome: the wall leans in a little above and below the waist
    return -1.55+.10*((z-2.6)/1.7)**2*(1 if z > 2.6 else .5)
zs = [.95+i*(4.55-.95)/30 for i in range(31)]
prof = [(side(z), z) for z in zs]+[(1.6, 4.55), (1.6, .95)]
rf = [(side(4.55)-.05, 4.52)]+[(-1.45*math.cos(t)*1.03, 4.55+.72*math.sin(t)) for t in [i/24*math.pi for i in range(25)]]+[(1.5, 4.52)]
RM = None
def riv(x, y, z):      # one rivet mesh, shared
    global RM
    if RM is None: bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=6, radius=.0125, location=(0, 0, -50)); RM = bpy.context.object.data; RM.materials.append(blue)
    o = bpy.data.objects.new('r', RM); o.location = (x, y, z); sc.collection.objects.link(o)
def car(cx):
    section(prof, cx-L, cx+L, blue, 'body'); section(rf, cx-L-.05, cx+L+.05, roofm, 'roof')
    box(cx-L, cx+L, side(4.5)-.09, side(4.5)+.05, 4.44, 4.52, roofm, .015)                                  # gutter
    for z in (1.22, 4.16): box(cx-L, cx+L, side(z)-.028, side(z)+.02, z-.022, z+.022, brass, .008)          # two lining bands
    for x in [cx-L+2.2+i*(2*L-4.4)/8 for i in range(9)]:                                                    # plate seams and their rivets
        section([(side(z)-.006, z) for z in zs]+[(side(4.55)+.02, 4.55), (side(.95)+.02, .95)], x-.045, x+.045, blue, 'strip')
        for i in range(27):
            z = 1.06+i*.13
            for d in (-.026, .026): riv(x+d, side(z)-.007, z)
    for s in (-1, 1):                                                                                       # doors
        dx = cx+s*(L-1.15)
        for x in (dx-.46, dx+.46): section([(side(z)-.004, z) for z in zs[2:27]]+[(side(3.9)+.03, 3.9), (side(1.3)+.03, 1.3)], x-.018, x+.018, black, 'gap')
        box(dx-.46, dx+.46, side(4)-.004, side(4)+.03, 4.02, 4.05, black, 0); box(dx-.62, dx+.62, side(1)-.16, side(1), .90, .97, steel)
        box(dx-.27, dx+.27, side(3.2)-.010, side(3.2)+.05, 2.75, 3.72, brass, .05); box(dx-.225, dx+.225, side(3.2)-.016, side(3.2)+.05, 2.80, 3.67, black, .04)
        cyl(dx-.36*s, side(2.4)-.045, 2.42, .035, .06, brass); box(dx-.36*s-.10, dx-.36*s+.02, side(2.4)-.075, side(2.4)-.05, 2.405, 2.435, brass, .01)
        for hx in (dx-.60, dx+.60): cyl(hx, side(2.5)-.06, 2.3, .020, 1.7, brass, 'Z', 16)
    for i in range(7): x = cx-L+2.6+i*(2*L-5.2)/6; box(x-.32, x+.32, -.55, .1, 5.18, 5.34, roofm, .05); [box(x-.28, x+.28, -.565, -.55, 5.205+k*.035, 5.22+k*.035, black, 0) for k in range(3)]
    box(cx-L+.2, cx+L-.2, -1.25, 1.2, .72, .96, steel)                                                      # frame and gear below
    for x0, x1, z0, m in ((-4.6, -3.0, .18, steel), (-2.7, -1.9, .30, black), (-1.4, 1.1, .16, steel), (1.5, 2.2, .26, black), (2.6, 4.7, .20, steel)): box(cx+x0, cx+x1, -1.12, .4, z0, .76, m, .04)
    for x in (-4.4, -3.8, -3.2, -1.0, -.3, .4, 3.0, 3.6, 4.2): box(cx+x-.012, cx+x+.012, -1.135, -1.11, .24, .70, black, 0)
    for x in (-3.9, .0, 3.7): cyl(cx+x, -1.14, .48, .05, .05, brass, 'Y', 24)
    for z in (.62, .55): cyl(cx, -1.2, z, .022, 9.6, black, 'X', 12)
    for s in (-1, 1): bogie(cx+s*(L-3.6)); cyl(cx+s*(L+.10), -1.05, .95, .05, .42, steel, 'X', 24); cyl(cx+s*(L+.28), -1.05, .95, .20, .05, tread, 'X', 40)
def bogie(x):
    for s in (-1, 1):
        if WH: cyl(x+s*1.02, -.98, .46, .46, .13, wheel, 'Y', 72, .015); cyl(x+s*1.02, -1.055, .46, .385, .02, black, 'Y', 72); cyl(x+s*1.02, -1.07, .46, .33, .03, wheel, 'Y', 72, .01)
        box(x+s*1.02-.17, x+s*1.02+.17, -1.32, -1.08, .32, .62, steel, .04); cyl(x+s*1.02, -1.33, .47, .085, .05, rust, 'Y', 24, .012)
        for k in range(6): bpy.ops.mesh.primitive_torus_add(major_radius=.10, minor_radius=.022, location=(x+s*.42, -1.22, .40+k*.062), major_segments=24, minor_segments=8); bpy.context.object.data.materials.append(black)
    box(x-1.28, x+1.28, -1.30, -1.12, .60, .74, steel, .03); box(x-.62, x+.62, -1.30, -1.12, .30, .42, steel, .03); box(x-.12, x+.12, -1.31, -1.1, .36, .72, steel, .02)
WH = True
car(0); G = 2*L+.95
for s in (-1, 1):
    car(s*G)
    for k in range(9): x = s*(L+.12+k*.088); box(x-.03, x+.03, -.95, .95, 1.0, 4.35, black, .02)
d = bpy.data.lights.new('k', 'AREA'); d.size = 14; d.size_y = 2; d.shape = 'RECTANGLE'; d.energy = 260*ST; o = bpy.data.objects.new('k', d); o.location = (-4, -9, 9); o.rotation_euler = (Vector((0, 0, 2.5))-o.location).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
W, H = 34, 5.7; d = bpy.data.cameras.new('c'); d.type = 'ORTHO'; d.ortho_scale = W; o = bpy.data.objects.new('c', d); sc.collection.objects.link(o); o.location = (0, -30, H/2-.05); o.rotation_euler = (math.pi/2, 0, 0); sc.camera = o
sc.render.resolution_x = int(W*100*SC); sc.render.resolution_y = int(H*100*SC); sc.render.filepath = f'{OUT}/car_{HD}.png'; bpy.ops.render.render(write_still=True)
