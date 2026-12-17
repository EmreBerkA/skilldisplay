#!/usr/bin/env bash
# The asset half of the run: model -> UVs -> bevel stack -> materials -> QA -> stats.
# Every step is a blender-skills script run headless through run_in_blender.py (except build_lookout.py, ours).
set -euo pipefail
SK=${SK:?path to blender-skills/skills}
R="python3 $SK/blender-core/scripts/run_in_blender.py"
B=blend; L=logs; mkdir -p $B $L
$R src/build_lookout.py -- --save $PWD/$B/01_model.blend | tee $L/01_model.json
$R --blend $B/01_model.blend $SK/blender-retopology-uv/scripts/uv_pack.py -- --objects SM_Lookout --method smart --angle 66 --res 2048 --margin-px 8 --save $PWD/$B/02_uv.blend | tee $L/02_uv.json
$R --blend $B/02_uv.blend $SK/blender-retopology-uv/scripts/texel_density.py -- --objects SM_Lookout --res 2048 | tee $L/02b_texel.json || true
$R --blend $B/02_uv.blend $SK/blender-hardsurface-modeling/scripts/apply_stack.py -- --objects SM_Lookout --preset midpoly --width 0.006 --segments 1 --angle 30 --save $PWD/$B/03_stack.blend | tee $L/03_stack.json
P=$SK/blender-pbr-materials/scripts/build_pbr_material.py
cp $B/03_stack.blend $B/04_mat.blend
$R --blend $B/04_mat.blend $P -- --name M_Steel --preset iron --color 0.42 0.43 0.43 --save $PWD/$B/04_mat.blend > $L/04_mat_steel.json
$R --blend $B/04_mat.blend $P -- --name M_Siding --preset paint --color 0.80 0.78 0.72 --save $PWD/$B/04_mat.blend > $L/04_mat_siding.json
$R --blend $B/04_mat.blend $P -- --name M_Trim --preset paint --color 0.10 0.20 0.15 --save $PWD/$B/04_mat.blend > $L/04_mat_trim.json
$R --blend $B/04_mat.blend $P -- --name M_Wood --preset wood --color 0.36 0.27 0.19 --save $PWD/$B/04_mat.blend > $L/04_mat_wood.json
$R --blend $B/04_mat.blend $P -- --name M_Glass --preset glass --save $PWD/$B/04_mat.blend > $L/04_mat_glass.json
$R --blend $B/04_mat.blend $P -- --name M_Concrete --preset concrete --save $PWD/$B/04_mat.blend > $L/04_mat_concrete.json
cat $L/04_mat_*.json
$R --blend $B/04_mat.blend $SK/blender-asset-qa/scripts/qa_check.py -- --objects SM_Lookout --profile game | tee $L/05_qa.json
$R --blend $B/04_mat.blend $SK/blender-game-optimization/scripts/mesh_stats.py -- --objects SM_Lookout --budget pc | tee $L/06_stats.json
# export copy: LODs, then a glTF for Godot (or any glTF engine)
$R --blend $B/04_mat.blend $SK/blender-game-optimization/scripts/make_lods.py -- --objects SM_Lookout --ratios 0.5 0.25 --rename --save $PWD/$B/20_lods.blend | tee $L/07_lods.json
$R --blend $B/20_lods.blend $SK/blender-asset-qa/scripts/qa_check.py -- --objects SM_Lookout_LOD0 --profile game | tee $L/08_qa_lod0.json
# make_lods.py hides LOD1+ and export_asset.py skips hidden objects even when named: unhide them first
$R --blend $B/20_lods.blend --expr "import bpy; [o.hide_set(False) for o in bpy.data.objects if '_LOD' in o.name]; bpy.ops.wm.save_mainfile()"
$R --blend $B/20_lods.blend $SK/blender-export-pipelines/scripts/export_asset.py -- --preset godot --objects SM_Lookout_LOD0 SM_Lookout_LOD1 SM_Lookout_LOD2 --out $PWD/export/SM_Lookout.glb | tee $L/09_export.json
