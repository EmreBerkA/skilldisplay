# Sallow, Deck No. 1: the 3D set and every moving shot, built from code (Blender 4.5 LTS, Cycles, background mode).
# Run: blender -b --disable-autoexec --factory-startup --python scene.py -- --shot S4 --out DIR [--frames a-b] [--samples N] [--res WxH]
# Assets (CC0, Poly Haven) are read from ASSETS (env), never from the repo: see README.md for the list and checksums.
import bpy, bmesh, math, os, sys, json
from mathutils import Vector, Matrix, Euler

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default

SHOT = arg("--shot", "S1")
OUT = arg("--out", "/tmp/render")
SAMPLES = int(arg("--samples", "48"))
RES = arg("--res", "1920x1080")
FRAMES = arg("--frames")
ASSETS = os.environ.get("ASSETS", "assets")
GRAPHIC = os.environ.get("GRAPHIC", "graphic.png")
FPS = 30

# ---------------------------------------------------------------- scene reset
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = SAMPLES
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = 0.04
scene.cycles.use_denoising = True
scene.cycles.denoiser = "OPENIMAGEDENOISE"
scene.cycles.denoising_prefilter = "ACCURATE"
scene.cycles.denoising_quality = "HIGH"
scene.cycles.max_bounces = 4
scene.cycles.diffuse_bounces = 1
scene.cycles.glossy_bounces = 2
scene.cycles.transmission_bounces = 2
scene.cycles.caustics_reflective = False
scene.cycles.caustics_refractive = False
scene.cycles.blur_glossy = 1.0
w, h = map(int, RES.split("x"))
scene.render.resolution_x, scene.render.resolution_y = w, h
scene.render.resolution_percentage = 100
scene.render.fps = FPS
scene.render.film_transparent = False
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_depth = "8"
scene.render.use_persistent_data = True

