import { router, useLocalSearchParams } from 'expo-router';
import { useT } from '../lib/i18n';
import { useStore } from '../lib/store';
import { Btn, Chip, Screen, T, Wrap, goBack } from '../ui/kit';
import { Steps, flip } from '../ui/setup';

const CUISINES = ['North Indian', 'Punjabi', 'Gujarati', 'Maharashtrian', 'South Indian', 'Bengali', 'Rajasthani', 'Indo-Chinese'];
const FAVOURITES = ['Paneer', 'Rajma', 'Bhindi', 'Aloo', 'Lauki', 'Palak', 'Chole', 'Fish'];

export default function Taste() {
  const t = useT();
  const edit = !!useLocalSearchParams().edit;
  const { prefs, setPrefs, generate } = useStore();
  const create = (manual: boolean) => {
    generate(manual);
    if (!manual) return router.push('/ready');
    useStore.getState().set({ onboarded: true });
    router.replace('/week');
  };
  return (
    <Screen back title={t('What do you like to eat?')}
      footer={edit ? <Btn title={t('Done')} onPress={goBack} /> : (
        <>
          <Btn title={t('Create my week')} onPress={() => create(false)} />
          <Btn kind="link" title={t('I will build it myself')} onPress={() => create(true)} />
        </>
      )}>
      {!edit && <Steps step={3} />}
      <T v="h2">{t('Cuisines at home')}</T>
      <Wrap>{CUISINES.map((c) => <Chip key={c} label={c} on={prefs.cuisines.includes(c)} onPress={() => setPrefs({ cuisines: flip(prefs.cuisines, c) })} />)}</Wrap>
      <T v="h2">{t('Family favourites')}</T>
      <Wrap>{FAVOURITES.map((c) => <Chip key={c} label={c} on={prefs.favourites.includes(c)} onPress={() => setPrefs({ favourites: flip(prefs.favourites, c) })} />)}</Wrap>
      <T v="h2">{t('Cooking time for one meal')}</T>
      <Wrap>
        {([[20, '20 min'], [30, '30 min'], [90, '45 min or more']] as const).map(([v, label]) => (
          <Chip key={v} label={label} on={prefs.maxTime === v} onPress={() => setPrefs({ maxTime: v })} />
        ))}
      </Wrap>
    </Screen>
  );
}
