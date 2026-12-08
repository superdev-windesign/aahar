import { router, useLocalSearchParams } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useT } from '../lib/i18n';
import { useStore } from '../lib/store';
import { C } from '../theme';
import { Btn, Rise, Row, Screen, T, goBack } from './kit';

/** Frame for the three setup steps. With ?edit=1 (from My home) it just saves and goes back. */
export function SetupStep({ step, title, next, children }: { step: 1 | 2; title: string; next: '/family' | '/taste'; children: ReactNode }) {
  const t = useT();
  const edit = !!useLocalSearchParams().edit;
  const generate = useStore((s) => s.generate);
  const skip = () => { generate(); router.push('/ready'); };
  return (
    <Screen back title={t(title)}
      footer={edit ? <Btn title={t('Done')} onPress={goBack} /> : (
        <>
          <Btn title={t('Next')} onPress={() => router.push(next)} />
          <Btn kind="link" title={t('Skip')} onPress={skip} />
        </>
      )}>
      {edit ? <T v="sub">Changes apply the next time you remake the week.</T> : <Steps step={step} />}
      <Rise style={{ gap: 12 }}>{children}</Rise>
    </Screen>
  );
}

export function Steps({ step }: { step: number }) {
  return (
    <View accessibilityLabel={`Step ${step} of 3`} style={{ gap: 6 }}>
      <T v="label" style={{ color: C.green }}>STEP {step} OF 3</T>
      <Row style={{ gap: 6 }}>
        {[1, 2, 3].map((i) => <View key={i} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i <= step ? C.green : C.border }} />)}
      </Row>
    </View>
  );
}

export const flip = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
