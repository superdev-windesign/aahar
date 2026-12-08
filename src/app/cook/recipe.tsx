import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { ING } from '../../data/ingredients';
import { BY_ID, METHODS, METHODS_HI } from '../../data/recipes';
import { speak } from '../../lib/actions';
import { useCookData } from '../../lib/cook';
import { formatQty } from '../../lib/ration';
import { useStore } from '../../lib/store';
import { C, F } from '../../theme';
import { Dish } from '../../ui/Dish';
import { Btn, Card, Icon, IconBtn, Press, Row, Screen, T } from '../../ui/kit';

/** A dish for the cook: big photo, what to take out and how much, and the steps one at a time, read aloud on request. */
export default function CookRecipe() {
  const { homeId, id } = useLocalSearchParams<{ homeId: string; id: string }>();
  const { homes, hi } = useCookData();
  const links = useStore((s) => s.links);
  const [step, setStep] = useState(0);
  const [got, setGot] = useState<string[]>([]);
  const r = BY_ID[id];
  const home = homes.find((h) => h.homeId === Number(homeId ?? 0));
  if (!r) return <Screen back><T v="sub">{hi ? 'यह डिश नहीं मिली।' : 'Dish not found.'}</T></Screen>;

  const people = home ? home.portions ?? home.people : 1;
  const name = hi ? r.hi : r.name;
  const ing = (i: string) => (hi ? ING[i].hi : ING[i].name);
  const steps = (hi ? METHODS_HI : METHODS)[r.method] ?? [];
  const done = step >= steps.length;
  const say = (text: string) => speak(text, hi);
  const font = hi ? F.hi : F.body;

  return (
    <Screen back
      footer={steps.length > 0 ? (
        done
          ? <Btn title={hi ? 'फिर से शुरू करें' : 'Start again'} kind="outline" onPress={() => setStep(0)} />
          : <Btn title={step === 0 ? (hi ? 'बनाना शुरू करें' : 'Start cooking') : (hi ? `अगला चरण (${step + 1}/${steps.length})` : `Next step (${step + 1}/${steps.length})`)}
              onPress={() => { const n = step + 1; setStep(n); if (steps[n]) say(steps[n]); }} />
      ) : undefined}>
      <View style={{ alignItems: 'center' }}><Dish recipe={r} size={190} /></View>
      <T style={{ fontFamily: hi ? F.hiBold : F.head, fontSize: 28, lineHeight: 38, textAlign: 'center' }}>{name}</T>
      <Row style={{ justifyContent: 'center', gap: 8 }}>
        <View style={s.pill}><T style={s.pillText}>⏱ {r.time} {hi ? 'मिनट' : 'min'}</T></View>
        <View style={s.pill}><T style={s.pillText}>👥 {Math.round(home?.people ?? people)} {hi ? 'लोग' : 'people'}</T></View>
      </Row>
      <Row style={{ justifyContent: 'center', gap: 10 }}>
        <Press onPress={() => say(`${name}. ${r.items.map(([i, q]) => `${ing(i)} ${formatQty(i, q * people)}`).join(', ')}`)} style={s.action} label={hi ? 'सुनें' : 'Listen'}>
          <Icon name="speak" color={C.green} /><T style={s.actionText}>{hi ? 'सुनें' : 'Listen'}</T>
        </Press>
        <Press onPress={() => Linking.openURL(links[r.id] || `https://www.youtube.com/results?search_query=${encodeURIComponent(`${r.name} recipe`)}`)} style={s.action} label={hi ? 'वीडियो' : 'Video'}>
          <Icon name="play" color={C.green} /><T style={s.actionText}>{hi ? 'वीडियो' : 'Video'}</T>
        </Press>
      </Row>

      <Row style={{ justifyContent: 'space-between', marginTop: 8 }}>
        <T v="h2" style={{ fontFamily: hi ? F.hiBold : F.headSemi, marginTop: 0 }}>{hi ? 'सामान' : 'What you need'}</T>
        <T v="sub">{got.length}/{r.items.length}</T>
      </Row>
      <T v="sub" style={{ fontFamily: font }}>{hi ? 'निकालते जाएँ और टिक करें।' : 'Tick each one as you take it out.'}</T>
      <Card style={{ paddingVertical: 2, gap: 0 }}>
        {r.items.map(([i, q], n) => {
          const on = got.includes(i);
          return (
            <Press key={i} role="checkbox" state={{ checked: on }} onPress={() => setGot(on ? got.filter((x) => x !== i) : [...got, i])}
              style={[s.row, n > 0 && s.line]}>
              <View style={[s.box, on && s.boxOn]}>{on && <Icon name="check" size={16} color="#FFFFFF" />}</View>
              <T style={[{ flex: 1, fontFamily: font, fontSize: 17, lineHeight: 26 }, on && { color: C.sub, textDecorationLine: 'line-through' }]}>{ing(i)}</T>
              <T style={{ fontFamily: F.semi, fontSize: 16 }}>{formatQty(i, q * people)}</T>
            </Press>
          );
        })}
      </Card>

      {steps.length > 0 && (
        <>
          <T v="h2" style={{ fontFamily: hi ? F.hiBold : F.headSemi }}>{hi ? 'कैसे बनाएँ' : 'How to make it'}</T>
          <View style={s.bar}><View style={[s.barFill, { width: `${(Math.min(step, steps.length) / steps.length) * 100}%` }]} /></View>
          {steps.map((text, i) => {
            const isDone = i < step, now = i === step;
            return (
              <Press key={text} onPress={() => setStep(isDone ? i : i + 1)} style={[s.step, now && s.stepNow, isDone && { opacity: 0.55 }]}
                label={`${hi ? 'चरण' : 'Step'} ${i + 1}`}>
                <View style={[s.num, (isDone || now) && { backgroundColor: C.green, borderColor: C.green }]}>
                  {isDone ? <Icon name="check" size={18} color="#FFFFFF" /> : <T style={{ fontFamily: F.semi, color: now ? '#FFFFFF' : C.sub }}>{i + 1}</T>}
                </View>
                <T style={{ flex: 1, fontFamily: now ? (hi ? F.hiBold : F.semi) : font, fontSize: now ? 19 : 16, lineHeight: now ? 28 : 24 }}>{text}</T>
                {now && <IconBtn name="speak" label={hi ? 'सुनें' : 'Listen'} color={C.green} onPress={() => say(text)} />}
              </Press>
            );
          })}
          {done && (
            <Card style={{ backgroundColor: C.tint, borderColor: C.green, alignItems: 'center' }}>
              <T style={{ fontSize: 30 }}>🎉</T>
              <T style={{ fontFamily: hi ? F.hiBold : F.semi, fontSize: 18 }}>{hi ? 'बन गया! बढ़िया।' : 'Done! Well cooked.'}</T>
            </Card>
          )}
          <T v="sub" style={{ fontFamily: font }}>{hi ? 'यह सामान्य तरीका है। घर के स्वाद के हिसाब से बदल सकते हैं।' : 'This is the basic method. Adjust to the family’s taste.'}</T>
        </>
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  pill: { backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.border, paddingHorizontal: 12, paddingVertical: 4 },
  pillText: { fontFamily: F.semi, fontSize: 13 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 16, borderRadius: 22, borderWidth: 1, borderColor: C.chipBorder, backgroundColor: C.card },
  actionText: { fontFamily: F.semi, color: C.green },
  row: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 12 },
  line: { borderTopWidth: 1, borderColor: C.border },
  box: { width: 28, height: 28, borderRadius: 8, borderWidth: 2, borderColor: C.chipBorder, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: C.green, borderColor: C.green },
  bar: { height: 8, borderRadius: 4, backgroundColor: C.border, overflow: 'hidden' },
  barFill: { height: 8, backgroundColor: C.green },
  step: { flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.border, padding: 14 },
  stepNow: { borderColor: C.green, borderWidth: 2, backgroundColor: C.tint },
  num: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: C.chipBorder, alignItems: 'center', justifyContent: 'center' },
});
