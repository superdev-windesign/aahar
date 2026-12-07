import { ING, type Aisle } from '../data/ingredients';
import { RECIPES, type Recipe } from '../data/recipes';
import { FRESH } from './ration';
import { allowed, type Prefs, type Slot } from './planner';

/** Assumed to be in every kitchen, so never counted as missing: oil, ghee, sugar, gur, seeds. */
export const BASICS: Aisle[] = ['oil', 'spice'];

export type Suggestion = {
  recipe: Recipe;
  /** Ingredients the family has to buy first (not basics). */
  missing: string[];
  /** Ingredients from home this dish uses. */
  uses: string[];
  /** Of those, the ones that spoil: vegetables, dairy, meat. */
  usesFresh: string[];
};

/**
 * Dishes to cook from what is at home. `have` is the ticked list on the Ration page; anything the cook
 * reported finished counts as not at home. Only dishes the family's hard rules allow for `day`.
 * Order: fewest missing items, then most fresh items used up (they spoil first), then most items used.
 */
export function cookFromHome(
  have: string[], finished: string[], prefs: Prefs, day: number, slot: Slot,
  { maxMissing = 1, extra = [] as Recipe[] } = {},
): Suggestion[] {
  const home = new Set(have.filter((id) => !finished.includes(id)));
  const roles = slot === 'breakfast' ? ['breakfast'] : ['main'];
  const pool = [...extra, ...RECIPES].filter((r) => roles.includes(r.role) && r.items.length > 0 && allowed(r, prefs, day));
  const out: Suggestion[] = [];
  for (const r of pool) {
    const needed = [...new Set(r.items.map(([i]) => i))].filter((i) => ING[i] && !BASICS.includes(ING[i].aisle));
    if (!needed.length) continue;
    const uses = needed.filter((i) => home.has(i));
    if (!uses.length) continue; // nothing from home: not a "cook with what you have" dish
    const missing = needed.filter((i) => !home.has(i));
    if (missing.length > maxMissing) continue;
    out.push({ recipe: r, missing, uses, usesFresh: uses.filter((i) => FRESH.includes(ING[i].aisle)) });
  }
  return out.sort((a, b) =>
    a.missing.length - b.missing.length
    || b.usesFresh.length - a.usesFresh.length
    || b.uses.length - a.uses.length
    || a.recipe.time - b.recipe.time);
}
