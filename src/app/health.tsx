import { router } from 'expo-router';
import { View } from 'react-native';
import { BY_ID } from '../data/recipes';
import { useT } from '../lib/i18n';
import { dishesNutrition, plateTotals } from '../lib/nutrition';
import { allowed, SLOTS, type Day, type Prefs } from '../lib/planner';
import { useStore } from '../lib/store';
import { C, F } from '../theme';
import { Btn, Card, Row, Screen, T } from '../ui/kit';

// What can be added to close a gap: [plate group, dish, slot, text].
const FIXES = [
  ['milk', 'raita', 'dinner', 'Add a bowl of raita to dinners'],
  ['veg', 'salad', 'lunch', 'Add a salad to lunches'],
  ['fruit', 'fruitcurd', 'breakfast', 'Add a fruit and curd bowl to breakfasts'],
  ['nuts', 'chikki', 'breakfast', 'Add a small piece of til chikki to breakfasts'],
] as const;

/** Adds up to three servings of the dish, only on days where the diet allows it. */
function applyFix(week: Day[], prefs: Prefs, id: string, slot: (typeof SLOTS)[number]): Day[] {
  let left = 3;
  return week.map((d, i) => {
    if (!left || !d[slot].length || d[slot].includes(id) || !allowed(BY_ID[id], prefs, i)) return d;
    left -= 1;
    return { ...d, [slot]: [...d[slot], id] };
  });
}

export default function Health() {
  const t = useT();
  const { week, prefs, set } = useStore();
  const days = week.map((d) => SLOTS.flatMap((s) => d[s]));
  const rows = plateTotals(days);
  const n = dishesNutrition(days.flat());
  const count = Math.max(1, week.length);
  const low = rows.filter((r) => r.status === 'Low').map((r) => r.group as string);
  const fixes = FIXES.filter(([g, id, slot]) => low.includes(g) && week.length && applyFix(week, prefs, id, slot).some((d, i) => d !== week[i])).slice(0, 2);
  const fix = () => {
    set({ week: fixes.reduce((w, [, id, slot]) => applyFix(w, prefs, id, slot), week) });
    router.push('/week');
  };

  return (
    <Screen back title={t('Health this week')}>
      <T v="sub">Your plan against the ICMR-NIN daily plate, per adult per day. Approximate.</T>
      {rows.map((r) => (
        <Card key={r.group}>
          <Row style={{ justifyContent: 'space-between' }}>
            <T style={{ fontFamily: F.semi, flex: 1 }}>{r.label}</T>
            <T v="sub">{r.have} of {r.target} {r.unit}</T>
          </Row>
          <View style={{ height: 6, borderRadius: 3, backgroundColor: C.border }}>
            <View style={{ height: 6, borderRadius: 3, width: `${Math.min(100, (r.have / r.target) * 100)}%`, backgroundColor: r.status === 'On track' ? C.green : C.turmeric }} />
          </View>
          <T v="label">{r.status}</T>
        </Card>
      ))}
      <Card>
        <T>Each adult, per day: {Math.round(n.kcal / count)} kcal · {Math.round(n.p / count)} g protein</T>
        <T>Each child, per day: {Math.round((n.kcal / count) * 0.6)} kcal · {Math.round((n.p / count) * 0.6)} g protein</T>
      </Card>
      {fixes.length > 0 && (
        <>
          <T v="h2">{t('Two small fixes')}</T>
          {fixes.map((f) => <T key={f[0]}>• {f[3]}</T>)}
          <Btn title={t('Fix my week')} onPress={fix} />
        </>
      )}
    </Screen>
  );
}
