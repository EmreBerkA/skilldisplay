# SeeCode preview: what is inside my sofa

Source of the SeeCode preview (`public/previews/seecode.webm`, `seecode-explainer.webm`, `seecode.jpg`). No renders, fonts or files
of the skill are kept here.

- **Signature feature:** a short list of parts becomes a drawn, moving diagram, here an exploded view.
- **Brief given to the skill:** "I have lost the TV remote. Draw me what is really inside my sofa, all the parts, lifted apart."
- **Idea:** a serious technical drawing of a sofa, with what is really in there: the remote, 1 euro 40, one sock, eleven years of
  toast.

## How it was made (skill at `827744bfa497f8413d6f64c237384dca67359239`, in a scratch folder, not `~/.claude`)

`sofa.json` is all we wrote. The skill drew everything in the picture: the shapes, light, labels and lines, the page with its
buttons, and the opening movement. The colours went in through its `brand` command. A first try, a flow chart of a weekend, was
dropped: correct, but plain.

`film.cjs` moves a camera over that page and steps the skill's own opening animation on a slower clock (62 %). The page asks
Google for its fonts; for the film they came from npm instead and every other outside request was refused.

```sh
SC="node $SKILL_REPO/skills/seecode/scripts/seecode.mjs"
$SC config init --use project
$SC brand --colors "#ff7a45,#f6e7cf,#1d1512" --save sofa --use
$SC render sofa.json
npm i --ignore-scripts @fontsource/fraunces@6.0.1 @fontsource/ibm-plex-sans@6.0.1 @fontsource/ibm-plex-mono@6.0.1
node film.cjs sofa.html frames      # frames/0001.png …, 330 frames, 1920x1080, 30 fps
```

Fonts: Fraunces, IBM Plex Sans, IBM Plex Mono (OFL). No outside pictures. The SeeCode mark in the corner is the skill's default.
