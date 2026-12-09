// Cornice UI components. Each returns markup for one part of the bulletin.
import { LEVELS, ASPECTS, sampleSlope } from "./bulletin.js";

const RINGS = { high: [24, 74], mid: [74, 124], low: [124, 172] };

function wedge(r0, r1, a0, a1) {
  const p = (r, a) => {
    const t = ((a - 90) * Math.PI) / 180;
    return `${(r * Math.cos(t)).toFixed(2)} ${(r * Math.sin(t)).toFixed(2)}`;
  };
  return `M${p(r1, a0)} A${r1} ${r1} 0 0 1 ${p(r1, a1)} L${p(r0, a1)} A${r0} ${r0} 0 0 0 ${p(r0, a0)} Z`;
}

// The aspect-elevation rose: N on top, the summit in the middle.
export function rose(b, { labels = true, mini = false, highlight = null } = {}) {
  let cells = "";
  for (const band of ["low", "mid", "high"]) {
    const [r0, r1] = RINGS[band];
    b.rose[band].forEach((lvl, i) => {
      const a = i * 45;
      const on = highlight ? highlight(i, band) : true;
      cells += `<path class="cell lvl-${on ? lvl : 0}" data-aspect="${i}" data-band="${band}" d="${wedge(r0, r1, a - 22.5, a + 22.5)}"/>`;
    });
  }
  const ticks = labels
    ? ASPECTS.map((n, i) => {
        const t = ((i * 45 - 90) * Math.PI) / 180;
        return `<text class="rose-label${n.length > 1 ? " minor" : ""}" x="${(196 * Math.cos(t)).toFixed(1)}" y="${(196 * Math.sin(t)).toFixed(1)}">${n}</text>`;
      }).join("")
    : "";
  const rings = Object.values(RINGS)
    .map(([, r]) => `<circle class="ring" r="${r}"/>`)
    .join("");
  return `<svg class="rose${mini ? " rose--mini" : ""}" viewBox="${labels ? "-216 -216 432 432" : "-176 -176 352 352"}" role="img" aria-label="Danger by aspect and elevation">
    <g class="cells">${cells}</g>${rings}<circle class="summit" r="24"/>${ticks}
    <path class="pick" d=""/></svg>`;
}

export function dangerTile(lvl, size = "") {
  return `<div class="tile lvl-${lvl} ${size}"><span class="tile-n">${lvl}</span></div>`;
}

// Today's danger over the zone's cover image, with the elevation split drawn across it.
export function hero(b) {
  return `<section class="hero">
    <img class="hero-img" src="${b.cover}" alt="">
    <div class="hero-shade"></div>
    <div class="hero-body">
      <p class="eyebrow">Avalanche danger today</p>
      <div class="hero-row">
        ${dangerTile(3, "tile--xl")}
        <div>
          <h1 class="hero-level">Considerable</h1>
          <p class="hero-line">${b.headline}</p>
        </div>
      </div>
    </div>
    <div class="split">
      <div class="split-line"><span>2200 m</span></div>
      <div class="split-row"><span>${b.bands[0].label}</span>${dangerTile(3, "tile--s")}<b>${LEVELS[3]}</b></div>
      <div class="split-row"><span>Below 2200 m</span>${dangerTile(2, "tile--s")}<b>${LEVELS[2]}</b></div>
    </div>
  </section>`;
}

export function problem(b, p) {
  const hl = (i, band) => p.aspects.includes(i) && (band === "high" || (band === "mid" && p.above < 2200));
  return `<article class="problem" data-id="${p.id}">
    <img class="problem-img" src="${p.photo}" alt="">
    <div class="problem-rose">${rose({ rose: { high: [3, 3, 3, 3, 3, 3, 3, 3], mid: [3, 3, 3, 3, 3, 3, 3, 3], low: [3, 3, 3, 3, 3, 3, 3, 3] } }, { labels: false, mini: true, highlight: hl })}</div>
    <div>
      <h3>${p.name}</h3>
      <p class="problem-meta">${p.aspects.map((i) => ASPECTS[i]).join(" · ")} &nbsp;/&nbsp; above ${p.above} m</p>
      <p class="problem-note">${p.note}</p>
      <p class="problem-chips"><span>${p.likelihood}</span><span>${p.size}</span></p>
    </div>
  </article>`;
}

// The slope check: pick an aspect on the rose, set elevation and angle.
export function slopeCheck(b) {
  return `<section class="check">
    <header class="check-head"><h2>Check a slope</h2><p>Add a photo of your line, tap the way it faces.</p></header>
    <div class="check-body">
      <div class="check-rose">${rose(b)}</div>
      <figure class="shot">
        <img src="${sampleSlope.photo}" alt="">
        <svg class="shot-line" viewBox="0 0 1 1" preserveAspectRatio="none"><path class="halo" d="${sampleSlope.line}"/><path class="trace" d="${sampleSlope.line}"/></svg>
        <figcaption>Your line</figcaption>
      </figure>
    </div>
    <div class="fields">
      <label class="field"><span>Faces</span><output class="f-aspect">–</output></label>
      <label class="field"><span>Elevation</span><output class="f-elev">1900 m</output>
        <i class="slider"><i class="slider-fill"></i><i class="slider-knob"></i></i></label>
      <label class="field"><span>Steepest part</span><output class="f-angle"><span class="f-angle-v">&nbsp;</span>°</output></label>
    </div>
    <div class="verdict" hidden></div>
  </section>`;
}

export function levelAt(b, aspect, elev) {
  const band = b.bands.find((x) => elev >= x.from && elev < x.to).id;
  return { band, lvl: b.rose[band][aspect] };
}

export function verdict(b, aspect, elev, angle) {
  const { lvl } = levelAt(b, aspect, elev);
  const hits = b.problems.filter((p) => p.aspects.includes(aspect) && elev >= p.above);
  const steep = angle >= 30;
  const head = hits.length ? `${hits[0].name} likely here.` : "No problem listed here.";
  const advice = steep && lvl >= 3 ? "Steeper than 30° at danger 3: pick another line." : "Keep to the usual margins.";
  return `<div class="verdict-in lvl-${lvl}">
    ${dangerTile(lvl, "tile--m")}
    <div><p class="verdict-k">${LEVELS[lvl]} · ${ASPECTS[aspect]} · ${elev.toLocaleString("en-GB")} m · ${angle}°</p>
    <h3 class="verdict-h">${head}</h3>
    <p class="verdict-a">${advice}</p>
    ${hits.length > 1 ? `<p class="verdict-more">+ ${hits.slice(1).map((h) => h.name.toLowerCase()).join(", ")}</p>` : ""}</div>
  </div>`;
}

export function topbar(b) {
  return `<header class="top">
    <div class="brand">${mark()}<span class="wordmark">Cornice</span></div>
    <nav class="zone"><span class="zone-range">${b.range}</span><span class="zone-name">${b.zone}</span></nav>
    <p class="issued">${b.date} &nbsp;·&nbsp; issued ${b.issued}, valid to ${b.validTo}</p>
  </header>`;
}

// The mark: a ridge with its overhanging cornice.
export function mark(cls = "mark") {
  return `<svg class="${cls}" viewBox="0 0 48 32" aria-hidden="true"><path d="M2 30 L20 8 C26 2 38 1 46 4 C40 5 33 7 29 12 L44 30 Z"/></svg>`;
}
