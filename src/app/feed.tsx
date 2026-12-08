import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { ING } from '../data/ingredients';
import { RECIPES, type Recipe } from '../data/recipes';
import { useDishName, useT } from '../lib/i18n';
import { recipeNutrition } from '../lib/nutrition';
import { allowed, isNonVeg } from '../lib/planner';
import { useStore } from '../lib/store';
import { C, F, R } from '../theme';
import { DishPhoto } from '../ui/Dish';
import { Empty, Icon, Mark, Press, Rise, Row, Screen, T } from '../ui/kit';

const FILTERS: [string, string, (r: Recipe) => boolean][] = [
  ['For you', '✨', () => true], ['High protein', '💪', (r) => recipeNutrition(r).p >= 15], ['Under 20 min', '⚡', (r) => r.time <= 20],
  ['Millets', '🌾', (r) => r.items.some(([i]) => i === 'bajra' || i === 'jowar')],
];

export default function Feed() {
  const t = useT();
  const name = useDishName();
  const prefs = useStore((s) => s.prefs);
  const plan = useStore((s) => s.week);
  const [filter, setFilter] = useState('For you');
  const [q, setQ] = useState('');
  const [week] = useState(() => Math.floor(Date.now() / 6.048e8));
  const fits = (r: Recipe) => r.role !== 'staple' && r.role !== 'side' && [0, 1, 2, 3, 4, 5, 6].some((d) => allowed(r, prefs, d));
  const test = FILTERS.find(([l]) => l === filter)![2];
  const fit = RECIPES.filter((r) => fits(r) && test(r));
  // A different set each week, from the bundled recipes.
  const pick = (list: Recipe[], n: number, shift = 0) => (list.length <= n ? list : Array.from({ length: n }, (_, i) => list[(week * n + shift + i) % list.length]));
  const picks = pick(fit, 7);
  const quick = pick(RECIPES.filter((r) => fits(r) && r.time <= 20), 6, 3);
  const inWeek = new Set(plan.flatMap((d) => Object.values(d).flat()));
  const add = (r: Recipe) => router.push({ pathname: '/week', params: { add: r.id } });
  const open = (r: Recipe) => router.push(`/recipe/${r.id}`);
  const [hero, ...rest] = picks;
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const hay = (r: Recipe) => [r.name, r.hi, r.cuisine, ...r.items.map(([i]) => `${ING[i]?.name ?? ''} ${ING[i]?.hi ?? ''}`)].join(' ').toLowerCase();
  const found = words.length ? RECIPES.filter((r) => fits(r) && words.every((w) => hay(r).includes(w))) : [];
  const stats = (r: Recipe) => { const n = recipeNutrition(r); return `${r.time} min · ${Math.round(n.kcal)} kcal · ${Math.round(n.p)} g ${t('protein')}`; };

  const row = (r: Recipe, i: number) => (
        <Rise key={r.id} i={i}>
          <View style={st.card}>
            <Press onPress={() => open(r)} label={name(r)} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <View style={{ width: 104 }}><DishPhoto recipe={r} height={104} radius={14} /></View>
              <View style={{ flex: 1, gap: 4 }}>
                <Row style={{ gap: 6 }}><Mark nonVeg={isNonVeg(r)} /><T v="label" style={{ textTransform: 'capitalize' }}>{r.cuisine}</T></Row>
                <T numberOfLines={2} style={{ fontFamily: F.semi, fontSize: 16, lineHeight: 21 }}>{name(r)}</T>
                <T v="sub" style={{ fontSize: 12 }}>{stats(r)}</T>
              </View>
            </Press>
            <View style={{ alignItems: 'flex-end' }}>{addBtn(r)}</View>
          </View>
        </Rise>
  );

  const addBtn = (r: Recipe, light = false) => inWeek.has(r.id)
    ? <View style={[st.added, light && { backgroundColor: 'rgba(255,255,255,0.9)' }]}><T style={{ color: C.green, fontFamily: F.semi, fontSize: 12 }}>✓ {t('In your week')}</T></View>
    : <Press onPress={() => add(r)} label={`${t('Add to my week')}: ${name(r)}`} style={[st.add, light && st.addLight]}>
        <T style={{ color: light ? C.text : '#FFFFFF', fontFamily: F.semi, fontSize: 13 }}>+ {t('Add to week')}</T>
      </Press>;

  return (
    <Screen tabs title={t('Discover')} kicker={t('New picks every week')}>
      <View style={st.search}>
        <Icon name="search" size={20} color={C.sub} />
        <TextInput value={q} onChangeText={setQ} placeholder={t('Search dishes or ingredients')} placeholderTextColor="#8A978E"
          accessibilityLabel={t('Search dishes or ingredients')} returnKeyType="search" maxFontSizeMultiplier={1.4} style={st.input} />
        {q ? <Press onPress={() => setQ('')} label={t('Clear search')} style={st.clear}><T style={{ color: C.sub, fontSize: 18 }}>✕</T></Press> : null}
      </View>
      {words.length > 0 ? <>
        <T v="sub">{found.length} {t(found.length === 1 ? 'dish found' : 'dishes found')}</T>
        {found.length === 0 && <Empty emoji="🔍" title={`${t('No dish matches')} "${q.trim()}"`} hint={t('Try a dish name like poha, or an ingredient like paneer.')} action={t('Clear search')} onAction={() => setQ('')} />}
        {found.map(row)}
      </> : <>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20, flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
        {FILTERS.map(([l, e]) => {
          const on = filter === l;
          return (
            <Press key={l} role="tab" state={{ selected: on }} onPress={() => setFilter(l)} style={[st.chip, on && st.chipOn]}>
              <T style={{ fontSize: 15 }}>{e}</T>
              <T style={{ fontFamily: F.semi, fontSize: 14, color: on ? '#FFFFFF' : C.text }}>{t(l)}</T>
            </Press>
          );
        })}
      </ScrollView>

      {!hero && <Empty emoji="🔍" title={t('Nothing matches this filter with your food choices.')} action={t('Show all')} onAction={() => setFilter('For you')} />}

      {hero && (
        <Rise>
          <View style={st.hero}>
            <Press onPress={() => open(hero)} label={name(hero)}>
              <DishPhoto recipe={hero} height={260} />
              <View style={st.shade} />
              <View style={st.heroText}>
                <View style={st.badge}><T style={{ fontFamily: F.semi, fontSize: 11, color: C.green, letterSpacing: 0.5 }}>★ {t('Pick of the week').toUpperCase()}</T></View>
                <T style={{ fontFamily: F.head, fontSize: 28, lineHeight: 34, color: '#FFFFFF' }}>{name(hero)}</T>
                <T style={{ color: '#F1F3F1', fontSize: 13, lineHeight: 18, textTransform: 'capitalize' }}>{hero.cuisine} · {stats(hero)}</T>
              </View>
            </Press>
            <View style={{ position: 'absolute', right: 14, top: 14 }}>{addBtn(hero, true)}</View>
          </View>
        </Rise>
      )}

      {filter === 'For you' && quick.length > 0 && (
        <>
          <Row style={{ justifyContent: 'space-between', marginTop: 6 }}>
            <T v="h2" style={{ marginTop: 0 }}>⚡ {t('Quick, under 20 min')}</T>
          </Row>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20, flexGrow: 0 }} contentContainerStyle={{ gap: 12, paddingHorizontal: 20 }}>
            {quick.map((r) => (
              <Press key={r.id} onPress={() => open(r)} label={name(r)} style={st.mini}>
                <DishPhoto recipe={r} height={110} radius={14} />
                <View style={st.timePill}><T style={{ fontFamily: F.semi, fontSize: 11, color: C.text }}>{r.time} min</T></View>
                <T numberOfLines={2} style={{ fontFamily: F.semi, fontSize: 14, lineHeight: 19, marginTop: 8 }}>{name(r)}</T>
              </Press>
            ))}
          </ScrollView>
        </>
      )}

      {rest.length > 0 && <T v="h2">{t('More to try')}</T>}
      {rest.map(row)}
      </>}
    </Screen>
  );
}

