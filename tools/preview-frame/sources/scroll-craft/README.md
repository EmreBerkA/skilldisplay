# Scroll Craft preview: one very long noodle

Source of the Scroll Craft preview (`public/previews/scroll-craft.webm`, `scroll-craft-explainer.webm`, `scroll-craft.jpg`).
No renders, fonts or files of the skill (its engine) are kept here.

- **Signature feature:** a web page where scrolling is the timeline, built around one moment you remember.
- **Brief given to the skill:** "A website for our noodle bar. We serve one very long noodle, and scrolling should slurp it."
- **Idea:** the face stays at the top of the window and the noodle runs down the whole page. Scroll, and it is slurped, past an
  egg, chopsticks and a fish cake, down to an empty bowl.

## How it was made (skill at commit 75d81f74e83692add18cd7a8a8e078b8a887a579, in a scratch folder)

- `index.html`: the page. Its scenes, changing colours, layers that move at their own speed, timed headlines and the pinned last
  scene run on the skill's engine (`scrollcraft.js`, `scrollcraft.css`; put them next to it). The noodle, the face and the metre
  counter are our own script, the "signature move" the skill asks for.
- `film.html`: the page in a drawn browser frame, scrolled in five pulls. The mouse in the corner belongs to the film.
- Playwright saved 366 frames at 1920x1080.

The page works with a real mouse wheel, but was laid out and checked only at the film's size, not on a phone. The film scrolls
by script. Not used: kie.ai pictures, the scrubbed video and the 3D flight.

All drawings ours, in SVG and canvas. Long Noodle Bar is invented. Font (npm `@fontsource/dela-gothic-one` 5.3.0, OFL): Dela
Gothic One; save it as `d.woff2`.
