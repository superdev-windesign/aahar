import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cleanup, STEPS } from '../cleanup.js';

// The SQL itself was checked against Supabase in a rolled-back transaction (BACKEND.md, section 10).
function recorder() {
  const seen = [];
  return {
    seen,
    async query(sql) {
      seen.push(sql);
      return sql.startsWith('SELECT') ? [[{ n: '2' }], {}] : [[], { rowCount: 3 }];
    },
  };
}

test('cleanup deletes step by step, in order; dry run only counts', async () => {
  const db = recorder();
  const done = await cleanup(db);
  assert.equal(db.seen.length, STEPS.length);
  assert.ok(db.seen.every((s) => s.startsWith('DELETE FROM ')));
  assert.ok(db.seen.findIndex((s) => s.startsWith('DELETE FROM cooks')) < db.seen.findIndex((s, i) => i > 3 && s.startsWith('DELETE FROM tokens')),
    'tokens of removed cooks go after the cooks');
  assert.equal(done['dead tokens'], 3);

  const dry = recorder();
  const counted = await cleanup(dry, { dryRun: true });
  assert.ok(dry.seen.every((s) => s.startsWith('SELECT COUNT(*)')));
  assert.equal(counted['old invites'], 2);
});
