# Floorplan preview: Gary's hut above lift 3, at 12:20.
# blender -b --disable-autoexec --factory-startup -P hut.py -- <assets> <out> <plate|window|clock> [spp] [scale] [first last]
import bpy, sys, math, glob, json, random
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
a = sys.argv[sys.argv.index('--')+1:]; A, OUT, WHAT = a[:3]; SPP = int(a[3]); SC = float(a[4]); R0, R1 = (int(a[5]), int(a[6])) if len(a) > 6 else (0, 0)
FPS, STOP = 30, 44          # the frame lift 3 stops: 12:20:00
random.seed(2)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
sc.render.engine = 'CYCLES'; c = sc.cycles; c.samples = SPP; c.use_denoising = True; c.device = 'CPU'; c.max_bounces = 6; c.sample_clamp_indirect = 6
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .35
def load(i, loc=(0, 0, 0), rot=0, s=1):
    b = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=glob.glob(f'{A}/{i}/*.gltf')[0]); n = set(bpy.data.objects)-b
    e = bpy.data.objects.new(i, None); sc.collection.objects.link(e); e.location = loc; e.rotation_euler = (0, 0, rot); e.scale = (s,)*3
    for o in n:
        if o.parent is None: o.parent = e
    return {o.name.split('.')[0]: o for o in n}
def mat(name, col=(.8, .8, .8), rough=.5, metal=0, emit=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = emit
    return m
def planks(i, scale, tint=(1, 1, 1), rot=0):
    m = mat(i); n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale,)*3; mp.inputs['Rotation'].default_value = rot or (0, 0, 0); l.new(tc.outputs['Object'], mp.inputs[0])
    def t(k, d):
        x = n.new('ShaderNodeTexImage'); x.image = bpy.data.images.load(glob.glob(f'{A}/{i}/*{k}*')[0]); x.projection = 'BOX'; x.projection_blend = .05
        if d: x.image.colorspace_settings.name = 'Non-Color'
        l.new(mp.outputs[0], x.inputs[0]); return x
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; mx.inputs[7].default_value = (*tint, 1)
    l.new(t('diff', 0).outputs[0], mx.inputs[6]); l.new(mx.outputs[2], b.inputs['Base Color']); l.new(t('rough', 1).outputs[0], b.inputs['Roughness'])
    nm = n.new('ShaderNodeNormalMap'); l.new(t('nor_gl', 1).outputs[0], nm.inputs[1]); l.new(nm.outputs[0], b.inputs['Normal']); return m
def box(x0, x1, y0, y1, z0, z1, m, bev=.004):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0+x1)/2, (y0+y1)/2, (z0+z1)/2)); o = bpy.context.object; o.scale = (x1-x0, y1-y0, z1-z0); bpy.ops.object.transform_apply(scale=True); o.data.materials.append(m)
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 2
    return o
# outside
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; n, l = w.node_tree.nodes, w.node_tree.links
SKYN = e = n.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(f'{A}/snowy_hillside/snowy_hillside_8k.hdr'); tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, math.radians(ENVROT := 22)); l.new(tc.outputs['Generated'], mp.inputs[0]); l.new(mp.outputs[0], e.inputs[0]); l.new(e.outputs[0], n['Background'].inputs[0]); n['Background'].inputs[1].default_value = 1.5
# the room
wall = planks('brown_planks_09', .62, (.62, .52, .44), (0, 0, 0)); wood = planks('wood_planks', .8, (.75, .6, .48)); white = mat('frame', (.55, .53, .47), .5)
Y = 1.02; WX0, WX1, WZ0, WZ1 = -1.12, .62, 1.12, 2.02
box(-3, WX0, Y, Y+.12, 0, 3, wall, 0); box(WX1, 3, Y, Y+.12, 0, 3, wall, 0); box(WX0, WX1, Y, Y+.12, 0, WZ0, wall, 0); box(WX0, WX1, Y, Y+.12, WZ1, 3, wall, 0)
box(-3, 3, -3, Y, -.05, 0, wood, 0); box(-3, 3, -3, Y+.1, 2.6, 2.7, wood, 0); box(-2.2, -2.1, -3, Y, 0, 2.7, wall, 0); box(2.2, 2.3, -3, Y, 0, 2.7, wall, 0)
f = .055
box(WX0-f, WX1+f, Y-.035, Y+.03, WZ1-.01, WZ1+f, white); box(WX0-f, WX0+.01, Y-.035, Y+.03, WZ0, WZ1, white); box(WX1-.01, WX1+f, Y-.035, Y+.03, WZ0, WZ1, white); box(WX0-f-.03, WX1+f+.03, Y-.10, Y+.03, WZ0-.045, WZ0, white)
xm = (WX0+WX1)/2; box(xm-.02, xm+.02, Y+.02, Y+.05, WZ0, WZ1, white)
snowm = mat('snow', (.86, .9, .97), .7); snowm.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value = .3
sn = box(WX0-.02, WX1+.02, Y+.06, Y+.24, WZ0-.02, WZ0+.035, snowm, .03); sn.modifiers['b'].segments = 6
# the desk
load('metal_office_desk', (-.05, .42, 0)); DZ = .788
lap = load('classic_laptop', (-.20, .34, DZ), math.radians(3), .86)
load('modified_thermos', (.44, .42, DZ), math.radians(-150), 1.05); load('binoculars', (-.76, .30, DZ+.008), math.radians(28), 1.1)
load('desk_lamp_arm_01', (.86, .60, DZ+.066), math.radians(-52), .72)
load('clipboard', (.36, .10, DZ+.002), math.radians(-14), 1)
CL = load('wall_clock', (1.07, Y-.002, 1.83), 0, 1.0)
def hands(sec):   # seconds after 12:20:00
    t = 12*3600+20*60+sec
    for k, ang in (('wall_clock_hours_hand', t/43200*360), ('wall_clock_minute_hand', math.floor(t/60)/60*360 if sec >= 0 else (math.floor(t/60))/60*360), ('wall_clock_second_hand', math.floor(t % 60)/60*360)):
        o = CL[k]
        if 'rest' not in o:
            vs = [o.matrix_local.to_3x3()@v.co for v in o.data.vertices]; far = max(vs, key=lambda v: v.x**2+v.z**2); o['rest'] = math.degrees(math.atan2(far.x, far.z)); o['q'] = list(o.matrix_local.to_quaternion())
        from mathutils import Quaternion
        o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Quaternion((0, 1, 0), math.radians(ang-o['rest']))@Quaternion(o['q'])
