import { router, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { ING } from '../../data/ingredients';
import type { Recipe } from '../../data/recipes';
import { BY_ID, METHODS, METHODS_HI, STEPS, STEPS_HI } from '../../data/recipes';
import { whatsapp } from '../../lib/actions';
import { useDishName, useT } from '../../lib/i18n';
import { recipeNutrition } from '../../lib/nutrition';
import { isNonVeg } from '../../lib/planner';
import { formatQty, portions } from '../../lib/ration';
import { haptic } from '../../lib/haptics';
import { useStore } from '../../lib/store';
import { dishKey, setDish } from '../../lib/cooking';
import { iso } from '../../lib/dates';
import type { Slot } from '../../lib/planner';
import { C, F, R } from '../../theme';
import { DishPhoto } from '../../ui/Dish';
import { photoOf } from '../../data/photos';
import { Card, Icon, IconBtn, Mark, Press, Row, Screen, T, Tag } from '../../ui/kit';

export default function RecipeScreen() {
  const t = useT();
  const name = useDishName();
  const { id, slot } = useLocalSearchParams<{ id: string; slot?: Slot }>();
  const { prefs, links, cook, lang, have, finished, cooking, done } = useStore();
  const [servings, setServings] = useState(() => Math.max(1, Math.round(portions(prefs))));
  // Cooking helpers, for this visit only: what is gathered, and which steps are done.
  const [got, setGot] = useState<string[]>([]);
  const [stepsDone, setStepsDone] = useState(0);
  const [tab, setTab] = useState<'i' | 's' | 'n'>('s');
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
  const ytId = youtubeId(links[r.id]);
  const steps = (lang === 'hi' ? STEPS_HI[r.id] ?? METHODS_HI[r.method] : STEPS[r.id] ?? METHODS[r.method]) ?? [];
  const shown = steps;
  const stage: 0 | 1 | 2 = !slot ? 0 : done[`${iso(new Date())}:${slot}`] ? 2 : cooking[dishKey(slot, r.id)] ?? 0;

  return (
    <Screen footer={!slot ? (
      <Row style={{ gap: 10 }}>
        <Press label={t('Send to cook')} onPress={() => { haptic.tap(); send(); }} style={st.send}><Icon name="send" size={22} color={C.green} /></Press>
        <Press label={t('Add to week')} onPress={() => { haptic.tap(); router.push({ pathname: '/week', params: { add: r.id } }); }} style={st.go}>
          <Icon name="plus" size={20} color="#FFFFFF" weight="bold" />
          <T style={{ fontFamily: F.semi, fontSize: 17, lineHeight: 22, color: '#FFFFFF' }}>{t('Add to week')}</T>
        </Press>
      </Row>
    ) : (
      <Row style={{ gap: 10 }}>
        {stage < 2 && <Press label={t('Send to cook')} onPress={() => { haptic.tap(); send(); }} style={st.send}><Icon name="send" size={22} color={C.green} /></Press>}
        <Press label={t(stage === 0 ? 'Start cooking' : stage === 1 ? 'Mark as cooked' : 'Cooked · tap to undo')}
          onPress={() => {
            if (stage === 0) { haptic.tap(); setDish(slot, r.id, 1); setTab('s'); }
            else if (stage === 1) { haptic.done(); setStepsDone(steps.length); setDish(slot, r.id, 2); router.back(); }
            else { haptic.tap(); setDish(slot, r.id, 0); }
          }}
          style={[st.go, stage === 2 && st.goDone]}>
          <Icon name={stage === 0 ? 'play' : 'check'} size={20} color={stage === 2 ? C.green : '#FFFFFF'} weight="fill" />
          <T style={{ fontFamily: F.semi, fontSize: 17, lineHeight: 22, color: stage === 2 ? C.green : '#FFFFFF' }}>{t(stage === 0 ? 'Start cooking' : stage === 1 ? 'Mark as cooked' : 'Cooked · tap to undo')}</T>
        </Press>
      </Row>
    )}>
      <View style={st.hero}>
        <DishPhoto recipe={r} height={330} radius={0} />
        <View style={st.backAt}><Press label={t('Back')} onPress={() => router.back()} style={st.backBtn}><Icon name="back" size={22} color={C.text} /></Press></View>
      </View>
      <View style={st.sheet}>
        <Row style={{ gap: 10 }}><Mark nonVeg={isNonVeg(r)} /><T v="h1" style={{ flex: 1 }}>{name(r)}</T></Row>
        <Row style={{ gap: 5 }}>
          <T v="sub" style={st.meta}><T v="sub" style={[st.meta, { textTransform: 'capitalize' }]}>{r.cuisine}</T> ·</T>
          <Icon name="clock" size={16} color={C.sub} />
          <T v="sub" numberOfLines={1} style={[st.meta, { flexShrink: 1 }]}>{r.time} min{r.items.length > 0 ? ` · ${Math.round(n.kcal)} kcal · ${Math.round(n.p)} g ${t('protein')}` : ''}</T>
        </Row>
      </View>
      <View style={st.tabs}>
        {([['i', t('Ingredients')], ['s', `${t('Steps')} ${Math.min(stepsDone, steps.length)}/${steps.length}`], ['n', t('Nutrition')]] as const).map(([k, label]) => (
          <Press key={k} role="tab" state={{ selected: tab === k }} label={label} onPress={() => { haptic.select(); setTab(k); }} style={[st.tab, tab === k && st.tabOn]}>
            <T numberOfLines={1} style={{ fontFamily: tab === k ? F.semi : F.medium, fontSize: 14, color: tab === k ? C.text : C.sub }}>{label}</T>
          </Press>
        ))}
      </View>
      <VideoCard id={ytId} title={name(r)} recipe={r} onPress={() => { haptic.tap(); Linking.openURL(video); }} />
      {r.items.length > 0 ? (
        <>
          {tab === 'n' && (
            <>
          <Row style={{ gap: 8 }}>
            {([['bolt', Math.round(n.kcal), 'kcal', t('Calories'), C.turmeric], ['strong', Math.round(n.p), 'g', t('Protein'), C.green], ['grain', Math.round(n.c), 'g', t('Carbs'), C.sub]] as const).map(([icon, v, unit, label, tint]) => (
              <Card key={label} style={st.fact}>
                <Icon name={icon} size={18} color={tint} weight="fill" />
                <T style={{ fontFamily: F.head, fontSize: 22, lineHeight: 28 }}>{v}<T v="sub" style={{ fontSize: 12 }}> {unit}</T></T>
                <T v="sub" style={{ fontSize: 12 }}>{label}</T>
              </Card>
            ))}
          </Row>
          <T v="sub" style={{ fontSize: 12 }}>{t('Per serving, approximate.')} {Math.round(n.f)} g {t('fat')} · {Math.round(n.fib)} g {t('fibre')}</T>
            </>
          )}
          {tab === 'i' && (
            <>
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
          <Card style={{ paddingVertical: 4, paddingHorizontal: 18, gap: 0, borderRadius: 24 }}>
            {r.items.map(([i, q], n) => {
              const on = got.includes(i);
              return (
                <Press key={i} role="checkbox" state={{ checked: on }} onPress={() => { haptic.tap(); setGot(on ? got.filter((x) => x !== i) : [...got, i]); }}
                  style={[st.row, n > 0 && st.line]}>
                  <View style={[st.box, on && st.boxOn]}>{on && <Icon name="check" size={18} color="#FFFFFF" weight="bold" />}</View>
                  <T style={[{ flex: 1, fontSize: 17, lineHeight: 23 }, on && { color: C.sub, textDecorationLine: 'line-through' }]}>{lang === 'hi' ? ING[i].hi : ING[i].name}</T>
                  {have.length > 0 && !['oil', 'spice'].includes(ING[i].aisle) && (have.includes(i) && !finished.includes(i)
                    ? <Tag tone="good" text={t('at home')} />
                    : <Tag tone="warn" text={t('to buy')} />)}
                  <T style={{ fontFamily: F.semi, fontSize: 17, minWidth: 64, textAlign: 'right', color: on ? C.sub : C.text }}>{formatQty(i, q * servings)}</T>
                </Press>
              );
            })}
          </Card>
            </>
          )}
        </>
      ) : (
        <>
          <T v="sub">Nutrition is not worked out for your own dishes yet.</T>
        </>
      )}
      {tab === 's' && steps.length > 0 && (
        <>
          <View style={{ height: 6, borderRadius: 3, backgroundColor: C.border, overflow: 'hidden' }}>
            <View style={{ height: 6, width: `${(Math.min(stepsDone, steps.length) / steps.length) * 100}%`, backgroundColor: C.green }} />
          </View>
          <T v="sub" style={{ marginTop: -4 }}>{Math.min(stepsDone, steps.length)}/{steps.length} {t('steps')}{STEPS[r.id] ? ` · ${t('Spoon and cup amounts are for about 4 people')}` : ''}</T>
          {shown.map((text, i) => {
            const isDone = i < stepsDone, now = i === stepsDone;
            return (
              <Press key={text} label={`${t('Step')} ${i + 1}`} onPress={() => { haptic.tap(); setStepsDone(isDone ? i : i + 1); if (slot && stage === 0) setDish(slot, r.id, 1); }}
                style={[st.step, now && st.stepNow, isDone && { opacity: 0.6 }]}>
                <View style={[st.num, (isDone || now) && { backgroundColor: C.green, borderColor: C.green }]}>
                  {isDone ? <Icon name="check" size={16} color="#FFFFFF" /> : <T style={{ fontFamily: F.semi, fontSize: 14, color: now ? '#FFFFFF' : C.sub }}>{i + 1}</T>}
                </View>
                <T style={[{ flex: 1, fontSize: 16, lineHeight: 24, paddingTop: 2 }, now && { fontFamily: F.medium }]}>{text}</T>
              </Press>
            );
          })}
        </>
      )}
      {photo && (
        <Pressable accessibilityRole="link" onPress={() => Linking.openURL(photo.page)} style={{ minHeight: 44, justifyContent: 'center' }}>
          <T v="sub" style={{ fontSize: 11 }}>Photo: {photo.by}, {photo.licence}, Wikimedia Commons</T>
        </Pressable>
      )}
    </Screen>
  );
}


/** The video id in a YouTube link the family saved for this dish, if any. */
const youtubeId = (url?: string) => url?.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([\w-]{11})/)?.[1] ?? '';

