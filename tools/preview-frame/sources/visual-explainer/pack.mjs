// Turns Blender's pictures into WebP and lays the spring's heights side by side in one strip.
import fs from 'fs'; import { spawnSync } from 'child_process';
const [,, dir, q = '88'] = process.argv; fs.mkdirSync('parts', { recursive: true });
const ff = (...a) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...a], { stdio: 'inherit' }); if (r.status) process.exit(1); };
const enc = ['-frames:v', '1', '-c:v', 'libwebp', '-pix_fmt', 'yuva420p', '-quality', q, '-compression_level', '4'];
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.png') && !f.startsWith('sp'))) ff('-i', `${dir}/${f}`, ...enc, `parts/${f.replace('.png', '.webp')}`);
const sp = fs.readdirSync(dir).filter((f) => f.startsWith('sp')).sort(); ff('-pattern_type', 'glob', '-i', `${dir}/sp*.png`, '-vf', `tile=${sp.length}x1:color=0x00000000`, ...enc, 'parts/springs.webp');
