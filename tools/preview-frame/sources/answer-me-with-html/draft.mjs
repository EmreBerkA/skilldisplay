// Writes toast.md, the draft handed to `am render`. The four drawings go in as svg blocks; everything else is the skill's own syntax.
import { writeFileSync } from 'node:fs';
const K = '#111', Y = '#ffe600', R = '#e4122f', B = '#38b6e8', T = '#eda750', CR = '#a65a1c', BU = '#ffd62e';
const ink = (w) => `stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`, INK = ink(6);
const DUR = 11, s = (t) => (t / DUR * 100).toFixed(2) + '%';
const kf = (name, steps) => `@keyframes ${name}{${steps.map(([t, css]) => `${s(t)}{${css}}`).join('')}}.${name}{animation:${name} ${DUR}s linear infinite both}`;
const tr = (x, y, r = 0, sx = 1, sy = 1) => `transform:translate(${x}px,${y}px) rotate(${r}deg) scale(${sx},${sy})`;
// the toast from the side: a slab with a face on its crust and the butter on top
const toast = (mood, id = '') => `<path d="M-92 -14 Q-96 -30 -78 -30 H78 Q96 -30 92 -14 L88 20 Q86 32 74 32 H-74 Q-86 32 -88 20Z" fill="${T}" ${INK}/>
<path d="M-88 14 Q-86 29 -74 29 H74 Q86 29 88 14 Q0 26 -88 14Z" fill="${CR}"/>
<path d="M-82 -28 Q-84 -46 -64 -45 Q-40 -52 -14 -46 Q14 -53 40 -46 Q66 -51 78 -42 Q86 -36 82 -26 Q74 -20 68 -28 Q62 -34 56 -24 Q50 -8 42 -22 Q36 -32 26 -28 Q-10 -26 -30 -28 Q-38 -30 -42 -18 Q-50 -10 -56 -24 Q-60 -30 -66 -26 Q-78 -20 -82 -28Z" fill="${BU}" ${ink(5)}/>
<path d="M-62 -38 Q-40 -44 -22 -40" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
${{ calm: `<circle cx="-26" cy="0" r="6"/><circle cx="26" cy="0" r="6"/><path d="M-10 9 Q0 17 10 9" fill="none" ${ink(4)}/>`,
   shock: `<circle cx="-28" cy="0" r="14" fill="#fff" ${ink(4)}/><circle cx="28" cy="0" r="14" fill="#fff" ${ink(4)}/><circle cx="-28" cy="2" r="5"/><circle cx="28" cy="2" r="5"/><ellipse cx="0" cy="12" rx="7" ry="9"/>`,
   dead: `<path d="M-38 -8 l18 18 m0 -18 l-18 18 M20 -8 l18 18 m0 -18 l-18 18" ${ink(5)}/><path d="M-10 16 Q0 6 10 16" fill="none" ${ink(4)}/>`,
   joy: `<path d="M-38 2 Q-28 -12 -18 2 M18 2 Q28 -12 38 2" fill="none" ${ink(5)}/><path d="M-13 5 Q0 26 13 5Z" fill="${R}" ${ink(4)}/>` }[mood]}`;
const dots = (id, c, g = 16, r = 4.2) => `<pattern id="${id}" width="${g}" height="${g}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="${g / 2}" cy="${g / 2}" r="${r}" fill="${c}"/></pattern>`;
const word = (t, x, y, size, fill, rot = 0, cls = '', anchor = 'middle') => `<g transform="translate(${x} ${y}) rotate(${rot})"><g class="${cls}"><text text-anchor="${anchor}" style="font-family:var(--head-font);font-size:${size}px;letter-spacing:.03em;fill:${fill};stroke:${K};stroke-width:${size / 7}px;paint-order:stroke;stroke-linejoin:round">${t}</text></g></g>`;
const burst = (n, r1, r2, seed = 1) => { let p = ''; for (let i = 0; i < n * 2; i++) { const a = Math.PI * i / n, w = 1 + .16 * Math.sin(i * 7.3 * seed), r = (i % 2 ? r2 : r1) * w; p += `${i ? 'L' : 'M'}${(r * Math.cos(a)).toFixed(1)} ${(r * .72 * Math.sin(a)).toFixed(1)}`; } return p + 'Z'; };
const svg = (w, h, css, body, label) => `\`\`\`svg\n<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="${label}" style="display:block"><style>${css}</style>${body}</svg>\n\`\`\``;

