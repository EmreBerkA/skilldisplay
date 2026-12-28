# Interface Skills preview: the microwave

Source of the Interface Skills preview (`public/previews/interface-skills.webm`, `interface-skills-explainer.webm`,
`interface-skills.jpg`). No renders, fonts or files of the skill are kept here.

- **Signature feature:** `variant`, one of the 17 skills: three really different versions of one part, on its own page, with a
  picker to flip between them. You keep one; the picker and the others go.
- **Brief given to the skill:** "Our microwave has 24 buttons and everyone only presses +30 seconds. Show me three versions of
  the panel."
- **Idea:** the axis is what *you* have to decide: the time (a dial), the food (four words, one of them "No idea") or nothing
  (one button). "keep Nothing." The lasagne is still cold in the middle, so you press it again.

## How it was made (skill at commit 0c1a63218beb7600046ab5e8b5bd6b6518468a36, in a scratch folder)

`film.html` is one page we wrote by following `skills/variant`: one axis, a name per version, the picker as its rules describe it
(dark, outside the product's design, state in the address). `film.html?__variant=nothing` opens a version; arrow keys flip, `H`
hides the picker. That was tested in a browser. The microwave does not cook on that page; pressing, cooking and the camera are
the film.

`window.frameAt(n)` draws frame n; 366 frames at 1920x1080 were saved with Playwright. In the film the picker is enlarged so
that it can be read on a small card.

All drawings are ours, in SVG and CSS. The microwave is invented, no brand. Fonts (npm `@fontsource-variable` 5.3.0, OFL):
Bricolage Grotesque, Inter; put them in `fonts/` as `b.woff2` and `i.woff2`.
