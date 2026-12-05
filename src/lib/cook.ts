import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { BY_ID } from '../data/recipes';
import { api, online } from './api';
import { iso } from './dates';
import { SLOTS, type Day } from './planner';
import { portions } from './ration';
import { todayIndex, useStore } from './store';
import { logEvent } from './sync';

export type CookHome = {
  homeId: number; name: string; canReport: boolean;
  /** Head count, for display. */
  people: number;
  /** Adult portions (child 0.6, senior 0.8); quantities are scaled by this. */
  portions: number;
  menu: Day | null; done: Record<string, boolean>; finished: string[];
};
type Remote = { name: string; lang: 'hi' | 'en'; homes: CookHome[] };

/** Drop dish ids this phone does not know (for example another family's own dishes). */
const known = (d: Day | null): Day | null => d && {
  breakfast: d.breakfast.filter((id) => BY_ID[id]), lunch: d.lunch.filter((id) => BY_ID[id]), dinner: d.dinner.filter((id) => BY_ID[id]),
};

/**
 * The cook's homes and today's menus. With a cook sign-in it comes from the server;
 * otherwise it is this phone's own family, previewed in the cook's view.
 */
export function useCookData() {
  const s = useStore();
  const [remote, setRemote] = useState<Remote | null>(null);
  const [error, setError] = useState('');
  const signedIn = online && !!s.cookToken;
  const date = iso(new Date());

  const refresh = useCallback(async () => {
    if (!signedIn) {
      if (s.cook) useStore.getState().set({ cookSeen: date });
      return;
    }
    try {
      const r = await api<Remote>('GET', '/cook/today', undefined, s.cookToken);
      setRemote({ ...r, homes: r.homes.map((h) => ({ ...h, menu: known(h.menu) })) });
      setError('');
    } catch {
      setError('Could not load. Check the internet and try again.');
    }
  }, [signedIn, s.cookToken, s.cook, date]);

  useFocusEffect(useCallback(() => { refresh(); logEvent('cook_open'); }, [refresh]));

  const local: CookHome = {
    homeId: 0, name: 'Your home', canReport: s.cook?.canReport ?? true,
    people: s.prefs.adults + s.prefs.kids + s.prefs.seniors, portions: portions(s.prefs), menu: s.week[todayIndex()] ?? null,
    done: Object.fromEntries(SLOTS.map((sl) => [sl, !!s.done[`${date}:${sl}`]])), finished: s.finished,
  };
  const homes = signedIn ? remote?.homes ?? [] : [local];

  async function report(homeId: number, change: { done?: Record<string, boolean>; finished?: string[] }) {
    if (signedIn) {
      await api('POST', `/cook/homes/${homeId}/report`, change, s.cookToken);
      await refresh();
      return;
    }
    const st = useStore.getState();
    if (change.done) st.set({ done: { ...st.done, ...Object.fromEntries(Object.entries(change.done).map(([k, v]) => [`${date}:${k}`, v])) } });
    if (change.finished) st.set({ finished: change.finished });
  }

  return {
    signedIn, homes, error, refresh, report,
    name: signedIn ? remote?.name ?? '' : s.cook?.name ?? '',
    hi: (signedIn ? remote?.lang : s.cook?.lang ?? 'hi') !== 'en',
    loading: signedIn && !remote && !error,
  };
}
