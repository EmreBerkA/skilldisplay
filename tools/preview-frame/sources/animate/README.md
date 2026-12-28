# Animate preview: Monday, told by one circle

Source of the Animate preview (`public/previews/animate.webm`, `animate-explainer.webm`, `animate.jpg`). No renders, fonts or
files of the skill (its drawing kit and tools) are kept here.

- **Signature feature:** scenes that change shape into one another, in a built-in hand-made look (here: cut paper).
- **Brief given to the skill:** "Tell my whole Monday with one circle. Cut paper, twelve seconds, no speech."
- **Idea:** a Monday is round: alarm clock, egg yolk, bus wheel, coffee, washing machine, moon. And then the alarm clock again:
  "Tuesday."

## How it was made (skill at commit 7e5eb56feb2dd573f890e1b7b34748af43d58263, in a scratch folder)

- `piece.json`, `src/`: our film: seven scenes, the timeline, and the six places where one circle becomes the next.
- The paper, the crayon, the faces, the cat, the people and the shape changes come from the skill's cut-paper kit.
- `node tools/build.mjs pieces/monday` joins them into one page ("syntax ok; no external assets"; add an empty `src/score.js`).
- 366 frames at 1920x1080 were saved with Playwright through the page's own `renderFrame(t)`.

Not used: the skill's three check-ins (nobody was there to answer), its export and review tools, its sound (previews are
silent) and its voice-over. Film shape changed from its upright format to 16:9.

All drawings are made in code, no outside images. Font (npm `@fontsource/patrick-hand` 5.3.0, OFL): Patrick Hand, installed
locally because the skill allows only local fonts.
