import { ING, type Aisle } from '../data/ingredients';
import { BY_ID } from '../data/recipes';
import { SLOTS, type Day, type Prefs } from './planner';

/** Adult-equivalent servings. */
export const portions = (p: Prefs) => p.adults + p.kids * 0.6 + p.seniors * 0.8;
export const FRESH: Aisle[] = ['dairy', 'veg', 'meat'];
export const AISLE_LABEL: Record<Aisle, string> = {
  grain: 'Grains and flour', dal: 'Dals and pulses', oil: 'Oil and ghee', spice: 'Sweeteners and seeds',
  dairy: 'Dairy and eggs', veg: 'Vegetables and fruit', meat: 'Meat and fish',
};
export type RationItem = { id: string; aisle: Aisle; amount: number; label: string };

export function formatQty(id: string, amount: number): string {
  const { unit } = ING[id];
  if (unit === 'pc') return String(Math.ceil(amount));
  if (amount >= 1000) return `${+(amount / 1000).toFixed(2)} ${unit === 'ml' ? 'L' : 'kg'}`;
  return `${Math.round(amount)} ${unit}`;
}

/** Month: dry goods for 4 weeks. Week: fresh items for 1 week. Rounded up to pack sizes. */
export function ration(week: Day[], prefs: Prefs, view: 'month' | 'week'): RationItem[] {
  const total: Record<string, number> = {};
  for (const d of week) {
    for (const s of SLOTS) {
      for (const id of d[s]) {
        for (const [i, q] of BY_ID[id]?.items ?? []) total[i] = (total[i] ?? 0) + q * portions(prefs);
      }
    }
  }
  return Object.entries(total)
    .filter(([id]) => FRESH.includes(ING[id].aisle) === (view === 'week'))
    .map(([id, q]) => {
      const { pack, aisle } = ING[id];
      const amount = Math.ceil((q * (view === 'month' ? 4 : 1)) / pack - 1e-9) * pack;
      return { id, aisle, amount, label: formatQty(id, amount) };
    })
    .sort((a, b) => a.aisle.localeCompare(b.aisle) || b.amount - a.amount);
}

/** Oil, ghee, sugar and seeds: taken as always in the kitchen, never flagged as missing. */
const BASIC: Aisle[] = ['oil', 'spice'];

export type Use = { day: number; slot: (typeof SLOTS)[number]; recipe: string };
/** Every meal in the week that uses this ingredient, in week order. */
export function usedIn(week: Day[], ing: string): Use[] {
  const out: Use[] = [];
  week.forEach((d, day) => SLOTS.forEach((slot) => d[slot].forEach((recipe) => {
    if (BY_ID[recipe]?.items.some(([i]) => i === ing)) out.push({ day, slot, recipe });
  })));
  return out;
}

/** Ingredients a meal needs that are not at home: not ticked on the Ration page, or reported finished by the cook. */
export function missingFor(meal: string[], have: string[], finished: string[] = []): string[] {
  const need = new Set(meal.flatMap((id) => BY_ID[id]?.items.map(([i]) => i) ?? []));
  return [...need].filter((i) => ING[i] && !BASIC.includes(ING[i].aisle) && (!have.includes(i) || finished.includes(i)));
}
