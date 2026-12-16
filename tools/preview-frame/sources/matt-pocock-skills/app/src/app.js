import { drawJar } from './chart.js';
import { feedings, peak, clock } from './log.js';

const log = await (await fetch('data/log.json')).json();
document.querySelector('#jar').textContent = log.jar;
const svg = document.querySelector('svg');
drawJar(svg, log, { x: 40, y: 30, w: 1040, h: 420 });

const list = document.querySelector('#feedings');
for (const f of feedings(log)) {
  const p = peak(f.samples);
  const li = document.createElement('li');
  li.innerHTML = `<b>Feeding ${f.n}</b> fed ${clock(f.fedAt)} · peak ${clock(p.t)}, ${p.mm} mm`;
  list.appendChild(li);
}
