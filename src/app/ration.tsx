import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ING } from '../data/ingredients';
import { whatsapp } from '../lib/actions';
import { MONTHS , DAYS } from '../lib/dates';
import { useDishName, useT } from '../lib/i18n';
import { AISLE_LABEL, ration, usedIn, type RationItem } from '../lib/ration';
import { BY_ID } from '../data/recipes';
import { useStore } from '../lib/store';
import { clearFinished } from '../lib/sync';
import { C, F } from '../theme';
import { Btn, Card, Chip, Icon, Row, Screen, T, Wrap } from '../ui/kit';

export default function Ration() {
  const t = useT();
  const dish = useDishName();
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

  const toBuy = items.filter((i) => !ticked(i)).length;
  const done = items.length - toBuy;
  const [hideHave, setHideHave] = useState(false);

  return (
    <Screen tabs title={`${t('Ration')}: ${view === 'month' ? MONTHS[new Date().getMonth()] : t('Week')}`}
      kicker={`From your plan · ${prefs.adults} adults, ${prefs.kids} children${prefs.seniors ? `, ${prefs.seniors} seniors` : ''}`}
      footer={<Btn title={toBuy ? `${t('Share list on WhatsApp')} (${toBuy})` : t('Share list on WhatsApp')} disabled={!toBuy} onPress={share} />}>
      <View style={s.segment}>
        {(['month', 'week'] as const).map((v) => (
          <Pressable key={v} accessibilityRole="tab" accessibilityState={{ selected: view === v }} onPress={() => setView(v)}
            style={[s.segBtn, view === v && s.segOn]}>
            <T style={{ fontFamily: F.semi, fontSize: 14, color: view === v ? C.text : C.sub }}>{t(v === 'month' ? 'Whole month' : 'Fresh this week')}</T>
          </Pressable>
        ))}
      </View>

      {items.length > 0 && (
        <Card>
          <Row style={{ justifyContent: 'space-between' }}>
            <T style={{ fontFamily: F.semi }}>{toBuy ? `${toBuy} ${t('to buy')}` : t('Everything is at home')}</T>
            <T v="sub">{done}/{items.length} {t('at home')}</T>
          </Row>
          <View style={s.bar}><View style={[s.barFill, { width: `${(done / items.length) * 100}%` }]} /></View>
          <Row style={{ justifyContent: 'space-between' }}>
            <T v="sub" style={{ flex: 1 }}>{t('Tick what you already have at home.')}</T>
            {done > 0 && <Pressable accessibilityRole="button" onPress={() => setHideHave(!hideHave)} style={{ minHeight: 36, justifyContent: 'center' }}>
              <T style={{ color: C.green, fontFamily: F.semi, fontSize: 13 }}>{t(hideHave ? 'Show ticked' : 'Hide ticked')}</T>
            </Pressable>}
          </Row>
        </Card>
      )}

      {finished.length > 0 && (
        <Card style={{ backgroundColor: C.turmericTint, borderColor: C.turmeric }}>
          <T style={{ color: C.turmericText, fontFamily: F.semi }}>{t('Cook says these are finished')}</T>
          <T v="sub" style={{ color: C.turmericText }}>{t('Tap one when you have bought it.')}</T>
          <Wrap>{finished.map((id) => <Chip key={id} label={`✓ ${label(id)}`} on={false} onPress={() => press(id)} />)}</Wrap>
        </Card>
      )}

      {done > 0 && (
        <Card onPress={() => router.push('/pantry')} style={{ backgroundColor: C.tint, borderColor: C.green }}>
          <Row>
            <View style={{ flex: 1 }}>
              <T style={{ fontFamily: F.semi }}>{t('What can I cook from home?')}</T>
              <T v="sub">{t('Dishes from what you have in the kitchen')}</T>
            </View>
            <Icon name="next" color={C.green} />
          </Row>
        </Card>
      )}

      {!items.length && <T v="sub">Add dishes to your week to see the list.</T>}
      {aisles.map((aisle) => {
        const all = items.filter((i) => i.aisle === aisle);
        const got = all.filter(ticked).length;
        // Still to buy first; ticked ones sink to the bottom.
        const list = [...all.filter((i) => !ticked(i)), ...(hideHave ? [] : all.filter(ticked))];
        if (!list.length) return null;
        return (
          <View key={aisle} style={{ gap: 6 }}>
            <Row style={{ justifyContent: 'space-between', marginTop: 4 }}>
              <T v="h2" style={{ marginTop: 0 }}>{AISLE_LABEL[aisle]}</T>
              <T v="sub">{got}/{all.length}</T>
            </Row>
            <Card style={{ paddingVertical: 4, gap: 0 }}>
              {list.map((i, n) => {
                const on = ticked(i);
                const out = finished.includes(i.id);
                return (
                  <Pressable key={i.id} accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={() => press(i.id)}
                    style={({ pressed }) => [s.item, n > 0 && s.line, pressed && { opacity: 0.6 }]}>
                    <View style={[s.box, on && s.boxOn]}>{on && <Icon name="check" size={16} color="#FFFFFF" />}</View>
                    <View style={{ flex: 1 }}>
                      <T style={[{ color: on ? C.sub : C.text }, on && { textDecorationLine: 'line-through' }]}>{label(i.id)}</T>
                      {(() => {
                        const u = usedIn(week, i.id);
                        if (!u.length) return null;
                        const names = [...new Set(u.map((x) => dish(BY_ID[x.recipe])))];
                        return <T v="sub" numberOfLines={1} style={{ fontSize: 12, lineHeight: 16 }}>
                          {t('For')} {names.slice(0, 2).join(', ')}{names.length > 2 ? ` +${names.length - 2}` : ''} · {[...new Set(u.map((x) => DAYS[x.day].slice(0, 3)))].join(' ')}
                        </T>;
                      })()}
                    </View>
                    {out && <View style={s.out}><T style={{ fontSize: 11, lineHeight: 16, color: C.nonveg, fontFamily: F.semi }}>{t('finished')}</T></View>}
                    <T style={{ fontFamily: F.semi, color: on ? C.sub : C.text }}>{i.label}</T>
                  </Pressable>
                );
              })}
            </Card>
          </View>
        );
      })}
    </Screen>
  );
}

const s = StyleSheet.create({
  segment: { flexDirection: 'row', backgroundColor: C.border, borderRadius: 14, padding: 4 },
  segBtn: { flex: 1, minHeight: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: C.card, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  bar: { height: 8, borderRadius: 4, backgroundColor: C.border, overflow: 'hidden' },
  barFill: { height: 8, borderRadius: 4, backgroundColor: C.green },
  item: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12 },
  line: { borderTopWidth: 1, borderColor: C.border },
  box: { width: 24, height: 24, borderRadius: 7, borderWidth: 1.5, borderColor: C.chipBorder, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: C.green, borderColor: C.green },
  out: { backgroundColor: C.warnTint, borderRadius: 6, paddingHorizontal: 6 },
});
