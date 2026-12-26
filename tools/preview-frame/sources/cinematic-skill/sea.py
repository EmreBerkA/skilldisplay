# The ship plates for the film: one real CC0 ship model on a simulated sea under real CC0 skies.
#   blender -b --disable-autoexec --factory-startup -P sea.py -- <polyhaven dir> <out.png> <shot> <width> <samples>
import bpy, sys, math
from mathutils import Vector
P, out, shot, W, SPP = sys.argv[sys.argv.index('--') + 1:]
W, SPP = int(W), int(SPP)
SHOTS = {
  # sun-up departure: bow quarter, low, sun behind the sails
  'sail': dict(hdri='belfast_sunset_puresky', sky_u=.86, cam_az=-62, dist=62, cam_z=2.6, aim=(0, -1.0, 13.2), lens=38, strength=1.0, exposure=-1.35, wb=9800, sky_off=9,
               fog=(.0009, 60, (1, .74, .5), .75), wave=1.0, lamp=0, glow=.35, look='AgX - High Contrast', heel=5, ar=1.6),
  # the empty ship at night: stern quarter, lamps burning, moon ahead of her
  'night': dict(hdri='qwantani_moonrise_puresky', sky_u=.85, cam_az=57, dist=51, cam_z=2.6, aim=(0, 0.5, 13.0), lens=33, strength=.045, exposure=-.05, wb=5600, sky_off=13,
                fog=(.007, 26, (.75, .9, 1), .6), wave=.55, lamp=1, glow=.45, look='AgX - High Contrast', heel=-3, ar=1.6),
  # on deck: nobody
  'deck': dict(hdri='qwantani_moonrise_puresky', sky_u=.85, cam=(.9, -10.6, 8.3), look_at=(-.3, 10, 6.6), lens=24, strength=.06, exposure=.5, wb=5600, sky_off=-10,
               fog=(.012, 26, (.75, .9, 1), .6), wave=.5, lamp=1, glow=.6, look='AgX - Medium High Contrast', heel=-3, ar=1.6),
}
s = SHOTS[shot]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; link = sc.collection.objects.link
sc.render.engine = 'CYCLES'; c = sc.cycles; c.samples = SPP; c.use_denoising = True; c.use_adaptive_sampling = True
c.max_bounces = 6; c.sample_clamp_indirect = 4; c.caustics_reflective = c.caustics_refractive = False
sc.render.resolution_x = W; sc.render.resolution_y = int(W / s['ar'] / 2) * 2
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = s['look']; sc.view_settings.exposure = s['exposure']
if s.get('wb'): sc.view_settings.use_white_balance = True; sc.view_settings.white_balance_temperature = s['wb']
if W > 1500: sc.render.use_persistent_data = False

# ---- ship
bpy.ops.import_scene.gltf(filepath=f'{P}/ship_pinnace/ship_pinnace.gltf')
ship = [o for o in sc.objects if o.parent is None]
rig = bpy.data.objects.new('rig', None); link(rig)
for o in ship: o.parent = rig
rig.location.z = -.35; rig.rotation_euler = (math.radians(1.5), math.radians(s['heel']), 0)
bpy.context.view_layer.update()

# the model's stern carries a painted ship name (a real one): a plain dark board covers it
bpy.ops.mesh.primitive_cube_add(size=1); nb = bpy.context.object; nb.scale = (4.1, .05, .40); nb.parent = rig; nb.location = (0, 17.20, 5.95); nb.rotation_euler = (math.radians(-15), 0, 0)
nm = bpy.data.materials.new('board'); nm.use_nodes = True; nm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.03, .016, .008, 1); nb.data.materials.append(nm)

# ---- sea: two octaves of the ocean simulation + a fine ripple bump
def ocean(size, res, wave, seed, rep, z):
    me = bpy.data.meshes.new('sea'); me.from_pydata([(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0)], [], [(0, 1, 2, 3)])
    o = bpy.data.objects.new('sea', me); link(o); m = o.modifiers.new('o', 'OCEAN')
    m.geometry_mode = 'GENERATE'; m.spatial_size = size; m.resolution = m.viewport_resolution = res; m.repeat_x = m.repeat_y = rep
    m.wave_scale = wave; m.choppiness = 1.15; m.wind_velocity = 11; m.wave_scale_min = .02; m.random_seed = seed; m.time = 3.1; m.wave_alignment = .35; m.wave_direction = .7
    o.location = (-size * (rep / 2 - .5), -size * (rep / 2 - .5), z); return o
