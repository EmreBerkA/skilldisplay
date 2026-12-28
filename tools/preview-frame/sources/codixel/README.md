# Codixel preview: Gnorman the Eternal

Source of the Codixel preview (`public/previews/codixel.webm`, `codixel-explainer.webm`, `codixel.jpg`).
No renders, images or files of the skill are kept here.

- **Signature feature:** a picture turned into pixel art, given bones, and animated.
- **Brief given to the skill:** "This is Norman, our garden gnome. Turn the photo into pixel art and make him a video game boss."
- **Idea:** the calmest face in the garden becomes a boss with 9,999 health. The hero is a snail. It hits for 1.

**The picture is not a real photo.** `gnome.py` renders Poly Haven's Garden Gnome in a made lawn (Blender 5.3.1 from
download.blender.org, SHA-256 checked, `-b --disable-autoexec --factory-startup`), with a real road and trees behind it.

## How it was made (skill at commit 604a9dcbcc4e386bc48188b5f7f49099f5d04db7, in a scratch folder)

```sh
blender -P gnome.py -- <assets> <out> plain 48      # to cut out, clear background
blender -P gnome.py -- <assets> <out> photo 40      # the opening picture
ffmpeg -i plain.png -vf "format=rgba,split[a][b];[a]alphaextract[m];[b]format=rgb24,eq=saturation=1.35:contrast=1.12:brightness=0.03[c];[c][m]alphamerge" plain2.png
node sprite.cjs                                     # 132 pixels high, 28 colours, bones, owner map to check them
node film.cjs codixel/core/pixel.js photo.png sprite.png <out>
```

Everything on screen after the opening picture goes through the skill's `core/pixel.js`: resizing, colours and cleanup, the
bones, the night sky, clouds, pines and grass, the fire breath and the letters. The snail, the fence, the moon and the fight
are drawn by our own code with it. The skill works step by step and asks after each one; here it ran in one go.

## Assets (Poly Haven, CC0; MD5 checked; not committed)

| Asset | Author | Used for |
|---|---|---|
| Garden Gnome, https://polyhaven.com/a/garden_gnome | Bhargav Kubal | the gnome (2k) |
| Autumn Road, https://polyhaven.com/a/autumn_road | Sergej Majboroda | light and background of the opening picture (8k HDR) |
