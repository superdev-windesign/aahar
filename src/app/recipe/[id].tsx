import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { ING } from '../../data/ingredients';
import { BY_ID, METHODS, STEPS } from '../../data/recipes';
import { whatsapp } from '../../lib/actions';
import { useDishName, useT } from '../../lib/i18n';
import { recipeNutrition } from '../../lib/nutrition';
import { isNonVeg } from '../../lib/planner';
import { formatQty, portions } from '../../lib/ration';
import { haptic } from '../../lib/haptics';
import { useStore } from '../../lib/store';
import { C, F, R } from '../../theme';
import { DishPhoto } from '../../ui/Dish';
import { photoOf } from '../../data/photos';
import {Btn, Card, Icon, IconBtn, Mark, Press, Row, Screen, T, Tag } from '../../ui/kit';

export default function RecipeScreen() {
  const t = useT();
  const name = useDishName();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { prefs, links, cook, lang, have, finished } = useStore();
  const [servings, setServings] = useState(() => Math.max(1, Math.round(portions(prefs))));
  // Cooking helpers, for this visit only: what is gathered, and which steps are done.
  const [got, setGot] = useState<string[]>([]);
  const [stepsDone, setStepsDone] = useState(0);
  const r = BY_ID[id];
  if (!r) return <Screen back title="Recipe not found"><T> </T></Screen>;
  const n = recipeNutrition(r);
  const video = links[r.id] || `https://www.youtube.com/results?search_query=${encodeURIComponent(`${r.name} recipe`)}`;
  const send = () => {
    const hi = cook ? cook.lang === 'hi' : lang === 'hi';
    const list = r.items.map(([i, q]) => `${hi ? ING[i].hi : ING[i].name}: ${formatQty(i, q * servings)}`).join('\n');
    whatsapp(`${hi ? r.hi : r.name} (${servings})\n${list}\n${video}`, cook?.phone);
  };

  const photo = photoOf(r.id);

  return (
    <Screen back footer={<Btn title={t('Send to cook')} onPress={send} />}>
      <View style={{ borderRadius: R.xl, overflow: 'hidden' }}>
        <DishPhoto recipe={r} height={240} />
        <View style={st.band}>
          <Row><Mark nonVeg={isNonVeg(r)} /><T v="h1" style={{ flex: 1, color: '#FFFFFF' }}>{name(r)}</T></Row>
          <T style={{ color: '#E6F0E8', fontSize: 13, lineHeight: 18 }}>{r.time} min · {r.cuisine}</T>
        </View>
      </View>
      {photo && (
        <Pressable accessibilityRole="link" onPress={() => Linking.openURL(photo.page)} style={{ minHeight: 44, justifyContent: 'center' }}>
          <T v="sub" style={{ fontSize: 11 }}>Photo: {photo.by}, {photo.licence}, Wikimedia Commons</T>
        </Pressable>
      )}
      {r.items.length > 0 ? (
        <>
          <Row style={{ gap: 6 }}>
            {([[n.kcal, 'kcal'], [n.p, 'g protein'], [n.c, 'g carbs'], [n.f, 'g fat'], [n.fib, 'g fibre']] as const).map(([v, label]) => (
              <Card key={label} style={{ flex: 1, padding: 8, alignItems: 'center', gap: 0 }}>
                <T style={{ fontFamily: F.semi }}>{Math.round(v)}</T>
                <T v="sub" style={{ fontSize: 11 }}>{label}</T>
              </Card>
            ))}
          </Row>
          <T v="sub">Per serving, approximate.</T>
          <Row style={{ marginTop: 6 }}>
            <View style={{ flex: 1 }}>
              <T v="h2" style={{ marginTop: 0 }}>{t('Ingredients')}</T>
              <T v="sub">{got.length}/{r.items.length} {t('ready')}</T>
            </View>
            <View style={st.stepper}>
              <IconBtn name="minus" label="Fewer servings" onPress={() => setServings(Math.max(1, servings - 1))} />
              <T style={{ fontFamily: F.semi, minWidth: 64, textAlign: 'center' }}>{servings} {t('Servings')}</T>
              <IconBtn name="plus" label="More servings" onPress={() => setServings(Math.min(20, servings + 1))} />
            </View>
          </Row>
          <Card style={{ paddingVertical: 4, gap: 0 }}>
            {r.items.map(([i, q], n) => {
              const on = got.includes(i);
              return (
                <Press key={i} role="checkbox" state={{ checked: on }} onPress={() => { haptic.tap(); setGot(on ? got.filter((x) => x !== i) : [...got, i]); }}
                  style={[st.row, n > 0 && st.line]}>
                  <View style={[st.box, on && st.boxOn]}>{on && <Icon name="check" size={14} color="#FFFFFF" />}</View>
                  <T style={[{ flex: 1 }, on && { color: C.sub, textDecorationLine: 'line-through' }]}>{lang === 'hi' ? ING[i].hi : ING[i].name}</T>
                  {have.length > 0 && !['oil', 'spice'].includes(ING[i].aisle) && (have.includes(i) && !finished.includes(i)
                    ? <Tag tone="good" text={t('at home')} />
                    : <Tag tone="warn" text={t('to buy')} />)}
                  <T style={{ fontFamily: F.semi, color: on ? C.sub : C.text }}>{formatQty(i, q * servings)}</T>
                </Press>
              );
            })}
          </Card>
        </>
      ) : <T v="sub">Nutrition is not worked out for your own dishes yet.</T>}
      <Btn kind="outline" title={t('Watch the video')} onPress={() => Linking.openURL(video)} />
      {(STEPS[r.id] ?? METHODS[r.method]) && (() => {
        const steps = STEPS[r.id] ?? METHODS[r.method];
        return (
          <>
            <Row style={{ marginTop: 6 }}>
              <T v="h2" style={{ flex: 1, marginTop: 0 }}>{t('Steps')}</T>
              <T v="sub">{Math.min(stepsDone, steps.length)}/{steps.length}</T>
            </Row>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: C.border, overflow: 'hidden' }}>
              <View style={{ height: 6, width: `${(Math.min(stepsDone, steps.length) / steps.length) * 100}%`, backgroundColor: C.green }} />
            </View>
            {steps.map((text, i) => {
              const isDone = i < stepsDone, now = i === stepsDone;
              return (
                <Press key={text} label={`${t('Step')} ${i + 1}`} onPress={() => { haptic.tap(); setStepsDone(isDone ? i : i + 1); }}
                  style={[st.step, now && st.stepNow, isDone && { opacity: 0.6 }]}>
                  <View style={[st.num, (isDone || now) && { backgroundColor: C.green, borderColor: C.green }]}>
                    {isDone ? <Icon name="check" size={16} color="#FFFFFF" /> : <T style={{ fontFamily: F.semi, fontSize: 13, color: now ? '#FFFFFF' : C.sub }}>{i + 1}</T>}
                  </View>
                  <T style={[{ flex: 1 }, now && { fontFamily: F.medium }]}>{text}</T>
                </Press>
              );
            })}
            <T v="sub">{stepsDone >= steps.length ? t('All steps done. Enjoy your meal!') : t('Tap a step when it is done.')} {t('Basic method. Full tested recipes are still to be written.')}</T>
          </>
        );
      })()}
      <Btn kind="link" title={t('Add to my week')} onPress={() => router.push({ pathname: '/week', params: { add: r.id } })} />
    </Screen>
  );
}

const st = StyleSheet.create({
  band: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 14, gap: 2, backgroundColor: 'rgba(20,40,28,0.72)' },
  stepper: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: R.xl, borderWidth: 1, borderColor: C.border },
  row: { minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: 12 },
  line: { borderTopWidth: 1, borderColor: C.border },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, borderColor: C.chipBorder, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: C.green, borderColor: C.green },
  step: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.border, padding: 12 },
  stepNow: { borderColor: C.green, borderWidth: 2, backgroundColor: C.tint },
  num: { width: 28, height: 28, borderRadius: 14, borderWidth: 1.5, borderColor: C.chipBorder, alignItems: 'center', justifyContent: 'center' },
});
