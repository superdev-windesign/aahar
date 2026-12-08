import assert from 'node:assert/strict';
import { test } from 'node:test';
import { swapMeals } from '../src/lib/drag';
import { DEFAULT_PREFS, type Day } from '../src/lib/planner';

const day = (b: string, l: string, d: string): Day => ({ breakfast: [b], lunch: [l, 'roti'], dinner: [d] });
const week = (): Day[] => Array.from({ length: 7 }, () => day('poha', 'dalfry', 'dalfry'));

test('swaps two meals, sides travel with their main', () => {
  const w = week();
  w[1].dinner = ['rajma'];
  const r = swapMeals(w, { day: 0, slot: 'lunch' }, { day: 1, slot: 'dinner' }, DEFAULT_PREFS);
  assert.ok('week' in r);
  assert.deepEqual(r.week[0].lunch, ['rajma']);
  assert.deepEqual(r.week[1].dinner, ['dalfry', 'roti']);
  assert.deepEqual(w[0].lunch, ['dalfry', 'roti'], 'the old week is not changed');
});

test('breakfast cannot move to lunch', () => {
  const r = swapMeals(week(), { day: 0, slot: 'breakfast' }, { day: 0, slot: 'lunch' }, DEFAULT_PREFS);
  assert.ok('why' in r);
});

test('non-veg cannot move to a veg day', () => {
  const prefs = { ...DEFAULT_PREFS, diet: 'nonveg' as const };
  const w = week();
  w[2].dinner = ['chickencurry']; // Wednesday is a non-veg day by default
  assert.ok('why' in swapMeals(w, { day: 2, slot: 'dinner' }, { day: 0, slot: 'dinner' }, prefs));
  assert.ok('week' in swapMeals(w, { day: 2, slot: 'dinner' }, { day: 4, slot: 'lunch' }, prefs));
});
