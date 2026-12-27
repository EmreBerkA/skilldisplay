"""Long Exposure: the composition script of the preview piece (written for this preview; run with the Music Skill
installed at its reviewed commit).  It writes song.json beside it.  Set MUSIC_SKILL_SCRIPTS and MUSIC_SKILL_CONFIG."""
import json
import os
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SKILL = Path(os.environ.get('MUSIC_SKILL_SCRIPTS', 'music-skill/skills/music-production/scripts'))
CONFIG = Path(os.environ.get('MUSIC_SKILL_CONFIG', 'config.studio.json'))
sys.path.insert(0, str(SKILL))
from musiclib.builder import Song  # noqa: E402
from musiclib import voicing, expression, blocks  # noqa: E402
from musiclib.builder import pitch_of  # noqa: E402
from musiclib.harmony import parse  # noqa: E402

# 22 bars of 3/4 at 72 BPM are 55 s; the last chord rings to one minute.
song = Song('Long Exposure', bars=22, tempo=72.0, meter=(3, 4), tail_seconds=5, performance={'version': 2},
            characters='auto', config=CONFIG)

song.section('opening', 4, intent='the piano figure alone, single high notes far apart')
song.section('theme', 8, intent='the piano sings a short-long theme; violas and cellos come in under it')
song.section('widening', 8, intent='the theme an octave wider, violins answering, up to the high point')
song.section('close', 2, intent='home on E, the theme as it began')

CH = {1: 'E', 2: 'E', 3: 'Amaj7', 4: 'Amaj7',
      5: 'E', 6: 'B/D#', 7: 'C#m7', 8: 'C#m7/B', 9: 'Amaj7', 10: 'E/G#', 11: 'F#m7', 12: ('Bsus4', 'B'),
      13: 'C#m7', 14: 'G#m7/B', 15: 'Amaj7', 16: 'E/G#', 17: 'F#m7', 18: 'Amaj7', 19: 'Am6', 20: ('Bsus4', 'B'),
      21: 'E', 22: 'E'}
for bar, c in CH.items():
    if isinstance(c, tuple):
        song.harmony(bar, 1, c[0])
        song.harmony(bar, 3, c[1])
    else:
        song.harmony(bar, 1, c)

piano = song.part('piano', 'melody', 'vcsl 0:0', mix={'level_dbfs': -17, 'pan': 0.05})
left = song.part('piano_left', 'harmony', 'vcsl 0:0', mix={'level_dbfs': -23, 'pan': -0.05})
violins = song.part('violins', 'melody', 'vsco_strings 0:40', mix={'level_dbfs': -23, 'pan': -0.35})
violas = song.part('violas', 'harmony', 'vsco_strings 0:41', mix={'level_dbfs': -26, 'pan': 0.15})
cellos = song.part('cellos', 'bass', 'vsco_strings 0:42', mix={'level_dbfs': -22, 'pan': 0.3})

# Opening: single notes over the figure, each left to ring, like the first stars.
STARS = [(2, 2, 'B5', 2, 60), (3, 3, 'G#5', 1, 56), (4, 2, 'E5', 2, 60)]
# The theme: one short note, one long one a step or a leap above.  It ends as it began.
THEME = [
    (5, 1, 'G#4', 1, 58), (5, 2, 'B4', 2, 66), (6, 1, 'F#4', 1, 58), (6, 2, 'B4', 2, 64),
    (7, 1, 'G#4', 1, 60), (7, 2, 'E5', 2, 70), (8, 1, 'D#5', 1, 64), (8, 2, 'C#5', 2, 62),
    (9, 1, 'C#5', 1, 62), (9, 2, 'E5', 2, 70), (10, 1, 'B4', 1, 60), (10, 2, 'G#4', 2, 60),
    (11, 1, 'A4', 1, 60), (11, 2, 'C#5', 1, 64), (11, 3, 'E5', 1, 68), (12, 1, 'E5', 2, 68), (12, 3, 'D#5', 1, 62),
    (13, 1, 'E5', 1, 68), (13, 2, 'G#5', 2, 76), (14, 1, 'D#5', 1, 68), (14, 2, 'G#5', 2, 74),
    (15, 1, 'E5', 1, 70), (15, 2, 'A5', 2, 78), (16, 1, 'G#5', 1, 74), (16, 2, 'E5', 1, 70), (16, 3, 'B4', 1, 66),
    (17, 1, 'A5', 1, 76), (17, 2, 'C#6', 2, 84), (18, 1, 'B5', 1, 82), (18, 2, 'E6', 2, 92),
    (19, 1, 'C6', 1.5, 80), (19, 2.5, 'B5', 0.5, 70), (19, 3, 'A5', 1, 70), (20, 1, 'F#5', 1, 68), (20, 2, 'E5', 1, 64), (20, 3, 'D#5', 1, 60),
    (21, 1, 'G#4', 1, 62), (21, 2, 'B4', 5, 70),
]
for bar, beat, p, b, v in STARS + THEME:
    piano.note(bar, beat, p, b, velocity=v)

