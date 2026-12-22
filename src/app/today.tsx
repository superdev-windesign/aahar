import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { logEvent, refreshHome } from '../lib/sync';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { ING } from '../data/ingredients';
import { OCCASIONS } from '../data/occasions';
import { BY_ID } from '../data/recipes';
import { nextSlot, SLOT_EN, SLOT_TIME } from '../lib/actions';
import { iso, longDate } from '../lib/dates';
import { useDishName, useT } from '../lib/i18n';
import { dishesNutrition } from '../lib/nutrition';
import { mealNonVeg, SLOTS, type Slot } from '../lib/planner';
import { todayIndex, useStore } from '../lib/store';
import { C, F, R } from '../theme';
import { DishPhoto } from '../ui/Dish';
import { Need } from '../ui/Need';
import { Btn, Card, Empty, Icon, IconBtn, Mark, Rise, Row, Screen, Section, T, Tag, Press } from '../ui/kit';

export default function Today() {
  const t = useT();
  const { width: winW } = useWindowDimensions();
  const [openSlot, setOpenSlot] = useState<Slot | null>(null);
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
  const width = Math.min(winW, 520);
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
        <View style={{ gap: 4 }}>
          <Press label={t('Your families')} onPress={() => router.push('/families')} style={st.familyChip}>
            <Icon name="house" size={14} color={C.text} weight="fill" />
            <T numberOfLines={1} style={{ fontSize: 13, lineHeight: 18, fontFamily: F.semi, maxWidth: 200 }}>{familyName || t('My family')}</T>
            <View style={{ transform: [{ rotate: '90deg' }] }}><Icon name="next" size={12} color={C.sub} /></View>
          </Press>
          <T v="sub">{greet}</T>
          <T style={{ fontFamily: F.head, fontSize: 26, lineHeight: 32 }}>{allDone ? t('All meals done today') : `${t('Up next')}: ${t(SLOT_EN[next])}`}</T>
          <Row style={{ gap: 6, marginTop: 6 }}>
            {filled.map((sl) => <View key={sl} style={[st.seg, done[`${date}:${sl}`] && { backgroundColor: C.green }]} />)}
            <T v="sub" style={{ fontSize: 12 }}>{cooked} {t('of')} {filled.length} {t('cooked')}</T>
          </Row>
        </View>
      </Rise>
      {(() => {
        const now = SLOTS.find((sl) => sl === next && !done[`${date}:${sl}`] && day[sl].length);
        const big = (slot: Slot, si: number) => {
        const meal = day[slot].filter((id) => BY_ID[id]);
          const isDone = !!done[`${date}:${slot}`];
          const isNow = slot === next && !isDone;
          const fit = (width - 96) / (meal.length - 0.28 * Math.max(0, meal.length - 1) + (isDone ? 0 : 0.44));
          const size = Math.max(56, Math.min(isNow ? 150 : 120, Math.floor(fit * (isNow ? 1 : 0.85))));
          const swap = () => router.push({ pathname: '/swap', params: { day: d, slot } });
          const add = () => router.push({ pathname: '/swap', params: { day: d, slot, add: '1' } });
          const who = cook ? cook.name.charAt(0).toUpperCase() + cook.name.slice(1) : '';
          return (
            <Rise key={slot} i={si}>
              <View style={[st.meal, isNow && st.mealNext, isDone && st.mealDone]}>
                <Row style={{ gap: 0, justifyContent: 'center' }}>
                  {meal.map((id, n) => (
                    <Press key={`${id}-${n}`} label={name(BY_ID[id])} onPress={() => router.push(`/recipe/${id}`)}
                      style={[st.plate, { width: size, height: size, borderRadius: size / 2, marginLeft: n ? -size * 0.28 : 0, zIndex: 20 - n }]}>
                      <DishPhoto recipe={BY_ID[id]} height={size - 8} radius={(size - 8) / 2} />
                    </Press>
                  ))}
                  {!isDone && (
                    <Press label={`${t('Add dish')}: ${t(SLOT_EN[slot])}`} onPress={add}
                      style={[st.plus, { width: size * 0.6, height: size * 0.6, borderRadius: size * 0.3, marginLeft: meal.length ? -size * 0.16 : 0 }]}>
                      <Icon name="plus" size={20} color={C.green} />
                    </Press>
                  )}
                </Row>
                <Row style={{ gap: 8, marginTop: 14 }}>
                  <Row style={{ flex: 1, gap: 6, flexWrap: 'wrap' }}>
                    {meal.length > 0 && <Mark nonVeg={mealNonVeg(meal)} />}
                    <T style={{ fontFamily: F.semi, fontSize: 14, color: C.sub }}>{t(SLOT_EN[slot])} · {SLOT_TIME[slot]}</T>
                    {isDone ? (
                      <View style={[st.badge, { backgroundColor: C.tint }]}><Icon name="check" size={12} color={C.green} weight="bold" /><T style={[st.badgeText, { color: C.green }]}>{t('Cooked')}</T></View>
                    ) : isNow ? (
                      <View style={[st.badge, { backgroundColor: C.turmericTint }]}><T style={[st.badgeText, { color: C.turmericText }]}>{t('Up next')}</T></View>
                    ) : null}
                  </Row>
                  {!isDone && (
                    <Press label={`${t(meal.length ? 'Change' : 'Add a dish')}: ${t(SLOT_EN[slot])}`} onPress={meal.length ? swap : add} style={st.change}>
                      <Icon name={meal.length ? 'swap' : 'plus'} size={15} color="#FFFFFF" weight="bold" />
                      <T style={{ fontFamily: F.semi, fontSize: 13, lineHeight: 18, color: '#FFFFFF' }}>{t(meal.length ? 'Change' : 'Add a dish')}</T>
                    </Press>
                  )}
                </Row>
                {isNow && meal.length > 0 && (
                  <Row style={{ gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                    {meal.map((id, n) => (
                      <Press key={`${id}-${n}`} label={name(BY_ID[id])} onPress={() => router.push(`/recipe/${id}`)} style={st.chip}>
                        <T style={{ fontFamily: n ? F.medium : F.semi, fontSize: 14, lineHeight: 19 }}>{name(BY_ID[id])}</T>
                      </Press>
                    ))}
                  </Row>
                )}
                {!isDone && <View style={{ marginTop: 6 }}><Need meal={meal} /></View>}
                {isDone && <T v="sub" style={{ color: C.green, fontFamily: F.medium, marginTop: 6 }}>{who ? `${who} ${t('has cooked this')}` : t('This meal is cooked')}</T>}
              </View>
            </Rise>
          );
        };
        const rest = SLOTS.filter((sl) => sl !== now);
        return (
          <>
            {now && big(now, 1)}
            {now && rest.length > 0 && <T v="label" style={{ marginTop: 4 }}>{t('Rest of the day')}</T>}
            {rest.map((slot, si) => {
              if (openSlot === slot) return big(slot, 0);
              const meal = day[slot].filter((id) => BY_ID[id]);
              const isDone = !!done[`${date}:${slot}`];
              return (
                <Rise key={slot} i={si + 2}>
                  <Press label={`${t(SLOT_EN[slot])} · ${SLOT_TIME[slot]}`} onPress={() => setOpenSlot(slot)} style={[st.slim, isDone && st.mealDone]}>
                    <Row style={{ gap: 0 }}>
                      {meal.slice(0, 3).map((id, n) => (
                        <View key={`${id}-${n}`} style={[st.mini, { marginLeft: n ? -14 : 0, zIndex: 5 - n }]}><DishPhoto recipe={BY_ID[id]} height={38} radius={19} /></View>
                      ))}
                      {!meal.length && <View style={[st.mini, st.plus]}><Icon name="plus" size={16} color={C.green} /></View>}
                    </Row>
                    <View style={{ flex: 1 }}>
                      <T style={{ fontFamily: F.semi, fontSize: 17, lineHeight: 22 }}>{t(SLOT_EN[slot])} · {SLOT_TIME[slot]}</T>
                      <T v="sub">{meal.length ? `${meal.length} ${t(meal.length === 1 ? 'dish' : 'dishes')}` : t('Add a dish')}</T>
                    </View>
                    {isDone ? (
                      <View style={[st.badge, { backgroundColor: C.tint }]}><Icon name="check" size={12} color={C.green} weight="bold" /><T style={[st.badgeText, { color: C.green }]}>{t('Cooked')}</T></View>
                    ) : <Icon name="next" color={C.text} />}
                  </Press>
                </Rise>
              );
            })}
          </>
        );
      })()}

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
  familyChip: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingHorizontal: 12, minHeight: 36, marginBottom: 6, borderRadius: 999, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  slim: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 72, paddingHorizontal: 14, paddingVertical: 12, borderRadius: R.xl, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  mini: { width: 42, height: 42, borderRadius: 21, padding: 2, backgroundColor: '#FFFFFF', overflow: 'hidden' },
  chip: { minHeight: 36, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 18, backgroundColor: C.ground, borderWidth: 1, borderColor: C.border },
  seg: { flex: 1, height: 6, borderRadius: 3, backgroundColor: '#DDE3D8' },
  meal: { backgroundColor: C.card, borderRadius: R.xl, borderCurve: 'continuous', padding: 16, borderWidth: 1, borderColor: C.border },
  mealNext: { borderColor: '#A9CDB6', borderWidth: 2 },
  mealDone: { backgroundColor: '#F7FAF5' },
  plate: { backgroundColor: '#FFFFFF', padding: 4, overflow: 'hidden', shadowColor: C.text, shadowOpacity: 0.22, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
  plus: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#9FC7AA' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 8, height: 22, borderRadius: 11 },
  badgeText: { fontFamily: F.semi, fontSize: 11, lineHeight: 14 },
  change: { flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 36, paddingHorizontal: 13, borderRadius: 18, backgroundColor: C.green },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' },
  avatarDot: { position: 'absolute', right: 0, bottom: 0, width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: C.card },
  finished: { gap: 8, padding: 12, borderRadius: R.md, backgroundColor: C.turmericTint },
});
