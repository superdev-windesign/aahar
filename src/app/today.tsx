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
import { C, F, ON_DARK, R } from '../theme';
import { DishPhoto } from '../ui/Dish';
import { Need } from '../ui/Need';
import { Btn, Card, Empty, Hero, Icon, IconBtn, Mark, Ring, Rise, Row, Screen, Section, T, Tag, Badge, Press } from '../ui/kit';

export default function Today() {
  const t = useT();
  const name = useDishName();
  const { week, cook, cookCardHidden, cookSeen, finished, faiths, lang, set, generate, done, familyName } = useStore();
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
            <Press label={t('Your families')} onPress={() => router.push('/families')} style={st.familyChip}>
              <Icon name="house" size={14} color={ON_DARK.text} weight="fill" />
              <T numberOfLines={1} style={{ color: ON_DARK.text, fontSize: 13, lineHeight: 18, fontFamily: F.semi, maxWidth: 180 }}>{familyName || t('My family')}</T>
              <View style={{ transform: [{ rotate: '90deg' }] }}><Icon name="next" size={12} color={ON_DARK.sub} /></View>
            </Press>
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
      {/* The meal being served now sits first; the rest keep the day's order. */}
      {[...SLOTS].sort((a, b) => Number(b === next) - Number(a === next)).map((slot, si) => {
        const meal = day[slot];
        const main = BY_ID[meal[0]];
        const n = dishesNutrition(meal);
        const isNext = slot === next;
        const isDone = !!done[`${date}:${slot}`];
        const isNow = isNext && !isDone;
        const swap = () => router.push({ pathname: '/swap', params: { day: d, slot } });
        const who = cook ? cook.name.charAt(0).toUpperCase() + cook.name.slice(1) : '';
        if (!main) {
          return (
            <Rise key={slot} i={si + 1}>
              <Press onPress={swap} label={`${t('Add a dish')}: ${t(SLOT_EN[slot])}`} style={st.addMeal}>
                <Badge name="plus" />
                <View style={{ flex: 1 }}>
                  <T v="label">{t(SLOT_EN[slot])} · {SLOT_TIME[slot]}</T>
                  <T style={{ fontFamily: F.semi, color: C.green }}>{t('Add a dish')}</T>
                </View>
              </Press>
            </Rise>
          );
        }
        return (
          <Rise key={slot} i={si + 1}>
            <View style={[st.meal, isNow && st.mealNext, isDone && st.mealDone]}>
              <Press onPress={() => router.push(`/recipe/${main.id}`)} label={name(main)}>
                <View>
                  <DishPhoto recipe={main} height={isNow ? 210 : 150} />
                  <View style={st.slotPill}>
                    <T style={{ fontFamily: F.semi, fontSize: 12, lineHeight: 16, color: C.text }}>{t(SLOT_EN[slot])} · {SLOT_TIME[slot]}</T>
                  </View>
                  {isDone ? (
                    <View style={[st.corner, { backgroundColor: C.green }]}>
                      <Icon name="check" size={14} color="#FFFFFF" weight="bold" />
                      <T style={{ fontFamily: F.semi, fontSize: 12, lineHeight: 16, color: '#FFFFFF' }}>{t('Cooked')}</T>
                    </View>
                  ) : isNext ? (
                    <View style={[st.corner, { backgroundColor: C.turmeric }]}>
                      <Icon name="clock" size={14} color={C.text} weight="bold" />
                      <T style={{ fontFamily: F.semi, fontSize: 12, lineHeight: 16, color: C.text }}>{t('Up next')}</T>
                    </View>
                  ) : null}
                </View>
                <View style={{ padding: 14, gap: 6 }}>
                  <Row style={{ gap: 8 }}>
                    <View style={isNow && st.markNow}><Mark nonVeg={mealNonVeg(meal)} /></View>
                    <T style={{ flex: 1, fontFamily: F.semi, fontSize: isNow ? 22 : 17, lineHeight: isNow ? 28 : 23, color: isNow ? ON_DARK.text : C.text }}>{name(main)}</T>
                  </Row>
                  {meal.length > 1 && (
                    <Row style={{ gap: 6, flexWrap: 'wrap' }}>
                      {meal.slice(1).map((id) => BY_ID[id] && (
                        <View key={id} style={[st.side, isNow && st.sideNow]}><T v="sub" style={[{ fontSize: 12, lineHeight: 16 }, isNow && { color: ON_DARK.text }]}>+ {name(BY_ID[id])}</T></View>
                      ))}
                    </Row>
                  )}
                  {n.kcal > 0 && <T v="sub" style={[{ fontSize: 12 }, isNow && { color: '#DCEBDF' }]}>{Math.round(n.kcal)} kcal · {Math.round(n.p)} g {t('protein')}</T>}
                  {!isDone && <Need meal={meal} dark={isNow} />}
                </View>
              </Press>
              {isDone ? (
                <View style={st.doneBox}>
                  <View style={st.doneTick}><Icon name="check" size={18} color="#FFFFFF" weight="bold" /></View>
                  <View style={{ flex: 1 }}>
                    <T style={{ fontFamily: F.semi, color: C.green }}>{who ? `${who} ${t('has cooked this')}` : t('This meal is cooked')}</T>
                    <T v="sub" style={{ fontSize: 12 }}>{t('Marked done in the cook view')}</T>
                  </View>
                </View>
              ) : (
                <Press onPress={swap} label={`${t('Swap')} ${t(SLOT_EN[slot])}`} style={[st.swapBtn, isNow && st.swapNow]}>
                  <Icon name="swap" size={18} color={C.green} weight="bold" />
                  <T style={{ fontFamily: F.semi, color: C.green }}>{t(meal.length > 1 ? 'Swap a dish' : 'Swap this dish')}</T>
                </Press>
              )}
            </View>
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
  familyChip: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 5, marginBottom: 6, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.12)' },
  meal: { backgroundColor: C.card, borderRadius: R.xl, borderCurve: 'continuous', overflow: 'hidden', borderWidth: 1, borderColor: C.border },
  // The current meal is the one filled card in the list.
  mealNext: { backgroundColor: C.green, borderColor: C.green, borderWidth: 2, shadowColor: C.greenDark, shadowOpacity: 0.28, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
  markNow: { backgroundColor: '#FFFFFF', borderRadius: 5, padding: 2 },
  sideNow: { backgroundColor: 'rgba(255,255,255,0.16)' },
  swapNow: { borderWidth: 0, backgroundColor: '#FFFFFF' },
  mealDone: { borderColor: C.green, borderWidth: 2, backgroundColor: C.tint },
  slotPill: { position: 'absolute', left: 10, top: 10, backgroundColor: 'rgba(255,255,255,0.94)', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  corner: { position: 'absolute', right: 10, top: 10, flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  side: { backgroundColor: C.ground, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  swapBtn: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginHorizontal: 14, marginBottom: 14, borderRadius: R.md, borderWidth: 1, borderStyle: 'dashed', borderColor: '#9FC7AA', backgroundColor: '#F3F9F4' },
  doneBox: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: 14, marginBottom: 14, padding: 12, borderRadius: R.md, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: C.green },
  doneTick: { width: 32, height: 32, borderRadius: 16, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' },
  addMeal: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: R.xl, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#9FC7AA', backgroundColor: '#F3F9F4' },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' },
  avatarDot: { position: 'absolute', right: 0, bottom: 0, width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: C.card },
  finished: { gap: 8, padding: 12, borderRadius: R.md, backgroundColor: C.turmericTint },
});