// 1. nudged over the edge
const A = svg(600, 800, kf('a1', [[0, 'opacity:1'], [1.55, 'opacity:1'], [1.56, 'opacity:0'], [11, 'opacity:0']]) + kf('a2', [[0, 'opacity:0'], [1.55, 'opacity:0'], [1.56, 'opacity:1'], [11, 'opacity:1']])
  + kf('ta', [[0, tr(216, 452)], [1.5, tr(216, 452)], [1.95, tr(336, 452)], [2.1, tr(366, 454, 6)], [2.42, tr(400, 492, 42)], [2.72, tr(432, 640, 74)], [2.92, tr(446, 920, 92)], [6.6, tr(446, 920, 92)], [6.61, tr(386, 470, 27)], [11, tr(386, 470, 27)]])
  + kf('arm', [[0, 'transform:translate(-170px,0)'], [1.2, 'transform:translate(-170px,0)'], [1.55, 'transform:translate(-28px,0)'], [1.95, 'transform:translate(90px,0)'], [2.5, 'transform:translate(90px,0)'], [3, 'transform:translate(56px,0)'], [11, 'transform:translate(56px,0)']])
  + kf('oop', [[0, 'transform:scale(0)'], [2.05, 'transform:scale(0)'], [2.2, 'transform:scale(1.18)'], [2.32, 'transform:scale(1)'], [11, 'transform:scale(1)']]),
  `<defs>${dots('d1', '#ffc400')}</defs><rect width="600" height="800" fill="#fff3a6"/><rect width="600" height="800" fill="url(#d1)" opacity=".36"/><path d="M-10 740 H610 V810 H-10Z" fill="#f4e3c1" ${INK}/>
  <g transform="translate(0 40)"><rect x="60" y="40" width="210" height="190" fill="${B}" ${INK}/><path d="M76 210 L140 56 M190 214 L250 84" stroke="#fff" stroke-width="12" opacity=".7"/><path d="M165 40V230M60 135H270" ${INK}/><rect x="46" y="226" width="238" height="20" fill="#fff" ${INK}/></g>
  <rect x="60" y="520" width="34" height="222" fill="#c46b3a" ${INK}/><rect x="300" y="520" width="34" height="222" fill="#c46b3a" ${INK}/><rect x="-20" y="486" width="384" height="36" fill="#f08a4b" ${INK}/><path d="M-10 504H350" stroke="${K}" stroke-width="2.5" opacity=".5"/>
  <g class="ta"><g class="a1">${toast('calm')}</g><g class="a2">${toast('shock')}</g></g>
  <g transform="translate(0 190)"><g class="arm"><path d="M-160 214 H20 Q50 214 52 240 Q52 268 20 270 H-160Z" fill="${R}" ${INK}/><path d="M22 212 Q62 206 98 222 Q134 224 138 240 Q140 258 104 262 Q60 280 22 272Z" fill="#f7c59f" ${INK}/><path d="M98 236 H128 M96 250 H122" ${ink(4)}/><rect x="6" y="206" width="24" height="72" rx="6" fill="#fff" ${INK}/></g></g>
  ${word('OOPS!', 442, 356, 104, Y, -8, 'oop')}`, 'A hand nudges a slice of buttered toast over the edge of a kitchen table');

// 2. half a turn on the way down
const lines = Array.from({ length: 15 }, (_, i) => { const x = 20 + i * 40 + (i * 37 % 17), l = 110 + (i * 53) % 190, y = (i * 191) % 800; return [0, 800, -800].map((o) => `<path d="M${x} ${y + o} v${l}" stroke="#fff" stroke-width="${5 + i % 3 * 2}" stroke-linecap="round"/>`).join(''); }).join('');
const Bp = svg(600, 800, kf('tb', [[0, tr(300, -120, 80)], [2.9, tr(300, -120, 80)], [3.25, tr(300, 300, 98)], [4.05, tr(300, 500, 148)], [4.4, tr(300, 940, 168)], [6.6, tr(300, 940, 168)], [6.61, tr(300, 440, 126)], [11, tr(300, 440, 126)]])
  + kf('sp', [[0, 'transform:translateY(0)'], [2.8, 'transform:translateY(0)'], [4.6, 'transform:translateY(-800px)'], [11, 'transform:translateY(-800px)']])
  + kf('hf', [[0, 'transform:scale(0)'], [3.3, 'transform:scale(0)'], [3.45, 'transform:scale(1.15)'], [3.56, 'transform:scale(1)'], [11, 'transform:scale(1)']]),
  `<defs>${dots('d2', '#0b86bd')}</defs><rect width="600" height="800" fill="${B}"/><rect width="600" height="800" fill="url(#d2)" opacity=".22"/><g class="sp" opacity=".8">${lines}</g>
  <path d="M300 268 A172 172 0 1 1 262 608" fill="none" ${ink(26)}/><path d="M300 268 A172 172 0 1 1 262 608" fill="none" stroke="${Y}" stroke-width="13" stroke-linecap="round"/><path d="M284 566 L206 588 L268 648Z" fill="${Y}" ${INK}/>
  <g class="tb">${toast('shock')}</g>${word('HALF A TURN', 300, 168, 106, '#fff', -4, 'hf')}`, 'The toast makes half a turn as it falls');

