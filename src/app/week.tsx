import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, Pressable, ScrollView, StyleSheet, View, type GestureResponderEvent } from 'react-native';
import { BY_ID } from '../data/recipes';
import { SLOT_EN, SLOT_TIME } from '../lib/actions';
import { dishesNutrition } from '../lib/nutrition';
import { addDays, DAYS, MONTHS, mondayOf } from '../lib/dates';
import { cannotGo, swapMeals, type Spot } from '../lib/drag';
import { holdBox, holdPick, replaceDish, type HoldBox } from '../lib/hold';
import { useDishName, useT } from '../lib/i18n';
import { allowed, mealNonVeg, SLOTS } from '../lib/planner';
import { todayIndex, useStore } from '../lib/store';
import { haptic } from '../lib/haptics';
import { C, F, ON_DARK, R } from '../theme';
import { toast } from '../ui/Toast';
import { Dish, DishPhoto } from '../ui/Dish';
import { HoldPicker } from '../ui/HoldPicker';
import { Need } from '../ui/Need';
import { Btn, Card, Hero, IconBtn, Mark, Press, Rise, Row, Screen, Segment, Stat, T, Icon } from '../ui/kit';

type El = { measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) => void };
type Rect = { x: number; y: number; w: number; h: number };
type Drag = { from: Spot; rects: Map<string, Rect>; origin: { x: number; y: number }; moved: boolean; over: Spot | null };
type Hold = { spot: Spot; dishes: string[]; tile: Rect; layer: Rect; box: HoldBox; sel: number; moved: boolean; done: boolean };
const key = (s: Spot | null) => (s ? `${s.day}-${s.slot}` : '');
const GHOST = { w: 140, h: 56 };
const FLY = 150;

const measure = (v: El | null) => new Promise<Rect | null>((done) => {
  if (!v) return done(null);
  v.measureInWindow((x, y, w, h) => done({ x, y, w, h }));
});

