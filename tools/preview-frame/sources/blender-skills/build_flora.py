"""Scatter sources for the ridge: four subalpine fir/pine variants, two fire-killed snags, three rocks.
Low-poly, game-style, real heights (9-19 m trees). Each source sits at the origin with its base at z = 0,
in the collections Trees, Snags and Rocks (scatter.py instances them and excludes the sources).

Usage: blender -b in.blend -P build_flora.py -- [--save out.blend]
"""
import json
import math
import random
import sys

import bmesh
import bpy
from mathutils import Vector, noise


def mat(name, color, rough, random_tint=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    nt = m.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Roughness"].default_value = rough
    if random_tint:
        # per-instance hue/value variation from Object Info > Random (works on GN instances)
        oi = nt.nodes.new("ShaderNodeObjectInfo")
        hsv = nt.nodes.new("ShaderNodeHueSaturation")
        mr = nt.nodes.new("ShaderNodeMapRange")
        mr.inputs[3].default_value, mr.inputs[4].default_value = 1 - random_tint, 1 + random_tint
        nt.links.new(oi.outputs["Random"], mr.inputs[0])
        nt.links.new(mr.outputs[0], hsv.inputs["Value"])
        hsv.inputs["Hue"].default_value = 0.5
        hsv.inputs["Color"].default_value = (*color, 1)
        nt.links.new(hsv.outputs["Color"], bsdf.inputs["Base Color"])
    return m


def coll(name):
    c = bpy.data.collections.get(name) or bpy.data.collections.new(name)
    if c.name not in bpy.context.scene.collection.children:
        bpy.context.scene.collection.children.link(c)
    return c


def trunk(bm, h, r0, r1, seg, mi):
    rings = []
    for z, r in ((0.0, r0), (h, r1)):
        rings.append([bm.verts.new((math.cos(2 * math.pi * i / seg) * r, math.sin(2 * math.pi * i / seg) * r, z))
                      for i in range(seg)])
    for i in range(seg):
        j = (i + 1) % seg
        bm.faces.new((rings[0][i], rings[0][j], rings[1][j], rings[1][i])).material_index = mi
    bm.faces.new(list(reversed(rings[0]))).material_index = mi
    bm.faces.new(rings[1]).material_index = mi


def tier(bm, z, radius, height, spikes, rng, mi):
    """A drooping star-shaped skirt of needles: apex above, jagged rim below, closed underneath."""
    apex = bm.verts.new((0, 0, z + height))
    rim, inner = [], []
    rot = rng.random() * math.tau
    for i in range(spikes * 2):
        a = rot + math.pi * i / spikes + rng.uniform(-0.08, 0.08)
        long = i % 2 == 0
        r = radius * (rng.uniform(0.85, 1.1) if long else rng.uniform(0.55, 0.7))
        droop = (0.0 if long else 0.12 * height) + rng.uniform(-0.05, 0.05) * height
        rim.append(bm.verts.new((math.cos(a) * r, math.sin(a) * r, z + droop)))
        inner.append(bm.verts.new((math.cos(a) * r * 0.35, math.sin(a) * r * 0.35, z + 0.22 * height)))
    n = len(rim)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((apex, rim[i], rim[j])).material_index = mi
        bm.faces.new((rim[j], rim[i], inner[i], inner[j])).material_index = mi
    under = bm.verts.new((0, 0, z + 0.3 * height))
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((inner[j], inner[i], under)).material_index = mi


def fir(name, h, width, tiers, seed, mats):
    """Subalpine fir: a narrow spire of many small drooping whorls, each slightly off-axis."""
    rng = random.Random(seed)
    bm = bmesh.new()
    trunk(bm, h * 0.94, 0.012 * h + 0.1, 0.04, 7, 1)
    base = h * rng.uniform(0.06, 0.12)
    for k in range(tiers):
        t = k / (tiers - 1)
        z = base + (h - base) * t * 0.95
        rad = width * (1 - t) ** 1.05 * rng.uniform(0.75, 1.15) + 0.18
        n0 = len(bm.verts)
        tier(bm, z, rad, (h - base) / tiers * 2.4, rng.choice((8, 9, 10, 11)), rng, 0)
        off = Vector((rng.uniform(-1, 1), rng.uniform(-1, 1), 0)) * 0.08 * rad
        bm.verts.ensure_lookup_table()
        for v in bm.verts[n0:]:
            v.co += off
    me = bpy.data.meshes.new(name)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    for m in mats:
        me.materials.append(m)
    return me


def snag(name, h, seed, mats):
    """A fire-killed tree: charred trunk, a broken top, a few stub branches."""
    rng = random.Random(seed)
    bm = bmesh.new()
    trunk(bm, h, 0.018 * h + 0.12, 0.05, 7, 0)
    for k in range(rng.randint(5, 8)):
        z = rng.uniform(0.35, 0.9) * h
        a = rng.uniform(0, math.tau)
        L = rng.uniform(0.6, 1.8) * (1.1 - z / h)
        d = Vector((math.cos(a), math.sin(a), rng.uniform(-0.35, 0.1))).normalized()
        p0 = Vector((0, 0, z))
        p1 = p0 + d * L
        side = d.cross(Vector((0, 0, 1))).normalized() * 0.04
        up = Vector((0, 0, 0.04))
        vs = [bm.verts.new(p) for p in (p0 - side - up, p0 + side - up, p0 + side + up, p0 - side + up)]
        tip = bm.verts.new(p1)
        for i in range(4):
            bm.faces.new((vs[i], vs[(i + 1) % 4], tip)).material_index = 0
    me = bpy.data.meshes.new(name)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mats[0])
    return me


