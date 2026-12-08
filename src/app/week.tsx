import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Animated, PanResponder, Pressable, StyleSheet, View, type GestureResponderEvent } from 'react-native';
import { BY_ID } from '../data/recipes';
import { SLOT_EN } from '../lib/actions';
import { addDays, DAYS, MONTHS, mondayOf } from '../lib/dates';
import { cannotGo, swapMeals, type Spot } from '../lib/drag';
import { useDishName, useT } from '../lib/i18n';
import { allowed, mealNonVeg, SLOTS, type Day } from '../lib/planner';
import { todayIndex, useStore } from '../lib/store';
import { C, F } from '../theme';
import { Dish } from '../ui/Dish';
import { Btn, Card, Mark, Row, Screen, T } from '../ui/kit';

type El = { measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) => void };
type Rect = { x: number; y: number; w: number; h: number };
type Drag = { from: Spot; rects: Map<string, Rect>; origin: { x: number; y: number }; moved: boolean; over: Spot | null };
const key = (s: Spot | null) => (s ? `${s.day}-${s.slot}` : '');
const GHOST = { w: 140, h: 56 };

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
  const [note, setNote] = useState<{ text: string; undo?: Day[] } | null>(null);
  const [pos] = useState(() => new Animated.ValueXY());
  const tiles = useRef(new Map<string, El | null>()).current;
  const layer = useRef<El | null>(null);
  const drag = useRef<Drag | null>(null);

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
    setNote(null);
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
    if ('why' in r) return setNote({ text: t(r.why) });
    set({ week: r.week });
    setNote({ text: `${t('Swapped')}: ${DAYS[d.from.day]} ${t(SLOT_EN[d.from.slot])} and ${DAYS[d.over.day]} ${t(SLOT_EN[d.over.slot])}`, undo: before });
  };
  // Built each render; it reads the finger from the event, so nothing is lost when the page re-renders mid-drag.
  // eslint-disable-next-line react-hooks/refs -- the callbacks read refs during the gesture, not during render
  const pan = PanResponder.create({
    onMoveShouldSetPanResponderCapture: () => !!drag.current,
    onPanResponderGrant: () => { if (drag.current) drag.current.moved = true; },
    onPanResponderMove: (e) => place(e.nativeEvent.pageX, e.nativeEvent.pageY),
    onPanResponderRelease: finish,
    onPanResponderTerminate: finish,
  });

  const dragged = from ? week[from.day][from.slot] : [];

  return (
    <Screen tabs scroll={!from} title={t('Week')} kicker={`${start.getDate()} ${MONTHS[start.getMonth()]} to ${end.getDate()} ${MONTHS[end.getMonth()]}`}
      overlay={
        <View ref={(v) => { layer.current = v as unknown as El; }} pointerEvents="none" style={StyleSheet.absoluteFill}>
          {from && dragged.length > 0 && (
            <Animated.View style={[s.ghost, { transform: pos.getTranslateTransform() }]}>
              <Dish recipe={BY_ID[dragged[0]]} size={36} />
              <T numberOfLines={2} style={s.ghostText}>{name(BY_ID[dragged[0]])}</T>
            </Animated.View>
          )}
        </View>
      }>
      {adding ? (
        <Card style={{ backgroundColor: C.turmericTint, borderColor: C.turmeric }}>
          <T style={{ color: C.turmericText }}>Tap a meal to put {adding.name} there. Greyed meals do not fit your food choices.</T>
          <Btn kind="link" title="Cancel" onPress={() => router.setParams({ add: '' })} />
        </Card>
      ) : (
        <T v="sub">{t('Tap a meal to change it. Hold a dish and drag it onto another meal to swap them.')}</T>
      )}
      {note && (
        <Card style={{ backgroundColor: note.undo ? C.tint : C.turmericTint, borderColor: note.undo ? C.green : C.turmeric, paddingVertical: 4 }}>
          <Row>
            <T style={{ flex: 1, color: note.undo ? C.text : C.turmericText }}>{note.text}</T>
            {note.undo && <Btn kind="link" title={t('Undo')} onPress={() => { set({ week: note.undo! }); setNote(null); }} />}
          </Row>
        </Card>
      )}

      <View {...pan.panHandlers} style={{ gap: 8 }}>
        <Row style={{ gap: 6, paddingLeft: 52, paddingRight: 6 }}>
          {SLOTS.map((slot) => <T key={slot} v="label" style={{ flex: 1, fontSize: 12 }}>{t(SLOT_EN[slot])}</T>)}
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
                const press = () => {
                  if (!adding) return router.push({ pathname: '/swap', params: { day: i, slot } });
                  setMeal(i, slot, [adding.id, ...meal.slice(1)]);
                  router.setParams({ add: '' });
                };
                return (
                  <Pressable key={slot} ref={(v) => { tiles.set(key(spot), v as unknown as El); }} accessibilityRole="button"
                    accessibilityLabel={`${DAYS[i]} ${t(SLOT_EN[slot])}: ${main ? name(main) : t('Add a dish')}`}
                    disabled={!fits} onPress={press} delayLongPress={280}
                    onLongPress={(e) => { begin(spot, e); }}
                    // Held but let go without moving: drop the drag.
                    onPressOut={() => setTimeout(() => { if (drag.current && !drag.current.moved) finish(); }, 0)}
                    style={({ pressed }) => [s.tile, !fits && { opacity: 0.35 }, pressed && !from && { backgroundColor: C.tint },
                      isFrom && s.tileFrom, isOver && (blocked ? s.tileNo : s.tileOver)]}>
                    {main ? (
                      <>
                        <Dish recipe={main} size={30} />
                        <T numberOfLines={2} style={s.tileText}>{name(main)}</T>
                        {meal.length > 1 && <T v="sub" style={{ fontSize: 11, lineHeight: 14 }}>+{meal.length - 1}</T>}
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
      </View>
      <Btn kind="outline" title={t('Remake week')}
        onPress={() => { const before = useStore.getState().week; generate(); setNote({ text: t('New week made'), undo: before }); }} />
    </Screen>
  );
}

const s = StyleSheet.create({
  day: { flexDirection: 'row', gap: 6, backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.border, padding: 6 },
  today: { borderColor: C.green, borderWidth: 2 },
  dayLabel: { width: 40, alignItems: 'center', justifyContent: 'center', gap: 2 },
  tile: { flex: 1, minHeight: 92, borderRadius: 12, padding: 6, gap: 3, backgroundColor: C.ground, borderWidth: 1, borderColor: 'transparent', userSelect: 'none' },
  tileText: { fontFamily: F.medium, fontSize: 12, lineHeight: 15, color: C.text },
  tileFrom: { opacity: 0.35, borderStyle: 'dashed', borderColor: C.sub },
  tileOver: { borderColor: C.green, borderWidth: 2, backgroundColor: C.tint },
  tileNo: { borderColor: C.nonveg, borderWidth: 2, borderStyle: 'dashed', backgroundColor: C.warnTint },
  ghost: {
    position: 'absolute', left: 0, top: 0, width: GHOST.w, height: GHOST.h, flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10,
    backgroundColor: C.card, borderRadius: 14, borderWidth: 2, borderColor: C.green,
    shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 8,
  },
  ghostText: { flex: 1, fontFamily: F.semi, fontSize: 12, lineHeight: 15, color: C.text },
});
