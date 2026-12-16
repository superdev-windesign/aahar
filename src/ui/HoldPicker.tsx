import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { BY_ID } from '../data/recipes';
import { HOLD, type HoldBox } from '../lib/hold';
import { useDishName, useT } from '../lib/i18n';
import { C, F } from '../theme';
import { Dish } from './Dish';
import { T } from './kit';

/**
 * The dishes of one meal, popping out of the meal while it is held.
 * `open` runs 0 to 1; the card grows from the middle of the meal (`from`) to its own place.
 */
export function HoldPicker({ box, from, dishes, sel, done, open }: {
  box: HoldBox; from: { x: number; y: number }; dishes: string[]; sel: number; done: boolean; open: Animated.Value;
}) {
  const t = useT();
  const name = useDishName();
  const [slide] = useState(() => new Animated.Value(Math.max(sel, 0)));
  useEffect(() => {
    if (sel >= 0) Animated.spring(slide, { toValue: sel, useNativeDriver: true, speed: 22, bounciness: 7 }).start();
  }, [sel, slide]);
  const away = (a: number, b: number) => open.interpolate({ inputRange: [0, 1], outputRange: [a - b, 0] });
  return (
    <>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#10241A', opacity: open.interpolate({ inputRange: [0, 1], outputRange: [0, 0.42], extrapolate: 'clamp' }) }]} />
      <Animated.View style={[s.card, {
        left: box.x, top: box.y, width: box.w, height: box.h,
        opacity: open.interpolate({ inputRange: [0, 0.25, 1], outputRange: [0, 1, 1], extrapolate: 'clamp' }),
        transform: [{ translateX: away(from.x, box.x + box.w / 2) }, { translateY: away(from.y, box.y + box.h / 2) }, { scale: open.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] }) }],
      }]}>
        <View style={[s.tail, { left: box.tail - 8 }, box.above ? { bottom: -7 } : { top: -7 }]} />
        <T numberOfLines={1} style={s.hint}>{done ? t('Swapped') : sel < 0 ? t('Let go to cancel') : dishes.length > 1 ? t('Slide, then let go') : t('Let go to swap')}</T>
        <View style={{ flexDirection: 'row', width: box.item * dishes.length, alignSelf: 'center' }}>
          <Animated.View style={[s.glow, { width: box.item, opacity: sel < 0 ? 0 : 1, transform: [{ translateX: Animated.multiply(slide, box.item) }] }]} />
          {dishes.map((id, k) => (
            <View key={k} style={[s.item, { width: box.item }]}>
              <Pop on={k === sel}><Dish recipe={BY_ID[id]} size={56} /></Pop>
              <T numberOfLines={2} style={[s.name, k === sel && { color: C.green, fontFamily: F.semi }]}>{BY_ID[id] ? name(BY_ID[id]) : ''}</T>
            </View>
          ))}
        </View>
      </Animated.View>
    </>
  );
}

function Pop({ on, children }: { on: boolean; children: React.ReactNode }) {
  const [v] = useState(() => new Animated.Value(on ? 1 : 0));
  useEffect(() => { Animated.spring(v, { toValue: on ? 1 : 0, useNativeDriver: true, speed: 24, bounciness: 10 }).start(); }, [on, v]);
  return <Animated.View style={{ transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.86, 1.08] }) }] }}>{children}</Animated.View>;
}

const s = StyleSheet.create({
  card: { position: 'absolute', backgroundColor: C.card, borderRadius: 22, borderCurve: 'continuous', padding: HOLD.pad, shadowColor: '#000', shadowOpacity: 0.28, shadowRadius: 22, shadowOffset: { width: 0, height: 12 }, elevation: 14 },
  tail: { position: 'absolute', width: 16, height: 16, borderRadius: 3, backgroundColor: C.card, transform: [{ rotate: '45deg' }] },
  hint: { fontFamily: F.medium, fontSize: 12, lineHeight: 18, color: C.sub, textAlign: 'center', marginBottom: 4 },
  glow: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 16, borderCurve: 'continuous', backgroundColor: C.tint, borderWidth: 2, borderColor: C.green },
  item: { height: 118, alignItems: 'center', paddingTop: 10, paddingHorizontal: 6, gap: 8 },
  name: { fontFamily: F.medium, fontSize: 12, lineHeight: 15, color: C.text, textAlign: 'center' },
});
