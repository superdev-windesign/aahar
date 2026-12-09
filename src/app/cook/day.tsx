import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { ING } from '../../data/ingredients';
import { BY_ID } from '../../data/recipes';
import { SLOT_EN, SLOT_HI, SLOT_TIME, speak } from '../../lib/actions';
import { useCookData } from '../../lib/cook';
import { SLOTS } from '../../lib/planner';
import { formatQty } from '../../lib/ration';
import { haptic } from '../../lib/haptics';
import { useStore } from '../../lib/store';
import { C, F, R } from '../../theme';
import { Dish } from '../../ui/Dish';
import { Btn, Card, Chip, Icon, IconBtn, Press, Ring, Row, Screen, Skeleton, T, Wrap, goBack, Badge } from '../../ui/kit';

export default function CookDay() {
  const { homeId } = useLocalSearchParams<{ homeId: string }>();
  const { homes, hi, report } = useCookData();
  const links = useStore((s) => s.links);
  const [reporting, setReporting] = useState(false);
  const [error, setError] = useState('');
  const home = homes.find((h) => h.homeId === Number(homeId ?? 0));
  if (!home) return (
    <Screen back>
      <Skeleton w="70%" h={30} />
      <Skeleton h={110} radius={R.xl} />
      {[0, 1, 2].map((k) => <Card key={k} style={{ gap: 10 }}><Skeleton w="40%" h={14} /><Row><Skeleton w={64} h={64} radius={32} /><View style={{ flex: 1, gap: 6 }}><Skeleton w="70%" h={18} /><Skeleton w="45%" h={12} /></View></Row></Card>)}
    </Screen>
  );

  const slots = SLOTS.filter((s) => home.menu?.[s].length);
  const name = (id: string) => (hi ? BY_ID[id].hi : BY_ID[id].name);
  const qty = (id: string) => BY_ID[id].items.filter(([, q]) => q > 0)
    .map(([i, q]) => `${hi ? ING[i].hi : ING[i].name} ${formatQty(i, q * (home.portions ?? home.people))}`).join(', ');
  const pantry = [...new Set(slots.flatMap((s) => home.menu![s]).flatMap((id) => BY_ID[id].items.map(([i]) => i)))];
  const send = (change: Parameters<typeof report>[1]) =>
    report(home.homeId, change).then(() => setError('')).catch(() => setError(hi ? 'नहीं भेज पाए। इंटरनेट देखें।' : 'Could not send. Check the internet.'));
  const allDone = slots.every((s) => home.done[s]);

  return (
    <Screen back title={home.name} kicker={hi ? `${Math.round(home.people)} लोगों के लिए` : `For ${Math.round(home.people)} people`}
      footer={<Btn title={hi ? 'सब बन गया' : 'All done'} disabled={allDone} onPress={() => send({ done: Object.fromEntries(slots.map((s) => [s, true])) }).then(goBack)} />}>
      {error ? <T style={{ color: C.nonveg }}>{error}</T> : null}
      {slots.length > 0 && (() => {
        const n = slots.filter((x) => home.done[x]).length;
        return (
          <View style={st.progress}>
            <Ring value={n / slots.length} size={56} stroke={6}><T style={{ fontFamily: F.semi }}>{n}/{slots.length}</T></Ring>
            <View style={{ flex: 1 }}>
              <T style={{ fontFamily: hi ? F.hiBold : F.semi, fontSize: 16 }}>{allDone ? (hi ? 'आज का सब खाना बन गया' : 'All cooked for today') : (hi ? 'खाना बनने पर टिक करें' : 'Tick each meal when it is cooked')}</T>
              <T v="sub" style={{ fontFamily: F.hi }}>{hi ? 'परिवार को अपने आप पता चल जाएगा।' : 'The family sees it straight away.'}</T>
            </View>
          </View>
        );
      })()}
      {slots.map((s) => (
        <View key={s} style={{ gap: 8 }}>
          <Row style={{ justifyContent: 'space-between', marginTop: 6 }}>
            <Row style={{ gap: 8 }}>
              <T v="h2" style={{ fontFamily: F.hiBold, marginTop: 0 }}>{hi ? SLOT_HI[s] : SLOT_EN[s]}</T>
              <View style={st.time}><T style={{ fontSize: 12, lineHeight: 16, fontFamily: F.semi, color: C.sub }}>{SLOT_TIME[s]}</T></View>
            </Row>
            <Press role="checkbox" state={{ checked: !!home.done[s] }} onPress={() => { if (home.done[s]) haptic.tap(); else haptic.done(); send({ done: { [s]: !home.done[s] } }); }}
              style={[st.done, home.done[s] && st.doneOn]} label={hi ? 'बन गया' : 'Mark done'}>
              <Icon name="check" size={18} color={home.done[s] ? '#FFFFFF' : C.green} />
              <T style={{ fontFamily: hi ? F.hiBold : F.semi, color: home.done[s] ? '#FFFFFF' : C.green }}>{home.done[s] ? (hi ? 'बन गया' : 'Done') : (hi ? 'बन गया?' : 'Mark done')}</T>
            </Press>
          </Row>
          {home.menu![s].map((id) => (
            <Card key={id} label={name(id)} onPress={() => router.push({ pathname: '/cook/recipe', params: { homeId: String(home.homeId), id } })}
              below={
                <Row>
                  <IconBtn name="speak" label={hi ? 'सुनें' : 'Listen'} onPress={() => speak(`${name(id)}. ${qty(id)}`, hi)} />
                  <IconBtn name="play" label={hi ? 'वीडियो' : 'Video'} onPress={() => Linking.openURL(links[id] || `https://www.youtube.com/results?search_query=${encodeURIComponent(name(id))}`)} />
                  <View style={{ flex: 1 }} />
                  <Btn kind="link" title={hi ? 'बनाने का तरीका →' : 'How to make →'} onPress={() => router.push({ pathname: '/cook/recipe', params: { homeId: String(home.homeId), id } })} />
                </Row>
              }>
              <Row style={{ alignItems: 'flex-start' }}>
                <Dish recipe={BY_ID[id]} size={72} />
                <View style={{ flex: 1 }}>
                  <T style={{ fontFamily: F.hiBold, fontSize: 19, lineHeight: 28 }}>{name(id)}</T>
                  <T v="sub" style={{ fontFamily: F.hi, lineHeight: 22 }} numberOfLines={2}>{qty(id)}</T>
                </View>
                <Icon name="next" color={C.sub} />
              </Row>
            </Card>
          ))}
        </View>
      ))}
      {home.canReport && slots.length > 0 && (
        <>
          <Card onPress={() => setReporting(!reporting)} style={{ backgroundColor: C.turmericTint, borderColor: C.turmeric }}>
            <Row>
              <Badge name="basket" color={C.turmericText} bg="#FFFFFF" />
              <View style={{ flex: 1 }}>
                <T style={{ fontFamily: hi ? F.hiBold : F.semi, color: C.turmericText }}>{hi ? 'कोई सामान खत्म है?' : 'Is something finished?'}</T>
                <T v="sub" style={{ fontFamily: F.hi, color: C.turmericText }}>{hi ? 'टैप करके बताएँ, परिवार की खरीद सूची में जुड़ जाएगा।' : "Tap to tell the family. It goes on their buy list."}</T>
              </View>
              <Icon name={reporting ? 'close' : 'next'} color={C.turmericText} />
            </Row>
          </Card>
          {reporting && (
            <Wrap>
              {pantry.map((i) => (
                <Chip key={i} warn label={hi ? ING[i].hi : ING[i].name} on={home.finished.includes(i)}
                  onPress={() => send({ finished: home.finished.includes(i) ? home.finished.filter((x) => x !== i) : [...home.finished, i] })} />
              ))}
            </Wrap>
          )}
        </>
      )}
    </Screen>
  );
}

const st = StyleSheet.create({
  progress: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: C.card, borderRadius: R.xl, borderWidth: 1, borderColor: C.border, padding: 14 },
  time: { backgroundColor: C.card, borderRadius: 10, borderWidth: 1, borderColor: C.border, paddingHorizontal: 8 },
  done: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 40, paddingHorizontal: 14, borderRadius: R.xl, borderWidth: 1.5, borderColor: C.green, backgroundColor: C.card },
  doneOn: { backgroundColor: C.green },
});