def mat(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    return m, m.node_tree.nodes, m.node_tree.links

def bsdf_of(nodes):
    return nodes["Principled BSDF"]

def img(path, colorspace="sRGB"):
    im = bpy.data.images.load(path, check_existing=True)
    im.colorspace_settings.name = colorspace
    return im

# ---------------------------------------------------------------- world: Poly Haven night HDRI, dimmed for the camera
world = bpy.data.worlds.new("night")
scene.world = world
world.use_nodes = True
wn, wl = world.node_tree.nodes, world.node_tree.links
for n in list(wn):
    wn.remove(n)
env = wn.new("ShaderNodeTexEnvironment")
env.image = img(os.path.join(ASSETS, "rooftop_night", "rooftop_night_2k.hdr"), "Linear Rec.709")
mapn = wn.new("ShaderNodeMapping"); tco = wn.new("ShaderNodeTexCoord")
wl.new(tco.outputs["Generated"], mapn.inputs["Vector"]); wl.new(mapn.outputs["Vector"], env.inputs["Vector"])
mapn.inputs["Rotation"].default_value[2] = math.radians(130)
bg_light = wn.new("ShaderNodeBackground"); bg_light.inputs["Strength"].default_value = 0.28
bg_cam = wn.new("ShaderNodeBackground"); bg_cam.inputs["Strength"].default_value = 0.035
wl.new(env.outputs["Color"], bg_light.inputs["Color"]); wl.new(env.outputs["Color"], bg_cam.inputs["Color"])
lp = wn.new("ShaderNodeLightPath"); mix = wn.new("ShaderNodeMixShader"); outw = wn.new("ShaderNodeOutputWorld")
wl.new(lp.outputs["Is Camera Ray"], mix.inputs["Fac"])
wl.new(bg_light.outputs["Background"], mix.inputs[1]); wl.new(bg_cam.outputs["Background"], mix.inputs[2])
wl.new(mix.outputs["Shader"], outw.inputs["Surface"])

# ---------------------------------------------------------------- materials
def concrete(name, prefix, scale, tint=(1, 1, 1), rough_mul=1.0, flat=False):
    m, n, l = mat(name)
    b = bsdf_of(n)
    tc = n.new("ShaderNodeTexCoord"); mp = n.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (scale, scale, scale)
    l.new(tc.outputs["Object"], mp.inputs["Vector"])
    d = n.new("ShaderNodeTexImage"); d.image = img(prefix + "_Diffuse_2k.jpg")
    r = n.new("ShaderNodeTexImage"); r.image = img(prefix + "_Rough_2k.jpg", "Non-Color")
    nm = n.new("ShaderNodeTexImage"); nm.image = img(prefix + "_nor_gl_2k.jpg", "Non-Color")
    for t in (d, r, nm):
        if not flat: t.projection = "BOX"; t.projection_blend = 0.3
        l.new(mp.outputs["Vector"], t.inputs["Vector"])
    hue = n.new("ShaderNodeMixRGB"); hue.blend_type = "MULTIPLY"; hue.inputs["Fac"].default_value = 1.0
    hue.inputs["Color2"].default_value = (*tint, 1)
    l.new(d.outputs["Color"], hue.inputs["Color1"]); l.new(hue.outputs["Color"], b.inputs["Base Color"])
    rm = n.new("ShaderNodeMath"); rm.operation = "MULTIPLY"; rm.inputs[1].default_value = rough_mul
    l.new(r.outputs["Color"], rm.inputs[0]); l.new(rm.outputs["Value"], b.inputs["Roughness"])
    nmap = n.new("ShaderNodeNormalMap"); nmap.inputs["Strength"].default_value = 1.0
    l.new(nm.outputs["Color"], nmap.inputs["Color"]); l.new(nmap.outputs["Normal"], b.inputs["Normal"])
    return m, n, l, b, mp

floor_prefix = os.path.join(ASSETS, "concrete_floor_worn_001", "concrete_floor_worn_001")
wall_prefix = os.path.join(ASSETS, "concrete_slab_wall", "concrete_slab_wall")
m_floor, fn, fl, fb, fmap = concrete("floor", floor_prefix, 0.42, (0.78, 0.78, 0.8), 0.85, flat=True)
# painted bay lines: worn white stripes, mixed into the floor in object space
lines_tc = fn.new("ShaderNodeTexCoord")
sep = fn.new("ShaderNodeSeparateXYZ"); fl.new(lines_tc.outputs["Object"], sep.inputs["Vector"])
# stripes along Y every 2.6 m (bay width), 0.12 m wide, only where 1.2 < y < 6.2 (one row of bays) and a long line at y = 1.2
def mathn(op, a=None, b=None, v1=None, v2=None, clamp=False):
    m_ = fn.new("ShaderNodeMath"); m_.operation = op; m_.use_clamp = clamp
    if a is not None: fl.new(a, m_.inputs[0])
    elif v1 is not None: m_.inputs[0].default_value = v1
    if b is not None: fl.new(b, m_.inputs[1])
    elif v2 is not None: m_.inputs[1].default_value = v2
    return m_.outputs[0]
xm = mathn("PINGPONG", sep.outputs["X"], v2=1.3)            # 0..1.3 triangle wave, period 2.6
stripe_x = mathn("LESS_THAN", xm, v2=0.06)
in_row = mathn("MULTIPLY", mathn("GREATER_THAN", sep.outputs["Y"], v2=1.25), mathn("LESS_THAN", sep.outputs["Y"], v2=6.2))
bays = mathn("MULTIPLY", stripe_x, in_row)
long_line = mathn("MULTIPLY", mathn("GREATER_THAN", sep.outputs["Y"], v2=1.13), mathn("LESS_THAN", sep.outputs["Y"], v2=1.25))
paint = mathn("MAXIMUM", bays, long_line)
# wear: noise breaks the paint up
wear = fn.new("ShaderNodeTexNoise"); wear.inputs["Scale"].default_value = 9.0; wear.inputs["Detail"].default_value = 4
fl.new(lines_tc.outputs["Object"], wear.inputs["Vector"])
wr = fn.new("ShaderNodeMapRange"); wr.inputs["From Min"].default_value = 0.38; wr.inputs["From Max"].default_value = 0.52
fl.new(wear.outputs["Fac"], wr.inputs["Value"])
paint = mathn("MULTIPLY", paint, wr.outputs["Result"])
paint = mathn("MULTIPLY", paint, v2=0.85)
base_link = fb.inputs["Base Color"].links[0].from_socket
pm = fn.new("ShaderNodeMixRGB"); pm.inputs["Color2"].default_value = (0.82, 0.8, 0.74, 1)
fl.new(paint, pm.inputs["Fac"]); fl.new(base_link, pm.inputs["Color1"]); fl.new(pm.outputs["Color"], fb.inputs["Base Color"])

puddle = fn.new("ShaderNodeTexNoise"); puddle.inputs["Scale"].default_value = 0.35; puddle.inputs["Detail"].default_value = 3
fl.new(lines_tc.outputs["Object"], puddle.inputs["Vector"])
pr = fn.new("ShaderNodeMapRange"); pr.inputs["From Min"].default_value = 0.5; pr.inputs["From Max"].default_value = 0.6
pr.inputs["To Min"].default_value = 1.0; pr.inputs["To Max"].default_value = 0.0
fl.new(puddle.outputs["Fac"], pr.inputs["Value"])
rough_src = fb.inputs["Roughness"].links[0].from_socket
wet = fn.new("ShaderNodeMath"); wet.operation = "MULTIPLY"; fl.new(rough_src, wet.inputs[0]); fl.new(pr.outputs["Result"], wet.inputs[1])
wetmax = fn.new("ShaderNodeMath"); wetmax.operation = "MAXIMUM"; wetmax.inputs[1].default_value = 0.04; fl.new(wet.outputs[0], wetmax.inputs[0])
fl.new(wetmax.outputs[0], fb.inputs["Roughness"])
# wet concrete is darker
dk = fn.new("ShaderNodeMixRGB"); dk.blend_type = "MULTIPLY"; dk.inputs["Color2"].default_value = (0.55, 0.55, 0.57, 1)
inv = fn.new("ShaderNodeMath"); inv.operation = "SUBTRACT"; inv.inputs[0].default_value = 1.0; fl.new(pr.outputs["Result"], inv.inputs[1])
fl.new(inv.outputs[0], dk.inputs["Fac"]); fl.new(pm.outputs["Color"], dk.inputs["Color1"]); fl.new(dk.outputs["Color"], fb.inputs["Base Color"])

m_wall, *_ = concrete("wall", wall_prefix, 0.2, (0.62, 0.62, 0.64))

# grip tape: black, fine grit bump
m_grip, gn, gl = mat("grip"); gb = bsdf_of(gn)
gb.inputs["Base Color"].default_value = (0.018, 0.018, 0.019, 1)
gb.inputs["Roughness"].default_value = 0.88
gtc = gn.new("ShaderNodeTexCoord"); gnoise = gn.new("ShaderNodeTexNoise")
gnoise.inputs["Scale"].default_value = 2600.0; gnoise.inputs["Detail"].default_value = 2
gl.new(gtc.outputs["Object"], gnoise.inputs["Vector"])
gbump = gn.new("ShaderNodeBump"); gbump.inputs["Strength"].default_value = 0.55; gbump.inputs["Distance"].default_value = 0.0004
gl.new(gnoise.outputs["Fac"], gbump.inputs["Height"]); gl.new(gbump.outputs["Normal"], gb.inputs["Normal"])
sc = gn.new("ShaderNodeTexNoise"); sc.inputs["Scale"].default_value = 40; sc.inputs["Detail"].default_value = 6
gl.new(gtc.outputs["Object"], sc.inputs["Vector"])
scr = gn.new("ShaderNodeMapRange"); scr.inputs["From Min"].default_value = 0.55; scr.inputs["From Max"].default_value = 0.75
scr.inputs["To Min"].default_value = 0.018; scr.inputs["To Max"].default_value = 0.06
gl.new(sc.outputs["Fac"], scr.inputs["Value"])
gcol = gn.new("ShaderNodeCombineColor"); gl.new(scr.outputs["Result"], gcol.inputs[0]); gl.new(scr.outputs["Result"], gcol.inputs[1]); gl.new(scr.outputs["Result"], gcol.inputs[2])
gl.new(gcol.outputs["Color"], gb.inputs["Base Color"])

# the printed underside: graphic.png along the deck, semi-gloss lacquer
m_print, pn, pl = mat("print"); pb = bsdf_of(pn)
pt = pn.new("ShaderNodeTexImage"); pt.image = img(GRAPHIC); pt.interpolation = "Cubic"
puv = pn.new("ShaderNodeUVMap"); puv.uv_map = "deck"
pl.new(puv.outputs["UV"], pt.inputs["Vector"]); pl.new(pt.outputs["Color"], pb.inputs["Base Color"])
pb.inputs["Roughness"].default_value = 0.32
pb.inputs["Coat Weight"].default_value = 0.35; pb.inputs["Coat Roughness"].default_value = 0.18

# the edge: seven maple plies, the middle one dyed sodium orange (plyuv.y = depth 0..1)
m_edge, en, el = mat("edge"); eb = bsdf_of(en)
euv = en.new("ShaderNodeUVMap"); euv.uv_map = "ply"
esep = en.new("ShaderNodeSeparateXYZ"); el.new(euv.outputs["UV"], esep.inputs["Vector"])
ramp = en.new("ShaderNodeValToRGB"); ramp.color_ramp.interpolation = "CONSTANT"
cr = ramp.color_ramp
maple = (0.62, 0.43, 0.25, 1); maple2 = (0.55, 0.37, 0.21, 1); glue = (0.25, 0.15, 0.08, 1); orange = (0.85, 0.30, 0.06, 1)
stops = []
for i in range(7):
    a = i / 7.0
    stops.append((a, glue))
    stops.append((a + 0.012, orange if i == 3 else (maple if i % 2 == 0 else maple2)))
cr.elements[0].position = 0.0; cr.elements[0].color = glue
cr.elements[1].position = 0.006; cr.elements[1].color = maple
for p, c in stops[1:]:
    e = cr.elements.new(p); e.color = c
el.new(esep.outputs["Y"], ramp.inputs["Fac"])
# wood grain along the ply
egn = en.new("ShaderNodeTexWave"); egn.wave_type = "BANDS"; egn.inputs["Scale"].default_value = 30; egn.inputs["Distortion"].default_value = 6
etc = en.new("ShaderNodeTexCoord"); el.new(etc.outputs["Object"], egn.inputs["Vector"])
emix = en.new("ShaderNodeMixRGB"); emix.blend_type = "MULTIPLY"; emix.inputs["Fac"].default_value = 0.25
el.new(ramp.outputs["Color"], emix.inputs["Color1"]); el.new(egn.outputs["Color"], emix.inputs["Color2"])
el.new(emix.outputs["Color"], eb.inputs["Base Color"])
eb.inputs["Roughness"].default_value = 0.55

# urethane wheels: bone white, a little subsurface
m_wheel, wn2, wl2 = mat("urethane"); wb = bsdf_of(wn2)
wb.inputs["Base Color"].default_value = (0.86, 0.80, 0.68, 1)
wb.inputs["Roughness"].default_value = 0.42
wb.inputs["Subsurface Weight"].default_value = 0.0
wb.inputs["Sheen Weight"].default_value = 0.2
wb.inputs["Subsurface Radius"].default_value = (0.004, 0.003, 0.002)
wb.inputs["Subsurface Scale"].default_value = 1.0

m_bush, bn, _ = mat("bushing"); bb = bsdf_of(bn)
bb.inputs["Base Color"].default_value = (0.80, 0.26, 0.05, 1); bb.inputs["Roughness"].default_value = 0.45

def metal(name, col, rough, aniso=0.0):
    m, n, _ = mat(name); b = bsdf_of(n)
    b.inputs["Base Color"].default_value = (*col, 1); b.inputs["Metallic"].default_value = 1.0
    b.inputs["Roughness"].default_value = rough; b.inputs["Anisotropic"].default_value = aniso
    return m
m_alu = metal("aluminium", (0.80, 0.80, 0.80), 0.30, 0.5)
m_steel = metal("steel", (0.62, 0.62, 0.63), 0.22)
m_dark = metal("shield", (0.10, 0.10, 0.11), 0.35)
m_plywood, kn, kl = mat("kicker_ply"); kb = bsdf_of(kn)
kw = kn.new("ShaderNodeTexWave"); kw.inputs["Scale"].default_value = 3; kw.inputs["Distortion"].default_value = 8; kw.inputs["Detail"].default_value = 4
ktc = kn.new("ShaderNodeTexCoord"); kl.new(ktc.outputs["Object"], kw.inputs["Vector"])
kr = kn.new("ShaderNodeValToRGB"); kr.color_ramp.elements[0].color = (0.035, 0.037, 0.04, 1); kr.color_ramp.elements[1].color = (0.06, 0.062, 0.066, 1)
kl.new(kw.outputs["Fac"], kr.inputs["Fac"]); kl.new(kr.outputs["Color"], kb.inputs["Base Color"])
kb.inputs["Roughness"].default_value = 0.45; kb.inputs["Metallic"].default_value = 0.6

# ---------------------------------------------------------------- the deck (8.25 x 32 in, mid concave, 7 plies)
L, WD, TH = 0.813, 0.2096, 0.0115
A = L / 2 - 0.104                     # where the rounded ends start
K0 = 0.232                            # where the kicks start (from centre)
def half_width(x):
    ax = abs(x)
    if ax <= A: return WD / 2
    d = min((ax - A) / (L / 2 - A), 0.99995)
    return WD / 2 * (1 - d ** 2.3) ** (1 / 2.3)
def surf_z(x, y):
    ax = abs(x)
    # kick: tangent ramp at ~19 degrees, blended in over 5 cm; the nose kick is a touch steeper than the tail
    k = 0.0
    if ax > K0:
        s = ax - K0; ang = math.radians(20.5 if x > 0 else 18.5); b = 0.05
        k = (s * s / (2 * b)) * math.tan(ang) if s < b else (s - b / 2) * math.tan(ang)
    # concave across the width: deepest in the middle of the board, softer on the kicks
    cf = 1.0 if ax < K0 else max(0.45, 1 - (ax - K0) / 0.2)
    yy = y / (WD / 2)
    return k + 0.0105 * cf * (yy * yy)

NU, NV, NR = 220, 44, 12
deck_me = bpy.data.meshes.new("deck")
bm = bmesh.new()
uv_deck = bm.loops.layers.uv.new("deck")
uv_ply = bm.loops.layers.uv.new("ply")
def pt(i, j):
    u = -1 + 2 * i / (NU - 1); x = u * L / 2
    v = -1 + 2 * j / (NV - 1); y = v * half_width(x)
    return x, y, u, v
def normal_at(x, y):
    e = 1e-4
    dzx = (surf_z(x + e, y) - surf_z(x - e, y)) / (2 * e); dzy = (surf_z(x, y + e) - surf_z(x, y - e)) / (2 * e)
    n = Vector((-dzx, -dzy, 1)); n.normalize(); return n
top, bot, uvs = {}, {}, {}
for i in range(NU):
    for j in range(NV):
        x, y, u, v = pt(i, j)
        p = Vector((x, y, surf_z(x, y)))
        n = normal_at(x, y)
        top[i, j] = bm.verts.new(p)
        bot[i, j] = bm.verts.new(p - n * TH)
        uvs[i, j] = ((u + 1) / 2, (v + 1) / 2)
m_index = {"grip": 0, "print": 1, "edge": 2}
for i in range(NU - 1):
    for j in range(NV - 1):
        f = bm.faces.new((top[i, j], top[i + 1, j], top[i + 1, j + 1], top[i, j + 1])); f.material_index = 0
        for loop, key in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))):
            loop[uv_deck].uv = uvs[key]
        f = bm.faces.new((bot[i, j + 1], bot[i + 1, j + 1], bot[i + 1, j], bot[i, j])); f.material_index = 1
        for loop, key in zip(f.loops, ((i, j + 1), (i + 1, j + 1), (i + 1, j), (i, j))):
            # seen from below the print reads left to right with the nose to the right
            loop[uv_deck].uv = (uvs[key][0], 1 - uvs[key][1])
