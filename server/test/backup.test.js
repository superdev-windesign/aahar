import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { KEEP, restore, TABLES, writeBackup } from '../backup.js';

// A tiny stand-in for Postgres: SELECT * / COUNT(*) / INSERT on in-memory tables.
function fakeDb(tables) {
  return {
    async query(sql, vals) {
      const t = sql.match(/(?:FROM|INTO) (\w+)/)[1];
      if (sql.startsWith('SELECT COUNT')) return [[{ n: (tables[t] ?? []).length }]];
      if (sql.startsWith('SELECT')) return [tables[t] ?? []];
      const cols = [...sql.matchAll(/"(\w+)"/g)].map((m) => m[1]);
      (tables[t] ??= []).push(Object.fromEntries(cols.map((c, i) => [c, vals[i]])));
      return [{}];
    },
  };
}

test('backup round-trips into an empty database and keeps only the newest files', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'aahar-bk-'));
  try {
    const src = Object.fromEntries(TABLES.map((t) => [t, []]));
    src.homes.push({ id: 1, name: 'Sharma', prefs: { adults: 2 } });
    src.cooks.push({ id: 7, name: 'Sunita' });
    for (let i = 0; i < KEEP + 2; i++) await writeFile(join(dir, `aahar-2000-01-${String(i).padStart(2, '0')}.json.gz`), '');
    const { file, rows, removed } = await writeBackup(fakeDb(src), dir);
    assert.equal(rows.homes, 1);
    assert.equal(removed, 3, 'oldest files pruned');
    assert.equal((await readdir(dir)).length, KEEP);

    const dst = {};
    await restore(fakeDb(dst), await readFile(file));
    assert.equal(dst.homes[0].name, 'Sharma');
    assert.equal(dst.homes[0].prefs, '{"adults":2}', 'JSON columns stored as text');
    await assert.rejects(restore(fakeDb(dst), await readFile(file)), /not empty/);
  } finally { await rm(dir, { recursive: true }); }
});
