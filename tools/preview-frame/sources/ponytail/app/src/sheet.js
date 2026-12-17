import { scoreEnd, runningTotals } from './score.js';

const tone = label => (label === 'X' || label === '10' || label === '9' ? 'gold' : label === '8' || label === '7' ? 'red' : label === '6' || label === '5' ? 'blue' : 'dark');

export function chip(label) {
  return `<span class="chip ${tone(label)}">${label}</span>`;
}

export function renderSheet(table, ends, upTo) {
  const totals = runningTotals(ends);
  table.innerHTML = ends
    .map((end, i) => {
      const { scores, total } = scoreEnd(end.arrows);
      const shot = i < upTo;
      return `<tr class="${i === upTo - 1 ? 'now' : ''}${shot ? '' : ' todo'}">
        <td class="n">${i + 1}</td>
        <td class="arrows">${shot ? scores.map(s => chip(s.label)).join('') : ''}</td>
        <td class="t">${shot ? total : ''}</td>
        <td class="rt">${shot ? totals[i] : ''}</td></tr>`;
    })
    .join('');
}
