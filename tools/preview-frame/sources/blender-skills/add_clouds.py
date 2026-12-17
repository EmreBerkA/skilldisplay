"""Our set dressing: a storm cloud deck (a heterogeneous volume slab) above the ridge, so the sky has
structure and the lightning flash from lightning.py has clouds to light. Not part of blender-skills.

Usage: blender -b in.blend -P add_clouds.py -- [--base 210] [--top 420] [--density 0.012] [--save out.blend]
"""
import json
import sys

import bpy


def arg(argv, name, default, cast=float):
    return cast(argv[argv.index(name) + 1]) if name in argv else default


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    base, top = arg(argv, "--base", 160.0), arg(argv, "--top", 420.0)
    dens = arg(argv, "--density", 0.02)
    save = arg(argv, "--save", None, str)
    sc = bpy.context.scene
    name = "FX_CloudDeck"
    if name in bpy.data.objects:
        bpy.data.objects.remove(bpy.data.objects[name])
    me = bpy.data.meshes.new(name)
    s, h = 1400.0, (top - base) / 2
    v = [(x * s, y * s, z * h) for x, y, z in ((-1, -1, -1), (1, -1, -1), (1, 1, -1), (-1, 1, -1),
                                                (-1, -1, 1), (1, -1, 1), (1, 1, 1), (-1, 1, 1))]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    me.from_pydata(v, [], f)
    ob = bpy.data.objects.new(name, me)
    ob.location = (0, 0, (base + top) / 2)
    sc.collection.objects.link(ob)
    ob.visible_shadow = True

    mat = bpy.data.materials.get("M_" + name) or bpy.data.materials.new("M_" + name)
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    vol = nt.nodes.new("ShaderNodeVolumePrincipled")
    vol.inputs["Color"].default_value = (0.52, 0.56, 0.63, 1)
    vol.inputs["Anisotropy"].default_value = 0.35
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (1 / 340.0, 1 / 220.0, 1 / 120.0)  # wind-stretched cells
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    # Object coords are in metres here (unit cube scaled by the mesh, not the object)
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Detail"].default_value = 9.0
    nz.inputs["Roughness"].default_value = 0.62
    nz.inputs["Distortion"].default_value = 0.35
    nt.links.new(mp.outputs["Vector"], nz.inputs["Vector"])
    cov = nt.nodes.new("ShaderNodeMapRange")  # coverage: keep the denser half of the noise
    cov.inputs["From Min"].default_value, cov.inputs["From Max"].default_value = 0.44, 0.68
    nt.links.new(nz.outputs["Fac"], cov.inputs["Value"])
    # vertical profile: flat, dense bases, thinning tops
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Object"], sep.inputs["Vector"])
    # lumpy base: shift the height used for the profile by a large, soft noise (+-40 m)
    nz2 = nt.nodes.new("ShaderNodeTexNoise")
    nz2.inputs["Scale"].default_value = 1.6
    nz2.inputs["Detail"].default_value = 4.0
    mp2 = nt.nodes.new("ShaderNodeMapping")
    mp2.inputs["Scale"].default_value = (1 / 260.0, 1 / 260.0, 1 / 260.0)
    nt.links.new(tc.outputs["Object"], mp2.inputs["Vector"])
    nt.links.new(mp2.outputs["Vector"], nz2.inputs["Vector"])
    lump = nt.nodes.new("ShaderNodeMath")
    lump.operation = "MULTIPLY_ADD"
    lump.inputs[1].default_value, lump.inputs[2].default_value = 110.0, -55.0
    nt.links.new(nz2.outputs["Fac"], lump.inputs[0])
    zl = nt.nodes.new("ShaderNodeMath")
    zl.operation = "ADD"
    nt.links.new(sep.outputs["Z"], zl.inputs[0])
    nt.links.new(lump.outputs[0], zl.inputs[1])
    prof = nt.nodes.new("ShaderNodeMapRange")
    prof.inputs["From Min"].default_value, prof.inputs["From Max"].default_value = -h + 30.0, -h + 70.0
    nt.links.new(zl.outputs[0], prof.inputs["Value"])
    fade = nt.nodes.new("ShaderNodeMapRange")
    fade.inputs["From Min"].default_value, fade.inputs["From Max"].default_value = h, h * 0.1
    nt.links.new(sep.outputs["Z"], fade.inputs["Value"])
    m1 = nt.nodes.new("ShaderNodeMath")
    m1.operation = "MULTIPLY"
    nt.links.new(cov.outputs[0], m1.inputs[0])
    nt.links.new(prof.outputs[0], m1.inputs[1])
    m2 = nt.nodes.new("ShaderNodeMath")
    m2.operation = "MULTIPLY"
    nt.links.new(m1.outputs[0], m2.inputs[0])
    nt.links.new(fade.outputs[0], m2.inputs[1])
    # thin out with distance from the camera (650 -> 1300 m), so the deck dissolves into the haze at the
    # horizon instead of ending in a hard edge
    cam = sc.camera.matrix_world.translation
    gco = nt.nodes.new("ShaderNodeNewGeometry")
    dist = nt.nodes.new("ShaderNodeVectorMath")
    dist.operation = "DISTANCE"
    dist.inputs[1].default_value = (cam.x, cam.y, (base + top) / 2)
    nt.links.new(gco.outputs["Position"], dist.inputs[0])
    far = nt.nodes.new("ShaderNodeMapRange")
    far.inputs["From Min"].default_value, far.inputs["From Max"].default_value = 1300.0, 650.0
    nt.links.new(dist.outputs["Value"], far.inputs["Value"])
    m2b = nt.nodes.new("ShaderNodeMath")
    m2b.operation = "MULTIPLY"
    nt.links.new(m2.outputs[0], m2b.inputs[0])
    nt.links.new(far.outputs[0], m2b.inputs[1])
    m2 = m2b
    m3 = nt.nodes.new("ShaderNodeMath")
    m3.operation = "MULTIPLY"
    m3.inputs[1].default_value = dens
    nt.links.new(m2.outputs[0], m3.inputs[0])
    nt.links.new(m3.outputs[0], vol.inputs["Density"])
    nt.links.new(vol.outputs[0], out.inputs["Volume"])
    me.materials.append(mat)
    sc.cycles.volume_bounces = max(sc.cycles.volume_bounces, 1)
    res = {"ok": True, "object": name, "base_m": base, "top_m": top, "density": dens}
    if save:
        bpy.ops.wm.save_as_mainfile(filepath=save)
        res["saved"] = save
    print("@@JSON@@" + json.dumps(res))


main()
