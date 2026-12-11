import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { dishNames } from '../scripts/dish-names';

test('server/dishes.json matches the recipes (run: npx tsx scripts/dish-names.ts)', () => {
  const saved = JSON.parse(readFileSync(new URL('../server/dishes.json', import.meta.url), 'utf8'));
  assert.deepEqual(saved, dishNames());
});
