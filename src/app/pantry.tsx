import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { ING } from '../data/ingredients';
import { BY_ID } from '../data/recipes';
import { SLOT_EN } from '../lib/actions';
import { useDishName, useT } from '../lib/i18n';
import { cookFromHome, type Suggestion } from '../lib/pantry';
import { allowed, isNonVeg, SLOTS, type Slot } from '../lib/planner';
import { todayIndex, useStore } from '../lib/store';
import { C, F } from '../theme';
import { Dish } from '../ui/Dish';
import { Btn, Card, Chip, Mark, Row, Screen, T, Wrap, goBack } from '../ui/kit';

/** The meal coming up next, by the clock. */
const nextSlot = (): Slot => {
  const h = new Date().getHours();
  return h < 11 ? 'breakfast' : h < 16 ? 'lunch' : 'dinner';
};

/** "Cook from home": dishes the family can make from what it ticked on the Ration page. */
export default function Pantry() {
  const t = useT();
  const name = useDishName();
  const { have, finished, prefs, week, custom, lang, setMeal } = useStore();
  const [slot, setSlot] = useState<Slot>(nextSlot);
  const [picked, setPicked] = useState('');
  const day = todayIndex();
  const ing = (id: string) => (lang === 'hi' ? ING[id].hi : ING[id].name);
  const list = cookFromHome(have, finished, prefs, day, slot, { extra: custom });
  const ready = list.filter((s) => !s.missing.length).slice(0, 8);
  const oneShort = list.filter((s) => s.missing.length === 1).slice(0, 6);
  const atHome = have.filter((id) => ING[id] && !finished.includes(id)).length;

  const use = () => {
    // Same as Swap: keep today's sides; an empty lunch or dinner gets a roti alongside.
    const meal = week[day]?.[slot] ?? [];
    const sides = meal.length ? meal.slice(1) : slot !== 'breakfast' && allowed(BY_ID.phulka, prefs, day) ? ['phulka'] : [];
    setMeal(day, slot, [picked, ...sides]);
    goBack();
  };

  const card = (s: Suggestion) => (
    <Card key={s.recipe.id} label={name(s.recipe)} onPress={() => setPicked(s.recipe.id)}
      style={picked === s.recipe.id ? { borderColor: C.green, backgroundColor: C.tint } : undefined}>
      <Row>
        <Dish recipe={s.recipe} size={56} />
        <View style={{ flex: 1, gap: 2 }}>
          <Row style={{ gap: 6 }}>
            <Mark nonVeg={isNonVeg(s.recipe)} />
            <T style={{ fontFamily: F.semi, flex: 1 }}>{name(s.recipe)}</T>
            <T v="sub">{s.recipe.time} min</T>
          </Row>
          <T v="sub">{t('Uses')}: {s.uses.map(ing).join(', ')}</T>
          {s.missing.length > 0 && <T v="sub" style={{ color: C.turmericText }}>{t('Buy')}: {s.missing.map(ing).join(', ')}</T>}
        </View>
      </Row>
    </Card>
  );

  return (
    <Screen back title={t('Cook from home')} kicker={atHome ? `${atHome} ${t('items at home')}` : undefined}
      footer={picked && week[day]
        ? <Btn title={`${t('Cook this for')} ${t(SLOT_EN[slot]).toLowerCase()}`} onPress={use} />
        : undefined}>
      <Wrap>
        {SLOTS.map((s) => <Chip key={s} label={t(SLOT_EN[s])} on={slot === s} onPress={() => { setSlot(s); setPicked(''); }} />)}
      </Wrap>

      {!atHome ? (
        <Card>
          <T>{t('Tick what you already have at home on the Ration page, and dishes you can make will show here.')}</T>
          <Btn kind="outline" title={t('Open Ration')} onPress={() => router.push('/ration')} />
        </Card>
      ) : !ready.length && !oneShort.length ? (
        <Card>
          <T>{t('Nothing fits with what is at home. Tick more items on the Ration page.')}</T>
          <Btn kind="outline" title={t('Open Ration')} onPress={() => router.push('/ration')} />
        </Card>
      ) : null}

      {ready.length > 0 && <T v="h2">{t('Ready to cook')}</T>}
      {ready.map(card)}
      {oneShort.length > 0 && <T v="h2">{t('Buy one thing')}</T>}
      {oneShort.map(card)}

      {picked ? <Btn kind="link" title={t('See the recipe')} onPress={() => router.push(`/recipe/${picked}`)} /> : null}
      {atHome > 0 && <T v="sub">{t('Oil, ghee, sugar and seeds are taken as always at home. Dishes that use up vegetables and dairy come first.')}</T>}
    </Screen>
  );
}
