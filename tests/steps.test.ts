import assert from 'node:assert/strict';
import { test } from 'node:test';
import { recipeProblems } from '../src/data/recipe-check';
import { ALL_RECIPES, STEPS, STEPS_HI } from '../src/data/recipes';

test('every built-in dish has a detailed recipe of at least 5 steps', () => {
  for (const r of ALL_RECIPES) assert.ok((STEPS[r.id]?.length ?? 0) >= 5, `${r.id} needs at least 5 steps`);
  for (const r of ALL_RECIPES) assert.ok((STEPS_HI[r.id]?.length ?? 0) >= 5, `${r.id} needs Hindi steps`);
  for (const id of [...Object.keys(STEPS), ...Object.keys(STEPS_HI)]) assert.ok(ALL_RECIPES.some((r) => r.id === id), `${id} is not a dish`);
});

test('the steps and the ingredient list of every dish agree, in English and Hindi', () => {
  const wrong = ALL_RECIPES.flatMap((r) => [
    ...recipeProblems(r, STEPS[r.id], 'en').map((p) => `${r.id} (English) ${p}`),
    ...recipeProblems(r, STEPS_HI[r.id], 'hi').map((p) => `${r.id} (Hindi) ${p}`),
  ]);
  assert.deepEqual(wrong, []);
});

test('pulses that must be soaked, and raw meat, say so in the steps', () => {
  for (const r of ALL_RECIPES) {
    const en = STEPS[r.id].join(' '), hi = STEPS_HI[r.id].join(' ');
    if (r.items.some(([i]) => ['rajma', 'chana', 'lobia'].includes(i))) assert.ok(/soak/i.test(en) && /भिगो/.test(hi), `${r.id} must soak its beans`);
    if (r.items.some(([i]) => i === 'chicken')) assert.ok(/no pink|tender/i.test(en) && /गुलाबी|नरम|गल/.test(hi), `${r.id} must say when the chicken is cooked`);
  }
});
