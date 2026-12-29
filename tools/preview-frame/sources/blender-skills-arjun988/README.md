# Blender Skills by arjun988 preview: One Duel, Three Looks

Source of the Blender Skills by arjun988 preview (`public/previews/blender-skills-arjun988.webm`,
`blender-skills-arjun988-explainer.webm`, `blender-skills-arjun988.jpg`). No renders, fonts or files of the skill are kept here.

- **Signature feature:** more than fifty of the guides describe a look, so one scene can be made in very different ones.
- **Brief given to the skill:** "Knight against dragon, one duel. Show it as an old console game, then as blocks, then as a comic."
- **Idea:** a knight creeps up on a sleeping dragon. His sword stroke wipes the old console look into blocks, the dragon answers
  with fire, the picture tears, and in the comic we see how it ended: the dragon picks its teeth with his sword. "Keep it." The last
  picture is the comic page with all three looks.

## How it was made (skill at commit 7738b6a02d974a4c6c40ae071ac9e5976b104f26, in a scratch folder)

No Blender connection and no paid 3D service: only the guides, and Python scripts run in Blender in the background.

1. `model.py`: knight, dragon and ruin as plain geometry, one pose per moment. Every look gets this same model.
2. `looks.py` follows three guides. `psx-horror-style`: few polygons, 64 px textures without smoothing, fog, one lamp, 320x180.
   `voxel-style`: one stated block size (0.13 m), everything on the grid, a small palette, no bevels. `comic-book-style`: hard light,
   ink lines, two or three tones.
3. `ink.py` prints the comic from four plates (colour, light, shape, depth): line, flat shadow, halftone, paper.
4. `cut.py` joins them: sword slash, torn page, two lettered words, the final page.

```sh
B="blender -b --disable-autoexec --factory-startup -P looks.py --"        # Blender 5.3.1, SHA-256 checked
$B con console 0-138; $B com comic 243-372/3; $B blk blocks 120-258/2
python3 cut.py frames 0 372 bangers.ttf                                    # 1920x1080, 30 fps
```

Everything is modelled in code; no outside models, textures or pictures. Font: Bangers (OFL, npm `@fontsource/bangers`). No sound.
