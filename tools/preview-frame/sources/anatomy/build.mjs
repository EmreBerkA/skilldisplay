// Fig 1 · Lavender still and Florentine flask.
// Built with the Anatomy kit (wheresryan22/anatomy). Pass the skill's folder in ANATOMY.
//   ANATOMY=/path/to/anatomy node build.mjs [--audit]
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as M from "./model.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const KIT = resolve(process.env.ANATOMY ?? join(HERE, "../anatomy"));
const load = (path) => import(pathToFileURL(join(KIT, path)).href);
const k = await load("kit/iso-kit.mjs");
const G = await load("kit/lathe.mjs");
const { tubePieces, tubeSvg } = await load("kit/tube.mjs");
const A = await load("kit/audit.mjs");
const { glCamera } = await load("kit/gl.mjs");
const { kitScript, glScript } = await load("scripts/inline-kit.mjs");

const DEG = Math.PI / 180;
const W = 1600;
const H = 836;
const AZIMUTH = 64;
const ELEVATION = 27;

// ---------- world plan (1 unit = 5 mm) ----------
const DECK = { x: -206, y: -62, w: 352, d: 128, r: 6 };
const DECK_H = 9;
const FOOT_H = 6;

const FB = { x: -172, y: -44, w: 100, d: 88, r: 3 }; // firebox
const FB_H = 72;
const FACE_Y = FB.y + FB.d; // the door face, y = 44
const OPEN = { x0: -150, x1: -106, z0: 12, z1: 46 }; // door opening on that face
const STILL = [-122, 0];
const FLUE = [-160, -32];

const COND = [12, -12]; // worm tub
const COND_R = 24;
const COND_Z0 = 104;
const COND_Z1 = 214;
const LID_Z = 218;

const FLASK_AT = [62, -12];
const FLASK_Z = 34; // flask floor
const RISER = { x: 47, y: -27, w: 30, d: 30, r: 2 };
const JAR_AT = [102, -12];
const JAR_R = 15;
const JAR_Z = 0;

const ROD = [62, -44];

