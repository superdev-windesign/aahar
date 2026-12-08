import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { logEvent, refreshHome } from '../lib/sync';
import { View } from 'react-native';
import { ING } from '../data/ingredients';
import { OCCASIONS } from '../data/occasions';
import { BY_ID } from '../data/recipes';
import { nextSlot, SLOT_EN, SLOT_TIME } from '../lib/actions';
import { iso, longDate } from '../lib/dates';
import { useDishName, useT } from '../lib/i18n';
import { dishesNutrition } from '../lib/nutrition';
import { mealNonVeg, SLOTS } from '../lib/planner';
import { todayIndex, useStore } from '../lib/store';
import { C, F } from '../theme';
import { Dish } from '../ui/Dish';
import { Btn, Card, Icon, IconBtn, Mark, Row, Screen, T } from '../ui/kit';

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
  const next = nextSlot();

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
        const isNext = slot === next;
        const swap = () => router.push({ pathname: '/swap', params: { day: d, slot } });
        return (
          <Card key={slot} label={main ? name(main) : t('Add a dish')} onPress={main ? () => router.push(`/recipe/${main.id}`) : swap}
            style={isNext ? { borderColor: C.green, borderWidth: 2 } : undefined}
            side={<IconBtn name={main ? 'swap' : 'plus'} label={`${t('Swap')} ${t(SLOT_EN[slot])}`} color={C.green} onPress={swap} />}>
            <Row style={{ alignItems: 'flex-start' }}>
              <Dish recipe={main} size={isNext ? 72 : 60} />
              <View style={{ flex: 1, gap: 4 }}>
                <Row style={{ gap: 6 }}>
                  {main && <Mark nonVeg={mealNonVeg(meal)} />}
                  <T v="label" numberOfLines={1}>{t(SLOT_EN[slot])} · {SLOT_TIME[slot]}</T>
                  {isNext && <View style={{ backgroundColor: C.green, borderRadius: 8, paddingHorizontal: 7, paddingVertical: 1 }}>
                    <T style={{ color: '#FFFFFF', fontSize: 11, lineHeight: 16, fontFamily: F.semi }}>{t('Up next')}</T>
                  </View>}
                </Row>
                <T style={{ fontFamily: F.semi, fontSize: isNext ? 18 : 16, lineHeight: isNext ? 24 : 21 }}>{main ? name(main) : t('Add a dish')}</T>
                {meal.length > 1 && (
                  <Row style={{ gap: 4, flexWrap: 'wrap' }}>
                    {meal.slice(1).map((id) => BY_ID[id] && (
                      <View key={id} style={{ backgroundColor: C.ground, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 }}>
                        <T v="sub" style={{ fontSize: 12 }}>{name(BY_ID[id])}</T>
                      </View>
                    ))}
                  </Row>
                )}
                {n.kcal > 0 && <T v="sub" style={{ fontSize: 12 }}>{main.time} min · {Math.round(n.kcal)} kcal · {Math.round(n.p)} g protein</T>}
              </View>
            </Row>
          </Card>
        );
      })}
      <Card onPress={() => router.push('/pantry')} style={{ backgroundColor: C.turmericTint, borderColor: C.turmeric }}>
        <Row>
          <Icon name="ration" color={C.turmericText} />
          <View style={{ flex: 1 }}>
            <T style={{ fontFamily: F.semi, color: C.turmericText }}>{t('What can I cook from home?')}</T>
            <T v="sub" style={{ color: C.turmericText }}>{t('Dishes from what you have in the kitchen')}</T>
          </View>
          <Icon name="next" color={C.turmericText} />
        </Row>
      </Card>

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
        <Row style={{ justifyContent: 'space-between' }}>
          <T v="label" style={{ color: '#C9DDCB' }}>{t('Per adult today')}</T>
          <Icon name="next" color="#C9DDCB" />
        </Row>
        <Row style={{ gap: 0 }}>
          {([[Math.round(total.kcal), 'kcal'], [Math.round(total.p), 'g protein'], [Math.round(total.fib), 'g fibre']] as const).map(([v, u]) => (
            <View key={u} style={{ flex: 1 }}>
              <T style={{ color: '#FFFFFF', fontFamily: F.semi, fontSize: 22, lineHeight: 28 }}>{v}</T>
              <T v="sub" style={{ color: '#C9DDCB' }}>{t(u)}</T>
            </View>
          ))}
        </Row>
      </Card>
      <T v="sub">Nutrition figures are approximate sample values.</T>
    </Screen>
  );
}
