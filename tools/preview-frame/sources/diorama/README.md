# Diorama preview: the light in the fridge

Source of the Diorama preview (`public/previews/diorama.webm`, `diorama-explainer.webm`, `diorama.jpg`). No renders, fonts,
packages or files of the skill are kept here.

- **Signature feature:** a tiny staged 3D world with animated people, cut out on white, in a pixel look.
- **Brief given to the skill:** "Who turns the light on in the fridge? Show me. Tiny people, classic pixel look, all models your
  own."
- **Idea:** a crew lives in there. Door closed: a party. Door open: everybody hides, one man pulls a lever, and one dancer who was
  too slow plays statue with an olive.

## How it was made (npm `@sloemo/diorama` 1.2.1, unpacked in a scratch folder, not `~/.claude`)

`fridge.js` is our scene: fridge, food, crew, story and camera, "Fully agent-modeled", so no downloaded models. It uses these
templates of the skill, which are not copied here (`src/core`: geometry, post, palette, lighting; `src/scene`: peopleModel,
poses), plus a four-line `src/config.js` with `clamp`, `lerp`, `smooth` and `groundY`, and `three` 0.169.0 in `three/`.

`window.frameAt(n)` draws frame n. The pixel pass runs at 960x540, shown at exactly twice the size; Playwright saved 366 frames
at 1920x1080. The film follows a fixed camera move; the skill's free rotation by mouse was not built in, and its test scripts
were not run. "Fridge, closed / open" is a caption of the film.

Font (npm `@fontsource/pixelify-sans` 5.3.0, OFL): Pixelify Sans; save it as `p.woff2`. No outside images or models.
