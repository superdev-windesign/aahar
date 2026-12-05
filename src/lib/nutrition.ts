import { ING, PIECE_G, type Group } from '../data/ingredients';
import { BY_ID, type Recipe } from '../data/recipes';

export type Nutrition = { kcal: number; p: number; c: number; f: number; fib: number };
export const zero = (): Nutrition => ({ kcal: 0, p: 0, c: 0, f: 0, fib: 0 });
export const grams = (id: string, q: number) => q * (PIECE_G[id] ?? 1);

export function recipeNutrition(r: Recipe): Nutrition {
  const n = zero();
  for (const [id, q] of r.items) {
    const ing = ING[id];
    const k = grams(id, q) / 100;
    n.kcal += ing.kcal * k; n.p += ing.p * k; n.c += ing.c * k; n.f += ing.f * k; n.fib += ing.fib * k;
  }
  return n;
}

export function dishesNutrition(ids: string[]): Nutrition {
  return ids.reduce((a, id) => {
    const r = BY_ID[id];
    if (!r) return a;
    const b = recipeNutrition(r);
    return { kcal: a.kcal + b.kcal, p: a.p + b.p, c: a.c + b.c, f: a.f + b.f, fib: a.fib + b.fib };
  }, zero());
}

/** ICMR-NIN "My Plate for the Day", per adult per day. */
export const PLATE: { group: Group; label: string; target: number; unit: string }[] = [
  { group: 'veg', label: 'Vegetables', target: 400, unit: 'g' },
  { group: 'pulse', label: 'Pulses, egg, meat', target: 85, unit: 'g' },
  { group: 'cereal', label: 'Cereals and millets', target: 250, unit: 'g' },
  { group: 'milk', label: 'Milk and curd', target: 300, unit: 'ml' },
  { group: 'fruit', label: 'Fruits', target: 100, unit: 'g' },
  { group: 'nuts', label: 'Nuts and seeds', target: 35, unit: 'g' },
  { group: 'oil', label: 'Fats and oils', target: 27, unit: 'g' },
];
export type Status = 'On track' | 'Low' | 'A little high';
export const status = (have: number, target: number): Status =>
  have < target * 0.85 ? 'Low' : have > target * 1.1 ? 'A little high' : 'On track';

/** Average grams per day of each plate group, from each day's list of dishes. */
export function plateTotals(dayDishes: string[][]) {
  const sum: Record<string, number> = {};
  for (const ids of dayDishes) {
    for (const id of ids) {
      for (const [i, q] of BY_ID[id]?.items ?? []) sum[ING[i].group] = (sum[ING[i].group] ?? 0) + grams(i, q);
    }
  }
  const days = Math.max(1, dayDishes.length);
  return PLATE.map((row) => {
    const have = Math.round((sum[row.group] ?? 0) / days);
    return { ...row, have, status: status(have, row.target) };
  });
}