# his name, on a strip of tape over the maker's plate
tm = mat('tape', (.80, .74, .56), .8); e = lap['classic_laptop'].parent
T_ = e.matrix_world if False else None
def tape(cx, cz):
    from mathutils import Matrix
    R = Matrix.Rotation(math.radians(3), 4, 'Z'); q = bpy.data.objects.new('tape', None); sc.collection.objects.link(q); q.location = (cx, TAPE_Y, cz); q.rotation_euler = (math.radians(-9), math.radians(-2.5), math.radians(3))
    b = box(-.037, .037, -.0008, .0008, -.0145, .0145, tm, 0); b.parent = q
    t = bpy.data.curves.new('g', 'FONT'); t.body = 'GARY'; t.font = bpy.data.fonts.load(A+'/fonts/marker.ttf'); t.size = .027; t.align_x = 'CENTER'; t.align_y = 'CENTER'; o = bpy.data.objects.new('g', t); o.parent = q; o.location = (0, -.0014, 0); o.rotation_euler = (math.pi/2, 0, 0); sc.collection.objects.link(o); t.materials.append(mat('ink', (.02, .02, .03), .6))
ROOM = set(bpy.data.objects)
# lift 3, going up past the window
steel = mat('steel', (.10, .11, .12), .45, .6); red = mat('red', (.62, .035, .02), .4); dark = mat('dark', (.02, .02, .025), .6); coat = [mat('c%d' % i, k, .8) for i, k in enumerate([(.02, .16, .32), (.75, .42, .02), (.05, .25, .12), (.5, .05, .12)])]
P0, P1 = Vector((-19, 17.5, -1.0)), Vector((17, 26, 11.5)); D = (P1-P0).normalized(); LEN = (P1-P0).length
def cyl(p, q, r, m):
    v = q-p; bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=v.length, location=(p+q)/2, vertices=12); o = bpy.context.object; o.rotation_euler = v.to_track_quat('Z', 'Y').to_euler(); o.data.materials.append(m); return o
cyl(P0-D*20, P1+D*20, .045, dark)
side = Vector((-.35, 1, 0)).normalized()*2.6; cyl(P0-D*20+side, P1+D*20+side, .045, dark)
for s in (11.8, 31.5):
    p = P0+D*s; b = p+side/2; cyl(Vector((b.x, b.y, -14)), b+Vector((0, 0, .35)), .24, steel); cyl(p+Vector((0, 0, .15)), p+side+Vector((0, 0, .15)), .10, steel)
