# Walk-In & Scroll Websites preview: The Museum of It Might Come in Handy

Source of the Walk-In preview (`public/previews/walk-in-websites.webm`, `walk-in-websites-explainer.webm`,
`walk-in-websites.jpg`). No renders, fonts, packages, pictures or files of the skill are kept here.

- **Signature feature:** a website you walk into by scrolling.
- **Brief given to the skill:** "My dad throws nothing away. Turn his garage into a museum website. Visitors walk in by scrolling."
- **Idea:** from outside it is a garage. The door rolls up on a marble hall, much bigger than the garage, where a cable that fits
  nothing, a chair with three legs and forty-two jars without lids stand on plinths. The button asks you to take one home. Please.

## How it was made (skills `walk-in` and `cinematic-scroll-websites` at `4640d533afb890373df94e8e8f7f39c62174ecd7`, in a scratch folder, not `~/.claude`)

Built with `walk-in`, starting from its Ghost Gallery design (the one that is a real 3D room and needs no film). Taken from it:
the first-person hall walked by scroll, pieces on both sides, light on each piece, one value that drives everything. Ours: the
place, all models, words, colours, type and the walk. None of the company's pictures, films or live examples were opened or used.
The skill asks for a button that does something real: ours opens an e-mail to a placeholder address.

| File | Job |
|---|---|
| `index.html` | the page: words, navigation, scroll rail. It works in a normal browser with the mouse wheel |
| `museum.js` | the garage, the hall, the collection and the walk, in three.js; everything modelled in code |
| `film.cjs` | scrolls the real page frame by frame, with a stop at each piece, five pictures per frame while walking |
| `blur.py`, `melt.py` | average those five into motion blur; soften the fastest moves |

```sh
npm i --ignore-scripts three@0.160.0 @fontsource/libre-caslon-display@6.0.0 @fontsource/libre-caslon-text@6.0.0
# into assets/: three.module.js; jsm/ Reflector, RoomEnvironment, RoundedBoxGeometry; the fonts as d, t, ti .woff2;
# the pictures below as <name>-diff.jpg, -nor.jpg, -rough.jpg
node film.cjs $PWD sub 1920x1080 all; mkdir avg frames; python blur.py sub avg 1 346; python melt.py avg frames 1 346   # 30 fps
```

Fonts: Libre Caslon Display and Text (OFL). Surfaces: Poly Haven, CC0 (MD5 and address):

```
336af399fd98a39ab986d8b3bf73b4ff  https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/asphalt_02/asphalt_02_diff_2k.jpg
77ebd1cc0b020ccaa1c6b58f103d1f75  https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/asphalt_02/asphalt_02_nor_gl_2k.jpg
6fe669ab38640ef2009d6a28d1ad5ee9  https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/asphalt_02/asphalt_02_rough_2k.jpg
4eeefea16242cecb3b429ac0c8f88740  https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/marble_01/marble_01_diff_2k.jpg
f25efb0b61ec7ac183b3b0f4d032ed17  https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/marble_01/marble_01_nor_gl_2k.jpg
c4cf0375d84277c6020bf230823efdcc  https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/marble_01/marble_01_rough_2k.jpg
0ad13b8daf8dc00318a437f56e54c484  https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/oak_veneer_01/oak_veneer_01_diff_2k.jpg
a6b8dd99a4407aa5dd24d5eee25492d3  https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/oak_veneer_01/oak_veneer_01_nor_gl_2k.jpg
cacab0148320161ceced18ae909e3ada  https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/oak_veneer_01/oak_veneer_01_rough_2k.jpg
df521ebe6c4eb72c3329832acfecd95d  https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/red_brick_03/red_brick_03_diff_2k.jpg
fd2d01b5e0f4de51ca4d7c2b4bcbc22c  https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/red_brick_03/red_brick_03_nor_gl_2k.jpg
18815a721bf7cb485955359204484608  https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/red_brick_03/red_brick_03_rough_2k.jpg
```
