# Machine preview: the gumball machine

Source of the Machine preview (`public/previews/machine.webm`, `machine-explainer.webm`, `machine.jpg`).
No renders, fonts, packages or files of the skill's kit are kept here.

- **Signature feature:** one line becomes a realistic 3D machine that runs, opens up and can be broken.
- **Brief given to the skill:** "Build the gumball machine from the corner shop. I want to see inside it, and then I want to
  break it."
- **Idea:** everybody has turned that crank, nobody has seen the works. One coin, one ball; the red base turns to glass; then a
  baseball. "Sorry."

## How it was made (skill at commit e0bd066ac5beaf48512935de2fc0f0e55636853a, in a scratch folder)

The page is the skill's `kit/template.html` with its kit beside it, `three` 0.170.0 from npm (`--ignore-scripts`) and local
fonts instead of the two outside hosts. `gumball.js` is our machine: its parts, the 190 gumballs and the break. `film.js` holds
the camera and the captions and hides the page's buttons. The look (studio light, materials, see-through mode, slow motion,
falling pieces) is the kit's.

`node cap.cjs <folder> <out> all` steps the kit's film clock and saves 366 frames. This machine has no graphics card, so the
soft shading in corners is off and the shadow is coarser than on a normal computer.

**What is computed, what is not.** Every gumball is a sphere that falls, touches and rolls; the counter counts them. The
baseball (145 g, about 11 m/s) hands its momentum to the balls near the hit. Simplified: the glass is cut into triangles
beforehand and its pieces do not touch the gumballs, the ball runs down the chute on a fixed path, and the gears turn at the
right ratio but push nothing. The sizes are ours, typical for a counter-top machine, not one maker's product. No brand.

Fonts (npm `@fontsource` 5.3.0, OFL): Instrument Serif, Inter, JetBrains Mono. No photos or other outside assets.
