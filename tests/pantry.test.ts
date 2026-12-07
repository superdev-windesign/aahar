import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cookFromHome } from '../src/lib/pantry';
import { DEFAULT_PREFS, type Prefs } from '../src/lib/planner';

const prefs = (p: Partial<Prefs>): Prefs => ({ ...DEFAULT_PREFS, ...p });
const home = ['toor', 'onion', 'tomato', 'garlic', 'egg'];

test('dishes ready from home come first; oil and ghee are never missing', () => {
  const s = cookFromHome(home, [], prefs({ diet: 'veg' }), 0, 'dinner');
  const dal = s.find((x) => x.recipe.id === 'dalfry');
  assert.ok(dal, 'dal tadka is suggested');
  assert.deepEqual(dal.missing, [], 'ghee is a basic, not missing');
  assert.equal(s[0].missing.length, 0, 'ready dishes lead');
  const rajma = s.find((x) => x.recipe.id === 'rajma');
  assert.deepEqual(rajma?.missing, ['rajma'], 'one item short is shown with what to buy');
  assert.ok(s.every((x) => x.missing.length <= 1));
});

test('family rules still apply: no egg curry on a veg day', () => {
  const veg = cookFromHome(home, [], prefs({ diet: 'egg' }), 0, 'dinner'); // Monday is not a non-veg day
  assert.ok(!veg.some((x) => x.recipe.id === 'eggcurry'));
  const eggDay = cookFromHome(home, [], prefs({ diet: 'egg' }), 2, 'dinner'); // Wednesday is
  assert.ok(eggDay.some((x) => x.recipe.id === 'eggcurry' && x.missing.length === 0));
  assert.ok(!cookFromHome(home, [], prefs({ noOnion: true }), 0, 'dinner').some((x) => x.recipe.id === 'dalfry'));
});

test('what the cook reported finished is not at home', () => {
  const s = cookFromHome(home, ['toor'], prefs({}), 0, 'dinner');
  assert.deepEqual(s.find((x) => x.recipe.id === 'dalfry')?.missing, ['toor']);
});

test('breakfast slot suggests breakfasts; nothing ticked suggests nothing', () => {
  const b = cookFromHome(['poha', 'onion', 'peas'], [], prefs({}), 0, 'breakfast');
  assert.ok(b.length > 0 && b.every((x) => x.recipe.role === 'breakfast'));
  assert.equal(b[0].recipe.id, 'poha');
  assert.deepEqual(cookFromHome([], [], prefs({}), 0, 'lunch'), []);
});

test('fresh items at home are used up first among equally ready dishes', () => {
  const s = cookFromHome(['toor', 'onion', 'tomato', 'garlic', 'rajma'], [], prefs({}), 0, 'dinner');
  const ready = s.filter((x) => x.missing.length === 0);
  for (let i = 1; i < ready.length; i++) assert.ok(ready[i - 1].usesFresh.length >= ready[i].usesFresh.length);
});
