import { ING } from '../data/ingredients';
import { useT } from '../lib/i18n';
import { missingFor } from '../lib/ration';
import { useStore } from '../lib/store';
import { C, F } from '../theme';
import { Icon, Row, T } from './kit';

/**
 * One line tying a meal to the Ration page: "All at home", or what still has to be bought.
 * Shown once the family has ticked anything on the Ration page; before that every item would look missing.
 */
export function Need({ meal, dark }: { meal: string[]; dark?: boolean }) {
  const t = useT();
  const { have, finished, lang } = useStore();
  if (!meal.length || !have.length) return null;
  const miss = missingFor(meal, have, finished);
  if (!miss.length) return <Row style={{ gap: 4 }}><Icon name="done" size={15} color={dark ? C.turmeric : C.green} weight="fill" /><T style={{ fontSize: 12, lineHeight: 16, color: dark ? '#FFFFFF' : C.green, fontFamily: F.semi }}>{t('All at home')}</T></Row>;
  const names = miss.map((i) => (lang === 'hi' ? ING[i].hi : ING[i].name).toLowerCase());
  return (
    <T style={{ fontSize: 12, lineHeight: 16, color: dark ? '#FFD98A' : C.nonveg, fontFamily: F.semi }}>
      {t('Buy')}: {names.slice(0, 3).join(', ')}{names.length > 3 ? ` +${names.length - 3}` : ''}
    </T>
  );
}
