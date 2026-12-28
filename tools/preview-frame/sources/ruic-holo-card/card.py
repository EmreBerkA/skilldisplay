"""The film's card shots, from the skill's own card.blend: blender card.blend -P card.py -- <out dir> <scale> <samples> <from> <to> [step]
Foil turned up (the overlay on bird, sky and crumbs), camera and turn animated here; everything else as the skill built it."""
import bpy, sys, os, time
OUT, SC, SPP, F0, F1, *st = sys.argv[sys.argv.index('--')+1:]; st = int(st[0]) if st else 1; sc = bpy.context.scene; O = bpy.data.objects
piv = O['转卡控制 · 播放时间线预览']; piv.animation_data and piv.animation_data_clear(); cam = sc.camera
for m in bpy.data.materials:
    if not m.node_tree: continue
    for n in m.node_tree.nodes:
        if n.type == 'MIX_RGB' and n.blend_type == 'OVERLAY': n.inputs[0].default_value = {'叠加 · 主体镭射': .62, '背景轻镭射': .80}.get(n.name, .5)
N = {n.name: n for t in [m.node_tree for m in bpy.data.materials if m.node_tree]+list(bpy.data.node_groups) for n in t.nodes}
N['条带 · 0.55 / 畸变 7'].inputs['Scale'].default_value = 1.0; N['条纹强度'].inputs[1].default_value = .75; N['限制辉光覆盖 0.018'].inputs[1].default_value = .003     # more bands, brighter; the ink lines keep their black
r = N['粉 → 黄 → 蓝 → 白'].color_ramp
while len(r.elements) > 1: r.elements.remove(r.elements[-1])
r.elements[0].position = 0; r.elements[0].color = (.85, .06, .45, 1)
for p, c in ((.2, (1, .35, .08, 1)), (.38, (1, .85, .10, 1)), (.54, (.12, .9, .35, 1)), (.7, (.05, .75, 1, 1)), (.86, (.30, .22, 1, 1)), (1, (.95, .35, 1, 1))): r.elements.new(p).color = c
io = lambda x: (lambda x: x*x*x*(x*(6*x-15)+10))(max(0, min(1, x)))
def key(f, K):
    i = 0
    while i < len(K)-2 and f >= K[i+1][0]: i += 1
    a, b = K[i], K[i+1]; k = io((f-a[0])/(b[0]-a[0])); return [p+(q-p)*k for p, q in zip(a[1:], b[1:])]
#    frame, pitch, turn, zoom, card centre on screen (px right of and above the middle)
K = [(126, 0, 0, 1, 320, 0), (166, .12, -.55, 1.0, 320, 0), (212, -.10, .52, 1.0, 320, 0), (246, .05, .22, 2.3, 300, -520), (280, -.06, -.36, 2.3, 300, -520), (308, 0, -.12, 1, 320, 0), (366, .06, .40, 1.0, 320, 0)]
sc.use_nodes = False; sc.render.film_transparent = True; sc.render.resolution_x, sc.render.resolution_y = 1920, 1080; sc.render.resolution_percentage = int(100*float(SC)); sc.cycles.samples = int(SPP); sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .03; sc.cycles.use_denoising = True; sc.cycles.denoising_quality = 'FAST'; sc.cycles.denoising_prefilter = 'FAST'; sc.render.use_persistent_data = True; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'Standard'; cam.data.type = 'ORTHO'
U = 9.45/960; os.makedirs(OUT, exist_ok=True); t0 = time.time()
for f in range(int(F0), int(F1), st):
    p = f'{OUT}/c{f:04d}.png'
    if os.path.exists(p): continue
    rx, ry, z, px, py = key(f, K); sc.frame_set(1+int((f-126)*.4)); piv.rotation_euler = (rx, 0, ry); cam.data.ortho_scale = 1920*U/z; cam.location = (-px*U/z, -20, -py*U/z); r_ = sc.render; r_.use_border = True; r_.use_crop_to_border = False; r_.border_min_x = max(0, (960+px-345*z)/1920); r_.border_max_x = min(1, (960+px+345*z)/1920); r_.border_min_y, r_.border_max_y = 0, 1; r_.filepath = p; bpy.ops.render.render(write_still=True)
print('CARD', F0, F1, round(time.time()-t0), 's')
