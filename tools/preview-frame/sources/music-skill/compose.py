"""Northlight: the composition script of the preview piece (written for this preview; run with the Music Skill
installed at its reviewed commit).  It writes song.json beside it.  Set SKILL and CONFIG to this machine's paths."""
import os
import sys
from pathlib import Path

SKILL = Path(os.environ.get('MUSIC_SKILL_SCRIPTS', 'music-skill/skills/music-production/scripts'))
CONFIG = Path(os.environ.get('MUSIC_SKILL_CONFIG', 'config.studio.json'))
sys.path.insert(0, str(SKILL))
from musiclib.builder import Song  # noqa: E402

song = Song('Northlight', bars=14, tempo=76.0, meter=(4, 4), tail_seconds=4, performance={'version': 2}, characters='auto', config=CONFIG)

from musiclib import voicing, expression, blocks  # noqa: E402
from musiclib.builder import pitch_of  # noqa: E402
from musiclib.harmony import parse  # noqa: E402

song.section('intro', 4, intent='the train sets off: piano wheels and harp, the theme only hinted')
song.section('theme', 4, intent='the horn states the theme over strings; the warp chord turns it')
song.section('rise', 4, intent='the theme sequenced up to its high point, violins and bells join')
song.section('close', 2, intent='arrival on D after the minor subdominant')

CH = {1: [(1, 'D')], 2: [(1, 'Bm7')], 3: [(1, 'Gmaj7')], 4: [(1, 'Asus4'), (3, 'A')],
      5: [(1, 'D')], 6: [(1, 'Bm7')], 7: [(1, 'Gmaj7')], 8: [(1, 'Bb'), (3, 'A')],
      9: [(1, 'G')], 10: [(1, 'D/F#')], 11: [(1, 'Em7'), (3, 'A7')], 12: [(1, 'Gm6')], 13: [(1, 'D')]}
for bar, chords in CH.items():
    for beat, sym in chords:
        song.harmony(bar, beat, sym)

melody = song.part('melody', 'melody', 'vsco 0:60', mix={'level_dbfs': -16, 'pan': -0.15})
violins = song.part('violins', 'melody', 'vsco_strings 0:40', mix={'level_dbfs': -20, 'pan': -0.35})
strings = song.part('strings', 'harmony', 'vsco 0:48', mix={'level_dbfs': -24, 'pan': 0.1})
cellos = song.part('cellos', 'bass', 'vsco_strings 0:42', mix={'level_dbfs': -20, 'pan': 0.3})
piano = song.part('piano', 'harmony', 'vcsl 0:0', mix={'level_dbfs': -21, 'pan': 0.0})
harp = song.part('harp', 'texture', 'vcsl 0:46', mix={'level_dbfs': -23, 'pan': 0.45})
bells = song.part('bells', 'texture', 'vsco 0:9', mix={'level_dbfs': -27, 'pan': -0.4})
timpani = song.part('timpani', 'rhythm', 'vcsl 0:47', mix={'level_dbfs': -24, 'pan': 0.0})

# The theme: a falling motif (a third, then two steps) answered by a rise; sequenced a fourth up at the high point.
THEME = [
    (5, 1, 'A4', 1.5, 70), (5, 2.5, 'F#4', 0.5, 64), (5, 3, 'E4', 1, 66), (5, 4, 'D4', 1, 64),
    (6, 1, 'F#4', 1, 68), (6, 2, 'A4', 1, 72), (6, 3, 'D5', 2, 78),
    (7, 1, 'B4', 1.5, 74), (7, 2.5, 'A4', 0.5, 68), (7, 3, 'G4', 1, 68), (7, 4, 'F#4', 1, 66),
    (8, 1, 'F4', 2, 70), (8, 3, 'E4', 2, 66),
    (9, 1, 'D5', 1.5, 84), (9, 2.5, 'B4', 0.5, 76), (9, 3, 'A4', 1, 78), (9, 4, 'G4', 1, 76),
    (10, 1, 'A4', 1, 82), (10, 2, 'D5', 1, 88), (10, 3, 'F#5', 2, 96),
    (11, 1, 'G5', 1.5, 104), (11, 2.5, 'F#5', 0.5, 92), (11, 3, 'E5', 1, 90), (11, 4, 'C#5', 1, 86),
    (12, 1, 'D5', 1.5, 84), (12, 2.5, 'C5', 0.5, 74), (12, 3, 'Bb4', 2, 72),
    (13, 1, 'A4', 7, 70),
]
for bar, beat, p, b, v in THEME:
    melody.note(bar, beat, p, b, velocity=v)
    if bar >= 9:                      # violins double the theme at the high point
        violins.note(bar, beat, p, b, velocity=min(110, v + 4))
# Bars 5-8: the violins hold a high line above the horn, one long note a bar.
for bar, p in [(5, 'F#5'), (6, 'F#5'), (7, 'D5'), (8, 'D5')]:
    violins.note(bar, 1, p, 4, velocity=48)

# Strings: the chords voiced to move as little as possible, under the theme.
changes = song.changes()
syms = [s for _, _, s, _ in changes]
ceil = []
for bar, beat, s, b in changes:
    top = max([pitch_of(p) for (br, bt, p, _, _) in THEME if br == bar] or [79])
    ceil.append(min(top - 3, 74) if bar >= 5 else 72)
voiced = voicing.voice_lead(syms, voices=4, low=55, high=74, ceilings=ceil, playable=strings.playable, relax=True)
for (bar, beat, s, b), v in zip(changes, voiced):
    if bar >= 5:
        strings.chord(bar, beat, v, b, velocity=58 if bar < 9 else 76)