# Violins: a held light over bars 9-12, then an answer that moves while the piano's long notes ring.
ANSWER = [
    (9, 1, 'G#5', 3, 46), (10, 1, 'F#5', 1, 46), (10, 2, 'E5', 2, 48), (11, 1, 'E5', 3, 48), (12, 1, 'F#5', 3, 50),
    (13, 1, 'E5', 2, 56), (13, 3, 'D#5', 1, 54), (14, 1, 'D#5', 2, 56), (14, 3, 'C#5', 1, 54),
    (15, 1, 'C#5', 2, 58), (15, 3, 'D#5', 1, 58), (16, 1, 'E5', 2, 62), (16, 3, 'G#5', 1, 64),
    (17, 1, 'F#5', 2, 68), (17, 3, 'G#5', 1, 72), (18, 1, 'A5', 2, 80), (18, 3, 'G#5', 1, 74),
    (19, 1, 'F#5', 3, 66), (20, 1, 'B5', 3, 46), (21, 1, 'B5', 6, 32),
]
for bar, beat, p, b, v in ANSWER:
    violins.note(bar, beat, p, b, velocity=v)

# Left hand: a slow walk in eighths, root, fifth, then the chord's upper notes and back; open below, thirds high.
changes = song.changes()
def bass_of(sym):
    info = parse(sym)
    return info['bass'] if info.get('bass') is not None else info['root']
for bar, beat, sym, b in changes:
    if bar >= 21:
        continue
    pcs = voicing.chord_tones(sym, 4)
    low = 40 + ((bass_of(sym) - 40) % 12)
    tones = [p for p in range(low + 5, low + 25) if p % 12 in pcs]
    walk = [low, next((p for p in tones if p - low in (7, 8)), tones[0])]
    # over a major seventh the figure leaves the root to the bass, so it never rubs against the violas' seventh
    upper = [p for p in tones if p > walk[1] and not ('maj7' in sym and p % 12 == low % 12)][:3]
    figure = walk + upper + [upper[1]]
    if beat == 3:                            # the suspension resolves: two eighths on the new chord
        figure = [upper[0], upper[1]]
    for i in range(int(b * 2)):
        rise = {'opening': -4, 'theme': 0, 'widening': 7}['opening' if bar < 5 else 'theme' if bar < 13 else 'widening']
        left.note(bar, beat + i * 0.5, figure[i], 0.5, velocity=(52 if i == 0 else 42 + 2 * (i in (2, 4))) + rise)
for i, p in enumerate(['E2', 'B2', 'E3', 'G#3', 'B3']):   # the last chord, opened slowly from the bottom
    left.note(21, 1 + i * 0.5, p, 6 - i * 0.5, velocity=44 - i)

# Violas: three held voices that move as little as they can, under the theme.
VIOLAS = []
ceilings = []
for bar, beat, sym, b in changes:
    top = [pitch_of(p) for (br, _, p, _, _) in THEME if br == bar]
    ceilings.append(min(min(top) - 1, 69) if top else 69)
