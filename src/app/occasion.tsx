import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { OCCASIONS } from '../data/occasions';
import { BY_ID } from '../data/recipes';
import { iso, longDate, parseIso } from '../lib/dates';
import { dishesNutrition } from '../lib/nutrition';
import { allowed } from '../lib/planner';
import { todayIndex, useStore } from '../lib/store';
import { F } from '../theme';
import { Dish } from '../ui/Dish';
import { Btn, Card, Row, Screen, T, goBack } from '../ui/kit';

export default function OccasionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { prefs, setMeal, week } = useStore();
  const o = OCCASIONS.find((x) => x.id === id) ?? OCCASIONS[0];
  const d = todayIndex();
  const isToday = o.date === iso(new Date());
  // Hard food rules still apply on festival days.
  const fits = o.dishes.filter((x) => allowed(BY_ID[x], prefs, d));
  const n = dishesNutrition(fits);
  const apply = () => { setMeal(d, 'dinner', fits); router.dismissTo('/today'); };

  return (
    <Screen back title={`Happy ${o.name.replace(' fast', '')}`} kicker={longDate(parseIso(o.date))}
      footer={(
        <>
          {isToday && <Btn title="Use for dinner tonight" disabled={!fits.length || !week[d]} onPress={apply} />}
          <Btn kind="outline" title={isToday ? 'Keep my plan' : 'Close'} onPress={goBack} />
        </>
      )}>
      <T v="h2">Suggested dinner</T>
      <T v="sub">{Math.round(n.kcal)} kcal · {Math.round(n.p)} g protein per person</T>
      {fits.map((x) => (
        <Card key={x}>
          <Row>
            <Dish recipe={BY_ID[x]} size={56} />
            <View style={{ flex: 1 }}><T style={{ fontFamily: F.semi }}>{BY_ID[x].name}</T></View>
          </Row>
        </Card>
      ))}
      {fits.length < o.dishes.length && <T v="sub">Some dishes were left out because of your food choices today.</T>}
      <T>{o.note}</T>
      {!isToday && <T v="sub">This is a preview. You can apply it on the day itself.</T>}
    </Screen>
  );
}
