# Novitckii Animation Skills preview: one parking space

Source of the preview (`public/previews/novitckii-animation-skills.webm`, `…-explainer.webm`, `….jpg`). No renders, fonts or files of
the skills are kept here.

- **Signature feature:** one line of text becomes an upright animation, in any of sixteen ready styles.
- **Brief given to the skills:** "Dad looks for a parking space on the 24th of December. Tell it in three different styles."
- **Idea:** nine minutes to the shop (map style), forty-seven minutes looking for a space (number style), and in between a mission
  in an old console game: Dad, a tree on the roof, one free space, a perfect slide into it. MISSION PASSED. Then he tries the door.
  MISSION FAILED: stay there until January.

## How it was made (skills at `e225238a715e5533c0c8f1579eb159a2b849760a`, in a scratch folder, not `~/.claude`)

| File | Job |
|---|---|
| `map.json`, `graph.json` | the specs for the skills `map-route` and `graph`; everything else in those two films is the skills' own |
| `parking.scene.js` | our scene for the skill `ps2`, written the way its guide says: on its style kit (people, cars, shops, neon, wet ground, radar, title), under the line `END OF THE STYLE KIT`. The built-in story, a police chase, is not used |
| `prep.py` | fills the templates with the skill's own `kit/anim.py` |
| `film.cjs`, `compose.py` | save each film picture by picture; put the three upright films next to each other |

`install.sh` and `kit/setup.sh` were not run: they fetch several tools, some without a checksum. three.js and GSAP came from npm in
the skill's own versions, and the pictures were saved with Playwright instead of HyperFrames, on the processor.

```sh
npm i --ignore-scripts three@0.169.0 gsap@3.12.5
python prep.py $SKILL_REPO node_modules
node film.cjs game f_game 608 0-330; node film.cjs map f_map 608 0-121; node film.cjs graph f_graph 608 0-121
python compose.py frames            # frames/0001.png …, 330 frames, 1920x1080, 30 fps
```

Dad, the car and the shops are invented. No game logos, characters or footage; not affiliated with any console or game company.
Fonts come with the skills (OFL). No outside pictures. The story of the minutes is a joke, not data.

The game style flickers on purpose (TV lines, grain). For the explainer it was calmed (`tmix`, `hqdn3d`, then `gblur=sigma=0.6` on the film part) so it fits in 6 MB at CRF 20.
