import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Share } from 'react-native';
import { FAITHS, OCCASIONS } from '../data/occasions';
import { iso, longDate, parseIso } from '../lib/dates';
import { useT } from '../lib/i18n';
import { useStore } from '../lib/store';
import { eraseHome } from '../lib/sync';
import { F } from '../theme';
import { Btn, Card, Chip, Icon, Row, Screen, T, Wrap } from '../ui/kit';
import { flip } from '../ui/setup';

const ROWS: [string, Href][] = [
  ['Food choices', '/diet?edit=1'], ['Family and health', '/family?edit=1'], ['Taste and time', '/taste?edit=1'],
  ['Language', '/language'], ['Health this week', '/health'],
];

export default function Home() {
  const t = useT();
  const { cook, faiths, set, reset } = useStore();
  const [note, setNote] = useState('');
  const [confirm, setConfirm] = useState(false);
  const next = OCCASIONS.find((o) => o.date >= iso(new Date()) && faiths.includes(o.faith));

  const download = async () => {
    // Plain data only; functions are dropped by JSON.
    try { await Share.share({ message: JSON.stringify(useStore.getState(), null, 2) }); }
    catch { setNote('Sharing is not available here. Try on your phone.'); }
  };

  return (
    <Screen tabs title={t('My home')}>
      <Card>
        <T style={{ fontFamily: F.semi }}>{cook ? cook.name : t('Add your cook')}</T>
        <T v="sub">{cook ? `${cook.via === 'app' ? 'Aahar app' : 'WhatsApp'} · ${cook.lang === 'hi' ? 'हिन्दी' : 'English'}` : 'No cook added yet.'}</T>
        <Btn kind="outline" title={cook ? t('Manage') : t('Add')} onPress={() => router.push('/invite-cook')} />
        <Btn kind="link" title="Open the cook's view" onPress={() => router.push('/cook')} />
      </Card>
      {ROWS.map(([label, href]) => (
        <Card key={label} onPress={() => router.push(href)}>
          <Row><T style={{ flex: 1 }}>{t(label)}</T><Icon name="next" /></Row>
        </Card>
      ))}
      <T v="h2">{t('Occasions I follow')}</T>
      <Wrap>{FAITHS.map((f) => <Chip key={f} label={f} on={faiths.includes(f)} onPress={() => set({ faiths: flip(faiths, f) })} />)}</Wrap>
      {next && (
        <Card onPress={() => router.push({ pathname: '/occasion', params: { id: next.id } })}>
          <T v="label">Next occasion</T>
          <T>{next.name} · {longDate(parseIso(next.date))}</T>
        </Card>
      )}
      <Btn kind="outline" title={t('Download my data')} onPress={download} />
      {note ? <T v="sub">{note}</T> : null}
      <Card>
        <T style={{ fontFamily: F.semi }}>Family plan</T>
        <T v="sub">Price not decided yet. Your cook&apos;s side is always free.</T>
      </Card>
      <Btn kind="link" title={confirm ? 'Tap again to erase everything' : 'Erase my data and start over'}
        onPress={() => { if (!confirm) return setConfirm(true); eraseHome().catch(() => {}).finally(() => { reset(); router.replace('/welcome'); }); }} />
    </Screen>
  );
}
