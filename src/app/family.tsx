import { View } from 'react-native';
import { useT } from '../lib/i18n';
import { useStore } from '../lib/store';
import { F } from '../theme';
import { Card, Chip, IconBtn, Row, T, Wrap } from '../ui/kit';
import { SetupStep, flip } from '../ui/setup';

const PEOPLE = [['adults', 'Adults', '13 to 59 years'], ['kids', 'Children', '2 to 12 years'], ['seniors', 'Seniors', '60 years and above']] as const;
const FOCUS = ['Balanced eating', 'More protein', 'Weight control', 'Diabetes-friendly', 'Heart-friendly', 'Growing kids'];
const AVOID = ['Peanuts', 'Mushroom', 'Karela', 'Brinjal', 'Milk products', 'Gluten'];

export default function Family() {
  const t = useT();
  const { prefs, setPrefs } = useStore();
  const total = prefs.adults + prefs.kids + prefs.seniors;
  return (
    <SetupStep step={2} title="Who are we cooking for?" next="/taste">
      <Card>
        {PEOPLE.map(([key, label, sub]) => {
          const set = (n: number) => { if (n >= 0 && n <= 9 && total - prefs[key] + n > 0) setPrefs({ [key]: n }); };
          return (
            <Row key={key}>
              <View style={{ flex: 1 }}>
                <T>{t(label)}</T>
                <T v="sub">{sub}</T>
              </View>
              <IconBtn name="minus" label={`One less: ${label}`} onPress={() => set(prefs[key] - 1)} />
              <T style={{ fontFamily: F.semi, minWidth: 20, textAlign: 'center' }}>{prefs[key]}</T>
              <IconBtn name="plus" label={`One more: ${label}`} onPress={() => set(prefs[key] + 1)} />
            </Row>
          );
        })}
      </Card>
      <T v="sub">{total} people. Portions and the monthly ration use this.</T>
      <T v="h2">{t('Any health focus?')}</T>
      <Wrap>{FOCUS.map((f) => <Chip key={f} label={f} on={prefs.focus.includes(f)} onPress={() => setPrefs({ focus: flip(prefs.focus, f) })} />)}</Wrap>
      <T v="sub">A health focus changes which dishes are picked. It is not medical advice.</T>
      <T v="h2">{t('Never put these in the plan')}</T>
      <Wrap>{AVOID.map((a) => <Chip key={a} warn label={a} on={prefs.avoid.includes(a)} onPress={() => setPrefs({ avoid: flip(prefs.avoid, a) })} />)}</Wrap>
    </SetupStep>
  );
}