const P = k.fitProjection(
  [...k.boxCorners(DECK, -DECK_H - FOOT_H, 0), [STILL[0], STILL[1], 282], [FLUE[0], FLUE[1], 186], [COND[0], COND[1], 250]],
  W,
  H,
  { pad: 40, azimuth: AZIMUTH, elevation: ELEVATION },
);
const V = G.viewOf(P);
const KS = G.scaleOf(P);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const Dots = (points, style) => k.dotsSvg(points, style);
const FADE = [0.04, 0.42];
const up = (x, y) => G.frameOf([x, y, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
const facing = Math.atan2(V[1], V[0]); // floor angle that looks at the viewer

// ---------- recorder ----------
const R = A.recorder(P, {});
const { nameFor } = R;
const record = R.solid;
function put(at3, svg, { bias = 0, shapes = [], name, route, chunk, layer = "back" } = {}) {
  R.put({ piece: "still", at: at3, bias, svg, shapes, name: name ?? nameFor("item"), route, chunk, layer });
}
function turned(F, profile, style = {}, { extra = "", inner = "", bias = 0, name, owner, rims, before = "", curve } = {}) {
  // curve: { radius(s), slope(s) } for a curved body, so shading, outline and the audit share one analytic surface
  const paths = G.solidOf(profile, F, P, { smooth: curve ? { slope: curve.slope, radius: curve.radius, rows: 6 } : false, ...(rims ? { rims } : {}) });
  const mid = (profile[0][0] + profile[profile.length - 1][0]) / 2;
  const id = nameFor(name ?? "turned");
  const shape = record(A.solid(F, profile, { name: id, owner, radius: curve ? curve.radius : null }));
  put(G.add3(F.o, G.mul3(F.a, mid)), before + S(paths, { tone: "hi", ...style, inner }) + extra, { bias, name: id, shapes: [shape] });
  return shape;
}
function slab(plan, z, h, style = {}, { extra = "", inner = "", bias = 0, steps = 3, bevel = 0.5, name, owner, before = "" } = {}) {
  const id = nameFor(name ?? "slab");
  const shape = record(A.slab(plan, z, h, { name: id, owner }, steps));
  put([plan.x + plan.w / 2, plan.y + plan.d / 2, z + h / 2], before + S(k.slabOf(plan, z, h, P, steps, bevel), { tone: "hi", ...style, inner }) + extra, { bias, name: id, shapes: [shape] });
  return shape;
}
function post(x, y, r, z, h, style = {}, { extra = "", name, owner, bias = 0, steps = 24 } = {}) {
  const id = nameFor(name ?? "post");
  const shape = record(A.cylinder(x, y, r, z, h, { name: id, owner }));
  put([x, y, z + h / 2], S(k.cylinder(x, y, r, z, h, P, steps), { tone: "hi", ...style }) + extra, { bias, name: id, shapes: [shape] });
  return shape;
}
function disc(centre, axis, r, thick, style = {}, { name, owner, extra = "", bias = 0, bolts = 0 } = {}) {
  const F = G.frameAlong(centre, axis);
  const id = nameFor(name ?? "disc");
  const shape = record(A.disc(F, -thick / 2, thick / 2, r, { name: id, owner }));
  let faces = "";
  const towards = G.dot3(F.a, V) > 0 ? thick / 2 : -thick / 2;
  if (bolts && Math.abs(G.dot3(F.a, V)) > 0.12) faces = Dots(G.dotsOf(F, towards, r * 0.72, bolts, P, { all: true }), { size: 0.42, tone: "mid" });
  put(centre, S(G.disc(-thick / 2, thick / 2, r, F, P), { tone: "hi", ...style }) + faces + extra, { bias, name: id, shapes: [shape] });
  return shape;
}
function tubeItems(route, r, { name, tone = "hi", maxLength = 14, spacing, owner, touch, limp = false, gaps = [], caps = true, ends, rims, free, rings, cls = "" } = {}) {
  const id = nameFor(name ?? "tube");
  R.route(id, route, r, { owner: owner ?? id, touch, limp, gaps, ends, rims, free, piece: "still" });
  tubePieces(route, r, P, { maxLength, spacing: spacing ?? Math.max(0.8, Math.min(2.4, r * 0.18)), gaps, caps, rings }).forEach((part, index) => {
    const svg = tubeSvg(part, { tone });
    const c = typeof cls === "function" ? cls(part) : cls;
    put(part.mid, c ? `<g class="${c}">${svg}</g>` : svg, { name: `${id}:${index}`, route: id, chunk: index, shapes: [A.tube(part.points, part.radii)] });
  });
  return id;
}
function pipe(control, r, { bend = 2.6, flanges = [true, true], flangeR = 1.5, name, tone = "hi", limp = false, maxLength = 14, bands = [], cls = "", free } = {}) {
  const line = G.fillet(control, Math.max(r * bend, 3), 12, { P, tube: r });
  const total = G.pathLength(line);
  const collars = [];
  [[0, -1], [total, 1]].forEach(([along, sign], index) => {
    if (!flanges[index]) return;
    const thick = Math.max(0.9, r * 0.55);
    const tangent = G.tangentAlong(line, along);
    collars.push({ centre: G.add3(G.pointAlong(line, along), G.mul3(tangent, (-sign * thick) / 2)), tangent, radius: r * flangeR, thick, gap: sign < 0 ? [0, thick] : [total - thick, total] });
  });
  for (const share of bands) {
    const along = total * share;
    const thick = Math.max(0.8, r * 0.7);
    collars.push({ centre: G.pointAlong(line, along), tangent: G.tangentAlong(line, along), radius: r * 1.2, thick, gap: [along - thick / 2, along + thick / 2], band: true });
  }
  const owner = tubeItems(line, r, { name, tone, limp, maxLength, gaps: collars.map((c) => c.gap), rims: flanges.map((f) => (f ? r * flangeR : r)), cls, free });
  for (const c of collars) disc(c.centre, c.tangent, c.radius, c.thick, { tone: c.band ? "mid" : tone }, { name: `${owner}.${c.band ? "band" : "flange"}`, owner, bolts: !c.band && r > 2.5 ? 6 : 0 });
  line.owner = owner;
  return line;
}

function nozzle(tip, r, name) {
  // an open drip tip: a short tapered sleeve the line ends on
  const F = up(tip[0], tip[1]);
  turned(F, [[tip[2] - 3.2, r * 0.7], [tip[2] - 0.3, r * 0.95], [tip[2], r * 1.25]], { tone: "hi" }, { name });
}
const arc = (F, s, r, opts) => G.arcOf(F, s, r, P, opts);
// a piecewise analytic body: pieces of [s0, s1, r(s), dr/ds]; profile sampled at the joints and every `step`
function body(pieces, step = 1) {
  const find = (s) => pieces.find(([a, z]) => s >= a - 1e-9 && s <= z + 1e-9) ?? (s < pieces[0][0] ? pieces[0] : pieces[pieces.length - 1]);
  const radius = (s) => find(s)[2](s);
  const slope = (s) => find(s)[3](s);
  const profile = [];
  for (const [a, z] of pieces) {
    const n = Math.max(1, Math.ceil((z - a) / step));
    for (let i = profile.length ? 1 : 0; i <= n; i++) { const s = a + ((z - a) * i) / n; profile.push([s, radius(s), 1]); }
  }
  // every joint is C1 (the pieces meet with matching slopes), so only the two ends are hard
  profile[0] = profile[0].slice(0, 2);
  profile[profile.length - 1] = profile[profile.length - 1].slice(0, 2);
  return { profile, curve: { radius, slope } };
}
const flat = (r) => [() => r, () => 0];
const cosine = (a, z, r0, r1) => [(s) => r1 + ((r0 - r1) * (1 + Math.cos((Math.PI * (s - a)) / (z - a)))) / 2, (s) => (-(r0 - r1) * Math.PI * Math.sin((Math.PI * (s - a)) / (z - a))) / (2 * (z - a))];
const line = (a, z, r0, r1) => [(s) => r0 + ((r1 - r0) * (s - a)) / (z - a), () => (r1 - r0) / (z - a)];
const seam = (F, s, r, tone = "faint") => Ln(arc(F, s, r), { tone });

// ---------- deck ----------
function deck() {
  const out = [`<path class="iso-halo" d="${k.haloOf(DECK, -DECK_H - FOOT_H, DECK_H, P)}"/>`];
  const feet = k.corners(DECK, 20).sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
  for (const [x, y] of feet) {
    out.push(S(k.cylinder(x, y, 8, -DECK_H - FOOT_H, 1.8, P, 28), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 6, -DECK_H - FOOT_H + 1.8, FOOT_H - 1.8, P, 28), { tone: "mid" }));
  }
  out.push(S(k.slabOf(DECK, -DECK_H, DECK_H, P, 8, 1.4), { tone: "mid", inner: Ln(k.sideSeam(DECK, -DECK_H + 3, P, 8), { tone: "faint" }) }));
  out.push(Ln(k.planOutline(k.insetPlan(DECK, 5), 0, P), { tone: "lo" }));
  const screws = k.corners(DECK, 10);
  out.push(Ln(screws.map(([x, y]) => k.ring(x, y, 2.4, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(Dots(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  // ruler strip along the near edge, 1 cm ticks (2 units), 10 cm majors
  const strip = { x: DECK.x + 24, y: DECK.y + DECK.d - 13, w: DECK.w - 48, d: 6, r: 1 };
  out.push(S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const ticks = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 4, 5, strip.y + 0.8, 0.6, [1.8, 3.4], P);
  out.push(Ln(ticks.minor, { tone: "lo" }), Ln(ticks.major, { tone: "mid" }));
  out.push(Dots([at([strip.x + 2, strip.y + 3, 0.6]), at([strip.x + strip.w - 2, strip.y + 3, 0.6])], { size: 0.45 }));
  // label plate with three rule lines
  const label = { x: DECK.x + 14, y: DECK.y + 14, w: 34, d: 16, r: 1 };
  out.push(S(k.slabOf(label, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  for (let i = 0; i < 3; i++) out.push(Ln(k.lineOnTop([label.x + 4, label.y + 4 + i * 4], [label.x + (i === 0 ? 28 : 20), label.y + 4 + i * 4], 0.6, P), { tone: i ? "faint" : "lo", free: true }));
  // drain grate for the cooling water, and the cold-water inlet block
  const grate = { x: -54, y: 44, w: 16, d: 12, r: 1.2 };
  out.push(S(k.slabOf(grate, 0, 0.8, P, 3), { tone: "lo", crease: "none" }));
  for (let i = 1; i < 6; i++) out.push(Ln(k.lineOnTop([grate.x + i * 2.66, grate.y + 2], [grate.x + i * 2.66, grate.y + grate.d - 2], 0.8, P), { tone: "faint" }));
  out.push(Ln(k.planOutline(k.insetPlan(grate, 2), 0.8, P, 3), { tone: "faint" }));
  return out.join("");
}
const deckShape = record(A.slab(DECK, -DECK_H, DECK_H, { name: "stand.deck", ground: true }, 8));
record(A.slab({ x: -54, y: 44, w: 16, d: 12, r: 1.2 }, 0, 0.8, { name: "stand.grate", ground: true }, 3));

// ---------- firebox ----------
const doorHinge = [OPEN.x1 + 4, FACE_Y + 1.6];
const DOOR_OPEN = 104 * DEG;
function firebox() {
  const inner = [
    Ln(k.sideSeam(FB, 6, P, 3), { tone: "faint" }),
    Ln(k.sideSeam(FB, FB_H - 8, P, 3), { tone: "faint" }),
  ].join("");
  // opening: recess walls and the grate, drawn on the face plane
  const face = (x, z) => at([x, FACE_Y, z]);
  const inside = (x, z, d) => at([x, FACE_Y - d, z]);
  const poly = (pts) => "M" + pts.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L") + "Z";
  const D = 3; // plate thickness
  const extra = [];
  extra.push(`<path class="fb-void" d="${poly([face(OPEN.x0, OPEN.z0), face(OPEN.x1, OPEN.z0), face(OPEN.x1, OPEN.z1), face(OPEN.x0, OPEN.z1)])}"/>`);
  // the far left wall and top of the recess (seen through the opening)
  extra.push(`<path class="fb-wall" d="${poly([face(OPEN.x0, OPEN.z0), inside(OPEN.x0, OPEN.z0, D), inside(OPEN.x0, OPEN.z1, D), face(OPEN.x0, OPEN.z1)])}"/>`);
  extra.push(`<path class="fb-wall top" d="${poly([face(OPEN.x0, OPEN.z1), inside(OPEN.x0, OPEN.z1, D), inside(OPEN.x1, OPEN.z1, D), face(OPEN.x1, OPEN.z1)])}"/>`);
  // grate bars across the firebed, inside
  const bars = [];
  for (let i = 0; i < 7; i++) {
    const x = OPEN.x0 + 4 + i * 6;
    bars.push(k.segment([x, FACE_Y - D, OPEN.z0 + 3], [x, FACE_Y - 30, OPEN.z0 + 3], P));
  }
  extra.push(Ln(poly([face(OPEN.x0, OPEN.z0), face(OPEN.x1, OPEN.z0), face(OPEN.x1, OPEN.z1), face(OPEN.x0, OPEN.z1)]), { tone: "mid" }));
  // frame of the opening: a raised flat band, rivets
  const frame = [];
  for (const x of [OPEN.x0 - 3, OPEN.x1 + 3]) for (const z of [OPEN.z0 - 3, OPEN.z0 + 16, OPEN.z1 + 3]) frame.push(at([x, FACE_Y, z]));
  extra.push(Dots(frame, { size: 0.5, tone: "mid" }));
  extra.push(Ln(poly([face(OPEN.x0 - 5, OPEN.z0 - 5), face(OPEN.x1 + 5, OPEN.z0 - 5), face(OPEN.x1 + 5, OPEN.z1 + 5), face(OPEN.x0 - 5, OPEN.z1 + 5)]), { tone: "lo" }));
  // air slots under the door on the face
  for (let i = 0; i < 5; i++) {
    const x = OPEN.x0 + 4 + i * 9;
    extra.push(Ln(poly([face(x, 4), face(x + 5, 4), face(x + 5, 6.4), face(x, 6.4)]), { tone: "lo" }));
  }
  // top plate: seat ring and screws
  extra.push(Ln(k.ring(STILL[0], STILL[1], 40, FB_H, P, 96), { tone: "lo" }));
  extra.push(Dots(k.corners(FB, 6).map(([x, y]) => at([x, y, FB_H])), { size: 0.5 }));
  extra.push(Ln(k.planOutline(k.insetPlan(FB, 3), FB_H, P, 3), { tone: "faint" }));
  // side face (+x): a hatch plate with screws
  const hx = FB.x + FB.w;
  extra.push(Ln(poly([[-30, 14], [20, 14], [20, 40], [-30, 40]].map(([y, z]) => at([hx, y, z]))), { tone: "lo" }));
  extra.push(Dots([[-27, 17], [17, 17], [17, 37], [-27, 37]].map(([y, z]) => at([hx, y, z])), { size: 0.45, tone: "mid" }));
  slab(FB, 0, FB_H, { tone: "mid" }, { inner, extra: extra.join(""), name: "firebox", steps: 3, bevel: 0.8, before: `<path class="iso-halo" d="${k.haloOf(FB, 0, 4, P)}"/>` });
}

function door() {
  const L = OPEN.x1 - OPEN.x0 + 8;
  const dir = [-Math.cos(DOOR_OPEN), Math.sin(DOOR_OPEN)];
  const n = [dir[1], -dir[0]];
  const T = 2;
  const a = [doorHinge[0] + dir[0] * 1.58 - n[0] * T / 2, doorHinge[1] + dir[1] * 1.58 - n[1] * T / 2];
  const ring = [a, [a[0] + dir[0] * L, a[1] + dir[1] * L], [a[0] + dir[0] * L + n[0] * T, a[1] + dir[1] * L + n[1] * T], [a[0] + n[0] * T, a[1] + n[1] * T]];
  const z0 = OPEN.z0 - 4;
  const z1 = OPEN.z1 + 4;
  const id = nameFor("door");
  const shape = record(A.extruded(ring, z0, z1 - z0, { name: id }));
  const handleAt = [a[0] + dir[0] * (L - 7) + n[0] * T, a[1] + dir[1] * (L - 7) + n[1] * T];
  const extra = [];
  // handle: a short rod standing off the outer face
  extra.push(Ln(k.segment([handleAt[0], handleAt[1], z0 + 14], [handleAt[0] + n[0] * 3, handleAt[1] + n[1] * 3, z0 + 14], P) + k.segment([handleAt[0] + n[0] * 3, handleAt[1] + n[1] * 3, z0 + 14], [handleAt[0] + n[0] * 3, handleAt[1] + n[1] * 3, z1 - 14], P) + k.segment([handleAt[0], handleAt[1], z1 - 14], [handleAt[0] + n[0] * 3, handleAt[1] + n[1] * 3, z1 - 14], P), { tone: "hi" }));
  extra.push(Dots([at([handleAt[0], handleAt[1], z0 + 14]), at([handleAt[0], handleAt[1], z1 - 14])], { size: 0.6, tone: "hi" }));
  const sx = (s) => [a[0] + dir[0] * s + n[0] * T, a[1] + dir[1] * s + n[1] * T];
  extra.push(Dots([[4, z0 + 4], [L - 3, z0 + 4], [4, z1 - 4], [L - 3, z1 - 4]].map(([s, z]) => at([...sx(s), z])), { size: 0.45, tone: "mid" }));
  const svg = S(k.extrude(ring, z0, z1 - z0, P, { bevel: 0.4 }), { tone: "mid" }) + extra.join("");
  put([a[0] + dir[0] * L * 0.5, a[1] + dir[1] * L * 0.5, (z0 + z1) / 2], svg, { name: id, shapes: [shape], layer: "front" });
  // hinge knuckles on the frame
  for (const z of [z0 + 6, z1 - 10]) {
    const hid = nameFor("door.hinge");
    const hs = record(A.cylinder(doorHinge[0], doorHinge[1], 1.6, z, 4, { name: hid, owner: id }));
    put([doorHinge[0], doorHinge[1], z + 2], S(k.cylinder(doorHinge[0], doorHinge[1], 1.6, z, 4, P, 16), { tone: "hi" }), { name: hid, shapes: [hs], layer: "front" });
  }
}

// ---------- flue ----------
function flue() {
  const F = up(FLUE[0], FLUE[1]);
  turned(F, [[FB_H, 8], [FB_H + 3, 8]], { tone: "mid" }, { name: "flue.collar" });
  turned(F, [[FB_H + 3, 5.5], [180, 5.5]], { tone: "mid" }, { name: "flue.pipe", inner: [110, 140, 170].map((s) => seam(F, s, 5.5)).join("") });
  turned(F, [[180, 9], [182, 9], [186.6, 1.4]], { tone: "mid" }, { name: "flue.cap" });
}

// ---------- the alembic ----------
const SF = up(STILL[0], STILL[1]);
const BOIL = { z0: FB_H, z1: 132, r: 36 };
const COL = { z0: 140, z1: 214, r: 33 };
const HELMET_TOP = COL.z1 + 7 + 36 * Math.sqrt(1 - (7 / 33) ** 2) + 8;
function alembic() {
  // boiler: rounded bottom on the firebox seat
  const bottom = body([[FB_H, FB_H + 10, ...cosine(FB_H, FB_H + 10, 29, 36)], [FB_H + 10, BOIL.z1, ...flat(36)]], 1);
  const boiler = bottom.profile;
  const rivets = Dots(G.dotsOf(SF, BOIL.z1 - 4, 36, 28, P, { fade: FADE }), { size: 0.45, tone: "mid" });
  const rivets2 = Dots(G.dotsOf(SF, FB_H + 14, 36, 28, P, { fade: FADE, phase: 0.11 }), { size: 0.45, tone: "mid" });
  turned(SF, boiler, { tone: "hi" }, { curve: bottom.curve, name: "still.boiler", inner: [seam(SF, FB_H + 18, 36), seam(SF, 104, 36)].join(""), extra: rivets + rivets2 });
  // bolted flange pair between boiler and column
  turned(SF, [[BOIL.z1, 40], [BOIL.z1 + 8, 40]], { tone: "mid" }, { name: "still.flangeA", inner: seam(SF, BOIL.z1 + 4, 40), extra: Dots(G.dotsOf(SF, BOIL.z1 + 8, 38, 18, P, { all: true, fade: FADE }), { size: 0.6, tone: "hi" }) });
  // the column that holds the lavender charge
  turned(SF, [[COL.z0, COL.r], [COL.z1, COL.r]], { tone: "hi" }, {
    name: "still.column",
    inner: [seam(SF, 158, COL.r), seam(SF, 196, COL.r)].join(""),
    extra: Dots(G.dotsOf(SF, 160.5, COL.r, 24, P, { fade: FADE }), { size: 0.42 }) + Dots(G.dotsOf(SF, 193.5, COL.r, 24, P, { fade: FADE, phase: 0.13 }), { size: 0.42 }),
  });
  // clamp band and flange under the helmet
  turned(SF, [[COL.z1, 38.5], [COL.z1 + 7, 38.5]], { tone: "mid" }, { name: "still.flangeB", inner: seam(SF, COL.z1 + 3.5, 38.5), extra: Dots(G.dotsOf(SF, COL.z1 + 7, 36.5, 16, P, { all: true, fade: FADE }), { size: 0.6, tone: "hi" }) });
  // helmet: a dome rising into the neck
  const h0 = COL.z1 + 7, HD = 36, RB = 33;
  const u1 = Math.sqrt(1 - (7 / RB) ** 2);
  const dome = body([[h0, h0 + HD * u1, (s) => RB * Math.sqrt(Math.max(0, 1 - ((s - h0) / HD) ** 2)), (s) => { const u = Math.min(0.9999, (s - h0) / HD); return (-RB * u) / (HD * Math.sqrt(1 - u * u)); }]], 0.8);
  turned(SF, dome.profile, { tone: "hi" }, { curve: dome.curve, name: "still.helmet" });
  turned(SF, [[h0 + HD * u1, 6], [HELMET_TOP, 6]], { tone: "hi" }, { name: "still.neck", inner: seam(SF, h0 + HD * u1 + 4, 6) });
  // handles on the column: lugs on both sides
  for (const deg of [AZIMUTH + 90, AZIMUTH - 90]) {
    const a = deg * DEG;
    const c = [STILL[0] + Math.cos(a) * (COL.r + 2.5), STILL[1] + Math.sin(a) * (COL.r + 2.5), 186];
    const F = G.frameAlong(G.add3(c, [-Math.cos(a) * 2.5, -Math.sin(a) * 2.5, 0]), [Math.cos(a), Math.sin(a), 0]);
    turned(F, [[0, 3.2], [6, 3.2]], { tone: "mid" }, { name: "still.lug" });
  }
}
// boiler sight glass: two bosses and a glass tube facing the viewer; level is live
const SG_A = (facing * 180) / Math.PI - 34;
const sgDir = [Math.cos(SG_A * DEG), Math.sin(SG_A * DEG)];
const SG = { x: STILL[0] + sgDir[0] * 42, y: STILL[1] + sgDir[1] * 42, z0: 86, z1: 124 };
function sightGlass() {
  for (const z of [SG.z0, SG.z1]) {
    const c = [STILL[0] + sgDir[0] * 35.6, STILL[1] + sgDir[1] * 35.6, z];
    const F = G.frameAlong(c, [sgDir[0], sgDir[1], 0]);
    turned(F, [[0, 2.6], [6.4, 2.6]], { tone: "mid" }, { name: "still.sg.boss" });
  }
  const id = nameFor("still.sg.glass");
  const r = 1.6;
  const shape = record(A.cylinder(SG.x, SG.y, r, SG.z0 + 2.6, SG.z1 - SG.z0 - 5.2, { name: id }));
  const glass = S(k.cylinder(SG.x, SG.y, r, SG.z0 + 2.6, SG.z1 - SG.z0 - 5.2, P, 16), { tone: "hi", className: "glass" });
  put([SG.x, SG.y, (SG.z0 + SG.z1) / 2], `<g data-part="sg-water"></g>` + glass, { name: id, shapes: [shape] });
}

// thermometer dials (faces up) with live needles
const DIAL1 = { x: -80, y: 33, z: FB_H, post: 13, r: 7.5 };
const DIAL2 = { x: COND[0] + Math.cos(10 * DEG) * 17, y: COND[1] + Math.sin(10 * DEG) * 17, z: LID_Z, post: 6, r: 6 };
function dial(D, name) {
  post(D.x, D.y, 1.4, D.z, D.post, { tone: "mid" }, { name: `${name}.stem` });
  const top = D.z + D.post + 4;
  const ticks = k.radialTicks(D.x, D.y, D.r - 1.6, 40, 5, top, [0.9, 1.9], P, -0.75 * Math.PI, 1.5 * Math.PI);
  const face = [Ln(k.ring(D.x, D.y, D.r - 0.8, top, P, 48), { tone: "lo" }), Ln(ticks.minor, { tone: "lo" }), Ln(ticks.major, { tone: "mid" }), Dots([at([D.x, D.y, top])], { size: 0.6, tone: "hi" })].join("");
  const id = nameFor(`${name}.case`);
  const shape = record(A.cylinder(D.x, D.y, D.r, D.z + D.post, 4, { name: id }));
  put([D.x, D.y, D.z + D.post + 2], S(k.cylinder(D.x, D.y, D.r, D.z + D.post, 4, P, 48, 0.5), { tone: "hi", crease: "lo" }) + Ln(k.knurl(D.x, D.y, D.r, top - 1.4, top, 60, P, 0.3), { tone: "lo" }) + face + `<path data-part="${name}" class="iso-line" data-tone="lit" data-free="start" style="stroke-width:1.1"/>`, { name: id, shapes: [shape] });
}

// ---------- worm tub condenser ----------
const CF = up(COND[0], COND[1]);
function condenser() {
  const legs = [30, 150, 270].map((deg) => [COND[0] + Math.cos(deg * DEG) * 17, COND[1] + Math.sin(deg * DEG) * 17]);
  for (const [x, y] of legs) {
    post(x, y, 3.4, 0, 2, { tone: "lo" }, { name: "cond.foot" });
    post(x, y, 2.2, 2, COND_Z0 - 2, { tone: "mid" }, { name: "cond.leg", extra: Ln(k.sideArc(x, y, 2.2, 54, P, 12), { tone: "lo" }) });
  }
  const tubBody = body([[COND_Z0, COND_Z0 + 5, ...cosine(COND_Z0, COND_Z0 + 5, 20.5, 24)], [COND_Z0 + 5, COND_Z1, ...flat(24)]], 1);
  turned(CF, tubBody.profile, { tone: "hi" }, { curve: tubBody.curve,
    name: "cond.tub",
    inner: [130, 160, 190].map((s) => seam(CF, s, 24)).join(""),
    extra: Dots(G.dotsOf(CF, 132.5, 24, 22, P, { fade: FADE }), { size: 0.42 }) + Dots(G.dotsOf(CF, 187.5, 24, 22, P, { fade: FADE, phase: 0.1 }), { size: 0.42 }),
  });
  turned(CF, [[COND_Z1, 26.5], [LID_Z, 26.5]], { tone: "mid" }, { name: "cond.lid", extra: Dots(G.dotsOf(CF, LID_Z, 24.5, 14, P, { all: true, fade: FADE }), { size: 0.55, tone: "hi" }) });
  turned(CF, [[LID_Z, 6.5], [LID_Z + 5, 6.5]], { tone: "mid" }, { name: "cond.gland" });
  // ports: cold in, warm out, distillate out
  const port = (deg, z, r, len, name) => {
    const a = deg * DEG;
    const seat = 24 - (24 - Math.sqrt(24 * 24 - r * r)) / 2;
    const F = G.frameAlong([COND[0] + Math.cos(a) * seat, COND[1] + Math.sin(a) * seat, z], [Math.cos(a), Math.sin(a), 0]);
    turned(F, [[0, r], [len, r]], { tone: "mid" }, { name });
    turned(F, [[len, r + 1], [len + 1.4, r + 1]], { tone: "mid" }, { name: `${name}.lip` });
    return G.pointOf(F, len + 1.4, 0, 0);
  };
  return { cold: port(20, 110, 2.4, 4, "cond.in"), warm: port(150, 204, 2.4, 4, "cond.out"), spout: port(0, 124, 2, 4, "cond.spout") };
}

// ---------- Florentine flask on its riser ----------
const FF = up(FLASK_AT[0], FLASK_AT[1]);
const FLASK_BODY = body([
  [FLASK_Z, FLASK_Z + 2, ...cosine(FLASK_Z, FLASK_Z + 2, 10.6, 12)],
  [FLASK_Z + 2, FLASK_Z + M.FLASK.bodyTop - 2, ...flat(12)],
  [FLASK_Z + M.FLASK.bodyTop - 2, FLASK_Z + M.FLASK.neckFrom, ...cosine(FLASK_Z + M.FLASK.bodyTop - 2, FLASK_Z + M.FLASK.neckFrom, 12, 3)],
  [FLASK_Z + M.FLASK.neckFrom, FLASK_Z + M.FLASK.neckTo, ...flat(3)],
], 0.5);
const FLASK_PROFILE = FLASK_BODY.profile;
const NECK = { r: 2.6, z0: FLASK_Z + M.FLASK.neckFrom, z1: FLASK_Z + M.FLASK.neckTo };
function flask() {
  slab(RISER, 0, FLASK_Z - 1.5, { tone: "mid" }, { name: "flask.riser", bevel: 0.6, inner: Ln(k.sideSeam(RISER, 8, P, 3), { tone: "faint" }), extra: Ln(k.planOutline(k.insetPlan(RISER, 3), FLASK_Z - 1.5, P, 3), { tone: "faint" }) });
  turned(FF, [[FLASK_Z - 1.5, 13.5], [FLASK_Z, 13.5]], { tone: "lo" }, { name: "flask.mat" });
  // contents: body water (static) under live neck water, oil, rising droplets and the inlet tube
  const wb = body([[FLASK_Z + 0.8, FLASK_Z + M.FLASK.bodyTop - 2, ...flat(11.2)], [FLASK_Z + M.FLASK.bodyTop - 2, NECK.z0 - 0.4, ...cosine(FLASK_Z + M.FLASK.bodyTop - 2, NECK.z0 - 0.4, 11.2, NECK.r)]], 0.5);
  const water = S(G.solidOf(wb.profile, FF, P, { smooth: { ...wb.curve, rows: 5 } }), { tone: "lo", className: "water" });
  const inlet = S(k.cylinder(FLASK_AT[0] - 0.9, FLASK_AT[1] + 0.4, 0.55, FLASK_Z + 12, NECK.z1 - FLASK_Z - 12 + 6, P, 10), { tone: "mid", className: "glass-rod", crease: "none" });
  const contents = `<g class="flask-in">${water}<g data-part="neck-water"></g><g data-part="oil"></g>${inlet}<g data-part="drops"></g></g>`;
  // graduations on the neck: printed marks every 5 ml, majors every 10 ml
  const marks = [];
  const mlPerUnit = M.NECK_AREA_CM2 / (10 * M.MM);
  for (let ml = 0; ml <= 60; ml += 5) {
    const s = FLASK_Z + 60 - (ml / mlPerUnit) * M.OIL_DENSITY; // where the interface stands at that volume
    const span = ml % 10 === 0 ? 0.55 : 0.32;
    marks.push(Ln(arc(FF, s, 3.05, { from: facing - span - 0.4, to: facing + span - 0.4, trim: 0 }), { tone: ml % 10 === 0 ? "mid" : "lo", free: true }));
  }
  const glass = S(G.solidOf(FLASK_PROFILE, FF, P, { smooth: { ...FLASK_BODY.curve, rows: 6 } }), { tone: "hi", className: "glass" });
  const id = nameFor("flask.glass");
  const shape = record(A.solid(FF, FLASK_PROFILE, { name: id, radius: FLASK_BODY.curve.radius }));
  put([FLASK_AT[0], FLASK_AT[1], FLASK_Z + 30], contents + glass + marks.join("") + seam(FF, FLASK_Z + 3, 12, "lo"), { name: id, shapes: [shape] });
  // funnel on the neck
  turned(FF, [[NECK.z1, 3.4], [NECK.z1 + 2, 3.4], [NECK.z1 + 7, 7.2], [NECK.z1 + 7.8, 7.2]], { tone: "hi", className: "glass" }, { name: "flask.funnel", extra: `<path class="mouth" d="${G.circleOf(FF, NECK.z1 + 7.8, 6.4, P)}"/>` });
  // side arm: glass tube from the bottom of the body up to the overflow bend and down into the jar
  const armZ = FLASK_Z + M.ARM_CM * 10 * M.MM;
  const ar = 1.05;
  const route = [
    [FLASK_AT[0] + 11.98, FLASK_AT[1], FLASK_Z + 4.5],
    [FLASK_AT[0] + 20, FLASK_AT[1], FLASK_Z + 4.5],
    [FLASK_AT[0] + 20, FLASK_AT[1], armZ - ar],
    [JAR_AT[0] - 4, JAR_AT[1], armZ - ar],
    [JAR_AT[0] - 4, JAR_AT[1], JAR_Z + 63],
  ];
  const line = G.fillet(route, 4.2, 14, { P, tube: ar });
  // full of water from the flask up to the bend; the falling leg only carries a trickle
  tubeItems(line, ar, { name: "flask.arm", tone: "hi", cls: (part) => (part.mid[0] < JAR_AT[0] - 4 - 1.2 ? "glass-tube wet" : "glass-tube"), maxLength: 6 });
  nozzle([JAR_AT[0] - 4, JAR_AT[1], JAR_Z + 63], ar, "flask.arm.tip");
  // lab stand: base, rod, clamp arm with a thumb screw round the neck
  slab({ x: ROD[0] - 12, y: ROD[1] - 7, w: 24, d: 14, r: 2 }, 0, 3, { tone: "mid" }, { name: "stand.base", bevel: 0.5, extra: Dots([at([ROD[0] - 9, ROD[1] - 4, 3]), at([ROD[0] + 9, ROD[1] - 4, 3]), at([ROD[0] + 9, ROD[1] + 4, 3])], { size: 0.45 }) });
  post(ROD[0], ROD[1], 1.3, 3, 92.2, { tone: "mid" }, { name: "stand.rod" });
  post(ROD[0], ROD[1], 2.6, 95.2, 6, { tone: "hi" }, { name: "stand.boss" });
  post(ROD[0], ROD[1], 1.3, 101.2, 14, { tone: "mid" }, { name: "stand.rod" });
  const jawY = FLASK_AT[1] - 3 - 1.6;
  const armF = G.frameAlong([ROD[0], ROD[1] + 2.6, 98.2], [0, 1, 0]);
  turned(armF, [[0, 1.1], [jawY - ROD[1] - 2.6 - 1.2, 1.1]], { tone: "mid" }, { name: "stand.arm" });
  slab({ x: FLASK_AT[0] - 3.2, y: jawY - 1.2, w: 6.4, d: 1.6 + 1.2 - 0.02, r: 0.6 }, 96.4, 3.6, { tone: "hi" }, { name: "stand.jaw", bevel: 0.3 });
  const screwF = G.frameAlong([ROD[0] + 2.6, ROD[1], 98.2], [1, 0, 0]);
  turned(screwF, [[0, 0.7], [3, 0.7]], { tone: "mid" }, { name: "stand.screw" });
  turned(screwF, [[3, 2], [5, 2]], { tone: "hi" }, { name: "stand.knob", extra: Ln(G.ribsOf(screwF, 3, 5, 2, 18, P), { tone: "lo" }) });
}

// ---------- hydrosol jar ----------
const JF = up(JAR_AT[0], JAR_AT[1]);
const JAR_BODY = body([
  [JAR_Z, JAR_Z + 2.4, ...cosine(JAR_Z, JAR_Z + 2.4, 13.4, JAR_R)],
  [JAR_Z + 2.4, JAR_Z + 42, ...flat(JAR_R)],
  [JAR_Z + 42, JAR_Z + 51, ...cosine(JAR_Z + 42, JAR_Z + 51, JAR_R, 8)],
  [JAR_Z + 51, JAR_Z + 55, ...flat(8)],
], 0.6);
const JAR_PROFILE = JAR_BODY.profile;
function jar() {
  const contents = `<g class="jar-in"><g data-part="jar-water"></g></g>`;
  const glass = S(G.solidOf(JAR_PROFILE, JF, P, { smooth: { ...JAR_BODY.curve, rows: 6 } }), { tone: "hi", className: "glass" }) + `<path class="mouth" d="${G.circleOf(JF, JAR_Z + 55, 7, P)}"/>`;
  const marks = [];
  for (let cm = 2; cm <= 20; cm += 2) marks.push(Ln(arc(JF, JAR_Z + 1 + cm * 2, JAR_R + 0.05, { from: facing - 0.3 - 0.5, to: facing + (cm % 10 === 0 ? 0.3 : 0.12) - 0.5, trim: 0 }), { tone: cm % 10 === 0 ? "mid" : "lo", free: true }));
  const id = nameFor("jar.glass");
  const shape = record(A.solid(JF, JAR_PROFILE, { name: id, radius: JAR_BODY.curve.radius }));
  put([JAR_AT[0], JAR_AT[1], 26], `<path class="iso-halo" d="${k.haloOf({ x: JAR_AT[0] - 14, y: JAR_AT[1] - 14, w: 28, d: 28, r: 14 }, 0, 2, P)}"/>` + contents + glass + marks.join("") + seam(JF, JAR_Z + 52, 8, "lo"), { name: id, shapes: [shape] });
}

// ---------- assemble ----------
firebox();
door();
flue();
alembic();
sightGlass();
dial(DIAL1, "dial-boiler");
const ports = condenser();
dial(DIAL2, "dial-cool");
flask();
jar();
// the swan neck: from the helmet's neck, falling to the condenser gland
const swan = pipe([[STILL[0], STILL[1], HELMET_TOP], [STILL[0], STILL[1], 284], [COND[0] - 16, COND[1] + 1.5, 258], [COND[0], COND[1], 252], [COND[0], COND[1], LID_Z + 5]], 3.4, { name: "swan", flangeR: 1.5, bands: [0.42, 0.7], bend: 3.4 });
// distillate line from the spout to the drip tip above the funnel
const DRIP_TIP = [FLASK_AT[0], FLASK_AT[1], NECK.z1 + 15];
const drip = pipe([ports.spout, [FLASK_AT[0], FLASK_AT[1], ports.spout[2]], [DRIP_TIP[0], DRIP_TIP[1], DRIP_TIP[2] + 3.2]], 1.25, { name: "drip", flanges: [true, false] });
nozzle([DRIP_TIP[0], DRIP_TIP[1], DRIP_TIP[2] + 3.2], 1.25, "drip.tip");
// cooling hoses: cold in from the inlet block, warm out to the drain
const INLET = [46, 30];
slab({ x: INLET[0] - 5, y: INLET[1] - 5, w: 10, d: 10, r: 1.5 }, 0, 6, { tone: "mid" }, { name: "inlet.block", extra: Dots([at([INLET[0] - 3, INLET[1] - 3, 6]), at([INLET[0] + 3, INLET[1] + 3, 6])], { size: 0.45 }) });
post(INLET[0], INLET[1], 2.2, 6, 7, { tone: "mid" }, { name: "inlet.stub" });
const coldDir = [Math.cos(20 * DEG), Math.sin(20 * DEG)];
const hoseIn = pipe([[INLET[0], INLET[1], 13], [INLET[0], INLET[1], 50], [ports.cold[0] + coldDir[0] * 12, ports.cold[1] + coldDir[1] * 12, ports.cold[2]], ports.cold], 1.9, { name: "hose.cold", flanges: [false, false], tone: "mid", limp: true, bend: 5 });
const hoseOut = pipe([ports.warm, [ports.warm[0] - 6, ports.warm[1] + 3.5, ports.warm[2]], [-38, 26, 170], [-46, 50, 40], [-46, 50, 0.8]], 1.9, { name: "hose.warm", flanges: [false, false], tone: "mid", limp: true, bend: 5 });
// capillary from the boiler dial into the boiler wall
const capA = [DIAL1.x, DIAL1.y, FB_H + 2];
const capB = [STILL[0] + Math.cos(40 * DEG) * 33.2, STILL[1] + Math.sin(40 * DEG) * 33.2, FB_H + 4];

const deckSvg = deck();
A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);
// the swan neck drops into the gland at the centre of the lid: its end sits inside the tub's outline by design
// and the cold hose ends on the inlet port, which stands on the tub wall
A.auditOrExit(R, P, { crowd: [["swan", "cond.tub"], ["hose.cold", "cond.tub"]] });

const back = [deckSvg, ...R.items.filter((i) => i.layer !== "front").map((i) => i.svg)];
back.splice(1, 0, k.wireSvg(at(capA), at(capB), { tone: "lo", size: 1 }));
const front = R.items.filter((i) => i.layer === "front").map((i) => i.svg);
const drop = `<g data-part="drip" opacity="0"><circle class="drop" r="1.6"/></g><g data-part="drip2" opacity="0"><circle class="drop" r="1.2"/></g>`;

// ---------- page ----------
const LABEL = "A lavender still and its Florentine flask. A wood fire heats water in a copper boiler; steam rises through the lavender in the column, carries the oil over the swan neck and condenses in a worm tub. The distillate drips into a narrow-necked separating flask. Oil, lighter than water, gathers in the neck, while water leaves through a side arm from the bottom into the hydrosol jar. Because the arm fixes the pressure, the oil column grows downward.";
const backSvg = k.figureSvg({ width: W, height: H, label: LABEL, body: back.join("") });
const frontSvg = `<svg xmlns="http://www.w3.org/2000/svg" class="iso-svg fx-layer" viewBox="0 0 ${W} ${H}" aria-hidden="true">${front.join("")}${drop}</svg>`;
const stage = `<div class="cam"><div class="fx-stage" tabindex="0" role="slider" aria-label="Distillation run: arrow keys step through the minutes" aria-valuemin="0" aria-valuemax="${M.RUN_END_MIN}" aria-valuenow="0">${backSvg}<canvas class="fx-layer fx-gl" aria-hidden="true"></canvas>${frontSvg}</div></div>`;

const fontPath = process.env.PLEX_MONO;
const font = fontPath ? `@font-face{font-family:"IBM Plex Mono";src:url(data:font/woff2;base64,${readFileSync(fontPath).toString("base64")}) format("woff2");font-weight:400}` : "";
const CSS = `${font}
.iso{--anatomy-mono:"IBM Plex Mono",ui-monospace,Menlo,monospace;--anatomy-page:#141413;--anatomy-card:#171615;
  --anatomy-face:#222220;--anatomy-top:#252523;--anatomy-shade-0:#121211;--anatomy-shade-1:#161615;--anatomy-shade-2:#1a1a19;--anatomy-shade-3:#1f1f1d;
  --anatomy-lit-top:#2e2e2b;--anatomy-lit-shade:#242422;--anatomy-mid:#7a7975;--anatomy-lo:#484745;--anatomy-faint:#302f2d;--oil-top:#f3dc8e;--oil-side:#b8913c;--oil-shade:#8a6a2a}
.cam{position:relative;overflow:hidden}
.fx-stage{position:relative}
.fx-stage>svg,.fx-stage>canvas{display:block;width:100%;height:auto}
.fx-stage>.fx-layer{position:absolute;inset:0;height:100%!important;pointer-events:none}
.iso:not([data-theme="light"]) .fx-gl{mix-blend-mode:screen}
.fb-void{fill:#080807;stroke:none}.fb-wall{fill:#0e0d0c;stroke:none}.fb-wall.top{fill:#0b0a09}
.iso-solid.glass>.iso-fill{fill-opacity:.16}.iso-solid.glass>.iso-shade{fill-opacity:.22}.iso-solid.glass>.iso-top{fill-opacity:.2}
.iso-solid.glass>.iso-edge,.iso-solid.glass>.iso-crease{stroke:var(--anatomy-hi);stroke-opacity:.85}
.glass-tube .tb-body{fill:#1b1d1d}.glass-tube .tb-shine{fill:#272a2a}.glass-tube .tb-shade{fill:#141515}.glass-tube.wet .tb-body{fill:#253033}.glass-tube.wet .tb-shine{fill:#344346}.glass-tube.wet .tb-shade{fill:#1b2325}
.iso-solid.water>.iso-fill,.iso-solid.water>.iso-top,.iso-solid.water>.iso-shade{fill:#253033}.iso-solid.water>.iso-shade[data-shade="0"]{fill:#1d2628}.iso-solid.water>.iso-top{fill:#344346}.iso-solid.water>.iso-edge,.iso-solid.water>.iso-crease{stroke:#58696c}
.iso-solid.oil>.iso-fill,.iso-solid.oil>.iso-shade{fill:var(--oil-side)}.iso-solid.oil>.iso-shade[data-shade="0"]{fill:var(--oil-shade)}.iso-solid.oil>.iso-top{fill:var(--oil-top)}.iso-solid.oil>.iso-edge{stroke:#fff3c8}.iso-solid.oil>.iso-crease{stroke:#fff3c8}
.mouth{fill:#0d0d0c;stroke:var(--anatomy-hi);stroke-opacity:.7;stroke-width:.6px;vector-effect:non-scaling-stroke}.drop{fill:#e9e4d6}.drop.oil{fill:var(--oil-top)}
.iso-plate{padding:58px 28px}
body.film{overflow:hidden}
body.film .iso-page{width:1856px;margin:22px auto 0}
body.film .iso-figure{margin:0}
body.film .iso-legend{display:none}
body.film .iso-plate-corners{inset:22px 28px}
body.film .iso-plate-corner{font-size:17px;letter-spacing:.06em}
body.film .iso-plate-corner[data-corner="readout"]{color:var(--anatomy-strong)}
`;

const DATA = {
  W, H, P, camera: glCamera(P), model: M.MODEL,
  open: [OPEN.x0, OPEN.x1, OPEN.z0, OPEN.z1], faceY: FACE_Y, fb: [FB.x, FB.x + FB.w], deck: [DECK.x, DECK.x + DECK.w, DECK.y, DECK.y + DECK.d],
  flask: { at: FLASK_AT, z: FLASK_Z, neck: NECK, bodyTop: M.FLASK.bodyTop },
  jar: { at: JAR_AT, z: JAR_Z, r: JAR_R - 0.8 },
  sg: SG, dials: { boiler: DIAL1, cool: DIAL2 }, drip: DRIP_TIP, funnel: NECK.z1 + 2, armTip: [JAR_AT[0] - 4, JAR_AT[1], JAR_Z + 63 - 3.2], jarMouth: JAR_Z + 55,
};
const live = readFileSync(join(HERE, "live.js"), "utf8").replace("__DATA__", JSON.stringify(DATA)).replace("__MODEL__", readFileSync(join(HERE, "model.mjs"), "utf8").replace(/^export /gm, ""));
const pageBody = `<style>${CSS}</style>` + k.plateHtml({
  fig: "Fig 1",
  title: "Lavender still · Florentine flask",
  hint: "Hover to scrub the run",
  readout: "0 min · 14 °C · oil 0.0 ml",
  keys: [
    { mark: "lit", label: "Oil: 0.885 g/ml, so it floats and gathers in the neck" },
    { mark: "raised", label: "Side arm: drains water from the bottom and sets the level" },
  ],
  caption: "Steam carries the oil out of the lavender; in the flask the two liquids part. The arm keeps the pressure on the flask floor fixed, so every millilitre of oil pushes the water down 0.885 of its own height: the gold column grows downward.",
  body: stage,
});
const out = join(HERE, "still.html");
writeFileSync(out, k.pageHtml({ title: "Lavender still", theme: "dark", body: pageBody, width: 980, script: kitScript() + glScript() + live }));
console.log("wrote", out, R.items.length, "items");
