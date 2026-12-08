import assert from 'node:assert/strict';
import { test } from 'node:test';
import { missingFor, usedIn } from '../src/lib/ration';
import type { Day } from '../src/lib/planner';

const week: Day[] = Array.from({ length: 7 }, () => ({ breakfast: [], lunch: [], dinner: [] }));
week[0].lunch = ['rajma'];
week[2].dinner = ['dalfry'];

test('usedIn lists every meal that needs an ingredient', () => {
  assert.deepEqual(usedIn(week, 'rajma').map((u) => [u.day, u.slot]), [[0, 'lunch']]);
  assert.deepEqual(usedIn(week, 'onion').map((u) => u.recipe), ['rajma', 'dalfry']);
});

test('missingFor skips basics and counts finished items as missing', () => {
  const m = missingFor(['dalfry'], ['toor', 'onion', 'tomato', 'garlic']);
  assert.deepEqual(m, [], 'ghee is a basic');
  assert.deepEqual(missingFor(['dalfry'], ['toor', 'onion', 'tomato', 'garlic'], ['onion']), ['onion']);
  assert.ok(missingFor(['rajma'], []).includes('rajma'));
});
