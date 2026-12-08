const D = __DATA__;
__MODEL__
const P = D.P;
const stage = document.querySelector(".fx-stage");
const cam = document.querySelector(".cam");
const svgs = stage.querySelectorAll("svg");
const readout = document.querySelector("[data-readout]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const FILM = new URLSearchParams(location.search).has("film");
if (FILM) document.body.classList.add("film");
const part = (name) => stage.querySelector(`[data-part="${name}"]`);
const el = { neckWater: part("neck-water"), oil: part("oil"), drops: part("drops"), jar: part("jar-water"), sg: part("sg-water"), boiler: part("dial-boiler"), cool: part("dial-cool"), drip: part("drip"), drip2: part("drip2") };

const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const ease5 = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (x * (6 * x - 15) + 10));

// ---------- fire, in the firebox, seen through the door ----------
const FRAGMENT = `
uniform float uFire;
uniform float uDraft;
const vec4 OPEN=vec4(${D.open.map((v) => v.toFixed(1)).join(",")});
const float FACE=${D.faceY.toFixed(1)};
const vec4 DECK=vec4(${D.deck.map((v) => v.toFixed(1)).join(",")});
float inRect(vec2 p,vec4 b,float s){return window(p.x,b.x,b.y,s)*window(p.y,b.z,b.w,s);}
vec3 blackbody(float h){
  // ember red through orange to a pale yellow core
  vec3 c=mix(vec3(.55,.06,.01),vec3(1.,.36,.06),smoothstep(.0,.45,h));
  c=mix(c,vec3(1.,.72,.32),smoothstep(.45,.8,h));
  return mix(c,vec3(1.,.93,.75),smoothstep(.8,1.,h));
}
void main(){
  vec2 vb=viewOf(gl_FragCoord.xy);
  float px=pixelOf()/uCam.w;
  vec3 f=onWallY(vb,FACE);
  float open=inRect(f.xz,OPEN,.7*px);
  vec3 col=vec3(0.);
  if(open>0.){
    // the flame sheet stands over the grate, 16 units in
    vec3 q=onWallY(vb,FACE-16.);
    float x=(q.x-OPEN.x)/(OPEN.y-OPEN.x);
    float z=q.z-OPEN.z-3.;
    float bed=window(x,.05,.95,.07);
    // flame height varies across the bed: a few tongues that sway and lick
    float lick=noise2(vec2(q.x*.32,uTime*1.1))*.65+noise2(vec2(q.x*.7+7.,uTime*2.3))*.35;
    float tall=(5.+19.*lick*lick)*uFire*(.88+.12*uDraft);
    // turbulence rising through the flame
    vec2 w=vec2(q.x*.18,q.z*.11-uTime*2.2);
    float turb=fbm2(w+vec2(fbm2(w*1.7+uTime*.4)*.8,0.));
    float h=1.-z/max(tall,1e-3);
    float body=smoothstep(-.05,.45,h+(turb-.5)*.7);
    float heat=body*clamp(.25+.85*h,0.,1.)*bed;
    // the firebed: embers on the grate plane, seen where the ray meets the grate before the flame sheet
    float GZ=OPEN.z+2.;
    vec3 g0=onFloor(vb,GZ);
    float onBed=smoothstep(FACE-1.,FACE-3.,g0.y)*smoothstep(FACE-30.,FACE-26.,g0.y)*window((g0.x-OPEN.x)/(OPEN.y-OPEN.x),.02,.98,.04);
    float front=smoothstep(.5,-.5,z+ (q.y-g0.y)*0.);
    float lump=fbm2(vec2(g0.x*.6,g0.y*.8)+vec2(0.,uTime*.05));
    float pulse=.75+.25*noise2(vec2(g0.x*.2,uTime*.8));
    float coals=onBed*(.18+.82*smoothstep(.4,.85,lump))*pulse*smoothstep(0.,.3,uFire);
    float under=smoothstep(.6,-.6,z);
    heat*=1.-under;
    // back wall lit by the fire
    vec3 b=onWallY(vb,FACE-40.);
    float wall=exp(-pow((b.z-OPEN.z-6.)/18.,2.))*.12*uFire*(.8+.2*uDraft);
    col=blackbody(clamp(heat,0.,1.))*heat*.95+blackbody(.12+.5*coals)*coals*under*.8+vec3(.85,.3,.07)*wall;
    col*=open;
  }
  // spill of firelight on the deck in front of the door
  vec3 g=onFloor(vb,0.);
  float dx=(g.x-(OPEN.x+OPEN.y)*.5)/((OPEN.y-OPEN.x)*.5+ (g.y-FACE)*.55+1.);
  float ahead=smoothstep(FACE-1.,FACE+3.,g.y)*exp(-max(g.y-FACE,0.)/18.);
  float pool=ahead*exp(-dx*dx*1.6)*inRect(g.xy,vec4(DECK.x+2.,DECK.y-2.,DECK.z+2.,DECK.w-2.),1.5);
  col+=vec3(1.,.42,.12)*pool*.26*uFire*(.9+.1*uDraft);
  col=tonemap(col,1.1);
  float m=max(col.r,max(col.g,col.b));
  float d=(hash12(gl_FragCoord.xy+fract(uTime*.61)*91.)+hash12(gl_FragCoord.yx*1.37+fract(uTime*.37)*57.)-1.)/255.;
  col=max(col+d*smoothstep(0.,1.5/255.,m),0.);
  gl_FragColor=vec4(col,max(col.r,max(col.g,col.b)));
}`;
const layer = glLayer({ canvas: stage.querySelector(".fx-gl"), fragment: FRAGMENT, view: [D.W, D.H], camera: D.camera, uniforms: ["uFire", "uDraft", "uOrigin", "uK"], maxRatio: 2 });
if (layer) stage.setAttribute("data-gl", "");

