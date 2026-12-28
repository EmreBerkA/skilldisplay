# Kinetograph preview: the track and the runners, as top-down plates with alpha.
# blender -b --disable-autoexec --factory-startup -P runners.py -- <assets> <out> <plate|gate|bamboo|hair|continent|macro> [spp] [scale] [frame0 frame1]
# 1 unit = 100 px of the 1920x1080 film; 1 metre of race = 12.8 units.
import bpy, sys, math, random, numpy as np
from mathutils import Vector, noise
a = sys.argv[sys.argv.index('--')+1:]
A, OUT, WHAT = a[0], a[1], a[2]
SPP = int(a[3]) if len(a) > 3 else 64
SC = float(a[4]) if len(a) > 4 else 1.5
M = 12.8
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; c = sc.cycles
c.samples = SPP; c.use_denoising = True; c.device = 'CPU'; c.max_bounces = 8; c.transparent_max_bounces = 16
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - High Contrast'
sc.render.image_settings.file_format = 'PNG'

def img(p, data=False):
    i = bpy.data.images.load(f'{A}/{p}')
    if data: i.colorspace_settings.name = 'Non-Color'
    return i
def mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    return m, m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes['Principled BSDF']
def new(n, t, **k):
    x = n.new(t)
    for q, v in k.items(): setattr(x, q, v)
    return x
def ramp(n, stops):
    r = new(n, 'ShaderNodeValToRGB'); e = r.color_ramp.elements
    while len(e) < len(stops): e.new(0.5)
    for x, (p, col) in zip(e, stops): x.position = p; x.color = (*col, 1)
    return r
def mesh(name, v, f, m=None, smooth=True, uv=None):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update()
    if smooth: me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
    if uv is not None:
        l = me.uv_layers.new(name='UVMap'); idx = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', idx)
        l.data.foreach_set('uv', np.asarray(uv)[idx].ravel())
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    if m: me.materials.append(m)
    return o
def light(loc, target, size, power, col=(1, 1, 1), sy=None):
    d = bpy.data.lights.new('L', 'AREA'); d.size = size; d.energy = power; d.color = col
    if sy: d.shape = 'RECTANGLE'; d.size_y = sy
    o = bpy.data.objects.new('L', d); o.location = loc
    o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
