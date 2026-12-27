# PaperMorph preview: The Moon's Night Off

Source of the PaperMorph preview (`public/previews/papermorph.webm`, `papermorph-explainer.webm`, `papermorph.jpg`).
Only our own files are here: the set, the two puppets, the three scenes. The skill's engine and paper kit are not copied.

- **Signature feature:** a story turned into an animated picture book of paper puppets that plays in the browser.
- **Brief given to the skill:** "Turn my four-line bedtime story into an animated paper-puppet book: the Moon takes a night
  off."
- **The story (ours):** One night, the Moon took the night off. The smallest street lamp looked up. So it filled in. Nobody
  noticed. Except the moths.
- The film shows the book in its own player: first the typed sheet, which drops away, then the three scenes.

## Build

PaperMorph at `f1fb0c74c6de7851170e971033db18fed3a95fcc`, cloned into a scratch folder. The repo's own `engine/` at that
commit was put beside the book, so nothing was downloaded from the release page.

```sh
python new_book.py picture moon-night-off
# sets.js -> books/moon-night-off/art/sets.js (between the kit's head and its last lines)
# night.js -> site/moon-night-off/lib/, ch01/scene*.js -> site/moon-night-off/ch01/
CHROME=<chromium> uv run --with playwright==1.55.0 --with pillow==12.1.1 python bake_sets.py books/moon-night-off/art/sets.js site/moon-night-off
node capture.cjs <site> <out> <beat> <from s> <to s> 0.0333333333      # beats 0, 1, 2: 0-4.4, 0-3.2, 0-4.8 s
```

In `ch01/index.html` the page loads `lib/night.js` and the three scenes, and `BEATS` lists them (`Down`, `Dark`, `Up`,
`pre: .1`). `lib/book.css` sets the captions larger (`#caption { font-size: 34px; padding: 10px 24px }`).

**No narration.** The free voices need Microsoft's voice service, which the sandbox cannot reach. The caption times in
`ch01/timings.js` were written by hand and the clips are silence; the published videos are silent anyway.

No downloaded pictures, no Blender, no key. Everything on screen is paper cut in SVG by code.