export default function Week() {
  const t = useT();
  const name = useDishName();
  const { add } = useLocalSearchParams<{ add?: string }>();
  const { week, prefs, generate, setMeal, set } = useStore();
  const adding = add ? BY_ID[add] : undefined;
  const start = mondayOf(new Date());
  const end = addDays(start, 6);
  const today = todayIndex();

  // Drag to swap: hold a dish, move it onto another meal, let go.
  const [from, setFrom] = useState<Spot | null>(null);
  const [over, setOver] = useState<Spot | null>(null);
  const [mode, setMode] = useState<'day' | 'grid'>(add ? 'grid' : 'day');
  const [sel, setSel] = useState(today);
  const all = week.flatMap((d) => SLOTS.flatMap((sl) => d[sl]));
  const weekN = dishesNutrition(all);
  const dishes = new Set(week.flatMap((d) => SLOTS.map((sl) => d[sl][0]).filter(Boolean))).size;
  const nonVegDays = week.filter((d) => SLOTS.some((sl) => mealNonVeg(d[sl]))).length;
  const [pos] = useState(() => new Animated.ValueXY());
  const tiles = useRef(new Map<string, El | null>()).current;
  const layer = useRef<El | null>(null);
  const drag = useRef<Drag | null>(null);
  // Adding a dish from Discover: the dish card slides in on top, then flies onto the meal you tap.
  const pick = useRef<El | null>(null);
  const [fly, setFly] = useState<{ id: string; x: number; y: number } | null>(null);
  const [flyPos] = useState(() => new Animated.ValueXY());
  const [flyScale] = useState(() => new Animated.Value(1));
  const [enter] = useState(() => new Animated.Value(0));
  const [pulse] = useState(() => new Animated.Value(0));
  // Holding a meal while adding: its dishes pop out, the finger slides to one, letting go swaps it.
  const [hold, setHold] = useState<Hold | null>(null);
  const holding = useRef<Hold | null>(null);
  const pressed = useRef('');
  const [open] = useState(() => new Animated.Value(0));
  const showHold = (h: Hold | null) => { holding.current = h; setHold(h); };
  useEffect(() => {
    if (!adding) return;
    enter.setValue(0);
    Animated.timing(enter, { toValue: 1, duration: 650, easing: Easing.bezier(0.2, 0.8, 0.2, 1), useNativeDriver: true }).start();
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [adding, enter, pulse]);

  const place = (px: number, py: number) => {
    const d = drag.current;
    if (!d) return;
    pos.setValue({ x: px - d.origin.x - GHOST.w / 2, y: py - d.origin.y - GHOST.h - 16 });
    let hit: Spot | null = null;
    d.rects.forEach((r, k) => {
      if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) {
        const [day, slot] = k.split('-');
        hit = { day: +day, slot: slot as Spot['slot'] };
      }
    });
    if (key(hit) !== key(d.over)) { d.over = hit; setOver(hit); }
  };

  const begin = async (spot: Spot, e: GestureResponderEvent) => {
    if (adding || !week[spot.day][spot.slot].length) return;
    const { pageX, pageY } = e.nativeEvent;
    const rects = new Map<string, Rect>();
    await Promise.all([...tiles].map(async ([k, v]) => { const r = await measure(v); if (r) rects.set(k, r); }));
    const o = await measure(layer.current);
    drag.current = { from: spot, rects, origin: { x: o?.x ?? 0, y: o?.y ?? 0 }, moved: false, over: null };
    haptic.lift();
    setFrom(spot);
    place(pageX, pageY);
  };

  const finish = () => {
    const d = drag.current;
    drag.current = null;
    setFrom(null);
    setOver(null);
    if (!d?.over || key(d.over) === key(d.from)) return;
    const before = useStore.getState().week;
    const r = swapMeals(before, d.from, d.over, useStore.getState().prefs);
    if ('why' in r) { haptic.no(); return toast(t(r.why), { tone: 'warn' }); }
    haptic.done();
    set({ week: r.week });
    toast(`${t('Swapped')}: ${DAYS[d.from.day]} ${t(SLOT_EN[d.from.slot])} and ${DAYS[d.over.day]} ${t(SLOT_EN[d.over.slot])}`, { undo: () => set({ week: before }) });
  };
  const commit = (dish: string, spot: Spot, at: number) => {
    const before = useStore.getState().week;
    setMeal(spot.day, spot.slot, replaceDish(before[spot.day][spot.slot], at, dish));
    setFly(null);
    router.setParams({ add: '' });
    haptic.done();
    toast(`${t('Added to')} ${DAYS[spot.day]} ${t(SLOT_EN[spot.slot])}`, { undo: () => set({ week: before }) });
  };
  /** The picked dish's photo lifts off the top card and lands, `size` wide, with its middle at x, y. */
  const flyTo = (dish: string, a: Rect, o: Rect | null, to: { x: number; y: number; size: number }, then: () => void) => {
    flyPos.setValue({ x: a.x - (o?.x ?? 0), y: a.y - (o?.y ?? 0) });
    flyScale.setValue(1);
    setFly({ id: dish, x: 0, y: 0 });
    haptic.lift();
    Animated.parallel([
      Animated.timing(flyPos, { toValue: { x: to.x - FLY / 2, y: to.y - FLY / 2 }, duration: 1100, easing: Easing.bezier(0.2, 0.8, 0.2, 1), useNativeDriver: true }),
      Animated.sequence([
        Animated.timing(flyScale, { toValue: 1.15, duration: 300, useNativeDriver: true }),
        Animated.timing(flyScale, { toValue: to.size / FLY, duration: 800, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]),
    ]).start(then);
  };
  const tapMeal = async (spot: Spot) => {
    if (!adding) return router.push({ pathname: '/swap', params: { day: spot.day, slot: spot.slot } });
    if (fly || holding.current) return;
    const [a, b, o] = await Promise.all([measure(pick.current), measure(tiles.get(key(spot)) ?? null), measure(layer.current)]);
    if (!a || !b) return commit(adding.id, spot, 0);
    flyTo(adding.id, a, o, { x: b.x - (o?.x ?? 0) + b.w / 2, y: b.y - (o?.y ?? 0) + 33, size: 46 }, () => commit(adding.id, spot, 0));
  };

  const beginHold = async (spot: Spot, px: number, py: number) => {
    const dishes = week[spot.day][spot.slot].filter((id) => BY_ID[id]);
    if (!dishes.length || fly || holding.current) return;
    const [b, o] = await Promise.all([measure(tiles.get(key(spot)) ?? null), measure(layer.current)]);
    // Let go while we were measuring: nothing to show.
    if (!b || !o || pressed.current !== key(spot) || holding.current) return;
    const tile = { ...b, x: b.x - o.x, y: b.y - o.y };
    const box = holdBox(dishes.length, tile, o);
    haptic.lift();
    open.setValue(0);
    showHold({ spot, dishes, tile, layer: o, box, sel: holdPick(box, tile, dishes.length, px - o.x, py - o.y), moved: false, done: false });
    Animated.spring(open, { toValue: 1, useNativeDriver: true, speed: 15, bounciness: 8 }).start();
  };
  const slideHold = (px: number, py: number) => {
    const h = holding.current;
    if (!h || h.done) return;
    const sel = holdPick(h.box, h.tile, h.dishes.length, px - h.layer.x, py - h.layer.y);
    if (sel !== h.sel) { haptic.select(); showHold({ ...h, sel }); }
  };
  const closeHold = (then?: () => void) =>
    Animated.timing(open, { toValue: 0, duration: 240, easing: Easing.in(Easing.cubic), useNativeDriver: true }).start(() => { showHold(null); then?.(); });
  const endHold = async (cancel = false) => {
    const h = holding.current;
    if (!h || h.done) return;
    if (cancel || h.sel < 0 || !adding) { holding.current = { ...h, done: true }; return closeHold(); }
    const dish = adding.id, at = h.sel;
    holding.current = { ...h, done: true };
    const a = await measure(pick.current);
    const land = () => {
      // The new dish takes its place in the pop-up, which then folds back into the meal.
      setFly(null);
      showHold({ ...h, dishes: h.dishes.map((x, k) => (k === at ? dish : x)), done: true });
      setTimeout(() => closeHold(() => commit(dish, h.spot, week[h.spot.day][h.spot.slot].indexOf(h.dishes[at]))), 420);
    };
    if (!a) return land();
    const left = h.box.x + (h.box.w - h.box.item * h.dishes.length) / 2;
    flyTo(dish, a, h.layer, { x: left + h.box.item * (at + 0.5), y: h.box.y + 8 + 22 + 10 + 28, size: 60 }, land);
  };
  // Built each render; it reads the finger from the event, so nothing is lost when the page re-renders mid-drag.
  // eslint-disable-next-line react-hooks/refs -- the callbacks read refs during the gesture, not during render
  const pan = PanResponder.create({
    onMoveShouldSetPanResponderCapture: () => !!drag.current || !!holding.current,
    onPanResponderGrant: () => {
      if (drag.current) drag.current.moved = true;
      if (holding.current) holding.current.moved = true;
    },
    onPanResponderMove: (e) => (holding.current ? slideHold : place)(e.nativeEvent.pageX, e.nativeEvent.pageY),
    onPanResponderRelease: () => { if (holding.current) endHold(); else finish(); },
    onPanResponderTerminate: () => { if (holding.current) endHold(true); else finish(); },
  });

  const dragged = from ? week[from.day][from.slot] : [];

  return (
    <Screen tabs scroll={!from && !hold} title={t('Week')} kicker={`${start.getDate()} ${MONTHS[start.getMonth()]} to ${end.getDate()} ${MONTHS[end.getMonth()]}`}
      overlay={
        <View ref={(v) => { layer.current = v as unknown as El; }} pointerEvents="none" style={StyleSheet.absoluteFill}>
          {hold && <HoldPicker box={hold.box} from={{ x: hold.tile.x + hold.tile.w / 2, y: hold.tile.y + hold.tile.h / 2 }} dishes={hold.dishes} sel={hold.sel} done={hold.done} open={open} />}
          {fly && (
            <Animated.View style={[s.fly, { transform: [...flyPos.getTranslateTransform(), { scale: flyScale }] }]}>
              <DishPhoto recipe={BY_ID[fly.id]} height={FLY} radius={FLY / 2} />
            </Animated.View>
          )}
          {from && dragged.length > 0 && (
            <Animated.View style={[s.ghost, { transform: [...pos.getTranslateTransform(), { rotate: '-3deg' }, { scale: 1.05 }] }]}>
              <Dish recipe={BY_ID[dragged[0]]} size={36} />
              <T numberOfLines={2} style={s.ghostText}>{name(BY_ID[dragged[0]])}</T>
            </Animated.View>
          )}
        </View>
      }>
      {adding ? (
        <View style={s.pickCard}>
          {/* The dish rises up from where you tapped it and settles at the top, big and centred. */}
          <Animated.View style={{ opacity: enter, transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [260, 0] }) }, { scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }) }] }}>
            <View ref={(v) => { pick.current = v as unknown as El; }} style={[s.pickPhoto, { opacity: fly ? 0 : 1 }]}>
              <DishPhoto recipe={adding} height={FLY} radius={FLY / 2} />
            </View>
          </Animated.View>
          <Animated.View style={{ alignItems: 'center', gap: 4, opacity: enter.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 0, 1] }), transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }}>
            <T v="label" style={{ color: C.turmericText }}>{t('Adding to your week')}</T>
            <T style={{ fontFamily: F.head, fontSize: 26, lineHeight: 32, textAlign: 'center' }}>{name(adding)}</T>
            <T v="sub" style={{ textAlign: 'center' }}>{adding.cuisine.charAt(0).toUpperCase() + adding.cuisine.slice(1)} · {Math.round(dishesNutrition([adding.id]).kcal)} kcal · {Math.round(dishesNutrition([adding.id]).p)} g {t('protein')}</T>
          </Animated.View>
          <Animated.View style={[s.pickHint, { opacity: enter.interpolate({ inputRange: [0, 0.7, 1], outputRange: [0, 0, 1] }) }]}>
            <Animated.View style={{ transform: [{ translateY: pulse.interpolate({ inputRange: [0, 1], outputRange: [-2, 3] }) }] }}>
              <Icon name="point" size={20} color={C.green} weight="duotone" />
            </Animated.View>
            <T style={{ fontFamily: F.semi, fontSize: 14, color: C.green }}>{t('Tap the dish you would like to swap')}</T>
          </Animated.View>
          <T v="sub" style={{ fontSize: 12, textAlign: 'center' }}>{t('Hold a meal to choose which of its dishes to swap.')}</T>
          <T v="sub" style={{ fontSize: 12, textAlign: 'center' }}>{t('Greyed meals do not fit your food choices.')}</T>
          <View style={s.pickClose}><IconBtn name="close" label={t('Cancel')} onPress={() => router.setParams({ add: '' })} /></View>
        </View>
      ) : (
        <>
          <Hero style={{ gap: 8 }}>
            <Stat value={Math.round(weekN.kcal / 7)} label={t('kcal a day')} />
            <Stat value={Math.round(weekN.p / 7)} label={t('g protein a day')} />
            <Stat value={dishes} label={t('different dishes')} />
            <Stat value={nonVegDays} label={t('non-veg days')} />
          </Hero>
          <Segment value={mode} onChange={setMode} options={[['day', t('Day by day')], ['grid', t('Whole week')]]} />
        </>
      )}

      {mode === 'day' && !adding && week[sel] && (() => {
        const day = week[sel];
        const dn = dishesNutrition(SLOTS.flatMap((sl) => day[sl]));
        return (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20, flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
              {week.map((d, i) => {
                const on = i === sel;
                const date = addDays(start, i);
                return (
                  <Press key={i} label={DAYS[i]} role="tab" state={{ selected: on }} onPress={() => { if (i !== sel) haptic.select(); setSel(i); }} style={[s.pill, on && s.pillOn]}>
                    <T style={{ fontSize: 12, lineHeight: 16, color: on ? ON_DARK.sub : C.sub, fontFamily: F.medium }}>{DAYS[i].slice(0, 3)}</T>
                    <T style={{ fontFamily: F.head, fontSize: 20, lineHeight: 26, color: on ? '#FFFFFF' : C.text }}>{date.getDate()}</T>
                    <View style={{ flexDirection: 'row', gap: 3, height: 6 }}>
                      {i === today && <View style={[s.dot, { backgroundColor: on ? '#FFFFFF' : C.green }]} />}
                      {SLOTS.some((sl) => mealNonVeg(d[sl])) && <View style={[s.dot, { backgroundColor: C.nonveg }]} />}
                    </View>
                  </Press>
                );
              })}
            </ScrollView>
            <Row style={{ justifyContent: 'space-between' }}>
              <View>
                <T v="h2" style={{ marginTop: 0 }}>{DAYS[sel]}{sel === today ? ` · ${t('Today')}` : ''}</T>
                <T v="sub">{Math.round(dn.kcal)} kcal · {Math.round(dn.p)} g {t('protein')} · {Math.round(dn.fib)} g {t('fibre')}</T>
              </View>
              <Row style={{ gap: 0 }}>
                <IconBtn name="back" label={t('Back')} onPress={() => setSel((sel + 6) % 7)} />
                <IconBtn name="next" label={t('Next')} onPress={() => setSel((sel + 1) % 7)} />
              </Row>
            </Row>
            {SLOTS.map((slot, k) => {
              const meal = day[slot];
              const main = BY_ID[meal[0]];
              const n = dishesNutrition(meal);
              const swap = () => router.push({ pathname: '/swap', params: { day: sel, slot } });
              return (
                <Rise key={`${sel}-${slot}`} i={k}>
                  <Card label={main ? name(main) : t('Add a dish')} onPress={main ? () => router.push(`/recipe/${main.id}`) : swap}
                    below={<SwapButton filled={!!main} slot={t(SLOT_EN[slot])} onPress={swap} />}>
                    <Row style={{ alignItems: 'flex-start' }}>
                      <Dish recipe={main} size={76} />
                      <View style={{ flex: 1, gap: 4 }}>
                        <Row style={{ gap: 6 }}>
                          {main && <Mark nonVeg={mealNonVeg(meal)} />}
                          <T v="label">{t(SLOT_EN[slot])} · {SLOT_TIME[slot]}</T>
                        </Row>
                        <T style={{ fontFamily: F.semi, fontSize: 17, lineHeight: 22 }}>{main ? name(main) : t('Add a dish')}</T>
                        {meal.length > 1 && (
                          <Row style={{ gap: 4, flexWrap: 'wrap' }}>
                            {meal.slice(1).map((id) => BY_ID[id] && (
                              <View key={id} style={s.side}><T v="sub" style={{ fontSize: 12 }}>{name(BY_ID[id])}</T></View>
                            ))}
                          </Row>
                        )}
                        {n.kcal > 0 && <T v="sub" style={{ fontSize: 12 }}>{Math.round(n.kcal)} kcal · {Math.round(n.p)} g {t('protein')}</T>}
                        <Need meal={meal} />
                      </View>
                    </Row>
                  </Card>
                </Rise>
              );
            })}
          </>
        );
      })()}

      {(mode === 'grid' || adding) && !adding && (
        <View style={[s.coach, from && s.coachOn]}>
          <View style={s.coachIcon}><Icon name={from ? 'point' : 'grab'} size={22} color={C.green} weight="duotone" /></View>
          <View style={{ flex: 1 }}>
            <T style={{ fontFamily: F.semi, color: from ? '#FFFFFF' : C.text }}>{from ? t('Now drop it on another meal') : t('Hold a dish, then drag to swap')}</T>
            <T v="sub" style={from ? { color: '#E6F0E8' } : undefined}>{from ? t('Green means it fits. Orange means it cannot go there.') : t('Tap a meal to change it.')}</T>
          </View>
        </View>
      )}
      {(mode === 'grid' || adding) && <View {...pan.panHandlers} style={{ gap: 8 }}>
        <Row style={{ gap: 6, paddingLeft: 53, paddingRight: 7 }}>
          {SLOTS.map((slot) => <T key={slot} v="label" style={{ flex: 1, fontSize: 12, textAlign: 'center' }}>{t(SLOT_EN[slot])}</T>)}
        </Row>
        {week.map((day, i) => {
          const isToday = i === today;
          return (
            <View key={i} style={[s.day, isToday && s.today]}>
              <View style={s.dayLabel}>
                <T style={{ fontFamily: F.semi, color: isToday ? C.green : C.text }}>{DAYS[i].slice(0, 3)}</T>
                <T v="sub" style={{ fontSize: 12 }}>{addDays(start, i).getDate()}</T>
                {SLOTS.some((sl) => mealNonVeg(day[sl])) && <Mark nonVeg />}
              </View>
              {SLOTS.map((slot) => {
                const spot: Spot = { day: i, slot };
                const meal = day[slot];
                const main = BY_ID[meal[0]];
                const fits = !adding || allowed(adding, prefs, i);
                const isFrom = key(from) === key(spot);
                const isOver = !!from && key(over) === key(spot) && !isFrom;
                const blocked = isOver && !!(cannotGo(week[from.day][from.slot], spot, prefs) || cannotGo(meal, from, prefs));
                return (
                  <Pressable key={slot} ref={(v) => { tiles.set(key(spot), v as unknown as El); }} accessibilityRole="button"
                    accessibilityLabel={`${DAYS[i]} ${t(SLOT_EN[slot])}: ${main ? name(main) : t('Add a dish')}`}
                    disabled={!fits} onPress={() => { tapMeal(spot); }} delayLongPress={280}
                    // Screen readers cannot hold and slide, so each dish is offered as an action instead.
                    accessibilityActions={adding && main ? meal.map((id, k) => ({ name: `${k}`, label: `${t('Swap')} ${BY_ID[id] ? name(BY_ID[id]) : id}` })) : undefined}
                    onAccessibilityAction={(e) => { if (adding) commit(adding.id, spot, +e.nativeEvent.actionName); }}
                    onPressIn={() => { pressed.current = key(spot); }}
                    onLongPress={(e) => { if (adding) beginHold(spot, e.nativeEvent.pageX, e.nativeEvent.pageY); else begin(spot, e); }}
                    // Held but let go without moving: drop the drag.
                    onPressOut={() => setTimeout(() => {
                      if (drag.current && !drag.current.moved) finish();
                      if (!holding.current?.moved) { pressed.current = ''; endHold(); }
                    }, 0)}
                    style={({ pressed: down }) => [s.tile, !fits && { opacity: 0.35 }, down && !from && { backgroundColor: C.tint },
                      isFrom && s.tileFrom, isOver && (blocked ? s.tileNo : s.tileOver)]}>
                    {main ? (
                      <>
                        {!adding && <View style={s.grip}>{[0, 1, 2].map((g) => <View key={g} style={s.gripDot} />)}</View>}
                        <Dish recipe={main} size={46} />
                        <T numberOfLines={2} style={s.tileText}>{name(main)}</T>
                        {meal.length > 1 && <T v="sub" style={{ fontSize: 11, lineHeight: 14 }}>+{meal.length - 1} {t('sides')}</T>}
                      </>
                    ) : (
                      <T v="sub" style={{ fontSize: 12 }}>+ {t('Add a dish')}</T>
                    )}
                  </Pressable>
                );
              })}
            </View>
          );
        })}
      </View>}
      <Btn kind="outline" title={t('Remake week')}
        onPress={() => { const before = useStore.getState().week; generate(); toast(t('New week made'), { undo: () => set({ week: before }) }); }} />
    </Screen>
  );
}

