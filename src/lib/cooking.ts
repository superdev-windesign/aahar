import { iso } from './dates';
import type { Slot } from './planner';
import { todayIndex, useStore } from './store';

/** Where one dish of today's meal stands: 0 not started, 1 cooking, 2 cooked. */
export const dishKey = (slot: Slot, id: string) => `${iso(new Date())}:${slot}:${id}`;

export function dishState(slot: Slot, id: string): 0 | 1 | 2 {
  const s = useStore.getState();
  if (s.done[`${iso(new Date())}:${slot}`]) return 2;
  return s.cooking[dishKey(slot, id)] ?? 0;
}

/** Sets one dish's state, and marks the whole meal cooked once every dish is. */
export function setDish(slot: Slot, id: string, state: 0 | 1 | 2) {
  const s = useStore.getState();
  const date = iso(new Date());
  const meal = s.week[todayIndex()]?.[slot] ?? [];
  const cooking = { ...s.cooking };
  // A meal marked done in one go (by the cook) counts every dish as cooked until one is changed.
  if (s.done[`${date}:${slot}`]) for (const d of meal) cooking[dishKey(slot, d)] = 2;
  if (state) cooking[dishKey(slot, id)] = state; else delete cooking[dishKey(slot, id)];
  const all = meal.length > 0 && meal.every((d) => cooking[dishKey(slot, d)] === 2);
  s.set({ cooking, done: { ...s.done, [`${date}:${slot}`]: all } });
}
