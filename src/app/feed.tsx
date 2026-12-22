import { router } from 'expo-router';
import { useState } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { haptic } from '../lib/haptics';
import { ING } from '../data/ingredients';
import { ALL_RECIPES, NEW_IDS, type Recipe } from '../data/recipes';
import { useDishName, useT } from '../lib/i18n';
import { recipeNutrition } from '../lib/nutrition';
import { allowed, isNonVeg } from '../lib/planner';
import { useStore } from '../lib/store';
import { nextSlot, SLOT_EN, SLOT_TIME } from '../lib/actions';
import { DAYS, DAYS_HI } from '../lib/dates';
import { C, F, LIFT, R } from '../theme';
import { DishPhoto } from '../ui/Dish';
import { Empty, Icon, Mark, Press, Rise, Row, Screen, T, type IconName } from '../ui/kit';

const FILTERS: [string, IconName, (r: Recipe) => boolean][] = [
  ['For you', 'sparkle', () => true], ['New dishes', 'star', (r) => NEW_IDS.has(r.id)], ['High protein', 'strong', (r) => recipeNutrition(r).p >= 15], ['Under 20 min', 'bolt', (r) => r.time <= 20],
  ['Millets', 'grain', (r) => r.items.some(([i]) => i === 'bajra' || i === 'jowar')],
];

// Shelves for the For you page: one sideways row per kind of dish.
const SHELVES: [string, IconName, (r: Recipe) => boolean][] = [
  ['Breakfast', 'today', (r) => r.role === 'breakfast'],
  ['Dal and curries', 'dal', (r) => r.role === 'main' && r.kind === 'curry'],
  ['Dry sabzi', 'leaf', (r) => r.role === 'main' && r.kind === 'dry'],
  ['Rice and pulao', 'grain', (r) => r.role === 'main' && r.kind === 'grain'],
  ['Breads and snacks', 'plate', (r) => r.role === 'main' && (r.kind === 'flat' || r.kind === 'pieces')],
  ['Sweets', 'party', (r) => r.role === 'sweet'],
];
const SHELF_SIZE = 8;

