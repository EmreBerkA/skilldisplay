# Animation Styles preview: Betty and the saucer

Source of the Animation Styles preview (`public/previews/animation-styles.webm`, `animation-styles-explainer.webm`,
`animation-styles.jpg`). No renders, fonts, packages or files of the skill are kept here.

- **Signature feature:** one short story, told in any of 39 animation styles, drawn in code.
- **Brief given to the skill:** "A flying saucer steals our cow, Betty. Tell it as a woodblock print, a church window, a silent
  film…"
- **Idea:** the picture keeps changing its century while the same cow keeps rising. "Oh no, Betty!"

## How it was made (skill at commit 7f7afbd4c5a216135e51be354cb245dcfabedb3a, in a scratch folder)

```sh
node <skill>/scripts/new-project.mjs f && cd f && npm ci --ignore-scripts     # versions from the lock file
cp story.ts src/story.ts                                                      # our story
node frames.mjs <out>                                                         # uses cut.json
```

All 39 styles draw the same story file: a kettle that fills a cup. `story.ts` is ours and keeps that file's names, but its
shapes are a saucer, a cow and a beam, so the styles retell it by themselves. The skill's own advice is to copy a style and
redraw it; this short cut suits about half of the styles. The 3D looks, for example, build their own kettle and do not follow.

Small changes to the skill's files, made only in the scratch copy: the words in pixel art ("A visitor arrives!", "Moo?!",
"The cow is gone.") and silent film ("A quiet night", "Oh no, Betty!"), glass behind the cow in the church window, and one
shape cache switched off because our cow moves.

The eleven styles shown: ukiyo-e 33, stained glass 35, woodcut 28, art deco 34, silent film 70, pixel art 64, papercut 24,
Memphis 39, engraving 29, cut-out 23, pencil 08. `film.html` puts them on screen with their names and ends on a wall of ten;
`node cap.cjs <out> <frames> 0 366` saves its frames. Title font: DM Serif Display (npm `@fontsource` 5.3.0, OFL).
Remotion is free for individuals and small teams; bigger companies need its licence.