/** A big, friendly swap button under each meal, with the icon turning once so the eye catches it. */
function SwapButton({ filled, slot, onPress }: { filled: boolean; slot: string; onPress: () => void }) {
  const t = useT();
  const [spin] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const a = Animated.sequence([Animated.delay(500), Animated.timing(spin, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true })]);
    a.start();
    return () => a.stop();
  }, [spin]);
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return (
    <Press label={`${filled ? t('Swap') : t('Add a dish')} ${slot}`} onPress={() => { haptic.select(); onPress(); }} style={s.swapBtn}>
      <Animated.View style={[s.swapIcon, { transform: [{ rotate }] }]}>
        <Icon name={filled ? 'swap' : 'plus'} size={18} color={C.text} weight="bold" />
      </Animated.View>
      <View style={{ flex: 1 }}>
        <T style={{ fontFamily: F.semi, fontSize: 15, color: C.turmericText }}>{filled ? t('Not in the mood? Swap it') : t('Pick a dish')}</T>
        <T style={{ fontSize: 12, lineHeight: 16, color: C.turmericText, opacity: 0.8 }}>{filled ? t('See dishes that fit this meal') : t('Choose from 130+ dishes')}</T>
      </View>
      <Icon name="next" size={16} color={C.turmericText} weight="bold" />
    </Press>
  );
}

