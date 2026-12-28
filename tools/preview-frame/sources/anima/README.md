# Anima preview: wait for it

Source of the Anima preview (`public/previews/anima.webm`, `anima-explainer.webm`, `anima.jpg`).
No renders, fonts or files of the skill are kept here.

- **Signature feature:** a moving biology figure in fine lines, with a source for every number.
- **Brief given to the skill:** "Why does a stubbed toe hurt twice, once right away and again a second later? Show me what the
  nerve does."
- **Idea:** three signals leave the toe together. Touch and sharp pain race ahead, the ache crawls. "Ow. Wait for it… OOOOW."

## The numbers

| Signal | Used here | Published range | Source |
|---|---|---|---|
| Touch (Aβ fibres) | 50 m/s | 35–75 m/s | Foundations of Neuroscience, open textbook, Somatosensory Systems (openbooks.lib.msu.edu/neuroscience) |
| Sharp pain (Aδ) | 15 m/s | about 5–30 m/s | Dubin and Patapoutian, "Nociceptors: the sensors of the pain pathway", J Clin Invest 2010;120(11):3760–3772 |
| The ache (C fibres) | 0.7 m/s | 0.4–1.4 m/s | the same review |

We could not open these pages from the work machine; the ranges were read in search results that quote them. Other sources
give slightly different ranges. The values used are single picks inside the ranges.

**Simplified:** the clock counts only the way from the toe to the lower back, 1.33 m along the drawn nerve; the rest of the
way to the brain is left out. The last part plays in real time. In the close-up the three signals keep their true speed
ratio, slowed down. The fibres are not drawn to scale with each other. Educational, not medical advice.

## How it was made (skill at commit a040ffafcd8828470414f965e7316261c10780c0, in a scratch folder)

`node nerve.mjs <anima folder> > nerve.js` builds the three kinds of fibre with the skill's kit (`kit/iso-kit.mjs`,
`kit/tube.mjs`); the leg, the table and the film are ours, in the skill's light style (`film.html`). The film is not one of its
interactive pages, so its page checks were not run. `node cap.cjs <folder> <out> 0 366` saves the frames.

Fonts (npm `@fontsource` 5.3.0, OFL): Libre Caslon Display (`d.woff2`), Libre Caslon Text italic (`i.woff2`). No outside images.
