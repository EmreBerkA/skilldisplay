# Guizang PPT preview: the cat's annual review

Source of the Guizang PPT preview (`public/previews/guizang-ppt.webm`, `guizang-ppt-explainer.webm`, `guizang-ppt.jpg`).
No renders, fonts, packages or files of the skill are kept here.

- **Signature feature:** slide decks for the browser in a strict look, with a speaker window for your notes.
- **Brief given to the skill:** "Our cat wants to present its annual review to the family. Five slides, very serious, Swiss
  style."
- **Idea:** the stricter the slides, the funnier the cat. 14 glasses pushed off the table, target met. Its speaker notes:
  "Stare. Say nothing."

## The deck (skill at commit 93d21bf4a73a851907a6eb00acbf30618236667a, in a scratch folder)

```sh
python3 deck.py <skill>/assets/template-swiss.html index.html     # our five slides and notes in the skill's template
node scripts/validate-swiss-deck.mjs index.html                   # passed (two notes: text low on slides 3 and 5)
node scripts/validate-presenter-mode.mjs index.html               # 5 slides, 5 notes, 0 errors, 0 warnings
```

Theme: the skill's safety orange. Layouts: its cover, bar chart, split page, two columns and split closing. Texts are set
larger than its defaults, because the preview is small. The outside links in the template (Google Fonts, unpkg) are replaced by
local files: Inter, JetBrains Mono (npm `@fontsource` 5.3.0, OFL), `lucide` 0.460.0.

## The film

`node film.cjs <folder> <out>` films the real deck and its real speaker view, frame by frame. The speaker view (frames 196 to
255) is one still picture with a slow zoom to the notes. Two changes for the film only: the key hints at the bottom are
hidden, and each slide's animation starts with the page turn instead of half a second later. The speaker view's buttons are in
Chinese; the notes are ours.

The deck contains the skill's AGPL-3.0 template code, so it is not published here, only filmed.
