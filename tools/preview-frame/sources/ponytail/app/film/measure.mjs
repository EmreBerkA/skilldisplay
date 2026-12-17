// Applies the ponytail band's per-edit bookkeeping (register.tsx, tool.call on Write) to a finished branch,
// using the band's own pure helpers from metrics.ts. usage: node --experimental-strip-types measure.mjs <bandDir> <repo> <base> <branch>
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
const [bandDir, repo, base, branch] = process.argv.slice(2);
const M = await import(path.join(bandDir, 'metrics.ts'));
const git = (args, cwd = repo) => execFileSync('git', args, { cwd, encoding: 'utf8' });
// session.start: `git grep --untracked -nE GREP_DEFS` in the project as it was before the task
const wt = mkdtempSync(path.join(os.tmpdir(), 'pt-base-'));
git(['worktree', 'add', '-q', '--detach', wt, base]);
let known;
try { known = M.parseDefs(git(['grep', '--untracked', '-nE', M.GREP_DEFS], wt)); }
finally { git(['worktree', 'remove', '--force', wt]); }
const files = git(['diff', '--name-only', `${base}..${branch}`]).split('\n').filter(Boolean);
const show = (ref, f) => { try { return git(['show', `${ref}:${f}`]); } catch { return ''; } };
let reused = new Set(), created = new Set(), removed = new Set();
for (const file of files) {
  const before = show(base, file), after = show(branch, file);
  const oldDefs = M.defsIn(file, before), newDefs = M.defsIn(file, after);
  if (M.isSource(file)) newDefs.filter(n => !oldDefs.includes(n)).forEach(n => created.add(n));
  oldDefs.filter(n => !newDefs.includes(n)).forEach(n => removed.add(n));
  if (M.isSource(file)) M.callsIn(M.addedLines(before, after), known, newDefs).forEach(n => reused.add(n));
}
const stat = git(['diff', '--shortstat', `${base}..${branch}`]).trim();
console.log(JSON.stringify({ branch, stat, files: files.length, known: [...known.keys()], reused: [...reused], created: [...created], removed: [...removed], reusePct: M.percent(reused.size, created.size) ?? null }, null, 1));
