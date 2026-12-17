"""Render the 10 s storm shot on CPU in three parts, then put it together in linear light.

The camera is locked off; the only camera change is a slow lens creep (zoom), which for a pinhole camera
is exactly a crop of a wider frame. Everything static is rendered once, wide; only the rain moves.

  plate  --flash 0|1   the scene without rain, wide (lens L0), with fog and clouds, once with the lightning
                       at zero and once at its peak frame (the flash lamp, bolt emission and sky flash keyed
                       by lightning.py all scale with one envelope v(t), so a frame = A + v(t) * (B - A))
  rain   --frames a-b  only the rain (precipitation.py), every other object as holdout, film transparent,
                       with the lens and shift of that frame's crop, at the output size
  comp   --frames a-b  crop + resample the plates, add the flash by v(t) (+ a glow around the bolt),
                       lay the rain over, save PNG through the scene's own view transform (AgX + look)

Usage: blender -b storm.blend -P render_film.py -- plate|rain|comp [--flash 0|1] [--frames 1-300]
       [--samples N] [--dir DIR] [--res 1920 1080]
"""
import math
import os
import sys

import bpy
import numpy as np

OUT_W, OUT_H = 1920, 1080
ZOOM_END = 1.16            # lens creep over the shot: L(t) = L0 * zoom(t)
PLATE_W = 2240             # >= OUT_W * ZOOM_END, so the end frame is still downsampled
PLATE_H = PLATE_W * 9 // 16
EXPOSURE, LOOK = -0.6, "AgX - Punchy"
LOOP = 60                  # rain loop length in frames (precipitation.py --loop-frames)
RAIN_FLASH = 2.5           # rain brightening at the flash peak (rain lit by the flash, approximated)
RAIN_GAIN = float(os.environ.get("RAIN_GAIN", 1.2))  # grade of the rain layer, so the tower still reads through it
RAIN_STREAK = int(os.environ.get("RAIN_STREAK", 5))  # +-px blur along the fall line: joins the 16-sample dotted streaks
RAIN_FLOOR = float(os.environ.get("RAIN_FLOOR", 0.25))
RAIN_ANGLE = math.radians(9.0)                       # measured lean of the streaks (wind 1.5 m/s at 8.9 m/s)


def args():
    a = sys.argv[sys.argv.index("--") + 1:]
    o = {"mode": a[0], "flash": 0, "frames": "1-300", "samples": 32, "dir": "//../render/film"}
    for k in ("--flash", "--frames", "--samples", "--dir"):
        if k in a:
            o[k[2:]] = a[a.index(k) + 1]
    o["flash"], o["samples"] = int(o["flash"]), int(o["samples"])
    lo, hi = (int(x) for x in o["frames"].split("-"))
    o["frames"] = range(lo, hi + 1)
    o["dir"] = bpy.path.abspath(o["dir"])
    os.makedirs(o["dir"], exist_ok=True)
    return o


def ease(t):
    return t * t * (3 - 2 * t)


def crop(frame, sc):
    """Zoom factor and crop centre (plate-width units from the plate centre, y up) for a frame."""
    t = (frame - sc.frame_start) / max(sc.frame_end - sc.frame_start, 1)
    z = 1.0 + (ZOOM_END - 1.0) * (0.25 * t + 0.75 * ease(t))  # moves from the first frame, settles at the end
    lim_u, lim_v = 0.5 * (1 - 1 / z), 0.28125 * (1 - 1 / z)
    cu, cv = cab_uv(sc)
    return z, (0.95 * max(-lim_u, min(lim_u, cu)), 0.95 * max(-lim_v, min(lim_v, cv)))


_CAB = None


def cab_uv(sc):
    global _CAB
    if _CAB is None:
        from bpy_extras.object_utils import world_to_camera_view
        from mathutils import Vector
        tw = bpy.data.objects["SM_Lookout"]
        p = world_to_camera_view(sc, sc.camera, tw.matrix_world @ Vector((0, 0, 14.5)))
        _CAB = ((p.x - 0.5), (p.y - 0.5) * 9 / 16)  # width units, from the centre, y up
    return _CAB


