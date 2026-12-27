# Northlight plate: a night train on a snow plain under the aurora. Run:
#   blender -b --disable-autoexec --factory-startup --python scene.py -- <assets dir> <out.png> [samples] [w] [h]
import bpy, bmesh, math, random, sys
from mathutils import Vector, noise

argv = sys.argv[sys.argv.index('--') + 1:]
A, OUT = argv[0], argv[1]
SAMPLES = int(argv[2]) if len(argv) > 2 else 96
W = int(argv[3]) if len(argv) > 3 else 2400
H = int(argv[4]) if len(argv) > 4 else 1350
random.seed(7)

sc = bpy.context.scene
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)
sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'
sc.cycles.samples = SAMPLES
sc.cycles.use_denoising = True
sc.cycles.max_bounces = 6
sc.cycles.transparent_max_bounces = 32
sc.render.resolution_x, sc.render.resolution_y = W, H
sc.render.film_transparent = False
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Medium High Contrast'
sc.view_settings.exposure = 0.0
sc.render.image_settings.file_format = 'PNG'
sc.render.image_settings.color_depth = '16'

def mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    return m, m.node_tree.nodes, m.node_tree.links

# --- world: the night sky (Poly Haven, CC0), dimmed
w = bpy.data.worlds.new('night'); sc.world = w; w.use_nodes = True
wn, wl = w.node_tree.nodes, w.node_tree.links
wn.clear()
tc = wn.new('ShaderNodeTexCoord'); mp = wn.new('ShaderNodeMapping')
mp.inputs['Rotation'].default_value[2] = math.radians(275)
env = wn.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(f'{A}/kloppenheim_02_puresky_8k.hdr')
bg = wn.new('ShaderNodeBackground'); bg.inputs['Strength'].default_value = 0.1
out = wn.new('ShaderNodeOutputWorld')
wl.new(tc.outputs['Generated'], mp.inputs['Vector']); wl.new(mp.outputs['Vector'], env.inputs['Vector'])
wl.new(env.outputs['Color'], bg.inputs['Color']); wl.new(bg.outputs['Background'], out.inputs['Surface'])

# --- ground: a wide snow plain with soft drifts
def grid(name, sx, sy, nx, ny, fz):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=nx, y_segments=ny, size=1)
    for v in bm.verts:
        v.co.x *= sx; v.co.y *= sy; v.co.z = fz(v.co.x, v.co.y)
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob)
    for p in me.polygons: p.use_smooth = True
    return ob

def drift(x, y):
    d = max(0.0, y + 40) / 400.0
    near = max(0.0, 1.0 - max(0.0, y + 200) / 260.0)
    rip = noise.noise(Vector((x / 9.0, y / 3.0, 5.5))) * 0.22 * (0.3 + near)
    return (noise.noise(Vector((x / 60, y / 60, 0.3))) * 1.6 + noise.noise(Vector((x / 14, y / 14, 2.1))) * 0.45) * (0.4 + d) + rip
ground = grid('ground', 1400, 900, 700, 560, drift)
ground.location.y = 700

sm, n, l = mat('snow')
bsdf = n['Principled BSDF']
uv = n.new('ShaderNodeTexCoord'); mpp = n.new('ShaderNodeMapping'); mpp.inputs['Scale'].default_value = (0.45, 0.45, 0.45)
l.new(uv.outputs['Object'], mpp.inputs['Vector'])
def tex(fn, cs):
    t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{A}/{fn}'); t.image.colorspace_settings.name = cs
    l.new(mpp.outputs['Vector'], t.inputs['Vector']); return t
td = tex('snow_02_diff_2k.jpg', 'sRGB'); tn = tex('snow_02_nor_gl_2k.jpg', 'Non-Color'); tr = tex('snow_02_rough_2k.jpg', 'Non-Color')
nm = n.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = 0.8
l.new(tn.outputs['Color'], nm.inputs['Color']); l.new(nm.outputs['Normal'], bsdf.inputs['Normal'])
l.new(td.outputs['Color'], bsdf.inputs['Base Color']); l.new(tr.outputs['Color'], bsdf.inputs['Roughness'])
bsdf.inputs['Subsurface Weight'].default_value = 0.15
bsdf.inputs['Subsurface Radius'].default_value = (0.4, 0.6, 0.9)
bsdf.inputs['Specular IOR Level'].default_value = 0.6
ground.data.materials.append(sm)

