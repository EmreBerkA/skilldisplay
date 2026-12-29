# Beautify README preview: mayday

Source of the Beautify README preview (`public/previews/beautify-github-readme.webm`, `beautify-github-readme-explainer.webm`,
`beautify-github-readme.jpg`). No renders, fonts or files of the skill are kept here.

- **Signature feature:** a plain GitHub front page gets its own look, drawn from what the project really does.
- **Brief given to the skill:** "This is mayday, a flight recorder for Python programs. Its page is dull. Redesign the whole
  page."
- **Idea:** the thin grey line under the plain title comes alive, opens into night and falls to where the tape begins. The page
  becomes a flight recorder: orange, as real ones are, and labelled "DO OPEN". At the end both pages stand side by side.
- mayday is invented for this preview, but `mayday.py` works. The tape in the pictures is its real output for `lander.py`, a small
  lander that runs out of fuel and divides by zero.

## How it was made (skill at commit dbd18b6070ccbed50cd4d9d31fc051f6b4641a65, in a scratch folder)

1. `python mayday.py lander.py` writes `mayday.txt`, the proof the skill asks for before any drawing.
2. Its whole-page mode with still, pure SVG pictures: 1200 units wide, no scripts, nothing remote. `draw.py` draws the three
   pictures (recorder, tape, command); letters are outlines, so the page needs no font. Text and command stay as text.
3. The skill's own `scripts/audit_readme.py` checks the finished page: "Local images checked: 3, OK".
4. `film.html` shows the plain page (`README.before.md`) turning into the new one (`README.after.md`). The movement belongs to the
   film; the page itself is still.

```sh
python3 mayday.py lander.py; python3 draw.py assets mayday.txt      # beside sten.ttf, sans.ttf, sansb.ttf, mono.ttf, monob.ttf
node cap.cjs frames 0 372                                            # film.html at 1920x1080, 30 fps; needs Playwright
```

Fonts (OFL, npm `@fontsource`): Saira Stencil One, B612, JetBrains Mono; Liberation Sans for the plain page. No outside pictures, no
sound.
