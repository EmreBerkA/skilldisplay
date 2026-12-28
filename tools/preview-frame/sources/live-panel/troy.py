"""The last night of Troy as a control room. Writes config.json for the skill's own page and renderer.  python troy.py out/config.json"""
import json, math, sys
B = 1.12                                                           # one beat of the night, seconds
night = [("sea", "Greek ships: gone", "ok"), ("beach", "1 horse left behind, wood", "ok"), ("gate", "gate opened for horse", "ok"), ("square", "horse delivered, no sender", "ok"),
         ("guards", "party, 400 jars of wine", "ok"), ("guards", "guards: 212 asleep", "ok"), ("horse", "knocking, from inside", "??"), ("horse", "30 men, 1 ladder", "!!"), ("gate", "gate opened from inside", "!!"), ("sea", "Greek ships: back", "!!")]
quiet = [("walls", "walls: holding", "ok"), ("sea", "Greek ships: 1,000", "ok"), ("gate", "gate: shut", "ok"), ("walls", "walls: holding", "ok"), ("sea", "Greek ships: 1,000", "ok"), ("guards", "guards: 212 awake", "ok"), ("walls", "walls: holding", "ok"), ("sea", "Greek ships: 1,000", "ok"), ("gate", "gate: shut", "ok"), ("walls", "walls: holding", "ok"), ("sea", "Greek ships: 1,000", "ok"), ("guards", "guards: 212 awake", "ok")]
def cyc(vals, period=B, **k): return dict(type="cycle", values=vals, period=period, t0=0, **k)
def track(*spans):                                                 # (beat, text), ... -> one value per beat
    o, cur = [], None; s = dict(spans)
    for i in range(22): cur = s.get(i, cur); o.append(cur)
    return o
M = {"night": cyc([dict(t=str(i), who=w, m=m, g=g) for i, (w, m, g) in enumerate(night+quiet)], log={"who": "", "c": "fg"}),
     "x": cyc([str(i) for i in range(64)], B/6),
     "status": cyc(track((0, "ALL CLEAR"), (8, "GATE OPEN"), (9, "OFFLINE"))),
     "walls": cyc(track((0, "holding, 10 years"),)), "gate": cyc(track((0, "shut"), (2, "open for 1 horse"), (3, "shut"), (8, "open"))),
     "guards": cyc(track((0, "212 awake"), (4, "212 at the party"), (5, "212 asleep"))), "sea": cyc(track((0, "0 ships"), (9, "1,000 ships")))}
at = lambda *b: {"var": "night", "in": [str(i) for i in b]}; on = lambda a, b=64: {"var": "x", "in": [str(i) for i in range(round(a*5), round(b*5) if b < 13 else 64)]}
E = []
def text(x, y, runs, size=28, align="left", w=None, **k): E.append(dict(type="text", x=x, y=y, runs=runs, size=size, align=align, **({"w": w} if w else {}), **k))
def path(pts, c="bz", width=3, op=1, when=None, then=None, dash=None, flow=None, arrow=False, r=0):
    e = dict(type="path", points=[[round(x, 1), round(y, 1)] for x, y in pts], color=c, width=width, opacity=op, arrow=arrow, r=r)
    if when: e["when"], e["then"] = when, then
    if dash: e["dash"] = dash
    if flow: e["flow"] = flow
    E.append(e)
