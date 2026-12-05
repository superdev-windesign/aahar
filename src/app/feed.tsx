import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { RECIPES, type Recipe } from '../data/recipes';
import { useDishName, useT } from '../lib/i18n';
import { recipeNutrition } from '../lib/nutrition';
import { allowed, isNonVeg } from '../lib/planner';
import { useStore } from '../lib/store';
import { F } from '../theme';
import { Dish } from '../ui/Dish';
import { Btn, Card, Chip, Mark, Row, Screen, T, Wrap } from '../ui/kit';

const FILTERS: [string, (r: Recipe) => boolean][] = [
  ['For you', () => true], ['High protein', (r) => recipeNutrition(r).p >= 15], ['Under 20 min', (r) => r.time <= 20],
  ['Millets', (r) => r.items.some(([i]) => i === 'bajra' || i === 'jowar')],
];

export default function Feed() {
  const t = useT();
  const name = useDishName();
  const prefs = useStore((s) => s.prefs);
  const [filter, setFilter] = useState('For you');
  const test = FILTERS.find(([l]) => l === filter)![1];
  const fit = RECIPES.filter((r) => r.role !== 'staple' && [0, 1, 2, 3, 4, 5, 6].some((d) => allowed(r, prefs, d)) && test(r));
  // A different set of six each week, from the bundled recipes.
  const [week] = useState(() => Math.floor(Date.now() / 6.048e8));
  const picks = fit.length <= 6 ? fit : Array.from({ length: 6 }, (_, i) => fit[(week * 6 + i) % fit.length]);

  return (
    <Screen tabs title={t('New this week')} kicker="Six picks, changing every week">
      <Wrap>{FILTERS.map(([l]) => <Chip key={l} label={l} on={filter === l} onPress={() => setFilter(l)} />)}</Wrap>
      {picks.length === 0 && <T v="sub">Nothing matches this filter with your food choices.</T>}
      {picks.map((r) => {
        const n = recipeNutrition(r);
        return (
          <Card key={r.id} label={name(r)} onPress={() => router.push(`/recipe/${r.id}`)}
            below={<Btn kind="link" title={t('Add to my week')} onPress={() => router.push({ pathname: '/week', params: { add: r.id } })} />}>
            <Row>
              <Dish recipe={r} size={72} />
              <View style={{ flex: 1 }}>
                <Row style={{ gap: 6 }}><Mark nonVeg={isNonVeg(r)} /><T style={{ fontFamily: F.semi, flex: 1 }}>{name(r)}</T></Row>
                <T v="sub">{Math.round(n.kcal)} kcal · {Math.round(n.p)} g protein · {r.time} min</T>
              </View>
            </Row>
          </Card>
        );
      })}
    </Screen>
  );
}
