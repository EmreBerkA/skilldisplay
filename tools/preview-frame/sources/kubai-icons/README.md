# Kubai Icons preview: Mind the Chest

Source of the Kubai Icons preview (`public/previews/kubai-icons.webm`, `kubai-icons-explainer.webm`, `kubai-icons.jpg`). No renders,
fonts or files of the skill are kept here.

- **Signature feature:** a matching set of icons in which every object makes its own move when you point at it.
- **Brief given to the skill:** "Eight icons for Delve, our dungeon game. Point at one and it does its thing. Mind the chest."
- **Idea:** an inventory by torchlight. The cursor visits gate, torch, map, sword, key, potion and skull; each does its thing. The
  last one, "Loot", is a mimic: it opens, eats the cursor, chews, and spits out a piece.
- Delve is invented. The icons are for this preview only (the skill's licence does not allow selling or publishing its icons as a
  general icon pack).

## How it was made (skill at commit aab144421deda11fe035eeaaa28620b86e5b87af, in a scratch folder)

1. A copy of the skill's `index.html`, `src/` and `scripts/`, as its instructions say. `delve.js` (ours) is appended to
   `src/icons.js`; the eight names go into `ORDER` in `src/app.js`.
2. `node scripts/check.mjs` measured the set. It still lists small findings for six icons (for example that the drawn sword leaves
   its canvas); they were looked at and kept, two for the chest are declared in its `allow` note.
3. `stage.html` (ours) shows the icons with the skill's `src/engine.js`. Hovering is worked out from the time with the engine's own
   curve, so the film is the same every time. The chewing, the torchlight and the cursor are the stage's, not the skill's.

```sh
node cap.cjs stage.html frames 0 372      # beside src/ and gg.woff2; 1920x1080, 30 fps
```

Font: Grenze Gotisch (OFL, npm `@fontsource/grenze-gotisch`, as `gg.woff2`). No outside pictures, no sound.
