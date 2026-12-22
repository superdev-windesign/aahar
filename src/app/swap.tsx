import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, TextInput, View, type ScrollViewInstance } from 'react-native';
import { BY_ID, type Recipe } from '../data/recipes';
import { SLOT_EN } from '../lib/actions';
import { DAYS } from '../lib/dates';
import { haptic } from '../lib/haptics';
import { useDishName, useT } from '../lib/i18n';
import { allowed, isNonVeg, swapOptions, type Slot } from '../lib/planner';
import { useStore } from '../lib/store';
import { C, F, R as RAD } from '../theme';
import { DishPhoto } from '../ui/Dish';
import { toast } from '../ui/Toast';
import { Btn, Card, Icon, IconBtn, Mark, Rise, Row, Screen, T, goBack } from '../ui/kit';

type El = { measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) => void };
type Rect = { x: number; y: number; w: number; h: number };
/** `options` and `meal` are kept as they were, so the list stays still while the two dishes trade places. */
type Trade = { next: string; old?: string; meal: string[]; options: Recipe[]; phase: 'lift' | 'fly' | 'done' };

const BIG = 150;
const SMALL = 76;
/** Photo size in the side menu, where the swapped-in dish lands. */
const RAIL = 72;
/** Rows that rise in one after another; the rest just appear. */
const STEP = 6;
const KIND: Record<string, string> = { staple: 'Roti or rice', side: 'Side dish', sweet: 'Sweet' };
const EASE = Easing.bezier(0.45, 0.05, 0.2, 1);
const measure = (v?: El | null) => new Promise<Rect | null>((done) => {
  if (!v) return done(null);
  v.measureInWindow((x, y, w, h) => done({ x, y, w, h }));
});
const run = (a: Animated.CompositeAnimation) => new Promise<void>((done) => { a.start(() => done()); });
const wait = (ms: number) => new Promise<void>((done) => { setTimeout(done, ms); });

