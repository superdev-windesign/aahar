import { BY_ID } from '../data/recipes';
import { allowed, type Day, type Prefs, type Slot } from './planner';

export type Spot = { day: number; slot: Slot };

/** Why a meal cannot go to a spot, or '' if it can. Breakfast stays breakfast; food rules for that day apply. */
export function cannotGo(meal: string[], to: Spot, prefs: Prefs): string {
  const main = BY_ID[meal[0]];
  if (!main) return '';
  if ((main.role === 'breakfast') !== (to.slot === 'breakfast')) return main.role === 'breakfast' ? 'A breakfast dish stays at breakfast.' : 'Only breakfast dishes go at breakfast.';
  if (!meal.every((id) => !BY_ID[id] || allowed(BY_ID[id], prefs, to.day))) return 'That day does not allow this dish in your food choices.';
  return '';
}

/** Swaps two meals in the week. Returns the new week, or the reason it cannot. */
export function swapMeals(week: Day[], a: Spot, b: Spot, prefs: Prefs): { week: Day[] } | { why: string } {
  if (a.day === b.day && a.slot === b.slot) return { week };
  const ma = week[a.day][a.slot], mb = week[b.day][b.slot];
  const why = cannotGo(ma, b, prefs) || cannotGo(mb, a, prefs);
  if (why) return { why };
  const next = week.map((d) => ({ ...d }));
  next[a.day][a.slot] = mb;
  next[b.day][b.slot] = ma;
  return { week: next };
}