# the rim: boundary loop of the grid, NR rows from top to bottom, bulged outward for a rounded edge
ring = [(i, 0) for i in range(NU)] + [(NU - 1, j) for j in range(1, NV)] + [(i, NV - 1) for i in range(NU - 2, -1, -1)] + [(0, j) for j in range(NV - 2, 0, -1)]
rows = []
for r in range(NR + 1):
    d = r / NR
    row = []
    for k, key in enumerate(ring):
        if r == 0: row.append(top[key]); continue
        if r == NR: row.append(bot[key]); continue
        a = top[key].co; b = bot[key].co
        p = a.lerp(b, d)
        # outward direction in plan
        kp, kn_ = ring[k - 1], ring[(k + 1) % len(ring)]
        t = (top[kn_].co - top[kp].co); t.z = 0
        out = Vector((t.y, -t.x, 0)); out.normalize() if out.length > 0 else None
        # make it point away from the centre line
        if out.dot(Vector((p.x, p.y, 0))) < 0: out = -out
        bulge = 0.0028 * math.sin(math.pi * d) ** 0.6
        row.append(bm.verts.new(p + out * bulge))
    rows.append(row)
nring = len(ring)
for r in range(NR):
    for k in range(nring):
        k2 = (k + 1) % nring
        f = bm.faces.new((rows[r][k], rows[r][k2], rows[r + 1][k2], rows[r + 1][k]))
        f.material_index = 2
        s0, s1 = k / nring * 40, (k + 1) / nring * 40
        for loop, (uu, dd) in zip(f.loops, ((s0, r / NR), (s1, r / NR), (s1, (r + 1) / NR), (s0, (r + 1) / NR))):
            loop[uv_ply].uv = (uu, dd)
