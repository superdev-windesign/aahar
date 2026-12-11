import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Share, StyleSheet, Switch, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { menuText, whatsapp } from '../lib/actions';
import { inviteLink, online } from '../lib/api';
import { haptic } from '../lib/haptics';
import { useT } from '../lib/i18n';
import { todayIndex, useStore, type Cook } from '../lib/store';
import { createInvite } from '../lib/sync';
import { C, F, LIFT, ON_DARK, R } from '../theme';
import { toast } from '../ui/Toast';
import { Badge, Btn, Field, Hero, Icon, Press, Rise, Row, Screen, Section, Segment, T, Tag, goBack, type IconName } from '../ui/kit';

export default function InviteCook() {
  const t = useT();
  const { cook, week, set } = useStore();
  const [c, setC] = useState<Cook>(cook ?? { name: '', lang: 'hi', phone: '', via: 'app', canReport: true });
  const [code, setCode] = useState('');
  const [qr, setQr] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState<'' | 'link' | 'code'>('');
  const patch = (p: Partial<Cook>) => { setC({ ...c, ...p }); setCode(''); setQr(false); };
  const name = c.name.trim();
  const ok = !!name && c.phone.replace(/\D/g, '').length >= 10;
  const hi = c.lang === 'hi';
  const day = week[todayIndex()];
  const byLink = online && c.via === 'app';

  /** Saves the cook and, when a server is set up, gets a join code. null = failed. */
  const prepare = async (): Promise<string | null> => {
    set({ cook: { ...c, name } });
    if (!byLink) return '';
    if (code) return code;
    setBusy(true);
    try {
      const k = await createInvite({ ...c, name });
      setCode(k); setError(''); haptic.done();
      return k;
    } catch {
      setError('Could not create the invite. Check the internet and try again.');
      haptic.no();
      return null;
    } finally { setBusy(false); }
  };
  const message = (k: string) => [
    hi ? `नमस्ते ${name}! आप हमारे घर के Aahar मेनू से जुड़ी हैं।` : `Hello ${name}! You are added to our Aahar menu.`,
    k ? (hi ? `आज का मेनू देखने और खाना बनने पर ✓ लगाने के लिए यह लिंक खोलें:\n${inviteLink(k)}` : `Open this link to see today's menu and mark each meal when it is cooked:\n${inviteLink(k)}`) : '',
    k ? (hi ? `(Aahar ऐप में भी यह कोड डाल सकती हैं: ${k})` : `(Or enter this code in the Aahar app: ${k})`) : '',
    day ? menuText(day, hi) : '',
  ].filter(Boolean).join('\n\n');

  const copy = async (what: 'link' | 'code') => {
    await Clipboard.setStringAsync(what === 'link' ? inviteLink(code) : code);
    haptic.done(); setCopied(what);
    toast(what === 'link' ? 'Invite link copied' : 'Code copied', { tone: 'good' });
    setTimeout(() => setCopied((x) => (x === what ? '' : x)), 2000);
  };
  const sendWhatsApp = async () => { const k = await prepare(); if (k !== null) whatsapp(message(k), c.phone); };
  const shareAny = () => { haptic.tap(); Share.share({ message: message(code) }).catch(() => {}); };

  return (
    <Screen back title={t('Add your cook')}
      footer={code || !byLink
        ? <Btn title={busy ? '…' : byLink ? 'Send on WhatsApp' : 'Send today’s menu on WhatsApp'} disabled={!ok || busy} onPress={sendWhatsApp} />
        : <Btn title={busy ? 'Creating…' : 'Create invite link'} disabled={!ok || busy} onPress={prepare} />}>

      <Rise>
        <Hero style={{ gap: 12 }}>
          <Row style={{ gap: 12 }}>
            <View style={st.heroBadge}><Icon name="chef" size={26} color={C.text} weight="fill" /></View>
            <View style={{ flex: 1 }}>
              <T v="h2" style={{ color: ON_DARK.text, marginTop: 0 }}>{name ? `Invite ${name}` : 'Invite your cook'}</T>
              <T style={{ color: ON_DARK.sub, fontSize: 14, lineHeight: 20 }}>She sees today’s menu and ticks each meal when it is cooked.</T>
            </View>
          </Row>
          <Row style={{ gap: 8, flexWrap: 'wrap' }}>
            {(['No app needed', 'Hindi or English', 'Valid 7 days'] as const).map((x) => (
              <View key={x} style={st.heroPill}><Icon name="check" size={12} color={C.turmeric} weight="bold" /><T style={st.heroPillText}>{x}</T></View>
            ))}
          </Row>
        </Hero>
      </Rise>

      {code ? (
        <Rise i={1}>
          <View style={st.invite}>
            <Row style={{ gap: 10 }}>
              <Badge name="done" size={36} />
              <View style={{ flex: 1 }}>
                <T style={{ fontFamily: F.semi }}>Invite ready for {name}</T>
                <T v="sub" style={{ fontSize: 13 }}>Valid for 7 days. Opens once on her phone.</T>
              </View>
            </Row>

            <T v="label" style={st.kicker}>INVITE LINK</T>
            <View style={st.linkBox}>
              <Icon name="link" size={18} color={C.green} />
              <T numberOfLines={1} style={{ flex: 1, fontFamily: F.medium, fontSize: 14, color: C.text }}>{inviteLink(code).replace(/^https?:\/\//, '')}</T>
              <CopyBtn done={copied === 'link'} label="Copy link" onPress={() => copy('link')} />
            </View>

            <T v="label" style={st.kicker}>OR JOIN CODE</T>
            <View style={st.codeRow}>
              <View style={st.codeBoxes} accessible accessibilityLabel={`Join code ${code.split('').join(' ')}`}>
                {code.split('').map((ch, i) => <View key={i} style={st.codeCell}><T style={st.codeChar}>{ch}</T></View>)}
              </View>
              <CopyBtn done={copied === 'code'} label="Copy code" onPress={() => copy('code')} />
            </View>
            <T v="sub" style={{ fontSize: 12 }}>She can type this code in the Aahar app under “I am a cook”.</T>

            <View style={st.divider} />
            <Row style={{ gap: 8 }}>
              <Action icon="whatsapp" label="WhatsApp" tint="#1FA855" onPress={sendWhatsApp} />
              <Action icon="qr" label={qr ? 'Hide QR' : 'QR code'} onPress={() => { haptic.select(); setQr(!qr); }} />
              <Action icon="share" label="More" onPress={shareAny} />
            </Row>
            {qr && (
              <View style={st.qr}>
                <View style={{ padding: 10, backgroundColor: '#FFFFFF', borderRadius: R.md }}>
                  <QRCode value={inviteLink(code)} size={180} color={C.text} />
                </View>
                <T v="sub" style={{ textAlign: 'center', fontSize: 13 }}>She points her phone camera at this and the menu opens.</T>
              </View>
            )}
          </View>
        </Rise>
      ) : null}

      <Section title="About her" />
      <View style={st.panel}>
        <Field label="Her name" value={c.name} onChangeText={(n) => patch({ name: n })} />
        <Field label="Her mobile number" value={c.phone} onChangeText={(phone) => patch({ phone })} keyboardType="phone-pad" maxLength={15} />
        <T v="label">Her language</T>
        <Segment options={[['hi', 'हिन्दी'], ['en', 'English']]} value={c.lang} onChange={(lang) => patch({ lang })} />
      </View>

      <Section title="How she gets the menu" />
      <Option icon="link" on={c.via === 'app'} onPress={() => patch({ via: 'app' })}
        title="Invite link" tag="Best" hint="She opens one link and sees the menu every day. She can tick meals as cooked." />
      <Option icon="chat" on={c.via === 'whatsapp'} onPress={() => patch({ via: 'whatsapp' })}
        title="WhatsApp message only" hint="You forward today’s menu to her each morning. Nothing for her to open." />

      <View style={[st.panel, { flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
        <Badge name="shield" size={36} />
        <View style={{ flex: 1 }}>
          <T style={{ fontFamily: F.semi }}>She can tell us what is finished</T>
          <T v="sub" style={{ fontSize: 13 }}>Like “atta is over”. It goes to your ration list.</T>
        </View>
        <Switch accessibilityLabel="She can tell us what is finished" value={c.canReport} onValueChange={(canReport) => patch({ canReport })} trackColor={{ true: C.green }} />
      </View>

      {error ? <View style={st.error}><Icon name="warn" size={18} color={C.nonveg} /><T style={{ color: C.nonveg, flex: 1 }}>{error}</T></View> : null}
      {!ok && <T v="sub" style={{ textAlign: 'center' }}>Add her name and a 10-digit mobile number to continue.</T>}
      {!online && <T v="sub">This build has no server, so the cook&apos;s view runs on this phone only.</T>}
      {cook && <Btn kind="link" title="Remove cook" onPress={() => { set({ cook: null, finished: [] }); goBack(); }} />}
    </Screen>
  );
}

function CopyBtn({ done, label, onPress }: { done: boolean; label: string; onPress: () => void }) {
  return (
    <Press label={label} onPress={onPress} style={[st.copy, done && { backgroundColor: C.green }]}>
      <Icon name={done ? 'check' : 'copy'} size={16} color={done ? '#FFFFFF' : C.green} weight="bold" />
      <T style={{ fontFamily: F.semi, fontSize: 13, color: done ? '#FFFFFF' : C.green }}>{done ? 'Copied' : label}</T>
    </Press>
  );
}

function Action({ icon, label, onPress, tint = C.green }: { icon: IconName; label: string; onPress: () => void; tint?: string }) {
  return (
    <Press label={label} onPress={onPress} style={st.action}>
      <Icon name={icon} size={22} color={tint} weight="fill" />
      <T style={{ fontFamily: F.semi, fontSize: 13 }}>{label}</T>
    </Press>
  );
}

function Option({ icon, on, onPress, title, hint, tag }: { icon: IconName; on: boolean; onPress: () => void; title: string; hint: string; tag?: string }) {
  return (
    <Press role="radio" state={{ checked: on }} label={title} onPress={() => { if (!on) haptic.select(); onPress(); }} style={[st.option, on && st.optionOn]}>
      <Badge name={icon} size={40} color={on ? '#FFFFFF' : C.green} bg={on ? C.green : C.tint} />
      <View style={{ flex: 1, gap: 2 }}>
        <Row style={{ gap: 8 }}><T style={{ fontFamily: F.semi }}>{title}</T>{tag ? <Tag tone="gold" text={tag} /> : null}</Row>
        <T v="sub" style={{ fontSize: 13, lineHeight: 18 }}>{hint}</T>
      </View>
      <View style={[st.radio, on && { borderColor: C.green }]}>{on && <View style={st.radioDot} />}</View>
    </Press>
  );
}

const st = StyleSheet.create({
  heroBadge: { width: 52, height: 52, borderRadius: 26, backgroundColor: C.turmeric, alignItems: 'center', justifyContent: 'center' },
  heroPill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: R.pill, backgroundColor: 'rgba(255,255,255,0.10)' },
  heroPillText: { color: ON_DARK.text, fontSize: 12, lineHeight: 16, fontFamily: F.medium },
  invite: { backgroundColor: C.card, borderRadius: R.xl, borderWidth: 1.5, borderColor: C.green, padding: 16, gap: 10, borderCurve: 'continuous', ...LIFT },
  kicker: { fontSize: 11, letterSpacing: 1, color: C.sub, marginTop: 4 },
  linkBox: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.tint, borderRadius: R.lg, paddingLeft: 12, paddingRight: 6, paddingVertical: 6, borderCurve: 'continuous' },
  codeRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  codeBoxes: { flex: 1, flexDirection: 'row', gap: 5 },
  codeCell: { flex: 1, maxWidth: 40, height: 46, borderRadius: R.md, backgroundColor: C.ground, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' },
  codeChar: { fontFamily: F.head, fontSize: 22, lineHeight: 28, color: C.text },
  copy: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 40, paddingHorizontal: 12, borderRadius: R.pill, backgroundColor: C.card, borderWidth: 1, borderColor: C.green },
  divider: { height: 1, backgroundColor: C.border, marginVertical: 2 },
  action: { flex: 1, minHeight: 64, alignItems: 'center', justifyContent: 'center', gap: 4, borderRadius: R.lg, backgroundColor: C.ground, borderCurve: 'continuous' },
  qr: { alignItems: 'center', gap: 8, paddingTop: 4 },
  panel: { backgroundColor: C.card, borderRadius: R.xl, borderWidth: 1, borderColor: C.border, padding: 14, gap: 10, borderCurve: 'continuous' },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.card, borderRadius: R.xl, borderWidth: 1, borderColor: C.border, padding: 14, borderCurve: 'continuous' },
  optionOn: { borderColor: C.green, borderWidth: 2, backgroundColor: C.tint },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.chipBorder, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 11, height: 11, borderRadius: 6, backgroundColor: C.green },
  error: { flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: C.warnTint, borderRadius: R.lg, padding: 12 },
});
