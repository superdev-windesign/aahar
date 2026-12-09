import { useState } from 'react';
import { useT } from '../lib/i18n';
import { useStore } from '../lib/store';
import { Card, Empty, Field, Icon, Row, Screen, T, goBack } from '../ui/kit';
import { C } from '../theme';

const LANGS = [
  ['en', 'English', 'English'], ['hi', 'हिन्दी', 'Hindi'], ['mr', 'मराठी', 'Marathi'], ['gu', 'ગુજરાતી', 'Gujarati'],
  ['bn', 'বাংলা', 'Bengali'], ['ta', 'தமிழ்', 'Tamil'], ['te', 'తెలుగు', 'Telugu'], ['kn', 'ಕನ್ನಡ', 'Kannada'],
  ['ml', 'മലയാളം', 'Malayalam'], ['pa', 'ਪੰਜਾਬੀ', 'Punjabi'], ['or', 'ଓଡ଼ିଆ', 'Odia'], ['ur', 'اردو', 'Urdu'],
];

export default function Language() {
  const t = useT();
  const { lang, set } = useStore();
  const [q, setQ] = useState('');
  return (
    <Screen back title={t('Language')}>
      <Field label="Search" value={q} onChangeText={setQ} placeholder="Search" />
      {!LANGS.some(([, own, en]) => (own + en).toLowerCase().includes(q.toLowerCase())) && <Empty icon="lang" title={`No language called "${q}"`} action="Clear search" onAction={() => setQ('')} />}
      {LANGS.filter(([, own, en]) => (own + en).toLowerCase().includes(q.toLowerCase())).map(([id, own, en]) => {
        const ready = id === 'en' || id === 'hi';
        return (
          <Card key={id} onPress={ready ? () => { set({ lang: id as 'en' | 'hi' }); goBack(); } : undefined} style={ready ? undefined : { opacity: 0.5 }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <T style={{ fontSize: 17 }}>{own}</T>
              {lang === id ? <Icon name="check" color={C.green} /> : <T v="sub">{ready ? en : 'Coming later'}</T>}
            </Row>
          </Card>
        );
      })}
    </Screen>
  );
}