export default function Swap() {
  const t = useT();
  const name = useDishName();
  const params = useLocalSearchParams<{ day: string; slot: Slot; add?: string }>();
  const day = Number(params.day ?? 0);
  const slot = params.slot ?? 'dinner';
  const { week, prefs, custom, setMeal, set } = useStore();
  // Which dish of the meal is being swapped: 0 is the main, the rest are the dishes beside it.
  // With `add`, it opens on an empty spot after the last dish, so the pick is added rather than swapped.
  // `null` means that empty spot; it is worked out from the saved week, which may still be loading on the first render.
  const [picked, setAt] = useState<number | null>(params.add ? null : 0);
  const [trade, setTrade] = useState<Trade | null>(null);
  // Search finds any dish that fits this spot, not just the first few suggestions.
  const [searching, setSearching] = useState(false);
  const [q, setQ] = useState('');

  const scroller = useRef<ScrollViewInstance | null>(null);
  const layer = useRef<El | null>(null);
  const top = useRef<El | null>(null);
  const rows = useRef(new Map<string, El | null>());
  const alive = useRef(true);
  const busy = useRef(false);
  const [enter] = useState(() => new Animated.Value(0));
  const [bob] = useState(() => new Animated.Value(0));
  const [words] = useState(() => new Animated.Value(1));
  const [upPos] = useState(() => new Animated.ValueXY());
  const [upScale] = useState(() => new Animated.Value(1));
  const [downPos] = useState(() => new Animated.ValueXY());
  const [downScale] = useState(() => new Animated.Value(1));

  useEffect(() => {
    alive.current = true;
    Animated.timing(enter, { toValue: 1, duration: 650, easing: Easing.bezier(0.2, 0.8, 0.2, 1), useNativeDriver: true }).start();
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(bob, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(bob, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ]));
    loop.start();
    return () => { alive.current = false; loop.stop(); };
  }, [enter, bob]);

  if (!week[day]) return <Screen back title={t('Swap')}><T>No plan yet.</T></Screen>;

  const at = picked ?? week[day][slot].length;
  const own = at > 0 ? [] : custom.filter((r) => r.role === (slot === 'breakfast' ? 'breakfast' : 'main') && allowed(r, prefs, day));
  const meal = trade?.meal ?? week[day][slot];
  const found = swapOptions(week, prefs, day, slot, 'similar', 999, at);
  const term = q.trim().toLowerCase();
  const matches = (r: Recipe) => !term || r.name.toLowerCase().includes(term) || r.hi.includes(q.trim());
  const options = trade?.options ?? [...own, ...found].filter(matches);
  const done = trade?.phase === 'done';
  const extra = meal.length > 0 && at >= meal.length;
  const now = done ? (extra ? [...meal, trade.next] : meal.length ? meal.map((id, i) => (i === at ? trade.next : id)) : [trade.next]) : meal;
  const main = BY_ID[now[at]];
  const many = meal.length > 1 || extra;

  const choose = (i: number) => {
    if (busy.current || i === at) return;
    haptic.select();
    setAt(i);
    enter.setValue(0.7);
    Animated.timing(enter, { toValue: 1, duration: 380, easing: Easing.bezier(0.2, 0.8, 0.2, 1), useNativeDriver: true }).start();
  };

  const use = async (next: string) => {
    if (busy.current) return;
    busy.current = true;
    setAt(at);
    const before = useStore.getState().week;
    // Only the chosen dish changes. An empty lunch or dinner gets a roti alongside.
    const after = extra ? [...meal, next] : meal.length ? meal.map((id, i) => (i === at ? next : id))
      : slot !== 'breakfast' && allowed(BY_ID.phulka, prefs, day) ? [next, 'phulka'] : [next];
    const started = { next, old: meal[at], meal, options };
    const told = () => toast(`${t(extra ? 'Added' : 'Swapped')}: ${name(BY_ID[next])}`, { undo: () => set({ week: before }) });

    const [from, origin] = await Promise.all([measure(rows.current.get(next)), measure(layer.current)]);
    // Saved on the tap itself, so leaving early never loses the choice.
    setTrade({ ...started, phase: 'lift' });
    setMeal(day, slot, after);
    haptic.lift();
    const ox = origin?.x ?? 0, oy = origin?.y ?? 0;
    const spot = (r: Rect) => ({ x: r.x - ox + r.w / 2 - BIG / 2, y: r.y - oy + r.h / 2 - BIG / 2 });
    if (from) {
      upPos.setValue(spot(from));
      upScale.setValue(Math.min(from.w, from.h) / BIG);
      // It lifts off the list while the page scrolls up to the dish it will replace.
      scroller.current?.scrollTo({ y: 0, animated: true });
      await Promise.all([
        run(Animated.timing(upScale, { toValue: 0.56, duration: 320, easing: Easing.out(Easing.quad), useNativeDriver: true })),
        run(Animated.timing(words, { toValue: 0, duration: 260, useNativeDriver: true })),
        wait(380),
      ]);
      const [to, row] = await Promise.all([measure(top.current), measure(rows.current.get(next))]);
      if (alive.current && to) {
        downPos.setValue(spot(to));
        downScale.setValue(RAIL / BIG);
        setTrade({ ...started, phase: 'fly' });
        const move = { duration: 900, easing: EASE, useNativeDriver: true };
        await run(Animated.parallel([
          Animated.timing(upPos, { toValue: spot(to), ...move }),
          Animated.timing(upScale, { toValue: RAIL / BIG, ...move }),
          Animated.timing(downPos, { toValue: spot(row ?? from), ...move }),
          Animated.timing(downScale, { toValue: SMALL / BIG, ...move }),
        ]));
      }
    }
    haptic.done();
    told();
    if (!alive.current) return;
    setTrade({ ...started, phase: 'done' });
    await run(Animated.timing(words, { toValue: 1, duration: 260, useNativeDriver: true }));
    await wait(800);
    if (!alive.current) return;
    // A one-dish meal is finished. With more dishes, stay so the next one can be swapped too.
    if (!many) return goBack();
    setTrade(null);
    busy.current = false;
  };

  const rise = { opacity: enter, transform: [{ translateX: enter.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }] };
  const moving = trade && trade.phase !== 'lift';
  const slotName = t(SLOT_EN[slot]);

  return (
    <Screen back fill
      footer={many ? <Btn title={t('Done')} onPress={goBack} /> : undefined}
      overlay={
        <View ref={(v) => { layer.current = v as unknown as El; }} pointerEvents="none" style={StyleSheet.absoluteFill}>
          {trade?.old && BY_ID[trade.old] && (
            <Animated.View style={[st.fly, { opacity: moving ? 1 : 0, transform: [...downPos.getTranslateTransform(), { scale: downScale }] }]}>
              <View style={st.round}><DishPhoto recipe={BY_ID[trade.old]} height={BIG} radius={BIG / 2} /></View>
            </Animated.View>
          )}
          {trade && (
            <Animated.View style={[st.fly, { transform: [...upPos.getTranslateTransform(), { scale: upScale }] }]}>
              <View style={st.round}><DishPhoto recipe={BY_ID[trade.next]} height={BIG} radius={BIG / 2} /></View>
            </Animated.View>
          )}
        </View>
      }>
      <Row style={{ justifyContent: 'space-between', marginTop: -4 }}>
        <T v="h1" style={{ flexShrink: 1 }}>{DAYS[day]} · {slotName}</T>
        <IconBtn name={searching ? 'close' : 'search'} label={t(searching ? 'Close search' : 'Search dishes')} onPress={() => { haptic.select(); setSearching(!searching); setQ(''); }} />
      </Row>
      <View style={st.split}>
        {/* The meal's dishes down the side: pick one, and the right shows what can replace it. */}
        <ScrollView style={st.rail} contentContainerStyle={st.railIn} showsVerticalScrollIndicator={false} accessibilityRole="tablist">
          {[...now, ''].map((id, i) => {
            const on = i === at;
            const r = BY_ID[id];
            return (
              <Pressable key={i} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={r ? name(r) : t(now.length ? 'Add another' : 'Add a dish')} onPress={() => choose(i)} style={[st.part, on && st.partOn]}>
                <View ref={(v) => { if (on) top.current = v as unknown as El; }} collapsable={false} style={{ width: RAIL, height: RAIL, opacity: on && moving ? 0 : 1 }}>
                  {r ? <DishPhoto recipe={r} height={RAIL} radius={16} /> : <View style={st.empty}><Icon name="plus" size={26} color={C.green} /></View>}
                </View>
                <T numberOfLines={2} style={[st.partText, on && { color: C.green, fontFamily: F.semi }]}>{r ? name(r) : t(now.length ? 'Add another' : 'Add a dish')}</T>
              </Pressable>
            );
          })}
        </ScrollView>

        <Animated.View style={[{ flex: 1, gap: 12 }, rise]}>
          <View style={{ gap: 2 }}>
            <Row style={{ gap: 6 }}>
              {main && <Mark nonVeg={isNonVeg(main)} />}
              <T style={{ flexShrink: 1, fontFamily: F.head, fontSize: 22, lineHeight: 28 }}>{main ? name(main) : t(extra ? 'Add another dish' : 'Nothing planned yet')}</T>
            </Row>
            <T v="sub">{done ? t('Now in your week') : `${main ? t(at === 0 ? 'Main dish' : KIND[main.role] ?? 'Side dish') : slotName} · ${t(main ? 'pick a replacement' : 'pick a dish')}`}</T>
          </View>
          {searching && (
          <View style={st.search}>
            <Icon name="search" size={18} color={C.sub} />
            <TextInput value={q} onChangeText={setQ} autoFocus placeholder={t('Search dishes')} placeholderTextColor="#8A978E" accessibilityLabel={t('Search dishes')}
              returnKeyType="search" autoCorrect={false} autoCapitalize="none" maxFontSizeMultiplier={1.4} style={st.input} />
          </View>
          )}
          {/* Only the choices scroll; the meal, the dish and the search stay in place. */}
          <ScrollView ref={scroller} style={{ flex: 1, marginRight: -20 }} contentContainerStyle={{ gap: 10, paddingRight: 20, paddingBottom: 24 }} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" showsVerticalScrollIndicator={false}>
          {!!term && !options.length && <T v="sub">{t('No dish matches')} “{q.trim()}”</T>}
          {options.map((option, i) => {
            const chosen = trade?.next === option.id;
            const r = (chosen && done && trade.old && BY_ID[trade.old]) || option;
            return (
              <Rise key={option.id} i={Math.min(i, STEP)}>
                <Card label={name(r)} onPress={() => use(option.id)} style={[{ padding: 10 }, chosen && { borderColor: C.green, backgroundColor: C.tint }]}>
                  <Row>
                    <View ref={(v) => { rows.current.set(option.id, v as unknown as El); }} collapsable={false} style={{ width: SMALL, height: SMALL, opacity: chosen ? 0 : 1 }}>
                      <DishPhoto recipe={option} height={SMALL} radius={14} />
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Row style={{ gap: 6 }}>
                        <Mark nonVeg={isNonVeg(r)} />
                        <T numberOfLines={2} style={{ fontFamily: F.semi, flex: 1 }}>{name(r)}</T>
                      </Row>
                    <View style={[st.swapBtn, chosen && done && { backgroundColor: C.tint }]}>
                      <Icon name={chosen && done ? 'check' : extra ? 'plus' : 'swap'} size={14} color={chosen && done ? C.green : '#FFFFFF'} weight="bold" />
                      <T style={{ fontFamily: F.semi, fontSize: 12.5, lineHeight: 16, color: chosen && done ? C.green : '#FFFFFF' }}>{t(chosen && done ? (extra ? 'Added' : 'Swapped') : extra ? 'Add' : 'Swap')}</T>
                    </View>
                    </View>
                  </Row>
                </Card>
              </Rise>
            );
          })}
          {at === 0 && <Btn kind="link" title={t('Add my own dish')} onPress={() => router.push('/add-dish')} />}
          </ScrollView>
        </Animated.View>
      </View>
    </Screen>
  );
}