def flash_v(frame):
    """Normalised lightning envelope v(t) from the flash lamp's energy keys, and the peak frame."""
    from bpy_extras import anim_utils
    ad = bpy.data.objects["ENV_Storm_Flash"].data.animation_data
    fc = anim_utils.action_get_channelbag_for_slot(ad.action, ad.action_slot).fcurves.find("energy")
    top = max(fc.keyframe_points, key=lambda k: k.co[1])
    return max(fc.evaluate(frame), 0.0) / top.co[1], top.co[0]


def setup_cycles(sc, samples, denoise):
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = samples
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.02
    sc.cycles.use_denoising = denoise
    if denoise:
        sc.cycles.denoiser = "OPENIMAGEDENOISE"
        sc.cycles.denoising_input_passes = "RGB_ALBEDO_NORMAL"
    sc.render.use_persistent_data = True
    sc.render.image_settings.media_type = "IMAGE"
    sc.render.image_settings.file_format = "OPEN_EXR"
    sc.render.image_settings.color_depth = "32"
    sc.render.image_settings.color_mode = "RGBA"


def plate(o):
    sc = bpy.context.scene
    setup_cycles(sc, o["samples"], True)
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = PLATE_W, PLATE_H, 100
    bpy.data.objects["ENV_Weather_Rain"].hide_render = True
    bpy.data.objects["ENV_Storm_Bolt"].hide_render = not o["flash"]
    _, peak_frame = flash_v(1)
    quiet = next(f for f in range(sc.frame_start, sc.frame_end) if flash_v(f)[0] == 0.0)
    sc.frame_set(int(peak_frame) if o["flash"] else quiet)
    sc.render.film_transparent = False
    sc.render.filepath = os.path.join(o["dir"], f"plate_{'B' if o['flash'] else 'A'}.exr")
    bpy.ops.render.render(write_still=True)
    print("@@PLATE", sc.render.filepath, sc.frame_current)


def rain(o):
    """The rain loop (precipitation.py --loop-frames LOOP: frame LOOP+1 == frame 1) at plate size and lens."""
    sc = bpy.context.scene
    setup_cycles(sc, o["samples"], False)
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = PLATE_W, PLATE_H, 100
    sc.render.film_transparent = True
    # The rain box (precipitation.py sizes it to the camera's near frustum, ~26 x 33 x 15 m between z 110
    # and 125) holds nothing else: no tree, slope or tower is inside it, so nothing can hide a drop.
    # Everything but the rain and the lights is left out of this layer.
    rb = bpy.data.objects["ENV_Weather_Rain"]
    for ob in sc.objects:
        if ob.type not in ("LIGHT", "CAMERA") and ob != rb:
            ob.hide_render = True
    # light it as between flashes; comp brightens it with the flash envelope
    fl = bpy.data.objects["ENV_Storm_Flash"]
    fl.hide_render = True
    for f in o["frames"]:
        sc.frame_set(f)
        sc.render.filepath = os.path.join(o["dir"], f"rain_{f:04d}.exr")
        if not os.path.exists(sc.render.filepath):
            bpy.ops.render.render(write_still=True)


def load(path):
    img = bpy.data.images.load(path, check_existing=False)
    a = np.empty(img.size[0] * img.size[1] * 4, np.float32)
    img.pixels.foreach_get(a)
    a = a.reshape(img.size[1], img.size[0], 4)  # rows bottom-up
    bpy.data.images.remove(img)
    return a


