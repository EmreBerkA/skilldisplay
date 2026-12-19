// Sandbox shim: the real pinned playwright@1.63.0, plus routes for hosts this sandbox cannot reach.
// unpkg maplibre-gl@5.6.0 -> the same version from the npm registry (npm pack, integrity-checked)
// Mapterhorn DEM (512px terrarium webp) -> AWS Terrarium (256px terrarium png), 4 tiles stitched at z+1
// OpenFreeMap vector tiles (blocked here) -> an empty tileset (no water/roads layers)
// MapLibre's attribution box hidden (it would name the sources above that were not used)
// SHIM_DSF=1.5: a 1920x1080 viewport becomes 1280x720 CSS px at device scale 1.5 (larger labels, same output size)
// Expects the sandbox layout <B>/pwshim/node_modules/playwright/index.js, <B>/run, <B>/vendor/ml, <B>/tilecache (see README).
const path = require('path'); const fs = require('fs');
const B = path.resolve(__dirname, '../../..');
const real = require(path.join(B, 'run/node_modules/playwright'));
const { PNG } = require(path.join(B, 'run/node_modules/pngjs'));
const ML = path.join(B, 'vendor/ml/package/dist');
const CACHE = path.join(B, 'tilecache');
const stats = { aws: 0, cached: 0 };
async function aws(z, x, y) {
  const f = path.join(CACHE, `${z}-${x}-${y}.png`);
  if (fs.existsSync(f)) { stats.cached++; return fs.readFileSync(f); }
  for (let a = 0; a < 4; a++) {
    try {
      const r = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`, { signal: AbortSignal.timeout(20000) });
      if (r.ok) { const b = Buffer.from(await r.arrayBuffer()); if (b.slice(1,4).toString() !== 'PNG') throw new Error('not png'); fs.writeFileSync(f, b); stats.aws++; return b; }
      if (r.status === 404) return null;
    } catch (e) { if (a === 3) throw e; }
  }
  return null;
}
async function mapterhorn(z, x, y) {
  const out = new PNG({ width: 512, height: 512 });
  const kids = [[0,0],[1,0],[0,1],[1,1]];
  const zz = Math.min(z + 1, 15);
  if (z + 1 > 15) { // overzoom: crop parent quadrant not needed at our zooms
    throw new Error('zoom too high ' + z);
  }
  for (const [dx, dy] of kids) {
    const buf = await aws(zz, x * 2 + dx, y * 2 + dy);
    if (!buf) continue;
    const p = PNG.sync.read(buf);
    for (let j = 0; j < 256; j++) p.data.copy(out.data, ((dy * 256 + j) * 512 + dx * 256) * 4, j * 256 * 4, (j + 1) * 256 * 4);
  }
  return PNG.sync.write(out);
}
async function install(target) {
  await target.route('https://unpkg.com/maplibre-gl@5.6.0/dist/**', (route) => {
    const name = new URL(route.request().url()).pathname.split('/').pop();
    const f = path.join(ML, name);
    if (!/^[\w.-]+$/.test(name) || !fs.existsSync(f)) return route.fulfill({ status: 404, body: '' });
    route.fulfill({ status: 200, contentType: name.endsWith('.css') ? 'text/css' : 'application/javascript', body: fs.readFileSync(f), headers: { 'access-control-allow-origin': '*' } });
  });
  await target.route('https://tiles.mapterhorn.com/**', async (route) => {
    const m = new URL(route.request().url()).pathname.match(/^\/(\d+)\/(\d+)\/(\d+)\.webp$/);
    if (!m) return route.fulfill({ status: 404, body: '' });
    try { const body = await mapterhorn(+m[1], +m[2], +m[3]); route.fulfill({ status: 200, contentType: 'image/png', body, headers: { 'access-control-allow-origin': '*' } }); }
    catch (e) { console.error('[shim] dem', e.message); route.fulfill({ status: 404, body: '' }); }
  });
  await target.route('https://tiles.openfreemap.org/**', (route) => {
    const u = new URL(route.request().url());
    if (u.pathname === '/planet') return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify({ tilejson: '3.0.0', tiles: ['https://tiles.openfreemap.org/empty/{z}/{x}/{y}.pbf'], minzoom: 0, maxzoom: 14, vector_layers: ['water','waterway','transportation','transportation_name','landcover','landuse','park','boundary','place','water_name','mountain_peak','building','aeroway','poi','housenumber','aerodrome_label'].map(id => ({ id, fields: {} })) }) });
    route.fulfill({ status: 204, body: '', headers: { 'access-control-allow-origin': '*' } });
  });
}
const launch0 = real.chromium.launch.bind(real.chromium);
const chromium = new Proxy(real.chromium, { get(t, k) {
  if (k === 'launch') return async (opts = {}) => {
    const browser = await launch0({ ...opts, executablePath: opts.executablePath || process.env.SHIM_CHROMIUM });
    const nc = browser.newContext.bind(browser);
    browser.newContext = async (o = {}) => { const dsf = +(process.env.SHIM_DSF || 1); if (dsf !== 1 && o.viewport) { o = { ...o, viewport: { width: Math.round(o.viewport.width / dsf), height: Math.round(o.viewport.height / dsf) }, deviceScaleFactor: dsf }; } const c = await nc(o); await install(c); await c.addInitScript(() => { document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = '.maplibregl-ctrl-attrib{display:none!important}'; document.head.appendChild(st); }); }); return c; };
    browser.newPage = async (o) => { const c = await browser.newContext(o); const p = await c.newPage(); p.__ctx = c; return p; };
    process.on('exit', () => console.error('[shim] dem tiles fetched', stats.aws, 'cached', stats.cached));
    return browser;
  };
  const v = t[k]; return typeof v === 'function' ? v.bind(t) : v; } });
module.exports = { ...real, chromium };
