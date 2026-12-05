import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { BY_ID } from '../data/recipes';
import { SLOT_EN } from '../lib/actions';
import { DAYS } from '../lib/dates';
import { useDishName, useT } from '../lib/i18n';
import { recipeNutrition } from '../lib/nutrition';
import { allowed, isNonVeg, swapOptions, type Slot } from '../lib/planner';
import { useStore } from '../lib/store';
import { C, F } from '../theme';
import { Dish } from '../ui/Dish';
import { Btn, Card, Chip, Mark, Row, Screen, T, Wrap, goBack } from '../ui/kit';

export default function Swap() {
  const t = useT();
  const name = useDishName();
  const params = useLocalSearchParams<{ day: string; slot: Slot }>();
  const day = Number(params.day ?? 0);
  const slot = params.slot ?? 'dinner';
  const { week, prefs, custom, setMeal } = useStore();
  const [filter, setFilter] = useState<'similar' | 'quick' | 'light'>('similar');
  const [offset, setOffset] = useState(0);
  const [picked, setPicked] = useState('');
  if (!week[day]) return <Screen back title={t('Swap')}><T>No plan yet.</T></Screen>;

  const meal = week[day][slot];
  const own = custom.filter((r) => r.role === (slot === 'breakfast' ? 'breakfast' : 'main') && allowed(r, prefs, day));
  const options = [...own, ...swapOptions(week, prefs, day, slot, filter, offset)];
  const use = () => {
    // An empty lunch or dinner gets a roti alongside; otherwise the sides stay.
    const sides = meal.length ? meal.slice(1) : slot !== 'breakfast' && allowed(BY_ID.phulka, prefs, day) ? ['phulka'] : [];
    setMeal(day, slot, [picked, ...sides]);
    goBack();
  };

  return (
    <Screen back title={`${t('Swap')} · ${t(SLOT_EN[slot])}`} kicker={DAYS[day]}
      footer={<Btn title={t('Use this')} disabled={!picked} onPress={use} />}>
      {meal.length > 0 && <T v="sub">Planned now: {meal.map((id) => name(BY_ID[id])).join(', ')}</T>}
      <Wrap>
        {([['similar', 'Similar nutrition'], ['quick', 'Quicker'], ['light', 'Lighter']] as const).map(([id, label]) => (
          <Chip key={id} label={label} on={filter === id} onPress={() => { setFilter(id); setOffset(0); }} />
        ))}
      </Wrap>
      {options.map((r) => {
        const n = recipeNutrition(r);
        return (
          <Card key={r.id} label={name(r)} onPress={() => setPicked(r.id)} style={picked === r.id ? { borderColor: C.green, backgroundColor: C.tint } : undefined}>
            <Row>
              <Dish recipe={r} size={60} />
              <View style={{ flex: 1, gap: 2 }}>
                <Row style={{ gap: 6 }}>
                  <Mark nonVeg={isNonVeg(r)} />
                  <T style={{ fontFamily: F.semi, flex: 1 }}>{name(r)}</T>
                </Row>
                <T v="sub">{r.items.length ? `${Math.round(n.kcal)} kcal · ${Math.round(n.p)} g protein · ${r.time} min` : 'Your own dish'}</T>
              </View>
            </Row>
          </Card>
        );
      })}
      <Btn kind="outline" title={t('Show 4 more')} onPress={() => setOffset(offset + 4)} />
      <Btn kind="link" title={t('Add my own dish')} onPress={() => router.push('/add-dish')} />
    </Screen>
  );
}
