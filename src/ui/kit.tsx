import { router, usePathname } from 'expo-router';
import { useEffect, useState, type ReactNode, type RefObject } from 'react';
import { Animated, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type StyleProp, type TextInputProps, type TextStyle, type ViewStyle, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { useT } from '../lib/i18n';
import { haptic } from '../lib/haptics';
import * as P from 'phosphor-react-native';
import { C, F, LIFT, ON_DARK, R } from '../theme';

// Phosphor icons: one consistent, rounded family. Names here are what the app asks for.
const ICONS = {
  copy: P.Copy, link: P.LinkSimple, qr: P.QrCode, share: P.ShareNetwork, whatsapp: P.WhatsappLogo, phone: P.Phone, shield: P.ShieldCheck, chat: P.ChatCircleText,
  youtube: P.YoutubeLogo, send: P.NavigationArrow,
  back: P.CaretLeft, next: P.CaretRight, close: P.X, plus: P.Plus, minus: P.Minus, search: P.MagnifyingGlass,
  swap: P.ArrowsClockwise, check: P.Check, speak: P.SpeakerHigh, play: P.Play,
  today: P.House, week: P.CalendarBlank, feed: P.Compass, ration: P.ShoppingBag, home: P.UserCircle,
  party: P.Confetti, basket: P.Basket, pot: P.CookingPot, bell: P.Bell, clock: P.Clock, people: P.UsersThree,
  sparkle: P.Sparkle, bolt: P.Lightning, strong: P.Barbell, grain: P.Grains, star: P.Star, grab: P.HandGrabbing, point: P.HandPointing,
  veg: P.Carrot, egg: P.Egg, meat: P.Fire, pray: P.HandsPraying, leaf: P.Leaf, family: P.Users, warn: P.Warning,
  dairy: P.Drop, jar: P.Jar, spice: P.Pepper, dal: P.BowlFood, plate: P.ForkKnife, cart: P.ShoppingCart, chef: P.ChefHat,
  calendar: P.CalendarCheck, lang: P.Translate, fruit: P.OrangeSlice, nut: P.Acorn, pulse: P.Heartbeat, done: P.SealCheck, house: P.HouseLine,
};
export type IconName = keyof typeof ICONS;
export type IconWeight = 'regular' | 'bold' | 'fill' | 'duotone';
export function Icon({ name, size = 22, color = C.text, weight = 'regular' }: { name: IconName; size?: number; color?: string; weight?: IconWeight }) {
  const Glyph = ICONS[name];
  return <Glyph size={size} color={color} weight={weight} />;
}

/** An icon in a soft round badge, used where the app used to show an emoji. */
export function Badge({ name, size = 40, color = C.green, bg = C.tint }: { name: IconName; size?: number; color?: string; bg?: string }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={name} size={Math.round(size * 0.52)} color={color} weight="duotone" />
    </View>
  );
}

const DEVANAGARI = /[ऀ-ॿ]/;
const hasHindi = (c: ReactNode): boolean => (typeof c === 'string' ? DEVANAGARI.test(c) : Array.isArray(c) ? c.some(hasHindi) : false);

/** Text. Grows with the phone's font-size setting (up to 1.6x). Hindi gets taller lines so its marks above and below are not cut. */
export function T({ children, style, v = 'body', numberOfLines }: { children: ReactNode; style?: StyleProp<TextStyle>; v?: 'h1' | 'h2' | 'body' | 'sub' | 'label'; numberOfLines?: number }) {
  let fit: TextStyle | undefined;
  if (hasHindi(children)) {
    const f = StyleSheet.flatten([styles[v], style]) ?? {};
    const size = f.fontSize ?? 15;
    if (!f.lineHeight || f.lineHeight < size * 1.5) fit = { lineHeight: Math.ceil(size * 1.5) };
  }
  return <Text numberOfLines={numberOfLines} maxFontSizeMultiplier={1.6} style={[styles[v], style, fit]}>{children}</Text>;
}