bm.normal_update()
bm.to_mesh(deck_me); bm.free()
for p in deck_me.polygons: p.use_smooth = True
deck = bpy.data.objects.new("deck", deck_me)
for m_ in (m_grip, m_print, m_edge): deck_me.materials.append(m_)
# fix normals outward
bm = bmesh.new(); bm.from_mesh(deck_me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(deck_me); bm.free()

board = bpy.data.objects.new("board", None)      # the whole board's root: origin on the ground between the wheels
scene.collection.objects.link(board)
scene.collection.objects.link(deck)
deck.parent = board

def add(obj, parent=board):
    scene.collection.objects.link(obj); obj.parent = parent; return obj

def prim_cyl(name, r, depth, m_, verts=48, loc=(0, 0, 0), rot=(0, 0, 0), bevel=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=verts, radius1=r, radius2=r, depth=depth)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); o.location = loc; o.rotation_euler = rot; me.materials.append(m_)
    if bevel:
        bv = o.modifiers.new("bevel", "BEVEL"); bv.width = bevel; bv.segments = 3; bv.limit_method = "ANGLE"
        o.modifiers.new("wn", "WEIGHTED_NORMAL")
    return o

def prim_box(name, size, m_, loc=(0, 0, 0), rot=(0, 0, 0), bevel=0.0):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); o.location = loc; o.rotation_euler = rot; me.materials.append(m_)
    if bevel:
        bv = o.modifiers.new("bevel", "BEVEL"); bv.width = bevel; bv.segments = 3
        o.modifiers.new("wn", "WEIGHTED_NORMAL")
    return o

# wheel: a lathe profile (54 mm, 32 mm wide, rounded lip, recessed core), plus a bearing with a dark shield
WR, WW = 0.027, 0.032
def wheel_mesh():
    prof = []
    # (radius, y) from the inner face centre around to the outer face centre
    prof += [(0.0045, -WW / 2 + 0.004), (0.011, -WW / 2 + 0.004), (0.0115, -WW / 2 + 0.0005), (0.016, -WW / 2)]
    for k in range(9):
        a = k / 8 * math.pi / 2
        prof.append((WR - 0.006 + 0.006 * math.sin(a), -WW / 2 + 0.006 - 0.006 * math.cos(a)))
    for k in range(9):
        a = k / 8 * math.pi / 2
        prof.append((WR - 0.006 + 0.006 * math.cos(a), WW / 2 - 0.006 + 0.006 * math.sin(a)))
    prof += [(0.016, WW / 2), (0.0115, WW / 2 - 0.0005), (0.011, WW / 2 - 0.004), (0.0045, WW / 2 - 0.004)]
    bm = bmesh.new()
    vs = [bm.verts.new((r, y, 0)) for r, y in prof]
    edges = [bm.edges.new((vs[k], vs[k + 1])) for k in range(len(vs) - 1)]
    bmesh.ops.spin(bm, geom=vs + edges, axis=(0, 1, 0), cent=(0, 0, 0), steps=64, angle=math.tau, use_duplicate=False)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    me = bpy.data.meshes.new("wheel"); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    me.materials.append(m_wheel)
    return me
WHEEL_ME = wheel_mesh()
m_ink, ink_n, _ = mat("wheel_ink"); bsdf_of(ink_n).inputs["Base Color"].default_value = (0.05, 0.045, 0.04, 1); bsdf_of(ink_n).inputs["Roughness"].default_value = 0.5
def arc_print(side):
    # a printed arc and a dot on the wheel's outer face, so the spin reads
    bm = bmesh.new(); r0, r1 = 0.0135, 0.0158; seg = 40; a0, a1 = 0.2, 2.4
    vs = []
    for k in range(seg + 1):
        a = a0 + (a1 - a0) * k / seg
        vs.append((bm.verts.new((r0 * math.cos(a), 0, r0 * math.sin(a))), bm.verts.new((r1 * math.cos(a), 0, r1 * math.sin(a)))))
    for k in range(seg):
        bm.faces.new((vs[k][0], vs[k + 1][0], vs[k + 1][1], vs[k][1]))
    c = []
    for k in range(16):
        a = k / 16 * math.tau; c.append(bm.verts.new((-0.0146 + 0.0011 * math.cos(a), 0, -0.004 + 0.0011 * math.sin(a))))
    bm.faces.new(c)
    me = bpy.data.meshes.new("ink"); bm.to_mesh(me); bm.free(); me.materials.append(m_ink)
    o = bpy.data.objects.new("ink", me); o.location = (0, side * (WW / 2 + 0.0002), 0); return o