# --- mountains: three ranges, snow on the gentle slopes, dark rock on the steep
def ridged(x, y, seed):
    h, a, f = 0.0, 1.0, 1.0
    for o in range(7):
        r = 1.0 - abs(noise.noise(Vector((x * f, y * f, seed + o * 3.7))))
        h += r * r * a
        a *= 0.5; f *= 2.03
    return h

def ridge(name, dist, height, seed, width=3600, n_x=1100, depth=160, n_y=70):
    def f(x, y):
        t = (y + depth) / (2 * depth)
        env = math.sin(min(1.0, max(0.0, t)) * math.pi * 0.5) ** 0.7
        big = noise.noise(Vector((x / 900 + seed, seed, 0))) * 0.5 + 0.6
        h = ridged(x / 260, y / 260, seed) * 0.55 * height * big
        return max(0.0, h * env) - 8
    ob = grid(name, width, depth, n_x, n_y, f)
    ob.location = (0, dist, 0)
    return ob
rm, n, l = mat('rock_snow')
b = n['Principled BSDF']
geo = n.new('ShaderNodeNewGeometry'); sep = n.new('ShaderNodeSeparateXYZ'); l.new(geo.outputs['Normal'], sep.inputs['Vector'])
nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 0.05; nz.inputs['Detail'].default_value = 12
mx = n.new('ShaderNodeMath'); mx.operation = 'ADD'; l.new(sep.outputs['Z'], mx.inputs[0]); l.new(nz.outputs['Fac'], mx.inputs[1]); mx.inputs[1].default_value = 0
mx2 = n.new('ShaderNodeMath'); mx2.operation = 'MULTIPLY_ADD'; mx2.inputs[1].default_value = 0.35; mx2.inputs[2].default_value = -0.18
l.new(nz.outputs['Fac'], mx2.inputs[0])
add = n.new('ShaderNodeMath'); add.operation = 'ADD'; l.new(sep.outputs['Z'], add.inputs[0]); l.new(mx2.outputs['Value'], add.inputs[1])
ramp = n.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].position = 0.42; ramp.color_ramp.elements[1].position = 0.52
ramp.color_ramp.elements[0].color = (0.018, 0.02, 0.026, 1); ramp.color_ramp.elements[1].color = (0.78, 0.82, 0.88, 1)
l.new(add.outputs['Value'], ramp.inputs['Fac']); l.new(ramp.outputs['Color'], b.inputs['Base Color'])
b.inputs['Roughness'].default_value = 0.8
for name, dist, hgt, seed in [('range_far', 3400, 520, 1.3), ('range_mid', 2300, 300, 4.1), ('range_near', 1500, 120, 7.7)]:
    ridge(name, dist, hgt, seed).data.materials.append(rm)

# --- the railway: a low embankment and a train of six cars with lit windows
TRAIN_Y = 330
emb = grid('embankment', 1400, 6, 400, 6, lambda x, y: 1.4 * math.cos(min(1, abs(y) / 6) * math.pi / 2) + noise.noise(Vector((x / 30, y, 0))) * 0.15)
emb.location = (0, TRAIN_Y, 0); emb.data.materials.append(sm)

body, n, l = mat('train_body'); bb = n['Principled BSDF']
bb.inputs['Base Color'].default_value = (0.012, 0.013, 0.016, 1); bb.inputs['Metallic'].default_value = 0.6; bb.inputs['Roughness'].default_value = 0.35
win, n, l = mat('window'); n.remove(n['Principled BSDF'])
em = n.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (1.0, 0.58, 0.24, 1); em.inputs['Strength'].default_value = 14
l.new(em.outputs['Emission'], n['Material Output'].inputs['Surface'])
head, n, l = mat('headlamp'); n.remove(n['Principled BSDF'])
em2 = n.new('ShaderNodeEmission'); em2.inputs['Color'].default_value = (1.0, 0.92, 0.8, 1); em2.inputs['Strength'].default_value = 60
l.new(em2.outputs['Emission'], n['Material Output'].inputs['Surface'])

def box(name, loc, size, m):
    bpy.ops.mesh.primitive_cube_add(location=loc); ob = bpy.context.active_object; ob.name = name
    ob.scale = (size[0] / 2, size[1] / 2, size[2] / 2); ob.data.materials.append(m); return ob
