#!/usr/bin/env python3
"""Build ringlog.drawio from ringlog.sql with the drawio-skill's own scripts.

    python3 build.py --skill <checkout>/skills/drawio-skill --out out/

Steps (the skill's route for "SQL source -> ER diagram", SKILL.md table):
  1. scripts/sqlerd.py      SQL DDL -> graph JSON (tables, PK/FK columns, FK edges)
  2. style pass (here)      the preset is applied to the graph before layout, as
                            references/autolayout.md asks: group per domain, table
                            sizes for the real row count, no edge labels
  3. scripts/autolayout.py  Graphviz `dot` places tables and groups (LR)
  4. ERD pass (here)        every table becomes draw.io's native ERD table
                            (shape=table / tableRow / cells, references/diagram-types.md),
                            each FK edge is re-anchored from its FK row to the PK row,
                            with waypoints in the corridor between ranks
  5. scripts/validate.py    structure + layout score (0 through-vertex, 0 crossings,
                            0 overlaps is the target)
Nothing from the skill is copied here; its scripts are run from the checkout.
"""
import argparse, json, subprocess, sys, re
import xml.etree.ElementTree as ET
from pathlib import Path
from html import escape

HERE = Path(__file__).resolve().parent

# ---- style preset "fieldbook" (made for this preview) --------------------------
INK = "#22201c"
MUTED = "#7a7268"
PAPER = "#f2ede2"
BODY = "#fbf8f1"
RULE = "#d8cfbe"
GROUPS = {   # group -> (title, header fill)
    "field":   ("FIELD",          "#3a4d3f"),   # moss
    "stock":   ("RING STOCK",     "#33445a"),   # slate
    "birds":   ("BIRDS & CATCHES", "#a9471f"),  # rust: the life of one ring
}
TABLE_GROUP = {
    "sites": "field", "net_lanes": "field", "sessions": "field", "ringers": "field",
    "ring_series": "stock", "rings": "stock",
    "species": "birds", "birds": "birds", "captures": "birds",
    "biometrics": "birds", "recoveries": "birds",
}
HEAD_FONT = "Schibsted Grotesk"
ROW_FONT = "JetBrains Mono"
HEADER_H, ROW_H, KEY_W = 34, 24, 34


def run(cmd):
    print("$", " ".join(str(c) for c in cmd), file=sys.stderr)
    subprocess.run([str(c) for c in cmd], check=True)


def parse_label(label):
    """sqlerd label: 'name\\nPK id: INTEGER\\nFK site_id: INTEGER\\n...'."""
    lines = label.split("\n")
    cols = []
    for ln in lines[1:]:
        key = ""
        m = re.match(r"(PK|FK) (.*)", ln)
        if m:
            key, ln = m.group(1), m.group(2)
        name, _, typ = ln.partition(": ")
        cols.append((key, name, typ))
    return lines[0], cols