# Cellos: the bass, a whole or half note a chord, entering with the theme.
for bar, beat, s, b in changes:
    if bar < 5:
        continue
    root = parse(s)['bass'] if parse(s).get('bass') is not None else parse(s)['root']
    pitch = 36 + ((root - 36) % 12)
    if pitch < 38:
        pitch += 12
    cellos.note(bar, beat, pitch, b, velocity=64 if bar < 9 else 80)

# Piano: the train's wheels, eighths grouped 3+3+2, on every chord.
for bar, beat, s, b in changes:
    if bar == 13:
        break
    info = parse(s)
    root = info['bass'] if info.get('bass') is not None else info['root']
    pcs = voicing.chord_tones(s, 3)
    low = 38 + ((root - 38) % 12)
    tones = sorted({55 + ((pc - 55) % 12) for pc in pcs})
    figure = [low, low + 7, tones[0] + 12, low, low + 7, tones[1] + 12, low + 12, tones[2] + 12]
    for i in range(int(b * 2)):
        n = figure[i % 8]
        acc = 74 if i % 8 in (0, 3, 6) else 58
        piano.note(bar, beat + i * 0.5, n, 0.5, velocity=acc if bar < 9 else acc + 8)
piano.chord(13, 1, [38, 45, 54, 57, 62, 66], 7, velocity=72)

# Harp: rising sweeps on the chord into each section, and a last one at the close.
def sweep(bar, beat, sym, start, count, step=0.25, vel=70):
    pcs = sorted(set(voicing.chord_tones(sym, 4)))
    p = start
    out = []
    while len(out) < count:
        if p % 12 in pcs:
            out.append(p)
        p += 1
    for i, n in enumerate(out):
        at = beat + i * step
        harp.note(bar, at, n, max(0.25, min(2, 5 - at)) if bar < 13 else 2, velocity=vel + i)
for bar in (1, 3):
    sweep(bar, 1, CH[bar][0][1], 50, 10, vel=58)
sweep(4, 3, 'A', 57, 8, vel=60)
sweep(8, 3, 'A', 57, 8, vel=66)
sweep(9, 1, 'G', 55, 12, step=0.1667, vel=72)
sweep(13, 1, 'D', 50, 10, step=0.1667, vel=70)

# Bells: light points over the high point, echoing the theme's notes.
for bar, beat, p in [(9, 1, 'D6'), (9, 3, 'B5'), (10, 1, 'A5'), (10, 3, 'F#6'), (11, 1, 'G6'), (11, 3, 'E6'),
                     (12, 1, 'D6'), (12, 3, 'Bb5'), (13, 1, 'A5'), (13, 1.5, 'D6'), (13, 2, 'F#6')]:
    bells.note(bar, beat, p, 2, velocity=64)

# Timpani: a roll that swells into the high point, a stroke on it and at the close.
for i in range(16):
    timpani.note(8, 3 + i * 0.125, 'A2', 0.125, velocity=40 + i * 3)
timpani.note(9, 1, 'D2' if False else 'G2', 2, velocity=92)
for i in range(16):
    timpani.note(12, 3 + i * 0.125, 'A2', 0.125, velocity=44 + i * 3)
timpani.note(13, 1, 'D3', 3, velocity=90)

song.project['style'] = 'orchestral/cinematic'
song.project['mix']['c80_db'] = 2
_assoc = __import__('json').load(open(Path(__file__).resolve().parent / 'association.json'))
song.project['association'] = {
    'source': _assoc['source'], 'seed': _assoc['seed'], 'words': _assoc['words'],
    'whole': ('A night train leaves a bungalow by the fjord; a treehouse and a radio antenna slide past while someone '
              'takes a sip of tea and marmalade. The wheels turn like a treadmill and a printer, the aurora hangs '
              'over the hills like a mane, sweeps like a broom, and at the top of the climb the sky warps and does a backflip into the next key.'),
    'gives': [
        {'level': 'form', 'what': 'a journey: setting off, the theme, the climb, arrival', 'where': 'all sections'},
        {'level': 'rhythm', 'what': 'the wheels: piano eighths grouped 3+3+2', 'where': 'piano, bars 1-12'},
        {'level': 'harmony', 'what': 'the warp chord, B-flat before A, and the minor subdominant before the close', 'where': 'bars 8 and 12'},
    ],
}
song.project['plan'] = {
    'identity': 'a falling-then-rising horn theme over a 3+3+2 piano figure, like a night train under the aurora',
    'high_point': {'section': 'rise', 'means': 'the theme a fourth higher, violins doubling, bells and timpani, the highest note G5 in bar 11'},
    'sections': [
        {'section': 'intro', 'sounds': ['piano', 'harp'], 'leads': 'piano'},
        {'section': 'theme', 'sounds': ['melody', 'violins', 'strings', 'cellos', 'piano', 'harp', 'timpani'], 'leads': 'melody', 'differs': 'the theme enters with strings and bass'},
        {'section': 'rise', 'sounds': ['melody', 'violins', 'strings', 'cellos', 'piano', 'harp', 'bells', 'timpani'], 'leads': 'melody', 'register': {'melody': 'higher'}, 'dynamics': 'louder', 'differs': 'sequenced up, violins double, bells join'},
        {'section': 'close', 'sounds': ['melody', 'violins', 'strings', 'cellos', 'piano', 'harp', 'bells', 'timpani'], 'leads': 'melody'},
    ],
}
expression.apply(song.project, seed=blocks.seed('Northlight'), drift='time')

if (Path(__file__).resolve().parent / 'decisions.md').is_file():
    song.decisions_from('decisions.md')
song.save(Path(__file__).resolve().parent / 'song.json')
