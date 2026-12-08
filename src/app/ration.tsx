import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ING } from '../data/ingredients';
import { BY_ID } from '../data/recipes';
import { whatsapp } from '../lib/actions';
import { useDishName, useT } from '../lib/i18n';
import { AISLE_LABEL, ration, usedIn, type RationItem } from '../lib/ration';
import { useStore } from '../lib/store';
import { clearFinished } from '../lib/sync';
import { C, F } from '../theme';
import { Btn, Card, Icon, Press, Ring, Row, Screen, T } from '../ui/kit';

type Item = RationItem & { monthly: boolean };
const EMOJI: Record<string, string> = { finished: '⚠️', veg: '🥬', dairy: '🥛', meat: '🍗', grain: '🌾', dal: '🫘', oil: '🫙', spice: '🧂' };

/**
 * One shopping list, made from this week's menu and kept up to date by it.
 * Fresh food is for this week; dry goods (dal, atta, rice…) are a month's stock and say so.
 * Tap an item when you have it; it moves down to "At home". Items the cook reports finished come back to the top.
 */
export default function Ration() {
  const t = useT();
  const dish = useDishName();
  const { week, prefs, have, finished, lang, toggle, cook } = useStore();
  const [showHome, setShowHome] = useState(false);
  const [only, setOnly] = useState<'all' | 'fresh' | 'monthly'>('all');
  const items: Item[] = [
    ...ration(week, prefs, 'week').map((i) => ({ ...i, monthly: false })),
    ...ration(week, prefs, 'month').map((i) => ({ ...i, monthly: true })),
  ];
  const label = (id: string) => (lang === 'hi' ? ING[id].hi : ING[id].name);
  const atHome = (i: Item) => have.includes(i.id) && !finished.includes(i.id);
  const shown = items.filter((i) => only === 'all' || (only === 'monthly') === i.monthly);
  const buy = shown.filter((i) => !atHome(i));
  const home = shown.filter(atHome);
  const allHome = items.filter(atHome).length;
  // Cook's "finished" reports first, then by shop aisle.
  buy.sort((a, b) => +finished.includes(b.id) - +finished.includes(a.id) || a.aisle.localeCompare(b.aisle));

  const flip = (id: string) => {
    if (finished.includes(id)) {
      clearFinished(id).catch(() => {});
      toggle('finished', id);
      if (!have.includes(id)) toggle('have', id);
      return;
    }
    toggle('have', id);
  };
  const share = () => whatsapp(`${t('Shopping list')}\n${buy.map((i) => `• ${label(i.id)}: ${i.label}`).join('\n')}`, cook?.phone);

  const forWhat = (id: string) => {
    const names = [...new Set(usedIn(week, id).map((u) => dish(BY_ID[u.recipe])))];
    return names.length ? `${t('For')} ${names.slice(0, 2).join(', ')}${names.length > 2 ? ` +${names.length - 2}` : ''}` : '';
  };

  const row = (i: Item, n: number, done: boolean) => {
    const out = finished.includes(i.id);
    return (
      <Press key={i.id} role="checkbox" state={{ checked: done }} label={label(i.id)} onPress={() => flip(i.id)} style={[s.item, n > 0 && s.line]}>
        <View style={[s.box, done && s.boxOn]}>{done && <Icon name="check" size={16} color="#FFFFFF" />}</View>
        <View style={{ flex: 1 }}>
          <Row style={{ gap: 6 }}>
            <T style={[{ fontFamily: F.medium }, done && { color: C.sub }]}>{label(i.id)}</T>
            {out && <View style={[s.tag, { backgroundColor: C.warnTint }]}><T style={[s.tagText, { color: C.nonveg }]}>{t('Cook says finished')}</T></View>}
            {!out && i.monthly && !done && <View style={s.tag}><T style={s.tagText}>{t('monthly')}</T></View>}
          </Row>
          {!done && <T v="sub" numberOfLines={1} style={{ fontSize: 12, lineHeight: 16 }}>{forWhat(i.id)}</T>}
        </View>
        <T style={{ fontFamily: F.semi, color: done ? C.sub : C.text }}>{i.label}</T>
      </Press>
    );
  };

  return (
    <Screen tabs title={t('Shopping list')}
      footer={buy.length > 0 ? <Btn title={`${t('Send list on WhatsApp')} (${buy.length})`} onPress={share} /> : undefined}>
      {items.length > 0 && (
        <View style={s.hero}>
          <Ring value={allHome / items.length} size={76} stroke={8} color={C.turmeric} track="#33503D">
            <T style={{ fontFamily: F.head, fontSize: 18, lineHeight: 22, color: '#FFFFFF' }}>{Math.round((allHome / items.length) * 100)}%</T>
          </Ring>
          <View style={{ flex: 1, gap: 2 }}>
            <T style={{ fontFamily: F.head, fontSize: 22, lineHeight: 28, color: '#FFFFFF' }}>{items.length - allHome} {t('to buy')}</T>
            <T style={{ color: '#C9DDCB', fontSize: 13, lineHeight: 18 }}>{allHome} {t('of')} {items.length} {t('already at home')}</T>
            <T style={{ color: '#C9DDCB', fontSize: 12, lineHeight: 16 }}>✦ {t('Updates by itself from your menu')}</T>
          </View>
        </View>
      )}
      {items.length > 0 && (
        <View style={s.segment}>
          {(['all', 'fresh', 'monthly'] as const).map((k) => (
            <Press key={k} role="tab" state={{ selected: only === k }} onPress={() => setOnly(k)} style={[s.segBtn, only === k && s.segOn]}>
              <T style={{ fontFamily: F.semi, fontSize: 13, color: only === k ? C.text : C.sub }}>
                {t(k === 'all' ? 'All' : k === 'fresh' ? 'This week' : 'Monthly')} · {items.filter((i) => k === 'all' || (k === 'monthly') === i.monthly).filter((i) => !atHome(i)).length}
              </T>
            </Press>
          ))}
        </View>
      )}

      {!items.length ? (
        <Card>
          <T style={{ fontFamily: F.semi }}>{t('No menu yet')}</T>
          <T v="sub">{t('Make your week first, and the list will fill in.')}</T>
          <Btn kind="outline" title={t('Open Week')} onPress={() => router.replace('/week')} />
        </Card>
      ) : buy.length === 0 ? (
        <Card style={{ backgroundColor: C.tint, borderColor: C.green, alignItems: 'center' }}>
          <T style={{ fontSize: 28 }}>✓</T>
          <T style={{ fontFamily: F.semi }}>{t('You have everything for this week')}</T>
        </Card>
      ) : (
        <>
          <T v="sub">{t('Tap an item when you have it. It moves to At home.')}</T>
          {[...new Set(buy.map((i) => (finished.includes(i.id) ? 'finished' : i.aisle)))].map((g) => {
            const list = buy.filter((i) => (finished.includes(i.id) ? 'finished' : i.aisle) === g);
            return (
              <View key={g} style={{ gap: 4 }}>
                <Row style={{ justifyContent: 'space-between', marginTop: 6 }}>
                  <Row style={{ gap: 8 }}>
                    <View style={[s.emoji, g === 'finished' && { backgroundColor: C.warnTint }]}><T style={{ fontSize: 16 }}>{EMOJI[g] ?? '•'}</T></View>
                    <T style={{ fontFamily: F.semi }}>{g === 'finished' ? t('Finished at home') : t(AISLE_LABEL[g as keyof typeof AISLE_LABEL])}</T>
                    <T v="sub">{list.length}</T>
                  </Row>
                  {list.length > 1 && (
                    <Press onPress={() => list.forEach((i) => flip(i.id))} label={t('Got all')} style={s.gotAll}>
                      <T style={{ color: C.green, fontFamily: F.semi, fontSize: 12 }}>{t('Got all')}</T>
                    </Press>
                  )}
                </Row>
                <Card style={{ paddingVertical: 2, gap: 0 }}>{list.map((i, n) => row(i, n, false))}</Card>
              </View>
            );
          })}
        </>
      )}

      {home.length > 0 && (
        <>
          <Press onPress={() => setShowHome(!showHome)} style={s.homeHead} label={t('At home')}>
            <T style={{ flex: 1, fontFamily: F.semi }}>{t('At home')} · {home.length}</T>
            <T style={{ color: C.green, fontFamily: F.semi, fontSize: 13 }}>{showHome ? t('Hide') : t('Show')}</T>
          </Press>
          {showHome && <Card style={{ paddingVertical: 2, gap: 0 }}>{home.map((i, n) => row(i, n, true))}</Card>}
        </>
      )}

      {home.length > 0 && (
        <Btn kind="link" title={t('What can I cook from home?')} onPress={() => router.push('/pantry')} />
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  hero: { flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: C.text, borderRadius: 20, padding: 18 },
  segment: { flexDirection: 'row', backgroundColor: C.border, borderRadius: 14, padding: 4 },
  segBtn: { flex: 1, minHeight: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: C.card, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  emoji: { width: 32, height: 32, borderRadius: 10, backgroundColor: C.tint, alignItems: 'center', justifyContent: 'center' },
  gotAll: { paddingHorizontal: 10, minHeight: 32, borderRadius: 16, borderWidth: 1, borderColor: C.chipBorder, justifyContent: 'center' },
  item: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 },
  line: { borderTopWidth: 1, borderColor: C.border },
  box: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: C.chipBorder, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: C.green, borderColor: C.green },
  tag: { backgroundColor: C.ground, borderRadius: 6, paddingHorizontal: 6 },
  tagText: { fontSize: 11, lineHeight: 16, fontFamily: F.semi, color: C.sub },
  group: { marginTop: 4, fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  homeHead: { flexDirection: 'row', alignItems: 'center', minHeight: 48, paddingHorizontal: 14, borderRadius: 14, backgroundColor: C.card, borderWidth: 1, borderColor: C.border, marginTop: 8 },
});
