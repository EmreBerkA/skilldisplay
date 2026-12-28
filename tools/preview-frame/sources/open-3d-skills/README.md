# Open 3D Skills preview: Duck, the new model

Source of the Open 3D Skills preview (`public/previews/open-3d-skills.webm`, `open-3d-skills-explainer.webm`,
`open-3d-skills.jpg`). No renders, fonts, packages or files of the skills are kept here.

- **Signature feature:** `render-reel`, one of the nine skills: one 3D object, cut like a car commercial through several render
  looks (coloured light box, dark studio with paint changes, wireframe, back to solid).
- **Brief given to the skill:** "Give my wind-up duck the full car-commercial treatment. Studio, new colours, and a look at the
  engine."
- **Idea:** all the seriousness of a car launch for a toy. "One duckpower. Nothing electric. One spring. 0 to bath in 3 seconds."

## How it was made (skills at commit abb53d2322de84e18c644c4fb43bbddd2cb6ca7e, in a scratch folder)

- `duck.js`: our own model, built in code: body, wheels, wing trim, key, and inside it one spring and six gears.
- `film.js`: the timeline. The looks, the scan-line paint change, the wireframe, the glass plate and the camera track come from the
  skill's kit `reel.js`, which is not copied here; put it next to these files, with `three` 0.169.0 in `three/`.
- `window.frameAt(n)` draws frame n; Playwright saved 366 frames at 1920x1080. No graphics card was used.

The gears are a drawing of a wind-up motor, not a working one, and all specifications are jokes. The duck is invented, no brand.
The skills for whole 3D places, exploded views and scroll films are not shown.

Font (npm `@fontsource-variable/archivo` 5.3.0, OFL): Archivo; save it as `a.woff2`. No photos or other outside assets.
