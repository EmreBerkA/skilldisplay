#!/usr/bin/env python3
"""Build sorrel-33.html: an exploded axonometric of the Sorrel 33 turntable.

Made with the Diagram Design skill (cathrynlavery/diagram-design). The geometry
comes from the skill repository's own projection helpers (scripts/axonometry.py
and scripts/build-exploded-examples.py), and the page starts from the skill's
assets/template-motion.html so its motion controller stays verbatim. Pass the
path of a checkout of that repository at the reviewed commit:

    python3 build.py /path/to/diagram-design out/sorrel-33.html
"""

from __future__ import annotations

import importlib.util
import math
import re
import sys
from pathlib import Path

REPO = Path(sys.argv[1]).resolve()
OUT = Path(sys.argv[2])
sys.path.insert(0, str(REPO / "scripts"))
spec = importlib.util.spec_from_file_location("bx", REPO / "scripts/build-exploded-examples.py")
bx = importlib.util.module_from_spec(spec)
sys.modules["bx"] = bx
spec.loader.exec_module(bx)
from axonometry import L, M, Proj, Rect, f, outline, point, prism, solid, finish, styles, walk  # noqa: E402

# ---------------------------------------------------------------- skin (Custom tokens, style-guide.md)

INK, ACC = "236,231,223", "217,138,78"
SK = dict(
    paper="#161514", ink="#ece7df", muted="#aaa398", soft="#8f897f", accent="#d98a4e",
    ink_rgb=INK, acc_rgb=ACC, base="#23211f", rule=f"rgba({INK},0.12)",
    shade=(f"rgba({INK},0.10)", None, "rgba(22,21,20,0.45)"),
    focal=(f"rgba({ACC},0.18)", None, "rgba(22,21,20,0.45)"),
    cavity="rgba(22,21,20,0.55)", floor="rgba(22,21,20,0.25)", well="rgba(22,21,20,0.40)",
    screen="#0e0d0c", island="#161514", chip_top="#8f897f", chip_side="#161514",
    sil="#ece7df", inner=f"rgba({INK},0.45)", trace=f"rgba({INK},0.30)",
    lead=f"rgba({INK},0.40)", lead_acc=f"rgba({ACC},0.60)", inner_acc=f"rgba({ACC},0.70)",
    lens="#0e0d0c", lens_ring=f"rgba({INK},0.35)",
)

# ---------------------------------------------------------------- model (units: px on the 4px grid)

W, D = 180, 236                  # plinth footprint. Front is the x = W face (lower right on screen),
                                 # so the user's right is +y and the back is x = 0
PT = 28                          # plinth thickness
CX, CY = 88, 92                  # platter centre
PR = 80                          # platter radius
RR = 72                          # record radius (12 inch, scaled)
PLATTER = Rect(CX - PR, CY - PR, CX + PR, CY + PR, PR)
RECORD = Rect(CX - RR, CY - RR, CX + RR, CY + RR, RR)
ARM_Y = 206                      # tonearm axis: back right, the arm parked toward the front
PULLEY = (156, 18)               # motor pulley: front left, so the belt runs across the screen

def disc(c, r):
    return Rect(c[0] - r, c[1] - r, c[0] + r, c[1] + r, r)


def mini(P, rect, z0, z1, top=None, sw=0.8, tones=None, stroke=None):
    tones = tones or SK["shade"]
    pr = prism(P, rect, z0, z1)
    out = [f'<path d="{pr["sil"]}" fill="{SK["base"]}"/>']
    for path, tone in zip((pr["top"], pr["left"], pr["right"]), tones):
        if tone:
            out.append(f'<path d="{path}" fill="{tone}"/>')
    if top:
        out.append(f'<path d="{pr["top"]}" fill="{top}"/>')
    out += [f'<path d="{pr["edge"]}" fill="none" stroke="{SK["inner"]}" stroke-width="0.5"/>',
            f'<path d="{pr["sil"]}" fill="none" stroke="{stroke or SK["sil"]}" stroke-width="{sw}" stroke-linejoin="round"/>']
    return out


def belt(P, c1, r1, c2, r2, z):
    """The two outer tangents between the sub-platter hub and the motor pulley."""
    dx, dy = c2[0] - c1[0], c2[1] - c1[1]
    al, ph = math.atan2(dy, dx), math.acos((r1 - r2) / math.hypot(dx, dy))
    d = []
    for s in (1, -1):
        u = (math.cos(al + s * ph), math.sin(al + s * ph))
        p, q = P.iso(c1[0] + r1 * u[0], c1[1] + r1 * u[1], z), P.iso(c2[0] + r2 * u[0], c2[1] + r2 * u[1], z)
        d.append(f"M {f(p[0])} {f(p[1])} L {f(q[0])} {f(q[1])}")
    return f'<path d="{" ".join(d)}" fill="none" stroke="{SK["ink"]}" stroke-opacity="0.6" stroke-width="0.8"/>'


