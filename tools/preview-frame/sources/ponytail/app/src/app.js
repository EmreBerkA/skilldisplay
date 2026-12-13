import { drawFace, drawEnd, el } from './target.js';
import { renderSheet, chip } from './sheet.js';
import { scoreArrow, scoreEnd, runningTotals, countLabel } from './score.js';
import { polar, clockLabel, fmtCm } from './geometry.js';

// Builds the end view once; show(end, count) redraws it with the first `count` arrows of that end.
export function mount(root, session) {
  const $ = sel => root.querySelector(sel);
  const svg = $('#target');
  drawFace(svg);
  const layer = el('g', { class: 'arrows' }, svg);
  const fit = () => root.querySelector('.scale').style.setProperty('--cm10', `${svg.getScreenCTM().a * 10}px`);
  fit();
  addEventListener('resize', fit);

  function show(index, count = 6) {
    const ends = session.ends.slice(0, index + 1);
    const end = { arrows: session.ends[index].arrows.slice(0, count) };
    layer.replaceChildren();
    drawEnd(layer, end);

    const { scores, total } = scoreEnd(end.arrows);
    $('#end-no').textContent = `End ${index + 1}`;
    $('#end-of').textContent = `of ${session.ends.length}`;
    $('#end-total').textContent = total;
    $('#end-chips').innerHTML = scores.map(s => chip(s.label)).join('') + '<span class="chip empty"></span>'.repeat(6 - scores.length);

    const totals = runningTotals([...ends.slice(0, -1), end]);
    $('#total').textContent = totals[totals.length - 1];
    $('#tens').textContent = countLabel(ends.slice(0, -1).concat(end), '10') + countLabel(ends.slice(0, -1).concat(end), 'X');
    $('#xs').textContent = countLabel(ends.slice(0, -1).concat(end), 'X');
    renderSheet($('#sheet'), [...session.ends.slice(0, index), end, ...session.ends.slice(index + 1)], index + 1);

    const last = end.arrows[end.arrows.length - 1];
    if (last) {
      const p = polar(last);
      $('#last').textContent = `${scoreArrow(last).label} at ${clockLabel(p.angle)}, ${fmtCm(p.r)} out`;
    } else $('#last').textContent = '–';
  }
  return { show };
}

if (typeof window !== 'undefined' && !window.FILM) {
  const session = await (await fetch('data/session.json')).json();
  const view = mount(document, session);
  let i = session.ends.length - 1;
  view.show(i);
  document.querySelector('#prev').onclick = () => view.show((i = Math.max(0, i - 1)));
  document.querySelector('#next').onclick = () => view.show((i = Math.min(session.ends.length - 1, i + 1)));
}
