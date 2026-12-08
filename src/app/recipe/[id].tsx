import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { ING } from '../../data/ingredients';
import { BY_ID, METHODS } from '../../data/recipes';
import { whatsapp } from '../../lib/actions';
import { useDishName, useT } from '../../lib/i18n';
import { recipeNutrition } from '../../lib/nutrition';
import { isNonVeg } from '../../lib/planner';
import { formatQty, portions } from '../../lib/ration';
import { useStore } from '../../lib/store';
import { F } from '../../theme';
import { Dish } from '../../ui/Dish';
import { photoOf } from '../../data/photos';
import { Btn, Card, IconBtn, Mark, Row, Screen, T } from '../../ui/kit';

export default function RecipeScreen() {
  const t = useT();
  const name = useDishName();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { prefs, links, cook, lang } = useStore();
  const [servings, setServings] = useState(() => Math.max(1, Math.round(portions(prefs))));
  const r = BY_ID[id];
  if (!r) return <Screen back title="Recipe not found"><T> </T></Screen>;
  const n = recipeNutrition(r);
  const video = links[r.id] || `https://www.youtube.com/results?search_query=${encodeURIComponent(`${r.name} recipe`)}`;
  const send = () => {
    const hi = cook ? cook.lang === 'hi' : lang === 'hi';
    const list = r.items.map(([i, q]) => `${hi ? ING[i].hi : ING[i].name}: ${formatQty(i, q * servings)}`).join('\n');
    whatsapp(`${hi ? r.hi : r.name} (${servings})\n${list}\n${video}`, cook?.phone);
  };

  const photo = photoOf(r.id);

  return (
    <Screen back footer={<Btn title={t('Send to cook')} onPress={send} />}>
      <View style={{ alignItems: 'center', gap: 4 }}>
        <Dish recipe={r} size={200} />
        {photo && (
          <Pressable accessibilityRole="link" onPress={() => Linking.openURL(photo.page)}>
            <T v="sub" style={{ fontSize: 11 }}>Photo: {photo.by}, {photo.licence}, Wikimedia Commons</T>
          </Pressable>
        )}
      </View>
      <Row><Mark nonVeg={isNonVeg(r)} /><T v="h1" style={{ flex: 1 }}>{name(r)}</T></Row>
      <T v="sub">{r.time} min · {r.cuisine}</T>
      {r.items.length > 0 ? (
        <>
          <Row style={{ gap: 6 }}>
            {([[n.kcal, 'kcal'], [n.p, 'g protein'], [n.c, 'g carbs'], [n.f, 'g fat'], [n.fib, 'g fibre']] as const).map(([v, label]) => (
              <Card key={label} style={{ flex: 1, padding: 8, alignItems: 'center', gap: 0 }}>
                <T style={{ fontFamily: F.semi }}>{Math.round(v)}</T>
                <T v="sub" style={{ fontSize: 11 }}>{label}</T>
              </Card>
            ))}
          </Row>
          <T v="sub">Per serving, approximate.</T>
          <Row>
            <T v="h2" style={{ flex: 1 }}>{t('Ingredients')}</T>
            <IconBtn name="minus" label="Fewer servings" onPress={() => setServings(Math.max(1, servings - 1))} />
            <T>{servings} {t('Servings')}</T>
            <IconBtn name="plus" label="More servings" onPress={() => setServings(Math.min(20, servings + 1))} />
          </Row>
          <Card>
            {r.items.map(([i, q]) => (
              <Row key={i} style={{ justifyContent: 'space-between' }}>
                <T>{lang === 'hi' ? ING[i].hi : ING[i].name}</T>
                <T v="label">{formatQty(i, q * servings)}</T>
              </Row>
            ))}
          </Card>
        </>
      ) : <T v="sub">Nutrition is not worked out for your own dishes yet.</T>}
      <Btn kind="outline" title={t('Watch the video')} onPress={() => Linking.openURL(video)} />
      {METHODS[r.method] && (
        <>
          <T v="h2">{t('Steps')}</T>
          {METHODS[r.method].map((s, i) => <T key={s}>{i + 1}. {s}</T>)}
          <T v="sub">Basic method. Full tested recipes are still to be written.</T>
        </>
      )}
      <Btn kind="link" title={t('Add to my week')} onPress={() => router.push({ pathname: '/week', params: { add: r.id } })} />
    </Screen>
  );
}
