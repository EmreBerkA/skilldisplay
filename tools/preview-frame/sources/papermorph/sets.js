// The painted panel of a Greek jar, built up in cut paper: rings of sky round the sun, the sea, the tower, the people
// who watched. It goes into the kit's books/<book>/art/sets.js in place of its sample room(): the kit's head of that
// file (the paper filter DEFS and P()) and its last lines stay as they are, with const SETS = { panel, jar }.
let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const CLAY = '#c4592b', INK = '#17110f', CREAM = '#f2e2bd', RED = '#8e2a1b', OCH = '#dc9a45';
const ring = (cx, cy, r, amp, n, ph = 0) => { let d = ''; for (let i = 0; i <= 360; i++) { const a = i * Math.PI / 180, q = r + amp * Math.pow(Math.abs(Math.sin(a * n / 2 + ph)), .7) + (rnd() - .5) * 2; d += `${i ? 'L' : 'M'}${(cx + q * Math.cos(a)).toFixed(1)},${(cy + q * Math.sin(a)).toFixed(1)}`; } return d + 'Z'; };
// running-dog wave: the Greek painters' sea
const dog = (x0, x1, y, s, bottom) => { let d = `M${x0},${bottom} L${x0},${y}`; for (let x = x0; x < x1; x += 2 * s) d += ` C${x + s * .5},${y} ${x + s * .7},${y - s * 1.25} ${x + s * 1.35},${y - s * 1.2} C${x + s * 1.95},${y - s * 1.15} ${x + s * 2.0},${y - s * .35} ${x + s * 1.45},${y - s * .38} C${x + s * 1.15},${y - s * .42} ${x + s * 1.2},${y - s * .8} ${x + s * 1.45},${y - s * .75} C${x + s * 1.1},${y - s * 1.0} ${x + s * .85},${y - s * .1} ${x + 2 * s},${y}`; return d + ` L${x1},${bottom} Z`; };
const meander = (x0, x1, y, h, c, w) => { let d = ''; const u = h / 4; for (let x = x0; x < x1 - 5 * u; x += 5 * u) d += `M${x},${y + h} V${y} H${x + 4 * u} V${y + 3 * u} H${x + 2 * u} V${y + 2 * u} M${x},${y + h} H${x + 5 * u}`; return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`; };
const SUN = [932, -529];   // on the far sheet (k .55): it stands at (1040, -1330) when the camera gets there
function watcher(x, y, s, flip, robe, arm, stripe) {   // someone on the shore, one arm up
  const l = `stroke="${CREAM}" stroke-width="2.6" fill="none" stroke-linecap="round"`;
  const up = arm ? `<path d="M10,-150 L62,-236 L72,-232 L70,-222 L40,-134 Z" fill="${INK}"/><path d="M62,-236 l4,-24 l6,2 l-1,14 l8,-14 l5,4 l-7,16 l-5,12 Z" fill="${INK}"/>` : `<path d="M14,-146 L52,-112 L34,-66 L24,-72 L32,-106 L4,-122 Z" fill="${INK}"/>`;
  return P(`<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s})">${up}
    <path d="M-30,0 C-36,-60 -34,-116 -26,-152 C-14,-166 16,-166 26,-150 C34,-110 38,-60 40,0 Z" fill="${robe}"/>
    <path d="M-14,-158 L-16,-176 C-30,-186 -28,-216 -4,-218 C12,-219 20,-208 20,-200 L30,-186 L22,-182 L22,-172 C20,-164 12,-164 8,-164 L10,-154 Z" fill="${INK}"/>
    <path d="M-18,-150 C-10,-100 -16,-50 -12,-4 M0,-152 C10,-100 2,-50 8,-4 M16,-150 C24,-100 20,-50 26,-4" ${l} opacity="${robe === CREAM ? 0 : .9}"/>${robe === CREAM ? `<path d="M-18,-150 C-10,-100 -16,-50 -12,-4 M0,-152 C10,-100 2,-50 8,-4 M16,-150 C24,-100 20,-50 26,-4" stroke="${INK}" stroke-width="2.4" fill="none"/>` : ''}
    <path d="M-33,-22 H39 M-33,-13 H39" stroke="${stripe}" stroke-width="4"/><path d="M-24,-200 C-10,-206 8,-206 19,-200" stroke="${RED}" stroke-width="5" fill="none"/>
    <path d="M4,-194 q8,-7 15,0 q-7,5 -15,0 Z" fill="${CREAM}"/><circle cx="12" cy="-194" r="2.6" fill="${INK}"/></g>`);
}
function panel() {
  let rings = P(`<rect x="-900" y="-1500" width="3600" height="2600" fill="#5a1d12"/>`, 'paperBig');
  for (const [r, a, n, c] of [[2150, 26, 64, '#74271a'], [1720, 24, 56, '#8e3520'], [1340, 22, 48, '#aa4525'], [1010, 20, 40, CLAY], [740, 18, 34, '#d5763a'], [520, 16, 28, '#e59a4c'], [350, 14, 22, '#f0bd6c']]) rings += P(`<path d="${ring(...SUN, r, a, n)}" fill="${c}"/>`, 'paperBig');
  let rays = ''; for (let i = 0; i < 36; i++) { const a = i * 10 * Math.PI / 180, r0 = 262, r1 = i % 2 ? 330 : 304, w = .052; rays += `<path d="M${SUN[0] + r0 * Math.cos(a - w)},${SUN[1] + r0 * Math.sin(a - w)} L${SUN[0] + r1 * Math.cos(a)},${SUN[1] + r1 * Math.sin(a)} L${SUN[0] + r0 * Math.cos(a + w)},${SUN[1] + r0 * Math.sin(a + w)} Z" fill="${i % 2 ? RED : INK}"/>`; }
  rings += P(rays) + P(`<circle cx="${SUN[0]}" cy="${SUN[1]}" r="236" fill="${CREAM}"/>`, 'paperBig') + `<circle cx="${SUN[0]}" cy="${SUN[1]}" r="214" fill="none" stroke="${OCH}" stroke-width="5"/>`;
  let sp = ''; const cloud = (x, y, s, c, l) => P(`<g transform="translate(${x},${y}) scale(${s})"><path d="M-210,30 C-250,28 -250,-26 -204,-28 C-200,-78 -128,-90 -104,-50 C-84,-110 6,-116 30,-62 C62,-98 128,-82 128,-36 C176,-44 210,-4 184,30 Z" fill="${c}"/><path d="M-176,6 c-2,-30 40,-30 38,-4 c-2,16 -24,14 -22,0 M-70,-14 c-4,-46 62,-46 58,-6 c-3,24 -36,20 -32,-2 M62,-6 c-2,-38 52,-38 48,-4 c-3,20 -30,16 -26,-2" fill="none" stroke="${l}" stroke-width="7" stroke-linecap="round"/></g>`);
  const clouds = cloud(260, -330, 1.15, CREAM, RED) + cloud(1500, -150, 1.3, CREAM, RED) + cloud(420, -1010, 1.0, CREAM, RED) + cloud(1620, -880, 1.2, CREAM, RED) + cloud(60, -1520, .9, CREAM, RED);
  const sea0 = P(`<path d="${dog(-900, 2700, 610, 46, 1100)}" fill="#6a2a1a"/>`, 'paperBig'), ship = P(`<g transform="translate(1240,600)"><path d="M-6,-10 V-236 H6 V-10 Z" fill="${INK}"/><path d="M-118,-222 H122 C132,-160 130,-110 104,-74 C40,-58 -40,-58 -100,-74 C-128,-110 -130,-160 -118,-222 Z" fill="${CREAM}"/>${[-78, -38, 2, 42, 82].map(x => `<path d="M${x},-221 C${x - 6},-170 ${x - 5},-120 ${x * .86},-66" stroke="${RED}" stroke-width="9" fill="none"/>`).join('')}<path d="M-230,-62 C-226,-10 -170,34 -110,40 H130 C190,30 226,-20 236,-92 C214,-70 196,-40 160,-26 H-150 C-190,-30 -204,-50 -230,-62 Z" fill="${INK}"/><path d="M-140,-8 H170 M-130,6 H156" stroke="${CREAM}" stroke-width="3"/><path d="M-196,-22 q22,-20 44,0 q-22,16 -44,0 Z" fill="${CREAM}"/><circle cx="-174" cy="-22" r="7" fill="${INK}"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${-96 + i * 27},10 l-34,62" stroke="${INK}" stroke-width="5"/>`).join('')}</g>`);
  const sea1 = P(`<path d="${dog(-900, 2700, 700, 62, 1100)}" fill="#46190f"/>`, 'paperBig');
  // the tower of the labyrinth, its plan cut into the wall
  const T = 60; let br = ''; for (let r = 0; r < 11; r++) for (let c = 0; c < 6; c++) if (r < 3 || r > 7 || c < 1 || c > 4) br += `<path d="M${T - 196 + c * 66 + (r % 2) * 30},${180 + r * 54} h52" stroke="${CREAM}" stroke-width="3" opacity=".75"/>`;
  const lab = `<g transform="translate(${T},470)" fill="none" stroke="${CREAM}" stroke-width="7"><path d="M-104,104 V-104 H104 V104 H-78 V-78 H78 V78 H-52 V-52 H52 V52 H-26 V-26 H26 V22"/></g>`;
  const tower = P(`<path d="M${T - 220},1100 L${T - 196},150 H${T + 196} L${T + 220},1100 Z" fill="${INK}"/>`, 'paperBig') + br + lab + P(`<path d="M${T - 244},156 V84 H${T + 244} V156 Z" fill="${RED}"/>`) + meander(T - 232, T + 246, 98, 44, CREAM, 6) + P(`<rect x="${T - 260}" y="62" width="520" height="26" fill="${INK}"/>`);
  const shore = P(`<path d="M300,1100 L340,812 C520,770 700,800 900,782 C1100,770 1320,806 1540,776 C1760,760 2000,790 2700,770 V1100 Z" fill="#8e3520"/>`, 'paperBig') + P(`<path d="M260,1100 L320,872 C560,846 900,868 1200,850 C1500,836 1900,860 2700,840 V1100 Z" fill="${INK}"/>`, 'paperBig');
  const crowd = watcher(620, 862, 1.18, 0, RED, 1, CREAM) + watcher(760, 868, 1.0, 0, CREAM, 1, RED) + watcher(905, 858, 1.24, 0, INK, 0, OCH) + watcher(1110, 860, 1.16, 1, OCH, 1, INK) + watcher(1250, 862, 1.02, 1, RED, 1, CREAM) + watcher(1390, 856, 1.22, 1, INK, 1, OCH);
  return [
    { name: 'sky', k: .55, box: [-900, -1500, 3600, 2600], scale: 1.4, svg: rings },
    { name: 'clouds', k: .7, box: [-300, -1800, 2400, 1900], scale: 1.4, svg: clouds },
    { name: 'far', k: .8, box: [-600, 300, 2900, 800], scale: 1.4, svg: sea0 + ship },
    { name: 'near', k: .92, box: [-600, 560, 2900, 540], scale: 1.4, svg: sea1 },
    { name: 'tower', k: 1, stage: true, box: [-240, 40, 620, 1060], scale: 2, svg: tower },
    { name: 'shore', k: 1.02, box: [200, 540, 2300, 560], scale: 1.8, svg: shore + crowd },
  ];
}
// the room at night: a wall, a plinth, and the jar whose picture this is. The panel is left open; the film shows through.
function jar() {
  const wall = P(`<rect x="-200" y="-200" width="2000" height="1300" fill="#6b5a4c"/>`, 'paperBig') + P(`<rect x="-200" y="858" width="2000" height="240" fill="#4a3d33"/>`, 'paperBig') + P(`<path d="M470,1100 V828 H1130 V1100 Z" fill="#e9dfc9"/>`, 'paperBig') + P(`<rect x="446" y="806" width="708" height="34" fill="#f6eedd"/>`);
  const hand = s => `<path d="M${800 + s * 96},96 C${800 + s * 250},70 ${800 + s * 330},150 ${800 + s * 268},262 L${800 + s * 226},250 C${800 + s * 270},166 ${800 + s * 220},124 ${800 + s * 100},140 Z" fill="${INK}"/>`;
  const BODY = 'M668,20 H932 C936,40 930,52 918,58 C904,96 902,128 912,160 C1010,190 1116,262 1112,420 C1106,590 1010,704 906,752 C900,766 920,778 936,790 V812 H664 V790 C680,778 700,766 694,752 C590,704 494,590 488,420 C484,262 590,190 688,160 C698,128 696,96 682,58 C670,52 664,40 668,20 Z';
  const HOLE = 'M610,250 H990 L974,610 H626 Z';
  let tong = ''; for (let i = 0; i < 17; i++) tong += `<path d="M${694 + i * 13.3},166 q4.5,30 9,0 Z" fill="${i % 2 ? RED : CREAM}"/>`;
  let rayz = ''; for (let i = 0; i < 13; i++) rayz += `<path d="M${694 + i * 16.4},752 L${700 + i * 16.4},704 L${708 + i * 16.4},752 Z" fill="${CLAY}"/>`;
  const palm = (x, y, s) => { let q = ''; for (let i = -3; i <= 3; i++) q += `<path d="M0,0 C${i * 5 - 5},-14 ${i * 9 - 4},-30 ${i * 10},-34 C${i * 9 + 5},-28 ${i * 5 + 5},-12 0,0 Z" fill="${i % 2 ? RED : INK}"/>`; return `<g transform="translate(${x},${y}) scale(${s})">${q}</g>`; };
  const neck = `<path d="M700,66 C692,96 692,124 702,152 H898 C908,124 908,96 900,66 Z" fill="${CLAY}"/>${[730, 765, 800, 835, 870].map((x, i) => i % 2 ? `<g transform="rotate(180 ${x} 108)">${palm(x, 126, 1)}</g>` : palm(x, 126, 1)).join('')}`;
  const body = P(hand(1) + hand(-1), 'paperBig') + P(`<path fill-rule="evenodd" d="${BODY} ${HOLE}" fill="${INK}"/>`, 'paperBig') + neck + tong + rayz
    + `<path d="${HOLE}" fill="none" stroke="${CLAY}" stroke-width="13"/><path d="${HOLE}" fill="none" stroke="${INK}" stroke-width="3"/>` + `<path d="M560,640 C620,690 980,690 1040,640 M546,622 C620,672 980,672 1054,622" fill="none" stroke="${RED}" stroke-width="5"/>`
    + `<path d="M520,330 C510,430 530,540 590,620" fill="none" stroke="#6a5648" stroke-width="16" stroke-linecap="round" opacity=".55"/><path d="M1076,330 C1084,420 1064,520 1016,600" fill="none" stroke="#6a5648" stroke-width="7" stroke-linecap="round" opacity=".4"/>` + meander(604, 1000, 214, 26, CLAY, 4).replace('<path', '<path clip-path="none"');
  return [
    { name: 'wall', k: 1, box: [-200, -200, 2000, 1300], scale: 1.4, svg: wall, soft: false },
    { name: 'jar', k: 1, stage: true, box: [420, 0, 760, 830], scale: 2.4, svg: body, soft: false },
  ];
}
