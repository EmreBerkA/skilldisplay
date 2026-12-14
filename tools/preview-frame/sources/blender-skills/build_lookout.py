"""SM_Lookout: a game-ready fire-lookout tower at real scale (1 unit = 1 m), built with bmesh.

Steel tower (4 tapered legs, girts, X-braces, footings), switchback stairs with landings,
a catwalk with railing and knee braces, a 4.3 m cab with siding, a window band with mullions,
propped storm shutters, a hip roof with a lightning rod, and a firefinder inside.
One object, six material slots, origin at the bottom centre, ground at z = 0.

Usage: blender -b -P build_lookout.py -- [--save out.blend]
"""
import json
import math
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector

H = 13.0          # cab floor height
BASE = 3.25       # half footprint at the ground
TOP = 1.8         # half footprint at the cab floor
CAB = 2.15        # half width of the cab
DECK = 3.05       # half width of the catwalk
LEVELS = [0.0, 3.25, 6.5, 9.75, H]

MATS = ["M_Steel", "M_Siding", "M_Trim", "M_Wood", "M_Glass", "M_Concrete"]
S, SID, TRIM, WOOD, GLASS, CONC = range(6)


def leg_xy(z):
    t = z / H
    return BASE + (TOP - BASE) * t


def box(bm, center, size, mat, rot=None):
    """Axis box (optionally rotated by a 3x3 matrix) centred at `center`."""
    sx, sy, sz = (s / 2 for s in size)
    m = rot.to_4x4() if rot is not None else Matrix.Identity(4)
    vs = []
    for x, y, z in ((-1, -1, -1), (1, -1, -1), (1, 1, -1), (-1, 1, -1),
                    (-1, -1, 1), (1, -1, 1), (1, 1, 1), (-1, 1, 1)):
        vs.append(bm.verts.new(Vector(center) + (m @ Vector((x * sx, y * sy, z * sz)))))
    faces = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    for f in faces:
        bm.faces.new([vs[i] for i in f]).material_index = mat


def beam(bm, p0, p1, w, d, mat, up=Vector((0, 0, 1))):
    """Box of cross-section w x d running from p0 to p1."""
    p0, p1 = Vector(p0), Vector(p1)
    axis = p1 - p0
    L = axis.length
    zt = axis.normalized()
    u = up if abs(zt.dot(up)) < 0.95 else Vector((1, 0, 0))
    xt = u.cross(zt).normalized()
    yt = zt.cross(xt).normalized()
    rot = Matrix((xt, yt, zt)).transposed()
    box(bm, (p0 + p1) / 2, (w, d, L), mat, rot)


def cylinder(bm, p0, p1, r, seg, mat, r1=None):
    p0, p1 = Vector(p0), Vector(p1)
    r1 = r if r1 is None else r1
    zt = (p1 - p0).normalized()
    u = Vector((0, 0, 1)) if abs(zt.z) < 0.95 else Vector((1, 0, 0))
    xt = u.cross(zt).normalized()
    yt = zt.cross(xt)
    ring0, ring1 = [], []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        d = xt * math.cos(a) + yt * math.sin(a)
        ring0.append(bm.verts.new(p0 + d * r))
        ring1.append(bm.verts.new(p1 + d * r1))
    for i in range(seg):
        j = (i + 1) % seg
        bm.faces.new((ring0[i], ring0[j], ring1[j], ring1[i])).material_index = mat
    bm.faces.new(list(reversed(ring0))).material_index = mat
    bm.faces.new(ring1).material_index = mat


def side_member(bm, rot, inner, outer, z0, z1, mat):
    """Perimeter member of one side, spanning t in [-outer, inner] (pinwheel corners: no overlaps)."""
    t0, t1 = -outer, inner
    box(bm, rot @ Vector(((t0 + t1) / 2, (inner + outer) / 2, (z0 + z1) / 2)), (t1 - t0, outer - inner, z1 - z0), mat, rot)


