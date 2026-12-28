# Showtime preview: Loaded Wrong

Source of the Showtime preview (`public/previews/showtime.webm`, `showtime-explainer.webm`, `showtime.jpg`). No renders, fonts,
packages or files of the skill are kept here.

- **Signature feature:** one request becomes a finished film, planned, checked and rendered on your own computer. Here: its trailer
  workflow.
- **Brief given to the skill:** "Make a movie trailer about the way my husband loads the dishwasher. As serious as possible."
- **Idea:** all the gravity of a blockbuster: "One kitchen. One machine. One husband." A frying pan falls in slow motion.

## How it was made (skill at commit 2efdb115bec3c8024b766dd93044619cd7ee00f7, in a scratch folder)

- `index.html`, `film.js`, `showtime.json`: a Showtime project: titles as timed clips, the 3D pictures drawn from the time alone.
  Plates, fork, pan, bowl, spoon and rack are our own models, made in code.
- `showtime check` passed: "0 error(s), 0 warning(s)"; `showtime render` made the film (366 frames, 1920x1080).
- `showtime setup` (1.4 to 1.8 GB) was not run. The checker and the renderer were pointed at the browser, FFmpeg and Python already
  on the machine, with `playwright` 1.63.0 and `three` 0.186.1 from npm (`--ignore-scripts`), the versions the skill pins.

Not used: its job folder and review steps (`job init`, `qa`, the critic), voice, music, captions, footage cutting. A trailer lives
from its sound; this one is silent only because all previews here are.

No outside images. Font (npm `@fontsource/cinzel` 5.3.0, OFL): Cinzel.
