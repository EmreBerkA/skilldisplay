#!/usr/bin/env bash
# The scene half of the run: terrain -> flora -> placement -> scatter -> mood -> rain -> wet -> lightning.
set -euo pipefail
SK=${SK:?path to blender-skills/skills}
R="python3 $SK/blender-core/scripts/run_in_blender.py"
B=$PWD/blend; L=logs
PAD="33 47"
$R --blend $B/04_mat.blend $SK/blender-environment-kits/scripts/terrain.py -- --size 900 --res 513 --height 110 --type ridged --scale 320 --seed 7 --erosion 40 --flatten $PAD 10 --material --save $B/10_terrain.blend | tee $L/10_terrain.json
$R --blend $B/10_terrain.blend src/build_flora.py -- --save $B/11_flora.blend | tee $L/11_flora.json
$R --blend $B/11_flora.blend src/place_scene.py -- --pad $PAD --frames 300 --fps 30 --save $B/12_placed.blend | tee $L/12_placed.json
SC=$SK/blender-environment-kits/scripts/scatter.py
$R --blend $B/12_placed.blend $SC -- --target Terrain --collection Trees --density 0.03 --min-distance 4.0 --max-slope 34 --mask LiveMask --scale 0.7 1.25 --seed 3 --name ENV_Trees --save $B/13_scatter.blend | tee $L/13_trees.json
$R --blend $B/13_scatter.blend $SC -- --target Terrain --collection Snags --density 0.02 --min-distance 5.0 --max-slope 40 --mask BurnMask --scale 0.8 1.3 --seed 5 --name ENV_Snags --save $B/13_scatter.blend | tee $L/13_snags.json
$R --blend $B/13_scatter.blend $SC -- --target Terrain --collection Rocks --density 0.012 --min-distance 3.0 --max-slope 75 --mask TreeMask --scale 0.5 1.6 --align 0.8 --seed 9 --name ENV_Rocks --save $B/13_scatter.blend | tee $L/13_rocks.json
$R --blend $B/13_scatter.blend $SK/blender-time-of-day/scripts/scene_mood.py -- --time blue_hour --heading 195 --overcast 0.25 --fog-visibility 500 --fog-height 30 --save $B/14_mood.blend | tee $L/14_mood.json
$R --blend $B/14_mood.blend $SK/blender-weather-fx/scripts/precipitation.py -- --type rain --intensity heavy --density 8 --ground Terrain SM_Lookout --wind 1.5 0.5 --distance 30 --loop-frames 60 --max-count 1200000 --save $B/15_rain.blend | tee $L/15_rain.json
$R --blend $B/15_rain.blend $SK/blender-weather-fx/scripts/surface_weather.py -- --objects SM_Lookout --wetness 0.8 --puddles 0.35 --ripples 1 --streaks 0.6 --porosity 0.5 --save $B/16_wet.blend | tee $L/16_wet_tower.json
$R --blend $B/16_wet.blend $SK/blender-weather-fx/scripts/surface_weather.py -- --objects Terrain --wetness 0.35 --puddles 0.06 --ripples 1 --porosity 0.9 --scale 4 --save $B/16_wet.blend | tee $L/16_wet_terrain.json
$R --blend $B/16_wet.blend $SK/blender-weather-fx/scripts/lightning.py -- --flashes 2 --frames 96 222 --strokes 3 --at 216 -254 --strength 1.2 --save $B/17_storm.blend | tee $L/17_storm.json
$R --blend $B/17_storm.blend src/add_clouds.py -- --save $B/18_clouds.blend | tee $L/18_clouds.json