DECK_Z = 0.0845          # deck bottom (at the trucks) above the ground
TRUCK_X = 0.181
wheels = []
def truck(sign):
    x = sign * TRUCK_X
    root = bpy.data.objects.new(f"truck{sign}", None); add(root); root.location = (x, 0, 0)
    zb = DECK_Z - surf_z(x, 0)          # offsets the whole truck so the deck sits on it
    add(prim_box("base", (0.056, 0.088, 0.006), m_alu, (0, 0, DECK_Z - 0.003), bevel=0.0015), root)
    add(prim_box("pivotcup", (0.02, 0.03, 0.02), m_alu, (sign * -0.012, 0, DECK_Z - 0.014), (0, sign * math.radians(-40), 0), bevel=0.003), root)
    add(prim_cyl("kingpin", 0.0042, 0.05, m_steel, 32, (sign * 0.01, 0, DECK_Z - 0.03), (0, sign * math.radians(-22), 0)), root)
    add(prim_cyl("bush_top", 0.0115, 0.011, m_bush, 40, (sign * 0.008, 0, DECK_Z - 0.017), (0, sign * math.radians(-22), 0), bevel=0.002), root)
    add(prim_cyl("bush_bot", 0.0105, 0.009, m_bush, 40, (sign * 0.016, 0, DECK_Z - 0.037), (0, sign * math.radians(-22), 0), bevel=0.002), root)
    add(prim_cyl("washer", 0.012, 0.0018, m_steel, 40, (sign * 0.018, 0, DECK_Z - 0.0425), (0, sign * math.radians(-22), 0)), root)
    add(prim_cyl("nut", 0.0062, 0.006, m_steel, 6, (sign * 0.019, 0, DECK_Z - 0.0465), (0, sign * math.radians(-22), 0)), root)
    # hanger: a body under the kingpin and an arm out to each side
    axle_z = WR
    hb = prim_cyl("hanger_body", 0.016, 0.06, m_alu, 40, (sign * 0.004, 0, axle_z + 0.008), (math.pi / 2, 0, 0), bevel=0.005); add(hb, root)
    add(prim_cyl("hanger_neck", 0.011, 0.03, m_alu, 32, (sign * 0.008, 0, axle_z + 0.024), (0, sign * math.radians(-22), 0), bevel=0.003), root)
    add(prim_cyl("hanger_arm", 0.0105, 0.205, m_alu, 40, (0, 0, axle_z), (math.pi / 2, 0, 0), bevel=0.004), root)
    add(prim_cyl("axle", 0.004, 0.27, m_steel, 24, (0, 0, axle_z), (math.pi / 2, 0, 0)), root)
    for side in (-1, 1):
        yw = side * (0.1025 + WW / 2 + 0.002)
        wh = bpy.data.objects.new(f"wheel{sign}{side}", WHEEL_ME); add(wh, root); wh.location = (0, yw, axle_z)
        wheels.append(wh)
        # bearing shield in the outer face, a speed washer and the axle nut
        add(arc_print(side), wh)
        add(prim_cyl("shield", 0.0105, 0.0012, m_dark, 40, (0, side * (WW / 2 - 0.004), 0), (math.pi / 2, 0, 0)), wh)
        add(prim_cyl("race", 0.0112, 0.0014, m_steel, 40, (0, side * (WW / 2 - 0.0045), 0), (math.pi / 2, 0, 0)), wh)
        add(prim_cyl("axlenut", 0.0058, 0.006, m_steel, 6, (0, yw + side * (WW / 2 + 0.004), axle_z), (math.pi / 2, 0, 0)), root)
    return root
TR = [truck(-1), truck(1)]
# lift the deck so its underside meets the baseplates
deck.location = (0, 0, DECK_Z + TH - 0.0 - surf_z(TRUCK_X, 0) + 0.0005)
# hardware: 8 bolt heads on the grip
for sx in (-1, 1):
    for dx in (-0.0215, 0.0215):
        for dy in (-0.027, 0.027):
            x = sx * TRUCK_X + dx; y = dy
            bh = prim_cyl("bolt", 0.0042, 0.0016, m_dark, 24, (x, y, deck.location.z + surf_z(x, y) + 0.0006), bevel=0.0006)
            add(bh)

# ---------------------------------------------------------------- the set: a rooftop car park at night
def plane(name, size, m_, loc, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=size / 2)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(m_)
    o = bpy.data.objects.new(name, me); o.location = loc; o.rotation_euler = rot; scene.collection.objects.link(o); return o
plane("floor", 80, m_floor, (0, 0, 0))
# parapet wall along the far side and a run of pillars, all from the concrete slab wall
for k in range(-6, 7):
    o = prim_box("pillar", (0.5, 0.5, 3.0), m_wall, (k * 7.8 + 2.0, 9.0, 1.5), bevel=0.01); scene.collection.objects.link(o)
o = prim_box("parapet", (90, 0.3, 1.1), m_wall, (0, -7.5, 0.55), bevel=0.01); scene.collection.objects.link(o)
o = prim_box("parapet2", (90, 0.3, 1.1), m_wall, (0, 14, 0.55), bevel=0.01); scene.collection.objects.link(o)

def import_gltf(path, name):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    root = bpy.data.objects.new(name, None); scene.collection.objects.link(root)
    for o in new:
        if o.parent is None: o.parent = root
    return root, new

LAMP_POS = Vector((6.3, 3.0, 0))
LAMP_ROT = float(os.environ.get("LAMP_ROT", "200"))
lamp_root, lamp_objs = import_gltf(os.path.join(ASSETS, "street_lamp_01", "street_lamp_01_1k.gltf"), "lamp")
lamp_root.location = LAMP_POS
lamp_root.rotation_euler = (0, 0, math.radians(LAMP_ROT))
bpy.context.view_layer.update()
# find the lamp's height from its bounding box
zs = [(o.matrix_world @ Vector(c)).z for o in lamp_objs if o.type == "MESH" for c in o.bound_box]
LAMP_H = max(zs) if zs else 5.0
barrier_root, barrier_objs = import_gltf(os.path.join(ASSETS, "concrete_road_barrier", "concrete_road_barrier_1k.gltf"), "barrier")
BARRIER_POS = Vector((5.4, 0.0, 0))
barrier_root.location = BARRIER_POS
barrier_root.rotation_euler = (0, 0, math.radians(90))
bpy.context.view_layer.update()
bz = [(o.matrix_world @ Vector(c)) for o in barrier_objs if o.type == "MESH" for c in o.bound_box]
BARRIER_H = max(v.z for v in bz) if bz else 0.8
BARRIER_X = (min(v.x for v in bz), max(v.x for v in bz)) if bz else (5.2, 5.6)
BARRIER_Y = (min(v.y for v in bz), max(v.y for v in bz)) if bz else (-1, 1)
# a second barrier and a lamp far behind for depth
b2, b2o = import_gltf(os.path.join(ASSETS, "concrete_road_barrier", "concrete_road_barrier_1k.gltf"), "barrier2")
b2.location = (BARRIER_POS.x, BARRIER_POS.y + (BARRIER_Y[1] - BARRIER_Y[0]) + 0.05, 0); b2.rotation_euler = (0, 0, math.radians(90))
l2, _ = import_gltf(os.path.join(ASSETS, "street_lamp_01", "street_lamp_01_1k.gltf"), "lamp2")
l2.location = (-14.0, 6.5, 0); l2.rotation_euler = (0, 0, math.radians(20))
l3, _ = import_gltf(os.path.join(ASSETS, "street_lamp_01", "street_lamp_01_1k.gltf"), "lamp3")
l3.location = (16.0, 7.5, 0); l3.rotation_euler = (0, 0, math.radians(160))

