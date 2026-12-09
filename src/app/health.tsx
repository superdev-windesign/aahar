import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { BY_ID } from '../data/recipes';
import { useT } from '../lib/i18n';
import { dishesNutrition, plateTotals } from '../lib/nutrition';
import { allowed, SLOTS, type Day, type Prefs } from '../lib/planner';
import { todayIndex, useStore } from '../lib/store';
import { C, F, ON_DARK, R } from '../theme';
import { DAYS } from '../lib/dates';
import { Badge, Btn, Card, Hero, Icon, Ring, Rise, Row, Screen, Section, T, Tag, type IconName } from '../ui/kit';

const GROUP_ICON: Record<string, IconName> = { veg: 'veg', pulse: 'dal', cereal: 'grain', milk: 'dairy', fruit: 'fruit', nuts: 'nut', oil: 'jar' };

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

  const onTrack = rows.filter((r) => r.status === 'On track').length;
  const perDay = (v: number) => Math.round(v / count);
  const macros: [string, number, string, string][] = [
    ['kcal', perDay(n.kcal), '', C.turmeric], [t('protein'), perDay(n.p), 'g', C.green],
    [t('carbs'), perDay(n.c), 'g', '#6C8FB3'], [t('fat'), perDay(n.f), 'g', C.nonveg], [t('fibre'), perDay(n.fib), 'g', '#8A6FB0'],
  ];
  const dayProtein = days.map((ids) => dishesNutrition(ids).p);
  const top = Math.max(60, ...dayProtein);
  const today = todayIndex();
  const tone = (st: string) => (st === 'On track' ? C.green : st === 'Low' ? C.turmeric : C.nonveg);

  return (
    <Screen back title={t('Health this week')} kicker={t('Per adult, per day')}>
      <Rise>
        <Hero style={{ gap: 16 }}>
          <Ring value={onTrack / rows.length} size={84} stroke={9} color={C.turmeric} track={ON_DARK.track}>
            <T style={{ fontFamily: F.head, fontSize: 22, lineHeight: 26, color: '#FFFFFF' }}>{onTrack}/{rows.length}</T>
          </Ring>
          <View style={{ flex: 1, gap: 4 }}>
            <T style={{ fontFamily: F.head, fontSize: 21, lineHeight: 27, color: '#FFFFFF' }}>
              {onTrack === rows.length ? t('Your plate is balanced') : onTrack >= rows.length - 2 ? t('Nearly balanced') : t('Room to improve')}
            </T>
            <T style={{ color: ON_DARK.sub, fontSize: 13, lineHeight: 18 }}>{onTrack} {t('of')} {rows.length} {t('food groups on track against the ICMR-NIN daily plate')}</T>
          </View>
        </Hero>
      </Rise>

      <Rise i={1}>
        <Row style={{ gap: 8 }}>
          {macros.map(([label, v, unit, color]) => (
            <View key={label} style={st.macro}>
              <View style={[st.macroDot, { backgroundColor: color }]} />
              <T style={{ fontFamily: F.head, fontSize: 18, lineHeight: 22 }}>{v}<T v="sub" style={{ fontSize: 11 }}>{unit}</T></T>
              <T v="sub" numberOfLines={1} style={{ fontSize: 11, lineHeight: 15 }}>{label}</T>
            </View>
          ))}
        </Row>
      </Rise>

      {fixes.length > 0 && (
        <Rise i={2}>
          <Card style={{ backgroundColor: C.turmericTint, borderColor: C.turmeric, gap: 10 }}>
            <Row>
              <Badge name="sparkle" color={C.turmericText} bg="#FFFFFF" />
              <View style={{ flex: 1 }}>
                <T style={{ fontFamily: F.semi, color: C.turmericText }}>{t('Two small fixes')}</T>
                <T v="sub" style={{ color: C.turmericText }}>{t('Added only on days your food choices allow')}</T>
              </View>
            </Row>
            {fixes.map((f) => (
              <Row key={f[0]} style={{ gap: 8 }}>
                <Icon name="plus" size={16} color={C.turmericText} weight="bold" />
                <T style={{ flex: 1, color: C.turmericText }}>{t(f[3])}</T>
              </Row>
            ))}
            <Btn title={t('Fix my week')} onPress={fix} />
          </Card>
        </Rise>
      )}

      <Section title={t('Your daily plate')} right={t('have / target')} />
      <Card style={{ paddingVertical: 4, gap: 0 }}>
        {rows.map((r, i) => {
          const pct = Math.min(1.2, r.have / r.target);
          return (
            <View key={r.group} style={[st.row, i > 0 && st.line]}>
              <Badge name={GROUP_ICON[r.group] ?? 'plate'} size={38} color={tone(r.status)} bg={r.status === 'On track' ? C.tint : r.status === 'Low' ? C.turmericTint : C.warnTint} />
              <View style={{ flex: 1, gap: 6 }}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <T style={{ fontFamily: F.semi, flex: 1 }}>{t(r.label)}</T>
                  <T v="sub" style={{ fontSize: 12 }}><T style={{ fontFamily: F.semi, fontSize: 13 }}>{r.have}</T> / {r.target} {r.unit}</T>
                </Row>
                <View style={st.track}>
                  <View style={[st.fill, { width: `${(pct / 1.2) * 100}%`, backgroundColor: tone(r.status) }]} />
                  <View style={st.goal} />
                </View>
                <Tag tone={r.status === 'On track' ? 'good' : r.status === 'Low' ? 'gold' : 'warn'} text={t(r.status)} />
              </View>
            </View>
          );
        })}
      </Card>

      <Section title={t('Protein, day by day')} right={`${perDay(n.p)} g ${t('average')}`} />
      <Card>
        <Row style={{ alignItems: 'flex-end', gap: 8, height: 130 }}>
          {dayProtein.map((p, i) => (
            <View key={i} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
              <T v="sub" style={{ fontSize: 11, lineHeight: 14 }}>{Math.round(p)}</T>
              <View style={{ width: '100%', maxWidth: 28, height: Math.max(6, (p / top) * 86), borderRadius: 8, borderCurve: 'continuous', backgroundColor: i === today ? C.green : '#BFD8C5' }} />
              <T style={{ fontSize: 12, lineHeight: 16, fontFamily: i === today ? F.semi : F.body, color: i === today ? C.green : C.sub }}>{DAYS[i].slice(0, 1)}</T>
            </View>
          ))}
        </Row>
      </Card>

      <Section title={t('For the family')} />
      <Row style={{ gap: 10 }}>
        {([['people', t('Each adult'), 1], ['family', t('Each child'), 0.6]] as const).map(([icon, who, k]) => (
          <Card key={who} style={{ flex: 1, gap: 8 }}>
            <Badge name={icon} size={36} />
            <T v="label">{who}</T>
            <T style={{ fontFamily: F.head, fontSize: 20, lineHeight: 26 }}>{Math.round((n.kcal / count) * k)} <T v="sub">kcal</T></T>
            <T v="sub">{Math.round((n.p / count) * k)} g {t('protein')}</T>
          </Card>
        ))}
      </Row>
      <Row style={{ gap: 6, alignItems: 'flex-start' }}>
        <Icon name="warn" size={14} color={C.sub} />
        <T v="sub" style={{ flex: 1, fontSize: 12, lineHeight: 17 }}>{t('Approximate values from sample recipes. Not medical advice.')}</T>
      </Row>
    </Screen>
  );
}

const st = StyleSheet.create({
  macro: { flex: 1, backgroundColor: C.card, borderRadius: R.lg, borderCurve: 'continuous', paddingVertical: 10, paddingHorizontal: 6, alignItems: 'center', gap: 2, borderWidth: 1, borderColor: C.border },
  macroDot: { width: 8, height: 8, borderRadius: 4, marginBottom: 2 },
  row: { flexDirection: 'row', gap: 12, paddingVertical: 12, alignItems: 'flex-start' },
  line: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: C.chipBorder },
  track: { height: 8, borderRadius: 4, backgroundColor: C.border, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
  goal: { position: 'absolute', left: `${(1 / 1.2) * 100}%`, top: -2, bottom: -2, width: 2, backgroundColor: C.text, opacity: 0.35 },
});
