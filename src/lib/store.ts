import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { BY_ID, type Recipe } from '../data/recipes';
import { dayIndex, iso, mondayOf } from './dates';
import { DEFAULT_PREFS, makeWeek, type Day, type Meal, type Prefs, type Slot } from './planner';

export type Cook = { name: string; lang: 'hi' | 'en'; phone: string; via: 'app' | 'whatsapp'; canReport: boolean; linked?: boolean };
type State = {
  onboarded: boolean; lang: 'en' | 'hi'; prefs: Prefs; week: Day[]; weekStart: string; seed: number;
  cook: Cook | null; cookCardHidden: boolean; cookSeen: string; done: Record<string, boolean>;
  finished: string[]; have: string[]; faiths: string[]; custom: Recipe[]; links: Record<string, string>;
  /** Server sign-in for this family, and for a cook using this phone. */
  homeToken: string; cookToken: string;
  /** Whether first launch already looked for an invite code carried through the Play Store. */
  installChecked: boolean;
  /** Google account this family signed in with, if any. */
  googleEmail: string;
  /** Cook's daily menu reminder on this phone, as minutes after midnight; -1 is off. */
  cookRemind: number;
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
};

const emptyWeek = (): Day[] => Array.from({ length: 7 }, () => ({ breakfast: [], lunch: [], dinner: [] }));
const initial: State = {
  onboarded: false, lang: 'en', prefs: DEFAULT_PREFS, week: [], weekStart: '', seed: 1,
  cook: null, cookCardHidden: false, cookSeen: '', done: {}, finished: [], have: [],
  faiths: ['Hindu', 'Punjabi'], custom: [], links: {}, homeToken: '', cookToken: '', installChecked: false, googleEmail: '', cookRemind: -1,
};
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
        set({ seed, week: manual ? emptyWeek() : makeWeek(get().prefs, seed), weekStart: thisWeek(), have: [], done: {} });
      },
      rollWeek: () => { if (get().week.length && get().weekStart !== thisWeek()) get().generate(); },
      setMeal: (day, slot, meal) => set({ week: get().week.map((d, i) => (i === day ? { ...d, [slot]: meal } : d)) }),
      toggle: (key, id) => {
        const list = get()[key];
        set({ [key]: list.includes(id) ? list.filter((x) => x !== id) : [...list, id] } as Partial<State>);
      },
      addCustom: (r) => { BY_ID[r.id] = r; set({ custom: [...get().custom, r] }); },
      reset: () => set(initial),
    }),
    {
      name: 'ahar',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => { state?.custom.forEach((r) => { BY_ID[r.id] = r; }); },
    },
  ),
);