voiced = voicing.voice_lead([c[2] for c in changes], voices=3, low=52, high=70, ceilings=ceilings,
                            playable=violas.playable, relax=True)
held = {}                                    # a voice that keeps its note is held over the change, not struck again
for (bar, beat, sym, b), v in zip(changes, voiced):
    if bar < 5 or bar == 22:
        continue
    b = 6 if bar == 21 else b
    new = {}
    for p in v:
        if p in held and bar not in (13, 21):
            new[p] = held[p]
            new[p][3] += b
        else:
            new[p] = [bar, beat, p, b, 44 if bar < 13 else 58 if bar < 19 else 40]
            VIOLAS.append(new[p])
    held = new
for bar, beat, p, b, v in VIOLAS:
    violas.note(bar, beat, p, b, velocity=v)

# Cellos: the bass, one long note a bar, from the theme on; an octave below in the widening.
for bar, beat, sym, b in changes:
    if bar < 5 or bar == 22 or beat == 3:
        continue
    pitch = 40 + ((bass_of(sym) - 40) % 12)
    cellos.note(bar, beat, pitch, 6 if bar == 21 else 3, velocity=50 if bar < 13 else 64 if bar < 19 else 44)
    if 13 <= bar < 21 and pitch - 12 >= 36:
        cellos.note(bar, beat, pitch - 12, 3, velocity=54)

song.project['style'] = 'orchestral/cinematic'
song.project['mix']['c80_db'] = 1
song.project['clock']['rubato'] = {'final_ratio': 0.94, 'final_beats': 3, 'phrase_ratio': 0.98, 'phrase_beats': 1, 'q': 2}
_assoc = json.loads((HERE / 'association.json').read_text())
song.project['association'] = {
    'source': _assoc['source'], 'seed': _assoc['seed'], 'words': _assoc['words'],
    'whole': ('A slow stroll up a hill after dark: a cricket sings from its burrow, a mushroom stands open like a parasol, '
              'a bagel goes round for supper. A cufflink of light turns up when you squint, then another. Chin up, cold '
              'cheek, the camera in its cage on rubbery feet, shutter open, and the whole sky slowly turns.'),
    'gives': [
        {'level': 'rhythm', 'what': 'the stroll: a walking figure in eighths, three beats to a bar', 'where': 'piano_left, bars 1-20'},
        {'level': 'form', 'what': 'points of light found one by one, then the whole sky', 'where': 'opening, then widening'},
        {'level': 'harmony', 'what': 'the bass walks down under the theme; one minor subdominant, the cold cheek, before home', 'where': 'bars 5-12 and 19'},
        {'level': 'melody', 'what': 'one short note and one long one, the shutter opening and staying open', 'where': 'piano, bars 5-22'},
    ],
}
song.project['plan'] = {
    'identity': 'a short-long piano theme over a walking left hand, strings opening slowly beneath and above it',
    'high_point': {'section': 'widening', 'means': 'the theme climbs to its highest note, E6 in bar 18, with violins and cellos at their fullest'},
    'sections': [
        {'section': 'opening', 'sounds': ['piano', 'piano_left'], 'leads': 'piano'},
        {'section': 'theme', 'sounds': ['piano', 'piano_left', 'violins', 'violas', 'cellos'], 'leads': 'piano', 'differs': 'the theme enters, with held strings under it'},
        {'section': 'widening', 'sounds': ['piano', 'piano_left', 'violins', 'violas', 'cellos'], 'leads': 'piano', 'register': {'piano': 'higher'}, 'dynamics': 'louder', 'differs': 'the theme higher, the violins answer it'},
        {'section': 'close', 'sounds': ['piano', 'piano_left', 'violins', 'violas', 'cellos'], 'leads': 'piano'},
    ],
}
expression.apply(song.project, seed=blocks.seed('Long Exposure'), drift='time')

if (HERE / 'decisions.md').is_file():
    song.decisions_from('decisions.md')
song.save(HERE / 'song.json')
