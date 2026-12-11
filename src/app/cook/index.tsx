import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { BY_ID } from '../../data/recipes';
import { nextSlot, SLOT_EN, SLOT_HI, SLOT_TIME } from '../../lib/actions';
import { useCookData } from '../../lib/cook';
import { longDate } from '../../lib/dates';
import { SLOTS } from '../../lib/planner';
import { C, F } from '../../theme';
import { Dish } from '../../ui/Dish';
import { Btn, Card, Chip, Field, Hero, Icon, Ring, Rise, Row, Screen, Skeleton, T } from '../../ui/kit';
import { clock, REMIND_TIMES, setCookReminder } from '../../lib/remind';
import { useState } from 'react';
import { api, ApiError, online } from '../../lib/api';
import { haptic } from '../../lib/haptics';
import { useStore } from '../../lib/store';
import { sendCookProfile } from '../../lib/sync';

export default function CookHomes() {
  const { homes: all_, name, hi, signedIn, error, loading, refresh } = useCookData();
  // A cook's own phone with no home joined yet: the lobby greets her and offers the code box.
  const familyPhone = useStore((s) => s.onboarded);
  const profile = useStore((s) => s.cookProfile);
  const waiting = !signedIn && !familyPhone && online;
  const homes = waiting ? [] : all_;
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
      {(waiting || (signedIn && !profile)) && <ProfileOrJoin hi={hi} waiting={waiting} serverName={name} onJoined={refresh} />}
      {!waiting && (() => {
        const all = homes.flatMap((h) => SLOTS.filter((sl) => h.menu?.[sl].length).map((sl) => !!h.done[sl]));
        const doneN = all.filter(Boolean).length;
        const nx = nextSlot();
        return (
          <Hero>
            <View style={{ flex: 1, gap: 4 }}>
              <T style={{ fontFamily: hi ? F.hiBold : F.head, fontSize: 26, lineHeight: 36, color: '#FFFFFF' }}>{hi ? 'नमस्ते' : 'Hello'}{(profile?.name || name) ? `, ${profile?.name || name}` : ''}</T>
              <T style={{ fontFamily: F.hi, color: '#C9DDCB', fontSize: 14, lineHeight: 20 }}>
                {homes.length > 1 ? (hi ? `आज ${homes.length} घरों में खाना` : `${homes.length} homes today`) : (hi ? 'आज का खाना तैयार है' : "Today's menu is ready")}
              </T>
              <View style={[st.nextPill, { flexDirection: 'row', alignItems: 'center', gap: 6 }]}><Icon name="clock" size={15} color={C.turmericText} weight="bold" /><T style={{ fontFamily: F.hi, color: C.turmericText, fontSize: 13, lineHeight: 20 }}>{hi ? 'अगला' : 'Next'}: {hi ? SLOT_HI[nx] : SLOT_EN[nx]} · {SLOT_TIME[nx]}</T></View>
            </View>
            <Ring value={all.length ? doneN / all.length : 0} size={78} stroke={8} color={C.turmeric} track="#33503D">
              <T style={{ fontFamily: F.head, fontSize: 18, lineHeight: 22, color: '#FFFFFF' }}>{doneN}/{all.length}</T>
              <T style={{ fontSize: 10, lineHeight: 12, color: '#C9DDCB', fontFamily: F.hi }}>{hi ? 'बना' : 'done'}</T>
            </Ring>
          </Hero>
        );
      })()}
      {loading && !homes.length && <View style={{ gap: 12 }}>{[0, 1].map((k) => (
        <Card key={k} style={{ gap: 12 }}>
          <Row><Skeleton w={44} h={44} radius={22} /><View style={{ flex: 1, gap: 6 }}><Skeleton w="60%" h={16} /><Skeleton w="35%" h={12} /></View></Row>
          <Row><Skeleton w={52} h={52} radius={26} /><View style={{ flex: 1, gap: 6 }}><Skeleton w="40%" h={12} /><Skeleton w="80%" h={16} /></View></Row>
        </Card>))}</View>}
      {error ? <><T v="sub" style={{ color: C.nonveg }}>{error}</T><Btn kind="outline" title={hi ? 'फिर कोशिश करें' : 'Try again'} onPress={refresh} /></> : null}
      {homes.map((h, hi_) => {
        const slots = SLOTS.filter((s) => h.menu?.[s].length);
        const allDone = slots.length > 0 && slots.every((s) => h.done[s]);
        const open = () => router.push({ pathname: '/cook/day', params: { homeId: h.homeId } });
        return (
          <Rise key={h.homeId} i={hi_}>
            <Card label={h.name} onPress={open} style={[{ padding: 0, overflow: 'hidden', gap: 0 }, allDone && { borderColor: C.green }]}>
              <Row style={[st.homeHead, allDone && { backgroundColor: C.tint }]}>
                <View style={st.avatar}><Icon name="house" size={22} color={C.green} weight="duotone" /></View>
                <View style={{ flex: 1 }}>
                  <T style={{ fontFamily: F.hiBold, fontSize: 19, lineHeight: 26 }}>{h.name}</T>
                  <T v="sub" style={{ fontFamily: F.hi }}>{hi ? `${Math.round(h.people)} लोग` : `${Math.round(h.people)} people`}</T>
                </View>
                <View style={[st.status, { backgroundColor: allDone ? C.green : C.turmericTint }]}>
                  <T style={{ fontFamily: F.semi, fontSize: 12, lineHeight: 16, color: allDone ? '#FFFFFF' : C.turmericText }}>{allDone ? (hi ? 'सब बन गया' : 'All done') : (hi ? 'बाकी है' : 'To cook')}</T>
                </View>
              </Row>
              {!slots.length && <T v="sub" style={{ fontFamily: F.hi, padding: 14 }}>{hi ? 'आज का मेनू नहीं है' : 'No menu for today'}</T>}
              {slots.map((s, k) => (
                <Row key={s} style={[st.meal, k > 0 && st.line]}>
                  <Dish recipe={BY_ID[h.menu![s][0]]} size={52} />
                  <View style={{ flex: 1 }}>
                    <T v="label" style={{ fontFamily: F.hi }}>{hi ? SLOT_HI[s] : SLOT_EN[s]} · {SLOT_TIME[s]}</T>
                    <T numberOfLines={2} style={[{ fontFamily: F.hi, fontSize: 16, lineHeight: 24 }, h.done[s] && { color: C.sub }]}>{h.menu![s].map(dish).join(', ')}</T>
                  </View>
                  <View style={[st.tick, h.done[s] && st.tickOn]}>{h.done[s] && <Icon name="check" size={16} color="#FFFFFF" />}</View>
                </Row>
              ))}
              <Row style={st.open}>
                <T style={{ flex: 1, fontFamily: hi ? F.hiBold : F.semi, color: C.green }}>{hi ? 'मेनू और तरीका देखें' : 'See menu and recipes'}</T>
                <Icon name="next" color={C.green} />
              </Row>
            </Card>
          </Rise>
        );
      })}
      {signedIn && (
        <>
          <Card>
            <Row style={{ gap: 8 }}><Icon name="bell" size={20} color={C.turmericText} weight="duotone" /><T style={{ fontFamily: hi ? F.hiBold : F.semi }}>{hi ? 'रोज़ सुबह याद दिलाएँ' : 'Remind me every morning'}</T></Row>
            <T v="sub" style={{ fontFamily: F.hi }}>{hi ? 'इस समय फ़ोन पर आज का मेनू आएगा।' : "Today's menu comes to your phone at this time."}</T>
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

/**
 * The cook's first stop in her lobby: her name and mobile number (saved on this phone, and on the
 * server once a family has joined her), then, while no family has joined her, the code box.
 */
function ProfileOrJoin({ hi, waiting, serverName, onJoined }: { hi: boolean; waiting: boolean; serverName: string; onJoined: () => void }) {
  const profile = useStore((s) => s.cookProfile);
  const [pName, setPName] = useState(profile?.name || serverName || '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const clean = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const phoneOk = phone.replace(/\D/g, '').length >= 10;

  const saveProfile = () => {
    useStore.getState().set({ cookProfile: { name: pName.trim(), phone: phone.replace(/\D/g, '') } });
    haptic.done();
    sendCookProfile();
  };
  const join = async () => {
    setBusy(true); setError('');
    try {
      const r = await api<{ token: string }>('POST', '/cook/join', { code: clean });
      useStore.getState().set({ cookToken: r.token });
      await sendCookProfile();
      haptic.done(); onJoined();
    } catch (e) {
      haptic.no();
      setError(e instanceof ApiError && e.status === 404 ? (hi ? 'यह कोड सही नहीं है या पुराना हो गया।' : 'This code is wrong or expired.') : (hi ? 'इंटरनेट देखें।' : 'Check the internet.'));
    } finally { setBusy(false); }
  };

  if (!profile) {
    return (
      <Rise>
        <View style={st.welcome}>
          <T style={{ fontFamily: hi ? F.hiBold : F.head, fontSize: 26, lineHeight: 36, color: '#FFFFFF' }}>{hi ? 'नमस्ते! 🙏' : 'Hello! 🙏'}</T>
          <T style={st.welcomeText}>{hi ? 'Aahar में आपका स्वागत है। पहले अपना नाम और मोबाइल नंबर बताइए, ताकि परिवार आपको पहचान सके।' : 'Welcome to Aahar. First tell us your name and mobile number, so the family knows it is you.'}</T>
        </View>
        <Card style={{ gap: 10, marginTop: 12 }}>
          <Field label={hi ? 'आपका नाम' : 'Your name'} value={pName} onChangeText={setPName} autoComplete="name" />
          <Field label={hi ? 'आपका मोबाइल नंबर' : 'Your mobile number'} value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={15} autoComplete="tel" />
          <T v="sub" style={{ fontSize: 12 }}>{hi ? 'यह नंबर सिर्फ़ उन परिवारों को दिखेगा जिनके लिए आप खाना बनाती हैं।' : 'Only the families you cook for see this number.'}</T>
          <Btn title={hi ? 'आगे बढ़ें' : 'Continue'} disabled={!pName.trim() || !phoneOk} onPress={saveProfile} />
        </Card>
      </Rise>
    );
  }
  if (!waiting) return null;
  return (
    <Rise>
      <View style={st.welcome}>
        <T style={{ fontFamily: hi ? F.hiBold : F.head, fontSize: 26, lineHeight: 36, color: '#FFFFFF' }}>{hi ? `नमस्ते, ${profile.name}!` : `Hello, ${profile.name}!`}</T>
        <T style={st.welcomeText}>{hi ? 'जिस परिवार के लिए आप खाना बनाती हैं, उनसे Aahar का लिंक माँगें। लिंक खोलते ही उनका आज का मेनू यहाँ दिखेगा।' : 'Ask the family you cook for to send their Aahar link. Open it and their menu for today shows here.'}</T>
      </View>
      <Card style={{ gap: 10, marginTop: 12 }}>
        <Row style={{ gap: 10 }}>
          <Icon name="link" size={20} color={C.green} />
          <T style={{ fontFamily: hi ? F.hiBold : F.semi, flex: 1 }}>{hi ? 'कोड मिला है? यहाँ डालें' : 'Got a code? Enter it here'}</T>
        </Row>
        <Field label={hi ? '6 अक्षर का कोड' : '6-letter code'} value={code} onChangeText={setCode} autoCapitalize="characters" autoCorrect={false} maxLength={8} />
        {error ? <T style={{ color: C.nonveg }}>{error}</T> : null}
        <Btn title={busy ? '…' : hi ? 'जुड़ें' : 'Join'} disabled={clean.length !== 6 || busy} onPress={join} />
      </Card>
      <Btn kind="link" title={hi ? 'नाम या नंबर बदलें' : 'Change name or number'} onPress={() => useStore.getState().set({ cookProfile: null })} />
    </Rise>
  );
}

const st = StyleSheet.create({
  welcome: { backgroundColor: C.text, borderRadius: 20, padding: 18, gap: 6 },
  welcomeText: { fontFamily: F.hi, color: '#C9DDCB', fontSize: 15, lineHeight: 24 },
  nextPill: { alignSelf: 'flex-start', backgroundColor: C.turmericTint, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 2, marginTop: 4 },
  homeHead: { gap: 12, padding: 14, backgroundColor: C.card, borderBottomWidth: 1, borderColor: C.border },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.tint, alignItems: 'center', justifyContent: 'center' },
  status: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 3 },
  meal: { gap: 12, paddingHorizontal: 14, paddingVertical: 10 },
  line: { borderTopWidth: 1, borderColor: C.border },
  tick: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: C.chipBorder, alignItems: 'center', justifyContent: 'center' },
  tickOn: { backgroundColor: C.green, borderColor: C.green },
  open: { paddingHorizontal: 14, paddingVertical: 12, backgroundColor: C.ground, borderTopWidth: 1, borderColor: C.border },
});