const s = StyleSheet.create({
  swapBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 14, backgroundColor: C.turmericTint, borderWidth: 1, borderColor: C.turmeric, borderCurve: 'continuous' },
  swapIcon: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.turmeric, alignItems: 'center', justifyContent: 'center' },
  day: { flexDirection: 'row', gap: 6, backgroundColor: C.card, borderRadius: R.lg, borderWidth: 1, borderColor: C.border, padding: 6 },
  today: { borderColor: C.green, borderWidth: 2 },
  dayLabel: { width: 40, alignItems: 'center', justifyContent: 'center', gap: 2 },
  tile: { flex: 1, minHeight: 112, borderRadius: 12, padding: 6, gap: 4, alignItems: 'center', backgroundColor: C.ground, borderWidth: 1, borderColor: 'transparent', userSelect: 'none' },
  tileText: { fontFamily: F.medium, fontSize: 12, lineHeight: 15, color: C.text, textAlign: 'center' },
  tileFrom: { opacity: 0.35, borderStyle: 'dashed', borderColor: C.sub },
  tileOver: { borderColor: C.green, borderWidth: 2, backgroundColor: C.tint },
  tileNo: { borderColor: C.nonveg, borderWidth: 2, borderStyle: 'dashed', backgroundColor: C.warnTint },
  pill: { width: 56, paddingVertical: 8, borderRadius: R.lg, alignItems: 'center', gap: 2, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  pillOn: { backgroundColor: C.green, borderColor: C.green },
  dot: { width: 6, height: 6, borderRadius: 3 },
  side: { backgroundColor: C.ground, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  coach: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: R.lg, backgroundColor: C.tint, borderWidth: 1, borderColor: '#CFE3D3' },
  coachOn: { backgroundColor: C.green, borderColor: C.green },
  coachIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' },
  grip: { position: 'absolute', top: 4, right: 4, gap: 2 },
  gripDot: { width: 3, height: 3, borderRadius: 2, backgroundColor: C.chipBorder },
  ghost: {
    position: 'absolute', left: 0, top: 0, width: GHOST.w, height: GHOST.h, flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10,
    backgroundColor: C.card, borderRadius: 14, borderWidth: 2, borderColor: C.green,
    shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 8,
  },
  pickCard: { alignItems: 'center', gap: 12, paddingTop: 4, paddingBottom: 8 },
  pickPhoto: { width: FLY, height: FLY, borderRadius: FLY / 2, borderWidth: 4, borderColor: '#FFFFFF', overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 6 },
  pickClose: { position: 'absolute', top: -6, right: -8 },
  pickHint: { flexDirection: 'row', alignSelf: 'stretch', justifyContent: 'center', alignItems: 'center', gap: 8, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 12, backgroundColor: C.tint },
  fly: { position: 'absolute', left: 0, top: 0, width: FLY, height: FLY, borderRadius: FLY / 2, overflow: 'hidden', borderWidth: 3, borderColor: '#FFFFFF', shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 12, shadowOffset: { width: 0, height: 8 }, elevation: 10 },
  ghostText: { flex: 1, fontFamily: F.semi, fontSize: 12, lineHeight: 15, color: C.text },
});