def world(strength, rot=0):
    w = bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True; n, l = w.node_tree.nodes, w.node_tree.links
    e = new(n, 'ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(f'{A}/stadium_01/stadium_01_4k.hdr')
    mp = new(n, 'ShaderNodeMapping'); mp.inputs['Rotation'].default_value[2] = rot
    tc = new(n, 'ShaderNodeTexCoord'); l.new(tc.outputs['Generated'], mp.inputs[0]); l.new(mp.outputs[0], e.inputs[0])
    l.new(e.outputs[0], n['Background'].inputs[0]); n['Background'].inputs[1].default_value = strength
def topcam(cx, cy, w, h):
    d = bpy.data.cameras.new('C'); d.type = 'ORTHO'; d.ortho_scale = max(w, h); o = bpy.data.objects.new('C', d)
    o.location = (cx, cy, 30); sc.collection.objects.link(o); sc.camera = o
    sc.render.resolution_x = round(w*100*SC); sc.render.resolution_y = round(h*100*SC); sc.render.resolution_percentage = 100
def rig():  # floodlights: a low key from the upper left, a cool rim from the lower right
    world(0.35)
    light((-9, 12, 19), (6, 0, 0), 2.4, 8200, (1, .95, .88))
    light((20, -14, 12), (6, 0, 0), 3, 1900, (.80, .89, 1))
def catcher():
    o = mesh('catch', [(-40, -20, 0), (60, -20, 0), (60, 20, 0), (-40, 20, 0)], [(0, 1, 2, 3)]); o.is_shadow_catcher = True
    sc.render.film_transparent = True; sc.render.image_settings.color_mode = 'RGBA'
def tube(name, m, path, rad, seg=48, shape=None):
    """path: list of (pos, tangent-frame-free) along mostly +x; rad(i, ang) -> radius"""
    v, f, uv = [], [], []
    n = len(path)
    for i, p in enumerate(path):
        t = (path[min(i+1, n-1)]-path[max(i-1, 0)]).normalized(); s = t.cross(Vector((0, 0, 1))).normalized(); u = s.cross(t)
        for j in range(seg+1):
            q = 2*math.pi*j/seg; r = rad(i, q); v.append(p+(s*math.cos(q)+u*math.sin(q))*r); uv.append((i/n, j/seg))
    for i in range(n-1):
        for j in range(seg): k = i*(seg+1)+j; f.append((k, k+1, k+seg+2, k+seg+1))
    return mesh(name, v, f, m, uv=uv)

def track_mat(sx=8.4, sy=4.2, off=0.0, dark=1.0):
    m, n, l, b = mat('track')
    g = new(n, 'ShaderNodeNewGeometry'); mp = new(n, 'ShaderNodeMapping'); l.new(g.outputs['Position'], mp.inputs[0])
    mp.inputs['Scale'].default_value = (1/sx, 1/sy, 1); mp.inputs['Location'].default_value = (0.13, off, 0)
    def t(p, d): x = new(n, 'ShaderNodeTexImage'); x.image = img(p, d); l.new(mp.outputs[0], x.inputs[0]); return x
    col = t('running_track/running_track_diff_4k.jpg', False); nor = t('running_track/running_track_nor_gl_4k.jpg', True); ro = t('running_track/running_track_rough_4k.jpg', True)
    hs = new(n, 'ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = 1.75; hs.inputs['Value'].default_value = .5*dark; hs.inputs['Hue'].default_value = .505
    l.new(col.outputs[0], hs.inputs['Color'])
    # broad wear, so the tile never shows
    ns = new(n, 'ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = .28; ns.inputs['Detail'].default_value = 6; l.new(g.outputs['Position'], ns.inputs['Vector'])
    r = ramp(n, [(.3, (.84,)*3), (.7, (1.08,)*3)]); l.new(ns.outputs[0], r.inputs[0])
    mx = new(n, 'ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); mx.inputs[0].default_value = 1
    l.new(hs.outputs[0], mx.inputs[6]); l.new(r.outputs[0], mx.inputs[7]); l.new(mx.outputs[2], b.inputs['Base Color'])
    nm = new(n, 'ShaderNodeNormalMap'); nm.inputs[0].default_value = 1.4; l.new(nor.outputs[0], nm.inputs[1]); l.new(nm.outputs[0], b.inputs['Normal'])
    l.new(ro.outputs[0], b.inputs['Roughness'])
    return m
def paint(name='paint', col=(.86, .86, .82)):
    m, n, l, b = mat(name); b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = .55
    # worn paint: small flecks let the track through
    ns = new(n, 'ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 9; ns.inputs['Detail'].default_value = 8
    g = new(n, 'ShaderNodeNewGeometry'); l.new(g.outputs['Position'], ns.inputs['Vector']); r = ramp(n, [(.30, (0,)*3), (.36, (1,)*3)]); l.new(ns.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs['Alpha'])
    return m
def quad(x0, y0, x1, y1, z, m): return mesh('q', [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [(0, 1, 2, 3)], m, False)

# film coords -> world: x = (px-960)/100, y = (540-py)/100. Lanes: y 210..1050, 210 px each. start x=130px, finish x=1410px
PX = lambda x: (x-960)/100
PY = lambda y: (540-y)/100

def make_bamboo():
    m, n, l, b = mat('culm')
    tc = new(n, 'ShaderNodeNewGeometry'); sx = new(n, 'ShaderNodeMapping'); sx.inputs['Scale'].default_value = (.35, 9, 9); l.new(tc.outputs['Position'], sx.inputs[0])
    ns = new(n, 'ShaderNodeTexNoise'); ns.inputs['Detail'].default_value = 7; ns.inputs['Scale'].default_value = 1.6; l.new(sx.outputs[0], ns.inputs['Vector'])
    r = ramp(n, [(.25, (.055, .17, .02)), (.5, (.13, .33, .04)), (.75, (.33, .47, .07))]); l.new(ns.outputs[0], r.inputs[0])
    at = new(n, 'ShaderNodeAttribute', attribute_name='bloom'); mx = new(n, 'ShaderNodeMix', data_type='RGBA'); l.new(at.outputs['Fac'], mx.inputs[0]); l.new(r.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (.62, .66, .5, 1)
    l.new(mx.outputs[2], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .3; b.inputs['Coat Weight'].default_value = .35
    bp = new(n, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = .12; l.new(ns.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    nodes = []; x = -1.0; step = 1.5
    while x < M-2.2: nodes.append(x); x += step; step *= .955
    N = 900; end = M-1.2
    xs = [-1.2+(end+1.2)*i/N for i in range(N+1)]
    path = [Vector((x, .05*math.sin(x*.8), .42)) for x in xs]
    def rad(i, q):
        x = xs[i]; r0 = .37-.012*max(0, x); r = r0
        for z in nodes:
            d = x-z; r += .05*math.exp(-(d/.045)**2)+.022*math.exp(-((d-.13)/.05)**2)-.02*math.exp(-((d-.06)/.03)**2)
        return r*min(1, max(.02, (end-x)/1.0)**.5)
    o = tube('culm', m, path, rad, 64)
    at = o.data.attributes.new('bloom', 'FLOAT', 'POINT'); vals = []
    for i, x in enumerate(xs):
        w = max([math.exp(-((x-z+.1)/.09)**2) for z in nodes]+[0]); vals += [w*.8]*65
    at.data.foreach_set('value', vals)
    # sheaths: overlapping husks that wrap the growing tip
    ms, n, l, b = mat('sheath'); g = new(n, 'ShaderNodeUVMap'); mp = new(n, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.2, 26, 1); l.new(g.outputs[0], mp.inputs[0])
    ns = new(n, 'ShaderNodeTexNoise'); ns.inputs['Detail'].default_value = 5; ns.inputs['Scale'].default_value = 2.2; l.new(mp.outputs[0], ns.inputs['Vector'])
    sp = new(n, 'ShaderNodeSeparateXYZ'); l.new(g.outputs[0], sp.inputs[0])
    ad = new(n, 'ShaderNodeMath', operation='MULTIPLY_ADD'); l.new(ns.outputs[0], ad.inputs[0]); ad.inputs[1].default_value = .5; l.new(sp.outputs[0], ad.inputs[2])
    r = ramp(n, [(.2, (.2, .3, .06)), (.6, (.42, .34, .12)), (.95, (.26, .11, .05)), (1, (.16, .06, .035))]); l.new(ad.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .5; b.inputs['Subsurface Weight'].default_value = .08
    bp = new(n, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = .35; bp.inputs['Distance'].default_value = .05; l.new(ns.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    base = M-4.6
    for k in range(9):
        x0 = base+k*.42; L = min(2.3-.08*k, M-x0-(0 if k == 8 else .25+.1*(8-k)*.2)); ph = k*2.4+.5; r0 = .40-.022*k
        v, f, uv = [], [], []; U, V = 40, 28
        for i in range(U+1):
            u = i/U; half = math.pi*1.08*(1-u**2.4)**.8+.02
            for j in range(V+1):
                q = ph+(j/V*2-1)*half; rr = r0*(1-.84*u**1.7)+.02+.012*k*0+.02*(1-abs(j/V*2-1))
                v.append((x0+L*u, math.cos(q)*rr+.05*math.sin(x0*.8)*(1-u), .42+math.sin(q)*rr)); uv.append((u, j/V))
        for i in range(U):
            for j in range(V): q = i*(V+1)+j; f.append((q, q+1, q+V+2, q+V+1))
        o = mesh('sh', v, f, ms, uv=uv); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .018
    # leaves at a few nodes
    ml, n, l, b = mat('leaf'); g = new(n, 'ShaderNodeUVMap'); wv = new(n, 'ShaderNodeTexWave', bands_direction='Y'); wv.inputs['Scale'].default_value = 5; l.new(g.outputs[0], wv.inputs[0])
    r = ramp(n, [(0, (.07, .22, .02)), (1, (.17, .4, .05))]); l.new(wv.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .4; b.inputs['Transmission Weight'].default_value = 0; b.inputs['Subsurface Weight'].default_value = .15
    for z in nodes[2:-1]:
        for side in (1, -1):
            for q in range(random.choice([1, 2, 2])):
                L = random.uniform(1.0, 1.7); an = side*random.uniform(.18, .5); w = L*.075; v, f, uv = [], [], []
                bend = random.uniform(-.3, .3); lift = random.uniform(.05, .3)
                for i in range(25):
                    u = i/24; ww = w*(math.sin(math.pi*u**.62))**.9+.004; px = u*L; py = bend*u*u*L*.6
                    for s in (-1, 0, 1): v.append((px, py+s*ww, lift*math.sin(u*2.6)-.05*(1-abs(s))*(ww/w if w else 0)-.12*u)); uv.append((u, (s+1)/2))
                for i in range(24):
                    for j in range(2): k = i*3+j; f.append((k, k+1, k+4, k+3))
                o = mesh('leaf', v, f, ml, uv=uv); o.rotation_euler = (side*random.uniform(-.3, .3), 0, an); o.location = (z+.05, side*.33+.05*math.sin(z*.8), .45+.12*q)
def make_hair():
    m = bpy.data.materials.new('hair'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear()
    o = new(n, 'ShaderNodeOutputMaterial'); h = new(n, 'ShaderNodeBsdfHairPrincipled'); h.parametrization = 'MELANIN'
    h.inputs['Melanin'].default_value = .42; h.inputs['Melanin Redness'].default_value = 1.0; h.inputs['Tint'].default_value = (1, .42, .2, 1); h.inputs['Roughness'].default_value = .22; h.inputs['Radial Roughness'].default_value = .35
    h.inputs['Random Color'].default_value = .35; h.inputs['Random Roughness'].default_value = .2; l.new(h.outputs[0], o.inputs[0])
    cu = bpy.data.curves.new('hair', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .0075; cu.bevel_resolution = 1
    B = M-1.75   # the braid ends here; the tuft runs to M
    w = 2*math.pi/1.55
    def centre(s, x):
        t = x*w+s*2*math.pi/3; k = min(1, max(.0, 1))
        return Vector((x, .30*math.sin(t), .42+.15*math.sin(2*t)))
    NP = 150
    for s in range(3):
        for i in range(620):
            r = .235*math.sqrt(random.random()); q0 = random.uniform(0, 6.283); tw = random.uniform(.25, .5); fly = random.random() < .05
            pts = []
            x1 = B+random.uniform(1.0, 1.75)
            for j in range(NP):
                x = -1.3+(x1+1.3)*j/(NP-1); q = q0+x*tw
                if x < B:
                    p = centre(s, x); fl = math.cos(x*w+s*2*math.pi/3)
                    rr = r*(1+.10*math.sin(x*3+i))
                    pin = 1-.55*math.exp(-((x-B)/.28)**2)
                    d = Vector((-fl*math.cos(q)*rr*.55, math.cos(q)*rr*.95, math.sin(q)*rr*.8))
                    p = Vector((x, p.y*pin, .42+(p.z-.42)*pin))+d*pin
                else:
                    u = (x-B)/1.75; e = centre(s, B); sp = .45+1.15*math.sin(min(1, u*1.15)*math.pi*.62)
                    p = Vector((x, (e.y*.45*sp+math.cos(q)*r*.95*sp)*(1-u*.62)+.06*math.sin(u*5+i%7)*u, .40+((e.z-.42)*.45+math.sin(q)*r*.8)*sp*(1-u*.5)-.12*u))
                if fly: p += Vector((0, .10*noise.noise((x*1.1, i, 0)), .10*abs(noise.noise((x*.9, i, 5)))))
                p.z = max(p.z, .02); pts.append(p)
            sp_ = cu.splines.new('POLY'); sp_.points.add(NP-1); sp_.points.foreach_set('co', [z for p in pts for z in (*p, 1)])
            for j in range(NP-30, NP): sp_.points[j].radius = max(.15, (NP-1-j)/30)
    ob = bpy.data.objects.new('hair', cu); sc.collection.objects.link(ob); cu.materials.append(m)
    # a tie of wound thread
    mt, n, l, b = mat('tie'); b.inputs['Base Color'].default_value = (.8, .55, .06, 1); b.inputs['Roughness'].default_value = .6
    for k in range(7):
        bpy.ops.mesh.primitive_torus_add(major_radius=.215+.015*math.sin(k*1.1+.4), minor_radius=.036, major_segments=64, location=(B-.17+k*.06, 0, .41), rotation=(random.uniform(-.05, .05), math.pi/2, random.uniform(-.1, .1)))
        bpy.context.object.data.materials.append(mt); bpy.ops.object.shade_smooth()
def make_continent():
    W, step = 2.0, .0125; nx, ny = int((M+1.4)/step), int(W/step)
    X = -1.4+np.arange(nx+1)*step; Y = -W/2+np.arange(ny+1)*step
    def fbm(x, y, o=6, seed=0, ridged=False):
        p = Vector((x, y, seed)); t, am, fq = 0, 1, 1
        for _ in range(o):
            q = noise.noise(p*fq); t += am*((1-2*abs(q)) if ridged else q); am *= .5; fq *= 2.03
        return t
    H = np.zeros((nx+1, ny+1)); 
    for i, x in enumerate(X):
        for j, y in enumerate(Y):
            co = fbm(x*.55, y*.7, 6, 3)*.46+fbm(x*2.2, y*2.2, 4, 9)*.13
            edge = (1-abs(y)/.74)*.9+co
            edge = min(edge, (.97-abs(y))*6, (M-.25-x)*.8+co*.8, (M-.02-x)*6)
            land = edge
            if land <= 0: H[i, j] = max(-.30, land*3.2); continue
            up = min(1, land/.5); up = up*up*(3-2*up)
            belt = math.exp(-((y+.18*math.sin(x*.7)-.12)/.30)**2)*(.55+.45*math.sin(x*.9+1)**2)
            mt = max(0, fbm(x*1.25, y*1.25, 7, 21, True)*.52+.12)
            H[i, j] = .035+.05*up*(1+fbm(x*3, y*3, 4, 2))+up*belt*mt*.78
    gx, gy = np.meshgrid(X, Y, indexing='ij'); base = .30
    v = np.stack([gx, gy, H+base], -1).reshape(-1, 3)
    # drop everything below the sea floor: the outline is the coast
    keep = (H > -.29); idx = np.arange((nx+1)*(ny+1)).reshape(nx+1, ny+1)
    k = keep[:-1, :-1]&keep[1:, :-1]&keep[1:, 1:]&keep[:-1, 1:]
    f = np.stack([idx[:-1, :-1][k], idx[1:, :-1][k], idx[1:, 1:][k], idx[:-1, 1:][k]], -1)
    m, n, l, b = mat('land'); g = new(n, 'ShaderNodeNewGeometry')
    def t(p, s, d=False):
        mp = new(n, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = (s, s, s); l.new(g.outputs['Position'], mp.inputs[0]); x = new(n, 'ShaderNodeTexImage'); x.image = img(p, d); l.new(mp.outputs[0], x.inputs[0]); return x
    grass, rock, sand, snow = t('aerial_grass_rock/aerial_grass_rock_diff_2k.jpg', .45), t('aerial_rocks_02/aerial_rocks_02_diff_2k.jpg', .8), t('aerial_beach_01/aerial_beach_01_diff_2k.jpg', .5), t('snow_field_aerial/snow_field_aerial_col_1k.jpg', .6)
    sp = new(n, 'ShaderNodeSeparateXYZ'); l.new(g.outputs['Position'], sp.inputs[0]); ns = new(n, 'ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 3.5; ns.inputs['Detail'].default_value = 8; l.new(g.outputs['Position'], ns.inputs['Vector'])
    hz = new(n, 'ShaderNodeMath', operation='MULTIPLY_ADD'); l.new(ns.outputs[0], hz.inputs[0]); hz.inputs[1].default_value = .10; l.new(sp.outputs[2], hz.inputs[2])
    def step_(lo, hi, src): r = new(n, 'ShaderNodeMapRange', interpolation_type='SMOOTHSTEP'); r.inputs[1].default_value = lo; r.inputs[2].default_value = hi; l.new(src, r.inputs[0]); return r.outputs[0]
    def mix(fac, a_, b_): x = new(n, 'ShaderNodeMix', data_type='RGBA'); l.new(fac, x.inputs[0]); (l.new(a_, x.inputs[6])); (l.new(b_, x.inputs[7])); return x.outputs[2]
    forest = new(n, 'ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); forest.inputs[0].default_value = 1; l.new(grass.outputs[0], forest.inputs[6]); forest.inputs[7].default_value = (.55, .85, .45, 1)
    n2 = new(n, 'ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 1.3; n2.inputs['Detail'].default_value = 7; l.new(g.outputs['Position'], n2.inputs['Vector'])
    dry = new(n, 'ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); dry.inputs[0].default_value = 1; l.new(sand.outputs[0], dry.inputs[6]); dry.inputs[7].default_value = (1.5, 1.02, .55, 1)
    low = mix(step_(.5, .6, n2.outputs[0]), forest.outputs[2], dry.outputs[2])
    col = mix(step_(.375, .395, hz.outputs[0]), sand.outputs[0], low)
    sl = new(n, 'ShaderNodeSeparateXYZ'); l.new(g.outputs['Normal'], sl.inputs[0])
    col = mix(step_(.50, .62, hz.outputs[0]), col, rock.outputs[0])
    sn = new(n, 'ShaderNodeMath', operation='MULTIPLY'); l.new(step_(.76, .84, hz.outputs[0]), sn.inputs[0]); l.new(step_(.35, .6, sl.outputs[2]), sn.inputs[1])
    wh = new(n, 'ShaderNodeHueSaturation'); wh.inputs['Saturation'].default_value = .12; wh.inputs['Value'].default_value = 1.15; l.new(snow.outputs[0], wh.inputs['Color']); snow = wh
    col = mix(sn.outputs[0], col, snow.outputs[0])
    wall = new(n, 'ShaderNodeTexWave', bands_direction='Z'); wall.inputs['Scale'].default_value = 4; wall.inputs['Distortion'].default_value = 3; wall.inputs['Detail'].default_value = 4; l.new(g.outputs['Position'], wall.inputs[0])
    wr = ramp(n, [(0, (.10, .055, .03)), (.5, (.24, .13, .07)), (1, (.36, .23, .13))]); l.new(wall.outputs[0], wr.inputs[0])
    col = mix(step_(.27, .325, sp.outputs[2]), wr.outputs[0], col)
    l.new(col, b.inputs['Base Color']); b.inputs['Roughness'].default_value = .85
    bp = new(n, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .03; l.new(rock.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    mesh('land', v.tolist(), f.tolist(), m)

LANES = [PY(315+210*k) for k in range(4)]
def moved(fn, y):
    before = set(sc.collection.objects); fn(); e = bpy.data.objects.new('at', None); sc.collection.objects.link(e); e.location = (0, y, 0)
    for o in set(sc.collection.objects)-before-{e}:
        if o.parent is None: o.parent = e
def gate():
    """the starting gate: a steel beam across the lanes, x -1.3..0, with an opening for each runner"""
    m, n, l, b = mat('steel'); b.inputs['Metallic'].default_value = .0; b.inputs['Roughness'].default_value = .42; b.inputs['Coat Weight'].default_value = .3
    g = new(n, 'ShaderNodeNewGeometry'); x = new(n, 'ShaderNodeTexNoise'); x.inputs['Scale'].default_value = 5; x.inputs['Detail'].default_value = 10; l.new(g.outputs['Position'], x.inputs['Vector'])
    r = ramp(n, [(.35, (.012, .014, .018)), (.7, (.035, .04, .05))]); l.new(x.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs['Base Color'])
    x2 = new(n, 'ShaderNodeTexNoise'); x2.inputs['Scale'].default_value = 160; l.new(g.outputs['Position'], x2.inputs['Vector']); bp = new(n, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = .12; bp.inputs['Distance'].default_value = .004; l.new(x2.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    y0, y1 = LANES[3]-1.02, LANES[0]+1.02; H = 1.5
    bpy.ops.mesh.primitive_cube_add(size=1, location=(-.65, (y0+y1)/2, H/2+.005)); o = bpy.context.object; o.scale = (1.3, y1-y0, H); bpy.ops.object.transform_apply(scale=True); o.data.materials.append(m)
    for y, (w, h) in zip(LANES, [(1.5, 1.25), (.95, .85), (2.0, 1.25), (.13, .13)]):
        if w > .5: bpy.ops.mesh.primitive_cube_add(size=1, location=(-.4, y, h/2-.01)); q = bpy.context.object; q.scale = (3, w, h)
        else: bpy.ops.mesh.primitive_cylinder_add(radius=w/2, depth=3, location=(-.4, y, .20), rotation=(0, math.pi/2, 0), vertices=96); q = bpy.context.object
        bo = o.modifiers.new('c', 'BOOLEAN'); bo.object = q; bo.operation = 'DIFFERENCE'; bo.solver = 'EXACT'; q.hide_render = True; q.hide_viewport = True
    bv = o.modifiers.new('b', 'BEVEL'); bv.width = .022; bv.segments = 4; bv.limit_method = 'ANGLE'
    f = bpy.data.fonts.load(A+'/fonts/num.ttf'); p = paint('num', (.88, .88, .84))
    for k, y in enumerate(LANES):
        t = bpy.data.curves.new('n', 'FONT'); t.body = str(k+1); t.font = f; t.size = 1.45; t.align_x = 'CENTER'; t.align_y = 'CENTER'; t.extrude = .001
        q = bpy.data.objects.new('n', t); q.location = (-.65, y, H+.007); sc.collection.objects.link(q); t.materials.append(p)
def macro():
    world(.55, math.radians(MROT)); y4 = LANES[3]
    light((-1.5, y4-3.2, 3.4), (0, y4, .2), .7, 95, (1, .95, .88)); light((3.2, y4+2.2, 1.7), (0, y4, .2), .7, 150, (.8, .9, 1)); light((-6, 14, 16), (6, 0, 0), 3, 5200, (1, .95, .88))
    quad(-20, -16, 40, 12, 0, track_mat(off=-(PY(210)/4.2)))
    gate(); moved(make_bamboo, LANES[0]); moved(make_hair, LANES[1]); moved(make_continent, LANES[2])
    # the track up close: loose rubber crumb, about 2 to 3 mm a grain
    cm, n, l, b = mat('crumb'); oi = new(n, 'ShaderNodeObjectInfo'); r = ramp(n, [(0, (.012, .05, .11)), (.55, (.025, .10, .20)), (.9, (.05, .16, .28)), (1, (.16, .28, .38))]); l.new(oi.outputs['Random'], r.inputs[0])
    g = new(n, 'ShaderNodeNewGeometry'); sp = new(n, 'ShaderNodeSeparateXYZ'); l.new(g.outputs['Position'], sp.inputs[0])
    l.new(r.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .62
    cw, n, l, b = mat('crumbw'); b.inputs['Base Color'].default_value = (.8, .8, .76, 1); b.inputs['Roughness'].default_value = .6
    protos = {0: [], 1: []}
    for w in (0, 1):
        for k in range(9):
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1); q = bpy.context.object
            for v in q.data.vertices: d = 1+.45*noise.noise(v.co*1.3+Vector((k*7, 0, 0)))+.16*noise.noise(v.co*3.1+Vector((k*3, 9, 0))); v.co = Vector((v.co.x*d, v.co.y*d*.9, v.co.z*d*.7))
            q.data.materials.append(cw if w else cm); bpy.ops.object.shade_smooth(); q.hide_render = True; protos[w].append(q.data)
    s = .034; x = -.02; edge = y4-1.05
    while x < 2.6:
        y = y4-1.9
        while y < y4+1.35:
            dens = 1
            w = 1 if abs(y-edge+random.uniform(-.012, .012)) < .055 or abs(y-(y4+1.05)+random.uniform(-.012, .012)) < .055 else 0
            q = bpy.data.objects.new('c', random.choice(protos[w])); k = random.uniform(.6, 1.15)*s*.72
            q.location = (x+random.uniform(-.5, .5)*s, y+random.uniform(-.5, .5)*s, random.uniform(-.004, .012)); q.scale = (k, k, k); q.rotation_euler = [random.uniform(0, 6.28) for _ in range(3)]
            if q.location.x > .012: sc.collection.objects.link(q)
            y += s
        x += s
    # the runner: 4 mm of stalactite
    ms, n, l, b = mat('lime'); g = new(n, 'ShaderNodeNewGeometry'); ns = new(n, 'ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 60; ns.inputs['Detail'].default_value = 9; l.new(g.outputs['Position'], ns.inputs['Vector'])
    r = ramp(n, [(.3, (.50, .33, .18)), (.52, (.78, .64, .45)), (.72, (.93, .86, .72))]); l.new(ns.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .28; b.inputs['Subsurface Weight'].default_value = .5; b.inputs['Subsurface Radius'].default_value = (.03, .015, .007); b.inputs['Subsurface Scale'].default_value = 1; b.inputs['Coat Weight'].default_value = .8; b.inputs['Coat Roughness'].default_value = .06
    bp = new(n, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .004; l.new(ns.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    N = 90; T = .055; xs = [-.35+(T+.35)*i/N for i in range(N+1)]
    def rad(i, q):
        u = T-xs[i]; r = .017+.030*min(1, u/.16)**.8; r *= 1+.09*noise.noise((xs[i]*42, math.cos(q)*1.1, math.sin(q)*1.1))+.05*math.sin(xs[i]*150)
        return r*min(1, max(0, u/.014))**.5
    tube('lime', ms, [Vector((x, y4, .20)) for x in xs], rad, 72)
    # the drop that builds it
    mw, n, l, b = mat('water'); b.inputs['Transmission Weight'].default_value = 1; b.inputs['Roughness'].default_value = 0; b.inputs['IOR'].default_value = 1.33
    global DROP
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=48, radius=1, location=(T-.012, y4, .182)); DROP = bpy.context.object; DROP.data.materials.append(mw); bpy.ops.object.shade_smooth()
    for v in DROP.data.vertices:
        if v.co.z > 0: k = 1-.55*v.co.z; v.co.x *= k; v.co.y *= k; v.co.z *= 1.35
    d = bpy.data.cameras.new('C'); d.lens = 100; o = bpy.data.objects.new('C', d); o.location = (1.25, y4-2.45, .50); sc.collection.objects.link(o); sc.camera = o
    tgt = Vector((.235, y4, .232)); o.rotation_euler = (tgt-o.location).to_track_quat('-Z', 'Y').to_euler()
    d.dof.use_dof = True; d.dof.focus_distance = (Vector((.03, y4-.02, .2))-o.location).length; d.dof.aperture_fstop = FST; d.dof.aperture_blades = 9; d.clip_start = .01
    sc.render.resolution_x = round(1920*SC); sc.render.resolution_y = round(1080*SC)
    c.max_bounces = 10
def drop_state(t):
    """t 0..1: swells under the tip, lets go, falls"""
    if t < .72: k = t/.72; r = .0075+.0125*k**1.4; z = .186-.5*r; st = 1+.18*k
    else: k = (t-.72)/.28; r = .019; z = .1765-.19*k*k; st = 1.2-.2*min(1, k*2)
    DROP.scale = (r, r, r*st); DROP.location.z = z; DROP.hide_render = z < .0
MROT = float(a[5]) if len(a) > 5 else 200
FST = float(a[6]) if len(a) > 6 else .06
if WHAT == 'plate':
    rig(); topcam(0, 0, 28.8, 16.2)
    lane_top = PY(210)
    # texture lines sit at v = 0, .5, 1 -> shift so that a line falls on lane_top
    quad(-20, -12, 20, 12, 0, track_mat(off=-(lane_top/4.2)))
    p = paint()
    quad(PX(1402), PY(1050)-.03, PX(1418), PY(210)+.03, .002, p)
    for i in range(1, 10):   # ten-centimetre ticks on every lane line
        for k in range(5):
            y = PY(210+210*k); quad(PX(130+128*i)-.014, y-.13, PX(130+128*i)+.014, y+.13, .002, p)
    light((-4, 0, 14), (-1, -.8, 0), 6, 900, (1, .97, .92))



elif WHAT in ('bamboo', 'hair', 'continent'):
    rig(); catcher(); topcam(M/2-.4, 0, M+2.4, 4.0); globals()['make_'+WHAT]()
elif WHAT == 'gate':
    rig(); catcher(); topcam(-.5, PY(630), 4.0, 11.0); gate()
elif WHAT in ('macro', 'drop'):
    macro()
elif WHAT == 'fly':
    # one camera move from the overhead shot down to the close-up: same scene, same 100 mm lens, light blends across
    macro(); drop_state(0)
    c.max_bounces = 4; F = int(a[7]) if len(a) > 7 else 30
    near = [o for o in sc.objects if o.type == 'LIGHT']; old = set(sc.objects)
    light((-3, 12, 19), (12, 0, 0), 2.4, 8200, (1, .95, .88)); light((28, -14, 12), (14, 0, 0), 3, 1900, (.80, .89, 1)); light((4.3, 0, 14), (7.3, -.8, 0), 6, 900, (1, .97, .92))
    far = [o for o in sc.objects if o not in old]
    p = paint('line'); quad(12.72, PY(1050)-.03, 12.88, PY(210)+.03, .002, p)
    for i in range(1, 10):
        for k in range(5): y = PY(210+210*k); quad(1.28*i-.014, y-.13, 1.28*i+.014, y+.13, .002, p)
    am = bpy.data.materials.new('won'); am.use_nodes = True; n = am.node_tree.nodes; n['Principled BSDF'].inputs['Base Color'].default_value = (0, 0, 0, 1)
    n['Principled BSDF'].inputs['Emission Color'].default_value = (1, .50, .05, 1); n['Principled BSDF'].inputs['Emission Strength'].default_value = 1.1
    for k in range(3): quad(12.72, LANES[k]-1.02, 12.88, LANES[k]+1.02, .004, am)
    grit = bpy.data.objects.new('grit', None); sc.collection.objects.link(grit)
    for o in sc.objects:
        if o.name.startswith('c') and o.type == 'MESH' and o.data.users > 5: o.parent = grit
    cam = sc.camera; end = cam.matrix_world.copy(); bpy.context.view_layer.update(); end = cam.matrix_world.copy(); T1 = Vector((.235, LANES[3], .232)); T0 = Vector((8.3, 0, 0))
    off = end.translation-T1; D1 = off.length; el1 = math.asin(off.z/D1); az1 = math.atan2(off.x, -off.y); D0 = 19.2/1.012/.36
    cam.rotation_mode = 'QUATERNION'; fd1 = cam.data.dof.focus_distance; bg = sc.world.node_tree.nodes['Background'].inputs[1]
    pw = {o: o.data.energy for o in near+far}
    def ease(t): return t*t*t*(t*(6*t-15)+10)
    last = None
    for i in range(-1, F+1):
        t = min(1, max(0, i/(F-1))); k = ease(t**.92); D = math.exp(math.log(D0)*(1-k)+math.log(D1)*k)
        # the aim slides home as fast as the frame shrinks, so the target never leaves the picture
        h = (D-D1)/(D0-D1); tg = T1+(T0-T1)*h; q = ease(min(1, max(0, (k-.30)/.70))); el = math.pi/2+(el1-math.pi/2)*q; az = az1*q
        d_ = Vector((math.sin(az)*math.cos(el), -math.cos(az)*math.cos(el), math.sin(el))); up = Vector((-math.sin(az)*math.sin(el), math.cos(az)*math.sin(el), math.cos(el)))
        cam.location = tg+d_*D; z = d_; x_ = up.cross(z).normalized(); y_ = z.cross(x_)
        from mathutils import Matrix
        r = Matrix((x_, y_, z)).transposed().to_quaternion()
        if last and last.dot(r) < 0: r.negate()
        last = r; cam.rotation_quaternion = r; f = i+1
        for pth in ('location', 'rotation_quaternion'): cam.keyframe_insert(pth, frame=f)
        cam.data.dof.focus_distance = D+(fd1-D1)*k; cam.data.dof.keyframe_insert('focus_distance', frame=f)
        bg.default_value = .35+.20*k; bg.keyframe_insert('default_value', frame=f)
        for o in near: o.data.energy = pw[o]*(k if o is near[-1] else max(0, (k-.55)/.45)**1.5); o.data.keyframe_insert('energy', frame=f)
        for o in far: o.data.energy = pw[o]*(1-k)**1.0; o.data.keyframe_insert('energy', frame=f)
        grit.location.z = -.06*(1-min(1, max(0, (k-.45)/.35))); grit.keyframe_insert('location', frame=f)
    cam.data.clip_end = 500; r = sc.render; r.use_motion_blur = True; r.motion_blur_shutter = .4; r.use_persistent_data = True
    for i in ([int(q) for q in a[8].split(',')] if len(a) > 8 and a[8] else range(1, F+1)):
        sc.frame_set(i); r.filepath = f'{OUT}/fly/f_{i:04d}.png'; bpy.ops.render.render(write_still=True)
sc.render.filepath = f'{OUT}/{WHAT}.png'
if WHAT == 'macro': drop_state(0)
if WHAT not in ('drop', 'fly'): bpy.ops.render.render(write_still=True)
if WHAT == 'drop':   # the same picture, only the strip the drop moves in (x 27-37 %, y 48-94 % of the frame)
    r = sc.render; r.use_border = True; r.use_crop_to_border = True
    r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = .27, .37, .06, .52
    for i in range(22):
        drop_state(i/21); r.filepath = f'{OUT}/drop/d_{i+1:04d}.png'; bpy.ops.render.render(write_still=True)
