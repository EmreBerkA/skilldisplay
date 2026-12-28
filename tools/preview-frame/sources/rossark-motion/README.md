# Rossark Motion preview: The Sleeping Lion

Source of the Rossark Motion preview (`public/previews/rossark-motion.webm`, `rossark-motion-explainer.webm`,
`rossark-motion.jpg`). No renders, fonts or packages are kept here.

- **Signature feature:** a still drawing that comes to life, with calm, believable motion.
- **Brief given to the skill:** "Here is our pub sign, The Sleeping Lion. It's just a drawing. Make it feel alive."
- **Idea:** the picture hangs there, still. Then the lion on the sign breathes, peeks, yawns, goes cross-eyed at a butterfly on
  his nose, sneezes and dozes off again. The butterfly ends up outside the picture.

The pub, the sign and the lion are ours, drawn in code (SVG) in `film.html`.

## How it follows the skill (commit a64ec1782915f14fd8c31ee08df1d2574d81b0d1)

The skill's ready code is for iPhone and React Native apps; for the web it gives the method, so the small motion functions
here are our own, written after its rules:

- every part turns around its real joint (sign on its bracket, tail, ears, jaw, each lock of the mane);
- poses flow into one another, and a small breathing layer never stops, so nothing freezes or jumps;
- the mane follows the head a moment later, the outer locks last;
- lids close fast and open slowly, the pupils lead the head, one main action with a few quiet loops around it.

The sneeze was checked with its `tools/sheet.sh`:
`tools/sheet.sh film.mp4 9.1 1.4 900:900:560:90 14 30 sheet.png` (42 frames).

`node cap.cjs <folder with film.html and the fonts> <out> 0 366` saves the frames. Fonts (npm `@fontsource` 5.3.0, OFL):
Abril Fatface (`sign.woff2`), IM Fell English italic (`cap.woff2`). No photos or other outside assets.
