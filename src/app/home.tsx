import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, Share, StyleSheet, View } from 'react-native';
import { FAITHS, OCCASIONS } from '../data/occasions';
import { iso, longDate, parseIso } from '../lib/dates';
import { googleReady, useGoogleSignIn } from '../lib/google';
import { useT } from '../lib/i18n';
import { useStore } from '../lib/store';
import { eraseHome, signOut } from '../lib/sync';
import { C, F, ON_DARK, R } from '../theme';
import {Btn, Card, Chip, Hero, Icon, Row, Screen, T, Wrap } from '../ui/kit';
import { flip } from '../ui/setup';

const DIET: Record<string, string> = { veg: 'Vegetarian', egg: 'Eggetarian', nonveg: 'Non-veg', jain: 'Jain', vegan: 'Vegan', mixed: 'Mixed' };

export default function Home() {
  const t = useT();
  const { cook, faiths, googleEmail, set, reset, familyName, families } = useStore();
  const [note, setNote] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const google = useGoogleSignIn(() => setNote('Signed in. Your plan is saved to your Google account.'));
  const next = OCCASIONS.find((o) => o.date >= iso(new Date()) && faiths.includes(o.faith));

  const download = async () => {
    // Plain data only; functions are dropped by JSON.
    try { await Share.share({ message: JSON.stringify(useStore.getState(), null, 2) }); }
    catch { setNote('Sharing is not available here. Try on your phone.'); }
  };

  const { prefs, lang } = useStore();
  const people = [`${prefs.adults} ${t('adults')}`, prefs.kids ? `${prefs.kids} ${t('children')}` : '', prefs.seniors ? `${prefs.seniors} ${t('seniors')}` : ''].filter(Boolean).join(', ');
  const rows: [string, string, Href][] = [
    ['Food choices', `${t(DIET[prefs.diet] ?? prefs.diet)}${prefs.noOnion ? ` · ${t('No onion, no garlic')}` : ''}`, '/diet?edit=1'],
    ['Family and health', people, '/family?edit=1'],
    ['Taste and time', `${t('Up to')} ${prefs.maxTime} min`, '/taste?edit=1'],
    ['Language', lang === 'hi' ? 'हिन्दी' : 'English', '/language'],
    ['Health this week', prefs.focus.map(t).join(', ') || '—', '/health'],
  ];

  return (
    <Screen tabs title={t('My home')}>
      <Hero>
        <View style={st.avatar}><Icon name="home" size={26} color="#FFFFFF" /></View>
        <View style={{ flex: 1 }}>
          <T style={{ fontFamily: F.head, fontSize: 20, lineHeight: 26, color: '#FFFFFF' }}>{t(DIET[prefs.diet] ?? '')} {t('home')}</T>
          <T v="sub" style={{ color: ON_DARK.sub }}>{people}</T>
          <T v="sub" style={{ color: ON_DARK.sub }}>{googleEmail ? `✓ ${googleEmail}` : t('Saved on this phone only')}</T>
        </View>
      </Hero>

      <Card onPress={() => router.push('/families')} label={t('Your families')} side={<Icon name="next" color={C.sub} />}>
        <Row>
          <View style={[st.circle, { backgroundColor: C.turmericTint }]}><Icon name="family" color={C.turmericText} /></View>
          <View style={{ flex: 1 }}>
            <T style={{ fontFamily: F.semi }}>{familyName || t('My family')}</T>
            <T v="sub">{families.length ? `${families.length + 1} ${t('families')} · ${t('tap to switch')}` : t('Add another family, like your parents’ home')}</T>
          </View>
        </Row>
      </Card>

      <T v="label" style={st.section}>{t('Cook')}</T>
      <Card onPress={() => router.push('/invite-cook')} label={cook ? cook.name : t('Add your cook')}
        side={<Icon name="next" color={C.sub} />}>
        <Row>
          <View style={[st.circle, { backgroundColor: cook ? C.tint : C.ground }]}>
            {cook ? <T style={{ fontFamily: F.semi, color: C.green, fontSize: 18 }}>{cook.name.slice(0, 1).toUpperCase()}</T> : <Icon name="plus" color={C.green} />}
          </View>
          <View style={{ flex: 1 }}>
            <T style={{ fontFamily: F.semi }}>{cook ? cook.name : t('Add your cook')}</T>
            <T v="sub">{cook ? `${cook.via === 'app' ? 'Aahar app' : 'WhatsApp'} · ${cook.lang === 'hi' ? 'हिन्दी' : 'English'}${cook.linked === false ? ` · ${t('not joined yet')}` : ''}` : t('She gets the menu every day in her language.')}</T>
          </View>
        </Row>
      </Card>
      {cook && <Btn kind="link" title={t("Open the cook's view")} onPress={() => router.push('/cook')} />}

      <T v="label" style={st.section}>{t('Settings')}</T>
      <View style={st.group}>
        {rows.map(([label, sub, href], i) => (
          <Pressable key={label} accessibilityRole="button" accessibilityLabel={t(label)} onPress={() => router.push(href)}
            style={({ pressed }) => [st.item, i > 0 && st.line, pressed && { backgroundColor: C.ground }]}>
            <View style={{ flex: 1 }}>
              <T>{t(label)}</T>
              <T v="sub" numberOfLines={1}>{sub}</T>
            </View>
            <Icon name="next" color={C.sub} />
          </Pressable>
        ))}
      </View>

      <T v="label" style={st.section}>{t('Occasions I follow')}</T>
      <Wrap>{FAITHS.map((f) => <Chip key={f} label={f} on={faiths.includes(f)} onPress={() => set({ faiths: flip(faiths, f) })} />)}</Wrap>
      {next && (
        <Card onPress={() => router.push({ pathname: '/occasion', params: { id: next.id } })} style={{ backgroundColor: C.turmericTint, borderColor: C.turmeric }}>
          <Row>
            <View style={{ flex: 1 }}>
              <T v="label" style={{ color: C.turmericText }}>{t('Next occasion')}</T>
              <T style={{ fontFamily: F.semi, color: C.turmericText }}>{next.name} · {longDate(parseIso(next.date))}</T>
            </View>
            <Icon name="next" color={C.turmericText} />
          </Row>
        </Card>
      )}

      <T v="label" style={st.section}>{t('Account and data')}</T>
      {!googleEmail && googleReady && (
        <Card>
          <T style={{ fontFamily: F.semi }}>{t('Keep your plan safe')}</T>
          <T v="sub">{t('Sign in with Google to get your plan back on a new phone.')}</T>
          <Btn kind="outline" title={google.busy ? '…' : t('Continue with Google')} disabled={!google.ready || google.busy} onPress={google.signIn} />
          {google.error ? <T v="sub">{google.error}</T> : null}
        </Card>
      )}
      <View style={st.group}>
        <Pressable accessibilityRole="button" onPress={download} style={({ pressed }) => [st.item, pressed && { backgroundColor: C.ground }]}>
          <T style={{ flex: 1 }}>{t('Download my data')}</T><Icon name="next" color={C.sub} />
        </Pressable>
        {googleEmail ? (
          <Pressable accessibilityRole="button" style={({ pressed }) => [st.item, st.line, pressed && { backgroundColor: C.ground }]}
            onPress={() => { if (!signingOut) return setSigningOut(true); signOut().finally(() => router.replace('/welcome')); }}>
            <T style={{ flex: 1, color: C.green }}>{signingOut ? t('Tap again to sign out. Your plan stays in your Google account.') : t('Sign out')}</T>
          </Pressable>
        ) : null}
        <Pressable accessibilityRole="button" style={({ pressed }) => [st.item, st.line, pressed && { backgroundColor: C.warnTint }]}
          onPress={() => { if (!confirm) return setConfirm(true); eraseHome().catch(() => {}).finally(() => { reset(); router.replace('/welcome'); }); }}>
          <T style={{ flex: 1, color: C.nonveg }}>{confirm ? t('Tap again to erase everything') : t('Erase my data and start over')}</T>
        </Pressable>
      </View>
      {note ? <T v="sub">{note}</T> : null}
      <T v="sub" style={{ textAlign: 'center' }}>{t('Family plan: price not decided yet. Your cook\'s side is always free.')}</T>
    </Screen>
  );
}

const st = StyleSheet.create({
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' },
  circle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  section: { marginTop: 8, textTransform: 'uppercase', letterSpacing: 0.6, fontSize: 12 },
  group: { backgroundColor: C.card, borderRadius: R.lg, borderWidth: 1, borderColor: C.border, overflow: 'hidden' },
  item: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 8 },
  line: { borderTopWidth: 1, borderColor: C.border },
});
