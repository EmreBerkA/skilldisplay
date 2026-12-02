// Hall Nine seat map: ten curved rows facing the stage, three price tiers.
const ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J', 'K'];
const PRICE = { t1: 68, t2: 52, t3: 38 };
const SHOW = new Date(2027, 2, 13, 20, 0);

const map = document.getElementById('map');
const picked = new Map();

function tierOf(row) {
  if (row < 3) return 't1';
  if (row < 7) return 't2';
  return 't3';
}

// a fixed pattern of sold seats, so the map looks the same on every load
function isTaken(row, n) {
  return (((row * 31 + n * 17) * 2654435761) >>> 0) % 100 < 13 + row;
}

function drawHall() {
  map.innerHTML = '';
  const w = map.offsetWidth;
  const cx = w / 2, cy = -468;

  ROWS.forEach((name, row) => {
    const radius = 520 + row * 37;
    const span = 0.42 + row * 0.004;
    const count = Math.floor((radius * span * 2) / 22);

    for (let n = 0; n < count; n++) {
      const a = -span + (2 * span * n) / (count - 1);
      if (Math.abs(n - count * 0.28) < 0.7 || Math.abs(n - count * 0.72) < 0.7) continue; // aisles

      const seat = document.createElement('div');
      const tier = tierOf(row);
      seat.className = 'seat ' + tier;
      seat.style.left = cx + Math.sin(a) * radius + 'px';
      seat.style.top = cy + Math.cos(a) * radius + 'px';
      seat.style.setProperty('--r', -a + 'rad');
      seat.dataset.id = name + '-' + (n + 1);

      if (isTaken(row, n)) seat.classList.add('taken');
      else seat.addEventListener('click', () => toggle(seat, name, n + 1, tier));
      map.appendChild(seat);
    }

    const label = document.createElement('span');
    label.className = 'row-label';
    label.textContent = name;
    label.style.left = cx + Math.sin(-span - 0.05) * radius + 'px';
    label.style.top = cy + Math.cos(-span - 0.05) * radius + 'px';
    map.appendChild(label);
  });
}

function toggle(seat, row, n, tier) {
  const id = row + '-' + n;
  if (picked.has(id)) { picked.delete(id); seat.classList.remove('picked'); }
  else { picked.set(id, { row, n, price: PRICE[tier] }); seat.classList.add('picked'); }
  renderOrder();
}

function renderOrder() {
  const list = document.getElementById('picked');
  list.innerHTML = '';
  let total = 0;
  for (const s of picked.values()) {
    total += s.price;
    list.innerHTML += `<li><span>Row ${s.row} · Seat ${s.n}</span><span>$${s.price.toFixed(2)}</span></li>`;
  }
  document.getElementById('total').textContent = '$' + total.toFixed(2);
}

function clearSeats() {
  picked.clear();
  document.querySelectorAll('.seat.picked').forEach(s => s.classList.remove('picked'));
  renderOrder();
}

const pad = v => String(v).padStart(2, '0');
document.getElementById('when').textContent =
  'Sat ' + pad(SHOW.getDate()) + '/' + pad(SHOW.getMonth() + 1) + ' · ' + pad(SHOW.getHours()) + ':00 · Hall Nine';

let left = 600;
setInterval(() => {
  left = Math.max(0, left - 1);
  document.getElementById('timer').textContent = pad(Math.floor(left / 60)) + ':' + pad(left % 60);
}, 1000);

drawHall();
window.addEventListener('resize', drawHall);

// two seats come preselected from the previous step
for (const id of ['D-13', 'D-14']) {
  const seat = map.querySelector(`[data-id="${id}"]`);
  if (seat) seat.click();
}
