import { ING } from './ingredients';
import type { Recipe } from './recipes';

/**
 * Checks a recipe's steps against its ingredient list. The food rules (Jain, no onion, vegan, allergies)
 * only look at the list, so a step must never call for something the list leaves out.
 */
type Lang = 'en' | 'hi';
const WORDS: Record<string, Record<Lang, RegExp>> = {
  onion: { en: /\bonions?\b|\bgarlic\b/i, hi: /प्याज़|प्याज|लहसुन/ },
  root: { en: /\bonions?\b|\bgarlic\b|\bginger\b(?! powder)|\bpotato(es)?\b|\bcarrots?\b/i, hi: /प्याज|लहसुन|अदरक|आलू|गाजर/ },
  dairy: { en: /\bghee\b|\bbutter\b|\bcream\b(?!y)|\bcurd\b|\bpaneer\b|\bkhoya\b|(?<!coconut )\bmilk\b/i, hi: /घी|मक्खन|मलाई|क्रीम|दही|पनीर|खोया|(?<!नारियल का |नारियल |पतला |गाढ़ा )दूध/ },
  egg: { en: /\beggs?\b/i, hi: /अंडा(?!कार)|अंडे|अंडों/ },
  peanut: { en: /\bpeanuts?\b/i, hi: /मूंगफली|मूँगफली/ },
  mushroom: { en: /\bmushrooms?\b/i, hi: /मशरूम/ },
  brinjal: { en: /\bbrinjals?\b/i, hi: /बैंगन/ },
  gluten: { en: /\bmaida\b|\batta\b|\brava\b|\bsoy sauce\b/i, hi: /मैदा|गेहूं|रवा|सूजी|सोया सॉस/ },
};
/** "Serve with curd", "like cream" and the like name a food without putting it in the dish. */
const ASIDE: Record<Lang, RegExp> = {
  en: /\bserve\b[^.]*|like (thick )?cream|oiled onion half|no onion[^.]*|(bajra|jowar|makki) atta|\bbutter (chicken|naan)/gi,
  hi: /[^।]*परोसें|[^।]*परोसिए|[^।]*(मलाई|क्रीम) (जैस|की तरह)[^।]*|[^।]*प्याज़?[^।]* नहीं[^।]*|(बाजरे|बाजरा|ज्वार|मक्की|मक्के) का आटा/g,
};
const NAMED: Record<string, Record<Lang, RegExp>> = {
  toor: { en: /toor|dal\b/i, hi: /दाल/ }, moong: { en: /moong|dal\b/i, hi: /मूंग|मूँग|दाल/ }, masoor: { en: /masoor|dal\b/i, hi: /दाल/ },
  chanadal: { en: /chana dal|sattu|the dal\b/i, hi: /चना दाल|सत्तू|दाल/ }, urad: { en: /urad|dal\b/i, hi: /उड़द|दाल/ },
  sprouts: { en: /sprout/i, hi: /अंकुरित|मूंग|मूँग|मोठ/ }, lobia: { en: /lobia/i, hi: /लोबिया/ }, chana: { en: /chana|chickpea/i, hi: /चना|चने|छोले/ },
  idlibatter: { en: /batter/i, hi: /घोल|बैटर/ }, mustard: { en: /mustard leaves|mustard greens/i, hi: /सरसों/ }, coconut: { en: /coconut/i, hi: /नारियल/ },
  beans: { en: /beans/i, hi: /बीन्स|फली|फलियां|फलियाँ/ }, gur: { en: /gur|jaggery/i, hi: /गुड़/ }, til: { en: /til\b|sesame/i, hi: /तिल/ },
  oil: { en: /oil|fry/i, hi: /तेल|तल/ }, ghee: { en: /ghee|butter/i, hi: /घी|मक्खन/ }, fruit: { en: /fruit/i, hi: /फल/ }, mutton: { en: /mutton|keema/i, hi: /मटन|कीमा/ },
  bread: { en: /bread|pav|toast/i, hi: /ब्रेड|पाव|टोस्ट/ }, semiya: { en: /vermicelli/i, hi: /सेवई|सेवइ/ }, rice: { en: /rice/i, hi: /चावल/ }, curd: { en: /curd/i, hi: /दही/ },
  milk: { en: /milk|cream/i, hi: /दूध|मलाई|क्रीम/ }, egg: { en: /egg/i, hi: /अंड/ }, peas: { en: /peas/i, hi: /मटर/ }, atta: { en: /atta|dough/i, hi: /आटा|आटे/ },
  makki: { en: /makki/i, hi: /मक्क/ }, jowar: { en: /jowar/i, hi: /ज्वार/ }, pumpkin: { en: /pumpkin/i, hi: /कद्दू/ }, tomato: { en: /tomato/i, hi: /टमाटर/ },
  onion: { en: /onion/i, hi: /प्याज/ }, peanut: { en: /peanut/i, hi: /मूंगफली|मूँगफली/ }, bajra: { en: /bajra/i, hi: /बाजर/ }, brinjal: { en: /brinjal/i, hi: /बैंगन/ },
  karela: { en: /karela/i, hi: /करेल/ }, cashew: { en: /cashew|nuts/i, hi: /काजू|मेवे|मेवा/ }, soya: { en: /soya/i, hi: /सोया/ }, rava: { en: /rava/i, hi: /रवा|रवे|सूजी/ },
  noodles: { en: /noodles/i, hi: /नूडल/ }, spinach: { en: /spinach/i, hi: /पालक/ }, methi: { en: /methi/i, hi: /मेथी/ }, cucumber: { en: /cucumber/i, hi: /खीर/ },
  banana: { en: /banana/i, hi: /केल/ }, sabudana: { en: /sabudana/i, hi: /साबूदान/ }, maida: { en: /maida/i, hi: /मैद/ }, cauliflower: { en: /cauliflower|gobi/i, hi: /गोभी/ },
  cabbage: { en: /cabbage/i, hi: /पत्ता ?गोभी|पत्तागोभी/ }, soysauce: { en: /soy sauce/i, hi: /सोया सॉस/ }, poha: { en: /poha/i, hi: /पोह/ }, chicken: { en: /chicken/i, hi: /चिकन/ },
};