/** Grey pulsing block shown while something loads. */
export function Skeleton({ w = '100%', h = 16, radius = R.sm, style }: { w?: ViewStyle['width']; h?: number; radius?: number; style?: StyleProp<ViewStyle> }) {
  const [o] = useState(() => new Animated.Value(0.5));
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(o, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(o, { toValue: 0.5, duration: 700, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [o]);
  return <Animated.View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[{ width: w, height: h, borderRadius: radius, backgroundColor: C.border, opacity: o }, style]} />;
}

/** Friendly empty state: a big emoji, a line, a hint and an optional button. */
export function Empty({ icon, title, hint, action, onAction }: { icon: IconName; title: string; hint?: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.empty}>
      <Badge name={icon} size={64} />
      <T style={{ fontFamily: F.semi, textAlign: 'center' }}>{title}</T>
      {hint ? <T v="sub" style={{ textAlign: 'center' }}>{hint}</T> : null}
      {action && onAction ? <View style={{ alignSelf: 'stretch', marginTop: 4 }}><Btn kind="outline" title={action} onPress={onAction} /></View> : null}
    </View>
  );
}

export function Mark({ nonVeg }: { nonVeg: boolean }) {
  const color = nonVeg ? C.nonveg : C.veg;
  return (
    <View accessibilityLabel={nonVeg ? 'Non-veg' : 'Veg'}>
      <Svg width={14} height={14} viewBox="0 0 16 16">
        <Rect x={1} y={1} width={14} height={14} rx={3} fill="#FFFFFF" stroke={color} strokeWidth={1.5} />
        {nonVeg ? <Path d="M8 4l4 7H4z" fill={color} /> : <Circle cx={8} cy={8} r={4} fill={color} />}
      </Svg>
    </View>
  );
}

const native = Platform.OS !== 'web';

/** Pressable that sinks slightly under the finger. */
export function Press({ children, onPress, style, disabled, label, role = 'button', state }: {
  children: ReactNode; onPress?: () => void; style?: StyleProp<ViewStyle>; disabled?: boolean; label?: string;
  role?: 'button' | 'checkbox' | 'tab' | 'link' | 'radio'; state?: { checked?: boolean; selected?: boolean };
}) {
  const [scale] = useState(() => new Animated.Value(1));
  const to = (v: number) => Animated.spring(scale, { toValue: v, useNativeDriver: native, speed: 40, bounciness: 6 }).start();
  // Sizing in the parent's layout (flex, width, margins) belongs on the outer touch area, or rows of these squash together.
  const { flex, flexGrow, flexShrink, flexBasis, width, minWidth, maxWidth, alignSelf, margin, marginTop, marginBottom, marginLeft, marginRight, marginHorizontal, marginVertical, ...inner } = StyleSheet.flatten(style) ?? {};
  // Fill the touch area only when the parent gives it a size; otherwise iOS can stretch it to the whole page.
  const grows = !!(flex || flexGrow || flexBasis || inner.height);
  const outer = { flex, flexGrow, flexShrink, flexBasis, width, minWidth, maxWidth, alignSelf, margin, marginTop, marginBottom, marginLeft, marginRight, marginHorizontal, marginVertical };
  return (
    <Pressable accessibilityRole={role} accessibilityLabel={label} accessibilityState={state} disabled={disabled} onPress={onPress}
      onPressIn={() => to(0.97)} onPressOut={() => to(1)} style={outer}>
      <Animated.View style={[inner, grows && { flexGrow: 1 }, { transform: [{ scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

/** Fades and lifts its content in when it first appears; `i` staggers a list. */
export function Rise({ children, i = 0, style }: { children: ReactNode; i?: number; style?: StyleProp<ViewStyle> }) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 320, delay: Math.min(i, 8) * 50, useNativeDriver: native }).start();
  }, [v, i]);
  return (
    <Animated.View style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }]}>
      {children}
    </Animated.View>
  );
}