# ---- head
text(64, 84, [{"t": "TROY", "c": "fg", "b": 1}], 84); text(300, 63, [{"t": "night watch"}], 30, c="dim", lh=34); text(300, 106, [{"t": "siege, day 3,652"}], 30, c="dim", lh=34)
text(744, 84, [{"v": "clock", "c": "bz"}], 58)
RED = dict(c="rd"); text(960, 84, [{"t": "● ", "c": "gn", "when": at(8, 9, 10, 11), "then": RED}, {"v": "status", "c": "gn", "b": 1, "when": at(8, 9, 10, 11), "then": RED}], 58, "right", 896)
path([(64, 146), (1856, 146)], "line", 2)
# ---- the four watches
def watch(y, name, var, bad):
    E.append(dict(type="box", x=64, y=y, w=470, h=150, color="edge", fill="pan", sides="solid", radius=4, border=2, when=at(*bad), then=dict(color="rd", glow="rd"), lines=[]))
    text(94, y+44, [{"t": name, "c": "dim"}], 26, inside=True); text(464, y+44, [{"t": "●", "c": "gn", "when": at(*bad), "then": RED}], 30, "right", 40, inside=True)
    text(94, y+102, [{"v": var, "c": "fg", "b": 1, "when": at(*bad), "then": RED}], 38, inside=True)
watch(196, "WALLS", "walls", ()  or (99,)); watch(376, "GATE", "gate", (8, 9, 10, 11)); watch(556, "GUARDS", "guards", (8, 9, 10, 11)); watch(736, "ENEMY AT SEA", "sea", (9, 10, 11))
# ---- the horse
HX, HY, K = 596, 196, 1.06; P = lambda *q: [(HX+x*K, HY+y*K) for x, y in q]; IN = on(3.6); H = dict(when=IN, then=dict(color="bz", opacity=1)); dim = dict(c="edge", op=.9)
circ = lambda x, y, r, n=22: P(*[(x+r*math.cos(2*math.pi*i/n), y+r*math.sin(2*math.pi*i/n)) for i in range(n+1)])
XR = on(7.2)
def h(pts, w=4, c2="bz", **k): path(pts, "edge", w, .95, when=IN, then=dict(color=c2, width=w, opacity=1), **k)
h(P((96, 330), (112, 272), (170, 236), (392, 228), (418, 196), (436, 120), (470, 66), (478, 30), (496, 62), (560, 112), (590, 150), (580, 176), (548, 182), (516, 170), (506, 214), (500, 300), (484, 380), (440, 430), (150, 430), (108, 398), (96, 330)), 5)
h(P((130, 420), (118, 590), (172, 590), (196, 430)), 5); h(P((400, 430), (418, 590), (472, 590), (472, 398)), 5)                          # legs
h(P((96, 320), (58, 356), (44, 420), (50, 492), (70, 500), (76, 420), (98, 372)), 4)                                           # tail
h(P((36, 590), (548, 590), (548, 622), (36, 622), (36, 590)), 5)
for x in (112, 472): h(circ(x, 640, 40), 6); h(circ(x, 640, 9, 10), 5)
for a, b in (((416, 200), (392, 172)), ((426, 160), (400, 134)), ((440, 118), (414, 92)), ((458, 82), (432, 58))): h(P(a, b), 5)              # mane
h(circ(520, 112, 6, 10), 5); h(P((566, 164), (586, 160)), 3)
for y in (282, 332, 382): path(P((104, y), (498, y)), "edge", 2, .5, when=IN, then=dict(color="bz", width=2, opacity=.30))                       # planks
for x, y0, y1 in ((190, 236, 282), (330, 231, 282), (250, 282, 332), (400, 282, 332), (170, 332, 382), (320, 332, 382), (452, 332, 382), (232, 382, 430), (384, 382, 430)): path(P((x, y0), (x, y1)), "edge", 2, .5, when=IN, then=dict(color="bz", width=2, opacity=.30))
for y in (470, 530): path(P((126-(y-430)*.05, y), (184-(y-430)*.12, y+8)), "edge", 2, .5, when=IN, then=dict(color="bz", width=2, opacity=.45)); path(P((407+(y-430)*.1, y), (472, y+8)), "edge", 2, .5, when=IN, then=dict(color="bz", width=2, opacity=.45))
for x in (112, 472):
    for i in range(6): a_ = math.pi*i/3+.3; path(P((x+12*math.cos(a_), 640+12*math.sin(a_)), (x+36*math.cos(a_), 640+36*math.sin(a_))), "edge", 3, .8, when=IN, then=dict(color="bz", width=3, opacity=.8))