sp = P0+D*11.8+side/2; brd = box(sp.x-.75, sp.x+.75, sp.y-.36, sp.y-.28, sp.z-2.6, sp.z-1.1, red, .05)
t = bpy.data.curves.new('n', 'FONT'); t.body = '3'; t.font = bpy.data.fonts.load(A+'/fonts/num.ttf'); t.size = 1.75; t.align_x = 'CENTER'; t.align_y = 'CENTER'; q = bpy.data.objects.new('n', t); q.location = (sp.x, sp.y-.375, sp.z-1.85); q.rotation_euler = (math.pi/2, 0, 0); sc.collection.objects.link(q); t.materials.append(mat('w', (.9, .9, .88), .5))
chairs = []; skin = mat('skin', (.55, .33, .24), .6); pant = mat('pant', (.05, .055, .07), .8)
def chair(k, offs, back):
    e = bpy.data.objects.new('ch', None); sc.collection.objects.link(e); parts = []
    parts += [cyl(Vector((0, 0, 0)), Vector((0, .0, -1.55)), .035, steel)]
    parts += [cyl(Vector((-.85, 0, -1.55)), Vector((.85, 0, -1.55)), .035, steel), cyl(Vector((-.85, 0, -1.55)), Vector((-.85, 0, -2.5)), .03, steel), cyl(Vector((.85, 0, -1.55)), Vector((.85, 0, -2.5)), .03, steel)]
    parts += [box(-.85, .85, -.28, .22, -2.52, -2.44, red, .03), box(-.85, .85, .20, .27, -2.42, -1.9, red, .03)]
    if not back:
        for j, x in enumerate((-.42, .42)):
            if random.random() < .8:
                m, m2, m3 = random.sample(coat, 3); V = Vector
                def ball(loc, sx, sy, sz, mm):
                    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=loc, segments=24, ring_count=16); o = bpy.context.object; o.scale = (sx, sy, sz); bpy.ops.object.shade_smooth(); o.data.materials.append(mm); parts.append(o)
                ball((x, .04, -2.26), .20, .17, .16, m); ball((x, .05, -2.05), .21, .16, .27, m); ball((x, .05, -1.90), .235, .15, .13, m)      # jacket
                ball((x, .02, -1.60), .125, .14, .15, m2); ball((x, -.09, -1.60), .10, .05, .055, dark); ball((x, -.01, -1.68), .085, .10, .09, skin)   # helmet, goggles, face
                for d in (-1, 1):
                    parts.append(cyl(V((x+d*.22, .04, -1.88)), V((x+d*.25, -.10, -2.14)), .062, m)); parts.append(cyl(V((x+d*.25, -.10, -2.14)), V((x+d*.12, -.32, -2.20)), .055, m)); ball((x+d*.12, -.34, -2.20), .065, .07, .065, dark)
                    parts.append(cyl(V((x+d*.09, .0, -2.34)), V((x+d*.10, -.44, -2.36)), .085, pant)); parts.append(cyl(V((x+d*.10, -.44, -2.34)), V((x+d*.10, -.50, -2.80)), .068, pant)); ball((x+d*.10, -.45, -2.36), .088, .088, .088, pant)
                    parts.append(box(x+d*.10-.06, x+d*.10+.06, -.62, -.40, -2.95, -2.74, dark, .03)); parts.append(box(x+d*.10-.045, x+d*.10+.045, -1.30, .28, -2.985, -2.96, m3, .008))
    for o in parts: o.parent = e; bpy.ops.object.select_all(action='DESELECT')
    chairs.append((e, k, offs, back))
for k in range(9): chair(k, 0, False)
for k in range(9): chair(k, side, True)
def lift(fr):
    v, dec = 2.6, 16                                # metres a second; it brakes over half a second
    f0 = STOP-dec; s = v*fr/FPS if fr <= f0 else v*f0/FPS+v/FPS*(dec*(1-(1-min(1, (fr-f0)/dec))**2)/2)
    sw = 0 if fr < f0 else math.radians(7)*math.sin((fr-f0)/FPS*3.4)*math.exp(-(fr-f0)/FPS*.75)
    for e, k, offs, back in chairs:
        u = (k*5.2+(-s if back else s)+1.3) % 46.8-2; e.location = P0+D*u+(offs if back else Vector((0, 0, 0))); e.rotation_euler = (0, -sw*(-1 if back else 1), math.radians(-28 if not back else 152))
def again(fr):
    lift(400); d = Vector((0, 0, 0)); v, acc = 2.6, 20; k = max(0, fr-6); m = v/FPS*(k*k/(2*acc) if k < acc else k-acc/2)
    for e, i, offs, back in chairs: e.location = e.location+D*(-m if back else m)
LIFT = set(bpy.data.objects)-ROOM
# light: snow light from the window, a warm lamp in the room
def area(loc, tgt, size, p, col):
    d = bpy.data.lights.new('l', 'AREA'); d.size = size; d.energy = p; d.color = col; o = bpy.data.objects.new('l', d); o.location = loc; o.rotation_euler = (Vector(tgt)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o); o.visible_camera = False
