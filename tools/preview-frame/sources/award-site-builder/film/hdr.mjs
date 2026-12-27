// shrink a Poly Haven .hdr to 256x128 (flat RGBE): node hdr.mjs in out
import { createRequire } from 'module'; import fs from 'fs'; import { pathToFileURL } from 'url';
const { HDRLoader } = await import(pathToFileURL('/root/S/site/node_modules/three/examples/jsm/loaders/HDRLoader.js')); const T = await import(pathToFileURL('/root/S/site/node_modules/three/build/three.module.js'));
const b = fs.readFileSync(process.argv[2]), l = new HDRLoader(); l.type = T.FloatType; const d = l.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), W = 256, H = 128, q = d.width / W, o = Buffer.alloc(W * H * 4);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = [0, 0, 0]; for (let j = 0; j < q; j++) for (let i = 0; i < q; i++) for (let k = 0; k < 3; k++) c[k] += d.data[((y * q + j) * d.width + x * q + i) * 4 + k] / q / q; const m = Math.max(...c, 1e-9), e = Math.floor(Math.log2(m)) + 1, f = 256 / 2 ** e; o.set([...c.map((v) => Math.min(255, v * f)), e + 128], (y * W + x) * 4); }
fs.writeFileSync(process.argv[3], Buffer.concat([Buffer.from(`#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y ${H} +X ${W}\n`), o]));
