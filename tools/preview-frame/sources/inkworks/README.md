# Inkworks preview: how a cuckoo knows it's three

Source of the Inkworks preview (`public/previews/inkworks.webm`, `inkworks-explainer.webm`, `inkworks.jpg`).
No renders, fonts, packages or files of the skill's kit are kept here.

- **Signature feature:** an engineering drawing that moves, and shows how a machine works one step at a time.
- **Brief given to the skill:** "How does a cuckoo clock know it's three o'clock? Draw it so my daughter can look inside."
- **Idea:** a neat little clock, shut. Its front turns to dashed lines, and behind the door there is a rush: a lever trips,
  wheels run, two bellows sing "cuc" and "koo" three times. Then the front closes as if nothing had happened.

## The page (skill at commit 8769b7d4191088a94448294d7bd28ae84d34906c, in a scratch folder)

```sh
python3 -I scripts/new_project.py <folder> --name cuckoo --from starter --layout figure
cp cuckoo.js <folder>/js/mechanisms/cuckoo.js          # our mechanism: parts, movement and words
python tools/smoke.py --browser chromium --url "http://localhost:9081/?m=cuckoo"      # all checks passed
```

`cuckoo.js` is ours; the page, controls, ink outlines and paper come from the skill's kit. The working order is that of a
real count-wheel clock: the count wheel has a notch after 1, 2, 3 ... 12 calls, pins lift two bellows, a fan keeps the
wheels slow. It is simplified: the gears are not the real ratios, a few are missing, and time is squeezed so that
the two minutes before the hour pass in a second.

## The film

`film.html` uses the skill's kit and `cuckoo.js` with its own camera, title and counter instead of the page's buttons; it
goes into `<folder>`. `node cap.cjs <folder> <out> 0 366` saves the frames.

Fonts (npm `@fontsource` 5.3.0, OFL): Instrument Serif, Geist, Geist Mono, local instead of Google Fonts. No outside images.