export default function Feed() {
  const t = useT();
  const name = useDishName();
  const prefs = useStore((s) => s.prefs);
  const plan = useStore((s) => s.week);
  const [filter, setFilter] = useState('For you');
  const [q, setQ] = useState('');
  const [focus, setFocus] = useState(false);
  const [shelf, setShelf] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const lang = useStore((s) => s.lang);
  const pickFilter = (l: string) => { if (l !== filter) haptic.select(); setFilter(l); };
  const [week] = useState(() => Math.floor(Date.now() / 6.048e8));
  const fits = (r: Recipe) => (NEW_IDS.has(r.id) || (r.role !== 'staple' && r.role !== 'side')) && [0, 1, 2, 3, 4, 5, 6].some((d) => allowed(r, prefs, d));
  const test = FILTERS.find(([l]) => l === filter)![2];
  const fit = ALL_RECIPES.filter((r) => fits(r) && test(r));
  // A different set each week, from the bundled recipes.
  const pick = (list: Recipe[], n: number, shift = 0) => (list.length <= n ? list : Array.from({ length: n }, (_, i) => list[(week * n + shift + i) % list.length]));
  const picks = filter === 'New dishes' ? fit : pick(fit, 7);
  const fresh = pick(ALL_RECIPES.filter((r) => NEW_IDS.has(r.id) && fits(r)), 8, 5);
  const quick = pick(ALL_RECIPES.filter((r) => fits(r) && r.time <= 20), 6, 3);
  const inWeek = new Set(plan.flatMap((d) => Object.values(d).flat()));
  const add = (r: Recipe) => router.push({ pathname: '/week', params: { add: r.id } });
  const open = (r: Recipe) => router.push(`/recipe/${r.id}`);
  const [hero, ...rest] = picks;
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const hay = (r: Recipe) => [r.name, r.hi, r.cuisine, ...r.items.map(([i]) => `${ING[i]?.name ?? ''} ${ING[i]?.hi ?? ''}`)].join(' ').toLowerCase();
  const found = words.length ? ALL_RECIPES.filter((r) => fits(r) && words.every((w) => hay(r).includes(w))) : [];
  const shelves = SHELVES.map(([l, icon, test], k) => ({ l, icon, all: ALL_RECIPES.filter((r) => fits(r) && test(r)), k })).filter((x) => x.all.length > 0);
  const openShelf = shelves.find((x) => x.l === shelf);
  const KEY = ['paneer', 'chana', 'rajma', 'potato', 'moong', 'egg', 'chicken', 'palak', 'bhindi', 'gobi', 'mushroom', 'toor'];
  const count = (i: string) => plan.flatMap((d) => Object.values(d).flat()).filter((id) => ALL_RECIPES.find((r) => r.id === id)?.items.some(([x]) => x === i)).length;
  const love = KEY.filter((i) => ING[i]).map((i) => [i, count(i)] as const).sort((a, b) => b[1] - a[1]).find(([i]) => ALL_RECIPES.some((r) => fits(r) && r.items.some(([x]) => x === i)))?.[0] ?? 'paneer';
  const loved = pick(ALL_RECIPES.filter((r) => fits(r) && r.id !== hero?.id && r.items.some(([x]) => x === love)), 8, 2);
  const now = new Date();
  const slot = nextSlot();
  const hrs = Math.max(0, Number(SLOT_TIME[slot].split(':')[0]) + (slot === 'breakfast' ? 0 : 12) - now.getHours());
  const when = slot === 'breakfast' ? t('this morning') : slot === 'lunch' ? t('for lunch') : t('tonight');
  const day = (lang === 'hi' ? DAYS_HI : DAYS)[(now.getDay() + 6) % 7];
  const stats = (r: Recipe) => { const n = recipeNutrition(r); return `${Math.round(n.kcal)} kcal · ${Math.round(n.p)} g ${t('protein')}`; };

  const row = (r: Recipe, i: number) => (
        <Rise key={r.id} i={i}>
          <View style={st.card}>
            <Press onPress={() => open(r)} label={name(r)} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <View style={{ width: 104 }}><DishPhoto recipe={r} height={104} radius={14} /></View>
              <View style={{ flex: 1, gap: 4 }}>
                <Row style={{ gap: 6 }}><Mark nonVeg={isNonVeg(r)} /><T v="label" style={{ textTransform: 'capitalize', flexShrink: 1 }} numberOfLines={1}>{r.cuisine}</T>{NEW_IDS.has(r.id) && <View style={st.newTag}><T style={{ fontFamily: F.semi, fontSize: 10, lineHeight: 14, color: C.turmericText }}>{t('NEW')}</T></View>}</Row>
                <T numberOfLines={2} style={{ fontFamily: F.semi, fontSize: 16, lineHeight: 21 }}>{name(r)}</T>
                <T v="sub" style={{ fontSize: 12 }}>{stats(r)}</T>
              </View>
            </Press>
            <View style={{ alignItems: 'flex-end' }}>{addBtn(r)}</View>
          </View>
        </Rise>
  );

  const mini = (r: Recipe, sub?: string, cap = false) => (
    <Press key={r.id} onPress={() => open(r)} label={name(r)} style={st.mini}>
      <DishPhoto recipe={r} height={110} radius={14} />
      <T numberOfLines={2} style={{ fontFamily: F.semi, fontSize: 14, lineHeight: 19, marginTop: 8 }}>{name(r)}</T>
      {sub ? <T v="sub" numberOfLines={1} style={[{ fontSize: 12, lineHeight: 16 }, cap && { textTransform: 'capitalize' }]}>{sub}</T> : null}
    </Press>
  );

  const addBtn = (r: Recipe, light = false) => inWeek.has(r.id)
    ? <View style={[st.added, light && { backgroundColor: 'rgba(255,255,255,0.9)' }]}><Row style={{ gap: 4 }}><Icon name="check" size={14} color={C.green} weight="bold" /><T style={{ color: C.green, fontFamily: F.semi, fontSize: 12 }}>{t('In your week')}</T></Row></View>
    : <Press onPress={() => { haptic.tap(); add(r); }} label={`${t('Add to my week')}: ${name(r)}`} style={[st.add, light && st.addLight]}>
        <T style={{ color: light ? C.text : '#FFFFFF', fontFamily: F.semi, fontSize: 13 }}>+ {t('Add to week')}</T>
      </Press>;

  if (openShelf) return (
    <Screen key={openShelf.l} tabs title={t(openShelf.l)} kicker={`${openShelf.all.length} ${t('dishes')}`}>
      <Pressable accessibilityRole="button" onPress={() => setShelf(null)} style={st.back}>
        <Row style={{ gap: 6 }}><Icon name="back" size={18} color={C.green} weight="bold" /><T style={{ color: C.green, fontFamily: F.semi }}>{t('Discover')}</T></Row>
      </Pressable>
      {openShelf.all.map(row)}
    </Screen>
  );

  return (
    <Screen key="feed" tabs>
      <Row style={{ alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>
          <T v="label">{day} · {t(SLOT_EN[slot]).toLowerCase()} {hrs > 0 ? `${t('in')} ${hrs} ${t(hrs === 1 ? 'hour' : 'hours')}` : t('now')}</T>
          <T style={{ fontFamily: F.head, fontSize: 32, lineHeight: 38 }}>{t("What's cooking")} {when}?</T>
        </View>
        <Press label={searching ? t('Close search') : t('Search dishes')} onPress={() => { haptic.select(); setSearching(!searching); if (searching) setQ(''); }} style={st.searchBtn}>
          <Icon name={searching ? 'close' : 'search'} size={20} color={C.text} />
        </Press>
      </Row>
      {searching && (
      <Row style={{ gap: 4 }}>
        <View style={[st.search, focus && st.searchOn]}>
          <Icon name="search" size={18} color={C.sub} />
          <TextInput value={q} autoFocus onChangeText={setQ} placeholder={t('Search dishes or ingredients')} placeholderTextColor="#8A978E"
            accessibilityLabel={t('Search dishes or ingredients')} returnKeyType="search" enablesReturnKeyAutomatically autoCorrect={false}
            autoCapitalize="none" clearButtonMode="never" onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
            maxFontSizeMultiplier={1.4} style={st.input} />
          {q ? <Pressable accessibilityRole="button" accessibilityLabel={t('Clear search')} onPress={() => setQ('')} style={st.clear}>
            <View style={st.clearDot}><Icon name="close" size={11} color="#FFFFFF" weight="bold" /></View>
          </Pressable> : null}
        </View>
        {(focus || q) ? <Pressable accessibilityRole="button" onPress={() => { setQ(''); Keyboard.dismiss(); }} style={st.cancel}>
          <T style={{ color: C.green, fontSize: 16 }}>{t('Cancel')}</T>
        </Pressable> : null}
      </Row>
      )}
      {words.length > 0 ? <>
        <T v="sub">{found.length} {t(found.length === 1 ? 'dish found' : 'dishes found')}</T>
        {found.length === 0 && <Empty icon="search" title={`${t('No dish matches')} "${q.trim()}"`} hint={t('Try a dish name like poha, or an ingredient like paneer.')} action={t('Clear search')} onAction={() => setQ('')} />}
        {found.map(row)}
      </> : <>

      {!hero && <Empty icon="search" title={t('Nothing matches this filter with your food choices.')} action={t('Show all')} onAction={() => pickFilter('For you')} />}

      {hero && (
        <Rise>
          <View style={st.hero}>
            <Press onPress={() => open(hero)} label={name(hero)}>
              <DishPhoto recipe={hero} height={300} />
              <View style={st.shade} />
            </Press>
            <View pointerEvents="none" style={st.pick}><T style={{ fontFamily: F.semi, fontSize: 13, color: C.turmericText }}>★ {t("Chef's pick today")}</T></View>
            <View style={st.heroText} pointerEvents="box-none">
              <T style={{ fontFamily: F.head, fontSize: 32, lineHeight: 38, color: '#FFFFFF' }}>{name(hero)}</T>
              <T style={{ color: '#F1F3F1', fontSize: 14, lineHeight: 20 }}><T style={{ color: '#F1F3F1', fontSize: 14, textTransform: 'capitalize' }}>{hero.cuisine}</T> · {stats(hero)} · {hero.time} min</T>
              <View style={{ marginTop: 10, alignSelf: 'flex-start' }}>{addBtn(hero, true)}</View>
            </View>
          </View>
        </Rise>
      )}

      {filter === 'For you' && loved.length > 0 && (
        <>
          <Row style={{ justifyContent: 'space-between', marginTop: 8 }}>
            <T v="h2" style={{ marginTop: 0, flex: 1 }} numberOfLines={1}>{t('Because you love')} {(lang === 'hi' ? ING[love].hi : ING[love].name).toLowerCase()}</T>
            <Pressable accessibilityRole="button" onPress={() => { haptic.select(); setQ(ING[love].name); setSearching(true); }} style={{ minHeight: 44, justifyContent: 'center' }}>
              <T style={{ color: C.green, fontFamily: F.semi }}>{t('See all')}</T>
            </Pressable>
          </Row>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={186} decelerationRate="fast" style={{ marginHorizontal: -20, flexGrow: 0 }} contentContainerStyle={{ gap: 14, paddingHorizontal: 20 }}>
            {loved.map((r) => (
              <Press key={r.id} onPress={() => open(r)} label={name(r)} style={{ width: 172 }}>
                <DishPhoto recipe={r} height={128} radius={18} />
                <T numberOfLines={1} style={{ fontFamily: F.semi, fontSize: 16, lineHeight: 22, marginTop: 8 }}>{name(r)}</T>
                <T v="sub" style={{ fontSize: 14 }}>{r.time} min</T>
              </Press>
            ))}
          </ScrollView>
        </>
      )}

      {filter === 'For you' && quick.length > 0 && (
        <>
          <Row style={{ gap: 8, marginTop: 8 }}><Icon name="bolt" size={24} color="#F0703A" weight="fill" /><T v="h2" style={{ marginTop: 0 }}>{t('Ready in 20 minutes')}</T></Row>
          {quick.slice(0, 3).map((r) => (
            <Press key={r.id} onPress={() => open(r)} label={name(r)} style={st.quick}>
              <View style={{ width: 64 }}><DishPhoto recipe={r} height={64} radius={14} /></View>
              <View style={{ flex: 1 }}>
                <T style={{ fontFamily: F.semi, fontSize: 16, lineHeight: 22 }}>{name(r)}</T>
                <T v="sub" style={{ fontSize: 13 }}>{r.time} min · {Math.round(recipeNutrition(r).p)} g {t('protein')}</T>
              </View>
              <Icon name="next" size={18} color={C.sub} />
            </Press>
          ))}
        </>
      )}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20, flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
        {FILTERS.map(([l, e]) => {
          const on = filter === l;
          return (
            <Press key={l} role="tab" state={{ selected: on }} onPress={() => pickFilter(l)} style={[st.chip, on && st.chipOn]}>
              <Icon name={e} size={18} color={on ? C.turmeric : C.green} weight={on ? 'fill' : 'duotone'} />
              <T style={{ fontFamily: F.semi, fontSize: 14, color: on ? '#FFFFFF' : C.text }}>{t(l)}</T>
            </Press>
          );
        })}
      </ScrollView>

      {filter === 'For you' && fresh.length > 0 && (
        <>
          <Row style={{ justifyContent: 'space-between', marginTop: 6 }}>
            <Row style={{ gap: 8, flex: 1 }}><Icon name="star" size={22} color={C.turmeric} weight="fill" /><T v="h2" style={{ marginTop: 0 }}>{t('New dishes')}</T></Row>
            <Pressable accessibilityRole="button" onPress={() => pickFilter('New dishes')} style={{ minHeight: 44, justifyContent: 'center' }}>
              <T style={{ color: C.green, fontFamily: F.semi }}>{t('See all')} ({NEW_IDS.size})</T>
            </Pressable>
          </Row>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={162} decelerationRate="fast" style={{ marginHorizontal: -20, flexGrow: 0 }} contentContainerStyle={{ gap: 12, paddingHorizontal: 20 }}>
            {fresh.map((r) => (
              <Press key={r.id} onPress={() => open(r)} label={name(r)} style={st.mini}>
                <DishPhoto recipe={r} height={110} radius={14} />
                <T numberOfLines={2} style={{ fontFamily: F.semi, fontSize: 14, lineHeight: 19, marginTop: 8 }}>{name(r)}</T>
                <T v="sub" numberOfLines={1} style={{ fontSize: 12, lineHeight: 16, textTransform: 'capitalize' }}>{r.cuisine}</T>
              </Press>
            ))}
          </ScrollView>
        </>
      )}


      {filter === 'For you' ? shelves.map(({ l, icon, all, k }) => (
        <View key={l} style={{ gap: 10, marginTop: 6 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Row style={{ gap: 8, flex: 1 }}><Icon name={icon} size={22} color={C.green} weight="duotone" /><T v="h2" style={{ marginTop: 0, flexShrink: 1 }} numberOfLines={1}>{t(l)}</T></Row>
            <Pressable accessibilityRole="button" accessibilityLabel={`${t('See all')}: ${t(l)}`} onPress={() => { haptic.select(); setShelf(l); }} style={{ minHeight: 44, justifyContent: 'center' }}>
              <T style={{ color: C.green, fontFamily: F.semi }}>{t('See all')} ({all.length})</T>
            </Pressable>
          </Row>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={162} decelerationRate="fast" style={{ marginHorizontal: -20, flexGrow: 0 }} contentContainerStyle={{ gap: 12, paddingHorizontal: 20 }}>
            {pick(all, SHELF_SIZE, k * 3).map((r) => mini(r, `${Math.round(recipeNutrition(r).kcal)} kcal · ${r.time} min`))}
            {all.length > SHELF_SIZE && (
              <Press onPress={() => { haptic.select(); setShelf(l); }} label={`${t('See all')}: ${t(l)}`} style={[st.mini, st.more]}>
                <View style={st.moreDot}><Icon name="next" size={20} color={C.green} weight="bold" /></View>
                <T style={{ fontFamily: F.semi, color: C.green, textAlign: 'center' }}>{t('See all')}</T>
                <T v="sub" style={{ fontSize: 12 }}>{all.length} {t('dishes')}</T>
              </Press>
            )}
          </ScrollView>
        </View>
      )) : <>
        {rest.length > 0 && <T v="h2">{filter === 'New dishes' ? `${t('All new dishes')} · ${picks.length}` : t('More to try')}</T>}
        {rest.map(row)}
      </>}
      </>}
    </Screen>
  );
}

const st = StyleSheet.create({
  search: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingLeft: 12, borderRadius: R.md, borderCurve: 'continuous', backgroundColor: 'rgba(118,128,120,0.12)', borderWidth: 1, borderColor: 'transparent' },
  searchOn: { backgroundColor: C.card, borderColor: C.green },
  clearDot: { width: 18, height: 18, borderRadius: 9, backgroundColor: '#A4ADA7', alignItems: 'center', justifyContent: 'center' },
  cancel: { minHeight: 44, paddingHorizontal: 8, justifyContent: 'center' },
  input: { flex: 1, minHeight: 44, paddingVertical: 0, fontFamily: F.body, fontSize: 15, color: C.text },
  clear: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 14, borderRadius: 22, borderCurve: 'continuous', backgroundColor: C.card, borderWidth: StyleSheet.hairlineWidth, borderColor: C.chipBorder },
  chipOn: { backgroundColor: C.text, borderColor: C.text },
  searchBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.card, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  pick: { position: 'absolute', left: 16, top: 16, backgroundColor: C.turmericTint, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 5 },
  quick: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.card, borderRadius: 20, padding: 10, borderWidth: 1, borderColor: C.border },
  hero: { borderRadius: 28, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: C.text },
  shade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 190, backgroundColor: 'rgba(16,32,22,0.55)', boxShadow: '0 -40px 40px rgba(16,32,22,0.35)' },
  heroText: { position: 'absolute', left: 16, right: 16, bottom: 16, gap: 4 },
  badge: { alignSelf: 'flex-start', backgroundColor: '#FFFFFF', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2, marginBottom: 4 },
  add: { minHeight: 44, paddingHorizontal: 16, borderRadius: 22, backgroundColor: C.green, justifyContent: 'center' },
  addLight: { backgroundColor: '#FFFFFF' },
  added: { minHeight: 44, paddingHorizontal: 14, borderRadius: 22, backgroundColor: C.tint, justifyContent: 'center' },
  newTag: { backgroundColor: C.turmericTint, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 1 },
  more: { height: 160, alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: C.tint },
  moreDot: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' },
  back: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  mini: { width: 150, borderRadius: 14, borderCurve: 'continuous' },
  card: { backgroundColor: C.card, borderRadius: R.xl, borderCurve: 'continuous', padding: 10, gap: 6, ...LIFT, shadowOpacity: 0.07, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
});
