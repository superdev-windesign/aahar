import { Pressable, Switch, Text, View } from 'react-native';
import { useT } from '../lib/i18n';
import { DAYS } from '../lib/dates';
import type { Diet } from '../lib/planner';
import { useStore } from '../lib/store';
import { C, F } from '../theme';
import { Card, Icon, Row, T, Wrap, Badge, type IconName } from '../ui/kit';
import { SetupStep } from '../ui/setup';

const DIETS: [Diet, string, string, IconName][] = [
  ['veg', 'Vegetarian', 'No egg, no meat', 'veg'], ['egg', 'Eggetarian', 'Veg plus egg', 'egg'], ['nonveg', 'Non-vegetarian', 'Egg, chicken, fish, meat', 'meat'],
  ['jain', 'Jain', 'No root vegetables', 'pray'], ['vegan', 'Vegan', 'No milk products', 'leaf'], ['mixed', 'Mixed family', 'Some veg, some non-veg', 'family'],
];

export default function DietStep() {
  const t = useT();
  const { prefs, setPrefs } = useStore();
  const showDays = ['egg', 'nonveg', 'mixed'].includes(prefs.diet);
  return (
    <SetupStep step={1} title="What does your family eat?" next="/family">
      <Wrap>
        {DIETS.map(([id, label, sub, emoji]) => (
          <Card key={id} label={label} onPress={() => setPrefs({ diet: id })} style={[{ width: '48%' }, prefs.diet === id && { borderColor: C.green, borderWidth: 2, backgroundColor: C.tint }]}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Badge name={emoji} size={40} color={prefs.diet === id ? '#FFFFFF' : C.green} bg={prefs.diet === id ? C.green : C.tint} />
              {prefs.diet === id && <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={14} color="#FFFFFF" /></View>}
            </Row>
            <T style={{ fontFamily: F.semi }}>{t(label)}</T>
            <T v="sub">{sub}</T>
          </Card>
        ))}
      </Wrap>
      {showDays && (
        <>
          <T v="h2">{t('Which days are non-veg?')}</T>
          <Row style={{ justifyContent: 'space-between' }}>
            {DAYS.map((day, i) => {
              const on = prefs.nonVegDays[i];
              return (
                <Pressable key={day} accessibilityRole="button" accessibilityLabel={`${day}, ${on ? 'non-veg' : 'veg'}`}
                  onPress={() => setPrefs({ nonVegDays: prefs.nonVegDays.map((v, j) => (j === i ? !v : v)) })}
                  style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? C.nonveg : C.tint }}>
                  <Text style={{ fontFamily: F.semi, color: on ? '#FFFFFF' : C.green }}>{day.slice(0, 2)}</Text>
                </Pressable>
              );
            })}
          </Row>
          <T v="sub">Tap a day to switch it. Green days stay fully vegetarian.</T>
        </>
      )}
      <Card>
        <Row>
          <View style={{ flex: 1 }}>
            <T>{t('No onion, no garlic')}</T>
            <T v="sub">For satvik or fasting days</T>
          </View>
          <Switch accessibilityLabel="No onion, no garlic" value={prefs.noOnion} onValueChange={(noOnion) => setPrefs({ noOnion })} trackColor={{ true: C.green }} />
        </Row>
      </Card>
    </SetupStep>
  );
}
