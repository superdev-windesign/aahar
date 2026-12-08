import { router } from 'expo-router';
import { View } from 'react-native';
import { ING } from '../data/ingredients';
import { BY_ID } from '../data/recipes';
import { DAYS } from '../lib/dates';
import { useT } from '../lib/i18n';
import { dishesNutrition } from '../lib/nutrition';
import { isNonVegDay, mealNonVeg, SLOTS } from '../lib/planner';
import { useStore } from '../lib/store';
import { Dish } from '../ui/Dish';
import { C, ON_DARK } from '../theme';
import { Btn, Card, Icon, Mark, Rise, Row, Screen, T, Wrap } from '../ui/kit';

export default function Ready() {
  const t = useT();
  const { week, prefs } = useStore();
  const ids = week.flatMap((d) => SLOTS.flatMap((s) => d[s]));
  const veg = new Set(ids.flatMap((id) => BY_ID[id].items.map(([i]) => i)).filter((i) => ING[i].group === 'veg')).size;
  const nonVegDays = DAYS.filter((_, i) => isNonVegDay(prefs, i));
  const protein = Math.round(dishesNutrition(ids).p / 7);
  const slow = week.slice(0, 5).some((d) => SLOTS.some((s) => d[s].some((id) => BY_ID[id].role !== 'staple' && BY_ID[id].time > prefs.maxTime)));
  const stats = [
    [String(ids.length ? 21 : 0), 'meals planned'], [`${7 - nonVegDays.length} + ${nonVegDays.length}`, 'veg and non-veg days'],
    [`${protein} g`, 'protein a day, per adult'], [String(veg), 'different vegetables'],
  ];
  const rules = [
    nonVegDays.length ? `Non-veg only on ${nonVegDays.join(', ')}` : 'No meat on any day',
    'A dal or protein dish leads every lunch and dinner',
    'Main dishes are spread out so they do not repeat soon',
    slow ? `Some weekday dishes take longer than ${prefs.maxTime} min, to keep variety` : prefs.maxTime < 90 ? `Weekday dishes cook in ${prefs.maxTime} minutes or less` : 'No limit on cooking time',
    ...(prefs.avoid.length ? [`Never includes: ${prefs.avoid.join(', ')}`] : []),
  ];
  return (
    <Screen title={t('Your week is ready')} kicker={`Made for ${prefs.adults + prefs.kids + prefs.seniors} people`}
      footer={(
        <>
          <Btn title={t('Continue')} onPress={() => router.push('/add-cook')} />
          <Btn kind="link" title={t('Change my answers')} onPress={() => router.push('/diet')} />
        </>
      )}>
      <Row style={{ justifyContent: 'space-between', gap: 2 }}>
        {week.map((d, i) => (
          <View key={i} style={{ alignItems: 'center', gap: 4 }}>
            <T v="label">{DAYS[i].slice(0, 3)}</T>
            <Dish recipe={BY_ID[d.dinner[0]]} size={42} />
            <Mark nonVeg={SLOTS.some((s) => mealNonVeg(d[s]))} />
          </View>
        ))}
      </Row>
      <Wrap>
        {stats.map(([n, label], i) => (
          <Rise key={label} i={i} style={{ width: '48%' }}>
            <Card style={{ backgroundColor: i === 0 ? C.text : C.card, borderColor: i === 0 ? C.text : C.border }}>
              <T v="h1" style={i === 0 && { color: '#FFFFFF' }}>{n}</T>
              <T v="sub" style={i === 0 && { color: ON_DARK.sub }}>{label}</T>
            </Card>
          </Rise>
        ))}
      </Wrap>
      <T v="h2">{t('What this plan follows')}</T>
      <Card style={{ gap: 10 }}>
        {rules.map((r) => (
          <Row key={r} style={{ alignItems: 'flex-start' }}>
            <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: C.tint, alignItems: 'center', justifyContent: 'center', marginTop: 1 }}><Icon name="check" size={13} color={C.green} /></View>
            <T style={{ flex: 1 }}>{r}</T>
          </Row>
        ))}
      </Card>
    </Screen>
  );
}