sea = ocean(80, 16, s['wave'], 5, 5, -.15)
bpy.ops.mesh.primitive_plane_add(size=8000, location=(0, 0, -.9 - s['wave'] * .5)); far = bpy.context.object
for p in sea.data.polygons: p.use_smooth = True
mat = bpy.data.materials.new('water'); mat.use_nodes = True; nt = mat.node_tree; b = nt.nodes['Principled BSDF']
b.inputs['Base Color'].default_value = (.006, .018, .024, 1); b.inputs['Roughness'].default_value = .09; b.inputs['IOR'].default_value = 1.33
tc = nt.nodes.new('ShaderNodeNewGeometry'); prev = None
for sca, st, dis in ((.9, .35, .10), (4.5, .3, .025)):
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sca; n.inputs['Detail'].default_value = 5
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = st; bp.inputs['Distance'].default_value = dis
    nt.links.new(tc.outputs['Position'], n.inputs['Vector']); nt.links.new(n.outputs[0], bp.inputs['Height'])
    if prev: nt.links.new(prev.outputs[0], bp.inputs['Normal'])
    prev = bp
nt.links.new(prev.outputs[0], b.inputs['Normal']); sea.data.materials.append(mat); far.data.materials.append(mat)
for m in sea.modifiers: pass

# ---- camera
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); link(cam); sc.camera = cam
cam.data.lens = s['lens']; cam.data.clip_end = 5000
if 'cam' in s: cam.location = s['cam']; aim = Vector(s['look_at'])
else:
    a = math.radians(s['cam_az']); aim = Vector(s['aim']); cam.location = (math.cos(a) * s['dist'], math.sin(a) * s['dist'], s['cam_z'])
d = aim - cam.location; cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
view_az = math.atan2(d.y, d.x)

# ---- sky, turned so its bright spot sits behind the ship
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; n = w.node_tree
e = n.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(f"{P}/{s['hdri']}.exr")
mp = n.nodes.new('ShaderNodeMapping'); co = n.nodes.new('ShaderNodeTexCoord')
# equirect in Blender: u=.5 looks along +X and u grows clockwise
sky_az = math.pi / 2 - (s['sky_u'] - .5) * 2 * math.pi
mp.inputs['Rotation'].default_value[2] = sky_az - (view_az + math.radians(s['sky_off']))
n.links.new(co.outputs['Generated'], mp.inputs['Vector']); n.links.new(mp.outputs[0], e.inputs['Vector']); n.links.new(e.outputs[0], n.nodes['Background'].inputs[0])
n.nodes['Background'].inputs[1].default_value = s['strength']

# ---- lamps
def lamp(loc, power, r=.12, col=(1, .50, .18)):
    l = bpy.data.objects.new('l', bpy.data.lights.new('l', 'POINT')); l.data.energy = power; l.data.color = col; l.data.shadow_soft_size = r
    link(l); l.parent = rig; l.location = loc; return l
def glow(loc, r, k, col=(1, .46, .13)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=(0, 0, 0)); o = bpy.context.object; o.parent = rig; o.location = loc
    m = bpy.data.materials.new('g'); m.use_nodes = True; q = m.node_tree.nodes['Principled BSDF']; q.inputs['Emission Color'].default_value = (*col, 1); q.inputs['Emission Strength'].default_value = k
    o.data.materials.append(m); o.visible_shadow = False
if s['lamp']:
    exec(compile(open(__file__.replace('sea.py', 'lamps.py')).read(), 'lamps', 'exec'))

# ---- real fog: a thin scattering layer over the water, so lamps and moon bloom in it
if s['fog'][0]:
    dens, h, col, g = s['fog']
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, h / 2 - 3)); f = bpy.context.object; f.scale = (900, 900, h)
    m = bpy.data.materials.new('fog'); m.use_nodes = True; q = m.node_tree; q.nodes.remove(q.nodes['Principled BSDF'])
    v = q.nodes.new('ShaderNodeVolumeScatter'); v.inputs['Color'].default_value = (*col, 1); v.inputs['Density'].default_value = dens; v.inputs['Anisotropy'].default_value = g
    q.links.new(v.outputs[0], q.nodes['Material Output'].inputs['Volume']); f.data.materials.append(m); c.volume_bounces = 1; c.volume_step_rate = 4
# ---- a lens bloom, in the compositor
sc.use_nodes = True; t = sc.node_tree
for x in list(t.nodes): t.nodes.remove(x)
rl = t.nodes.new('CompositorNodeRLayers'); cmp = t.nodes.new('CompositorNodeComposite')
gl = t.nodes.new('CompositorNodeGlare'); gl.glare_type = 'BLOOM'; gl.quality = 'HIGH'
gl.inputs['Threshold'].default_value = 1.0; gl.inputs['Strength'].default_value = s['glow']; gl.inputs['Size'].default_value = .6
t.links.new(rl.outputs['Image'], gl.inputs[0]); t.links.new(gl.outputs[0], cmp.inputs[0])
sc.render.filepath = out; sc.render.image_settings.file_format = 'PNG'
bpy.ops.render.render(write_still=True)
