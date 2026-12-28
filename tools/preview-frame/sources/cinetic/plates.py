"""Vigil: the lighthouse on its rock and the three keepers, as plates with alpha, one light at a time.
blender -b --disable-autoexec --factory-startup -P plates.py -- <assets> <out> <tower|men> [samples] [scale]"""
import bpy, sys, math, random, glob
from mathutils import Vector, noise, Matrix
a = sys.argv[sys.argv.index('--')+1:]; A, OUT, WHAT = a[:3]; SPP = int(a[3]) if len(a) > 3 else 64; SC = float(a[4]) if len(a) > 4 else 1
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; random.seed(5)
sc.render.engine = 'CYCLES'; c = sc.cycles; c.samples = SPP; c.use_denoising = True; c.device = 'CPU'; c.max_bounces = 5
sc.view_settings.view_transform = 'Standard'; sc.render.film_transparent = True; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
w = bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True; BG = w.node_tree.nodes['Background']
def mat(name, col=(.5,)*3, rough=.7, **k):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough
    for q, v in k.items(): b.inputs[q.replace('_', ' ')].default_value = v
    return m
def tex(m, name, scale, bump=.0, tint=None, proj='BOX'):
    n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale,)*3; l.new(tc.outputs['Object'], mp.inputs[0])
    def im(k, data):
        t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(glob.glob(f'{A}/{name}/*{k}*.jpg')[0]); t.projection = proj; t.projection_blend = .3
        if data: t.image.colorspace_settings.name = 'Non-Color'
        l.new(mp.outputs[0], t.inputs[0]); return t
    d = im('diff', 0); r = im('rough', 1); l.new(r.outputs[0], b.inputs['Roughness'])
    return d, r, tc
def add(name, v, f, m, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update(); me.materials.append(m); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    if smooth: me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
    return o
def lathe(name, prof, m, seg=96, at=(0, 0, 0)):
    v, f = [], []
    for r, z in prof:
        for j in range(seg): q = 2*math.pi*j/seg; v.append((at[0]+r*math.cos(q), at[1]+r*math.sin(q), at[2]+z))
    for i in range(len(prof)-1):
        for j in range(seg): k = (j+1) % seg; f.append((i*seg+j, i*seg+k, (i+1)*seg+k, (i+1)*seg+j))
    o = add(name, v, f, m); mod = o.modifiers.new('e', 'EDGE_SPLIT'); mod.split_angle = .6; return o
def box(x, y, z, sx, sy, sz, m, rot=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z), rotation=(0, 0, rot)); o = bpy.context.object; o.scale = (sx, sy, sz); o.data.materials.append(m); b = o.modifiers.new('b', 'BEVEL'); b.width = .02; return o
def light(kind, loc, target, power, col, size=1, vis=False):
    d = bpy.data.lights.new('L', kind); d.energy = power; d.color = col
    if kind == 'AREA': d.size = size
    elif kind == 'SUN': d.angle = size
    else: d.shadow_soft_size = size
    o = bpy.data.objects.new('L', d); o.location = loc; o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = vis; sc.collection.objects.link(o); o.hide_render = True; return o
def gltf(name):
    s = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=glob.glob(f'{A}/{name}/*.gltf')[0]); return [o for o in bpy.data.objects if o not in s]
def cam(loc, tgt, lens, w_, h_):
    d = bpy.data.cameras.new('C'); d.lens = lens; o = bpy.data.objects.new('C', d); o.location = loc; o.rotation_euler = (Vector(tgt)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o); sc.camera = o; d.clip_end = 2000
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = w_, h_, round(100*SC)
def shoot(name, lights, sky=0):
    for o in ALL: o.hide_render = o not in lights
    BG.inputs[1].default_value = sky; sc.render.filepath = f'{OUT}/{name}.png'; bpy.ops.render.render(write_still=True)