area((-.25, Y+.3, 1.62), (-.2, -.6, .7), 1.5, 26, (.80, .90, 1)); area((1.5, -1.6, 2.35), (.3, .6, .9), .6, 24, (1, .74, .48)); area((-1.9, -1.4, 1.9), (-.2, .5, .9), .8, 6, (.75, .85, 1))
area((.72, .40, 1.30), (.50, .28, .8), .08, 3.0, (1, .68, .36))
d = bpy.data.cameras.new('C'); d.lens = 37; cam = bpy.data.objects.new('C', d); cam.location = (.08, -1.62, 1.44); cam.rotation_euler = (Vector((.05, 1, 1.33))-cam.location).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(cam); sc.camera = cam; d.clip_end = 500
d.dof.use_dof = True; d.dof.focus_distance = 2.1; d.dof.aperture_fstop = 9
sc.render.resolution_x = round(1920*SC); sc.render.resolution_y = round(1080*SC); sc.render.image_settings.file_format = 'PNG'
# the laptop's glass: black, a little glossy; the film puts the picture there
bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
def at_px(px, py):   # what the camera sees at a film pixel
    f = [cam.matrix_world@v for v in cam.data.view_frame(scene=sc)]; tr, br, bl, tl = f; p = tl+(tr-tl)*(px/1920)+(bl-tl)*(py/1080); o = cam.matrix_world.translation; return sc.ray_cast(dg, o, (p-o).normalized())[1]
hp = at_px(935, 717); TAPE_Y = hp.y-.004; tape(hp.x-.002, hp.z)
so = lap['classic_laptop_screen']; mi = [i for i, m in enumerate(so.data.materials) if 'screen' in m.name][0]; gm = mat('glass', (.004, .006, .005), .22); so.data.materials[mi] = gm
bpy.context.view_layer.update()
vs = {v for p in so.data.polygons if p.material_index == mi for v in p.vertices}; P = [so.matrix_world@so.data.vertices[i].co for i in vs]; pr = [world_to_camera_view(sc, cam, p) for p in P]
xy = [(q.x*1920, (1-q.y)*1080) for q in pr]
quad = [min(xy, key=lambda p: p[0]+p[1]), max(xy, key=lambda p: p[0]-p[1]), max(xy, key=lambda p: p[0]+p[1]), min(xy, key=lambda p: p[0]-p[1])]
def reg(pts): q = [world_to_camera_view(sc, cam, Vector(p)) for p in pts]; return min(k.x for k in q), max(k.x for k in q), min(k.y for k in q), max(k.y for k in q)
W = reg([(WX0, Y-.04, WZ0-.0), (WX1, Y-.04, WZ1)]); K = reg([(.90, Y-.05, 1.66), (1.24, Y-.05, 2.0)])
print('info:', json.dumps(dict(screen=quad, window=W, clock=K)))
def hide(objs):
    for o in objs: o.hide_render = True
def clip(r_): r = sc.render; r.use_border = True; r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = r_
sc.render.film_transparent = WHAT in ('room', 'lift'); sc.render.image_settings.color_mode = 'RGBA' if WHAT in ('room', 'lift') else 'RGB'
if WHAT == 'room':                                   # the hut once, with nothing outside the window
    hide(LIFT); hands(-1.4); sc.render.filepath = f'{OUT}/room.png'; bpy.ops.render.render(write_still=True)
elif WHAT == 'sky':                                  # the view once, without the lift
    hide([o for o in bpy.data.objects if o.type != 'CAMERA']); d.dof.use_dof = False; sc.render.filepath = f'{OUT}/sky.png'; bpy.ops.render.render(write_still=True)
elif WHAT == 'lift':                                 # the lift for every frame, alone; frames from 1000 are 13:00
    hide([o for o in bpy.data.objects if o not in LIFT and o.type in ('MESH', 'LIGHT', 'FONT')]); clip(W); d.dof.use_dof = False; sc.render.use_persistent_data = True; c.use_denoising = False; c.adaptive_threshold = .02; SKYN.image = bpy.data.images.load(f'{A}/pv/snowy_hillside/snowy_hillside_1k.hdr')   # small sky: it only lights the lift
    for fr in list(range(R0, R1)):
        lift(fr) if fr < 1000 else again(fr-1000); sc.render.filepath = f'{OUT}/lift/f_{fr:04d}.png'; bpy.ops.render.render(write_still=True)
elif WHAT == 'clock':                                # one picture for each second the hand stands on
    hide(LIFT); clip(K)
    for q in (-2, -1, 0, 1, 2400, 2401): hands(q+.01); sc.render.filepath = f'{OUT}/clock/s_{q:+05d}.png'; bpy.ops.render.render(write_still=True)