def rock(name, size, seed, m):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0)
    off = Vector((seed * 3.1, seed * 1.7, 0.3))
    for v in bm.verts:
        d = 1 + 0.35 * noise.noise(v.co * 1.3 + off) + 0.12 * noise.noise(v.co * 3.7 + off)
        v.co = Vector((v.co.x * d * size, v.co.y * d * size * 0.8, max(v.co.z * d * size * 0.55, -0.3 * size)))
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(m)
    for p in me.polygons:
        p.use_smooth = False
    return me


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    save = argv[argv.index("--save") + 1] if "--save" in argv else None
    needles = mat("M_Needles", (0.035, 0.052, 0.032), 0.75, random_tint=0.3)
    bark = mat("M_Bark", (0.07, 0.05, 0.04), 0.9)
    char = mat("M_Char", (0.025, 0.022, 0.02), 0.75)
    stone = mat("M_Stone", (0.17, 0.165, 0.155), 0.85)
    made = {}
    trees = coll("Trees")
    for i, (h, w, t) in enumerate(((19.0, 2.6, 22), (15.0, 2.2, 19), (12.0, 1.9, 16), (9.0, 1.6, 13))):
        ob = bpy.data.objects.new(f"SRC_Fir_{i}", fir(f"SRC_Fir_{i}", h, w, t, 11 + i, [needles, bark]))
        trees.objects.link(ob)
        made[ob.name] = sum(len(p.vertices) - 2 for p in ob.data.polygons)
    snags = coll("Snags")
    for i, h in enumerate((16.0, 11.0)):
        ob = bpy.data.objects.new(f"SRC_Snag_{i}", snag(f"SRC_Snag_{i}", h, 40 + i, [char]))
        snags.objects.link(ob)
        made[ob.name] = sum(len(p.vertices) - 2 for p in ob.data.polygons)
    rocks = coll("Rocks")
    for i, s in enumerate((1.6, 0.9, 2.4)):
        ob = bpy.data.objects.new(f"SRC_Rock_{i}", rock(f"SRC_Rock_{i}", s, i + 2, stone))
        rocks.objects.link(ob)
        made[ob.name] = sum(len(p.vertices) - 2 for p in ob.data.polygons)
    res = {"ok": True, "tris": made}
    if save:
        bpy.ops.wm.save_as_mainfile(filepath=save)
        res["saved"] = save
    print("@@JSON@@" + json.dumps(res))


main()
