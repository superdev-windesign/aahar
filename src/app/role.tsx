import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { online } from '../lib/api';
import { haptic } from '../lib/haptics';
import { useT } from '../lib/i18n';
import { useStore } from '../lib/store';
import { C, F, LIFT, R } from '../theme';
import { Badge, Icon, Press, Rise, Screen, T, type IconName } from '../ui/kit';

/** The first question after sign-in: is this phone a family's or a cook's? */
export default function Role() {
  const t = useT();
  const family = () => { haptic.select(); router.push('/diet'); };
  const cook = () => { haptic.select(); router.push(useStore.getState().cookToken || !online ? '/cook' : '/cook/join'); };
  return (
    <Screen back title={t('Who is using Aahar?')}>
      <Rise><T v="sub">{t('Pick one. You can add more families later.')}</T></Rise>
      <Rise i={1}>
        <Choice icon="family" title={t('I am a family')} hint={t('I plan the meals for my home, and share the menu with our cook.')}
          points={[t('Weekly menu for your family'), t('Shopping list'), t('Invite your cook')]} onPress={family} />
      </Rise>
      <Rise i={2}>
        <Choice icon="chef" title={t('I am a cook')} hint={t('A family invited me. I want to see today’s menu and recipes.')}
          points={[t('Today’s menu in Hindi'), t('Tick meals when cooked'), t('Cook for more than one home')]} onPress={cook} />
      </Rise>
    </Screen>
  );
}

function Choice({ icon, title, hint, points, onPress }: { icon: IconName; title: string; hint: string; points: string[]; onPress: () => void }) {
  return (
    <Press label={title} onPress={onPress} style={st.card}>
      <View style={st.top}>
        <Badge name={icon} size={52} />
        <View style={{ flex: 1, gap: 2 }}>
          <T style={{ fontFamily: F.head, fontSize: 20, lineHeight: 26 }}>{title}</T>
          <T v="sub" style={{ fontSize: 13, lineHeight: 18 }}>{hint}</T>
        </View>
        <Icon name="next" size={20} color={C.green} />
      </View>
      <View style={st.points}>
        {points.map((p) => (
          <View key={p} style={st.point}><Icon name="check" size={14} color={C.green} weight="bold" /><T style={{ fontSize: 14, flex: 1 }}>{p}</T></View>
        ))}
      </View>
    </Press>
  );
}

const st = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: R.xl, borderWidth: 1, borderColor: C.border, padding: 16, gap: 12, borderCurve: 'continuous', ...LIFT },
  top: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  points: { backgroundColor: C.ground, borderRadius: R.lg, padding: 12, gap: 6 },
  point: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
