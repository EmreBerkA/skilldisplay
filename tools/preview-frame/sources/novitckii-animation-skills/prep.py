"""Fill the skill's templates the way its own kit/anim.py does, with pinned npm copies of three.js and GSAP. python prep.py SKILL_REPO NODE_MODULES"""
import json, os, shutil, sys
from pathlib import Path
R, N = Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve(); sys.path.insert(0, str(R / 'kit')); import anim
(anim.KIT / 'vendor').mkdir(exist_ok=True); shutil.copy(N / 'gsap/dist/gsap.min.js', anim.KIT / 'vendor/gsap.min.js'); (anim.KIT / 'node_modules').mkdir(exist_ok=True); t = anim.KIT / 'node_modules/three'; t.exists() or os.symlink(N / 'three', t)
D = {'graph': {'label': '', 'values': None, 'labels': [], 'final': None, 'prefix': '', 'suffix': '', 'decimals': 0, 'dark': False}, 'map-route': {'places': [''] * 5, 'unit': 'km', 'accent': '#2f7cf6', 'seed': 7}}
H = Path('.').resolve(); src = (R / 'skills/ps2/template.html').read_text(); head = src[:src.index('\n', src.index('END OF THE STYLE KIT')) + 1]
(H / 'parking.html').write_text(head + (H / 'parking.scene.js').read_text() + '</script>\n</div>\n</body></html>\n')
anim.prepare(H / 'parking.html', {}, 11.0, H / 'work/game', True)
for n, k in (('graph', 'graph'), ('map', 'map-route')): anim.prepare(R / f'skills/{k}/template.html', {**D[k], **json.loads((H / f'{n}.json').read_text())}, 4.0, H / f'work/{n}', k != 'graph')
