import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { BY_ID } from '../data/recipes';
import { SLOT_EN, SLOT_TIME } from '../lib/actions';
import { dishKey } from '../lib/cooking';
import { iso } from '../lib/dates';
import { useDishName, useT } from '../lib/i18n';
import type { Slot } from '../lib/planner';
import { todayIndex, useStore } from '../lib/store';
import { C, F } from '../theme';
import { DishPhoto } from '../ui/Dish';
import { Btn, Icon, Press, Rise, Row, Screen, T } from '../ui/kit';

const LABEL = ['Not started', 'Cooking', 'Cooked'] as const;

/** Every dish of one of today's meals, each with whether it is cooked yet. */
export default function MealScreen() {
  const t = useT();
  const name = useDishName();
  const { slot } = useLocalSearchParams<{ slot: Slot }>();
  const { week, cooking, done } = useStore();
  const { width } = useWindowDimensions();
  const date = iso(new Date());
  const meal = (week[todayIndex()]?.[slot] ?? []).filter((id) => BY_ID[id]);
  const all = !!done[`${date}:${slot}`];
  const state = (id: string): 0 | 1 | 2 => (all ? 2 : cooking[dishKey(slot, id)] ?? 0);
  const cooked = meal.filter((id) => state(id) === 2).length;
  const next = meal.find((id) => state(id) < 2);
  const plate = Math.min(150, Math.floor((Math.min(width, 520) - 40 - 16) / 2) - 12);
  const open = (id: string) => router.push({ pathname: '/recipe/[id]', params: { id, slot } });

  return (
    <Screen back kicker={SLOT_TIME[slot]} title={t(SLOT_EN[slot])}
      footer={next
        ? <Btn title={`${t(state(next) === 1 ? 'Continue' : 'Cook next')}: ${name(BY_ID[next])}`} onPress={() => open(next)} />
        : <Btn kind="outline" title={t('Back to today')} onPress={() => router.back()} />}>
      <View style={{ gap: 8 }}>
        <Row style={{ gap: 6 }}>
          {meal.map((id) => <View key={id} style={[st.seg, state(id) === 2 ? { backgroundColor: C.green } : state(id) === 1 && { backgroundColor: C.turmeric }]} />)}
        </Row>
        <T v="sub">{cooked === meal.length ? t('All dishes cooked') : `${cooked} ${t('of')} ${meal.length} ${t('dishes cooked')}`}</T>
      </View>
      <View style={st.grid}>
        {meal.map((id, i) => {
          const s = state(id);
          return (
            <Rise key={id} i={i} style={{ width: '50%' }}>
              <Press label={`${name(BY_ID[id])}: ${t(LABEL[s])}`} onPress={() => open(id)} style={st.cell}>
                <View style={[st.ring, { width: plate + 12, height: plate + 12, borderRadius: (plate + 12) / 2 },
                  s === 2 && { backgroundColor: C.green }, s === 1 && { backgroundColor: C.turmeric }]}>
                  <View style={{ width: plate, height: plate, borderRadius: plate / 2, overflow: 'hidden', borderWidth: 3, borderColor: '#FFFFFF', opacity: s === 2 ? 0.85 : 1 }}>
                    <DishPhoto recipe={BY_ID[id]} height={plate - 6} radius={(plate - 6) / 2} />
                  </View>
                  {s === 2 && <View style={st.tick}><Icon name="check" size={18} color="#FFFFFF" weight="bold" /></View>}
                </View>
                <T numberOfLines={2} style={{ fontFamily: F.semi, fontSize: 15, lineHeight: 20, textAlign: 'center', marginTop: 8 }}>{name(BY_ID[id])}</T>
                <T v="sub" style={[{ textAlign: 'center' }, s === 2 && { color: C.green, fontFamily: F.semi }, s === 1 && { color: C.turmericText, fontFamily: F.semi }]}>{t(LABEL[s])}</T>
              </Press>
            </Rise>
          );
        })}
        <Rise i={meal.length} style={{ width: '50%' }}>
          <Press label={t('Add dish')} onPress={() => router.push({ pathname: '/swap', params: { day: todayIndex(), slot, add: '1' } })} style={st.cell}>
            <View style={[st.addRing, { width: plate + 12, height: plate + 12, borderRadius: (plate + 12) / 2 }]}>
              <Icon name="plus" size={34} color={C.green} />
            </View>
            <T style={{ fontFamily: F.semi, fontSize: 15, lineHeight: 20, textAlign: 'center', marginTop: 8, color: C.green }}>{t('Add dish')}</T>
          </Press>
        </Rise>
      </View>
    </Screen>
  );
}

const st = StyleSheet.create({
  seg: { flex: 1, height: 6, borderRadius: 3, backgroundColor: '#DDE3D8' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -8, rowGap: 18 },
  cell: { alignItems: 'center', paddingHorizontal: 8 },
  ring: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', shadowColor: C.text, shadowOpacity: 0.2, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
  addRing: { alignItems: 'center', justifyContent: 'center', backgroundColor: C.tint, borderWidth: 2, borderStyle: 'dashed', borderColor: '#9FC7AA' },
  tick: { position: 'absolute', right: 4, bottom: 4, width: 36, height: 36, borderRadius: 18, backgroundColor: C.green, borderWidth: 3, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
});
