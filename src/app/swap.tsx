import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { BY_ID, type Recipe } from '../data/recipes';
import { SLOT_EN } from '../lib/actions';
import { DAYS } from '../lib/dates';
import { haptic } from '../lib/haptics';
import { useDishName, useT } from '../lib/i18n';
import { dishesNutrition, recipeNutrition } from '../lib/nutrition';
import { allowed, isNonVeg, mealNonVeg, swapOptions, type Slot } from '../lib/planner';
import { useStore } from '../lib/store';
import { C, F } from '../theme';
import { Dish, DishPhoto } from '../ui/Dish';
import { toast } from '../ui/Toast';
import { Btn, Card, Chip, Icon, Mark, Rise, Row, Screen, T, Wrap, goBack } from '../ui/kit';

type El = { measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) => void };
type Rect = { x: number; y: number; w: number; h: number };
/** `options` and `meal` are kept as they were, so the list stays still while the two dishes trade places. */
type Trade = { next: string; old?: string; meal: string[]; options: Recipe[]; phase: 'lift' | 'fly' | 'done' };

const BIG = 150;
const SMALL = 60;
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
  const params = useLocalSearchParams<{ day: string; slot: Slot }>();
  const day = Number(params.day ?? 0);
  const slot = params.slot ?? 'dinner';
  const { week, prefs, custom, setMeal, set } = useStore();
  const [filter, setFilter] = useState<'similar' | 'quick' | 'light'>('similar');
  const [offset, setOffset] = useState(0);
  const [trade, setTrade] = useState<Trade | null>(null);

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

  const own = custom.filter((r) => r.role === (slot === 'breakfast' ? 'breakfast' : 'main') && allowed(r, prefs, day));
  const meal = trade?.meal ?? week[day][slot];
  const options = trade?.options ?? [...own, ...swapOptions(week, prefs, day, slot, filter, offset)];
  const done = trade?.phase === 'done';
  const now = done ? [trade.next, ...meal.slice(1)] : meal;
  const main = BY_ID[now[0]];
  const total = dishesNutrition(now);

  const use = async (next: string) => {
    if (busy.current) return;
    busy.current = true;
    const before = useStore.getState().week;
    // An empty lunch or dinner gets a roti alongside; otherwise the sides stay.
    const sides = meal.length ? meal.slice(1) : slot !== 'breakfast' && allowed(BY_ID.phulka, prefs, day) ? ['phulka'] : [];
    const started = { next, old: meal[0], meal, options };
    const told = () => toast(`${t('Swapped')}: ${name(BY_ID[next])}`, { undo: () => set({ week: before }) });

    const [from, origin] = await Promise.all([measure(rows.current.get(next)), measure(layer.current)]);
    // Saved on the tap itself, so leaving early never loses the choice.
    setTrade({ ...started, phase: 'lift' });
    setMeal(day, slot, [next, ...sides]);
    haptic.lift();
    const ox = origin?.x ?? 0, oy = origin?.y ?? 0;
    const at = (r: Rect) => ({ x: r.x - ox + r.w / 2 - BIG / 2, y: r.y - oy + r.h / 2 - BIG / 2 });
    if (from) {
      upPos.setValue(at(from));
      upScale.setValue(SMALL / BIG);
      // It lifts off the list while the page scrolls up to the dish it will replace.
      scroller.current?.scrollTo({ y: 0, animated: true });
      await Promise.all([
        run(Animated.timing(upScale, { toValue: 0.56, duration: 320, easing: Easing.out(Easing.quad), useNativeDriver: true })),
        run(Animated.timing(words, { toValue: 0, duration: 260, useNativeDriver: true })),
        wait(380),
      ]);
      const [to, row] = await Promise.all([measure(top.current), measure(rows.current.get(next))]);
      if (alive.current && to) {
        downPos.setValue(at(to));
        downScale.setValue(1);
        setTrade({ ...started, phase: 'fly' });
        const move = { duration: 900, easing: EASE, useNativeDriver: true };
        await run(Animated.parallel([
          Animated.timing(upPos, { toValue: at(to), ...move }),
          Animated.timing(upScale, { toValue: 1, ...move }),
          Animated.timing(downPos, { toValue: at(row ?? from), ...move }),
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
    if (alive.current) goBack();
  };

  const rise = { opacity: enter, transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [220, 0] }) }, { scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }] };
  const late = enter.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 0, 1] });
  const moving = trade && trade.phase !== 'lift';

  return (
    <Screen back title={`${t('Swap')} · ${t(SLOT_EN[slot])}`} kicker={DAYS[day]} scrollRef={scroller}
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
      <View style={st.now}>
        {/* The still outer box is what gets measured; the photo inside rises into it. */}
        <View ref={(v) => { top.current = v as unknown as El; }} collapsable={false} style={{ width: BIG, height: BIG }}>
          <Animated.View style={[rise, moving && { opacity: 0 }]}>
            {main
              ? <View style={st.round}><DishPhoto recipe={main} height={BIG} radius={BIG / 2} /></View>
              : <View style={st.empty}><Icon name="plus" size={40} color={C.green} /></View>}
          </Animated.View>
        </View>
        <Animated.View style={{ opacity: late }}>
          <Animated.View style={{ alignItems: 'center', gap: 4, opacity: words }}>
            <T v="label" style={{ color: done ? C.green : C.turmericText }}>{done ? t('Now in your week') : main ? t('Planned now') : t('Nothing planned yet')}</T>
            {main && (
              <>
                <Row style={{ gap: 8 }}>
                  <Mark nonVeg={mealNonVeg(now)} />
                  <T style={{ flexShrink: 1, fontFamily: F.head, fontSize: 26, lineHeight: 32, textAlign: 'center' }}>{name(main)}</T>
                </Row>
                {now.length > 1 && <T v="sub" style={{ textAlign: 'center' }}>+ {now.slice(1).map((id) => name(BY_ID[id])).join(', ')}</T>}
                {total.kcal > 0 && <T v="sub">{Math.round(total.kcal)} kcal · {Math.round(total.p)} g {t('protein')}</T>}
              </>
            )}
          </Animated.View>
        </Animated.View>
        <Animated.View style={[st.hint, { opacity: late }]}>
          <Animated.View style={{ transform: [{ translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [-2, 3] }) }] }}>
            <Icon name="point" size={20} color={C.green} weight="duotone" />
          </Animated.View>
          <T style={{ flexShrink: 1, fontFamily: F.semi, fontSize: 14, color: C.green }}>{main ? t('Tap a dish below to swap it in') : t('Tap a dish below to add it')}</T>
        </Animated.View>
      </View>

      <Wrap>
        {([['similar', 'Similar nutrition'], ['quick', 'Quicker'], ['light', 'Lighter']] as const).map(([id, label]) => (
          <Chip key={id} label={label} on={filter === id} onPress={() => { if (busy.current) return; setFilter(id); setOffset(0); }} />
        ))}
      </Wrap>
      {options.map((option, i) => {
        const chosen = trade?.next === option.id;
        // Once they have traded places, the tapped row shows the dish that came down.
        const r = (chosen && done && trade.old && BY_ID[trade.old]) || option;
        const n = recipeNutrition(r);
        return (
          <Rise key={option.id} i={i + 2}>
            <Card label={name(r)} onPress={() => use(option.id)} style={chosen ? { borderColor: C.green, backgroundColor: C.tint } : undefined}>
              <Row>
                <View ref={(v) => { rows.current.set(option.id, v as unknown as El); }} collapsable={false} style={{ width: SMALL, height: SMALL, opacity: chosen ? 0 : 1 }}>
                  <Dish recipe={option} size={SMALL} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Row style={{ gap: 6 }}>
                    <Mark nonVeg={isNonVeg(r)} />
                    <T style={{ fontFamily: F.semi, flex: 1 }}>{name(r)}</T>
                  </Row>
                  <T v="sub">{r.items.length ? `${Math.round(n.kcal)} kcal · ${Math.round(n.p)} g ${t('protein')}` : 'Your own dish'}</T>
                </View>
                <Icon name="swap" size={20} color={C.green} weight="bold" />
              </Row>
            </Card>
          </Rise>
        );
      })}
      <Btn kind="outline" title={t('Show 4 more')} onPress={() => { if (!busy.current) setOffset(offset + 4); }} />
      <Btn kind="link" title={t('Add my own dish')} onPress={() => router.push('/add-dish')} />
    </Screen>
  );
}

const st = StyleSheet.create({
  now: { alignItems: 'center', gap: 12, paddingBottom: 4 },
  round: { width: BIG, height: BIG, borderRadius: BIG / 2, borderWidth: 4, borderColor: '#FFFFFF', overflow: 'hidden', backgroundColor: C.tint },
  empty: { width: BIG, height: BIG, borderRadius: BIG / 2, borderWidth: 2, borderStyle: 'dashed', borderColor: '#9FC7AA', backgroundColor: C.tint, alignItems: 'center', justifyContent: 'center' },
  hint: { flexDirection: 'row', alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 12, backgroundColor: C.tint },
  fly: { position: 'absolute', left: 0, top: 0, width: BIG, height: BIG, borderRadius: BIG / 2, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 14, shadowOffset: { width: 0, height: 8 }, elevation: 10 },
});
