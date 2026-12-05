import { useState } from 'react';
import { Switch } from 'react-native';
import { useT } from '../lib/i18n';
import { useStore } from '../lib/store';
import { C } from '../theme';
import { Btn, Chip, Field, Row, Screen, T, Wrap, goBack } from '../ui/kit';

export default function AddDish() {
  const t = useT();
  const { addCustom, set, links } = useStore();
  const [name, setName] = useState('');
  const [role, setRole] = useState<'breakfast' | 'main'>('main');
  const [nonVeg, setNonVeg] = useState(false);
  const [video, setVideo] = useState('');
  const badLink = !!video && !/^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//.test(video.trim());

  const save = () => {
    const id = `own-${Date.now()}`;
    // A non-veg own dish is tagged with a zero quantity of chicken so veg days exclude it.
    addCustom({ id, name: name.trim(), hi: name.trim(), role, time: 30, cuisine: 'home', kind: 'curry', base: '#C98F3A', method: 'custom', items: nonVeg ? [['chicken', 0]] : [] });
    if (video) set({ links: { ...links, [id]: video.trim() } });
    goBack();
  };

  return (
    <Screen back title={t('Add my own dish')} footer={<Btn title="Save dish" disabled={!name.trim() || badLink} onPress={save} />}>
      <Field label="Dish name" value={name} onChangeText={setName} maxLength={50} />
      <Wrap>
        <Chip label="Breakfast" on={role === 'breakfast'} onPress={() => setRole('breakfast')} />
        <Chip label="Lunch or dinner" on={role === 'main'} onPress={() => setRole('main')} />
      </Wrap>
      <Row>
        <T style={{ flex: 1 }}>Non-veg dish</T>
        <Switch accessibilityLabel="Non-veg dish" value={nonVeg} onValueChange={setNonVeg} trackColor={{ true: C.nonveg }} />
      </Row>
      <Field label="YouTube link (optional)" value={video} onChangeText={setVideo} autoCapitalize="none" keyboardType="url" />
      {badLink && <T v="sub" style={{ color: C.nonveg }}>Enter a youtube.com or youtu.be link.</T>}
      <T v="sub">It shows up under Swap. Nutrition and ration are not worked out for your own dishes yet.</T>
    </Screen>
  );
}
