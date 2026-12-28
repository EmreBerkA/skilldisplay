# Riso Window Seat preview: just a trim

Source of the Riso Window Seat preview (`public/previews/riso-window-seat.webm`, `riso-window-seat-explainer.webm`,
`riso-window-seat.jpg`). No renders, packages or files of the skill's kit are kept here.

- **Signature feature:** short films that look printed in a few bright inks, with dots, paper and slightly crooked plates.
- **Brief given to the skill:** "A cloud gets a haircut. Down below, the town thinks it is snowing. Make it look like a riso
  print."
- **Idea:** three inks land on the paper one after another. A flamingo with a scissor beak trims a very fluffy client; the
  locks fall out of the sky, and a child in a red coat gets the first snow of the year.

## How it was made (skill at commit 765630967e495c3fce8a5e3ce2175bb8069c79da, in a scratch folder)

```sh
cd tools && npm ci --ignore-scripts
node new-riso.mjs --kind film --duration 12.2 --out ../films/haircut/index.html      # a blank film with the print kit
```

`kit.js` is the script of that blank film up to `ART BEGIN`, with slightly larger dots (`PITCH` 4.6 to 6). It is the skill's code, so it is not kept here.
`film.html` is ours and uses a 1920x1080 frame (the skill works in squares of 1080): it draws every
shape once for each ink, screens each plate with the kit's dot screens, and prints them on the kit's paper with its plate
offsets. Yellow, pink and blue only; white is bare paper, orange, violet and navy are inks on top of each other.
`node cap.cjs <folder with film.html and kit.js> <out> 0 366` saves the frames. The skill can also write music; previews are
silent, so that part was not used.

No fonts, photos or other outside assets.
