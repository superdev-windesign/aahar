import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { BY_ID } from '../data/recipes';
import { online } from '../lib/api';
import { googleReady, useGoogleSignIn } from '../lib/google';
import { useT } from '../lib/i18n';
import { useStore } from '../lib/store';
import { C } from '../theme';
import { Dish } from '../ui/Dish';
import { Btn, Card, Chip, Rise, Row, Screen, T } from '../ui/kit';

export default function Welcome() {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const next = () => router.push('/diet');
  const google = useGoogleSignIn((returning) => {
    if (returning && useStore.getState().onboarded) router.replace('/today');
    else next();
  });
  return (
    <Screen footer={<Btn kind="link" title={t('I am a cook and I have an invite')} onPress={() => router.push(useStore.getState().cookToken || !online ? '/cook' : '/cook/join')} />}>
      <Row style={{ justifyContent: 'space-between' }}>
        <T v="h2">Aahar</T>
        <Chip label={lang === 'hi' ? 'हिन्दी' : 'English'} on={false} onPress={() => router.push('/language')} />
      </Row>
      <Rise>
        <Row style={{ justifyContent: 'center', marginVertical: 12 }}>
          <View style={{ transform: [{ rotate: '-6deg' }], marginRight: -18 }}><Dish recipe={BY_ID.rajma} size={96} /></View>
          <View style={{ zIndex: 1 }}><Dish recipe={BY_ID.poha} size={132} /></View>
          <View style={{ transform: [{ rotate: '6deg' }], marginLeft: -18 }}><Dish recipe={BY_ID.phulka} size={96} /></View>
        </Row>
      </Rise>
      <Rise i={1}><T v="h1">{t('Aaj kya banau? Sorted for the week.')}</T></Rise>
      <Rise i={2}><T v="sub">{t('Your family sets its food choices once. Your cook sees the menu in her language.')}</T></Rise>
      <Rise i={3}>
        <Card style={{ gap: 10 }}>
          {([['📅', t('A full week of meals, made for your family')], ['🛒', t('Shopping list that fills in by itself')], ['👩‍🍳', t('Your cook gets the menu and recipes in Hindi')]] as const).map(([e, line]) => (
            <Row key={e}><View style={st.feat}><T style={{ fontSize: 18 }}>{e}</T></View><T style={{ flex: 1 }}>{line}</T></Row>
          ))}
        </Card>
      </Rise>
      <View style={{ gap: 10, marginTop: 8 }}>
        {googleReady && (
          <Btn title={google.busy ? '…' : t('Continue with Google')} disabled={!google.ready || google.busy} onPress={google.signIn} />
        )}
        <Btn kind={googleReady ? 'outline' : 'primary'} title={googleReady ? t('Continue without signing in') : t('Get started')} onPress={next} />
      </View>
      {google.error ? <T v="sub" style={{ color: C.nonveg }}>{google.error}</T> : null}
      <T v="sub">
        {googleReady
          ? t('Sign in with Google to keep your plan if you change phones.')
          : t('Your plan is saved on this phone. Google sign-in comes in the installed app.')}
      </T>
    </Screen>
  );
}

const st = StyleSheet.create({
  feat: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.tint, alignItems: 'center', justifyContent: 'center' },
});
