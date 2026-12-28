# Cutaway preview: the robot dachshund

Source of the Cutaway preview (`public/previews/cutaway.webm`, `cutaway-explainer.webm`, `cutaway.jpg`). No renders, fonts,
packages or files of the skill are kept here.

- **Signature feature:** a robot creature, built in code, that takes itself apart on camera and closes again.
- **Brief given to the skill:** "Build a robot dachshund and take it apart on camera. I want to see what is in the middle."
- **Idea:** opened up, a dachshund just gets longer. "Middle. More middle." And in its belly is the sock that has been missing since
  March. At the end the dog keeps it.

## How it was made (skill at commit 5d8f1c6efe0ed65a8fc7647a7a2a3ee9fbb4d20a, in a scratch folder)

- `dog.js`: our own body, not one of the skill's three examples: five segments with gears, rails and telescopes, legs, neck, head,
  ears, tail, sock. `pose()` sets it for one moment.
- `film.js`: camera, timing and the three labels.
- From the skill, not copied here (all from `sims/`): `piranha-shared/parts.js` (materials and shapes), `piranha-shared/stage.js`
  (the paper studio), `piranha-shared/guides.js` and `kit/util.js`; put them next to these files (in `guides.js` the path to
  `util.js` changes), with `three` 0.186.1 in `three/`.
- `window.frameAt(n)` draws frame n; Playwright saved 366 frames at 1920x1080. No graphics card, so the soft corner shading is off
  and the shadow is coarser.

**Different from the skill's way of working:** it wants one reference picture and a person who approves the still before filming.
Here the reference was a description (long, low, long ears, long nose), and nobody was there to approve. Its web page with buttons
and cards, its green look and its sound were not used. The machinery is a picture of a robot, not a working design.

Font (npm `@fontsource-variable/inter` 5.3.0, OFL): Inter; save it as `i.woff2`. No outside images.
