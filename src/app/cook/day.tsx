import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, View } from 'react-native';
import { ING } from '../../data/ingredients';
import { BY_ID } from '../../data/recipes';
import { SLOT_EN, SLOT_HI, speak } from '../../lib/actions';
import { useCookData } from '../../lib/cook';
import { SLOTS } from '../../lib/planner';
import { formatQty } from '../../lib/ration';
import { useStore } from '../../lib/store';
import { C, F } from '../../theme';
import { Dish } from '../../ui/Dish';
import { Btn, Card, Chip, Icon, IconBtn, Row, Screen, T, Wrap, goBack } from '../../ui/kit';

export default function CookDay() {
  const { homeId } = useLocalSearchParams<{ homeId: string }>();
  const { homes, hi, report } = useCookData();
  const links = useStore((s) => s.links);
  const [reporting, setReporting] = useState(false);
  const [error, setError] = useState('');
  const home = homes.find((h) => h.homeId === Number(homeId ?? 0));
  if (!home) return <Screen back><T v="sub">{hi ? 'लोड हो रहा है…' : 'Loading…'}</T></Screen>;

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
      {slots.map((s) => (
        <View key={s} style={{ gap: 8 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <T v="h2" style={{ fontFamily: F.hiBold }}>{hi ? SLOT_HI[s] : SLOT_EN[s]}</T>
            <Chip label={home.done[s] ? (hi ? 'हो गया ✓' : 'Done ✓') : (hi ? 'बन गया' : 'Mark done')} on={!!home.done[s]} onPress={() => send({ done: { [s]: !home.done[s] } })} />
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
          <Btn kind="outline" title={hi ? 'कोई सामान खत्म है?' : 'Is something finished?'} onPress={() => setReporting(!reporting)} />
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