# kicker ramp in front of the barrier (only seen in the flight)
KICK_X = BARRIER_X[0] - 1.35
def kicker():
    bm = bmesh.new()
    Lk, Wk, Hk = 0.9, 0.7, 0.32
    pts = []
    for k in range(13):
        s = k / 12; x = s * Lk; z = Hk * (s ** 1.7)
        pts.append((x, z))
    vs_l = [bm.verts.new((KICK_X + x, -Wk / 2, z)) for x, z in pts]
    vs_r = [bm.verts.new((KICK_X + x, Wk / 2, z)) for x, z in pts]
    b_l = bm.verts.new((KICK_X + Lk, -Wk / 2, 0)); b_r = bm.verts.new((KICK_X + Lk, Wk / 2, 0))
    for k in range(12):
        bm.faces.new((vs_l[k], vs_l[k + 1], vs_r[k + 1], vs_r[k]))
    bm.faces.new((vs_l[-1], b_l, b_r, vs_r[-1]))
    bm.faces.new(vs_l + [b_l]); bm.faces.new(list(reversed(vs_r + [b_r])))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new("kicker"); bm.to_mesh(me); bm.free(); me.materials.append(m_plywood)
    o = bpy.data.objects.new("kicker", me); scene.collection.objects.link(o)
    lip = prim_box("lip", (0.04, Wk, 0.006), m_steel, (KICK_X + Lk - 0.02, 0, Hk + 0.002), (0, -math.atan(Hk * 1.7 / Lk), 0)); scene.collection.objects.link(lip)
    return Lk, Hk
KICK_L, KICK_H = kicker()

# ---------------------------------------------------------------- lights
def area(name, loc, rot, size, power, col, shape="DISK"):
    ld = bpy.data.lights.new(name, "AREA"); ld.shape = shape; ld.size = size; ld.energy = power; ld.color = col
    o = bpy.data.objects.new(name, ld); o.location = loc; o.rotation_euler = rot; scene.collection.objects.link(o); return o
SODIUM = (1.0, 0.50, 0.17)
# the lamp head: a spot pointing down plus a soft area for the glow on the lens
head = Vector((LAMP_POS.x, LAMP_POS.y, LAMP_H - 0.25))
lamp_spot_d = bpy.data.lights.new("lamp_spot", "SPOT"); lamp_spot_d.energy = 2600; lamp_spot_d.color = SODIUM
lamp_spot_d.spot_size = math.radians(118); lamp_spot_d.spot_blend = 0.6; lamp_spot_d.shadow_soft_size = 0.12
lamp_spot = bpy.data.objects.new("lamp_spot", lamp_spot_d); scene.collection.objects.link(lamp_spot)
lamp_spot.location = head; lamp_spot.rotation_euler = (0, 0, 0)
# move the spot to the lamp's real head: the fitting hangs off the pole, find the highest mesh point's x/y
hp = max(((o.matrix_world @ Vector(c)) for o in lamp_objs if o.type == "MESH" for c in o.bound_box), key=lambda v: v.z)
glow_d = bpy.data.lights.new("lamp_glow", "POINT"); glow_d.energy = 60; glow_d.color = SODIUM; glow_d.shadow_soft_size = 0.06
glow = bpy.data.objects.new("lamp_glow", glow_d); scene.collection.objects.link(glow)
far_d = bpy.data.lights.new("far", "POINT"); far_d.energy = 900; far_d.color = SODIUM; far_d.shadow_soft_size = 0.2
far = bpy.data.objects.new("far", far_d); far.location = (-13.6, 6.1, 5.2); scene.collection.objects.link(far)
far3 = bpy.data.objects.new("far3", far_d); far3.location = (15.6, 7.1, 5.2); scene.collection.objects.link(far3)
# a cool city spill from behind (sky and distant buildings), low
rim = area("rim", (-4, -6, 3.0), (math.radians(65), 0, math.radians(-35)), 6, 420, (0.50, 0.64, 1.0), "SQUARE")

def find_head():
    # the lamp head: the mesh point furthest from the pole axis near the top
    pts = [(o.matrix_world @ Vector(c)) for o in lamp_objs if o.type == "MESH" for c in o.bound_box]
    top = [p for p in pts if p.z > LAMP_H - 0.6]
    far_ = max(top, key=lambda p: (p.x - LAMP_POS.x) ** 2 + (p.y - LAMP_POS.y) ** 2)
    return far_
hd = find_head()
lamp_spot.location = (LAMP_POS.x, LAMP_POS.y, 3.12)
glow.location = (LAMP_POS.x, LAMP_POS.y, 3.27)
# the bulbs glow: emission on the lamp model's own bulb material (the main lamp's is keyed with the flicker)
BULBS = []
for m_ in bpy.data.materials:
    if m_.name.startswith("street_lamp_01_bulb"):
        b_ = m_.node_tree.nodes.get("Principled BSDF")
        if b_:
            b_.inputs["Emission Color"].default_value = (1.0, 0.55, 0.22, 1)
            b_.inputs["Emission Strength"].default_value = 40.0
            BULBS.append(b_)
MAIN_BULB = BULBS[0] if BULBS else None

# ---------------------------------------------------------------- camera
cam_d = bpy.data.cameras.new("cam"); cam = bpy.data.objects.new("cam", cam_d); scene.collection.objects.link(cam); scene.camera = cam
cam_d.sensor_width = 36
cam_d.dof.use_dof = True
target = bpy.data.objects.new("target", None); scene.collection.objects.link(target)
tc_ = cam.constraints.new("TRACK_TO"); tc_.target = target; tc_.track_axis = "TRACK_NEGATIVE_Z"; tc_.up_axis = "UP_Y"
cam_d.dof.focus_object = target