def plinth_detail(P, r, z):
    """Top face of the plinth: platter well and hub, motor and belt, speed keys, the tonearm."""
    out = [f'<path d="{outline(P, disc((CX, CY), PR + 4), z)}" fill="{SK["cavity"]}" stroke="{SK["inner"]}" stroke-width="0.6"/>']
    out += mini(P, disc(PULLEY, 8), z, z + 6)
    out.append(belt(P, (CX, CY), 36, PULLEY, 8, z + 3))                # belt first: the hub hides its far side
    out += mini(P, disc((CX, CY), 36), z, z + 6)                      # sub-platter on the bearing
    for y in (150, 166):                                              # speed keys, front right: 33, 45
        out += mini(P, Rect(160, y, 172, y + 10, 2), z, z + 3)
    out.append(f'<path d="{outline(P, disc((44, ARM_Y), 18), z)}" fill="none" stroke="{SK["inner"]}" stroke-width="0.6"/>')
    out += mini(P, disc((24, ARM_Y), 7), z + 16, z + 30)              # counterweight, behind the pivot
    out += mini(P, disc((44, ARM_Y), 10), z, z + 22)                  # pillar and pivot
    out += mini(P, disc((120, ARM_Y), 3), z, z + 22)                  # arm rest
    out += mini(P, Rect(30, ARM_Y - 2, 150, ARM_Y + 2, 2), z + 22, z + 26)          # arm tube
    out += mini(P, Rect(146, ARM_Y - 7, 170, ARM_Y + 7, 2), z + 18, z + 24)         # headshell
    return out


def platter_detail(P, r, z):
    """Copper platter: a turned rim, a ring of strobe dots, and the spindle."""
    out = [f'<path d="{outline(P, r.inset(6), z)}" fill="none" stroke="{SK["inner_acc"]}" stroke-width="0.8"/>']
    for i in range(36):
        t = math.radians(i * 10)
        dx, dy = CX + 74 * math.cos(t), CY + 74 * math.sin(t)
        out.append(f'<path d="{outline(P, disc((dx, dy), 1.6), z)}" fill="{SK["accent"]}" fill-opacity="0.75"/>')
    out += mini(P, disc((CX, CY), 3), z, z + 10, stroke=SK["accent"])
    return out


def record_detail(P, r, z):
    """180 g record: run-in groove, track gaps, the label, the centre hole."""
    out = []
    for rad, op in ((RR - 3, 0.55), (64, 0.22), (56, 0.22), (49, 0.22), (41, 0.30)):
        out.append(f'<path d="{outline(P, disc((CX, CY), rad), z)}" fill="none" stroke="{SK["ink"]}" stroke-opacity="{op}" stroke-width="0.6"/>')
    out.append(f'<path d="{outline(P, disc((CX, CY), 28), z)}" fill="{SK["soft"]}"/>')
    out.append(f'<path d="{outline(P, disc((CX, CY), 20), z)}" fill="none" stroke="{SK["paper"]}" stroke-opacity="0.6" stroke-width="0.6"/>')
    out.append(f'<path d="{outline(P, disc((CX, CY), 3.2), z)}" fill="{SK["paper"]}"/>')
    return out


def cover_detail(P, r, z):
    """Dust cover: a smoked panel inset in the top, the hinge strip along the back."""
    out = [f'<path d="{outline(P, r.inset(14), z)}" fill="{SK["screen"]}" fill-opacity="0.55" stroke="{SK["inner"]}" stroke-width="0.6"/>']
    for y in (36, 176):                                               # hinges along the back
        out.append(f'<path d="{outline(P, Rect(5, y, 9, y + 24, 1), z)}" fill="{SK["chip_top"]}"/>')
    return out


DETAIL = {"plinth": plinth_detail, "platter": platter_detail, "record": record_detail, "cover": cover_detail}


def draw_part(P, p, sk, focal, uid):
    tones, stroke, inner = styles(SK, focal)
    pr, out = solid(P, p.rect, p.z, p.z + p.t, SK, tones, stroke, inner)
    out += finish(pr, stroke, inner)
    out += DETAIL[p.kind](P, p.rect, p.z + p.t)
    return pr, out


bx.draw_part = draw_part        # the skill's builder calls this for every part


def parts():
    P = bx.Part
    return [P("plinth", "Plinth", "walnut, 9 in tonearm", Rect(0, 0, W, D, 8), t=PT, kind="plinth", closed_z=0),
            P("platter", "Platter", "cast copper, 4.2 kg", PLATTER, t=12, kind="platter", closed_z=PT),
            P("record", "Record", "12 in, 180 g", RECORD, t=4, kind="record", closed_z=PT + 12),
            P("cover", "Dust cover", "smoked acrylic", Rect(0, 0, W, D, 8), t=36, kind="cover", closed_z=PT)]


# ---------------------------------------------------------------- the slide (slide-16x9: 1280 x 720)

