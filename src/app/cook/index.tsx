import { router } from 'expo-router';
import { View } from 'react-native';
import { BY_ID } from '../../data/recipes';
import { SLOT_EN, SLOT_HI, SLOT_TIME } from '../../lib/actions';
import { useCookData } from '../../lib/cook';
import { longDate } from '../../lib/dates';
import { SLOTS } from '../../lib/planner';
import { C, F } from '../../theme';
import { Dish } from '../../ui/Dish';
import { Btn, Card, Chip, Row, Screen, T } from '../../ui/kit';
import { clock, REMIND_TIMES, setCookReminder } from '../../lib/remind';
import { useState } from 'react';
import { api } from '../../lib/api';
import { useStore } from '../../lib/store';

export default function CookHomes() {
  const { homes, name, hi, signedIn, error, loading, refresh } = useCookData();
  const dish = (id: string) => (hi ? BY_ID[id].hi : BY_ID[id].name);
  const [confirm, setConfirm] = useState(false);
  const [eraseError, setEraseError] = useState('');
  const remind = useStore((s) => s.cookRemind);
  const [remindError, setRemindError] = useState('');
  // Daily reminder on this phone; tapping the chosen time again turns it off.
  const pickRemind = (m: number) => {
    const next = remind === m ? -1 : m;
    setRemindError('');
    setCookReminder(next, hi).then((ok) => {
      if (ok) useStore.getState().set({ cookRemind: next });
      else setRemindError(hi ? 'फ़ोन की सेटिंग में सूचनाएँ चालू करें।' : 'Turn on notifications in phone settings.');
    }).catch(() => setRemindError(hi ? 'याद दिलाना सेट नहीं हुआ।' : 'Could not set the reminder.'));
  };
  // Removes her from every home and deletes her data on the server, then signs this phone out.
  const erase = () => {
    if (!confirm) return setConfirm(true);
    api('DELETE', '/cook/me', undefined, useStore.getState().cookToken)
      .then(() => { setCookReminder(-1, hi).catch(() => {}); useStore.getState().set({ cookToken: '', cookRemind: -1 }); router.dismissTo('/'); })
      .catch(() => setEraseError(hi ? 'नहीं हो पाया। इंटरनेट देखें।' : 'Could not erase. Check the internet.'));
  };

  return (
    <Screen back kicker={longDate(new Date(), hi)}
      footer={signedIn
        ? <Btn kind="link" title={hi ? 'एक और घर जोड़ें' : 'Add another home'} onPress={() => router.push('/cook/join')} />
        : <Btn kind="link" title={hi ? 'परिवार वाले हिस्से पर जाएं' : 'Go to the family side'} onPress={() => router.dismissTo('/')} />}>
      <T v="h1" style={{ fontFamily: hi ? F.hiBold : F.head, lineHeight: 38 }}>{hi ? 'नमस्ते' : 'Hello'}{name ? `, ${name}` : ''}</T>
      {signedIn && !loading && !error && (
        <T v="sub" style={{ fontFamily: F.hi }}>{hi ? `आज ${homes.length} घरों में खाना बनाना है` : `${homes.length} homes to cook in today`}</T>
      )}
      {loading && <T v="sub">{hi ? 'लोड हो रहा है…' : 'Loading…'}</T>}
      {error ? <><T v="sub" style={{ color: C.nonveg }}>{error}</T><Btn kind="outline" title={hi ? 'फिर कोशिश करें' : 'Try again'} onPress={refresh} /></> : null}
      {homes.map((h) => {
        const slots = SLOTS.filter((s) => h.menu?.[s].length);
        const allDone = slots.length > 0 && slots.every((s) => h.done[s]);
        return (
          <Card key={h.homeId} label={h.name} onPress={() => router.push({ pathname: '/cook/day', params: { homeId: h.homeId } })}
            style={allDone ? { backgroundColor: C.tint } : undefined}>
            <Row style={{ justifyContent: 'space-between' }}>
              <T style={{ fontFamily: F.hiBold, fontSize: 19, lineHeight: 28 }}>{h.name}</T>
              <T v="label" style={{ fontFamily: F.hi }}>{allDone ? (hi ? 'हो गया' : 'Done') : (hi ? 'बाकी' : 'Pending')}</T>
            </Row>
            {!slots.length && <T v="sub" style={{ fontFamily: F.hi }}>{hi ? 'आज का मेनू नहीं है' : 'No menu for today'}</T>}
            {slots.map((s) => (
              <Row key={s}>
                <Dish recipe={BY_ID[h.menu![s][0]]} size={44} />
                <View style={{ flex: 1 }}>
                  <T v="label" style={{ fontFamily: F.hi }}>{hi ? SLOT_HI[s] : SLOT_EN[s]} · {SLOT_TIME[s]}{h.done[s] ? ` · ${hi ? 'हो गया' : 'done'}` : ''}</T>
                  <T style={{ fontFamily: F.hi, lineHeight: 24 }}>{h.menu![s].map(dish).join(', ')}</T>
                </View>
              </Row>
            ))}
          </Card>
        );
      })}
      {signedIn && (
        <>
          <Card>
            <T v="label" style={{ fontFamily: F.hi }}>{hi ? 'रोज़ सुबह याद दिलाएँ' : 'Remind me every morning'}</T>
            <Row style={{ flexWrap: 'wrap' }}>
              {REMIND_TIMES.map((m) => <Chip key={m} label={clock(m)} on={remind === m} onPress={() => pickRemind(m)} />)}
            </Row>
            {remindError ? <T v="sub" style={{ color: C.nonveg }}>{remindError}</T> : null}
          </Card>
          <Btn kind="link" onPress={erase}
            title={confirm
              ? (hi ? 'पक्का? सब घरों से हट जाएँगी' : 'Sure? You leave every home')
              : (hi ? 'मेरा डेटा मिटाएँ' : 'Erase my data')} />
          {eraseError ? <T v="sub" style={{ color: C.nonveg }}>{eraseError}</T> : null}
        </>
      )}
    </Screen>
  );
}