def ease(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)
def ease_out(x): x = max(0.0, min(1.0, x)); return 1 - (1 - x) ** 3
def ease_io(x): x = max(0.0, min(1.0, x)); return 4 * x ** 3 if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2
def lerpv(a, b, k): return Vector(a).lerp(Vector(b), k)

def key(obj, f, loc=None, rot=None):
    if loc is not None: obj.location = loc; obj.keyframe_insert("location", frame=f)
    if rot is not None: obj.rotation_euler = rot; obj.keyframe_insert("rotation_euler", frame=f)

def spin_wheels(f, angle):
    for wh in wheels:
        wh.rotation_euler = (0, angle, 0); wh.keyframe_insert("rotation_euler", frame=f)

def linear_all():
    for o in bpy.data.objects:
        ad = o.animation_data
        if ad and ad.action:
            for fc in ad.action.fcurves:
                for kp in fc.keyframe_points: kp.interpolation = "LINEAR"
    for m_ in bpy.data.materials:
        ad = m_.node_tree.animation_data if m_.node_tree else None
        if ad and ad.action:
            for fc in ad.action.fcurves:
                for kp in fc.keyframe_points: kp.interpolation = "CONSTANT"
    for ld in bpy.data.lights:
        ad = ld.animation_data
        if ad and ad.action:
            for fc in ad.action.fcurves:
                for kp in fc.keyframe_points: kp.interpolation = "CONSTANT"

scene.render.use_motion_blur = True
scene.render.motion_blur_shutter = 0.5
SHOTS = {}
def shot(name, n):
    def deco(fn): SHOTS[name] = (fn, n); return fn
    return deco

def lamp_level(f, v):
    lamp_spot_d.energy = 2600 * v; lamp_spot_d.keyframe_insert("energy", frame=f)
    glow_d.energy = 60 * v; glow_d.keyframe_insert("energy", frame=f)
    if MAIN_BULB:
        MAIN_BULB.inputs["Emission Strength"].default_value = 40.0 * v
        MAIN_BULB.inputs["Emission Strength"].keyframe_insert("default_value", frame=f)

REST = (0.0, 0.0, 0.0)

@shot("S1", 60)   # the lamp flickers on, tilt down the pole to the board on the concrete
def s1(n):
    bp = Vector((LAMP_POS.x + 1.1, LAMP_POS.y - 2.3, 0))
    board.location = bp; board.rotation_euler = (0, 0, math.radians(-24))
    flick = {0: 0, 5: 0.0, 6: 0.55, 7: 0.1, 8: 0.0, 10: 0.0, 11: 0.8, 12: 0.3, 13: 1.0, 14: 0.6, 15: 1.0}
    hd_ = Vector(lamp_spot.location)
    for f in range(n + 1):
        v = 1.0 if f > 15 else flick[max(x for x in flick if x <= f)]
        lamp_level(f, v)
        s = ease_io(f / n)
        cam_pos = lerpv(bp + Vector((-1.2, -1.5, 0.28)), bp + Vector((-0.95, -1.05, 0.42)), s)
        tgt = lerpv(hd_ + Vector((0, 0, -0.1)), bp + Vector((0.05, 0.0, 0.05)), ease_io((f - 14) / (n - 14)))
        key(cam, f, cam_pos); key(target, f, tgt)
    cam_d.lens = 22; cam_d.dof.aperture_fstop = 4.0
    spin_wheels(0, 0)

@shot("S2", 30)   # macro: a wheel starts to spin, the bearing glints
def s2(n):
    board.location = REST; board.rotation_euler = (0, 0, 0)
    for f in range(n + 1):
        a = -0.9 * (f / n) ** 2 * 7.0
        spin_wheels(f, a)
        s = ease_io(f / n)
        key(cam, f, lerpv((TRUCK_X + 0.16, 0.36, 0.05), (TRUCK_X + 0.11, 0.33, 0.046), s))
        key(target, f, lerpv((TRUCK_X + 0.005, 0.137, WR + 0.002), (TRUCK_X, 0.137, WR), s))
    lamp_level(0, 1)
    cam_d.lens = 85; cam_d.dof.aperture_fstop = 4.5

@shot("S3", 30)   # the truck from the front, low: hanger, kingpin, orange bushings; a slow lateral slide
def s3(n):
    board.location = REST; board.rotation_euler = (0, 0, 0)
    for f in range(n + 1):
        s = ease_io(f / n)
        key(cam, f, lerpv((TRUCK_X + 0.34, -0.12, 0.03), (TRUCK_X + 0.33, 0.06, 0.035), s))
        key(target, f, (TRUCK_X + 0.01, 0.0, 0.052))
        spin_wheels(f, -2.0 - 4.0 * f / n)
    lamp_level(0, 1)
    cam_d.lens = 60; cam_d.dof.aperture_fstop = 4.0

@shot("S4", 60)   # ground level: the board rolls in from the dark and passes the lens
def s4(n):
    y0 = LAMP_POS.y - 1.6
    for f in range(n + 1):
        t = f / n
        x = -4.0 + 8.0 * (t ** 0.92)
        key(board, f, (x, y0, 0), (0, 0, 0))
        spin_wheels(f, -(x + 4.0) / WR)
        key(cam, f, lerpv((3.0, y0 - 0.42, 0.075), (2.95, y0 - 0.44, 0.08), t))
        key(target, f, lerpv((-1.0, y0 + 0.25, 0.08), (2.7, y0 + 0.15, 0.08), ease_io((t - 0.25) / 0.75)))
    lamp_level(0, 1)
    cam_d.lens = 24; cam_d.dof.aperture_fstop = 2.8
    cam_d.dof.focus_object = board

@shot("S6", 45)   # macro along the nose edge: seven plies, the middle one orange
def s6(n):
    board.location = REST; board.rotation_euler = (0, 0, 0)
    scene.render.use_motion_blur = False
    zc = deck.location.z
    for f in range(n + 1):
        s = ease_io(f / n)
        x0 = 0.16 + 0.07 * s
        ez = zc + surf_z(x0, -WD / 2) - TH / 2
        key(cam, f, (x0 + 0.13, -WD / 2 - 0.15, ez + 0.035))
        key(target, f, (x0, -half_width(x0) - 0.002, ez))
    lamp_level(0, 1)
    cam_d.lens = 70; cam_d.dof.aperture_fstop = 16.0