def tower(bm):
    corners = [(1, 1), (-1, 1), (-1, -1), (1, -1)]
    # footings (sunk 0.3 m so they meet sloped ground), legs
    for sx, sy in corners:
        box(bm, (sx * BASE, sy * BASE, 0.05), (0.7, 0.7, 0.7), CONC)
        beam(bm, (sx * BASE, sy * BASE, 0.3), (sx * TOP, sy * TOP, H - 0.02), 0.2, 0.2, S)
    # girts at each level and X-braces between levels, on all four faces
    for k, z in enumerate(LEVELS[1:-1], 1):
        a = leg_xy(z)
        for i in range(4):
            (x0, y0), (x1, y1) = corners[i], corners[(i + 1) % 4]
            p, q = Vector((x0 * a, y0 * a, z)), Vector((x1 * a, y1 * a, z))
            dv = (q - p).normalized() * 0.1  # girts butt into the legs' faces
            beam(bm, p + dv, q - dv, 0.12, 0.12, S)
    for k in range(len(LEVELS) - 1):
        z0, z1 = LEVELS[k] + (0.35 if k == 0 else 0.0), LEVELS[k + 1]
        a0, a1 = leg_xy(z0), leg_xy(z1)
        for i in range(4):
            (x0, y0), (x1, y1) = corners[i], corners[(i + 1) % 4]
            # brace bars sit 4 cm outside the leg centre plane, so they never share a face with a leg
            n = Vector(((x0 + x1) / 2, (y0 + y1) / 2, 0)).normalized() * 0.04
            for (pa, pb) in (((x0, y0, a0, z0), (x1, y1, a1, z1)), ((x1, y1, a0, z0), (x0, y0, a1, z1))):
                p = Vector((pa[0] * pa[2], pa[1] * pa[2], pa[3])) + n
                q = Vector((pb[0] * pb[2], pb[1] * pb[2], pb[3])) + n
                beam(bm, p, q, 0.07, 0.025, S, up=n.normalized())


def stairs(bm):
    """Switchback flights (two per level) inside the tower, landings at both ends, a post at each corner."""
    width, run, steps = 0.8, 0.26, 9
    length = run * steps
    e = length / 2
    zs = [i * H / 8 for i in range(9)]
    for k in range(8):
        z0, z1 = zs[k], zs[k + 1]
        rise = (z1 - z0) / steps
        d = 1 if k % 2 == 0 else -1
        x0 = -0.45 if k % 2 == 0 else 0.45
        y_start = -d * e
        for s in range(steps):
            box(bm, (x0, y_start + d * (s + 0.5) * run, z0 + (s + 1) * rise - 0.03), (width + 0.06, run + 0.03, 0.05), WOOD)
        for side in (-1, 1):
            sx = x0 + side * (width / 2 + 0.035)
            beam(bm, (sx, y_start - d * 0.05, z0 + 0.02), (sx, y_start + d * (length + 0.05), z1 - 0.06), 0.05, 0.2, S)
            beam(bm, (sx, y_start, z0 + 0.95), (sx, y_start + d * length, z1 + 0.95), 0.04, 0.04, S)
            for t in (0.33, 0.66):
                py, pz = y_start + d * length * t, z0 + (z1 - z0) * t
                beam(bm, (sx, py, pz + 0.05), (sx, py, pz + 0.95), 0.035, 0.035, S)
        if z1 < H - 0.01:
            yl = d * (e + 0.42)
            box(bm, (0, yl, z1 - 0.04), (1.86, 0.84, 0.08), WOOD)
            box(bm, (0, yl + d * 0.44, z1 - 0.12), (1.9, 0.06, 0.16), S)
    for sx in (-0.93, 0.93):
        for sy in (-(e + 0.86), e + 0.86):
            box(bm, (sx, sy, H / 2 - 0.05), (0.08, 0.08, H - 0.1), S)
    # tie the stair column to the tower at each main level
    for z in LEVELS[1:-1]:
        a = leg_xy(z)
        for sy in (-(e + 0.86), e + 0.86):
            beam(bm, (-0.97, sy, z - 0.2), (-a, sy, z - 0.2), 0.07, 0.07, S)
            beam(bm, (0.97, sy, z - 0.2), (a, sy, z - 0.2), 0.07, 0.07, S)