// 3. out of height
const X_ = `<g transform="rotate(180)"><path d="M-38 -8 l18 18 m0 -18 l-18 18 M20 -8 l18 18 m0 -18 l-18 18" ${ink(5)}/><path d="M-10 18 Q0 8 10 18" fill="none" ${ink(4)}/></g>`;
const C = svg(600, 800, kf('tc', [[0, tr(300, -120, 160)], [4.55, tr(300, -120, 160)], [4.9, tr(300, 622, 180)], [4.95, tr(300, 642, 180, 1.22, .62)], [5.06, tr(300, 612, 180, .95, 1.08)], [5.18, tr(300, 622, 180)], [11, tr(300, 622, 180)]])
  + kf('bu', [[0, 'transform:scale(0)'], [4.9, 'transform:scale(0)'], [5.02, 'transform:scale(1.12)'], [5.16, 'transform:scale(1)'], [11, 'transform:scale(1)']])
  + kf('pu', [[0, 'transform:scale(0,1)'], [4.91, 'transform:scale(0,1)'], [5.08, 'transform:scale(1.08,1)'], [5.23, 'transform:scale(1,1)'], [11, 'transform:scale(1,1)']]),
  `<defs>${dots('d3', '#b30a22')}</defs><rect width="600" height="800" fill="#ff4d5e"/><rect width="600" height="800" fill="url(#d3)" opacity=".25"/><path d="M-10 632 H610 V810 H-10Z" fill="#f4e3c1" ${INK}/><path d="M60 632 L-40 810 M200 632 L150 810 M345 632 L360 810 M485 632 L560 810 M-10 706 H610" stroke="${K}" stroke-width="3" opacity=".35"/>
  <g transform="translate(300 340) scale(1.06)"><g class="bu"><path d="${burst(13, 262, 176)}" fill="${Y}" ${ink(8)}/><path d="${burst(13, 262, 176)}" fill="#fff" transform="scale(.8)"/></g></g>
  <g transform="translate(300 668)"><g class="pu"><path d="M-190 0 Q-198 -20 -146 -18 H146 Q202 -20 188 4 Q180 24 130 16 Q104 8 90 28 Q70 46 52 22 Q0 8 -52 20 Q-74 38 -94 18 Q-180 26 -190 0Z" fill="${BU}" ${INK}/></g></g>
  <g class="tc">${toast('dead').replace(/<path d="M-38 -8[\s\S]*$/, X_)}</g>${word('SPLAT!', 300, 376, 128, R, -7, 'bu')}`, 'Splat. It lands on the butter');