def unique_fks(sql_text):
    """(table, column) pairs declared UNIQUE ... REFERENCES -> one-to-one."""
    out, table = set(), None
    for ln in sql_text.splitlines():
        m = re.match(r"\s*CREATE TABLE (\w+)", ln)
        if m:
            table = m.group(1)
            continue
        m = re.match(r"\s*(\w+)\s.*UNIQUE.*REFERENCES", ln)
        if m and table:
            out.add((table, m.group(1)))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--skill", required=True)
    ap.add_argument("--out", default="out")
    ap.add_argument("--groups", action="store_true", help="box each domain in a container")
    ap.add_argument("--reverse", action="store_true", help="referenced tables on the left")
    ap.add_argument("--ranksep", type=float, default=1.35)
    ap.add_argument("--nodesep", type=float, default=0.5)
    a = ap.parse_args()
    scripts = Path(a.skill) / "scripts"
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    sql = HERE / "ringlog.sql"

    # 1. SQL -> graph JSON
    run([sys.executable, scripts / "sqlerd.py", sql, "-o", out / "erd.json", "--direction", "LR"])
    g = json.loads((out / "erd.json").read_text())

    # 2. style pass
    tables = {}
    for n in g["nodes"]:
        name, cols = parse_label(n["label"])
        tables[n["id"]] = cols
        wname = max(len(c[1]) for c in cols)
        wtype = max(len(c[2]) for c in cols)
        width = KEY_W + round(wname * 7.4) + 22 + round(wtype * 6.9) + 12
        width = max(width, round(len(name) * 9.6) + 40)
        n["width"] = int(-(-width // 10) * 10)
        n["height"] = HEADER_H + ROW_H * len(cols) + 6
        n["label"] = name
        if a.groups:
            n["group"] = TABLE_GROUP[n["id"]]
            n["groupLabel"] = GROUPS[n["group"]][0]
        n["style"] = "rounded=0;"
    for e in g["edges"]:
        e["label"] = ""
        if a.reverse:
            e["source"], e["target"] = e["target"], e["source"]
    g["ranksep"] = a.ranksep
    g["nodesep"] = a.nodesep
    (out / "erd.styled.json").write_text(json.dumps(g, indent=1))

    # 3. Graphviz layout
    run([sys.executable, scripts / "autolayout.py", out / "erd.styled.json", "-o", out / "laid.drawio"])

    # 4. native ERD tables + row-anchored edges
    one_to_one = unique_fks(sql.read_text())
    refs = fk_columns(sql.read_text())
    tree = ET.parse(out / "laid.drawio")
    root = tree.getroot()
    model = root.find(".//mxGraphModel")
    model.set("background", PAPER)
    model.set("pageWidth", "1600")
    model.set("pageHeight", "900")
    cells_root = model.find("root")
    cells = list(cells_root)

    # absolute rects
    geo = {}
    parent = {}
    for c in cells:
        gm = c.find("mxGeometry")
        if c.get("vertex") == "1":
            geo[c.get("id")] = [float(gm.get(k)) for k in ("x", "y", "width", "height")]
            parent[c.get("id")] = c.get("parent")

    def absr(cid):
        x, y, w, h = geo[cid]
        p = parent.get(cid)
        while p in geo:
            x += geo[p][0]
            y += geo[p][1]
            p = parent.get(p)
        return x, y, w, h

    edges = [c for c in cells if c.get("edge") == "1"]
    for e in edges:
        cells_root.remove(e)

    group_of_container = {}
    for c in cells:
        cid = c.get("id")
        if c.get("vertex") != "1":
            continue
        if cid.startswith("group_"):
            title = c.get("value")
            key = next(k for k, v in GROUPS.items() if v[0] == title)
            group_of_container[cid] = key
            c.set("style", (
                "rounded=0;whiteSpace=wrap;html=1;fillColor=none;dashed=1;dashPattern=2 4;"
                f"strokeColor={RULE};strokeWidth=1.2;fontColor={GROUPS[key][1]};"
                f"fontFamily={HEAD_FONT};fontSize=11;fontStyle=1;align=left;verticalAlign=top;"
                "spacingLeft=12;spacingTop=6;"))
            continue
        cols = tables[cid]
        key = TABLE_GROUP[cid]
        head = GROUPS[key][1]
        c.set("style", (
            "shape=table;startSize=%d;container=1;collapsible=1;childLayout=tableLayout;"
            "fixedRows=1;rowLines=0;fontStyle=1;align=left;spacingLeft=12;resizeLast=1;"
            "html=1;whiteSpace=wrap;fillColor=%s;swimlaneFillColor=%s;strokeColor=%s;"
            "fontColor=%s;fontFamily=%s;fontSize=15;strokeWidth=1.2;" % (
                HEADER_H, head, BODY, head, PAPER, HEAD_FONT)))
        w = geo[cid][2]
        for i, (k, name, typ) in enumerate(cols):
            rid = f"{cid}__{name}"
            row = ET.SubElement(cells_root, "mxCell", {
                "id": rid, "value": "", "parent": cid, "vertex": "1",
                "style": ("shape=tableRow;horizontal=0;startSize=0;swimlaneHead=0;swimlaneBody=0;"
                          "fillColor=none;collapsible=0;dropTarget=0;points=[[0,0.5],[1,0.5]];"
                          "portConstraint=eastwest;top=0;left=0;right=0;bottom=0;")})
            ET.SubElement(row, "mxGeometry", {"y": str(HEADER_H + 3 + i * ROW_H), "width": str(w),
                                              "height": str(ROW_H), "as": "geometry"})
            base = ("shape=partialRectangle;connectable=0;fillColor=none;top=0;left=0;bottom=0;"
                    "right=0;overflow=hidden;whiteSpace=wrap;html=1;")
            kcol = head if k == "PK" else MUTED
            parts = [
                (k, KEY_W, base + f"fontFamily={ROW_FONT};fontSize=9;fontStyle=1;fontColor={kcol};align=center;"),
                (name, w - KEY_W - round(len(typ) * 6.9) - 14,
                 base + f"fontFamily={ROW_FONT};fontSize=12;fontColor={INK};align=left;"
                 + ("fontStyle=1;" if k == "PK" else "")),
                (typ, round(len(typ) * 6.9) + 14,
                 base + f"fontFamily={ROW_FONT};fontSize=10;fontColor={MUTED};align=right;spacingRight=10;"),
            ]
            x = 0
            for j, (val, cw, st) in enumerate(parts):
                cell = ET.SubElement(cells_root, "mxCell", {
                    "id": f"{rid}__{j}", "value": val, "style": st, "vertex": "1", "parent": rid})
                ET.SubElement(cell, "mxGeometry", {"x": str(x), "width": str(cw), "height": str(ROW_H),
                                                   "as": "geometry"})
                x += cw

    # Re-anchor each FK edge: FK row (exit) -> PK row of the referenced table (entry).
    # Children sit left of their parents (LR ranks), so edges leave the right side
    # and enter the left; the vertical run goes in the corridor between the ranks,
    # one lane per edge, ordered to avoid crossings.
    specs = []
    for e in edges:
        s, t = e.get("source"), e.get("target")
        if (s, t) not in refs:          # --reverse: dot saw parent -> child
            s, t = t, s
        fk = refs[(s, t)]
        sx, sy, sw, sh = absr(s)
        tx, ty, tw, th = absr(t)
        si = [c[1] for c in tables[s]].index(fk)
        ti = [c[1] for c in tables[t]].index("id")
        y1 = sy + HEADER_H + 3 + si * ROW_H + ROW_H / 2
        y2 = ty + HEADER_H + 3 + ti * ROW_H + ROW_H / 2
        right = sx + sw / 2 < tx + tw / 2          # target is right of the source
        x1 = sx + sw if right else sx
        x2 = tx if right else tx + tw
        specs.append(dict(s=s, t=t, fk=fk, x1=x1, y1=y1, x2=x2, y2=y2, right=right))
    # One corridor per pair of neighbouring ranks; inside it every edge gets its
    # own vertical lane. Try every lane order and keep the one with the fewest
    # crossings (then the shortest horizontal runs).
    from itertools import permutations

    def segs(sp, xm):
        return [((sp["x1"], sp["y1"]), (xm, sp["y1"])), ((xm, sp["y1"]), (xm, sp["y2"])),
                ((xm, sp["y2"]), (sp["x2"], sp["y2"]))]

    def cross(a, b):
        (p1, p2), (q1, q2) = a, b
        if (p1[0] == p2[0]) == (q1[0] == q2[0]):
            return False                           # parallel: shared ends are fine
        h, v = (a, b) if p1[1] == p2[1] else (b, a)
        hx0, hx1 = sorted((h[0][0], h[1][0])); vy0, vy1 = sorted((v[0][1], v[1][1]))
        vx, hy = v[0][0], h[0][1]
        return hx0 < vx < hx1 and vy0 < hy < vy1

    # corridors = edges whose horizontal gaps overlap
    groups_ = []
    for sp in sorted(specs, key=lambda sp: min(sp["x1"], sp["x2"])):
        lo, hi = sorted((sp["x1"], sp["x2"]))
        if groups_ and lo < groups_[-1][1]:
            groups_[-1][1] = min(groups_[-1][1], hi)
            groups_[-1][2].append(sp)
        else:
            groups_.append([lo, hi, [sp]])
    for _, _, lst in groups_:
        left = max(min(sp["x1"], sp["x2"]) for sp in lst)
        right_x = min(max(sp["x1"], sp["x2"]) for sp in lst)
        n = len(lst)
        lanes = [round(left + 24 + (right_x - left - 48) * (i + 0.5) / n) for i in range(n)]
        best = None
        for perm in permutations(range(n)):
            xm = {id(lst[k]): lanes[i] for i, k in enumerate(perm)}
            allsegs = [(id(sp), sg) for sp in lst for sg in segs(sp, xm[id(sp)])]
            # also count crossings with edges of other corridors that pass here
            c = sum(cross(a, b) for i, (ia, a) in enumerate(allsegs) for (ib, b) in allsegs[i + 1:] if ia != ib)
            length = sum(abs(xm[id(sp)] - sp["x1"]) for sp in lst)
            if best is None or (c, length) < best[0]:
                best = ((c, length), xm)
        for sp in lst:
            sp["xm"] = best[1][id(sp)]
    for i, sp in enumerate(specs):
        uniq = (sp["s"], sp["fk"]) in one_to_one
        accent = TABLE_GROUP[sp["s"]] == "birds" and TABLE_GROUP[sp["t"]] in ("birds", "stock")
        color = GROUPS["birds"][1] if accent else "#5c564e"
        style = ("edgeStyle=orthogonalEdgeStyle;rounded=1;arcSize=12;orthogonalLoop=1;html=1;"
                 f"strokeColor={color};strokeWidth=1.5;"
                 f"startArrow={'ERmandOne' if uniq else 'ERmany'};startFill=0;startSize=10;"
                 "endArrow=ERmandOne;endFill=0;endSize=10;"
                 f"exitX={1 if sp['right'] else 0};exitY=0.5;exitDx=0;exitDy=0;"
                 f"entryX={0 if sp['right'] else 1};entryY=0.5;entryDx=0;entryDy=0;")
        ec = ET.SubElement(cells_root, "mxCell", {
            "id": f"fk_{sp['s']}_{sp['fk']}", "value": "", "style": style, "edge": "1", "parent": "1",
            "source": f"{sp['s']}__{sp['fk']}", "target": f"{sp['t']}__id"})
        gm = ET.SubElement(ec, "mxGeometry", {"relative": "1", "as": "geometry"})
        arr = ET.SubElement(gm, "Array", {"as": "points"})
        if abs(sp["y1"] - sp["y2"]) > 0.5:
            ET.SubElement(arr, "mxPoint", {"x": str(sp["xm"]), "y": str(sp["y1"])})
            ET.SubElement(arr, "mxPoint", {"x": str(sp["xm"]), "y": str(sp["y2"])})

    # title block on the page (a plain text cell, part of the diagram)
    xs = [absr(c)[0] + absr(c)[2] for c in tables]
    ys = [absr(c)[1] for c in tables]
    title = ET.SubElement(cells_root, "mxCell", {
        "id": "title", "parent": "1", "vertex": "1",
        "value": "Ringlog  ·  Harl Point Observatory",
        "style": (f"text;html=1;align=left;verticalAlign=middle;fontFamily={HEAD_FONT};fontSize=20;"
                  f"fontStyle=1;fontColor={INK};")})
    ET.SubElement(title, "mxGeometry", {"x": "0", "y": str(min(ys) - 96), "width": "520", "height": "30",
                                        "as": "geometry"})
    sub = ET.SubElement(cells_root, "mxCell", {
        "id": "subtitle", "parent": "1", "vertex": "1",
        "value": "ringlog.sql  ·  11 tables  ·  11 foreign keys",
        "style": (f"text;html=1;align=left;verticalAlign=middle;fontFamily={ROW_FONT};fontSize=11;"
                  f"fontColor={MUTED};")})
    ET.SubElement(sub, "mxGeometry", {"x": "0", "y": str(min(ys) - 62), "width": "520", "height": "20",
                                      "as": "geometry"})

    # legend: the three header colours, in the empty lower-right corner
    lx = max(absr(c)[0] for c in tables)
    ly = max(absr(c)[1] + absr(c)[3] for c in tables) - 3 * 26
    for i, key in enumerate(("field", "stock", "birds")):
        sw_ = ET.SubElement(cells_root, "mxCell", {
            "id": f"legend_{key}", "value": "", "parent": "1", "vertex": "1",
            "style": f"rounded=0;whiteSpace=wrap;html=1;fillColor={GROUPS[key][1]};strokeColor=none;"})
        ET.SubElement(sw_, "mxGeometry", {"x": str(lx), "y": str(ly + i * 26 + 5), "width": "14",
                                          "height": "14", "as": "geometry"})
        tx_ = ET.SubElement(cells_root, "mxCell", {
            "id": f"legend_{key}_label", "value": GROUPS[key][0].lower(), "parent": "1", "vertex": "1",
            "style": (f"text;html=1;align=left;verticalAlign=middle;fontFamily={ROW_FONT};fontSize=11;"
                      f"fontColor={MUTED};spacingLeft=0;")})
        ET.SubElement(tx_, "mxGeometry", {"x": str(lx + 24), "y": str(ly + i * 26), "width": "160",
                                          "height": "24", "as": "geometry"})

    # keep everything in the positive quadrant (validate.py W-POSITION)
    dy = 96 - min(ys)
    for c in cells_root:
        gm = c.find("mxGeometry")
        if gm is None:
            continue
        if c.get("vertex") == "1" and c.get("parent") == "1":
            gm.set("y", str(float(gm.get("y", 0)) + dy))
        for pt in gm.iter("mxPoint"):
            pt.set("y", str(float(pt.get("y")) + dy))

    ET.indent(root, space="  ")
    tree.write(out / "ringlog.drawio", encoding="unicode")
    print("wrote", out / "ringlog.drawio", file=sys.stderr)

    # 5. validate
    run([sys.executable, scripts / "validate.py", out / "ringlog.drawio", "--score"])


def fk_columns(sql_text):
    """{(table, referenced table): fk column} from the DDL."""
    out, table = {}, None
    for ln in sql_text.splitlines():
        m = re.match(r"\s*CREATE TABLE (\w+)", ln)
        if m:
            table = m.group(1)
            continue
        m = re.match(r"\s*(\w+)\s.*REFERENCES (\w+)\(", ln)
        if m and table:
            out[(table, m.group(2))] = m.group(1)
    return out


if __name__ == "__main__":
    main()
