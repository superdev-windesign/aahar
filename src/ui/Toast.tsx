import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useT } from '../lib/i18n';
import { C, F, LIFT, R } from '../theme';
import { T } from './kit';

type Msg = { id: number; text: string; tone: 'good' | 'warn'; undo?: () => void };
let current: Msg | null = null;
let n = 0;
const subs = new Set<(m: Msg | null) => void>();
const emit = () => subs.forEach((f) => f(current));

/** Shows one short message at the bottom of the screen. Pass undo to add an Undo button. */
export function toast(text: string, opts: { undo?: () => void; tone?: 'good' | 'warn' } = {}) {
  current = { id: ++n, text, tone: opts.tone ?? 'good', undo: opts.undo };
  emit();
}
const hide = (id: number) => { if (current?.id === id) { current = null; emit(); } };

/** Mount once, in the root layout. */
export function Toaster() {
  const t = useT();
  const inset = useSafeAreaInsets();
  const [msg, setMsg] = useState<Msg | null>(null);
  const [y] = useState(() => new Animated.Value(120));
  useEffect(() => { subs.add(setMsg); return () => { subs.delete(setMsg); }; }, []);
  useEffect(() => {
    if (!msg) return;
    y.setValue(120);
    Animated.spring(y, { toValue: 0, useNativeDriver: true, friction: 8 }).start();
    const id = msg.id;
    const timer = setTimeout(() => {
      Animated.timing(y, { toValue: 140, duration: 200, useNativeDriver: true }).start(() => hide(id));
    }, msg.undo ? 5000 : 2800);
    return () => clearTimeout(timer);
  }, [msg, y]);
  if (!msg) return null;
  return (
    <View pointerEvents="box-none" style={[s.wrap, { bottom: inset.bottom + 96 }]}>
      <Animated.View accessibilityLiveRegion="polite" accessibilityRole="alert" style={[s.box, { transform: [{ translateY: y }] }]}>
        <View style={[s.dot, { backgroundColor: msg.tone === 'good' ? C.green : C.turmeric }]} />
        <T style={{ flex: 1, color: '#FFFFFF', fontSize: 14, lineHeight: 20 }}>{msg.text}</T>
        {msg.undo && (
          <Pressable accessibilityRole="button" onPress={() => { msg.undo!(); hide(msg.id); }} style={s.undo} hitSlop={6}>
            <T style={{ color: C.turmeric, fontFamily: F.semi }}>{t('Undo')}</T>
          </Pressable>
        )}
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
  box: { width: '100%', maxWidth: 488, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.text, borderRadius: R.lg, paddingLeft: 14, paddingRight: 6, minHeight: 52, ...LIFT },
  dot: { width: 8, height: 8, borderRadius: 4 },
  undo: { minHeight: 44, minWidth: 64, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center' },
});
