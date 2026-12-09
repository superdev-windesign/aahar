import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { logEvent, refreshHome } from '../lib/sync';
import { StyleSheet, View } from 'react-native';
import { ING } from '../data/ingredients';
import { OCCASIONS } from '../data/occasions';
import { BY_ID } from '../data/recipes';
import { nextSlot, SLOT_EN, SLOT_TIME } from '../lib/actions';
import { iso, longDate } from '../lib/dates';
import { useDishName, useT } from '../lib/i18n';
import { dishesNutrition } from '../lib/nutrition';
import { mealNonVeg, SLOTS } from '../lib/planner';
import { todayIndex, useStore } from '../lib/store';
import { toast } from '../ui/Toast';
import { haptic } from '../lib/haptics';
import { C, F, ON_DARK, R } from '../theme';
import { Dish, DishPhoto } from '../ui/Dish';
import { Need } from '../ui/Need';
import { Btn, Card, Empty, Hero, Icon, IconBtn, Mark, Press, Ring, Rise, Row, Screen, Section, T, Tag } from '../ui/kit';

export default function Today() {
  const t = useT();
  const name = useDishName();
  const { week, cook, cookCardHidden, cookSeen, finished, faiths, lang, set, generate, done } = useStore();
  const d = todayIndex();
  const day = week[d];
  const date = iso(new Date());
  const occasion = OCCASIONS.find((o) => o.date === date && faiths.includes(o.faith));
  const title = t("Today's menu");
  useFocusEffect(useCallback(() => { refreshHome().catch(() => {}); logEvent('open_today'); }, []));

  if (!day) {
    return (
      <Screen tabs title={title}>
        <Empty icon="plate" title={t('No plan yet')} hint={t('Make a week of meals in one tap. You can change any dish later.')} action={t('Create my week')} onAction={() => generate()} />
      </Screen>
    );
  }
  const total = dishesNutrition(SLOTS.flatMap((s) => day[s]));
  const next = nextSlot();
  const filled = SLOTS.filter((sl) => day[sl].length);
  const cooked = filled.filter((sl) => done[`${date}:${sl}`]).length;
  const allDone = filled.length > 0 && cooked === filled.length;
  const hour = new Date().getHours();
  const greet = t(hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening');
  const toggleDone = (sl: string) => {
    const now = !done[`${date}:${sl}`];
    if (now) haptic.done(); else haptic.tap();
    set({ done: { ...done, [`${date}:${sl}`]: now } });
    if (now) toast(`${t(SLOT_EN[sl as keyof typeof SLOT_EN])} ${t('cooked')} ✓`, { undo: () => set({ done: { ...useStore.getState().done, [`${date}:${sl}`]: false } }) });
  };

  return (
    <Screen tabs title={title} kicker={longDate(new Date(), lang === 'hi')}>
      {occasion && (
        <Card onPress={() => router.push({ pathname: '/occasion', params: { id: occasion.id } })} style={{ backgroundColor: C.turmeric, borderColor: C.turmeric }}>
          <T v="h2">Today is {occasion.name}</T>
          <T v="sub" style={{ color: C.text }}>See the suggested menu</T>
        </Card>
      )}
      <Rise>
        <Hero style={{ gap: 16 }}>
          <View style={{ flex: 1, gap: 4 }}>
            <T style={{ color: ON_DARK.sub, fontSize: 13, lineHeight: 18 }}>{greet}</T>
            <T style={{ fontFamily: F.head, fontSize: 22, lineHeight: 28, color: '#FFFFFF' }}>
              {allDone ? t('All meals done today') : `${t('Up next')}: ${t(SLOT_EN[next])}`}
            </T>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: ON_DARK.track, overflow: 'hidden', marginTop: 6 }}>
              <View style={{ height: 6, width: `${Math.min(100, (total.kcal / 2000) * 100)}%`, backgroundColor: C.turmeric }} />
            </View>
            <T style={{ color: ON_DARK.sub, fontSize: 12, lineHeight: 16 }}>{Math.round(total.kcal)} kcal · {Math.round(total.p)} g {t('protein')} {t('planned per adult')}</T>
          </View>
          <Ring value={filled.length ? cooked / filled.length : 0} size={76} stroke={8} color={C.turmeric} track={ON_DARK.track}>
            <T style={{ fontFamily: F.head, fontSize: 18, lineHeight: 22, color: '#FFFFFF' }}>{cooked}/{filled.length}</T>
            <T style={{ fontSize: 10, lineHeight: 12, color: ON_DARK.sub }}>{t('cooked')}</T>
          </Ring>
        </Hero>
      </Rise>
      <Section title={t("Today's meals")} right={`${cooked} ${t('of')} ${filled.length} ${t('cooked')}`} />
      {SLOTS.map((slot, si) => {
        const meal = day[slot];
        const main = BY_ID[meal[0]];
        const n = dishesNutrition(meal);
        const isNext = slot === next;
        const isDone = !!done[`${date}:${slot}`];
        const swap = () => router.push({ pathname: '/swap', params: { day: d, slot } });
        return (
          <Rise key={slot} i={si + 1}>
          <Card label={main ? name(main) : t('Add a dish')} onPress={main ? () => router.push(`/recipe/${main.id}`) : swap}
            style={[isNext && !isDone ? { borderColor: C.green, borderWidth: 2 } : undefined, isDone && { opacity: 0.75 }]}
            side={
              <View style={{ alignItems: 'center' }}>
                {main && (
                  <Press role="checkbox" state={{ checked: isDone }} label={`${t(SLOT_EN[slot])} ${t('cooked')}`} onPress={() => toggleDone(slot)}
                    style={[st.check, isDone && st.checkOn]}>
                    <Icon name="check" size={20} color={isDone ? '#FFFFFF' : C.chipBorder} />
                  </Press>
                )}
                <IconBtn name={main ? 'swap' : 'plus'} label={`${t('Swap')} ${t(SLOT_EN[slot])}`} color={C.green} onPress={swap} />
              </View>
            }>
            {isNext && !isDone && main && (
              <View style={{ borderRadius: R.md, overflow: 'hidden', marginBottom: 4 }}>
                <DishPhoto recipe={main} height={150} />
              </View>
            )}
            <Row style={{ alignItems: 'flex-start' }}>
              {!(isNext && !isDone && main) && <Dish recipe={main} size={60} />}
              <View style={{ flex: 1, gap: 4 }}>
                <Row style={{ gap: 6 }}>
                  {main && <Mark nonVeg={mealNonVeg(meal)} />}
                  <T v="label" numberOfLines={1}>{t(SLOT_EN[slot])} · {SLOT_TIME[slot]}</T>
                  {isDone ? <Row style={{ gap: 3 }}><Icon name="done" size={14} color={C.green} weight="fill" /><T style={{ color: C.green, fontSize: 12, fontFamily: F.semi }}>{t('cooked')}</T></Row> : isNext && <View style={{ backgroundColor: C.green, borderRadius: 8, paddingHorizontal: 7, paddingVertical: 1 }}>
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
                <Need meal={meal} />
              </View>
            </Row>
          </Card>
          </Rise>
        );
      })}

      {cook ? (() => {
        const seen = cookSeen === date;
        const joined = cook.linked !== false;
        const who = cook.name.charAt(0).toUpperCase() + cook.name.slice(1);
        const status = seen ? t("Has seen today's menu") : joined ? t("Has not opened today's menu yet") : t('Has not joined yet');
        const tone = seen ? C.green : C.turmeric;
        return (
          <Card label={`${who}: ${status}`} onPress={() => router.push('/cook')} style={{ gap: 12 }}>
            <Row style={{ gap: 12 }}>
              <View style={st.avatar}>
                <T style={{ fontFamily: F.head, fontSize: 20, lineHeight: 26, color: '#FFFFFF' }}>{who.charAt(0)}</T>
                <View style={[st.avatarDot, { backgroundColor: tone }]} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <T v="label">{t('Your cook')}</T>
                <T style={{ fontFamily: F.semi, fontSize: 17, lineHeight: 23 }}>{who}</T>
                <Row style={{ gap: 6 }}>
                  <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: tone }} />
                  <T v="sub" style={{ flex: 1, color: seen ? C.green : C.turmericText }}>{status}</T>
                </Row>
              </View>
              <Icon name="next" color={C.sub} />
            </Row>
            {finished.length > 0 && (
              <View style={st.finished}>
                <Row style={{ gap: 6 }}><Icon name="basket" size={18} color={C.turmericText} weight="duotone" /><T style={{ fontFamily: F.semi, color: C.turmericText }}>{t('Finished at home')}</T></Row>
                <Row style={{ flexWrap: 'wrap', gap: 6 }}>{finished.map((id) => <Tag key={id} tone="warn" text={lang === 'hi' ? ING[id].hi : ING[id].name} />)}</Row>
                <Btn kind="outline" title={t('Add to list')} onPress={() => router.push('/ration')} />
              </View>
            )}
          </Card>
        );
      })() : !cookCardHidden && (
        <Card>
          <Row>
            <T style={{ flex: 1, fontFamily: F.semi }}>{t('Add your cook')}</T>
            <IconBtn name="close" label="Hide" onPress={() => set({ cookCardHidden: true })} />
          </Row>
          <T v="sub">She gets the menu every day in her language.</T>
          <Btn kind="outline" title={t('Add')} onPress={() => router.push('/invite-cook')} />
        </Card>
      )}

      <Section title={t('More for today')} />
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

const st = StyleSheet.create({
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' },
  avatarDot: { position: 'absolute', right: 0, bottom: 0, width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: C.card },
  finished: { gap: 8, padding: 12, borderRadius: R.md, backgroundColor: C.turmericTint },
  check: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: C.chipBorder, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  checkOn: { backgroundColor: C.green, borderColor: C.green },
});