const st = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 50, paddingLeft: 14, borderRadius: R.lg, backgroundColor: C.card, borderWidth: 1, borderColor: C.chipBorder },
  input: { flex: 1, minHeight: 48, fontFamily: F.body, fontSize: 15, color: C.text },
  clear: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 14, borderRadius: 21, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  chipOn: { backgroundColor: C.text, borderColor: C.text },
  hero: { borderRadius: R.xl, overflow: 'hidden', backgroundColor: C.text },
  shade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 150, backgroundColor: 'rgba(16,32,22,0.62)' },
  heroText: { position: 'absolute', left: 16, right: 16, bottom: 16, gap: 4 },
  badge: { alignSelf: 'flex-start', backgroundColor: '#FFFFFF', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2, marginBottom: 4 },
  add: { minHeight: 44, paddingHorizontal: 16, borderRadius: 22, backgroundColor: C.green, justifyContent: 'center' },
  addLight: { backgroundColor: '#FFFFFF' },
  added: { minHeight: 44, paddingHorizontal: 14, borderRadius: 22, backgroundColor: C.tint, justifyContent: 'center' },
  mini: { width: 150 },
  timePill: { position: 'absolute', top: 8, left: 8, backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 1 },
  card: { backgroundColor: C.card, borderRadius: R.xl, borderWidth: 1, borderColor: C.border, padding: 10, gap: 6 },
});
