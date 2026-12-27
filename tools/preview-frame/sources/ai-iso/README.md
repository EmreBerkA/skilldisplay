# AI Iso preview: Fig 7, Dinner Decider

Source of the AI Iso preview (`public/previews/ai-iso.webm`, `ai-iso-explainer.webm`, `ai-iso.jpg`). No renders or fonts are
kept here.

- **Signature feature:** a thin-line isometric drawing of an object that really works when you press it.
- **Brief given to the skill:** "Every evening: what's for dinner, who cooks, who washes up? Draw me a little machine that
  decides."
- **Idea:** a slot machine for the family argument. The first pull says nobody cooks, pizza, nobody washes up; the second
  says Dad cooks pancakes and the cat washes up, and the cat opens its eyes.

The skill (`44b4da7714148eef547cc1b102e433472dfe3531`, `skills/iso-figure`, one `SKILL.md`) is written guidance with a few
lines of projection code; `index.html` is the page made with it. It works by itself: drag the lever, or press space or
Enter; `L` switches to the light theme. The first three pulls are fixed, later ones are random.

`film.cjs` films that page with a real mouse in Playwright's Chromium, its clock stepped one frame at a time; it adds only
the drawing-in at the start, the camera, slightly thicker lines and a cursor that can be seen.

```sh
node film.cjs <folder that holds fig/index.html> <outdir> 0 366
```

Font: IBM Plex Mono 500 (OFL, npm `@fontsource/ibm-plex-mono`), beside `index.html`. No downloaded pictures, no libraries.