FIG = bx.Figure(slug="sorrel-33", title="Sorrel 33",
                desc="Exploded view of the Sorrel 33 turntable: the walnut plinth with its tonearm, the copper platter, a record and the dust cover, with the platter as the focal part.",
                parts=parts(), focus="platter")


_skill_label = bx.label


def label(sk, part, anchor, col_x, focal, motion):
    """The skill's label at the presentation ramp (slide-16x9): name 16, sublabel 12 instead of 10."""
    s = _skill_label(sk, part, anchor, col_x, focal, motion)
    return s.replace('font-size="10"', 'font-size="12"').replace(f'y="{f(anchor[1] + 15)}"', f'y="{f(anchor[1] + 17)}"')


bx.label = label
bx.SKINS["sorrel"] = SK


def build():
    return bx.build_svg(FIG, "sorrel", True, FIG.slug)


CSS = """
    :root { --color-paper:#161514; --color-ink:#ece7df; --color-muted:#aaa398; --color-soft:#8f897f; --color-accent:#d98a4e; --color-rule:rgba(236,231,223,0.12); }
    body { padding: 0; display: block; }
    [data-motion-root] { width: 1280px; max-width: none; margin: 0 auto; }
    .slide { position: relative; width: 1280px; height: 720px; overflow: hidden; background: var(--color-paper); }
    .slide-head { position: absolute; z-index: 1; left: 72px; top: 64px; width: 340px; }
    .slide .eyebrow { margin: 0 0 18px; font: 500 12px/1.4 var(--font-mono); letter-spacing: .18em; color: var(--color-muted); }
    .slide h1 { margin: 0; font: 400 88px/0.92 var(--font-serif); letter-spacing: -0.02em; }
    .slide .dek { margin: 18px 0 0; font: italic 400 28px/1.15 var(--font-serif); color: var(--color-muted); }
    .slide .facts { position: absolute; z-index: 1; left: 72px; bottom: 64px; margin: 0; padding: 14px 0 0; border-top: 1px solid var(--color-rule); width: 300px;
                    font: 400 12px/1.9 var(--font-mono); letter-spacing: .08em; color: var(--color-muted); list-style: none; }
    .slide .facts b { color: var(--color-ink); font-weight: 500; }
    .slide .diagram-container { position: absolute; top: 0; right: 0; width: auto; overflow: visible; }
    .slide svg { width: VBWpx; min-width: VBWpx; }
    [data-motion-controls] { width: 1280px; padding: 16px 72px 24px; }
""" + bx.MOTION_CSS


def page(body, vh, steps):
    src = (REPO / "skills/diagram-design/assets/template-motion.html").read_text(encoding="utf-8")
    src = src.replace("<title>Motion diagram template</title>", "<title>Sorrel 33 · exploded view</title>", 1)
    src = src.replace("--motion-step: 480ms;", "--motion-step: 600ms;", 1)
    src = src.replace("--motion-hold: 720ms;", "--motion-hold: 1000ms;", 1)
    src = src.replace("--motion-total: 3600ms;", f"--motion-total: {steps * 1000}ms;", 1)
    src = src.replace("min-width: 960px;", "min-width: 1000px;", 1)
    src = src.replace("  </style>", CSS.replace("VBW", "1000") + "  </style>", 1)
    start = src.index("  <!-- Replace template-motion")
    end = src.index("    <div data-motion-controls")
    main = (f'  <main data-motion-root data-motion-mode="reveal" data-step-count="{steps}" data-step-current="{steps}" data-frame="static" data-static-frame="complete">\n'
            f'    <div class="slide">\n'
            f'      <div class="slide-head">\n'
            f'        <p class="eyebrow">Exploded axonometric</p>\n'
            f'        <h1>Sorrel 33</h1>\n'
            f'        <p class="dek">Belt-drive turntable,<br>taken apart</p>\n'
            f'      </div>\n'
            f'      <ul class="facts"><li><b>33⅓ / 45</b> rpm</li><li><b>9 in</b> tonearm</li><li><b>11.4 kg</b> assembled</li></ul>\n'
            f'      <div class="diagram-container">\n'
            f'        <svg viewBox="0 0 1000 {vh}" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="sorrel-33-title sorrel-33-desc">\n'
            f'          <title id="sorrel-33-title">Sorrel 33</title>\n'
            f'          <desc id="sorrel-33-desc">{FIG.desc}</desc>\n'
            f'          {body}\n'
            f'        </svg>\n'
            f'      </div>\n'
            f'    </div>\n\n')
    src = src[:start] + main + src[end:]
    src = re.sub(r'Step <span data-motion-step-label>\d+</span> of \d+',
                 f'Step <span data-motion-step-label>{steps}</span> of {steps}', src, count=1)
    src = src.replace("The complete final diagram is shown above.", "The complete exploded diagram is shown above.", 1)
    return src


if __name__ == "__main__":
    body, vh, steps = build()
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(page(body, vh, steps), encoding="utf-8")
    print(f"wrote {OUT} viewBox 1000x{vh}, {steps} steps")
