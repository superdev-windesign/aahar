// Writes server/dishes.json: dish id -> [English name, Hindi name, minutes], for the cook's web page.
// Run after changing recipes: npx tsx scripts/dish-names.ts
import { writeFileSync } from 'node:fs';
import { ALL_RECIPES } from '../src/data/recipes';

export const dishNames = () => Object.fromEntries(ALL_RECIPES.map((r) => [r.id, [r.name, r.hi, r.time]]));
if (process.argv[1]?.endsWith('dish-names.ts')) {
  writeFileSync(new URL('../server/dishes.json', import.meta.url), `${JSON.stringify(dishNames())}\n`);
  console.log('server/dishes.json written');
}