/** A two- or three-way switch. Options are [value, label]. */
export function Segment<V extends string>({ options, value, onChange }: { options: [V, string][]; value: V; onChange: (v: V) => void }) {
  return (
    <View style={styles.segment}>
      {options.map(([v, label]) => {
        const on = v === value;
        return (
          <Press key={v} role="tab" state={{ selected: on }} onPress={() => { if (!on) { haptic.select(); onChange(v); } }} style={[styles.segBtn, on && styles.segOn]}>
            <Text numberOfLines={1} style={[styles.segText, on && { color: C.text }]}>{label}</Text>
          </Press>
        );
      })}
    </View>
  );
}

/** The dark green feature panel used at the top of a page. */
export function Hero({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.hero, style]}>{children}</View>;
}
/** A big number with a small label, for Hero panels. */
export function Stat({ value, label }: { value: ReactNode; label: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

/** A small rounded label. */
export function Tag({ text, tone = 'plain' }: { text: string; tone?: 'plain' | 'good' | 'warn' | 'gold' }) {
  const [bg, fg] = { plain: [C.ground, C.sub], good: [C.tint, C.green], warn: [C.warnTint, C.nonveg], gold: [C.turmericTint, C.turmericText] }[tone];
  return <View style={[styles.tag, { backgroundColor: bg }]}><Text style={[styles.tagText, { color: fg }]}>{text}</Text></View>;
}

/** A section heading with an optional count or action on the right. */
export function Section({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <View style={[styles.row, { justifyContent: 'space-between', marginTop: 8 }]}>
      <T v="h2" style={{ marginTop: 0, flex: 1 }}>{title}</T>
      {typeof right === 'string' || typeof right === 'number' ? <T v="sub">{right}</T> : right}
    </View>
  );
}

/** A progress ring, 0 to 1. */
export function Ring({ value, size = 64, stroke = 7, color = C.green, track = C.border, children }: { value: number; size?: number; stroke?: number; color?: string; track?: string; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const len = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={`${len} ${len}`} strokeDashoffset={len * (1 - Math.max(0, Math.min(1, value)))} />
      </Svg>
      {children}
    </View>
  );
}

/** `side` and `below` sit outside the pressable area, so buttons are never nested inside a button. */
export function Card({ children, onPress, style, label, side, below }: { children: ReactNode; onPress?: () => void; style?: StyleProp<ViewStyle>; label?: string; side?: ReactNode; below?: ReactNode }) {
  if (onPress && (side || below)) {
    return (
      <View style={[styles.card, style]}>
        <View style={styles.row}>
          <View style={{ flex: 1 }}><Press label={label} onPress={onPress} style={{ gap: 6 }}>{children}</Press></View>
          {side}
        </View>
        {below}
      </View>
    );
  }
  if (!onPress) return <View style={[styles.card, style]}>{children}</View>;
  return (
    <Press label={label} onPress={onPress} style={[styles.card, style]}>{children}</Press>
  );
}

export function Btn({ title, onPress, kind = 'primary', disabled }: { title: string; onPress: () => void; kind?: 'primary' | 'outline' | 'link'; disabled?: boolean }) {
  return (
    <Press disabled={disabled} onPress={onPress}
      style={[styles.btn, kind === 'primary' && { backgroundColor: C.green }, kind === 'outline' && styles.outline, kind === 'link' && { minHeight: 44, paddingVertical: 4 }, disabled && { opacity: 0.4 }]}>
      <Text maxFontSizeMultiplier={1.4} style={[styles.btnText, kind !== 'primary' && { color: C.green }, hasHindi(title) && { fontFamily: F.hiBold, lineHeight: 26 }]}>{title}</Text>
    </Press>
  );
}

export function Chip({ label, on, onPress, warn }: { label: string; on: boolean; onPress: () => void; warn?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} onPress={onPress}
      style={[styles.chip, on && { backgroundColor: warn ? C.warnTint : C.tint, borderColor: warn ? C.nonveg : C.green }]}>
      <Text maxFontSizeMultiplier={1.4} style={[styles.chipText, hasHindi(label) && { fontFamily: F.hi, lineHeight: 22 }]}>{label}</Text>
    </Pressable>
  );
}
export const Wrap = ({ children }: { children: ReactNode }) => <View style={styles.wrap}>{children}</View>;
export const Row = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[styles.row, style]}>{children}</View>;

