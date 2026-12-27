# Halm: design notes (made with the skill's phases 0 to 2)

Brief: "Make a website for Halm, a workshop that builds pipe organs." One line, everything else assumed.
Audience: churches, concert halls and private players who might commission an organ. Job: earn a letter to the workshop.
Stack: Astro. A content-only showcase where motion is the product.

## Three concepts
| | Idea | Anchor | Signature | O/F/Fe/P |
|---|---|---|---|---|
| A. Formal / physics | Every section is half as long as the one above it and an octave higher: 16, 8, 4, 2, 1 | half the pipe, one octave up | scroll the full length of a 16 foot pipe | 5/5/4/1 |
| B. Name | Halm means stalk: the first pipes were cut reeds. The stems of the name are pipes | the name | the stems of h and l grow | 4/5/5/1 |
| C. Process | The site is a voicing room: each section starts out of tune and is brought in | voicing | drag to tune | 4/4/3/2 |

Pick A. Steal the growing stems from B for the loader, the hero and the 404.

## Concept card
Idea:        you travel down an organ, and each part is half as long as the last, an octave higher
Metaphor:    a rank of pipes
Signature:   the scroll descends a 16 foot pipe front while light moves across the metal (relit in WebGL)
Emotion:     standing under something very large, in the dark, before it sounds
Motion verb: speak: things rise from the foot up, like a column of air
Screenshot:  the name, its two stems running off the top of the screen beside the copper pipes

## System
Palette: ebony #0b0d0d, tin #d3d8d7, ink on tin #111615, gilt #d8a548 (mouths, focus), felt #6e1317 (one section)
Type: Instrument Sans only. Width axis at 75 for display, 100 for text. Display sizes halve with the sections.
Grid: 12 columns, lines at 1, 7, 10. Radius 0. Ease expo.out, 1.0 to 1.4 s, stagger 30 to 60 ms.

16  400svh  scene, one viewport travelling down the pipe front
 8  200svh  sticky image right, one paragraph at a time left
 4  100svh  tin field: index list above, one pipe front below that rebuilds itself per organ
 2   50svh  red bench, 49 pipes you can play
 1   25svh  one line of contact

Genericness test: the first plan had a photo hero and three cards. Cut both. No counters, no eyebrow labels,
no cursor follower. Dark ground and one accent is a default, so the ground is a real picture and the page goes light at 4.
