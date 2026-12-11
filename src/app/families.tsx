import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BY_ID } from '../data/recipes';
import { haptic } from '../lib/haptics';
import { useT } from '../lib/i18n';
import { DEFAULT_PREFS, type Day, type Prefs } from '../lib/planner';
import { useStore, type Family } from '../lib/store';
import { createFamily, listFamilies, openFamily, renameFamily, type RemoteFamily } from '../lib/sync';
import { C, F, R } from '../theme';
import { toast } from '../ui/Toast';
import { Badge, Btn, Field, Icon, Press, Rise, Screen, Section, T, Tag } from '../ui/kit';

/** A new id for a family kept on this phone. */
const newFamilyId = () => `f${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
const people = (p?: Partial<Prefs> | null) => (p ? (p.adults ?? 0) + (p.kids ?? 0) + (p.seniors ?? 0) : 0);

/** Every family this person runs: switch between them, rename the open one, or add another. */
export default function Families() {
  const t = useT();
  const s = useStore();
  const [remote, setRemote] = useState<RemoteFamily[]>([]);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [name, setName] = useState(s.familyName);
  const [busy, setBusy] = useState(false);

  useEffect(() => { listFamilies().then(setRemote); }, []);
  // On the server but not yet on this phone (signed in on a new phone, say).
  const known = new Set([s.homeId, ...s.families.map((f) => f.homeId || f.snap?.homeId)].filter(Boolean));
  const onlyRemote = remote.filter((r) => !r.current && !known.has(r.homeId));

  const open = (f: Family) => { haptic.done(); s.switchFamily(f.id); toast(`${t('Opened')} ${f.name}`, { tone: 'good' }); router.replace(f.snap?.onboarded === false ? '/diet' : '/today'); };
  const openRemote = async (r: RemoteFamily) => {
    setBusy(true);
    try {
      const o = await openFamily(r.homeId);
      const p = (o.profile ?? {}) as NonNullable<Family['snap']>;
      p.custom?.forEach((c) => { BY_ID[c.id] = c; });
      const id = newFamilyId();
      const week = Array.isArray(o.week) && o.week.length === 7 ? (o.week as Day[]) : [];
      useStore.setState({ families: [...useStore.getState().families, {
        id, name: o.name, homeId: o.homeId,
        snap: { ...p, homeToken: o.token, homeId: o.homeId, prefs: { ...DEFAULT_PREFS, ...(o.prefs as Partial<Prefs>) }, week, weekStart: o.weekStart ?? '', onboarded: week.length === 7 },
      }] });
      useStore.getState().switchFamily(id);
      haptic.done();
      router.replace(week.length === 7 ? '/today' : '/diet');
    } catch { haptic.no(); toast('Could not open this family. Check the internet.', { tone: 'warn' }); }
    finally { setBusy(false); }
  };
  const add = async () => {
    const n = newName.trim();
    if (!n) return;
    setBusy(true);
    const r = await createFamily(n);
    setBusy(false);
    haptic.done();
    s.addFamily(n, r.token, r.homeId);
    router.replace('/diet');
  };

  return (
    <Screen back title={t('Your families')}>
      <Rise>
        <View style={st.current}>
          <Badge name="house" size={44} color="#FFFFFF" bg={C.green} />
          <View style={{ flex: 1, gap: 2 }}>
            <T v="label" style={{ fontSize: 11, letterSpacing: 1 }}>{t('OPEN NOW')}</T>
            <Field label={t('Family name')} value={name} onChangeText={setName} onBlur={() => { if (name.trim() && name.trim() !== s.familyName) renameFamily(name.trim()); }} placeholder="e.g. Sharma home" />
            <T v="sub" style={{ fontSize: 13 }}>{people(s.prefs)} {t('people')}{s.cook ? ` · ${t('Cook')}: ${s.cook.name}` : ''}</T>
          </View>
        </View>
      </Rise>

      {(s.families.length > 0 || onlyRemote.length > 0) && <Section title={t('Switch to')} />}
      {s.families.map((f, i) => (
        <Rise key={f.id} i={i + 1}>
          <Press label={`${t('Open')} ${f.name}`} onPress={() => open(f)} style={st.row}>
            <View style={st.avatar}><T style={st.initial}>{f.name.slice(0, 1).toUpperCase()}</T></View>
            <View style={{ flex: 1 }}>
              <T style={{ fontFamily: F.semi }}>{f.name}</T>
              <T v="sub" style={{ fontSize: 13 }}>
                {f.snap?.onboarded === false ? t('Setup not finished') : `${people(f.snap?.prefs)} ${t('people')}${f.snap?.cook ? ` · ${f.snap.cook.name}` : ''}`}
              </T>
            </View>
            <Icon name="next" size={18} color={C.sub} />
          </Press>
        </Rise>
      ))}
      {onlyRemote.map((r) => (
        <Press key={r.homeId} label={`${t('Open')} ${r.name}`} disabled={busy} onPress={() => openRemote(r)} style={st.row}>
          <View style={st.avatar}><T style={st.initial}>{r.name.slice(0, 1).toUpperCase()}</T></View>
          <View style={{ flex: 1 }}><T style={{ fontFamily: F.semi }}>{r.name}</T><T v="sub" style={{ fontSize: 13 }}>{t('Saved in your account')}</T></View>
          <Tag text={t('Download')} tone="good" />
        </Press>
      ))}

      <Section title={t('Add a family')} />
      {adding ? (
        <View style={st.addBox}>
          <T v="sub">{t('Like your parents’ home. It gets its own menu, cook and shopping list. The same setup steps follow.')}</T>
          <Field label={t('Family name')} value={newName} onChangeText={setNewName} placeholder="e.g. Mummy-Papa’s home" autoFocus />
          <Btn title={busy ? '…' : t('Create and set up')} disabled={!newName.trim() || busy} onPress={add} />
          <Btn kind="link" title={t('Cancel')} onPress={() => { setAdding(false); setNewName(''); }} />
        </View>
      ) : (
        <Press label={t('Add a family')} onPress={() => { haptic.select(); setAdding(true); }} style={st.addBtn}>
          <View style={[st.avatar, { backgroundColor: C.tint }]}><Icon name="plus" size={20} color={C.green} weight="bold" /></View>
          <View style={{ flex: 1 }}>
            <T style={{ fontFamily: F.semi, color: C.green }}>{t('Add a family')}</T>
            <T v="sub" style={{ fontSize: 13 }}>{t('Run meals for another home too')}</T>
          </View>
        </Press>
      )}
      {!s.googleEmail && <T v="sub" style={{ fontSize: 12 }}>{t('Sign in with Google to keep all your families when you change phones.')}</T>}
    </Screen>
  );
}

const st = StyleSheet.create({
  current: { flexDirection: 'row', gap: 12, backgroundColor: C.tint, borderRadius: R.xl, borderWidth: 2, borderColor: C.green, padding: 14, borderCurve: 'continuous' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.card, borderRadius: R.xl, borderWidth: 1, borderColor: C.border, padding: 12, borderCurve: 'continuous' },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.turmericTint, alignItems: 'center', justifyContent: 'center' },
  initial: { fontFamily: F.head, fontSize: 18, lineHeight: 24, color: C.turmericText },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: R.xl, borderWidth: 1.5, borderStyle: 'dashed', borderColor: C.green, padding: 12 },
  addBox: { backgroundColor: C.card, borderRadius: R.xl, borderWidth: 1, borderColor: C.border, padding: 14, gap: 10 },
});
