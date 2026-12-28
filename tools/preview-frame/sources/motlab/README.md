# motlab preview: this one should win

Source of the motlab preview (`public/previews/motlab.webm`, `motlab-explainer.webm`, `motlab.jpg`). No renders, fonts or files of the
skill are kept here.

- **Signature feature:** the video opens in a viewer; you draw on a frame, write what should change, and it changes.
- **Brief given to the skill:** "Make a short film of a snail race, the last few metres. I will tell you what to change."
- **Idea:** snail 1 wins. The user draws a circle round snail 3, who is hopelessly last, and writes: "This one should win." The note is
  taken seriously. Snail 3 gets a rocket.

## How it was made (skill and engine at `6e1c55447983fa5e28b507ad3a221f005b8ed493`, in a scratch folder, not `~/.claude`; `install.js` not run)

| File | Job |
|---|---|
| `project.json`, `01-race.html` (as `scenes/01-race.html`) | the project. `WINNER` is 1 in the first version and 3 in the changed one; the rocket was written into the scene for the note |
| `session.cjs` | a session in motlab's own viewer: playing, drawing, typing and saving are done by a script with a mouse and a keyboard, and the viewer's answers are real (`selection.json`, "The agent is working" from `motlab working`, "Scene 1 updated") |
| `compose.py` | a camera on that recording, then the engine's own frames of the changed scene (`motlab stills`) |

Shortened: both versions were ready before the recording, so the change takes one second in the film; in real life the agent needs some
minutes. The engine needs Node.js 24 (npm `node-linux-x64@24.24.0`). Export was not used: the skill leaves it to the user.

```sh
M="node24 $SKILL_REPO/bin/motlab.js"      # race/ with WINNER = 1, race2/ with WINNER = 3; assets/ab.woff2 in both
$M edit race; node session.cjs $(which node24) $SKILL_REPO/bin/motlab.js      # ui/0001.jpg …, 3840x2160
$M stills race2/scenes/01-race.html v2raw 0.9500 0.9833 …      # 150 frames, renamed v2/0000.png …
python compose.py frames 0 336      # 1920x1080, 30 fps
```

Size: for the explainer the film part was softened slightly (`gblur=sigma=0.55`), so it fits in 6 MB at CRF 20.

Font: Archivo Black (OFL, npm `@fontsource/archivo-black@6.0.0`, as `assets/ab.woff2`). No outside pictures, no sound.
