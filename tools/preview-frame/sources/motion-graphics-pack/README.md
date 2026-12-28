# Motion Graphics Skill Pack preview: 3,200 bees

Source of the Motion Graphics Skill Pack preview (`public/previews/motion-graphics-pack.webm`,
`motion-graphics-pack-explainer.webm`, `motion-graphics-pack.jpg`). No renders, fonts or files of the skills are kept here.

- **Signature feature:** ready recipes for small brand jobs. Three of them in one clip: `milestone-reveal` (points gather into a
  number), `animated-chart` (bars, every value as given) and effect 16 of `motion-effects` (points that become a logo).
- **Brief given to the skill:** "3,200 bees moved into our hives this spring. Celebrate the number, show the honey chart, end on
  our logo."
- **Idea:** the recipe says each point is one customer, so here each point is one bee, and the number may not be rounded up.
  The swarm says 3,199 until the last bee arrives.

## How it was made (skills at commit 66e3609353f41b34b22ddf40c68698ad04cc4d4b, in a scratch folder)

`plan.py <font.ttf> plan.json` spreads the bees evenly inside each picture (3,199 for the first, 3,200 for the others) and
decides who flies where, with the shortest total way; the 3 and the comma stay seated. `film.html` draws the bees;
`window.frameAt(n)` draws frame n, and Playwright saved 366 frames at 1920x1080. As in the recipe, everything is seeded and
the number was made darker after a first version looked grey. Flying bees move every second frame, with a long shutter.

Not used: `brand-intake` (the brand is one colour and one font, given in the request) and the HyperFrames export.

Slow Hill Honey, its bees and its jar counts are invented. The bars are to scale (40, 95, 320). All drawings ours. Font (npm
`@fontsource` 5.3.0, OFL): Bowlby One; put it in `fonts/` as `b.woff2`.
