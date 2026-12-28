# Genjutsu preview: one left

Source of the Genjutsu preview (`public/previews/genjutsu.webm`, `genjutsu-explainer.webm`, `genjutsu.jpg`).
No renders, fonts or files of the skill are kept here.

- **Signature feature:** several versions of one movement, playing side by side, before any code is written. You pick one.
- **Brief given to the skill:** "We bake one cookie a day. When someone takes it, it just vanishes from the page. Make that
  moment count."
- **Idea:** the cookie can drop into a bag, roll out of the shop, or be eaten. Eaten wins: four bites, crumbs on the plate, and
  an n falls into the headline. "one left." becomes "none left."

## How it was made (skill at commit 49f988cbb1a81b83ce9637debc15b025e660a179, in a scratch folder)

Only `cast` was used, by its rules for a session where nobody answers: the idea in one sentence first, three takes that
differ in what happens, not in speed, then one of them. `sheet.json` is the page with the three takes for the skill's
"room": `node skills/_jutsu/room/scripts/room.mjs render sheet.json --out room.html`. In normal use the room opens in your
browser and you pick there.

`film.html` is our film of it: the shop page before, the three takes on one clock, the page after. It draws everything on a
canvas; it is not a working shop, and the room itself is not in the picture. The cookie is a height map lit from one side, made in
code. `node cap.cjs <folder with film.html and b.woff2> <out> 0 366` saves the frames.

Font: Bagel Fat One (npm `@fontsource` 5.3.0, OFL). No photos or other outside assets.
