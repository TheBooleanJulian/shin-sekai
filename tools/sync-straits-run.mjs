// Copies Straits Run's engine and map into Shin Sekai, unchanged, and records which commit they came from.
// Usage: npm run sync:straits-run -- <path to a straits-run checkout>   (check out the commit you want first, normally dev)
// What comes across: everything in Straits Run's src/ except main.ts, its shared/ folder, and its built map (public/map,
// public/roads). Nothing here is edited by hand: tests/sync.test.ts fails if a copied file changes. Fix things in Straits Run
// and sync again (docs/plans/2026-12-25-map-sync.md). Node 22 or newer, no packages.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('..', import.meta.url)), from = process.argv[2];
if (!from || !existsSync(join(from, 'src', 'game', 'island.ts'))) { console.error('Usage: npm run sync:straits-run -- <path to a straits-run checkout>'); process.exit(1); }
/** [path in Straits Run, path here]. */
export const COPIES = [['src', 'packages/straits-run/src'], ['shared', 'packages/straits-run/shared'], ['public/map', 'public/map'], ['public/roads', 'public/roads'], ['LICENSE', 'packages/straits-run/LICENSE'], ['data/roads/LICENSE.md', 'packages/straits-run/MAP-LICENSE.md']];
const LEAVE = new Set(['src/main.ts']);
const git = (...a) => execFileSync('git', ['-C', from, ...a], { encoding: 'utf8' }).trim();
const commit = git('rev-parse', 'HEAD'), dirty = git('status', '--porcelain', '--', 'src', 'shared', 'public/map', 'public/roads');
if (dirty) { console.error(`The straits-run checkout has changes that aren't committed:\n${dirty}\nCommit or stash them first, so the copy matches a real commit.`); process.exit(1); }
const version = JSON.parse(readFileSync(join(from, 'package.json'), 'utf8')).version;

const files = {};
const walk = p => statSync(p).isDirectory() ? readdirSync(p).sort().flatMap(n => walk(join(p, n))) : [p];
for (const [a, b] of COPIES) {
  rmSync(join(here, b), { recursive: true, force: true });
  for (const f of walk(join(from, a))) {
    const rel = relative(from, f).split(sep).join('/'); if (LEAVE.has(rel)) continue;
    const to = join(here, b, relative(join(from, a), f)); mkdirSync(join(to, '..'), { recursive: true }); cpSync(f, to);
    files[relative(here, to).split(sep).join('/')] = createHash('sha256').update(readFileSync(to)).digest('hex');
  }
}
writeFileSync(join(here, 'packages/straits-run/SYNC.json'), JSON.stringify({ repo: 'TheBooleanJulian/straits-run', commit, version, copied: new Date().toISOString().slice(0, 10), files }, null, 1) + '\n');
console.log(`Copied Straits Run ${version} (${commit.slice(0, 7)}): ${Object.keys(files).length} files. Now run npm install, npm test and npm run build.`);