X0 = -60
CAR, GAP = 22.0, 1.2
for c in range(5):
    cx = X0 - c * (CAR + GAP)
    box(f'car{c}', (cx, TRAIN_Y, 1.4 + 2.2), (CAR, 3.0, 4.0), body)
    if c == 0:
        box('lamp', (cx + CAR / 2 + 0.05, TRAIN_Y - 0.9, 2.4), (0.1, 0.5, 0.35), head)
        continue
    for k in range(9):
        wx = cx - CAR / 2 + 2.0 + k * 2.2
        if random.random() < 0.12:
            continue
        box(f'w{c}_{k}', (wx, TRAIN_Y - 1.52, 4.1), (1.3, 0.05, 0.9), win)
    lt = bpy.data.lights.new(f'carlight{c}', 'AREA'); lt.energy = 2600; lt.color = (1.0, 0.6, 0.3); lt.size = 18; lt.shape = 'RECTANGLE'; lt.size_y = 1.2
    lo = bpy.data.objects.new(f'carlight{c}', lt); sc.collection.objects.link(lo)
    lo.location = (cx, TRAIN_Y - 1.7, 4.1); lo.rotation_euler = (math.radians(90 + 25), 0, 0)
spot = bpy.data.lights.new('beam', 'SPOT'); spot.energy = 90000; spot.spot_size = math.radians(22); spot.spot_blend = 0.6; spot.color = (1, 0.92, 0.8)
so = bpy.data.objects.new('beam', spot); sc.collection.objects.link(so)
so.location = (X0 + CAR / 2 + 0.3, TRAIN_Y - 0.9, 2.4); so.rotation_euler = (math.radians(92), 0, math.radians(-90))

# --- the aurora: curtains of light, folded, bright at the lower edge, fading up into violet
au, n, l = mat('aurora'); n.remove(n['Principled BSDF'])
tco = n.new('ShaderNodeTexCoord')
sepu = n.new('ShaderNodeSeparateXYZ'); l.new(tco.outputs['UV'], sepu.inputs['Vector'])
# vertical rays: a wave texture along u, distorted
wave = n.new('ShaderNodeTexWave'); wave.wave_type = 'BANDS'; wave.bands_direction = 'X'
wave.inputs['Scale'].default_value = 48; wave.inputs['Distortion'].default_value = 7; wave.inputs['Detail'].default_value = 8; wave.inputs['Detail Scale'].default_value = 2.0
mapr = n.new('ShaderNodeMapping'); mapr.inputs['Scale'].default_value = (1, 0.05, 1)
l.new(tco.outputs['UV'], mapr.inputs['Vector']); l.new(mapr.outputs['Vector'], wave.inputs['Vector'])
rays = n.new('ShaderNodeMath'); rays.operation = 'POWER'; rays.inputs[1].default_value = 1.8; l.new(wave.outputs['Fac'], rays.inputs[0])
rn = n.new('ShaderNodeTexNoise'); rn.inputs['Scale'].default_value = 1.0; rn.inputs['Detail'].default_value = 2
rmap = n.new('ShaderNodeMapping'); rmap.inputs['Scale'].default_value = (420, 1.5, 1)
l.new(tco.outputs['UV'], rmap.inputs['Vector']); l.new(rmap.outputs['Vector'], rn.inputs['Vector'])
rr = n.new('ShaderNodeMapRange'); rr.inputs['From Min'].default_value = 0.3; rr.inputs['From Max'].default_value = 0.75; rr.inputs['To Min'].default_value = 0.15
l.new(rn.outputs['Fac'], rr.inputs['Value'])
rays2 = n.new('ShaderNodeMath'); rays2.operation = 'MULTIPLY'
# height profile: sharp lower edge, long fade up
fl = n.new('ShaderNodeFloatCurve')
c = fl.mapping.curves[0]; c.points[0].location = (0, 0); c.points[1].location = (1, 0)
for x, y in [(0.04, 1.0), (0.18, 0.55), (0.5, 0.18), (0.8, 0.04)]:
    c.points.new(x, y)
