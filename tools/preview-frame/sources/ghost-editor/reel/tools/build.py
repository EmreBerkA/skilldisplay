"""Reel R01, Caption News: "The note before the take" (a director's note, 8.4 s).

Raw take: 21 s, Tears of Steel 3:48-4:09 (CC BY 3.0), reframed 9:16 around the speaker.
Takes (original seconds -> edit): There 3.08-3.80 | she is 4.03-5.12 | Now 5.56-6.16 | You love her 7.32-8.44 (his own
cutaway) | She is your passion 9.38-10.55 | Be tender to her 11.62-12.72 | [dropped: "Be honest! Eh- be tender." 13.4-16.3,
a false start and a repeat of the line before] | Remind her 17.47-18.50 | what love is 18.90-19.85. Plate: alt.mp4
(wide/tight switching at every take change hides the jump cuts) + a held last frame.

Plan (every line -> face or card -> chunks on word onsets -> keyword):
  S1 hook   0.13  "There {she} is."            hook on frame 4, block on "she"
  S2 sting  2.45  title YOU / LOVE / HER. slammed on the words, chip NOTES FROM SET -> bug ON SET / THE NOTE
  S6 cap    3.67  "She is your {passion}!"
  S6 cap    4.82  "Be {tender} / to her."
  S7 verdict 5.93 "Remind her" / "what {love} is."   bigger (100 px), last words in the block, soft boom
No source, list or number is named: captions only (the style's thin case), the speaker's face 100 %.
"""
import sys
sys.path.insert(0, "/tmp/claude-0/ge/skill/recipes/caption-news")
from captionnews import News

N = News("/tmp/claude-0/ge/reel", dur=8.40, title="The note before the take", lang="en",
         plates={"a": "assets/plate.mp4"})
N.plates([(0, "a")])
N.cap(0.13, 1.90, [[("There", 0.13)], [("{she} is.", 0.20, 1.5)]], hook=True)
N.sting(1.93, 3.62, [("NOW.", 1.97), ("YOU LOVE", 2.55), ("{HER.}", 3.02)], chip=("NOTES FROM SET", 3.18),
        bug=("ON SET", "THE NOTE"))
N.cap(3.62, 4.78, [[("She is your", 3.67)], [("{passion}!", 4.12, 1.2)]])
N.cap(4.78, 5.90, [[("Be {tender}", 4.82)], [("to her.", 5.32)]])
N.cap(5.90, 8.40, [[("Remind her", 5.93)], [("what {love} is.", 6.98)]], size=100)
N.sfx("impact-2", 0.13, 0.5)
N.sfx("cinematic-deep-boom", 7.13, 0.35)
N.build()