// ---------- live parts ----------
const neck = D.flask.neck;
const [fx, fy] = D.flask.at;
const dialNeedle = (dial, share) => {
  const a = -0.75 * Math.PI + share * 1.5 * Math.PI;
  const top = dial.z + dial.post + 4.2;
  return lineOnTop([dial.x - Math.sin(a) * 1.6, dial.y + Math.cos(a) * 1.6], [dial.x + Math.sin(a) * (dial.r - 2.2), dial.y - Math.cos(a) * (dial.r - 2.2)], top, P);
};
let lastKey = "";
function pose(min, film = 0) {
  const sep = separator(min);
  const iface = D.flask.z + sep.interface;
  const topZ = D.flask.z + sep.top;
  const key = min.toFixed(3);
  if (key !== lastKey) {
    lastKey = key;
    el.neckWater.innerHTML = solidSvg(cylinder(fx, fy, neck.r, neck.z0 - 0.6, iface - neck.z0 + 0.6, P, 28), { tone: "lo", className: "water", crease: "none" });
    el.oil.innerHTML = sep.oilCm > 0.02 ? solidSvg(cylinder(fx, fy, neck.r, iface, topZ - iface, P, 28), { tone: "hi", className: "oil", crease: "none" }) : "";
    const level = jarLevelCm(min) * 10 * MM;
    el.jar.innerHTML = level > 0.05 ? solidSvg(cylinder(D.jar.at[0], D.jar.at[1], D.jar.r, D.jar.z + 2.6, level, P, 48), { tone: "lo", className: "water", crease: "none" }) : "";
    // boiler water falls slowly as steam leaves
    const sg = D.sg;
    const w = sg.z0 + 30 - Math.max(0, min - HEAT_UP_MIN) * 0.12;
    el.sg.innerHTML = solidSvg(cylinder(sg.x, sg.y, 1.25, sg.z0 + 2.8, w - sg.z0 - 2.8, P, 12), { tone: "lo", className: "water", crease: "none" });
    el.boiler.setAttribute("d", dialNeedle(D.dials.boiler, clamp((boilerC(min) - 0) / 120, 0, 1)));
    el.cool.setAttribute("d", dialNeedle(D.dials.cool, clamp(coolantC(min) / 60, 0, 1)));
  }
  // droplets: oil beads rising through the neck water from the inlet tip to the interface
  const flowing = min > HEAT_UP_MIN;
  let beads = "";
  if (flowing) {
    for (let i = 0; i < 6; i++) {
      const phase = (film * 0.55 + i / 6) % 1;
      const z0 = neck.z0 - 9;
      const z = z0 + (iface - z0) * phase;
      const swayX = Math.sin((i * 2.3 + phase * 6.0)) * 1.3;
      const swayY = Math.cos(i * 1.7 + phase * 4.0) * 0.9;
      const r = 0.45 + 0.15 * ((i * 7) % 3);
      const fade = ease(phase / 0.12) * (1 - ease((phase - 0.9) / 0.1));
      const [sx, sy] = iso([fx + swayX, fy + swayY, z], P);
      beads += `<circle class="drop oil" cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${(r * 1.5).toFixed(2)}" opacity="${fade.toFixed(2)}"/>`;
    }
  }
  el.drops.innerHTML = beads;
  // a drop forming at the drip tip and falling into the funnel, about 1.6 a second
  if (flowing) {
    const cycle = (film * 1.6) % 1;
    const grow = clamp(cycle / 0.62, 0, 1);
    const fall = clamp((cycle - 0.62) / 0.3, 0, 1);
    const z = D.drip[2] - 1.2 - grow * 0.8 - fall * fall * (D.drip[2] - D.funnel - 2);
    const [sx, sy] = iso([D.drip[0], D.drip[1], z], P);
    el.drip.setAttribute("opacity", (fall < 1 ? 1 : 0).toFixed(2));
    el.drip.setAttribute("transform", `translate(${sx.toFixed(1)} ${sy.toFixed(1)}) scale(${(0.55 + 0.45 * grow).toFixed(2)})`);
    // the same rhythm leaves the arm into the jar, half a beat later
    const c2 = (film * 1.6 + 0.5) % 1;
    const g2 = clamp(c2 / 0.7, 0, 1), f2 = clamp((c2 - 0.7) / 0.22, 0, 1);
    const z2 = D.armTip[2] - 0.8 - g2 * 0.5 - f2 * f2 * (D.armTip[2] - D.jarMouth - 0.4);
    const [ax, ay] = iso([D.armTip[0], D.armTip[1], z2], P);
    el.drip2.setAttribute("opacity", (f2 < 1 ? 1 : 0).toFixed(2));
    el.drip2.setAttribute("transform", `translate(${ax.toFixed(1)} ${ay.toFixed(1)}) scale(${(0.5 + 0.5 * g2).toFixed(2)})`);
  } else { el.drip.setAttribute("opacity", "0"); el.drip2.setAttribute("opacity", "0"); }
  const text = `${Math.round(min)} min · ${Math.round(boilerC(min))} °C · oil ${sep.ml.toFixed(1)} ml · interface ${Math.max(0, M_ARM - sep.interfaceCm).toFixed(1)} cm under the arm`;
  if (readout.textContent !== text) readout.textContent = text;
  stage.setAttribute("aria-valuenow", String(Math.round(min)));
  stage.setAttribute("aria-valuetext", text);
  return sep;
}
const M_ARM = ARM_CM;
function fireAt(min, film) {
  const fire = 0.25 + 0.75 * ease(min / 6);
  const draft = 0.5 + 0.5 * Math.sin(film * 2.1) * Math.sin(film * 0.73 + 1);
  if (layer) layer.draw({ uFire: fire, uDraft: draft, ...view.gl }, film);
}

