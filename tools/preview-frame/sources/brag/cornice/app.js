// Cornice: renders today's bulletin and runs the slope check.
import { bulletin as b, ASPECTS } from "./bulletin.js";
import { topbar, hero, problem, slopeCheck, verdict, levelAt } from "./components.js";

export function mount(root) {
  root.innerHTML = `${topbar(b)}
  ${hero(b)}
  <main class="grid">
    <div class="col-a">
      <section class="problems"><p class="eyebrow">Avalanche problems</p>${b.problems.map((p) => problem(b, p)).join("")}</section>
    </div>
    <div class="col-b">${slopeCheck(b)}</div>
  </main>`;
  return root;
}

export function pick(root, aspect, band) {
  const cells = root.querySelector(".check .cells");
  cells.querySelectorAll(".cell").forEach((c) => c.classList.toggle("is-picked", +c.dataset.aspect === aspect && c.dataset.band === band));
  const sel = cells.querySelector(".is-picked");
  root.querySelector(".check .pick").setAttribute("d", sel ? sel.getAttribute("d") : ""); // outline on top
  root.querySelector(".f-aspect").textContent = ASPECTS[aspect];
}

export function showVerdict(root, aspect, elev, angle) {
  const v = root.querySelector(".verdict");
  v.innerHTML = verdict(b, aspect, elev, angle);
  v.hidden = false;
}

if (!window.__BRAG__) {
  const root = mount(document.getElementById("app"));
  const state = { aspect: null, elev: 2450, angle: 38 };
  root.querySelector(".f-elev").textContent = `${state.elev} m`;
  root.querySelector(".f-angle-v").textContent = state.angle;
  root.querySelector(".check-rose").addEventListener("click", (e) => {
    const c = e.target.closest(".cell");
    if (!c) return;
    state.aspect = +c.dataset.aspect;
    pick(root, state.aspect, levelAt(b, state.aspect, state.elev).band);
    showVerdict(root, state.aspect, state.elev, state.angle);
  });
}
