import { maxDepth, length, clock } from './session.js';
import { drawProfile } from './chart.js';

const $ = (s) => document.querySelector(s);
export async function mount(url = 'data/session.json') {
  const session = await (await fetch(url)).json();
  const { samples } = session;
  $('#site').textContent = `${session.site} · ${session.date}`;
  $('#max').textContent = `${maxDepth(samples).toFixed(1)} m`;
  $('#len').textContent = clock(length(samples));
  const view = drawProfile($('#profile'), samples, { width: 1500, height: 560 });
  return { session, view };
}