fl.mapping.update()
l.new(sepu.outputs['Y'], fl.inputs['Value'])
# along the curtain: patches brighter and dimmer
nzz = n.new('ShaderNodeTexNoise'); nzz.inputs['Scale'].default_value = 3.0; nzz.inputs['Detail'].default_value = 3
l.new(tco.outputs['UV'], nzz.inputs['Vector'])
pat = n.new('ShaderNodeMapRange'); pat.inputs['From Min'].default_value = 0.3; pat.inputs['From Max'].default_value = 0.68; pat.inputs['To Min'].default_value = 0.12
l.new(nzz.outputs['Fac'], pat.inputs['Value'])
l.new(rays.outputs['Value'], rays2.inputs[0]); l.new(rr.outputs['Result'], rays2.inputs[1])
m1 = n.new('ShaderNodeMath'); m1.operation = 'MULTIPLY'; l.new(rays2.outputs['Value'], m1.inputs[0]); l.new(fl.outputs['Value'], m1.inputs[1])
m2 = n.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; l.new(m1.outputs['Value'], m2.inputs[0]); l.new(pat.outputs['Result'], m2.inputs[1])
colr = n.new('ShaderNodeValToRGB'); e = colr.color_ramp.elements
e[0].position = 0.0; e[0].color = (0.6, 0.3, 0.5, 1)
e.new(0.025).color = (0.12, 1.0, 0.5, 1)
e[1].position = 1.0; e[1].color = (0.45, 0.12, 0.65, 1)
e.new(0.35).color = (0.05, 0.85, 0.6, 1)
l.new(sepu.outputs['Y'], colr.inputs['Fac'])
ems = n.new('ShaderNodeEmission'); l.new(colr.outputs['Color'], ems.inputs['Color'])
st = n.new('ShaderNodeMath'); st.operation = 'MULTIPLY'; st.inputs[1].default_value = 3.4; l.new(m2.outputs['Value'], st.inputs[0])
att = n.new('ShaderNodeAttribute'); att.attribute_type = 'OBJECT'; att.attribute_name = 'gain'
st2 = n.new('ShaderNodeMath'); st2.operation = 'MULTIPLY'; l.new(st.outputs['Value'], st2.inputs[0]); l.new(att.outputs['Fac'], st2.inputs[1])
l.new(st2.outputs['Value'], ems.inputs['Strength'])
tr_ = n.new('ShaderNodeBsdfTransparent'); addS = n.new('ShaderNodeAddShader')
l.new(tr_.outputs['BSDF'], addS.inputs[0]); l.new(ems.outputs['Emission'], addS.inputs[1])
l.new(addS.outputs['Shader'], n['Material Output'].inputs['Surface'])
au.blend_method = 'BLEND' if hasattr(au, 'blend_method') else None

def curtain(name, cx, cy, length, height, base, amp, phase, folds, rise=0, gain=1.0):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); uvl = bm.loops.layers.uv.new()
    NU, NV = 260, 12
    vs = []
    for i in range(NU + 1):
        u = i / NU; x = cx + (u - 0.5) * length
        y = cy + math.sin(u * math.pi * folds + phase) * amp + math.sin(u * math.pi * folds * 3.1 + phase * 2) * amp * 0.25
        row = []
        for j in range(NV + 1):
            v = j / NV
            row.append(bm.verts.new((x, y + v * 160, base + u * rise + v * height)))
        vs.append(row)
    for i in range(NU):
        for j in range(NV):
            f = bm.faces.new((vs[i][j], vs[i + 1][j], vs[i + 1][j + 1], vs[i][j + 1]))
            for lp, (uu, vv) in zip(f.loops, [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]):
                lp[uvl].uv = (uu / NU, vv / NV)
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); ob.data.materials.append(au)
    ob.visible_shadow = False
    ob['gain'] = gain
    return ob
curtain('aurora_a', -600, 6400, 14000, 1500, 380, 1400, 0.6, 2.6, rise=1700)
curtain('aurora_b', 1500, 9800, 16000, 2200, 1300, 1800, 2.3, 1.7, rise=1200, gain=0.55)
# aurora light on the snow
al = bpy.data.lights.new('aurora_fill', 'AREA'); al.energy = 3e6; al.size = 3000; al.color = (0.25, 1.0, 0.6)
ao = bpy.data.objects.new('aurora_fill', al); sc.collection.objects.link(ao); ao.visible_camera = False; ao.location = (-300, 3000, 1400); ao.rotation_euler = (math.radians(-60), 0, 0)
moon = bpy.data.lights.new('moon', 'SUN'); moon.energy = 0.5; moon.color = (0.7, 0.8, 1.0); moon.angle = math.radians(0.6)
mo = bpy.data.objects.new('moon', moon); sc.collection.objects.link(mo); mo.rotation_euler = (-Vector((0.45, 1.0, -0.42))).to_track_quat('Z', 'Y').to_euler()

# --- camera: low over the snow, the horizon in the lower third
cam = bpy.data.cameras.new('cam'); cam.lens = 30; cam.sensor_width = 36
co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
co.location = (-90, 0, 6.5)
co.rotation_euler = (math.radians(96.5), 0, math.radians(-4))
cam.dof.use_dof = False
cam.clip_start = 0.5; cam.clip_end = 30000

sc.render.filepath = OUT
bpy.ops.render.render(write_still=True)