/** A saved video shows its thumbnail; otherwise a card that opens a YouTube search for the dish. */
function VideoCard({ id, title, recipe, onPress }: { id: string; title: string; recipe: Recipe; onPress: () => void }) {
  const t = useT();
  return (
    <Press label={`${t("Watch how it's made")}: ${title}`} onPress={onPress} style={st.ytCard}>
      <View style={st.thumb}>
        {id ? <Image source={{ uri: `https://img.youtube.com/vi/${id}/hqdefault.jpg` }} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
          : <View style={StyleSheet.absoluteFill}><DishPhoto recipe={recipe} height={84} radius={14} /></View>}
        <View style={st.ytPlay}><Icon name="play" size={20} color="#FFFFFF" weight="fill" /></View>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <T style={{ fontFamily: F.semi, fontSize: 16, lineHeight: 22 }}>{t("Watch how it's made")}</T>
        <T v="sub" style={{ fontSize: 14 }}>{t('Video on YouTube')}</T>
      </View>
    </Press>
  );
}

const st = StyleSheet.create({
  fact: { flex: 1, paddingVertical: 12, paddingHorizontal: 8, alignItems: 'center', gap: 2 },
  ytPlay: { position: 'absolute', width: 44, height: 44, borderRadius: 22, backgroundColor: '#E0362C', alignItems: 'center', justifyContent: 'center' },
  thumb: { width: 112, height: 84, borderRadius: 14, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: C.border },
  ytCard: { flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: C.card, borderRadius: 24, borderWidth: 1, borderColor: C.border, padding: 16 },
  hero: { marginHorizontal: -20, marginTop: -20 },
  backAt: { position: 'absolute', left: 20, top: 16, zIndex: 5 },
  backBtn: { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(255,255,255,0.94)', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 3 },
  sheet: { gap: 6, marginHorizontal: -20, marginTop: -44, paddingHorizontal: 20, paddingTop: 24, borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: C.ground },
  meta: { fontSize: 14, lineHeight: 20 },
  go: { flex: 1, minHeight: 56, borderRadius: 28, backgroundColor: C.green, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 16 },
  goDone: { backgroundColor: C.card, borderWidth: 1.5, borderColor: C.green },
  tabs: { flexDirection: 'row', backgroundColor: '#E4E9E0', borderRadius: 16, padding: 4 },
  tab: { flex: 1, minHeight: 48, borderRadius: 13, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  tabOn: { backgroundColor: '#FFFFFF', shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  send: { width: 56, height: 56, borderRadius: 28, borderWidth: 1, borderColor: C.border, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' },
  more: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 14, borderWidth: 1, borderColor: C.green, backgroundColor: C.tint },
  stepper: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: R.xl, borderWidth: 1, borderColor: C.border },
  row: { minHeight: 72, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 14 },
  line: { borderTopWidth: 1, borderColor: C.border },
  box: { width: 32, height: 32, borderRadius: 9, borderWidth: 2, borderColor: C.chipBorder, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: C.green, borderColor: C.green },
  step: { flexDirection: 'row', gap: 16, alignItems: 'flex-start', paddingVertical: 12 },
  stepNow: {},
  num: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: C.chipBorder, alignItems: 'center', justifyContent: 'center' },
});
