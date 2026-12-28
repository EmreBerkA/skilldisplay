# Motionmaxxing preview: Clingy

Source of the Motionmaxxing preview (`public/previews/motionmaxxing.webm`, `motionmaxxing-explainer.webm`,
`motionmaxxing.jpg`). No renders, fonts or files of the skill (its runtime) are kept here.

- **Signature feature:** a launch film built on one idea only that brand could own, then tested for the usual AI look.
- **Brief given to the skill:** "Launch film for Clingy, the umbrella that texts you when you leave it somewhere."
- **Idea:** the umbrella tells the story by text: "Hi. You left me at the bus stop. A man is looking at me. His hair is wet.
  He looks nice." "I'M COMING." Then it opens and fills the frame.

## How it was made (skill at commit 8c8ec0f2a6f6c9a0da15cd24f7b1298ab298368c, in a scratch folder)

- `index.html`: the film. Timing, text bubbles and the 3D stage run on the skill's runtime (`runtime/`, put it next to the file);
  the umbrella, bench, sign, rain and lights are ours, in code.
- `film.html`: a wrapper that lets Playwright save 366 frames at 1920x1080.

## The skill's own checks

`lint.mjs`: "GATE G5: PASS" (no corner labels, slide layouts, progress bars and so on). `look.py`: G0 and G2 PASS. G3 failed at
first (the closing shot was 28 % of the film, the limit is 25 %); the film was retimed and now passes at 25 %. It also notes that
the picture moves less than most human-made films (2.4 against a median of 6.8). That is true: the camera is calm on purpose.
The two gates that need an eye (readable proof, one hero per frame) were judged by us. The mandatory `NOTE.md` of the skill is
this file.

Not used: the website capture (Clingy has no website), voice, music, generated pictures. Clingy is invented; the bus sign is our
own drawing. No outside images. Font (npm `@fontsource-variable/fredoka` 5.3.0, OFL): Fredoka; save it as `f.woff2`.
