import { ING } from '../data/ingredients';
import { BY_ID, RECIPES, type Recipe, type Role } from '../data/recipes';
import { recipeNutrition } from './nutrition';

export type Diet = 'veg' | 'egg' | 'nonveg' | 'jain' | 'vegan' | 'mixed';
export type Prefs = {
  diet: Diet; nonVegDays: boolean[]; noOnion: boolean;
  adults: number; kids: number; seniors: number;
  focus: string[]; avoid: string[]; cuisines: string[]; favourites: string[]; maxTime: number;
};
export const DEFAULT_PREFS: Prefs = {
  diet: 'veg', nonVegDays: [false, false, true, false, true, false, true], noOnion: false,
  adults: 2, kids: 2, seniors: 0, focus: ['Balanced eating'], avoid: [], cuisines: [], favourites: [], maxTime: 30,
};
export type Slot = 'breakfast' | 'lunch' | 'dinner';
export const SLOTS: Slot[] = ['breakfast', 'lunch', 'dinner'];
/** Recipe ids; the first is the main dish. */
export type Meal = string[];
export type Day = Record<Slot, Meal>;

export const tagsOf = (r: Recipe) => new Set(r.items.flatMap(([i]) => ING[i].tags));
export const isNonVeg = (r: Recipe) => { const t = tagsOf(r); return t.has('egg') || t.has('meat'); };
export const mealNonVeg = (m: Meal) => m.some((id) => BY_ID[id] && isNonVeg(BY_ID[id]));
export const isNonVegDay = (p: Prefs, day: number) => ['egg', 'nonveg', 'mixed'].includes(p.diet) && p.nonVegDays[day];

const AVOID_TAG: Record<string, string> = {
  Peanuts: 'peanut', Mushroom: 'mushroom', Karela: 'karela', Brinjal: 'brinjal', 'Milk products': 'dairy', Gluten: 'gluten',
};

/** Hard rules: never broken, whatever else gets relaxed. */
export function allowed(r: Recipe, prefs: Prefs, day: number): boolean {
  const t = tagsOf(r);
  const nonVegDay = isNonVegDay(prefs, day);
  if (t.has('meat') && (!nonVegDay || prefs.diet === 'egg')) return false;
  if (t.has('egg') && !nonVegDay) return false;
  if (prefs.diet === 'vegan' && t.has('dairy')) return false;
  if (prefs.diet === 'jain' && (t.has('root') || t.has('mushroom') || t.has('brinjal'))) return false;
  if (prefs.noOnion && t.has('onion')) return false;
  return !prefs.avoid.some((a) => t.has(AVOID_TAG[a]));
}

export const candidates = (role: Role, prefs: Prefs, day: number) =>
  RECIPES.filter((r) => r.role === role && allowed(r, prefs, day));

export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; };
}

function score(r: Recipe, prefs: Prefs, preferNonVeg: boolean, random: () => number): number {
  let s = random() * 4;
  const n = recipeNutrition(r);
  // Wheat roti and rice are the everyday staples; millet and maize breads turn up now and then.
  if (['phulka', 'rice', 'jeerarice'].includes(r.id)) s += 3;
  if (prefs.cuisines.some((c) => c.toLowerCase() === r.cuisine)) s += 2;
  if (prefs.favourites.some((f) => r.name.toLowerCase().includes(f.toLowerCase()))) s += 2;
  if (prefs.focus.includes('More protein')) s += n.p / 10;
  if (prefs.focus.includes('Weight control')) s -= n.kcal / 150;
  if (prefs.focus.includes('Diabetes-friendly')) s += n.fib / 4 - (r.items.some(([i]) => i === 'gur') ? 3 : 0);
  if (prefs.focus.includes('Heart-friendly')) s += n.fib / 6 - n.f / 12;
  if (preferNonVeg && isNonVeg(r)) s += 5;
  return s;
}

function pick(role: Role, prefs: Prefs, day: number, last: Map<string, number>, random: () => number, preferNonVeg = false): string {
  const all = candidates(role, prefs, day);
  const quick = (r: Recipe) => day >= 5 || r.time <= prefs.maxTime;
  const gap = (r: Recipe) => day - (last.get(r.id) ?? -99);
  // Relax cooking time first, then repeats. Diet and avoid rules are never relaxed.
  let pool = all.filter((r) => quick(r) && gap(r) >= 5);
  if (!pool.length) pool = all.filter((r) => gap(r) >= 5);
  if (!pool.length) pool = [...all].sort((a, b) => gap(b) - gap(a)).slice(0, 3);
  if (!pool.length) return '';
  const best = pool.map((r) => ({ r, s: score(r, prefs, preferNonVeg, random) })).sort((a, b) => b.s - a.s)[0].r;
  last.set(best.id, day);
  return best.id;
}

export function makeWeek(prefs: Prefs, seed = 1): Day[] {
  const random = seeded(seed);
  const last = new Map<string, number>();
  const any = { ...prefs, maxTime: 90 };
  return Array.from({ length: 7 }, (_, d) => {
    const meal = (...ids: string[]) => ids.filter(Boolean);
    const staple = () => pick('staple', any, d, new Map(), random);
    const breakfast = meal(pick('breakfast', prefs, d, last, random));
    const lunch = meal(pick('main', prefs, d, last, random), staple(), pick('side', prefs, d, last, random));
    const dinner = meal(pick('main', prefs, d, last, random, isNonVegDay(prefs, d)), staple(), pick('side', prefs, d, last, random));
    return { breakfast, lunch, dinner };
  });
}

/**
 * The best `count` like-for-like options for one dish of a meal: a main for the main (at = 0), and for the
 * dishes beside it the same kind of dish, so a roti is swapped for a roti or rice and a sabzi for a sabzi.
 */
export function swapOptions(week: Day[], prefs: Prefs, day: number, slot: Slot, filter: 'similar' | 'quick' | 'light', count = 4, at = 0): Recipe[] {
  const meal = week[day][slot];
  const current = BY_ID[meal[at]];
  const role: Role = at === 0 ? (slot === 'breakfast' ? 'breakfast' : 'main') : current?.role ?? 'side';
  // Staples repeat through the week by design; every other dish should not come back within 5 days.
  const used = new Set(role === 'staple' ? [] : week.flatMap((d, i) => (Math.abs(i - day) < 5 ? SLOTS.flatMap((s) => d[s]) : [])));
  const all = candidates(role, prefs, day).filter((r) => !meal.includes(r.id));
  const fresh = all.filter((r) => !used.has(r.id));
  const base = current ? recipeNutrition(current) : { kcal: 350, p: 12 };
  const key = (r: Recipe) => {
    const n = recipeNutrition(r);
    if (filter === 'quick') return r.time;
    if (filter === 'light') return n.kcal;
    return Math.abs(n.kcal - base.kcal) / 10 + Math.abs(n.p - base.p);
  };
  // Dishes not eaten lately come first, then the rest, so a longer list only ever grows at the end.
  const by = (list: Recipe[]) => [...list].sort((a, b) => key(a) - key(b));
  return [...by(fresh), ...by(all.filter((r) => used.has(r.id)))].slice(0, count);
}