// ---------- the film: a pure function of time ----------
// 0–2.4 s  wide; the fire takes, the boiler climbs to the boil (0 → 18 min)
// 2.4–4.4 s drift right along the swan neck to the worm tub and the spout; first drops (18 → 27 min)
// 4.4–8.6 s close on the flask neck: the gold column grows downward (27 → 62 min)
// 8.6–10.6 s pull back to the whole still (62 → 80 min)
const SHOTS = [
  { t: 0, c: [800, 418], z: 1 },
  { t: 2.2, c: [796, 420], z: 1.06 },
  { t: 4.3, c: [1010, 440], z: 1.9 },
  { t: 5.6, c: [0, 0], z: 3.6, flask: true },
  { t: 8.4, c: [0, 0], z: 3.85, flask: true },
  { t: 10.2, c: [800, 418], z: 1 },
  { t: 10.6, c: [800, 418], z: 1 },
];
const FILM_LEN = 10.6;
const flaskView = () => iso([fx + 10, fy, D.flask.z + 44], P);
function runMinute(t) {
  if (t < 2.4) return 18 * ease5(t / 2.4) * 0.999;
  if (t < 4.4) return 18 + 9 * ((t - 2.4) / 2.0);
  if (t < 8.6) return 27 + 35 * ((t - 4.4) / 4.2);
  return Math.min(80, 62 + 18 * ease((t - 8.6) / 1.8));
}
function camAt(t) {
  let i = 0;
  while (i < SHOTS.length - 2 && t >= SHOTS[i + 1].t) i++;
  const a = SHOTS[i], b = SHOTS[i + 1];
  const u = ease5(clamp((t - a.t) / (b.t - a.t), 0, 1));
  const ca = a.flask ? flaskView() : a.c, cb = b.flask ? flaskView() : b.c;
  // interpolate in log zoom so the push feels even
  const z = Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * u);
  return { c: [ca[0] + (cb[0] - ca[0]) * u, ca[1] + (cb[1] - ca[1]) * u], z };
}
// the camera: a viewBox crop on both SVGs, and the same crop for the shader
const view = { gl: {} };
function look(c, z) {
  const w = D.W / z, h = D.H / z;
  const x = clamp(c[0] - w / 2, 0, D.W - w), y = clamp(c[1] - h / 2, 0, D.H - h);
  const box = `${x.toFixed(3)} ${y.toFixed(3)} ${w.toFixed(3)} ${h.toFixed(3)}`;
  svgs.forEach((svg) => svg.setAttribute("viewBox", box));
  view.gl = { uOrigin: [(D.camera.origin[0] - x) * z, (D.camera.origin[1] - y) * z], uK: D.camera.k * z };
}
const DEBUG_CAM = new URLSearchParams(location.search).get("cam");
function frame(t) {
  const min = runMinute(t);
  const { c, z } = DEBUG_CAM ? { c: DEBUG_CAM.split(",").slice(0, 2).map(Number), z: Number(DEBUG_CAM.split(",")[2]) } : camAt(t);
  look(c, z);
  pose(min, t);
  fireAt(min, t);
}
window.__film = (t) => new Promise((done) => { frame(t); requestAnimationFrame(() => requestAnimationFrame(done)); });
window.__filmLength = FILM_LEN;