export function IconBtn({ name, label, onPress, color }: { name: IconName; label: string; onPress: () => void; color?: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.iconBtn}>
      <Icon name={name} color={color} />
    </Pressable>
  );
}

export function Field(props: TextInputProps & { label: string }) {
  return (
    <View style={{ gap: 6 }}>
      <T v="label">{props.label}</T>
      <TextInput placeholderTextColor="#8A978E" accessibilityLabel={props.label} {...props} style={styles.input} />
    </View>
  );
}

const TABS: { path: '/today' | '/week' | '/feed' | '/ration' | '/home'; label: string; icon: IconName }[] = [
  { path: '/today', label: 'Today', icon: 'today' }, { path: '/week', label: 'Week', icon: 'week' },
  { path: '/feed', label: 'Feed', icon: 'feed' }, { path: '/ration', label: 'Ration', icon: 'ration' },
  { path: '/home', label: 'My home', icon: 'home' },
];
// Each page draws its own tab bar, so remember where the highlight was to slide it from there.
let lastTab = 0;

/** Floating dark tab bar; a light pill slides to the open tab. */
function TabBar() {
  const path = usePathname();
  const t = useT();
  const at = Math.max(0, TABS.findIndex((tab) => tab.path === path));
  const [w, setW] = useState(0);
  const [x] = useState(() => new Animated.Value(lastTab));
  useEffect(() => {
    Animated.spring(x, { toValue: at, useNativeDriver: true, friction: 9, tension: 80 }).start();
    lastTab = at;
  }, [at, x]);
  const slot = w / TABS.length;
  return (
    <View style={styles.tabWrap}>
      <View style={styles.tabs} onLayout={(e) => setW(e.nativeEvent.layout.width - 12)}>
        {w > 0 && <Animated.View style={[styles.tabPill, { width: slot, transform: [{ translateX: Animated.multiply(x, slot) }] }]} />}
        {TABS.map((tab, i) => {
          const on = i === at;
          return (
            <Pressable key={tab.path} accessibilityRole="tab" accessibilityLabel={t(tab.label)} accessibilityState={{ selected: on }}
              onPress={() => { if (!on) { haptic.select(); router.replace(tab.path); } }} style={styles.tab}>
              <Icon name={tab.icon} size={22} color={on ? C.text : '#A9BDAE'} weight={on ? 'fill' : 'regular'} />
              <Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={[styles.tabText, { color: on ? C.text : '#A9BDAE' }, on && { fontFamily: F.semi }]}>{t(tab.label)}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

/** `overlay` floats above the page (used for a dish being dragged); `scroll={false}` holds the page still. */
export function Screen({ children, title, kicker, back, tabs, footer, overlay, scroll = true, scrollRef, fill }: { children: ReactNode; title?: string; kicker?: string; back?: boolean; tabs?: boolean; footer?: ReactNode; overlay?: ReactNode; scroll?: boolean; scrollRef?: RefObject<ScrollViewInstance | null>; fill?: boolean }) {
  const t = useT();
  // `fill`: the page does not scroll as a whole; it fills the screen and scrolls its own parts.
  const Body = fill ? View : ScrollView;
  const body = fill ? { style: [styles.content, { flex: 1, paddingBottom: 0 }] } : { ref: scrollRef, scrollEnabled: scroll, contentContainerStyle: styles.content, keyboardShouldPersistTaps: 'handled' as const, keyboardDismissMode: 'on-drag' as const };
  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <Body {...body}>
        {back && <View style={{ marginLeft: -10 }}><IconBtn name="back" label={t('Back')} onPress={goBack} /></View>}
        {kicker ? <T v="label">{kicker}</T> : null}
        {title ? <T v="h1">{title}</T> : null}
        {children}
      </Body>
      {footer ? <View style={styles.footer}>{footer}</View> : null}
      {tabs ? <TabBar /> : null}
      {overlay}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.ground, width: '100%', maxWidth: 520, alignSelf: 'center' },
  content: { padding: 20, gap: 12 },
  footer: { paddingHorizontal: 20, paddingVertical: 8, gap: 6 },
  h1: { fontFamily: F.head, fontSize: 30, lineHeight: 38, color: C.text },
  h2: { fontFamily: F.headSemi, fontSize: 19, lineHeight: 26, color: C.text, marginTop: 4 },
  body: { fontFamily: F.body, fontSize: 15, lineHeight: 22, color: C.text },
  sub: { fontFamily: F.body, fontSize: 13, lineHeight: 19, color: C.sub },
  label: { fontFamily: F.semi, fontSize: 13, lineHeight: 19, color: C.sub },
  empty: { alignItems: 'center', gap: 6, paddingVertical: 24, paddingHorizontal: 16, backgroundColor: C.card, borderRadius: R.xl, borderWidth: 1, borderColor: C.border, borderStyle: 'dashed' },
  emptyIcon: { width: 64, height: 64, borderRadius: 32, backgroundColor: C.tint, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  card: { backgroundColor: C.card, borderColor: C.border, borderWidth: 1, borderRadius: R.lg, padding: 14, gap: 6 },
  btn: { minHeight: 54, paddingVertical: 8, borderRadius: R.lg, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  outline: { backgroundColor: C.card, borderWidth: 1, borderColor: C.chipBorder },
  btnText: { fontFamily: F.semi, fontSize: 16, color: '#FFFFFF' },
  chip: { minHeight: 44, paddingHorizontal: 14, borderRadius: 22, borderWidth: 1, borderColor: C.chipBorder, backgroundColor: C.card, justifyContent: 'center' },
  chipText: { fontFamily: F.medium, fontSize: 14, color: C.text },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  input: { minHeight: 48, borderRadius: R.md, borderWidth: 1, borderColor: C.chipBorder, backgroundColor: C.card, paddingHorizontal: 14, fontFamily: F.body, fontSize: 15, color: C.text },
  segment: { flexDirection: 'row', backgroundColor: C.border, borderRadius: R.md + 2, padding: 4 },
  segBtn: { flex: 1, minHeight: 44, borderRadius: R.md - 2, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  segOn: { backgroundColor: C.card, ...LIFT },
  segText: { fontFamily: F.semi, fontSize: 13, color: C.sub },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: C.text, borderRadius: R.xl, padding: 18 },
  statValue: { fontFamily: F.head, fontSize: 22, lineHeight: 28, color: ON_DARK.text },
  statLabel: { fontFamily: F.body, fontSize: 11, lineHeight: 14, color: ON_DARK.sub },
  tag: { alignSelf: 'flex-start', borderRadius: R.sm - 2, paddingHorizontal: 7, paddingVertical: 1 },
  tagText: { fontFamily: F.semi, fontSize: 11, lineHeight: 16 },
  tabWrap: { paddingHorizontal: 14, paddingTop: 6, paddingBottom: 4 },
  tabs: { flexDirection: 'row', padding: 6, borderRadius: 30, borderCurve: 'continuous', backgroundColor: C.text, ...LIFT, shadowOpacity: 0.22, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 10 },
  tabPill: { position: 'absolute', top: 6, bottom: 6, left: 6, borderRadius: 24, borderCurve: 'continuous', backgroundColor: '#FFFFFF' },
  tab: { flex: 1, minHeight: 54, alignItems: 'center', justifyContent: 'center', gap: 2 },
  tabText: { fontFamily: F.medium, fontSize: 11, lineHeight: 16 },
});