// 4. the taller table: 190 px to the metre
const FY = 740, TY = 170, q = .8, td = (x, y, r = 0, a = 1, b = 1) => tr(x, y, r, a * q, b * q);
const D = svg(600, 800, kf('td', [[0, td(330, TY - 26)], [6.2, td(330, TY - 26)], [6.62, td(412, TY - 26)], [6.8, td(438, TY - 18, 14)], [7.05, td(462, TY + 34, 66)], [7.4, td(476, TY + 176, 154)], [7.8, td(480, TY + 370, 264)], [8.1, td(480, FY - 28, 360)], [8.15, td(480, FY - 20, 360, 1.14, .74)], [8.26, td(480, FY - 40, 360, .96, 1.06)], [8.38, td(480, FY - 28, 360)], [11, td(480, FY - 28, 360)]])
  + kf('ar', [[0, 'transform:none'], [6.2, 'transform:none'], [6.62, 'transform:translate(78px,0)'], [7.1, 'transform:translate(78px,0)'], [7.7, 'transform:none'], [11, 'transform:none']])
  + kf('dg', [[0, 'transform:rotate(0)'], [6.7, 'transform:rotate(0)'], [6.95, 'transform:rotate(-24deg)'], [7.4, 'transform:rotate(-24deg)'], [8.1, 'transform:rotate(4deg)'], [8.5, 'transform:rotate(4deg)'], [8.8, 'transform:rotate(17deg)'], [11, 'transform:rotate(17deg)']])
  + kf('m1', [[0, 'opacity:1'], [8.1, 'opacity:1'], [8.11, 'opacity:0'], [11, 'opacity:0']]) + kf('m2', [[0, 'opacity:0'], [8.1, 'opacity:0'], [8.11, 'opacity:1'], [11, 'opacity:1']])
  + kf('ya', [[0, 'transform:scale(0)'], [8.13, 'transform:scale(0)'], [8.3, 'transform:scale(1.15)'], [8.42, 'transform:scale(1)'], [11, 'transform:scale(1)']]),
  `<defs>${dots('d4', '#7fd3a3')}</defs><rect width="600" height="800" fill="#d9f5e3"/><rect width="600" height="800" fill="url(#d4)" opacity=".34"/><path d="M-10 ${FY} H610 V810 H-10Z" fill="#f4e3c1" ${INK}/>
  <g fill="#c46b3a" ${INK}><rect x="204" y="${TY + 26}" width="26" height="${FY - TY - 26}"/><rect x="354" y="${TY + 26}" width="26" height="${FY - TY - 26}"/><rect x="218" y="${TY + 290}" width="148" height="18"/></g>
  <g fill="#f08a4b" ${INK}><rect x="18" y="${TY + 96}" width="20" height="${FY - TY - 96}"/><rect x="128" y="${TY + 96}" width="20" height="${FY - TY - 96}"/>${[190, 280, 370, 460].map((d) => `<rect x="26" y="${TY + d}" width="114" height="13"/>`).join('')}<rect x="10" y="${TY - 70}" width="18" height="170"/><rect x="6" y="${TY + 80}" width="150" height="20"/></g>
  <g transform="translate(-56 ${TY}) scale(.76)"><path d="M118 104 V-20 Q120 -66 172 -66 Q226 -66 228 -20 V104Z" fill="${R}" ${INK}/><path d="M140 66 H262 Q292 68 292 100 V210 H248 V112 H140Z" fill="#2b4a8f" ${INK}/><path d="M246 210 H300 Q330 214 328 236 H246Z" fill="#fff" ${INK}/>
    <circle cx="176" cy="-122" r="60" fill="#f7c59f" ${INK}/><path d="M116 -128 Q112 -192 178 -190 Q236 -190 234 -142 Q206 -150 196 -166 Q170 -140 138 -146 Q130 -120 116 -128Z" fill="#5b3419" ${INK}/><circle cx="188" cy="-122" r="6"/><circle cx="220" cy="-122" r="6"/><path d="M188 -98 Q206 -84 222 -98" fill="none" ${ink(5)}/><path d="M206 -116 Q216 -108 206 -106" fill="none" ${ink(4)}/></g>
  <rect x="180" y="${TY}" width="226" height="28" fill="#f08a4b" ${INK}/>
  <path d="M566 ${TY + 3} V${FY - 6} M550 ${TY + 3} H582 M550 ${FY - 6} H582" ${INK}/>${word('3 m', 526, 330, 62, '#fff')}
  <g class="td"><g class="m1">${toast('calm')}</g><g class="m2">${toast('joy')}</g></g>
  <g class="ar"><path d="M78 ${TY - 34} Q120 ${TY - 6} 206 ${TY - 40} L212 ${TY - 10} Q120 ${TY + 34} 62 ${TY + 2}Z" fill="${R}" ${INK}/><path d="M206 ${TY - 44} Q236 ${TY - 50} 258 ${TY - 34} Q264 ${TY - 22} 254 ${TY - 14} Q234 ${TY - 2} 208 ${TY - 8}Z" fill="#f7c59f" ${INK}/></g>
  <g transform="translate(-508 ${FY - 860})" fill="#fff"><path d="M766 846 Q722 840 728 798" fill="none" ${ink(18)}/><path d="M766 846 Q722 840 728 798" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M770 860 V790 Q766 736 812 734 Q850 736 852 780 V860Z" ${INK}/><path d="M812 860 V826" ${ink(4)}/>
    <g style="transform-origin:826px 740px" class="dg"><path d="M784 726 Q782 668 832 668 Q862 668 872 692 L912 704 Q922 724 900 734 Q850 752 820 748 Q786 746 784 726Z" ${INK}/><path d="M800 674 Q772 676 772 724 Q790 738 806 718 Q812 692 800 674Z" fill="#5b3419" ${INK}/><circle cx="908" cy="708" r="10" fill="${K}"/><circle cx="852" cy="700" r="6" fill="${K}"/><path d="M840 682 L860 678" ${ink(4)}/><path d="M866 732 Q884 734 900 726" fill="none" ${ink(4)}/></g></g>
  
  ${word('TA-DA!', 446, FY - 246, 98, Y, -7, 'ya')}`, 'At a table three metres high the toast makes a full turn and lands butter side up. The dog is disappointed');

writeFileSync('toast.md', `---
template: sheet
theme: comic
title: Why does toast always land butter side down?
file: toast
cols: 4
---
The toast is not against you. Your table is too short.

## It slips
${A}

## It turns
${Bp}

## It runs out of height
${C}

## Get a taller table
${D}

## 21,000 drops by schoolchildren {span=4}
\`\`\`chart bar horizontal unit=%
* Butter down | 62
Butter up | 38
\`\`\`
A 3 m table gives the toast time for a full turn. Source: Robert Matthews.
`);
