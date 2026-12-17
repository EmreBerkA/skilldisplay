// Writes film/diffs.json from the demo repo's two branches: every added line per file (for the line wall)
// and the measured stats. usage (in the demo repo): node film/extract.mjs measure-ponytail.json measure-overbuilt.json
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
const git = (...a) => execFileSync('git', a, { encoding: 'utf8' });
function added(branch) {
  const files = [];
  let cur = null;
  for (const line of git('diff', '--unified=0', `main..${branch}`).split('\n')) {
    if (line.startsWith('+++ b/')) files.push((cur = { file: line.slice(6), lines: [] }));
    else if (cur && line.startsWith('+') && !line.startsWith('+++')) cur.lines.push(line.slice(1));
  }
  return files;
}
const [mp, mo] = process.argv.slice(2).map(f => JSON.parse(readFileSync(f, 'utf8')));
const tests = b => { git('checkout', '-q', b); const o = execFileSync('node', ['--test'], { encoding: 'utf8' }); return Number(/# pass (\d+)/.exec(o)[1]); };
const out = {};
for (const [b, m] of [['overbuilt', mo], ['ponytail', mp]]) {
  const [, ins, del] = /(\d+) insertions?\(\+\), (\d+) deletions?/.exec(m.stat);
  out[b] = { files: added(b), stat: { files: m.files, ins: +ins, del: +del }, reused: m.reused, created: m.created, reusePct: m.reusePct, tests: tests(b) };
}
git('checkout', '-q', 'ponytail');
writeFileSync('film/diffs.json', JSON.stringify(out, null, 1) + '\n');
console.log(Object.entries(out).map(([b, o]) => `${b}: ${o.files.length} files, ${o.files.reduce((s, f) => s + f.lines.length, 0)} added lines, tests ${o.tests}`).join('\n'));
