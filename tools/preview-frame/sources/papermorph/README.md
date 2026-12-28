# PaperMorph preview: Icarus, Figure Missing

Source of the PaperMorph preview (`public/previews/papermorph.webm`, `papermorph-explainer.webm`, `papermorph.jpg`).
Only our own files are here: the set, the puppet, the three scenes. The skill's engine and paper kit are not copied.

- **Signature feature:** a story turned into an animated book of paper puppets that plays in the browser.
- **Brief given to the skill:** "Retell Icarus as a paper-puppet film, cut like a Greek vase. New ending: he gets away."
- **The story (ours, after the myth):** "Icarus flew too close to the sun. Everyone saw the feathers fall. Nobody saw him
  leave." He goes through the sun, and the sun is a hole in the side of a Greek jar. The label under it reads: "Icarus.
  Greek jar, 460 BC. Figure missing."
- **Look:** black-figure vase painting built up in layers of cut paper. Icarus is one puppet on pins; each wing is made of
  28 feathers. The jar and its label are invented, not a real museum piece.

## Build

PaperMorph at `f1fb0c74c6de7851170e971033db18fed3a95fcc`, cloned into a scratch folder. The repo's own `engine/` at that
commit was put beside the book, so nothing was downloaded from the release page.

```sh
python new_book.py picture icarus
# sets.js -> books/icarus/art/sets.js (between the kit's head and its last lines, const SETS = { panel, jar })
# icarus.js -> site/icarus/lib/, ch01/scene*.js -> site/icarus/ch01/, ch01/timings.js -> site/icarus/ch01/audio/en/
CHROME=<chromium> uv run --with playwright==1.55.0 --with pillow==12.1.1 python bake_sets.py books/icarus/art/sets.js site/icarus
node capture.cjs <site> <out> <beat> <from s> <to s> 0.0333333333      # beats 0, 1, 2: 0-4.1, 0-3.9, 0-4.5 s
```

In `ch01/index.html` the page loads `lib/icarus.js` and the three scenes, and `BEATS` lists them (`Up`, `Feathers`, `Out`,
`pre: .1`). `lib/book.css` sets the captions in Marcellus on a strip of cream paper.

**No narration.** The free voices need Microsoft's voice service, which the sandbox cannot reach. The caption times in
`ch01/timings.js` were written by hand and the clips are silence; the published videos are silent anyway.

Font: Marcellus (OFL, npm `@fontsource/marcellus`). No downloaded pictures, no Blender, no key. Everything on screen is
paper cut in SVG by code.