/** Foods that are never just a spoonful for the tempering, so they must be in the list by name. */
const STRICT: Record<string, Record<Lang, RegExp>> = {
  tomato: { en: /\btomato(es)?\b(?! ketchup)/i, hi: /टमाटर/ }, potato: { en: /\bpotato(es)?\b/i, hi: /आलू/ }, carrot: { en: /\bcarrots?\b/i, hi: /गाजर/ },
  peas: { en: /\bpeas\b/i, hi: /मटर/ }, beans: { en: /\b(french )?beans\b/i, hi: /बीन्स/ }, cauliflower: { en: /\bcauliflower\b/i, hi: /(?<!पत्ता|पत्ता )गोभी/ },
  capsicum: { en: /\bcapsicum\b/i, hi: /शिमला/ }, spinach: { en: /\bspinach\b/i, hi: /पालक/ }, paneer: { en: /\bpaneer\b/i, hi: /पनीर/ }, cucumber: { en: /\bcucumber\b/i, hi: /खीरा|खीरे/ },
  cashew: { en: /\bcashews?\b|\bnuts\b|\balmonds?\b|\bpistachios?\b/i, hi: /काजू|मेवे|मेवा|बादाम|पिस्ता/ }, coconut: { en: /\bcoconut\b/i, hi: /नारियल/ }, curd: { en: /\bcurd\b/i, hi: /दही/ },
  besan: { en: /\bbesan\b/i, hi: /बेसन/ }, rava: { en: /\brava\b/i, hi: /रवा|रवे|सूजी/ }, soysauce: { en: /\bsoy sauce\b/i, hi: /सोया सॉस/ }, maida: { en: /\bmaida\b/i, hi: /मैदा|मैदे/ },
  oil: { en: /\boil\b(?!ed)/i, hi: /तेल(?! छोड़| अलग)/ },
};

export function recipeProblems(r: Recipe, steps: string[], lang: Lang): string[] {
  const out: string[] = [];
  const all = steps.join(' ');
  const cooking = all.replace(ASIDE[lang], ' ');
  const tags = new Set(r.items.flatMap(([i]) => ING[i].tags));
  for (const [tag, re] of Object.entries(WORDS)) {
    const hit = cooking.match(re[lang]);
    if (hit && !tags.has(tag)) out.push(`says "${hit[0]}" but the list has no ${tag}`);
  }
  for (const [id] of r.items) {
    const re = NAMED[id]?.[lang] ?? new RegExp(lang === 'en' ? ING[id].name.split(' ')[0] : ING[id].hi.slice(0, 4), 'i');
    if (!re.test(all)) out.push(`never uses ${id}`);
  }
  for (const [id, re] of Object.entries(STRICT)) {
    const hit = cooking.match(re[lang]);
    if (hit && !r.items.some(([i]) => i === id)) out.push(`says "${hit[0]}" but ${id} is not in the list`);
  }
  return out;
}
