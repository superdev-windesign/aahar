import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { ING } from '../data/ingredients';
import { whatsapp } from '../lib/actions';
import { MONTHS } from '../lib/dates';
import { useT } from '../lib/i18n';
import { AISLE_LABEL, ration, type RationItem } from '../lib/ration';
import { useStore } from '../lib/store';
import { clearFinished } from '../lib/sync';
import { C, F } from '../theme';
import { Btn, Card, Chip, Icon, Screen, T, Wrap } from '../ui/kit';

export default function Ration() {
  const t = useT();
  const { week, prefs, have, finished, lang, toggle } = useStore();
  const [view, setView] = useState<'month' | 'week'>('month');
  const items = ration(week, prefs, view);
  const aisles = [...new Set(items.map((i) => i.aisle))];
  const label = (id: string) => (lang === 'hi' ? ING[id].hi : ING[id].name);
  // Finished items stay on the list even if ticked, or if they belong to the other view.
  const ticked = (i: RationItem) => have.includes(i.id) && !finished.includes(i.id);
  const share = () => whatsapp(`${view === 'month' ? 'Monthly ration' : 'Fresh this week'}\n${items.filter((i) => !ticked(i)).map((i) => `${label(i.id)}: ${i.label}`).join('\n')}`);
  const press = (id: string) => {
    if (finished.includes(id)) { clearFinished(id).catch(() => {}); toggle('finished', id); if (have.includes(id)) toggle('have', id); }
    toggle('have', id);
  };

  return (
    <Screen tabs title={`${t('Ration')}: ${view === 'month' ? MONTHS[new Date().getMonth()] : t('Week')}`}
      kicker={`From your plan · ${prefs.adults} adults, ${prefs.kids} children${prefs.seniors ? `, ${prefs.seniors} seniors` : ''}`}
      footer={<Btn title={t('Share list on WhatsApp')} disabled={!items.length} onPress={share} />}>
      <Wrap>
        <Chip label={t('Whole month')} on={view === 'month'} onPress={() => setView('month')} />
        <Chip label={t('Fresh this week')} on={view === 'week'} onPress={() => setView('week')} />
      </Wrap>
      {finished.length > 0 && (
        <Card style={{ backgroundColor: C.turmericTint }}>
          <T style={{ color: C.turmericText }}>Cook says finished: {finished.map(label).join(', ')}. Tick an item once you have it.</T>
          {finished.map((id) => <Chip key={id} label={`Got ${label(id)}`} on={false} onPress={() => press(id)} />)}
        </Card>
      )}
      {!items.length && <T v="sub">Add dishes to your week to see the list.</T>}
      {aisles.map((aisle) => (
        <View key={aisle} style={{ gap: 6 }}>
          <T v="h2">{AISLE_LABEL[aisle]}</T>
          <Card>
            {items.filter((i) => i.aisle === aisle).map((i) => (
              <Pressable key={i.id} accessibilityRole="checkbox" accessibilityState={{ checked: ticked(i) }} onPress={() => press(i.id)}
                style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ width: 24, height: 24, borderRadius: 6, borderWidth: 1.5, borderColor: ticked(i) ? C.green : C.chipBorder, alignItems: 'center', justifyContent: 'center' }}>
                  {ticked(i) && <Icon name="check" size={18} color={C.green} />}
                </View>
                <T style={{ flex: 1, color: ticked(i) ? C.sub : C.text }}>{label(i.id)}{finished.includes(i.id) ? ' (finished)' : ''}</T>
                <T style={{ fontFamily: F.semi }}>{i.label}</T>
              </Pressable>
            ))}
          </Card>
        </View>
      ))}
      <T v="sub">{t('Tick what you already have at home.')}</T>
      <Btn kind="outline" title={t('What can I cook from home?')} onPress={() => router.push('/pantry')} />
    </Screen>
  );
}
