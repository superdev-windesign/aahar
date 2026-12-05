import { router } from 'expo-router';
import { View } from 'react-native';
import { BY_ID } from '../data/recipes';
import { useT } from '../lib/i18n';
import { useStore } from '../lib/store';
import { online } from '../lib/api';
import { Dish } from '../ui/Dish';
import { Btn, Chip, Row, Screen, T } from '../ui/kit';

export default function Welcome() {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const next = () => router.push('/diet');
  return (
    <Screen footer={<Btn kind="link" title={t('I am a cook and I have an invite')} onPress={() => router.push(useStore.getState().cookToken || !online ? '/cook' : '/cook/join')} />}>
      <Row style={{ justifyContent: 'space-between' }}>
        <T v="h2">Aahar</T>
        <Chip label={lang === 'hi' ? 'हिन्दी' : 'English'} on={false} onPress={() => router.push('/language')} />
      </Row>
      <Row style={{ justifyContent: 'center', marginVertical: 12 }}>
        <Dish recipe={BY_ID.rajma} size={96} />
        <Dish recipe={BY_ID.poha} size={120} />
        <Dish recipe={BY_ID.phulka} size={96} />
      </Row>
      <T v="h1">{t('Aaj kya banau? Sorted for the week.')}</T>
      <T v="sub">{t('Your family sets its food choices once. Your cook sees the menu in her language.')}</T>
      <View style={{ gap: 10, marginTop: 8 }}>
        <Btn title={t('Continue with phone number')} onPress={next} />
        <Btn kind="outline" title={t('Continue with Google')} onPress={next} />
        <Btn kind="outline" title={t('Continue with Apple')} onPress={next} />
      </View>
      <T v="sub">Preview build: sign-in is not connected yet. These buttons go straight to setup.</T>
    </Screen>
  );
}
