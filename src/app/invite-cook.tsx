import { useState } from 'react';
import { Switch, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { menuText, whatsapp } from '../lib/actions';
import { inviteLink, online } from '../lib/api';
import { useT } from '../lib/i18n';
import { todayIndex, useStore, type Cook } from '../lib/store';
import { createInvite } from '../lib/sync';
import { C, F } from '../theme';
import { Btn, Card, Chip, Field, Row, Screen, T, Wrap, goBack } from '../ui/kit';

export default function InviteCook() {
  const t = useT();
  const { cook, week, set } = useStore();
  const [c, setC] = useState<Cook>(cook ?? { name: '', lang: 'hi', phone: '', via: 'app', canReport: true });
  const [code, setCode] = useState('');
  const [qr, setQr] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const patch = (p: Partial<Cook>) => { setC({ ...c, ...p }); setCode(''); };
  const ok = !!c.name.trim() && c.phone.replace(/\D/g, '').length >= 10;
  const hi = c.lang === 'hi';
  const day = week[todayIndex()];

  /** Saves the cook and, when a server is set up, gets a join code. null = failed. */
  const prepare = async (): Promise<string | null> => {
    set({ cook: { ...c, name: c.name.trim() } });
    if (!online || c.via === 'whatsapp') return '';
    if (code) return code;
    setBusy(true);
    try {
      const k = await createInvite({ ...c, name: c.name.trim() });
      setCode(k); setError('');
      return k;
    } catch {
      setError('Could not create the invite code. Check the internet and try again.');
      return null;
    } finally { setBusy(false); }
  };
  const message = (k: string) => [
    hi ? `नमस्ते ${c.name.trim()}! आप हमारे घर के Aahar मेनू से जुड़ी हैं।` : `Hello ${c.name.trim()}! You are added to our Aahar menu.`,
    k ? (hi ? `आज का मेनू देखने और खाना बनने पर ✓ लगाने के लिए यह लिंक खोलें:\n${inviteLink(k)}` : `Open this link to see today's menu and mark each meal when it is cooked:\n${inviteLink(k)}`) : '',
    k ? (hi ? `(Aahar ऐप में भी यह कोड डाल सकती हैं: ${k})` : `(Or enter this code in the Aahar app: ${k})`) : '',
    day ? menuText(day, hi) : '',
  ].filter(Boolean).join('\n\n');

  return (
    <Screen back title={t('Add your cook')}
      footer={(
        <>
          <Btn title={busy ? '…' : 'Send invite link on WhatsApp'} disabled={!ok || busy} onPress={async () => { const k = await prepare(); if (k !== null) whatsapp(message(k), c.phone); }} />
          <Btn kind="link" title="Show a QR code instead" disabled={!ok || busy} onPress={async () => { const k = await prepare(); if (k !== null) setQr(true); }} />
        </>
      )}>
      <Field label="Her name" value={c.name} onChangeText={(name) => patch({ name })} />
      <Field label="Her mobile number" value={c.phone} onChangeText={(phone) => patch({ phone })} keyboardType="phone-pad" maxLength={15} />
      <T v="label">Her language</T>
      <Wrap>
        <Chip label="हिन्दी" on={c.lang === 'hi'} onPress={() => patch({ lang: 'hi' })} />
        <Chip label="English" on={c.lang === 'en'} onPress={() => patch({ lang: 'en' })} />
      </Wrap>
      <T v="label">How she gets the menu</T>
      <Wrap>
        <Chip label="In the Aahar app" on={c.via === 'app'} onPress={() => patch({ via: 'app' })} />
        <Chip label="On WhatsApp" on={c.via === 'whatsapp'} onPress={() => patch({ via: 'whatsapp' })} />
      </Wrap>
      <Row>
        <T style={{ flex: 1 }}>She can tell us what is finished</T>
        <Switch accessibilityLabel="She can tell us what is finished" value={c.canReport} onValueChange={(canReport) => patch({ canReport })} trackColor={{ true: C.green }} />
      </Row>
      {error ? <T style={{ color: C.nonveg }}>{error}</T> : null}
      {code ? (
        <Card style={{ alignItems: 'center' }}>
          <T v="label">Her invite link, valid 7 days</T>
          <T style={{ fontFamily: F.semi, color: C.green, textAlign: 'center' }}>{inviteLink(code)}</T>
          <T v="sub">Code: {code}</T>
        </Card>
      ) : null}
      {qr && (
        <Card style={{ alignItems: 'center' }}>
          <View style={{ padding: 8, backgroundColor: '#FFFFFF' }}>
            <QRCode value={code ? inviteLink(code) : message('').slice(0, 300)} size={180} />
          </View>
          <T v="sub">{code ? 'She scans this with her phone camera and the menu opens.' : 'Scanning shows the invite text.'}</T>
        </Card>
      )}
      {c.via === 'whatsapp' && <T v="sub">You forward the menu to her on WhatsApp each morning. She does not need the app.</T>}
      {!online && <T v="sub">This build has no server, so the cook&apos;s view runs on this phone only.</T>}
      {cook && <Btn kind="link" title="Remove cook" onPress={() => { set({ cook: null, finished: [] }); goBack(); }} />}
    </Screen>
  );
}
