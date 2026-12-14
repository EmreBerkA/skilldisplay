"""Our glue between the skill scripts: set the tower on its pad, light the cab, mask the scatter,
quiet the terrain material's snow band (the ridge is below the snow line in this story) and set up
the camera move. Everything else in the scene comes from blender-skills scripts.

Usage: blender -b in.blend -P place_scene.py -- --pad X Y [--frames 300] [--fps 30] [--save out.blend]
"""
import json
import math
import sys

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

# static camera: azimuth (deg) and distance from the tower, height above the pad, side offset of the aim
CAM = dict(azimuth=100.0, distance=95.0, height=12.0, aim_side=0.12, aim_up=3.0, lens=48.0)


def arg(argv, name, n=1, cast=float, default=None):
    if name not in argv:
        return default
    i = argv.index(name)
    vals = [cast(v) for v in argv[i + 1:i + 1 + n]]
    return vals if n > 1 else vals[0]


def ground_z(terrain, x, y):
    dg = bpy.context.evaluated_depsgraph_get()
    bvh = BVHTree.FromObject(terrain, dg)
    hit = bvh.ray_cast(Vector((x, y, 1000.0)), Vector((0, 0, -1)))
    return hit[0].z if hit[0] is not None else 0.0


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    pad = arg(argv, "--pad", 2)
    frames = int(arg(argv, "--frames", default=300))
    fps = int(arg(argv, "--fps", default=30))
    save = arg(argv, "--save", cast=str)
    sc = bpy.context.scene
    sc.render.fps, sc.frame_start, sc.frame_end = fps, 1, frames
    sc.render.resolution_x, sc.render.resolution_y = 1920, 1080

    terrain = bpy.data.objects["Terrain"]
    tower = bpy.data.objects["SM_Lookout"]
    gz = ground_z(terrain, pad[0], pad[1])
    tower.location = (pad[0], pad[1], gz)
    tower.rotation_euler.z = math.radians(-35)
    base = Vector(tower.location)

    # snow band of the terrain material -> wet late-summer grass (the ridge sits below the snow line)
    mt = bpy.data.materials["M_Terrain"].node_tree
    for n in mt.nodes:
        if n.type == "MIX" and tuple(round(v, 2) for v in n.inputs[7].default_value[:3]) == (0.8, 0.82, 0.86):
            n.inputs[7].default_value = (0.075, 0.07, 0.035, 1)

    # workaround: surface_weather.py re-links a BSDF input by its source socket *identifier*, which fails for
    # a Mix node ("Result_Color" vs the name "Result"); a reroute in between has identifier == name
    bsdf = next(n for n in mt.nodes if n.type == "BSDF_PRINCIPLED")
    for key in ("Base Color", "Roughness"):
        sock = bsdf.inputs[key]
        if sock.is_linked and sock.links[0].from_node.type != "REROUTE":
            src = sock.links[0].from_socket
            rr = mt.nodes.new("NodeReroute")
            mt.links.new(src, rr.inputs[0])
            mt.links.new(rr.outputs[0], sock)

    # scatter mask: no trees on the pad or right in front of the lens path
    me = terrain.data
    co = np.empty(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)
    d_pad = np.hypot(co[:, 0] - pad[0], co[:, 1] - pad[1])
    mask = np.clip((d_pad - 11.0) / 6.0, 0, 1)
    cam_pos = base + Vector((math.cos(math.radians(CAM["azimuth"])) * CAM["distance"],
                             math.sin(math.radians(CAM["azimuth"])) * CAM["distance"], CAM["height"]))
    mask *= np.clip((np.hypot(co[:, 0] - cam_pos.x, co[:, 1] - cam_pos.y) - 30.0) / 8.0, 0, 1)
    view = (base - cam_pos).to_2d().normalized()
    left = Vector((-view.y, view.x))
    burn_c = base.to_2d() + view * 110.0 + left * 45.0  # a burn scar on the slope behind, left of the tower
    at = me.attributes.get("TreeMask") or me.attributes.new("TreeMask", "FLOAT", "POINT")
    at.data.foreach_set("value", mask.astype(np.float32))
    # a burn scar: snags only on the slope beyond the tower
    burn = np.clip(1 - np.hypot(co[:, 0] - burn_c.x, co[:, 1] - burn_c.y) / 70.0, 0, 1) * mask
    at = me.attributes.get("BurnMask") or me.attributes.new("BurnMask", "FLOAT", "POINT")
    at.data.foreach_set("value", burn.astype(np.float32))
    tm = mask * (1 - np.clip(burn * 3, 0, 1))
    at = me.attributes.get("LiveMask") or me.attributes.new("LiveMask", "FLOAT", "POINT")
    at.data.foreach_set("value", tm.astype(np.float32))

    # cab practicals: a warm tungsten lamp over the firefinder, a dimmer fill low in the cab
    for name, off, power, radius in (("PR_CabLamp", (0, 0, 15.3), 70.0, 0.12), ("PR_CabFill", (0.6, 0.4, 13.8), 25.0, 0.3)):
        ld = bpy.data.lights.get(name) or bpy.data.lights.new(name, "POINT")
        ld.energy, ld.shadow_soft_size = power, radius
        ld.use_temperature, ld.temperature = True, 2700
        ob = bpy.data.objects.get(name) or bpy.data.objects.new(name, ld)
        if ob.name not in sc.collection.objects:
            sc.collection.objects.link(ob)
        rot = tower.matrix_world.to_3x3()
        ob.location = base + rot @ Vector(off)

    # camera move
    cd = bpy.data.cameras.get("CAM_Shot") or bpy.data.cameras.new("CAM_Shot")
    cam = bpy.data.objects.get("CAM_Shot") or bpy.data.objects.new("CAM_Shot", cd)
    if cam.name not in sc.collection.objects:
        sc.collection.objects.link(cam)
    cam.animation_data_clear()
    cd.animation_data_clear()
    cam.constraints.clear()
    cam.location = cam_pos
    cab = base + Vector((0, 0, 14.0))
    d = (cab - cam_pos).normalized()
    side = d.cross(Vector((0, 0, 1))).normalized()
    aim = cab - side * CAM["aim_side"] * (cab - cam_pos).length + Vector((0, 0, CAM["aim_up"]))
    cam.rotation_euler = (aim - cam_pos).to_track_quat("-Z", "Y").to_euler()
    cd.lens = CAM["lens"]
    cd.sensor_width = 36.0
    cd.clip_start, cd.clip_end = 0.5, 3000.0
    sc.camera = cam
    sc.frame_set(1)

    res = {"ok": True, "pad": [round(v, 2) for v in tower.location], "camera": [round(v, 2) for v in cam_pos], "view_heading_deg": round(math.degrees(math.atan2(d.x, d.y)), 1),
           "tree_mask_mean": round(float(mask.mean()), 3), "burn_mean": round(float(burn.mean()), 3)}
    if save:
        bpy.ops.wm.save_as_mainfile(filepath=save)
        res["saved"] = save
    print("@@JSON@@" + json.dumps(res))


main()
