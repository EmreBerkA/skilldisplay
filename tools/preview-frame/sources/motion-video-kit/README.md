# Motion Video Kit preview: Doug

Source of the Motion Video Kit preview (`public/previews/motion-video-kit.webm`, `motion-video-kit-explainer.webm`,
`motion-video-kit.jpg`). No renders, fonts, textures or files of the skill are kept here.

- **Signature feature:** a short, premium ad for an ordinary business.
- **Brief given to the skill:** "My brother Doug unblocks drains. Make his ad as if it were for a very expensive perfume."
- **Idea:** silk, gold light, whispered words, a slow reveal of the bottle. It is a plunger. Then it works.

## How it was made (skill at `e4b1c0004080fe6a0deb883631bad5eba1e5f339`, in a scratch folder, not `~/.claude`)

The skill is a way of working plus small measuring scripts. Followed: a brief with the one action and what may not be claimed, a
storyboard with the job of each beat and what survives each cut (`BRIEF.md`), every picture a function of time, frame 0 a finished
picture, purpose readable without sound, the label "Fictional business. Concept film." Its `frozen-time.sh` measured the finished
film: 0 near-frozen samples.

**Not done: the independent critic.** The skill sends each cut to a fresh critic that did not build it. This job may not start other
agents, so the builder looked at its own frames instead. No sound either; previews are silent.

`film.js` draws everything in three.js: the plunger, two silks, the sink and the water, the type sits in `film.html`. No AI pictures
or clips, which the skill can also use.

```sh
npm i --ignore-scripts three@0.169.0 @fontsource/bodoni-moda@6.0.0 @fontsource/jost@6.0.0
# into a/: three.module.js; Bodoni Moda 400 as b.woff2, italic as bi.woff2; Jost 400 as j.woff2; the oak below as oak-diff, -nor, -rough
node film.cjs frames 0-345      # 1920x1080, 30 fps
```

Fonts: Bodoni Moda, Jost (OFL). Oak: Poly Haven, CC0 (MD5 and address):

```
39a99df4e328d62d74f3122722a64a95  https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/oak_veneer_01/oak_veneer_01_diff_1k.jpg
d05406f5fdaf51f0d7b115b35d9af1b7  https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/oak_veneer_01/oak_veneer_01_nor_gl_1k.jpg
a19b44176a078b9ae93314133848c9aa  https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/oak_veneer_01/oak_veneer_01_rough_1k.jpg
```

Doug and his number are invented (555 numbers are reserved for fiction).
