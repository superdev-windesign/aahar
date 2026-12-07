import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { logEvent, refreshHome } from '../lib/sync';
import { View } from 'react-native';
import { ING } from '../data/ingredients';
import { OCCASIONS } from '../data/occasions';
import { BY_ID } from '../data/recipes';
import { SLOT_EN, SLOT_TIME } from '../lib/actions';
import { iso, longDate } from '../lib/dates';
import { useDishName, useT } from '../lib/i18n';
import { dishesNutrition } from '../lib/nutrition';
import { mealNonVeg, SLOTS } from '../lib/planner';
import { todayIndex, useStore } from '../lib/store';
import { C, F } from '../theme';
import { Dish } from '../ui/Dish';
import { Btn, Card, IconBtn, Mark, Row, Screen, T } from '../ui/kit';

export default function Today() {
  const t = useT();
  const name = useDishName();
  const { week, cook, cookCardHidden, cookSeen, finished, faiths, lang, set, generate } = useStore();
  const d = todayIndex();
  const day = week[d];
  const date = iso(new Date());
  const occasion = OCCASIONS.find((o) => o.date === date && faiths.includes(o.faith));
  const title = t("Today's menu");
  useFocusEffect(useCallback(() => { refreshHome().catch(() => {}); logEvent('open_today'); }, []));

  if (!day) {
    return (
      <Screen tabs title={title}>
        <T v="sub">No plan yet.</T>
        <Btn title={t('Create my week')} onPress={() => generate()} />
      </Screen>
    );
  }
  const total = dishesNutrition(SLOTS.flatMap((s) => day[s]));

  return (
    <Screen tabs title={title} kicker={longDate(new Date(), lang === 'hi')}>
      {occasion && (
        <Card onPress={() => router.push({ pathname: '/occasion', params: { id: occasion.id } })} style={{ backgroundColor: C.turmeric, borderColor: C.turmeric }}>
          <T v="h2">Today is {occasion.name}</T>
          <T v="sub" style={{ color: C.text }}>See the suggested menu</T>
        </Card>
      )}
      {SLOTS.map((slot) => {
        const meal = day[slot];
        const main = BY_ID[meal[0]];
        const n = dishesNutrition(meal);
        const swap = () => router.push({ pathname: '/swap', params: { day: d, slot } });
        return (
          <Card key={slot} label={main ? name(main) : t('Add a dish')} onPress={main ? () => router.push(`/recipe/${main.id}`) : swap}
            side={<IconBtn name={main ? 'swap' : 'plus'} label={`${t('Swap')} ${t(SLOT_EN[slot])}`} color={C.green} onPress={swap} />}>
            <Row>
              <Dish recipe={main} size={72} />
              <View style={{ flex: 1, gap: 2 }}>
                <Row style={{ gap: 6 }}>
                  {main && <Mark nonVeg={mealNonVeg(meal)} />}
                  <T v="label">{t(SLOT_EN[slot])}, {SLOT_TIME[slot]}</T>
                </Row>
                <T style={{ fontFamily: F.semi, fontSize: 17 }}>{main ? name(main) : t('Add a dish')}</T>
                {meal.length > 1 && <T v="sub">{meal.slice(1).map((id) => name(BY_ID[id])).join(', ')}</T>}
                {n.kcal > 0 && <T v="sub">{Math.round(n.kcal)} kcal · {Math.round(n.p)} g protein · {main.time} min</T>}
              </View>
            </Row>
          </Card>
        );
      })}
      <Btn kind="link" title={t('What can I cook from home?')} onPress={() => router.push('/pantry')} />

      {cook ? (
        <Card>
          <T style={{ fontFamily: F.semi }}>
            {cookSeen === date ? `${cook.name} has seen today's menu` : cook.linked === false ? `${cook.name} has not joined yet` : `${cook.name} has not opened today's menu`}
          </T>
          {finished.map((id) => <T key={id} v="sub">She says {ING[id].name.toLowerCase()} is finished</T>)}
          {finished.length > 0 && <Btn kind="link" title={t('Add to list')} onPress={() => router.push('/ration')} />}
          <Btn kind="link" title="Open the cook's view" onPress={() => router.push('/cook')} />
        </Card>
      ) : !cookCardHidden && (
        <Card>
          <Row>
            <T style={{ flex: 1, fontFamily: F.semi }}>{t('Add your cook')}</T>
            <IconBtn name="close" label="Hide" onPress={() => set({ cookCardHidden: true })} />
          </Row>
          <T v="sub">She gets the menu every day in her language.</T>
          <Btn kind="outline" title={t('Add')} onPress={() => router.push('/invite-cook')} />
        </Card>
      )}

      <Card label={t('Health this week')} onPress={() => router.push('/health')} style={{ backgroundColor: C.text, borderColor: C.text }}>
        <T v="label" style={{ color: '#C9DDCB' }}>{t('Per adult today')}</T>
        <T style={{ color: '#FFFFFF', fontFamily: F.semi }}>
          {Math.round(total.kcal)} kcal · {Math.round(total.p)} g protein · {Math.round(total.fib)} g fibre
        </T>
      </Card>
      <T v="sub">Nutrition figures are approximate sample values.</T>
    </Screen>
  );
}