def catwalk(bm):
    z = H
    # deck frame and planks
    box(bm, (0, 0, z + 0.06), (2 * DECK, 2 * DECK, 0.12), WOOD)
    for i in range(4):
        rot = Matrix.Rotation(i * math.pi / 2, 3, "Z")
        # rim joist
        side_member(bm, rot, DECK, DECK + 0.08, z - 0.19, z + 0.11, S)
        # knee braces from the tower legs out under the deck
        leg = rot @ Vector((leg_xy(z - 2.4), leg_xy(z - 2.4), z - 2.4))
        for tgt in (Vector((TOP, DECK, z - 0.12)), Vector((DECK, TOP, z - 0.12))):
            beam(bm, leg, rot @ tgt, 0.1, 0.1, S)
        # railing: posts, top rail, mid rail
        n_posts = 7
        for j in range(n_posts - 1):
            t = -DECK + 0.08 + j * (2 * DECK - 0.16) / (n_posts - 1)
            p = rot @ Vector((t, DECK - 0.06, z + 0.12))
            beam(bm, p, p + Vector((0, 0, 1.0)), 0.07, 0.07, S)
        for hgt, th in ((1.1, 0.08), (0.6, 0.05)):
            side_member(bm, rot, DECK - 0.06 - th / 2, DECK - 0.06 + th / 2, z + hgt - th / 2, z + hgt + th / 2, S)


def cab(bm):
    z = H + 0.12
    wall_t = 0.12
    sill, head, eave = z + 0.95, z + 2.25, z + 2.5
    for i in range(4):
        rot = Matrix.Rotation(i * math.pi / 2, 3, "Z")
        L = 2 * CAB
        # lower wall with board-and-batten siding
        side_member(bm, rot, CAB - wall_t, CAB, z, sill, SID)
        for j in range(15):
            t = -CAB + 0.12 + j * (L - 0.24) / 14
            box(bm, rot @ Vector((t, CAB + 0.012, (z + sill) / 2)), (0.05, 0.03, sill - z - 0.06), SID, rot)
        # sill and header trim
        side_member(bm, rot, CAB - 0.1, CAB + 0.14, sill, sill + 0.06, TRIM)
        side_member(bm, rot, CAB - wall_t - 0.01, CAB + 0.01, head, eave, SID)
        # corner posts and mullions
        for j in range(5):
            t = -CAB + wall_t / 2 + j * (L - wall_t) / 5
            box(bm, rot @ Vector((t, CAB - wall_t / 2, (sill + head) / 2 + 0.03)), (0.09, wall_t, head - sill - 0.06), TRIM, rot)
        # transom bar
        box(bm, rot @ Vector((0, CAB - wall_t / 2, sill + 0.88)), (L - 2 * wall_t - 0.1, 0.07, 0.06), TRIM, rot)
        # glass panes, set 4 cm in from the outer face
        for j in range(5):
            t0 = -CAB + wall_t / 2 + j * (L - wall_t) / 5 + 0.045
            t1 = -CAB + wall_t / 2 + (j + 1) * (L - wall_t) / 5 - 0.045
            box(bm, rot @ Vector(((t0 + t1) / 2, CAB - wall_t / 2 - 0.02, (sill + 0.06 + head) / 2)),
                (t1 - t0 + 0.01, 0.02, head - sill - 0.06), GLASS, rot)
        # storm shutter, hinged at the eave, propped out at 24 degrees below horizontal
        hinge = Vector((0, CAB + 0.05, eave - 0.02))
        sh_len = 1.25
        c_local = hinge + Vector((0, math.sin(math.radians(66)) * sh_len / 2, -math.cos(math.radians(66)) * sh_len / 2))
        box(bm, rot @ c_local, (L + 0.1, 0.05, sh_len), TRIM, rot @ Matrix.Rotation(math.radians(66), 3, "X"))
        tip = hinge + Vector((0, math.sin(math.radians(66)) * sh_len * 0.92, -math.cos(math.radians(66)) * sh_len * 0.92))
        for t in (-CAB + 0.25, CAB - 0.25):
            beam(bm, rot @ Vector((t, CAB + 0.05, sill)), rot @ Vector((t, tip.y, tip.z - 0.03)), 0.04, 0.04, TRIM)
    # floor inside (the deck shows through), ceiling
    box(bm, (0, 0, eave + 0.03), (2 * CAB, 2 * CAB, 0.06), SID)


