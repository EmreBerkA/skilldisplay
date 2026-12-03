// Films the Alcove identity made with the logo-design skill: concepts -> construction -> lockup -> kit.
// Every state is a pure function of time; frames are rendered one by one and piped to FFmpeg.
//   NODE_PATH=$(npm root -g) node film.mjs --dir <work dir> --fonts <@fontsource dir> --out film.mp4 [--frame 6.5 --png x.png]
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";

const { chromium } = createRequire(import.meta.url)("playwright"); // resolved through NODE_PATH
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const DIR = arg("--dir", "."), FONTS = arg("--fonts"), OUT = arg("--out", "film.mp4");
const ONE = arg("--frame"), PNG = arg("--png", "frame.png");
const FPS = 30, DUR = 11.2;
const rd = (p) => fs.readFileSync(path.join(DIR, p), "utf8");
const b64 = (p) => fs.readFileSync(path.join(DIR, p)).toString("base64");
const geo = JSON.parse(rd("v2/geometry.json"));
const inner = (svg) => svg.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "").replace(/<title>.*?<\/title>/, "");
const lock = rd("v2/alcove-horizontal-on-dark.svg");
const W = +lock.match(/viewBox="0 0 (\d+) 256"/)[1];
const paths = [...lock.matchAll(/<path[^>]*d="([^"]+)"/g)].map((m) => m[1]);
const font = (w) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(FONTS, `ibm-plex-mono/files/ibm-plex-mono-latin-${w}-normal.woff2`)).toString("base64")}) format("woff2")`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Plex Mono;src:${font(400)};font-weight:400}
@font-face{font-family:Plex Mono;src:${font(500)};font-weight:500}
html,body{margin:0;width:1280px;height:720px;overflow:hidden;background:#151413}
#bg{position:absolute;inset:0;background:radial-gradient(1100px 700px at 30% 18%,#22201d 0%,#171615 55%,#121110 100%)}
.abs{position:absolute;left:0;top:0;will-change:transform,opacity}
.tile{width:270px;height:270px;background:#ecebe8;display:flex;align-items:center;justify-content:center}
.tile svg{width:200px;height:200px}.tile.wide svg{width:236px;height:100px}
.lbl{font:400 12px/1 "Plex Mono";letter-spacing:.08em;color:#8f8b84;text-transform:uppercase;margin-top:14px;white-space:nowrap}
.lbl b{font-weight:500;color:#ecebe8;margin-right:10px}
#cam{position:absolute;left:0;top:0;width:${W}px;height:256px;transform-origin:0 0;overflow:visible}
.gl{fill:none;stroke:#ecebe8;stroke-width:1;vector-effect:non-scaling-stroke}
.gt{font:400 7px "Plex Mono";fill:#8f8b84;letter-spacing:.06em}
#board{width:1024px;box-shadow:0 30px 80px rgba(0,0,0,.45)}
.chip{display:flex;flex-direction:column;align-items:flex-start}
</style></head><body><div id="bg"></div>
<div id="concepts">
 ${[["a", "Alcove A", "v2/a-symbol.svg"], ["b", "Overhang", "v2/b-symbol.svg"], ["c", "Chalk o", "v2/c-wordmark.svg"]].map(([k, n, f], i) =>
  `<div class="abs" id="c${k}"><div class="tile ${k === "c" ? "wide" : ""}">${rd(f).replace(/<title>.*?<\/title>/, "")}</div><div class="lbl"><b>${k.toUpperCase()}</b>${n}<span id="rec${k}"></span></div></div>`).join("")}
</div>
<svg id="cam" viewBox="0 0 ${W} 256">
 <g id="guides" transform="translate(${8 - geo.xl_g * 152 / 208} ${204 - 232 * 152 / 208}) scale(${152 / 208})">
  <defs><radialGradient id="fadeg" cx="128" cy="128" r="150" gradientUnits="userSpaceOnUse"><stop offset="0.55" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="fadem" maskUnits="userSpaceOnUse" x="-40" y="-40" width="336" height="336"><rect x="-40" y="-40" width="336" height="336" fill="url(#fadeg)"/></mask></defs><g id="grid" opacity="0" mask="url(#fadem)">${Array.from({ length: 37 }, (_, i) => `<line class="gl" x1="${-16 + i * 8}" y1="-16" x2="${-16 + i * 8}" y2="272" stroke-opacity=".07"/>`).join("")}${Array.from({ length: 37 }, (_, i) => `<line class="gl" y1="${-16 + i * 8}" x1="-16" y2="${-16 + i * 8}" x2="272" stroke-opacity=".07"/>`).join("")}</g>
  <line class="gl gd" x1="-16" y1="232" x2="272" y2="232" pathLength="1"/>
  <line class="gl gd" x1="-16" y1="24" x2="272" y2="24" pathLength="1" stroke-opacity=".5"/>
  <line class="gl gd" x1="${geo.xl_g - 16 / Math.tan(Math.PI / 3)}" y1="248" x2="${geo.xl_top + 24 / Math.tan(Math.PI / 3)}" y2="0" pathLength="1"/>
  <line class="gl gd" x1="${geo.xr_g + 16 / Math.tan(5 * Math.PI / 12)}" y1="248" x2="${geo.xr_top - 24 / Math.tan(5 * Math.PI / 12)}" y2="0" pathLength="1"/>
  <circle class="gl gd" cx="${(geo.Lr[0] + geo.Rr[0]) / 2}" cy="${geo.Lr[1] + Math.sqrt(geo.r ** 2 - ((geo.Rr[0] - geo.Lr[0]) / 2) ** 2)}" r="${geo.r}" pathLength="1" stroke-opacity=".6"/>
  <circle class="gl gd" cx="${geo.hold[0]}" cy="${geo.hold[1]}" r="${geo.hold[2]}" pathLength="1" stroke-opacity=".6"/>
  <g id="gtext" opacity="0"><text class="gt" x="${geo.xl_g + 14}" y="226">60°</text><text class="gt" x="${geo.xr_g - 30}" y="226">75°</text>
  <text class="gt" x="-14" y="20">APEX 44</text><text class="gt" x="${geo.hold[0] + 24}" y="${geo.hold[1] + 3}">HOLD R20</text><text class="gt" x="200" y="245">GRID 8</text></g>
 </g>
 <path id="aout" d="${paths[0]}" fill="none" stroke="#ecebe8" stroke-width="1.2" vector-effect="non-scaling-stroke" pathLength="1"/>
 <path id="afill" d="${paths[0]}" fill="#ecebe8" fill-rule="evenodd" opacity="0"/>
 <path id="hold" d="${paths[1]}" fill="#f2b134"/>
 <clipPath id="wipe"><rect id="wr" x="0" y="0" width="0" height="256"/></clipPath>
 <g clip-path="url(#wipe)"><path id="word" d="${paths[2]}" fill="#ecebe8" fill-rule="evenodd"/></g>
</svg>
<img id="board" class="abs" src="data:image/png;base64,${b64("board/slide-04.png")}">
<div id="end" class="abs" style="width:1280px">
 <div style="position:absolute;left:0;width:1280px;top:466px;display:flex;justify-content:center;gap:60px;align-items:flex-end">
  <div class="chip k"><img src="data:image/png;base64,${b64("kit/alcove-app-icon-512.png")}" style="width:96px;height:96px;outline:1px solid rgba(236,235,232,.16);border-radius:22px"><div class="lbl">App icon</div></div>
  <div class="chip k"><div style="height:96px;display:flex;align-items:flex-end;gap:14px"><img src="data:image/png;base64,${b64("kit/favicon-32.png")}" style="width:32px;image-rendering:pixelated"><img src="data:image/png;base64,${b64("kit/favicon-16.png")}" style="width:16px;image-rendering:pixelated"></div><div class="lbl">32 / 16 px cut</div></div>
  <div class="chip k"><div style="width:96px;height:96px;background:#ecebe8;display:flex;align-items:center;justify-content:center">${rd("v2/alcove-symbol.svg").replace("<svg ", '<svg style="width:72px;height:72px" ').replace(/<title>.*?<\/title>/, "")}</div><div class="lbl">On chalk</div></div>
  <div class="chip k"><div style="width:96px;height:96px;background:#ecebe8;display:flex;align-items:center;justify-content:center">${rd("kit/alcove-symbol-black.svg").replace("<svg ", '<svg style="width:72px;height:72px" ').replace(/<title>.*?<\/title>/, "")}</div><div class="lbl">One colour</div></div>
  <div class="chip k"><div style="display:flex;gap:6px;height:96px;align-items:flex-end">${["#1a1918", "#ecebe8", "#f2b134", "#b8650f"].map((c) => `<div style="width:30px;height:96px;background:${c};outline:1px solid rgba(236,235,232,.18)"></div>`).join("")}</div><div class="lbl">Graphite · chalk · tape · amber</div></div>
 </div>
</div>
<script>
const W=${W}, G=${JSON.stringify(geo)}, sc=152/208, ox=8-G.xl_g*sc, oy=204-232*sc;
const cl=(x)=>Math.max(0,Math.min(1,x)), seg=(t,a,b)=>cl((t-a)/(b-a));
const eo=(x)=>1-Math.pow(1-x,4), eio=(x)=>x<.5?8*x**4:1-Math.pow(-2*x+2,4)/2, ec=(x)=>x<.5?4*x**3:1-Math.pow(-2*x+2,3)/2;
const L=(a,b,x)=>a+(b-a)*x, $=(id)=>document.getElementById(id);
const tiles=[["ca",205],["cb",505],["cc",805]];
// camera states: A close-up, lockup, end-card lockup
const aBox={cx:ox+128*sc, cy:oy+128*sc, h:256*sc};
const camA={cx:aBox.cx, cy:aBox.cy-2, k:520/aBox.h};
const camL={cx:W/2, cy:128, k:900/W};
const camE={cx:W/2, cy:128, k:760/W};
function cam(c, y0){const e=$("cam"); e.style.transform="translate("+(640-c.cx*c.k)+"px,"+((y0??360)-c.cy*c.k)+"px) scale("+c.k+")";}
function mix(a,b,x){return {cx:L(a.cx,b.cx,x), cy:L(a.cy,b.cy,x), k:Math.exp(L(Math.log(a.k),Math.log(b.k),x))};}
window.seek=function(t){
  // S1 concepts 0-2.7
  tiles.forEach(([id,x],i)=>{const e=$(id); const a=eo(seg(t,.15+i*.14,.95+i*.14)); let o=a, dx=0, s=1, y=212+(1-a)*18;
    if(i>0){o*=1-0.72*ec(seg(t,1.45,1.9)); o*=1-ec(seg(t,2.05,2.4));}
    else{const m=ec(seg(t,2.0,2.75)); dx=L(0,300,m); y=L(212,225,m); s=L(1,1.0,m); o*=1-ec(seg(t,2.35,2.8));}
    e.style.opacity=o; e.style.transform="translate("+(x+dx)+"px,"+y+"px) scale("+s+")";});
  $("reca").textContent=t>1.55?"  · recommended":""; $("reca").style.color="#f2b134";
  // S2 construction 2.3-4.9 ; S3 lockup 4.9-7.2 ; S4 board 7.0-9.6 ; S5 end 9.4-11.2
  const camE1=ec(seg(t,4.75,5.75));
  let c=mix(camA,camL,camE1);
  const grow=eo(seg(t,2.3,3.5)); c={...c,k:c.k*(t<4.75?L(0.47,1,grow):1)};
  let y0=360;
  if(t>9.25){const m=ec(seg(t,9.25,10.0)); c=mix(camL,camE,m); y0=L(360,290,m);}
  cam(c,y0);
  const camOp = t<9.25 ? (1-ec(seg(t,7.0,7.5))) : ec(seg(t,9.3,9.8));
  $("cam").style.opacity=cl(seg(t,2.3,2.6))*camOp;
  document.querySelectorAll(".gd").forEach((e,i)=>{e.style.strokeDasharray="1 1"; e.style.strokeDashoffset=1-ec(seg(t,2.45+i*.12,3.25+i*.12));});
  $("grid").setAttribute("opacity", .9*ec(seg(t,2.4,3.0)));
  $("gtext").setAttribute("opacity", ec(seg(t,3.2,3.6)));
  $("guides").setAttribute("opacity", 1-ec(seg(t,4.45,5.0)));
  $("aout").style.strokeDasharray="1 1"; $("aout").style.strokeDashoffset=1-eio(seg(t,2.85,3.75)); $("aout").style.opacity=1-seg(t,4.0,4.2);
  $("afill").setAttribute("opacity", ec(seg(t,3.6,4.1)));
  const h=eo(seg(t,4.0,4.45)); const hx=ox+G.hold[0]*sc, hy=oy+G.hold[1]*sc;
  $("hold").setAttribute("transform","translate("+hx+" "+hy+") scale("+(t<4?0:L(.35,1,h))+") translate("+(-hx)+" "+(-hy)+")");
  $("hold").setAttribute("opacity", seg(t,4.0,4.12));
  const wx=ox+G.xr_g*sc; $("wr").setAttribute("x", wx); $("wr").setAttribute("width", (W-wx)*eio(seg(t,5.35,6.35)));
  $("word").setAttribute("transform","translate("+(-14*(1-eo(seg(t,5.35,6.5))))+" 0)");
  // S4 board
  const b=$("board"); const bi=eo(seg(t,7.15,7.85)), bo=ec(seg(t,9.0,9.45));
  b.style.opacity=bi*(1-bo); b.style.transform="translate(128px,"+(L(10,-40,ec(seg(t,7.15,9.45))))+"px) scale("+L(1.0,1.07,seg(t,7.15,9.45))+")"; b.style.transformOrigin="512px 280px";
  b.style.clipPath="inset(112px 0 56px 0)";
  // S5 end
  document.querySelectorAll(".k").forEach((e,i)=>{const a=eo(seg(t,9.65+i*.1,10.25+i*.1)); e.style.opacity=a; e.style.transform="translateY("+(1-a)*14+"px)";});
  document.body.style.opacity=1-ec(seg(t,10.8,11.2));
};
</script></body></html>`;

const tmp = path.resolve(DIR, "film-page.html");
fs.writeFileSync(tmp, html);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 });
await page.goto("file://" + tmp);
await page.evaluate(() => document.fonts.ready);
if (ONE) {
  await page.evaluate((t) => window.seek(t), +ONE);
  await page.screenshot({ path: PNG });
} else {
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-",
    "-c:v", "libx264", "-crf", "8", "-preset", "slow", "-pix_fmt", "yuv444p", OUT], { stdio: ["pipe", "inherit", "inherit"] });
  const n = Math.round(DUR * FPS);
  for (let i = 0; i < n; i++) {
    await page.evaluate((t) => window.seek(t), i / FPS);
    ff.stdin.write(await page.screenshot({ type: "png" }));
  }
  ff.stdin.end();
  await new Promise((r) => ff.on("close", r));
  console.log("wrote", OUT, n, "frames");
}
await browser.close();