def blur(a, r):
    """Cheap wide gaussian-ish blur: three box passes on a quarter-size copy, then upsample."""
    h, w = a.shape[:2]
    s = a[: h // 4 * 4, : w // 4 * 4].reshape(h // 4, 4, w // 4, 4, -1).mean((1, 3))
    k = max(1, int(r / 4))
    for _ in range(3):
        for ax in (0, 1):
            c = np.cumsum(np.pad(s, [(k + 1, k) if i == ax else (0, 0) for i in range(3)], mode="edge"), axis=ax)
            s = (np.take(c, range(2 * k + 1, c.shape[ax]), axis=ax) - np.take(c, range(0, c.shape[ax] - 2 * k - 1), axis=ax)) / (2 * k + 1)
    s = np.repeat(np.repeat(s, 4, 0), 4, 1)
    out = np.zeros_like(a)
    out[: s.shape[0], : s.shape[1]] = s
    return out


def resample(src, z, cu, cv):
    """Crop the plate around (cu, cv) at zoom z and resample to OUT size (bilinear on a 2x grid, box down)."""
    ph, pw = src.shape[:2]
    cw = pw / z
    ss = 2
    xs = (np.arange(OUT_W * ss) + 0.5) / (OUT_W * ss)
    ys = (np.arange(OUT_H * ss) + 0.5) / (OUT_H * ss)
    px = pw / 2 + cu * pw + (xs - 0.5) * cw - 0.5
    py = ph / 2 + cv * pw + (ys - 0.5) * cw * OUT_H / OUT_W - 0.5  # rows bottom-up, y up
    x0 = np.clip(np.floor(px).astype(int), 0, pw - 2)
    y0 = np.clip(np.floor(py).astype(int), 0, ph - 2)
    fx = (px - x0)[None, :, None]
    fy = (py - y0)[:, None, None]
    a = src[y0][:, x0]
    b = src[y0][:, x0 + 1]
    c = src[y0 + 1][:, x0]
    d = src[y0 + 1][:, x0 + 1]
    r = (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy
    return r.reshape(OUT_H, ss, OUT_W, ss, 4).mean((1, 3))


def comp(o):
    sc = bpy.context.scene
    sc.view_settings.exposure, sc.view_settings.look = EXPOSURE, LOOK
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_depth = "8"
    sc.render.image_settings.color_mode = "RGB"
    A = load(os.path.join(o["dir"], "plate_A.exr"))
    B = load(os.path.join(o["dir"], "plate_B.exr"))
    D = B - A
    # glow around the bolt only: B - A is ~1-2 for the sky flash and 400+ on the bolt itself
    core = np.clip(D - 5.0, 0, 40.0)
    glow = blur(core, 14) * 0.22 + blur(core, 60) * 0.05
    D[..., 3] = 0.0
    glow[..., 3] = 0.0
    out_img = bpy.data.images.new("film", OUT_W, OUT_H, alpha=False, float_buffer=True)
    for f in o["frames"]:
        dst = os.path.join(os.environ.get("OUT_DIR", o["dir"]), f"frame_{f:04d}.png")
        z, (cu, cv) = crop(f, sc)
        v, _ = flash_v(f)
        lin = resample(A + v * (D + glow), z, cu, cv)
        r = resample(load(os.path.join(o["dir"], f"rain_{(f - 1) % LOOP + 1:04d}.exr")), z, cu, cv)
        r[r[..., 3] < RAIN_FLOOR] = 0.0  # drop the faint sub-pixel speckle of far drops (noise, not rain)
        if RAIN_STREAK:  # a short shutter-like blur along the streaks (rows are bottom-up, y up)
            acc = np.zeros_like(r)
            for k in range(-RAIN_STREAK, RAIN_STREAK + 1):
                acc += np.roll(r, (int(round(k * math.cos(RAIN_ANGLE))), int(round(k * math.sin(RAIN_ANGLE)))), (0, 1))
            r = acc / (2 * RAIN_STREAK + 1)
        lin[..., :3] = lin[..., :3] * (1 - RAIN_GAIN * r[..., 3:4]) + r[..., :3] * RAIN_GAIN * (1 + RAIN_FLASH * v)
        lin[..., 3] = 1.0
        out_img.pixels.foreach_set(lin.astype(np.float32).ravel())
        out_img.save_render(dst, scene=sc)
        print("@@FRAME", f, round(v, 3), round(z, 4))


o = args()
{"plate": plate, "rain": rain, "comp": comp}[o["mode"]](o)
