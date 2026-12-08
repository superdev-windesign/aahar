import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { RECIPES, type Recipe } from '../data/recipes';
import { useDishName, useT } from '../lib/i18n';
import { recipeNutrition } from '../lib/nutrition';
import { allowed, isNonVeg } from '../lib/planner';
import { useStore } from '../lib/store';
import { C, F } from '../theme';
import { Dish } from '../ui/Dish';
import { Btn, Card, Chip, Mark, Row, Screen, T } from '../ui/kit';

const FILTERS: [string, (r: Recipe) => boolean][] = [
  ['For you', () => true], ['High protein', (r) => recipeNutrition(r).p >= 15], ['Under 20 min', (r) => r.time <= 20],
  ['Millets', (r) => r.items.some(([i]) => i === 'bajra' || i === 'jowar')],
];

export default function Feed() {
  const t = useT();
  const name = useDishName();
  const prefs = useStore((s) => s.prefs);
  const week_ = useStore((s) => s.week);
  const [filter, setFilter] = useState('For you');
  const test = FILTERS.find(([l]) => l === filter)![1];
  const fit = RECIPES.filter((r) => r.role !== 'staple' && [0, 1, 2, 3, 4, 5, 6].some((d) => allowed(r, prefs, d)) && test(r));
  // A different set of six each week, from the bundled recipes.
  const [week] = useState(() => Math.floor(Date.now() / 6.048e8));
  const picks = fit.length <= 6 ? fit : Array.from({ length: 6 }, (_, i) => fit[(week * 6 + i) % fit.length]);

  const inWeek = new Set(week_.flatMap((d) => Object.values(d).flat()));
  const add = (r: Recipe) => router.push({ pathname: '/week', params: { add: r.id } });
  const [hero, ...rest] = picks;

  const Tag = ({ text, strong }: { text: string; strong?: boolean }) => (
    <View style={[st.tag, strong && { backgroundColor: C.tint }]}><T style={[st.tagText, strong && { color: C.green }]}>{text}</T></View>
  );
  const tags = (r: Recipe) => {
    const n = recipeNutrition(r);
    return [`${r.time} min`, `${Math.round(n.kcal)} kcal`, `${Math.round(n.p)} g ${t('protein')}`];
  };

  return (
    <Screen tabs title={t('New this week')} kicker={t('Six picks, changing every week')}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} style={{ marginHorizontal: -20, paddingHorizontal: 20, flexGrow: 0 }}>
        {FILTERS.map(([l]) => <Chip key={l} label={t(l)} on={filter === l} onPress={() => setFilter(l)} />)}
        <View style={{ width: 24 }} />
      </ScrollView>
      {picks.length === 0 && <T v="sub">{t('Nothing matches this filter with your food choices.')}</T>}

      {hero && (
        <Card label={name(hero)} onPress={() => router.push(`/recipe/${hero.id}`)} style={{ padding: 0, overflow: 'hidden', gap: 0 }}
          below={<View style={{ paddingHorizontal: 14, paddingBottom: 14 }}>
            {inWeek.has(hero.id)
              ? <T v="sub" style={{ color: C.green }}>✓ {t('Already in your week')}</T>
              : <Btn title={t('Add to my week')} onPress={() => add(hero)} />}
          </View>}>
          <View style={st.heroArt}>
            <Dish recipe={hero} size={150} />
            <View style={st.pill}><T style={st.pillText}>{t('Pick of the week')}</T></View>
          </View>
          <View style={{ padding: 14, gap: 8 }}>
            <Row style={{ gap: 6 }}>
              <Mark nonVeg={isNonVeg(hero)} />
              <T v="label" style={{ textTransform: 'capitalize' }}>{hero.cuisine}</T>
            </Row>
            <T style={{ fontFamily: F.head, fontSize: 22, lineHeight: 28 }}>{name(hero)}</T>
            <Row style={{ gap: 6, flexWrap: 'wrap' }}>{tags(hero).map((x, i) => <Tag key={x} text={x} strong={i === 2} />)}</Row>
          </View>
        </Card>
      )}

      {rest.length > 0 && <T v="h2">{t('More to try')}</T>}
      <View style={st.grid}>
        {rest.map((r) => (
          <View key={r.id} style={st.tile}>
            <Pressable accessibilityRole="button" accessibilityLabel={name(r)} onPress={() => router.push(`/recipe/${r.id}`)}
              style={({ pressed }) => [{ gap: 6 }, pressed && { opacity: 0.7 }]}>
            <View style={st.tileArt}><Dish recipe={r} size={84} /></View>
            <Row style={{ gap: 6, alignItems: 'flex-start' }}>
              <View style={{ marginTop: 3 }}><Mark nonVeg={isNonVeg(r)} /></View>
              <T numberOfLines={2} style={{ flex: 1, fontFamily: F.semi, fontSize: 14, lineHeight: 19 }}>{name(r)}</T>
            </Row>
            <T v="sub" style={{ fontSize: 12 }}>{tags(r).slice(0, 2).join(' · ')}</T>
            </Pressable>
            {inWeek.has(r.id) ? (
              <T v="sub" style={{ color: C.green, fontSize: 12, minHeight: 36, textAlignVertical: 'center' }}>✓ {t('In your week')}</T>
            ) : (
              <Pressable accessibilityRole="button" accessibilityLabel={`${t('Add to my week')}: ${name(r)}`} onPress={() => add(r)} style={st.add}>
                <T style={{ color: C.green, fontFamily: F.semi, fontSize: 13 }}>+ {t('Add')}</T>
              </Pressable>
            )}
          </View>
        ))}
      </View>
    </Screen>
  );
}

const st = StyleSheet.create({
  heroArt: { height: 190, backgroundColor: C.tint, alignItems: 'center', justifyContent: 'center' },
  pill: { position: 'absolute', top: 12, left: 12, backgroundColor: C.card, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3 },
  pillText: { fontFamily: F.semi, fontSize: 12, lineHeight: 17, color: C.green },
  tag: { backgroundColor: C.ground, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  tagText: { fontFamily: F.medium, fontSize: 12, lineHeight: 16, color: C.sub },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { width: '48%', flexGrow: 1, backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.border, padding: 10, gap: 6 },
  tileArt: { height: 100, borderRadius: 12, backgroundColor: C.ground, alignItems: 'center', justifyContent: 'center' },
  add: { minHeight: 36, borderRadius: 10, borderWidth: 1, borderColor: C.chipBorder, alignItems: 'center', justifyContent: 'center' },
});
