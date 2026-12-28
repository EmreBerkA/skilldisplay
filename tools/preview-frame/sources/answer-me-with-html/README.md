# Answer me with HTML preview: butter side down

Source of the Answer me with HTML preview (`public/previews/answer-me-with-html.webm`, `answer-me-with-html-explainer.webm`,
`answer-me-with-html.jpg`). No renders, fonts or files of the skill are kept here.

- **Signature feature:** a question comes back as one page of pictures.
- **Brief given to the skill:** "Why does toast always land butter side down? Show me. As a comic, please."
- **Idea:** the same slice of toast falls through the comic, panel by panel. It is not bad luck: a kitchen table is only high
  enough for half a turn. The cure is a 3 m table. The dog is disappointed.

## How it was made (skill at `0cb929d89232ab64a70c96620410f026a43b087a`, in a scratch folder, not `~/.claude`)

| File | Job |
|---|---|
| `draft.mjs` | writes `toast.md`, the draft: title, lead, five panels, a chart, and four drawings of our own as `svg` blocks |
| `film.cjs` | moves a camera over the finished page, frame by frame |

The skill made the page: layout, comic look, panel frames, title, chart, buttons. The four drawings are ours; the skill asks for
its own diagrams first and keeps `svg` blocks for what they cannot show, which is the case here. They move by CSS, so they also
move in the real page. The comic look came from the repo's own `marketplace/themes/comic.json`, saved by hand; nothing was
downloaded from the skill's website, and its daily update check was off.

```sh
export AM_HOME=$PWD/home; mkdir -p home/themes; cp $SKILL_REPO/marketplace/themes/comic.json home/themes/
am() { node $SKILL_REPO/skills/answer-me-with-html/scripts/am.mjs "$@"; }
am config set update_check false; am config set colophon off
node draft.mjs; am render toast.md -o toast.html --no-open --mode light
node film.cjs toast.html frames      # frames/0001.png …, 330 frames, 1920x1080, 30 fps
```

Facts: R. A. J. Matthews, "Tumbling toast, Murphy's Law and the fundamental constants" (1995), and his later test with schools
(about 21,000 drops, 62 % butter down). Font in the look: Bangers (OFL), part of the skill. No outside images.
