import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { BY_ID, type Recipe } from '../data/recipes';
import { dayIndex, iso, mondayOf } from './dates';
import { DEFAULT_PREFS, makeWeek, type Day, type Meal, type Prefs, type Slot } from './planner';

export type Cook = { name: string; lang: 'hi' | 'en'; phone: string; via: 'app' | 'whatsapp'; canReport: boolean; linked?: boolean };
/** What belongs to one family. Everything else (language, cook sign-in, Google) is the phone's. */
const FAMILY_KEYS = ['onboarded', 'prefs', 'week', 'weekStart', 'seed', 'cook', 'cookCardHidden', 'cookSeen', 'done', 'cooking',
  'finished', 'have', 'faiths', 'custom', 'links', 'homeToken', 'homeId'] as const;
type FamilyKey = typeof FAMILY_KEYS[number];
/** A family other than the open one. snap is its saved data; null when it is only on the server so far. */
export type Family = { id: string; name: string; homeId: number; snap: Partial<Pick<State, FamilyKey>> | null };

type State = {
  onboarded: boolean; lang: 'en' | 'hi'; prefs: Prefs; week: Day[]; weekStart: string; seed: number;
  cook: Cook | null; cookCardHidden: boolean; cookSeen: string; done: Record<string, boolean>;
  /** Each dish of a meal: 1 while cooking, 2 once cooked. Key is date:slot:dish. */
  cooking: Record<string, 1 | 2>;
  finished: string[]; have: string[]; faiths: string[]; custom: Recipe[]; links: Record<string, string>;
  /** Server sign-in for this family, and for a cook using this phone. */
  homeToken: string; cookToken: string;
  /** Whether first launch already looked for an invite code carried through the Play Store. */
  installChecked: boolean;
  /** Google account this family signed in with, if any. */
  googleEmail: string;
  /** Cook's daily menu reminder on this phone, as minutes after midnight; -1 is off. */
  cookRemind: number;
  /** The open family: its name, its id on this phone, and its home on the server (0 = not known yet). */
  familyId: string; familyName: string; homeId: number;
  /** The other families this person runs. */
  families: Family[];
};
type Actions = {
  set: (s: Partial<State>) => void;
  setPrefs: (p: Partial<Prefs>) => void;
  generate: (manual?: boolean) => void;
  rollWeek: () => void;
  setMeal: (day: number, slot: Slot, meal: Meal) => void;
  toggle: (key: 'finished' | 'have', id: string) => void;
  addCustom: (r: Recipe) => void;
  reset: () => void;
  /** Opens another family; the open one is kept in families. */
  switchFamily: (id: string) => void;
  /** Starts a new, empty family and opens it, so the setup steps can run for it. */
  addFamily: (name: string, homeToken?: string, homeId?: number) => void;
};

const emptyWeek = (): Day[] => Array.from({ length: 7 }, () => ({ breakfast: [], lunch: [], dinner: [] }));
const initial: State = {
  onboarded: false, lang: 'en', prefs: DEFAULT_PREFS, week: [], weekStart: '', seed: 1,
  cook: null, cookCardHidden: false, cookSeen: '', done: {}, cooking: {}, finished: [], have: [],
  faiths: ['Hindu', 'Punjabi'], custom: [], links: {}, homeToken: '', cookToken: '', installChecked: false, googleEmail: '', cookRemind: -1,
  familyId: 'f1', familyName: '', homeId: 0, families: [],
};
/** The open family, packed up to sit in families. */
const current = (s: State): Family => ({
  id: s.familyId, name: s.familyName || 'My family', homeId: s.homeId,
  snap: Object.fromEntries(FAMILY_KEYS.map((k) => [k, s[k]])) as Family['snap'],
});
export const todayIndex = () => dayIndex(new Date());
const thisWeek = () => iso(mondayOf(new Date()));

export const useStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      ...initial,
      set: (s) => set(s),
      setPrefs: (p) => set({ prefs: { ...get().prefs, ...p } }),
      generate: (manual) => {
        const seed = get().seed + 1;
        set({ seed, week: manual ? emptyWeek() : makeWeek(get().prefs, seed), weekStart: thisWeek(), have: [], done: {}, cooking: {} });
      },
      rollWeek: () => { if (get().week.length && get().weekStart !== thisWeek()) get().generate(); },
      setMeal: (day, slot, meal) => set({ week: get().week.map((d, i) => (i === day ? { ...d, [slot]: meal } : d)) }),
      toggle: (key, id) => {
        const list = get()[key];
        set({ [key]: list.includes(id) ? list.filter((x) => x !== id) : [...list, id] } as Partial<State>);
      },
      addCustom: (r) => { BY_ID[r.id] = r; set({ custom: [...get().custom, r] }); },
      reset: () => set(initial),
      switchFamily: (id) => {
        const s = get();
        const to = s.families.find((f) => f.id === id);
        if (!to || id === s.familyId) return;
        const fresh = Object.fromEntries(FAMILY_KEYS.map((k) => [k, initial[k]]));
        to.snap?.custom?.forEach((r) => { BY_ID[r.id] = r; });
        set({
          ...fresh, ...to.snap,
          familyId: to.id, familyName: to.name, homeId: to.snap?.homeId || to.homeId,
          families: [...s.families.filter((f) => f.id !== id), current(s)],
        } as Partial<State>);
        get().rollWeek();
      },
      addFamily: (name, homeToken = '', homeId = 0) => {
        const s = get();
        const fresh = Object.fromEntries(FAMILY_KEYS.map((k) => [k, initial[k]]));
        set({
          ...fresh, homeToken, homeId, familyId: `f${Date.now().toString(36)}`, familyName: name,
          families: [...s.families, current(s)],
        } as Partial<State>);
      },
    }),
    {
      name: 'ahar',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        state?.custom.forEach((r) => { BY_ID[r.id] = r; });
        state?.families?.forEach((f) => f.snap?.custom?.forEach((r) => { BY_ID[r.id] = r; }));
      },
    },
  ),
);