@shot("S7", 45)   # behind the tail, looking down the board: the dish of the concave between the rails
def s7(n):
    board.location = REST; board.rotation_euler = (0, 0, 0)
    zc = deck.location.z
    for f in range(n + 1):
        s = ease_io(f / n)
        key(cam, f, lerpv((0.80, 0.03, zc + 0.115), (0.74, 0.0, zc + 0.15), s))
        key(target, f, (-0.12, 0.0, zc + 0.005))
    lamp_level(0, 1)
    cam_d.lens = 45; cam_d.dof.aperture_fstop = 8.0

@shot("S8", 30)   # the board lies upside down; the camera slides over the printed underside
def s8(n):
    board.rotation_euler = (math.pi, 0, 0)
    board.location = (0, 0, deck.location.z + surf_z(0, WD / 2) + 0.0005)
    scene.render.use_motion_blur = False
    for f in range(n + 1):
        s = ease_io(f / n)
        key(cam, f, lerpv((-0.16, -0.2, 0.40), (0.06, -0.19, 0.41), s))
        key(target, f, lerpv((-0.14, 0.0, 0.06), (0.08, 0.0, 0.06), s))
        spin_wheels(f, 1.5 * f / n)
    lamp_level(0, 1)
    cam_d.lens = 40; cam_d.dof.aperture_fstop = 4.0

BX = (BARRIER_X[0] + BARRIER_X[1]) / 2
@shot("S9", 60)   # slow motion: off the kicker, over the barrier, a shove-it against the lamp
def s9(n):
    x0 = KICK_X + KICK_L + 0.05; x1 = BARRIER_X[1] + 1.4
    apex = BARRIER_H + 0.45
    for f in range(n + 1):
        t = f / n
        x = x0 + (x1 - x0) * (0.12 + 0.66 * t)
        u = (x - x0) / (x1 - x0)
        z = KICK_H + (apex - KICK_H) * (1 - (2 * u - 1) ** 2)
        yaw = math.radians(12 + 330 * ease_io(t))
        roll = math.radians(14 * math.sin(t * math.pi))
        pitch = math.radians(-14 + 18 * t)
        key(board, f, (x, 0.0, z), (roll, pitch, yaw))
        spin_wheels(f, -20 - 3 * f / n)
        key(cam, f, lerpv((BX - 0.35, -2.45, 0.2), (BX - 0.15, -2.3, 0.24), t))
        key(target, f, lerpv((BX - 0.3, 0.0, 1.05), (BX, 0.0, 1.0), t))
    lamp_level(0, 1)
    scene.render.motion_blur_shutter = 0.15
    cam_d.lens = 24; cam_d.dof.aperture_fstop = 8.0
    cam_d.dof.focus_object = board

@shot("S10", 60)  # it lands close to the lens, low, and rolls away under the lamp
def s10(n):
    xl = BARRIER_X[1] + 1.4
    for f in range(n + 1):
        t = f / n
        if f < 4:
            z = 0.06 * (1 - f / 4) ** 2; pitch = math.radians(-5 * (1 - f / 4))
        else:
            z = 0.0; pitch = 0.0
        d = 2.6 * (1 - (1 - t) ** 1.6)
        x = xl + d * 0.8; y = d * 0.6
        key(board, f, (x, y, z), (0, pitch, math.radians(37)))
        spin_wheels(f, -d / WR)
        key(cam, f, lerpv((xl - 0.5, -0.45, 0.07), (xl - 0.48, -0.43, 0.08), t))
        key(target, f, lerpv((xl, 0.0, 0.08), (xl + 1.9, 1.3, 0.12), ease_io(t)))
    lamp_level(0, 1)
    cam_d.lens = 35; cam_d.dof.aperture_fstop = 2.8
    cam_d.dof.focus_object = board

@shot("S11", 1)   # pack shot: the board stands against the barrier under the lamp (a still; the push is done in the edit)
def s11(n):
    for o in bpy.data.objects:
        if o.name.startswith("kicker") or o.name.startswith("lip"): o.hide_render = True
    bx = BARRIER_X[0] - 0.30
    board.location = (bx, -0.55, 0.0)
    board.rotation_euler = (0, math.radians(-72), math.radians(180 - 8))
    bpy.context.view_layer.update()
    pts = [(o.matrix_world @ Vector(c)).z for o in [deck] + wheels for c in o.bound_box]
    board.location.z -= min(pts) - 0.001
    key(board, 0, board.location.copy(), board.rotation_euler.copy())
    key(cam, 0, (bx - 1.55, -2.35, 0.42)); key(target, 0, (bx + 0.25, -0.35, 0.5))
    lamp_level(0, 1)
    cam_d.lens = 35; cam_d.dof.aperture_fstop = 4.0
    cam_d.dof.focus_object = board

@shot("S5", 1)    # a plate for the name: the underside close and tilted (a still)
def s5(n):
    board.location = (0, 0, deck.location.z + surf_z(0, WD / 2) + 0.0005); board.rotation_euler = (math.pi, 0, math.radians(-8))
    key(board, 0, board.location.copy(), board.rotation_euler.copy())
    key(cam, 0, (-0.15, -0.55, 0.36)); key(target, 0, (0.05, 0.0, 0.07))
    lamp_level(0, 1)
    cam_d.lens = 50; cam_d.dof.aperture_fstop = 2.8

fn, n = SHOTS[SHOT]
fn(n)
linear_all()
scene.frame_start = 0; scene.frame_end = max(0, n - 1)
if FRAMES:
    a, b = map(int, FRAMES.split("-")); scene.frame_start, scene.frame_end = a, b
os.makedirs(OUT, exist_ok=True)
scene.render.filepath = os.path.join(OUT, "f")
meta = {"shot": SHOT, "frames": n, "lamp_h": LAMP_H, "barrier_h": BARRIER_H, "barrier_x": BARRIER_X}
# for the concave shot: project the deck's cross-section at x=0 into the frame (the edit traces it)
if SHOT == "S7":
    from bpy_extras.object_utils import world_to_camera_view
    track = []
    for f in range(scene.frame_start, scene.frame_end + 1):
        scene.frame_set(f)
        pts = []
        for j in range(21):
            y = -WD / 2 + WD * j / 20
            p = board.matrix_world @ deck.matrix_local @ Vector((-0.05, y, surf_z(-0.05, y)))
            c = world_to_camera_view(scene, cam, p)
            pts.append([round(c.x, 5), round(1 - c.y, 5)])
        track.append(pts)
    meta["concave"] = track
json.dump(meta, open(os.path.join(OUT, "meta.json"), "w"))
if "--blend" in argv:
    pass
if "--norender" not in argv:
    bpy.ops.render.render(animation=True)