def roof(bm):
    z0 = H + 0.12 + 2.5 + 0.06
    ov = CAB + 0.55
    apex = z0 + 1.25
    # thin eave slab + a hip pyramid
    box(bm, (0, 0, z0 + 0.04), (2 * ov, 2 * ov, 0.08), TRIM)
    base = [bm.verts.new((x * ov, y * ov, z0 + 0.08)) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    top = bm.verts.new((0, 0, apex))
    for i in range(4):
        bm.faces.new((base[i], base[(i + 1) % 4], top)).material_index = TRIM
    bm.faces.new(list(reversed(base))).material_index = TRIM
    # ridge caps along the hips
    for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        beam(bm, (x * ov * 0.98, y * ov * 0.98, z0 + 0.1), (0, 0, apex + 0.02), 0.07, 0.07, S)
    # lightning rod with a ball, and a small anemometer mast
    cylinder(bm, (0, 0, apex - 0.05), (0, 0, apex + 1.6), 0.018, 8, S)
    cylinder(bm, (0, 0, apex + 1.6), (0, 0, apex + 1.66), 0.05, 8, S, r1=0.02)
    m0 = Vector((ov - 0.35, -(ov - 0.35), z0 + 0.1))
    cylinder(bm, m0, m0 + Vector((0, 0, 1.3)), 0.025, 8, S)
    hub = m0 + Vector((0, 0, 1.3))
    for k in range(3):
        a = k * 2 * math.pi / 3
        tip = hub + Vector((math.cos(a) * 0.28, math.sin(a) * 0.28, 0))
        beam(bm, hub, tip, 0.022, 0.022, S)
        cylinder(bm, tip - Vector((0, 0, 0.05)), tip + Vector((0, 0, 0.05)), 0.055, 8, S, r1=0.03)


def interior(bm):
    z = H + 0.12
    # firefinder pedestal with its map disc and sighting arms
    cylinder(bm, (0, 0, z), (0, 0, z + 1.0), 0.07, 8, S)
    cylinder(bm, (0, 0, z + 1.0), (0, 0, z + 1.05), 0.42, 24, WOOD)
    beam(bm, (-0.42, 0, z + 1.07), (0.42, 0, z + 1.07), 0.03, 0.02, S)
    for x in (-0.4, 0.4):
        beam(bm, (x, 0, z + 1.07), (x, 0, z + 1.22), 0.02, 0.03, S)
    # a stool with glass-insulator feet (lightning safety), and a narrow cot along one wall
    box(bm, (0.9, -0.7, z + 0.55), (0.4, 0.4, 0.05), WOOD)
    for dx, dy in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        beam(bm, (0.9 + dx * 0.16, -0.7 + dy * 0.16, z), (0.9 + dx * 0.16, -0.7 + dy * 0.16, z + 0.53), 0.04, 0.04, WOOD)
    box(bm, (-1.55, 0.2, z + 0.25), (0.8, 1.9, 0.5), WOOD)


def build():
    bm = bmesh.new()
    tower(bm)
    stairs(bm)
    catwalk(bm)
    cab(bm)
    roof(bm)
    interior(bm)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new("SM_Lookout")
    bm.to_mesh(me)
    bm.free()
    for n in MATS:
        m = bpy.data.materials.get(n) or bpy.data.materials.new(n)
        me.materials.append(m)
    ob = bpy.data.objects.new("SM_Lookout", me)
    coll = bpy.data.collections.get("Asset") or bpy.data.collections.new("Asset")
    if coll.name not in bpy.context.scene.collection.children:
        bpy.context.scene.collection.children.link(coll)
    coll.objects.link(ob)
    return ob


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    save = argv[argv.index("--save") + 1] if "--save" in argv else None
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    ob = build()
    bpy.context.view_layer.update()
    res = {"ok": True, "object": ob.name, "dims_m": [round(v, 3) for v in ob.dimensions],
           "verts": len(ob.data.vertices), "faces": len(ob.data.polygons),
           "tris": sum(len(p.vertices) - 2 for p in ob.data.polygons), "materials": MATS}
    if save:
        bpy.ops.wm.save_as_mainfile(filepath=save)
        res["saved"] = save
    print("@@JSON@@" + json.dumps(res))


main()
