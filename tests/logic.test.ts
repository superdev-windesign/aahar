import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ING } from '../src/data/ingredients';
import { OCCASIONS } from '../src/data/occasions';
import { BY_ID, METHODS, RECIPES } from '../src/data/recipes';
import { iso, mondayOf } from '../src/lib/dates';
import { plateTotals, recipeNutrition, status } from '../src/lib/nutrition';
import { allowed, DEFAULT_PREFS, makeWeek, mealNonVeg, SLOTS, swapOptions, tagsOf, type Prefs } from '../src/lib/planner';
import { formatQty, ration } from '../src/lib/ration';

const prefs = (p: Partial<Prefs>): Prefs => ({ ...DEFAULT_PREFS, ...p });

test('recipe data is complete', () => {
  assert.equal(new Set(RECIPES.map((r) => r.id)).size, RECIPES.length);
  for (const r of RECIPES) {
    assert.ok(METHODS[r.method], r.id);
    for (const [i, q] of r.items) assert.ok(ING[i] && q > 0, `${r.id}:${i}`);
    assert.ok(recipeNutrition(r).kcal > 20, r.id);
  }
  for (const o of OCCASIONS) for (const id of o.dishes) assert.ok(BY_ID[id], `${o.id}:${id}`);
});

test('every diet gets a full week that obeys its hard rules', () => {
  for (const diet of ['veg', 'egg', 'nonveg', 'jain', 'vegan', 'mixed'] as const) {
    for (let seed = 1; seed <= 20; seed++) {
      const p = prefs({ diet });
      makeWeek(p, seed).forEach((day, d) => {
        for (const s of SLOTS) {
          assert.ok(day[s].length > 0, `${diet} day ${d} ${s}`);
          for (const id of day[s]) assert.ok(allowed(BY_ID[id], p, d), `${diet} ${id}`);
        }
      });
    }
  }
});

test('veg days have no egg or meat', () => {
  const p = prefs({ diet: 'nonveg' });
  makeWeek(p, 3).forEach((day, d) => {
    if (!p.nonVegDays[d]) assert.equal(SLOTS.some((s) => mealNonVeg(day[s])), false);
  });
});

test('lunch and dinner lead with a protein dish; no main dish repeats within 5 days', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const seen = new Map<string, number>();
    makeWeek(prefs({}), seed).forEach((day, d) => {
      for (const s of ['lunch', 'dinner'] as const) assert.equal(BY_ID[day[s][0]].role, 'main');
      for (const s of SLOTS) {
        const id = day[s][0];
        if (seen.has(id)) assert.ok(d - seen.get(id)! >= 5, `seed ${seed}: ${id}`);
        seen.set(id, d);
      }
    });
  }
});

test('avoid list and no-onion are respected', () => {
  const p = prefs({ avoid: ['Peanuts', 'Gluten'], noOnion: true });
  for (const day of makeWeek(p, 5)) {
    for (const s of SLOTS) {
      for (const id of day[s]) {
        const t = tagsOf(BY_ID[id]);
        assert.equal(t.has('peanut') || t.has('gluten') || t.has('onion'), false, id);
      }
    }
  }
});

test('swap offers 4 allowed options', () => {
  const p = prefs({});
  const options = swapOptions(makeWeek(p, 2), p, 2, 'dinner', 'similar');
  assert.equal(options.length, 4);
  for (const r of options) assert.ok(allowed(r, p, 2));
});

test('ration splits dry and fresh, rounds to packs and scales with family', () => {
  const week = makeWeek(prefs({}), 1);
  const small = ration(week, prefs({ adults: 1, kids: 0 }), 'month');
  const big = ration(week, prefs({ adults: 6, kids: 0 }), 'month');
  assert.ok(small.every((i) => i.amount % ING[i.id].pack === 0));
  const sum = (x: typeof small) => x.reduce((a, i) => a + i.amount, 0);
  assert.ok(sum(big) > sum(small));
  assert.ok(small.every((i) => !['dairy', 'veg', 'meat'].includes(i.aisle)));
  assert.equal(formatQty('atta', 12000), '12 kg');
});

test('plate status and week start', () => {
  assert.equal(status(60, 100), 'Low');
  assert.equal(status(100, 100), 'On track');
  assert.equal(status(130, 100), 'A little high');
  assert.equal(plateTotals([['phulka']]).find((r) => r.group === 'cereal')!.have, 60);
  assert.equal(iso(mondayOf(new Date(2027, 0, 13))), '2027-01-11');
});

test('a dish beside the main is swapped for the same kind of dish, inside the food rules', () => {
  const p: Prefs = { ...DEFAULT_PREFS, avoid: ['Gluten'] };
  const week = makeWeek(p, 3);
  for (let day = 0; day < 7; day++) {
    for (const slot of ['lunch', 'dinner'] as const) {
      week[day][slot].forEach((id, at) => {
        const options = swapOptions(week, p, day, slot, 'similar', 4, at);
        assert.ok(options.length > 0, `options for ${id}`);
        for (const o of options) {
          assert.equal(o.role, BY_ID[id].role);
          assert.ok(allowed(o, p, day));
          assert.ok(!week[day][slot].includes(o.id));
        }
      });
    }
  }
});

test('showing more swap options keeps the ones already shown', () => {
  const p = prefs({});
  const week = makeWeek(p, 2);
  const few = swapOptions(week, p, 2, 'dinner', 'similar', 6).map((r) => r.id);
  const more = swapOptions(week, p, 2, 'dinner', 'similar', 12).map((r) => r.id);
  assert.ok(more.length > few.length);
  assert.deepEqual(more.slice(0, few.length), few);
  assert.equal(new Set(more).size, more.length);
});
