"""Reel R01, Kinetic doc (format A, a talking head): "Make up after a fight", a relationship tip (4.6 s).

Raw take: docs/samples/tos-05-vertical.mp4 (Tears of Steel 3:58.75-4:12.50, CC BY 3.0), 13.75 s as shot.
Takes (raw seconds -> edit): Be tender to her 0.87-1.80 -> 0.00 | Be honest! 2.67-3.30 -> 0.93 |
[dropped: "Eh-" 3.34-3.62 false start, pause, "be tender." 4.97-5.35 a repeat, pause] | Remind her 6.70-7.73 -> 1.57 |
[pause 0.5 s trimmed] | what love is. 8.20-9.07 + a held look to 9.75 -> 2.60. One plate (the take is already a close-up:
no tight crop without upscaling). The first jump cut is hidden under the turn page; the second (he barely moves in the
trimmed 0.5 s) is a hard cut on the phrase start, the style's own grammar.

World list (every line -> face or page -> the word each element lands on):
  face  0.00  "be TENDER to her."      hook: the plate pushes in (house), TENDER is the big word
  page  0.93  "be / HONEST!"           the turn line on a grey page, the cursor block before each word, HONEST in red
  face  1.57  "remind her"             small words only
  face  2.60  "what LOVE is."          hard cut on the phrase start, LOVE in red = the payoff, no SFX, held
"""
import sys
sys.path.insert(0, "/tmp/claude-0/ge2/skill/recipes/kinetic-doc")
from kdoc import *  # noqa: E402,F403

P = sys.argv[1] if len(sys.argv) > 1 else "."
K = KineticDoc(P, fmt="A", music=None, tail=0.45)
t = K.t

# the turn line on its own page: exactly over take 2, so both its cuts are covered
K.page("turn", 0.9333, 1.5667, "grey", [
    [("be", "be honest", "s", 96)],
    [("honest!", "honest", "red", 250)]], tag="page-grey-turn-red")

# the jump between "remind her" and "what love is"
# (a punch-in here would push the chin into the caption band: the hard cut on the phrase start stays, the style's own grammar)

# the payoff: nothing but the face and the words
K.quiet(t("what") - 0.1)
K.mark("outro-red-word-face")
K.build(BIG={"tender#1", "love", "is"}, RED={"love"})   # "love is": two short big words share the block