const st = StyleSheet.create({
  split: { flex: 1, minHeight: 0, flexDirection: 'row', gap: 14, alignItems: 'stretch', marginLeft: -20 },
  rail: { width: 104, flexGrow: 0 },
  railIn: { backgroundColor: '#E5ECE2', borderTopRightRadius: 24, borderBottomRightRadius: 24, paddingVertical: 8 },
  part: { alignItems: 'center', gap: 6, paddingVertical: 10, paddingHorizontal: 6, marginHorizontal: 6, marginVertical: 3, borderRadius: 18, borderWidth: 2, borderColor: 'transparent' },
  partOn: { backgroundColor: '#FFFFFF', borderColor: C.green, shadowColor: '#14281D', shadowOpacity: 0.12, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 3 },
  partText: { fontSize: 12, lineHeight: 16, color: C.sub, textAlign: 'center' },
  search: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingLeft: 12, borderRadius: RAD.md, backgroundColor: 'rgba(118,128,120,0.12)' },
  input: { flex: 1, minHeight: 44, paddingVertical: 0, fontFamily: F.body, fontSize: 15, color: C.text },
  swapBtn: { alignSelf: 'flex-start', marginTop: 6, flexDirection: 'row', alignItems: 'center', gap: 4, height: 32, paddingHorizontal: 10, borderRadius: 16, backgroundColor: C.green },
  round: { width: BIG, height: BIG, borderRadius: BIG / 2, borderWidth: 4, borderColor: '#FFFFFF', overflow: 'hidden', backgroundColor: C.tint },
  empty: { width: RAIL, height: RAIL, borderRadius: 16, borderWidth: 2, borderStyle: 'dashed', borderColor: '#9FC7AA', backgroundColor: C.tint, alignItems: 'center', justifyContent: 'center' },
  fly: { position: 'absolute', left: 0, top: 0, width: BIG, height: BIG, borderRadius: BIG / 2, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 14, shadowOffset: { width: 0, height: 8 }, elevation: 10 },
});