// ---------- live page: the idle tour, hover to scrub ----------
let frameId = 0, last = 0, clock = 0, visible = false, scrub = null, idle = 0;
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  clock += dt;
  if (scrub !== null) { look([D.W / 2, D.H / 2], 1); pose(scrub, clock); fireAt(scrub, clock); }
  else if (still.matches) { look([D.W / 2, D.H / 2], 1); pose(48, 0); fireAt(48, 0.8); }
  else frame(clock % FILM_LEN);
  frameId = visible ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frameId && visible) { last = 0; frameId = requestAnimationFrame(tick); } };
if (!FILM) {
  new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "120px 0px" }).observe(stage);
  stage.addEventListener("pointermove", (event) => {
    const box = cam.getBoundingClientRect();
    scrub = clamp((event.clientX - box.left) / box.width, 0, 1) * RUN_END_MIN;
    clearTimeout(idle);
    idle = setTimeout(() => { scrub = null; clock = 0; }, 3600);
  });
  stage.addEventListener("keydown", (event) => {
    const step = event.key === "ArrowRight" || event.key === "ArrowUp" ? 2 : event.key === "ArrowLeft" || event.key === "ArrowDown" ? -2 : 0;
    if (!step) return;
    event.preventDefault();
    scrub = clamp((scrub ?? 40) + step, 0, RUN_END_MIN);
    clearTimeout(idle);
    idle = setTimeout(() => { scrub = null; clock = 0; }, 3600);
  });
}
pose(0, 0);