path(P((400, 252), (438, 262), (500, 246)), "edge", 3, .7, when=IN, then=dict(color="bz", width=3, opacity=.8))      # a strap round the neck
# thirty men
def man(x, y, w): path(circ(x, y-9, 3, 8), "gh", 8, 0, when=w, then=dict(color="gh", opacity=1)); path(P((x-7, y+13), (x-6, y+8), (x, y+6), (x+6, y+8), (x+7, y+13), (x-7, y+13), (x, y+9)), "gh", 8, 0, when=w, then=dict(color="gh", opacity=1))
k = 0
for r, y in enumerate((264, 315, 366, 409)):
    n = (7, 8, 8, 7)[r]
    for i in range(n): x = 138+(i+(.5 if n == 7 else 0))*45; first = (r, i) in ((1, 4), (2, 3)); man(x, y, on(7.2 if first else 8.4+.2*((k*7) % 5), 9.8+.06*((k*11) % 30))); k += 1
path(P((262, 432), (262, 588)), "gh", 4, 0, when=on(8.6), then=dict(color="gh", opacity=1)); path(P((300, 432), (300, 588)), "gh", 4, 0, when=on(8.6), then=dict(color="gh", opacity=1))
for y in range(452, 588, 22): path(P((262, y), (300, y)), "gh", 4, 0, when=on(8.6), then=dict(color="gh", opacity=1))
text(596, 968, [{"t": "HORSE  ", "c": "dim"}, {"v": "horse", "c": "fg", "b": 1, "when": at(7, 8, 9, 10, 11), "then": dict(c="gh")}], 32, "center", 620); M["horse"] = cyc(track((0, "none"), (1, "on the beach"), (2, "at the gate"), (3, "in the square"), (6, "knocking"), (7, "30 men inside"), (8, "empty")))
# ---- wires
g = 451; E.append(dict(type="flow", path=[[534, g], [570, g], [570, 838], [632, 838]], period=1.2, offsets=[0, .3, .6, .9], color="bz", when=at(2)))
path([(534, g), (570, g), (570, 838), (632, 838)], "edge", 3, 1, when=at(2, 3), then=dict(color="bz", opacity=1)); path([(894, 838), (552, 838), (552, g+20), (534, g+20)], "rd", 4, 0, when=at(8, 9, 10, 11), then=dict(color="rd", opacity=1))
E.append(dict(type="flow", path=[[894, 838], [552, 838], [552, g+20], [534, g+20]], period=1.0, offsets=[0, .14, .28, .42, .56, .7, .84], color="rd", when=at(8, 9, 10, 11)))
# ---- the log
LX = 1262; E.append(dict(type="log", x=LX, y=196, w=594, rows=11, padTop=26, padBottom=44, padLeft=24, title="LOG", titleX=20, titleW=90, cols=[{"key": "time", "x": 0}, {"key": "m", "x": 134}, {"key": "g", "x": 522}]))
cfg = dict(meta=dict(title="Troy, night watch", lang="en"), canvas=dict(width=1920, height=1080, duration=12.4, fps=30, preroll=0), clock=dict(start="21:00:00", rate=1918),
    theme=dict(preset="terminal-dark", font='"JetBrains Mono",monospace', fontSize=24, lineHeight=58, borderWidth=2, wireWidth=3, packetSize=12, glow=True, colors=dict(bg="#141311", bar="#141311", line="#33302a", line2="#33302a", dots="#2a2722", edge="#4a453b", pan="#1b1a17", dim="#968f80", fg="#efe9db", wh="#efe9db", gn="#8fc27a", bz="#e0a050", gh="#ffd58a", rd="#f0553a")),
    credit=dict(text="After Virgil, Aeneid, Book II. Numbers illustrative.", y=1030, size=24), machines=M, elements=E)
json.dump(cfg, open(sys.argv[1], "w"), indent=1, ensure_ascii=False)
