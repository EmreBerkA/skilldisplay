# Undo: design notes (made with the skill's phases 0 to 2)

Brief: "Make a drop page for Undo, a sneaker you can take apart." One line, everything else assumed.
Audience: people who queue for a shoe. Job: show why this one is different, then get the date into their calendar.
Stack: Astro with three.js. One launch page where motion is the product, and the product is a real 3D object.

## Three concepts
| | Idea | Anchor | Signature | O/F/Fe/P |
|---|---|---|---|---|
| A. Name and construction | The shoe has no glue, so the page can undo it: pull the lace, five parts float apart, UNDO becomes REDO | five parts, one lace | the scroll takes the shoe apart and laces it up again | 5/5/4/1 |
| B. Material | The page is one 105 cm lace, threaded through every section | the lace | scroll pulls the lace | 4/4/3/2 |
| C. Formal | A size chart: the page is set in 12 widths, 36 to 47 | sizes | pick a size, the type changes width | 4/3/5/3 |

Pick A. From C it keeps the width axis: words change width, never size.
Dropped on the way: a cord running outside the shoe down to the sole. It looked good, but a real shoe is built that way.

## Concept card
Idea:        a shoe you can take apart, so the page takes it apart
Metaphor:    five layers, one lace
Signature:   the scroll undoes the shoe, then laces it up again and turns it
Emotion:     wanting to touch it
Motion verb: pull: things slide out sideways in bands, left and right in turn, like a lace leaving its eyelets
Screenshot:  the shoe in front of its own four-letter name

## System
Colour: one hue per colourway, ground, shoe and type. Only the lace steps out of it.
  Ember #cc3310 / ice lace, Moss #1f5b3c / pink lace, Chalk #cfc9bd / red lace
Type: Anybody only. The width axis does the work (50 to 125). One word always fills the screen width.
Bands: five, one per part. The word, the page change and the hovers all slide in them.
Radius 0. One clock (GSAP). Idle: the shoe breathes and turns a little.
Light: one softbox from upper left and a sampled dome, drawn several times per frame and averaged.

Genericness test: the first plan had a specification table and three cards. Cut both. No counters, no eyebrow labels, no cursor follower.
