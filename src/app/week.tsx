import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, View } from 'react-native';
import { BY_ID } from '../data/recipes';
import { SLOT_EN } from '../lib/actions';
import { addDays, DAYS, MONTHS, mondayOf } from '../lib/dates';
import { useDishName, useT } from '../lib/i18n';
import { mealNonVeg, SLOTS, allowed } from '../lib/planner';
import { todayIndex, useStore } from '../lib/store';
import { C, F } from '../theme';
import { Btn, Card, Mark, Row, Screen, T } from '../ui/kit';

export default function Week() {
  const t = useT();
  const name = useDishName();
  const { add } = useLocalSearchParams<{ add?: string }>();
  const { week, prefs, generate, setMeal } = useStore();
  const adding = add ? BY_ID[add] : undefined;
  const start = mondayOf(new Date());
  const end = addDays(start, 6);

  return (
    <Screen tabs title={t('Week')} kicker={`${start.getDate()} ${MONTHS[start.getMonth()]} to ${end.getDate()} ${MONTHS[end.getMonth()]}`}>
      {adding && (
        <Card style={{ backgroundColor: C.turmericTint }}>
          <T style={{ color: C.turmericText }}>Tap a meal to put {adding.name} there. Greyed meals do not fit your food choices.</T>
          <Btn kind="link" title="Cancel" onPress={() => router.setParams({ add: '' })} />
        </Card>
      )}
      <Btn kind="outline" title={t('Remake week')} onPress={() => generate()} />
      {week.map((day, i) => (
        <Card key={i} style={i === todayIndex() ? { borderColor: C.green, borderWidth: 2 } : undefined}>
          <Row style={{ justifyContent: 'space-between' }}>
            <T style={{ fontFamily: F.semi }}>{DAYS[i]}</T>
            <Mark nonVeg={SLOTS.some((s) => mealNonVeg(day[s]))} />
          </Row>
          {SLOTS.map((slot) => {
            const fits = !adding || allowed(adding, prefs, i);
            const press = () => {
              if (!adding) return router.push({ pathname: '/swap', params: { day: i, slot } });
              setMeal(i, slot, [adding.id, ...day[slot].slice(1)]);
              router.setParams({ add: '' });
            };
            return (
              <Pressable key={slot} accessibilityRole="button" disabled={!fits} onPress={press}
                style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10, opacity: fits ? 1 : 0.35 }}>
                <T v="label" style={{ width: 76 }}>{t(SLOT_EN[slot])}</T>
                <View style={{ flex: 1 }}>
                  <T v="sub" style={{ color: C.text }}>{day[slot].length ? day[slot].map((id) => name(BY_ID[id])).join(', ') : `+ ${t('Add a dish')}`}</T>
                </View>
              </Pressable>
            );
          })}
        </Card>
      ))}
    </Screen>
  );
}
