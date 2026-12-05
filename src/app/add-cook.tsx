import { router } from 'expo-router';
import { speak, menuText } from '../lib/actions';
import { useT } from '../lib/i18n';
import { todayIndex, useStore } from '../lib/store';
import { F } from '../theme';
import { Btn, Card, IconBtn, Row, Screen, T } from '../ui/kit';

export default function AddCook() {
  const t = useT();
  const { week, set } = useStore();
  const day = week[todayIndex()];
  const sample = day ? menuText(day, true) : 'आज का मेनू';
  const finish = (to: '/today' | '/invite-cook') => {
    set({ onboarded: true });
    router.dismissAll();
    router.replace('/today');
    if (to === '/invite-cook') router.push(to);
  };
  return (
    <Screen back kicker="One last step" title={t('Add your cook')}
      footer={(
        <>
          <Btn title={t('Add my cook')} onPress={() => finish('/invite-cook')} />
          <Btn kind="link" title={t('Skip for now')} onPress={() => finish('/today')} />
        </>
      )}>
      <T v="sub">This is what she sees every morning.</T>
      <Card>
        <Row style={{ alignItems: 'flex-start' }}>
          <T style={{ flex: 1, fontFamily: F.hi, lineHeight: 26 }}>{sample}</T>
          <IconBtn name="speak" label="Listen" onPress={() => speak(sample, true)} />
        </Row>
      </Card>
      <T>• No more daily calls about what to cook</T>
      <T>• She hears the menu in her own language</T>
      <T>• She tells you what is finished</T>
    </Screen>
  );
}
