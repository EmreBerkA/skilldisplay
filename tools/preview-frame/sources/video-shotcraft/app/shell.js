// Shared sidebar for the Saggar demo app (invented product, fictional studio data).
const LOGO = `<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
  <path d="M6 25 V12 a9 9 0 0 1 18 0 V25 Z" fill="none" stroke="#1f1b17" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M11 25 v-6 a4 4 0 0 1 8 0 v6" fill="#c4531f"/>
  <path d="M3 25.5 H27" stroke="#1f1b17" stroke-width="2.6" stroke-linecap="round"/>
</svg>`;

function shell(active) {
  const items = [
    ['firings', 'Firings', '217'],
    ['kilns', 'Kilns', '3'],
    ['glazes', 'Glazes', '24'],
    ['clay', 'Clay bodies', '6'],
    ['schedules', 'Schedules', '11'],
  ];
  return `<aside class="side">
    <div class="logo">${LOGO}saggar</div>
    <nav class="nav">${items.map(([k, l, n]) => `<a class="${k === active ? 'on' : ''}">${l}<span>${n}</span></a>`).join('')}</nav>
    <div class="kilns"><h6>Kilns now</h6>
      <div class="k"><i class="live"></i>Big Gert<em>1,204 °C</em></div>
      <div class="k"><i></i>Little Gert<em>412 °C</em></div>
      <div class="k"><i></i>North Gas<em>idle</em></div>
    </div>
  </aside>`;
}
