// Writes the invented code base the map is drawn from: the program that runs the lifts at "Hollow Peak",
// as one man named Gary left it. Small, but real: every import, address and rule below is what Floorplan reads.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
const root = process.argv[2];
const F = {
'package.json': `{ "name": "hollow-peak", "version": "2.9.1", "type": "module", "main": "srv.js",
  "dependencies": { "express": "4.21.2", "better-sqlite3": "11.8.1", "modbus-serial": "8.0.19", "nodemailer": "6.10.0" } }`,
'srv.js': `import express from 'express';
import lft from './rt/lft.js';
import gts from './rt/gts.js';
import mtn from './rt/mtn_rt.js';
import { startAll } from './jobs/crn.js';
import { needPin } from './lib/pin.js';

const app = express();
app.use(express.json());
app.use(needPin);
app.use('/api/lifts', lft);
app.use('/api/gates', gts);
app.use('/api/mountain', mtn);
app.listen(8088, () => startAll());`,
'lib/db1.js': `import Database from 'better-sqlite3';
export const db = new Database('peak.db');
export const all = (q, ...a) => db.prepare(q).all(...a);
export const run = (q, ...a) => db.prepare(q).run(...a);`,
'lib/pin.js': `import { all } from './db1.js';
export function needPin(req, res, next) {
  if (req.method === 'GET') return next();
  const staff = all('select * from staff where pin = ?', req.get('x-pin'))[0];
  if (!staff) return res.status(401).json({ error: 'pin' });
  req.staff = staff; next();
}`,
'lib/mstr.js': `import { wind } from '../wx/wnd2.js';
import { depth } from '../wx/snwcalc.js';
import { all } from './db1.js';
// the mountain opens if: wind under 50, 40 cm of snow, every lift checked
export async function canOpen() {
  const w = await wind(), s = depth();
  const bad = all('select * from checks where day = date() and ok = 0');
  return { open: w < 50 && s >= 40 && bad.length === 0, wind: w, snow: s };
}`,
'wx/wnd2.js': `import { stopAll } from '../lifts/estp.js';
let last = 0;
export async function wind() {
  const r = await fetch('https://api.snowcast.example/v1/wind?site=peak');
  last = (await r.json()).gust; if (last > 70) stopAll('wind'); return last;
}`,
'wx/snwcalc.js': `import { all } from '../lib/db1.js';
export const depth = () => all('select avg(cm) c from stakes where day = date()')[0].c;`,
'wx/gun_nite.js': `import { fan } from '../lifts/mtr.js';
import { depth } from './snwcalc.js';
import { wind } from './wnd2.js';
export async function makeSnow(temp) { if (temp < -3 && depth() < 80 && (await wind()) < 25) fan('north', true); }`,
'lifts/mtr.js': `import Modbus from 'modbus-serial';
const bus = new Modbus(); bus.connectRTUBuffered('/dev/ttyS1', { baudRate: 9600 });
export const speed = (lift, v) => { bus.setID(lift); return bus.writeRegister(1, Math.round(v * 100)); };
export const fan = (side, on) => { bus.setID(side === 'north' ? 21 : 22); return bus.writeCoil(1, on); };`,
'lifts/ctl_v3.js': `import { speed } from './mtr.js';
import { canOpen } from '../lib/mstr.js';
import { run } from '../lib/db1.js';
export async function start(lift, who) {
  if (!(await canOpen()).open) throw new Error('mountain closed');
  run('insert into log values (?, ?, datetime())', lift, who); return speed(lift, 5);
}
export const slow = (lift) => speed(lift, 2.5);
export const stop = (lift) => speed(lift, 0);`,
'lifts/estp.js': `import { speed } from './mtr.js';
import { run } from '../lib/db1.js';
export function stopAll(why) { for (const l of [1, 2, 3, 4]) speed(l, 0); run('insert into stops values (?, datetime())', why); }`,
'lifts/tmp_g.js': `import { stop, start } from './ctl_v3.js';
// 12:20 every day. leave this in. -G
export function lunch() { stop(3); setTimeout(() => start(3, 'gary'), 40 * 60 * 1000); }`,
'lifts/chk_am.js': `import { slow, stop } from './ctl_v3.js';
import { run } from '../lib/db1.js';
export async function morning() { for (const l of [1, 2, 3, 4]) { await slow(l); run('insert into checks values (?, date(), 1)', l); stop(l); } }`,
'gates/scn.js': `import { all, run } from '../lib/db1.js';
export function scan(code, gate) {
  const p = all('select * from passes where code = ? and until >= date()', code)[0];
  if (p) run('insert into rides values (?, ?, datetime())', code, gate); return Boolean(p);
}`,
'gates/tkt_old2.js': `import { run } from '../lib/db1.js';
export const sell = (kind, days) => { const code = Date.now().toString(36); run('insert into passes values (?, ?, date("now", ?))', code, kind, '+' + days + ' days'); return code; };`,
'gates/cnt.js': `import { all } from '../lib/db1.js';
import { slow } from '../lifts/ctl_v3.js';
export function queue(gate) { const n = all('select count(*) n from rides where gate = ? and at > datetime("now", "-10 minutes")', gate)[0].n; if (n < 20) slow(gate); return n; }`,
'jobs/crn.js': `import { morning } from '../lifts/chk_am.js';
import { lunch } from '../lifts/tmp_g.js';
import { makeSnow } from '../wx/gun_nite.js';
import { report } from './rpt.js';
const at = (h, m, fn) => setInterval(() => { const d = new Date(); if (d.getHours() === h && d.getMinutes() === m) fn(); }, 60000);
export function startAll() { at(7, 30, morning); at(12, 20, lunch); at(17, 0, report); at(22, 0, () => makeSnow(-5)); }`,
'jobs/rpt.js': `import mail from 'nodemailer';
import { all } from '../lib/db1.js';
export function report() {
  const rides = all('select gate, count(*) n from rides where date(at) = date() group by gate');
  return mail.createTransport({ host: 'localhost' }).sendMail({ to: 'office@hollowpeak.example', subject: 'Today', text: JSON.stringify(rides) });
}`,
'rt/lft.js': `import { Router } from 'express';
import { start, stop } from '../lifts/ctl_v3.js';
import { stopAll } from '../lifts/estp.js';
const r = Router();
r.post('/:id/start', async (q, s) => s.json(await start(+q.params.id, q.staff.name)));
r.post('/:id/stop', async (q, s) => s.json(await stop(+q.params.id)));
r.post('/stop-all', (q, s) => { stopAll(q.staff.name); s.json({ ok: true }); });
export default r;`,
'rt/gts.js': `import { Router } from 'express';
import { scan } from '../gates/scn.js';
import { sell } from '../gates/tkt_old2.js';
import { queue } from '../gates/cnt.js';
const r = Router();
r.post('/scan', (q, s) => s.json({ ok: scan(q.body.code, q.body.gate) }));
r.post('/passes', (q, s) => s.json({ code: sell(q.body.kind, q.body.days) }));
r.get('/queue/:gate', (q, s) => s.json({ people: queue(+q.params.gate) }));
export default r;`,
'rt/mtn_rt.js': `import { Router } from 'express';
import { canOpen } from '../lib/mstr.js';
const r = Router();
r.get('/today', async (q, s) => s.json(await canOpen()));
export default r;`,
'scr/brd.js': `const el = document.querySelector('#board');
async function draw() {
  const t = await (await fetch('/api/mountain/today')).json();
  const q = await (await fetch('/api/gates/queue/1')).json();
  el.textContent = (t.open ? 'OPEN' : 'CLOSED') + '  ' + t.snow + ' cm  ' + q.people + ' waiting';
}
setInterval(draw, 5000);`,
'scr/hut.js': `const pin = prompt('PIN');
const send = (url) => fetch(url, { method: 'POST', headers: { 'x-pin': pin } });
document.querySelector('#go').onclick = (e) => send(\`/api/lifts/\${e.target.dataset.lift}/start\`);
document.querySelector('#halt').onclick = (e) => send(\`/api/lifts/\${e.target.dataset.lift}/stop\`);
document.querySelector('#red').onclick = () => fetch('/api/lifts/stop-all', { method: 'POST', headers: { 'x-pin': pin } });`,
'scr/dsk.js': `const pin = prompt('PIN');
document.querySelector('form').onsubmit = async (e) => {
  e.preventDefault();
  const r = await fetch('/api/gates/passes', { method: 'POST', headers: { 'x-pin': pin, 'content-type': 'application/json' }, body: JSON.stringify({ kind: 'day', days: 1 }) });
  document.querySelector('#code').textContent = (await r.json()).code;
};`,
'scr/gate.js': `document.querySelector('#scan').onchange = async (e) => {
  const r = await fetch('/api/gates/scan', { method: 'POST', body: JSON.stringify({ code: e.target.value, gate: 1 }) });
  document.body.className = (await r.json()).ok ? 'green' : 'red';
};`,
};
for (const [p, s] of Object.entries(F)) { const f = join(root, p); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, s + '\n'); }
