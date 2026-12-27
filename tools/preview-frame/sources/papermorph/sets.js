// The paper town, five layers and a front hedge. It goes into the kit's books/<book>/art/sets.js in place of its sample
// room(): the kit's own head of that file (the paper filter DEFS and P()) and its last lines stay as they are, with
// const SETS = { town }.
let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const torn = (x0, x1, y, amp, step, bottom) => { let d = `M${x0},${bottom} L${x0},${y}`; for (let x = x0; x <= x1; x += step) d += ` L${x},${(y + (rnd() - .5) * amp).toFixed(1)}`; return d + ` L${x1},${bottom} Z`; };
const star = (x, y, r, a = 0) => { let d = ''; for (let i = 0; i < 10; i++) { const q = (i * 36 - 90 + a) * Math.PI / 180, k = i % 2 ? r * .46 : r; d += `${i ? 'L' : 'M'}${(x + Math.cos(q) * k).toFixed(1)},${(y + Math.sin(q) * k).toFixed(1)}`; } return d + 'Z'; };

// a paper town at night
function town() {
  let sky = P(`<rect x="-150" y="-460" width="1900" height="1500" fill="#16304a"/>`, 'paperBig');
  for (const [y, c] of [[-160, '#1b3a57'], [90, '#224663'], [300, '#2d5870'], [470, '#3f7080']]) sky += P(`<path d="${torn(-150, 1750, y, 26, 46, 1040)}" fill="${c}"/>`, 'paperBig');
  for (let i = 0; i < 46; i++) { const x = -100 + rnd() * 1800, y = -420 + rnd() * 760, r = 5 + rnd() * rnd() * 15; sky += P(`<path d="${star(x, y, r, rnd() * 70)}" fill="${['#f1dfae', '#e8c987', '#f6ecd2'][i % 3]}"/>`); }
  const cl = (x, y, s, c) => P(`<g transform="translate(${x},${y}) scale(${s})"><path d="M-150,40 C-190,40 -196,-8 -150,-12 C-150,-56 -84,-66 -62,-34 C-40,-88 44,-84 56,-30 C84,-54 136,-36 130,-4 C172,-2 170,40 130,40 Z" fill="${c}"/></g>`);
  const clouds = cl(330, -150, 1.25, '#6f94a0') + cl(1430, -20, 1.5, '#587f92') + cl(760, 110, .9, '#587f92') + cl(90, 90, 1.0, '#6f94a0') + cl(1290, -330, .8, '#6f94a0');
  const hills = P(`<path d="M-150,640 C100,470 330,520 520,590 C760,430 1010,450 1190,560 C1380,480 1600,500 1750,580 L1750,960 L-150,960 Z" fill="#274b57"/>`, 'paperBig') + P(`<path d="M-150,720 C160,590 420,660 640,700 C900,590 1200,610 1750,690 L1750,960 L-150,960 Z" fill="#1f3f48"/>`, 'paperBig');
  const house = (x, w, h, wall, roof, door, seed) => { let s = ''; const top = 800 - h;
    s += P(`<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${wall}"/>`);
    s += P(`<path d="M${x - 24},${top + 8} L${x + w / 2},${top - w * .52} L${x + w + 24},${top + 8} Z" fill="${roof}"/>`);
    for (let r = 1; r < 5; r++) { const yy = top + 8 - r * w * .1, hw = (w / 2 + 24) * (1 - r * .1 / .52 * .98); s += `<path d="M${x + w / 2 - hw},${yy} H${x + w / 2 + hw}" stroke="#00000030" stroke-width="4" stroke-dasharray="22 5"/>`; }
    s += P(`<rect x="${x + w * .68}" y="${top - w * .44}" width="34" height="${w * .30}" fill="${wall}"/><rect x="${x + w * .68 - 6}" y="${top - w * .44 - 10}" width="46" height="14" fill="${roof}"/>`);
    const cols = w > 230 ? 3 : 2, gap = w / cols;
    for (let yy = top + 44; yy < 800 - 150; yy += 118) for (let c = 0; c < cols; c++) { const lit = ((seed = (seed * 31 + 7) % 97) % 5) < 3, wx = x + gap * c + gap / 2 - 26;
      s += P(`<rect x="${wx - 8}" y="${yy - 8}" width="68" height="84" fill="#efe3c6"/><rect x="${wx}" y="${yy}" width="52" height="66" fill="${lit ? '#f0b84e' : '#36566a'}"/><path d="M${wx + 26},${yy} v66 M${wx},${yy + 32} h52" stroke="#efe3c6" stroke-width="6"/><rect x="${wx - 13}" y="${yy + 72}" width="78" height="11" fill="${roof}"/>`); }
    s += P(`<path d="M${x + w / 2 - 34},800 v-92 a34,34 0 0 1 68,0 v92 Z" fill="${door}"/><circle cx="${x + w / 2 + 18}" cy="744" r="5" fill="#f0c86a"/>`);
    return s; };
  const houses = house(-120, 250, 400, '#b5654a', '#5b2f3c', '#2d4d59', 5) + house(140, 200, 300, '#d3a05a', '#7a3f35', '#6d3040', 11) + house(352, 270, 470, '#7d8f86', '#3b4a5c', '#8f4636', 23)
    + house(640, 210, 330, '#c5795c', '#4a3247', '#33525e', 31) + house(1210, 240, 430, '#d0a468', '#6b3640', '#35505a', 47) + house(1465, 260, 330, '#8c6a74', '#3c3148', '#b0763f', 59);
  let cob = ''; for (let r = 0; r < 6; r++) for (let x = -140 + (r % 2) * 40; x < 1740; x += 82) cob += `<rect x="${(x + rnd() * 6).toFixed(0)}" y="${812 + r * 32}" width="${(70 + rnd() * 8).toFixed(0)}" height="25" rx="9" fill="${['#5b6a70', '#64747a', '#536268'][Math.floor(rnd() * 3)]}"/>`;
  const street = P(`<rect x="-150" y="790" width="1900" height="260" fill="#44545b"/>`, 'paperBig') + P(cob);
  const lampPost = (x, h) => P(`<path d="M${x - 9},800 L${x - 6},${800 - h} H${x + 6} L${x + 9},800 Z" fill="#1c2c33"/><path d="M${x - 24},800 q24,-30 48,0 Z" fill="#1c2c33"/><path d="M${x - 34},${800 - h - 76} L${x + 34},${800 - h - 76} L${x + 22},${800 - h} L${x - 22},${800 - h} Z" fill="#f3c25c"/><path d="M${x - 44},${800 - h - 74} L${x},${800 - h - 112} L${x + 44},${800 - h - 74} Z" fill="#1c2c33"/><path d="M${x},${800 - h - 76} V${800 - h}" stroke="#1c2c33" stroke-width="5"/>`);
  const lamps = lampPost(230, 420) + lampPost(880, 420);
  const bush = (x, s, c) => P(`<g transform="translate(${x},930) scale(${s})"><path d="M-170,60 C-190,-30 -120,-70 -86,-46 C-60,-110 30,-110 50,-54 C90,-90 170,-50 160,60 Z" fill="${c}"/></g>`);
  const front = bush(60, 1.2, '#12262c') + bush(1580, 1.35, '#12262c') + bush(1300, .7, '#18323a');
  return [
    { name: 'sky', k: .35, box: [-150, -460, 1900, 1500], scale: 1.4, svg: sky },
    { name: 'clouds', k: .55, box: [-150, -460, 1900, 720], scale: 1.4, svg: clouds },
    { name: 'hills', k: .6, box: [-150, 400, 1900, 560], scale: 1.4, svg: hills },
    { name: 'houses', k: .84, box: [-160, 60, 1920, 760], scale: 1.8, svg: houses },
    { name: 'street', k: 1, stage: true, box: [-150, 270, 1900, 780], scale: 1.8, svg: street + lamps },
    { name: 'front', k: 1.18, box: [-200, 780, 2000, 260], scale: 1.4, soft: false, svg: front },
  ];
}