if WHAT == 'tower':
    # a masonry tower, 34 m: battered foot, gallery on corbels, lantern room, cupola. Whitewash gone to grey
    m = mat('wall'); d, r, tc = tex(m, 'plastered_wall_04', .22); n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']
    hs = n.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = .45; hs.inputs['Value'].default_value = 1.15; l.new(d.outputs[0], hs.inputs['Color'])
    # rain streaks: noise stretched down the wall, and blocks under the wash
    mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.6, 1.6, .06); l.new(tc.outputs['Object'], mp.inputs[0]); ns = n.new('ShaderNodeTexNoise'); ns.inputs['Detail'].default_value = 9; ns.inputs['Scale'].default_value = 1.8; l.new(mp.outputs[0], ns.inputs['Vector'])
    rp = n.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = .38; rp.color_ramp.elements[0].color = (.16, .14, .12, 1); rp.color_ramp.elements[1].position = .60; l.new(ns.outputs[0], rp.inputs[0])
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = .85; l.new(hs.outputs[0], mx.inputs[6]); l.new(rp.outputs[0], mx.inputs[7]); l.new(mx.outputs[2], b.inputs['Base Color'])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .06; l.new(d.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    iron = mat('iron', (.018, .02, .023), .45, Metallic=.6); glass = mat('glass', (1, 1, 1), .02, Transmission_Weight=1, IOR=1.1); dark = mat('dark', (.006, .007, .008), .5); brass = mat('lens', (.9, .95, 1), .05, Transmission_Weight=.7)
    H = 27.; prof = []
    for i in range(90):
        t = i/89; rr = 3.05-1.05*t**.85+1.0*max(0, 1-t/.10)**2.2; prof.append((rr, H*t))
        if i % 6 == 0 and 4 < i < 86: prof += [(rr-.012, H*t+.01), (rr-.012, H*t+.06), (rr, H*t+.07)]
    prof += [(2.12, H), (2.12, H+.25), (2.35, H+.4), (2.75, H+.95), (2.95, H+1.05), (2.95, H+1.35), (0, H+1.35)]; lathe('tower', prof, m)
    for k in range(24): q = 2*math.pi*k/24; box(2.45*math.cos(q), 2.45*math.sin(q), H+.62, .75, .18, .55, m, q)
    z = H+1.35
    for rr, zz, th in ((2.85, 1.12, .045), (2.85, .75, .025), (2.85, .38, .025)):
        bpy.ops.mesh.primitive_torus_add(major_radius=rr, minor_radius=th, major_segments=96, location=(0, 0, z+zz)); bpy.context.object.data.materials.append(iron)
    for k in range(28): q = 2*math.pi*k/28; bpy.ops.mesh.primitive_cylinder_add(radius=.028, depth=1.12, location=(2.85*math.cos(q), 2.85*math.sin(q), z+.56)); bpy.context.object.data.materials.append(iron)
    lathe('base', [(1.75, z), (1.75, z+.9), (1.85, z+.95), (1.85, z+1.05), (0, z+1.05)], m)
    zl = z+1.05; Lh = 2.7
    for k in range(12):
        q = 2*math.pi*k/12; bpy.ops.mesh.primitive_cylinder_add(radius=.045, depth=Lh, location=(1.62*math.cos(q), 1.62*math.sin(q), zl+Lh/2)); bpy.context.object.data.materials.append(iron)
    for zz in (0, .9, 1.8, 2.7): bpy.ops.mesh.primitive_torus_add(major_radius=1.62, minor_radius=.04, major_segments=72, location=(0, 0, zl+zz)); bpy.context.object.data.materials.append(iron)
    lathe('optic', [(0, zl+.1), (.55, zl+.15), (.8, zl+.7), (.88, zl+1.3), (.8, zl+1.9), (.5, zl+2.4), (0, zl+2.45)], brass)
    zc = zl+Lh; lathe('roof', [(1.9, zc-.06), (1.95, zc), (1.9, zc+.1)]+[(1.75*math.cos(t*math.pi/2)**.8, zc+.1+1.35*math.sin(t*math.pi/2)) for t in [i/14 for i in range(14)]]+[(.22, zc+1.45), (.30, zc+1.65), (.22, zc+1.9), (.04, zc+2.0), (.03, zc+3.3), (0, zc+3.32)], iron)
    for zz, q in ((5.5, -1.75), (12.5, -1.4), (19.5, -1.75)):
        R = 3.05-1.05*(zz/H)**.85; x, y = R*math.cos(q), R*math.sin(q); box(x, y, zz, .4, .75, 1.35, dark, q); box(x*1.01, y*1.01, zz-.78, .5, 1.05, .16, m, q); box(x*1.01, y*1.01, zz+.78, .5, 1.05, .2, m, q)
    q = -1.62; R = 3.95; box(R*math.cos(q), R*math.sin(q), 1.2, .5, 1.25, 2.5, dark, q)
    TOWER = [o for o in sc.objects if o.type == 'MESH']
    # the rock it stands on
    rk = mat('rock'); d, r, tc = tex(rk, 'rock_boulder_cracked', .16); n, l = rk.node_tree.nodes, rk.node_tree.links; b = n['Principled BSDF']; hs = n.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = .5; hs.inputs['Value'].default_value = .42; l.new(d.outputs[0], hs.inputs['Color']); l.new(hs.outputs[0], b.inputs['Base Color'])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .9; bp.inputs['Distance'].default_value = .16; l.new(d.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal']); l.remove(b.inputs['Roughness'].links[0]); b.inputs['Roughness'].default_value = .38
    NX, NY = 420, 300; v, f = [], []
    def hgt(x, y):
        p = Vector((x*.16, y*.16, 3.3)); wx = x+1.6*noise.noise(p*2.1); wy = y+1.6*noise.noise(p*2.1+Vector((9, 2, 0))); e = math.hypot(wx/12.5, wy/8.5)
        base = 3.3*max(0, 1-e**1.7)-2.6*max(0, e-.9)
        q = Vector((wx*.42, wy*.42, 1.)); rg = 1-2*abs(noise.noise(q)); rg += .5*(1-2*abs(noise.noise(q*2.1))); rg += .25*(1-2*abs(noise.noise(q*4.3)))+.12*noise.noise(q*9)
        fl = min(1, max(0, (math.hypot(x, y)-3.6)/2.2)); h = base+fl*(rg*.95-.75)
        st = .55; k = math.floor(h/st); u = h/st-k; h2 = st*(k+min(1, max(0, (u-.25)/.35))); return h*.35+h2*.65-.9
    for i in range(NX+1):
        for j in range(NY+1): x, y = -17+34*i/NX, -12+24*j/NY; v.append((x, y, hgt(x, y)))
    for i in range(NX):
        for j in range(NY): k = i*(NY+1)+j; f.append((k, k+NY+1, k+NY+2, k+1))
    add('rock', v, f, rk)
    src = [o for o in gltf('coast_rocks_05') if o.type == 'MESH'][0]; src.hide_render = True
    for k in range(20):
        o = src.copy(); sc.collection.objects.link(o); o.parent = None; o.hide_render = False; q = random.uniform(0, 6.28); rad = random.uniform(.55, 1.0); x, y = 12*rad*math.cos(q), 8*rad*math.sin(q); g = random.uniform(1.6, 4.2)/4; o.rotation_mode = 'XYZ'; o.rotation_euler = (src.matrix_world.to_euler().x+random.uniform(-.3, .3), random.uniform(-.3, .3), q); o.scale = (g, g, g*1.6); o.location = (x, y, hgt(x, y)-.3)
    cam((0, -75, 3.2), (0, 0, 15.2), 60, 1080, 1160)
    moon = light('SUN', (-30, 25, 40), (0, 0, 8), 2.6, (.72, .84, 1), .02); moon2 = light('SUN', (-40, -20, 22), (0, 0, 8), .55, (.72, .84, 1), .1)
    lamp = light('POINT', (0, -.0, zl+1.3), (0, 0, 0), 9000, (1, .82, .55), .5); low = light('AREA', (0, -26, .5), (0, 0, 8), 5200, (1, .84, .6), 12)
    ALL = [moon, moon2, lamp, low]; BG.inputs[0].default_value = (.45, .62, 1, 1)
    ROCK = [o for o in sc.objects if o.type == 'MESH' and o not in TOWER and o is not src]
    for o in ROCK: o.hide_render = True
    shoot('tower_moon', [moon, moon2], .10); shoot('tower_lamp', [lamp])
    for o in TOWER: o.hide_render = True
    for o in ROCK: o.hide_render = False
    shoot('rock_moon', [moon, moon2], .10)
    for o in ROCK: o.hide_render = True
    for k in range(7):          # sea stacks, one per letter
        W0 = random.uniform(2.6, 4.2); HH = random.uniform(5.2, 9.5); v, f = [], []; N, M = 90, 160
        for i in range(N+1):
            t = i/N; r0 = W0*(1-.62*t**1.6)*(1 if t < 1 else .02)
            for j in range(M): q = 2*math.pi*j/M; p = Vector((math.cos(q)*r0*.35+k*7, math.sin(q)*r0*.35, t*HH*.33)); g = 1+.55*noise.noise(p*1.1)+.28*(1-2*abs(noise.noise(p*2.6)))+.10*(1-2*abs(noise.noise(p*6))); v.append(((k-3)*12.5+r0*g*math.cos(q)+t*1.4*noise.noise((k*3.1, t*2, 0)), r0*g*math.sin(q), HH*t*(1-.10*abs(noise.noise(p*2)))-1))
        for i in range(N):
            for j in range(M): kk = (j+1) % M; f.append((i*M+j, i*M+kk, (i+1)*M+kk, (i+1)*M+j))
        v.append(((k-3)*12.5+1.4*noise.noise((k*3.1, 2, 0)), 0, HH*.97-1)); f += [(N*M+j, N*M+(j+1) % M, len(v)-1) for j in range(M)]; add('stack', v, f, rk)
    sc.camera.data.type = 'ORTHO'; sc.camera.data.ortho_scale = 90; sc.camera.location = (0, -75, 4); sc.camera.rotation_euler = (math.pi/2, 0, 0); sc.render.resolution_x, sc.render.resolution_y = 2700, 360
    shoot('stacks_moon', [moon, moon2], .10)
else:
    # three men in oilskins: boots, long coat, sou'wester. Backlight makes the shape; the faces stay in the dark of the brim
    oil = mat('oil', (.035, .032, .024), .34, Coat_Weight=.35, Coat_Roughness=.3); skin = mat('skin', (.10, .075, .06), .7); boot = mat('boot', (.012, .012, .013), .35); beard = mat('beard', (.10, .095, .09), .9)
    n, l = oil.node_tree.nodes, oil.node_tree.links; ns = n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 7; ns.inputs['Detail'].default_value = 7; bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .35; bp.inputs['Distance'].default_value = .02
    tc = n.new('ShaderNodeTexCoord'); l.new(tc.outputs['Object'], ns.inputs['Vector']); l.new(ns.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], n['Principled BSDF'].inputs['Normal'])
    def loft(secs, m, seg=120, fold=None, name='loft'):
        v, f = [], []
        for i, (cx, cy, z, rx, ry) in enumerate(secs):
            for j in range(seg):
                q = 2*math.pi*j/seg; k = 1+(fold(q, z) if fold else 0); v.append((cx+rx*k*math.cos(q), cy+ry*k*math.sin(q), z))
        for i in range(len(secs)-1):
            for j in range(seg): k = (j+1) % seg; f.append((i*seg+j, i*seg+k, (i+1)*seg+k, (i+1)*seg+j))
        f += [tuple(range(seg-1, -1, -1)), tuple(range((len(secs)-1)*seg, len(secs)*seg))]
        return add(name, v, f, m)
    def interp(keys, z):
        for p, q in zip(keys, keys[1:]):
            if p[0] <= z <= q[0]: t = (z-p[0])/(q[0]-p[0]); t = t*t*(3-2*t); return [a_+(b_-a_)*t for a_, b_ in zip(p[1:], q[1:])]
        return keys[-1][1:]
    def tube(pts, rad, m, seg=40, name='arm', crease=.05, sd=0):
        P = [Vector(p) for p in pts]; N = 60; C = []; 
        for i in range(N+1):
            t = i/N*(len(P)-1); k = min(int(t), len(P)-2); u = t-k; p0, p1, p2, p3 = P[max(0, k-1)], P[k], P[k+1], P[min(len(P)-1, k+2)]
            C.append(.5*((2*p1)+(p2-p0)*u+(2*p0-5*p1+4*p2-p3)*u*u+(3*p1-p0-3*p2+p3)*u**3))
        v, f = [], []
        for i, p in enumerate(C):
            t = (C[min(i+1, N)]-C[max(i-1, 0)]).normalized(); s = t.cross(Vector((0, 1, .02))).normalized(); u = s.cross(t); u0 = i/N; r0 = rad[0]+(rad[1]-rad[0])*u0
            for j in range(seg):
                q = 2*math.pi*j/seg; k = 1+crease*noise.noise((math.cos(q)*1.2+sd, math.sin(q)*1.2, u0*9))+crease*.6*math.sin(u0*34+2*math.sin(q)+sd)*math.exp(-((u0-.5)/.2)**2); v.append(p+(s*math.cos(q)+u*math.sin(q))*r0*k)
        for i in range(N):
            for j in range(seg): k = (j+1) % seg; f.append((i*seg+j, i*seg+k, (i+1)*seg+k, (i+1)*seg+j))
        f += [tuple(range(seg-1, -1, -1)), tuple(range(N*seg, (N+1)*seg))]; return add(name, v, f, m)
    def ball(p, r, m, s=(1, 1, 1)):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=r, location=p); o = bpy.context.object; o.scale = s; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
    def man(x, tall, wide, lean, arms, sd, head=0.):
        before = set(sc.objects)
        K = [(.13, .325, .24), (.24, .31, .23), (.55, .285, .215), (.92, .245, .185), (1.10, .235, .175), (1.30, .262, .18), (1.42, .262, .165), (1.475, .20, .13), (1.52, .105, .10), (1.56, .082, .085)]
        zs = [.13+i*(1.56-.13)/150 for i in range(151)]
        def fold(q, z):
            d = max(0, (1.12-z)/.88); up = math.exp(-((z-1.2)/.14)**2)
            return d**1.1*(.055*math.sin(7*q+sd+1.4*noise.noise((sd, z*1.6, 0)))+.035*math.sin(13*q+2.1*sd+2*z))+.06*noise.noise((math.cos(q)*1.7+sd, math.sin(q)*1.7, z*3.2))+.02*up*math.sin(z*60+3*math.cos(q))
        loft([(lean*(z-.24)*.5, .02*math.sin(z*2), z, *interp(K, z)) for z in zs], oil, fold=fold)
        top = Vector((lean*.62, 0, 0))
        # storm collar and shoulder cape
        loft([(lean*(z-.24)*.5, 0, z, r1, r2) for z, r1, r2 in ((1.17, .335, .235), (1.19, .338, .238), (1.27, .318, .225), (1.36, .292, .205), (1.43, .25, .175), (1.485, .165, .135), (1.53, .115, .115), (1.60, .125, .125), (1.605, .115, .115))], oil, fold=lambda q, z: .03*math.sin(6*q+sd)*max(0, 1.4-z)*4+.04*noise.noise((math.cos(q)*2+sd, math.sin(q)*2, z*4)))
        hx = lean*.66+head*.02; ball((hx, -.01, 1.665), .098, skin, (.88, 1.02, 1.18)); ball((hx+head*.01, -.055, 1.60), .078, beard, (.95, .8, 1.15)); ball((hx, -.105, 1.665), .02, skin, (.8, 1, 1.3))
        # sou'wester: a deep crown, a brim that is short in front and long over the neck
        v, f = [], []; seg = 72; pr = [(0, .165), (.045, .16), (.082, .135), (.105, .09), (.114, .045), (.118, .012), (.135, -.002), (.165, -.02), (.19, -.036), (.186, -.043), (.112, -.004)]
        for i, (r_, z_) in enumerate(pr):
            for j in range(seg):
                q = 2*math.pi*j/seg; back = max(0, math.sin(q)); fr = max(0, -math.sin(q)); e = max(0, (r_-.118)/.072); rr = r_*(1+e*(.62*back**1.5-.02*fr)); v.append((hx+rr*math.cos(q)*1.0, rr*math.sin(q)*1.06-.005, 1.70+z_-e*.11*back**1.4-e*.012*math.sin(2*q+sd)+(0 if i < 6 else -.012*abs(math.cos(q))*e)))
        for i in range(len(pr)-1):
            for j in range(seg): k = (j+1) % seg; f.append((i*seg+j, i*seg+k, (i+1)*seg+k, (i+1)*seg+j))
        add('hat', v, f, oil)
        for s in (-1, 1):
            loft([(s*.115+lean*.05, .01-.02*(z < .08), z, r1, r2) for z, r1, r2 in ((0, .062, .125), (.03, .065, .13), (.07, .062, .115), (.12, .06, .078), (.3, .072, .078), (.5, .085, .09))], boot, 40)
            sh = Vector((s*.245+lean*.6, 0, 1.40)); pts = [sh]+[Vector(p) for p in arms[0 if s < 0 else 1]]; tube([Vector((s*.13+lean*.6, 0, 1.43)), Vector((s*.215+lean*.6, 0, 1.405))]+pts[1:], (.094, .064), oil, sd=sd+s, name='loft'); h = pts[-1]; d_ = (pts[-1]-pts[-2]).normalized(); ball(h+d_*.03, .046, skin, (.8, .9, 1.2))
        cl = [o for o in set(sc.objects)-before if o.name.startswith('loft') and o.data.materials[0] == oil]
        bpy.ops.object.select_all(action='DESELECT')
        for o in cl: o.select_set(True)
        bpy.context.view_layer.objects.active = cl[0]; bpy.ops.object.join(); o = bpy.context.object; mo = o.modifiers.new('r', 'REMESH'); mo.mode = 'VOXEL'; mo.voxel_size = .006; mo.use_smooth_shade = True; sm = o.modifiers.new('s', 'SMOOTH'); sm.factor = .5; sm.iterations = 5
        e = bpy.data.objects.new('m', None); sc.collection.objects.link(e)
        for o in set(sc.objects)-before-{e}:
            if o.parent is None: o.parent = e
        e.scale = (wide*tall, wide*tall, tall); e.location = (x, 0, 0); return e
    hang = lambda s, o=.05: [(s*(.27+o), -.01, 1.16), (s*(.28+o), -.06, .84)]
    who = a[5] if len(a) > 5 else 'abc'
    if 'a' in who: man(-1.05*0, 1.0, 1.02, -.02, (hang(-1), [(.37, -.06, 1.20), (.60, -.14, 1.17)]), 1.3, 1) if who == 'a' else None
    if who == 'b': man(0, .93, 1.12, .03, (hang(-1, .06), hang(1, .06)), 4.1, -1)
    if who == 'c': man(0, 1.06, .94, .0, (hang(-1, .02), hang(1, .03)), 7.7, 0)
    cam((.1, -9, 1.02), (.1, 0, .955), 128, 1000, 1200)
    if who == 'a':     # the lamp he carries: scanned, hangs from his right hand
        L = gltf('vintage_oil_lamp'); root = bpy.data.objects.new('lamp', None); sc.collection.objects.link(root)
        for o in L:
            if o.parent is None: o.parent = root
        bpy.context.view_layer.update(); pts = [o.matrix_world@Vector(q) for o in L if o.type == 'MESH' for q in o.bound_box]; hi = max(p.z for p in pts); lo = min(p.z for p in pts); print('LAMP', lo, hi); k = .40/(hi-lo); root.scale = (k,)*3; root.location = (.645, -.16, 1.14-hi*k)
        LP = (.645, -.16, 1.14-.24)
    else: LP = (1.6 if who == 'b' else -1.6, -.3, .9)
    key = light('AREA', (1.6, 7, 4.2), (0, 0, 1.0), 1500, (.90, .96, 1), .8); rim = light('AREA', (-3.2, 4, 2.4), (0, 0, 1.0), 260, (.7, .84, 1), 1.0)
    lan = light('POINT', LP, (0, 0, 0), 26 if who == 'a' else 14, (1, .56, .20), .035); fr = light('AREA', (-2.5, -8, 3), (0, 0, 1), 260, (.8, .9, 1), 3)
    ALL = [key, rim, lan, fr]; BG.inputs[0].default_value = (.45, .62, 1, 1)
    shoot(f'man_{who}_back', [key, rim], .05); shoot(f'man_{who}_warm', [lan]); shoot(f'man_{who}_front', [fr], .12)
