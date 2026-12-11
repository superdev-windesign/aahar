import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ALL_RECIPES, STEPS } from '../src/data/recipes';

test('every built-in dish has a detailed recipe of at least 5 steps', () => {
  for (const r of ALL_RECIPES) assert.ok((STEPS[r.id]?.length ?? 0) >= 5, `${r.id} needs at least 5 steps`);
  for (const id of Object.keys(STEPS)) assert.ok(ALL_RECIPES.some((r) => r.id === id), `${id} is not a dish`);
});
