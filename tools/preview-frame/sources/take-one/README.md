# First light (Take One source)

The source behind `public/previews/take-one.webm` (card), `take-one-explainer.webm` and `take-one.jpg`: a 12 s
paper cut-out film for the **Vellmoor Balloon Meet**, an invented event in an invented valley. Made with Take One
(talsiach/take-one at `501b38e12119852efd52f7b66c2bb457f4bffe57`) on its free code-only route: the skill's workflow
(brief, look from its style gallery, storyboard, build, stills gate, export) with its `references/styles/paper-cutout.md`
style, its `springs.js` for motion and its `frames.mjs` / `export.mjs` to render.

Brief: "Make a 12-second paper cut-out film for the Vellmoor balloon meet: dawn launch, then the climb above the clouds."

| Path | What it is |
|---|---|
| `STORYBOARD.md` | the studio lines (strategist, creative director, writer, art director …) and the four-shot storyboard |
| `film.html` | the film: one canvas page, every frame a pure function of `t` (seeded noise only). Each paper piece is a roughened polygon (scissor cut or torn with a white fibre fringe), pre-rendered once with fibre grain and its own blurred shadow; stacking height sets the shadow offset. `?card=1` adds the gallery card's opening statement (a preview addition, not part of the film). |

Not kept here (they are the skill's own files, copied into the film folder by its `new-canvas-project.sh` step):
`springs.js`, `serve.mjs`, `frames.mjs`, `export.mjs`. Fonts and libraries come from npm.

## Rebuild

```sh
git clone https://github.com/talsiach/take-one && git -C take-one checkout 501b38e12119852efd52f7b66c2bb457f4bffe57
mkdir film && cp take-one/scripts/{serve,frames,export}.mjs take-one/scripts/springs.js film/ && cp film.html film/
cd film && echo '{"name":"film","private":true,"type":"module"}' > package.json
npm install --ignore-scripts --save-exact playwright-core@1.63.0 @fontsource/fraunces@5.2.8
# the skill launches Google Chrome (channel: 'chrome'); the sandbox has only Playwright's Chromium, so in the
# copied frames.mjs and export.mjs the launch option was changed to executablePath: '/opt/pw-browsers/chromium'
node frames.mjs 0 0,2.5,5,7,9,11.5                         # stills
SUB=4 node export.mjs 30 film.mp4                          # the film, 1920x1080, 30 fps, 4-subframe motion blur
FILM='film.html?card=1' SUB=4 node export.mjs 30 card.mp4  # the card version
```

Explainer: `film.mp4` from 0.5 s to 11.5 s as the result clip of `tools/preview-frame/record.mjs` (config
`configs/take-one.json`, `--size 1920x1080`). Card: `card.mp4` scaled to 1280x720. Poster: `film.mp4` at 11.5 s.

## Images

No photos and no outside assets. Paper cut-out is a drawn style, and every piece in it (sky strips, hills, trees,
balloons, burner flame, clouds, birds, title strips) is drawn by `film.html` in code, with procedural paper fibre.
Nothing is credited as a photo. Fonts: Fraunces 900 and 600 (SIL OFL, `@fontsource/fraunces` 5.2.8).

Not used: music and sound effects (the skill writes them in code with `scripts/music.mjs` and `scripts/sfx.mjs`, but
the site's videos are silent), the skill's paid picture and video services, the review room and its fresh-reviewer
subagent (this preview job runs without subagents).
