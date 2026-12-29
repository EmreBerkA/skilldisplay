# motlab preview: Something Down Here

Source of the motlab preview (`public/previews/motlab.webm`, `motlab-explainer.webm`, `motlab.jpg`). No renders, fonts, images or
files of the skill are kept here.

- **Signature feature:** the video opens in a viewer; you draw on a frame, write what should change, and it changes.
- **Brief given to the skill:** "An opening shot for our sea thriller: one ship, alone at night, from above. I will tell you what to
  change."
- **Idea:** the first version is calm: a ship, the moon, its wake. The user circles the water round the ship and writes: "Something
  down here. Bigger than the ship." In the new version the ship is sailing over an eye. It opens, and the pupil closes on the ship.

## How it was made (skill and engine at `6e1c55447983fa5e28b507ad3a221f005b8ed493`, in a scratch folder, not `~/.claude`; `install.js` not run)

| File | Job |
|---|---|
| `project.json`, `01-deep.html` (as `scenes/01-deep.html`) | the project: one scene, drawn by a shader (sea, wake, lamplight, the eye). `NOTE` is false in the first version and true in the changed one; the eye was written into the scene for the note |
| `ship.py`, `tiles.py` | the assets: the ship from above, by moonlight and by its lamps (Blender), and two seamless tiles of waves |
| `session.cjs` | a session in motlab's own viewer: playing, drawing, typing and saving are done by a script with a mouse and a keyboard, and the viewer's answers are real (`selection.json`, "The agent is working" from `motlab working`, "Scene 1 updated") |
| `compose.py` | a camera on that recording, then the engine's own frames of the changed scene (`motlab stills`) |

Shortened: both versions were ready before the recording, so the change takes one second in the film; in real life the agent needs some
minutes. The engine needs Node.js 24 (npm `node-linux-x64@24.24.0`). Export was not used: the skill leaves it to the user.

```sh
blender -b --disable-autoexec --factory-startup -P ship.py -- <assets> pl 64 1800 ; python tiles.py pl deep/assets
M="node24 $SKILL_REPO/bin/motlab.js"      # deep/ with NOTE = false, deep2/ with NOTE = true; the same assets/ in both
$M edit deep; node session.cjs $(which node24) $SKILL_REPO/bin/motlab.js      # ui/0001.jpg …, 3840x2160
$M stills deep2/scenes/01-deep.html v2raw 0.1 0.1333 …      # renamed v2/0000.png … (on a machine without a GPU some runs come out blank: run again)
python compose.py frames 0 372      # 1920x1080, 30 fps
```

Blender 5.3.1 from download.blender.org, SHA-256 checked. No fonts, no sound.

| Asset (Poly Haven, CC0; MD5 and file header checked; not committed) | Authors | File |
|---|---|---|
| Dutch Ship Large 02, https://polyhaven.com/a/dutch_ship_large_02 | James Ray Cock, Rico Cilliers, Nicolò Zubbini | 2k glTF `b48f0c76f3ab9a23a8693398635d0399` with its .bin and textures |
