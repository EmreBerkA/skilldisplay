// Reads the outlines of a few letters straight out of a TrueType file, as SVG path data scaled to 118 px, centred on x, baseline at 0.
import fs from 'fs';
export function outlines(file, text, size = 118) {
  const b = fs.readFileSync(file), T = {}; for (let i = 0; i < b.readUInt16BE(4); i++) { const o = 12 + i * 16; T[b.toString('latin1', o, o + 4)] = b.readUInt32BE(o + 8); }
  const upm = b.readUInt16BE(T.head + 18), long = b.readInt16BE(T.head + 50), nH = b.readUInt16BE(T.hhea + 34), k = size / upm; let sub;
  for (let i = 0; i < b.readUInt16BE(T.cmap + 2); i++) { const o = T.cmap + b.readUInt32BE(T.cmap + 8 + i * 8); if (b.readUInt16BE(o) === 4) sub = o; }
  const gid = (c) => { const n = b.readUInt16BE(sub + 6); for (let i = 0; i < n; i += 2) if (c <= b.readUInt16BE(sub + 14 + i)) { const s = b.readUInt16BE(sub + 16 + n + i), d = b.readInt16BE(sub + 16 + 2 * n + i), rp = sub + 16 + 3 * n + i, r = b.readUInt16BE(rp); return r ? (b.readUInt16BE(rp + r + 2 * (c - s)) + d) & 65535 : (c + d) & 65535; } };
  return Object.fromEntries([...text].map((ch) => {
    const id = gid(ch.charCodeAt(0)), loc = (i) => T.glyf + (long ? b.readUInt32BE(T.loca + i * 4) : 2 * b.readUInt16BE(T.loca + i * 2)), adv = b.readUInt16BE(T.hmtx + Math.min(id, nH - 1) * 4);
    let p = loc(id); const nc = b.readInt16BE(p); if (nc < 0) throw new Error('compound glyph ' + ch); p += 10;
    const ends = []; for (let i = 0; i < nc; i++, p += 2) ends.push(b.readUInt16BE(p)); p += 2 + b.readUInt16BE(p);
    const n = ends.at(-1) + 1, fl = []; while (fl.length < n) { const f = b[p++]; fl.push(f); if (f & 8) for (let r = b[p++]; r > 0; r--) fl.push(f); }
    const axis = (sh, same) => { let v = 0; return fl.map((f) => { if (f & sh) v += (f & same ? 1 : -1) * b[p++]; else if (!(f & same)) { v += b.readInt16BE(p); p += 2; } return v; }); };
    const xs = axis(2, 16), ys = axis(4, 32); let d = '', s = 0; const P = (x, y) => `${((x - adv / 2) * k).toFixed(2)} ${(-y * k).toFixed(2)}`;
    for (const e of ends) {
      const pts = []; for (let i = s; i <= e; i++) { const j = i === e ? s : i + 1; pts.push([xs[i], ys[i], fl[i] & 1]); if (!(fl[i] & 1) && !(fl[j] & 1)) pts.push([(xs[i] + xs[j]) / 2, (ys[i] + ys[j]) / 2, 1]); }
      while (!pts[0][2]) pts.push(pts.shift()); d += `M${P(...pts[0])}`; pts.push(pts[0]);
      for (let i = 1; i < pts.length; i++) d += pts[i][2] ? `L${P(...pts[i])}` : `Q${P(...pts[i])} ${P(...pts[++i])}`; d += 'Z'; s = e + 1;
    }
    return [ch, d];
  }));
}
