// The copy of Straits Run must stay exactly as tools/sync-straits-run.mjs left it: fixes go to Straits Run first, then
// come back with the next sync (docs/plans/2026-12-25-map-sync.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';

const root = new URL('../', import.meta.url), sync = JSON.parse(readFileSync(new URL('packages/straits-run/SYNC.json', root), 'utf8')) as { commit: string; version: string; files: Record<string, string> };
const walk = (p: string): string[] => statSync(new URL(p, root)).isDirectory() ? readdirSync(new URL(p, root)).flatMap(n => walk(`${p}/${n}`)) : [p];

test('the copied files are unchanged since the sync', () => {
  const changed = Object.entries(sync.files).filter(([p, h]) => createHash('sha256').update(readFileSync(new URL(p, root))).digest('hex') !== h).map(([p]) => p);
  assert.deepEqual(changed, [], 'edit these in Straits Run and sync again');
});

test('nothing was added beside the copied files', () => {
  const found = ['packages/straits-run/src', 'packages/straits-run/shared', 'public/map', 'public/roads'].flatMap(walk).concat('packages/straits-run/LICENSE', 'packages/straits-run/MAP-LICENSE.md');
  assert.deepEqual(found.filter(p => !sync.files[p]), [], 'Shin Sekai\'s own files go outside the copied folders');
  assert.match(sync.commit, /^[0-9a-f]{40}$/);
});
