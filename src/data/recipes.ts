// Starter recipes. Quantities are per adult serving (g, ml or pieces). To be checked by a cook and dietitian.
export type Role = 'breakfast' | 'main' | 'side' | 'staple' | 'sweet';
export type DishKind = 'curry' | 'dry' | 'grain' | 'flat' | 'pieces';
export type Recipe = {
  id: string; name: string; hi: string; role: Role; time: number; cuisine: string; kind: DishKind;
  base: string; method: string; items: [string, number][];
};
// id|name|hindi|role|minutes|cuisine|picture|colour|method|ingredient:qty
const rows = `
poha|Vegetable poha|पोहा|breakfast|20|maharashtrian|grain|#F2C94C|stirfry|poha:60,onion:30,peas:30,peanut:10,oil:7
upma|Rava upma|उपमा|breakfast|20|south indian|grain|#EFDFA8|stirfry|rava:60,onion:30,carrot:30,beans:20,oil:7
idli|Idli with sambar|इडली सांभर|breakfast|30|south indian|pieces|#F6F1E4|steam|idlibatter:150,toor:20,lauki:40,tomato:30,oil:3
dosa|Dosa with coconut chutney|डोसा चटनी|breakfast|30|south indian|flat|#E3B96A|griddle|idlibatter:160,coconut:20,oil:7
besanchilla|Besan chilla|बेसन चीला|breakfast|20|north indian|flat|#E6B84A|griddle|besan:60,tomato:30,spinach:20,oil:7
moongchilla|Moong dal chilla|मूंग दाल चीला|breakfast|30|north indian|flat|#C9B458|griddle|moong:60,capsicum:30,tomato:20,oil:7
alooparatha|Aloo paratha with curd|आलू पराठा, दही|breakfast|30|punjabi|flat|#E3C08A|griddle|atta:70,potato:80,curd:100,ghee:8
thepla|Methi thepla with curd|मेथी थेपला, दही|breakfast|25|gujarati|flat|#C9B458|griddle|atta:60,besan:10,methi:40,curd:100,oil:7
oats|Vegetable masala oats|मसाला ओट्स|breakfast|15|north indian|grain|#D8C08A|onepot|oats:55,carrot:30,peas:30,tomato:30,oil:5
porridge|Oats banana porridge|ओट्स केला दलिया|breakfast|10|north indian|grain|#EAD9B0|onepot|oats:45,milk:200,banana:1,peanut:10
sprouts|Sprouted moong chaat|अंकुरित मूंग चाट|breakfast|10|maharashtrian|grain|#B9D48B|salad|sprouts:120,tomato:40,cucumber:40,fruit:50
fruitcurd|Fruit and curd bowl|फल दही|breakfast|10|north indian|pieces|#F3DCA0|salad|curd:200,fruit:150,peanut:20
eggbhurji|Egg bhurji toast|अंडा भुर्जी|breakfast|15|north indian|dry|#E9B82E|stirfry|egg:2,bread:60,onion:30,tomato:30,oil:7
omelette|Vegetable omelette and toast|ऑमलेट ब्रेड|breakfast|15|north indian|flat|#F2C94C|griddle|egg:2,bread:60,capsicum:30,tomato:20,oil:7
sandwich|Cucumber paneer sandwich|पनीर सैंडविच|breakfast|15|north indian|pieces|#E3C08A|salad|bread:70,paneer:50,cucumber:40,tomato:30
dhokla|Besan dhokla with fruit|ढोकला|breakfast|30|gujarati|pieces|#F4D03F|steam|besan:60,curd:60,oil:5,fruit:100
dalfry|Dal tadka|दाल तड़का|main|30|north indian|curry|#E9B82E|dal|toor:45,onion:30,tomato:40,garlic:3,ghee:5
dalplain|Satvik toor dal|सादी दाल|main|30|gujarati|curry|#E9C23E|dal|toor:45,tomato:40,lauki:50,ghee:5
moongdal|Moong dal with spinach|मूंग दाल पालक|main|25|north indian|curry|#9DAF3A|dal|moong:45,spinach:80,tomato:30,oil:5
masoordal|Masoor dal|मसूर दाल|main|25|bengali|curry|#D97B2B|dal|masoor:45,onion:30,tomato:40,oil:5
chanalauki|Lauki chana dal|लौकी चना दाल|main|30|north indian|curry|#C9A52E|dal|chanadal:40,lauki:100,tomato:30,oil:5
sambar|Vegetable sambar|सांभर|main|30|south indian|curry|#C8741E|dal|toor:40,pumpkin:50,beans:30,tomato:30,oil:5
rajma|Rajma masala|राजमा|main|40|punjabi|curry|#8B2E1E|beans|rajma:45,onion:50,tomato:70,garlic:3,oil:8
chole|Chole|छोले|main|40|punjabi|curry|#A9652B|beans|chana:45,onion:50,tomato:60,oil:8
lobia|Lobia curry|लोबिया|main|30|north indian|curry|#9A5B34|beans|lobia:45,tomato:60,onion:30,oil:7
kadhi|Kadhi with methi|कढ़ी|main|30|gujarati|curry|#E8C95A|dal|curd:150,besan:20,methi:30,ghee:5
palakpaneer|Palak paneer|पालक पनीर|main|30|punjabi|curry|#3F7D3A|curry|paneer:70,spinach:120,tomato:30,oil:7
matarpaneer|Matar paneer|मटर पनीर|main|30|north indian|curry|#C8561E|curry|paneer:60,peas:60,tomato:60,onion:30,oil:7
paneerbhurji|Paneer bhurji|पनीर भुर्जी|main|20|punjabi|dry|#F1D9A0|stirfry|paneer:90,capsicum:40,tomato:40,oil:7
soyacurry|Soya matar curry|सोया मटर|main|30|north indian|curry|#8E4A22|curry|soya:30,peas:50,tomato:60,onion:30,oil:7
usal|Moong usal|मूंग उसल|main|20|maharashtrian|curry|#7A8B2E|curry|sprouts:130,tomato:50,coconut:10,oil:7
chanamasala|Chana capsicum masala|चना शिमला मिर्च|main|20|north indian|dry|#B07A35|stirfry|chana:45,capsicum:60,tomato:50,oil:7
khichdi|Moong dal khichdi|मूंग दाल खिचड़ी|main|25|gujarati|grain|#EFD27A|onepot|moong:40,rice:50,carrot:30,peas:30,ghee:6
bajrakhichdi|Bajra khichdi|बाजरा खिचड़ी|main|30|rajasthani|grain|#C9B48A|onepot|bajra:50,moong:35,carrot:40,ghee:6
soyanoodles|Soya vegetable noodles|सोया नूडल्स|main|20|indo-chinese|dry|#D9A441|stirfry|noodles:60,soya:25,cabbage:50,capsicum:40,carrot:30,oil:8
eggcurry|Egg curry|अंडा करी|main|30|north indian|curry|#C8641E|curry|egg:2,onion:50,tomato:70,garlic:3,oil:8
chickencurry|Chicken curry|चिकन करी|main|40|north indian|curry|#B4491C|meat|chicken:120,onion:60,tomato:60,curd:30,garlic:4,oil:8
chickenstew|Chicken vegetable stew|चिकन स्टू|main|30|south indian|curry|#EBDDB8|meat|chicken:120,carrot:40,beans:30,peas:30,coconut:15,oil:5
fishcurry|Fish curry|मछली करी|main|30|bengali|curry|#D9772B|meat|fish:130,tomato:50,onion:30,mustard:10,oil:8
muttoncurry|Mutton curry|मटन करी|main|60|north indian|curry|#7E2F14|meat|mutton:100,onion:60,tomato:50,curd:30,oil:7
sarson|Sarson ka saag|सरसों का साग|main|60|punjabi|curry|#5E8C2F|curry|mustard:200,spinach:80,chanadal:25,makki:10,ghee:6
jeeraaloo|Jeera aloo|जीरा आलू|side|20|north indian|dry|#D9A441|sabzi|potato:100,oil:7
laukisabzi|Lauki sabzi|लौकी सब्ज़ी|side|20|north indian|dry|#B9CF7A|sabzi|lauki:150,tomato:30,oil:5
bhindi|Bhindi masala|भिंडी मसाला|side|25|north indian|dry|#5C8A2E|sabzi|bhindi:130,onion:30,oil:7
gobhimatar|Gobhi matar|गोभी मटर|side|25|punjabi|dry|#E8D9A0|sabzi|cauliflower:120,peas:40,tomato:30,oil:7
gajarmatar|Gajar matar sabzi|गाजर मटर|side|20|north indian|dry|#E8772E|sabzi|carrot:100,peas:50,oil:5
poriyal|Cabbage poriyal|पत्तागोभी|side|20|south indian|dry|#C9DB9A|sabzi|cabbage:140,coconut:10,oil:5
beansabzi|Beans coconut sabzi|फलियां सब्ज़ी|side|20|south indian|dry|#5F9E3F|sabzi|beans:130,coconut:10,oil:5
pumpkinsabzi|Kaddu sabzi|कद्दू सब्ज़ी|side|25|gujarati|dry|#E89A2E|sabzi|pumpkin:150,gur:5,oil:5
bharta|Baingan bharta|बैंगन भरता|side|30|punjabi|dry|#6B3A4A|sabzi|brinjal:150,onion:30,tomato:40,oil:7
karela|Karela fry|करेला|side|25|maharashtrian|dry|#4F7A2E|sabzi|karela:130,onion:30,oil:7
mushroom|Mushroom capsicum|मशरूम|side|20|indo-chinese|dry|#B99B78|sabzi|mushroom:120,capsicum:50,oil:7
salad|Kachumber salad|सलाद|side|10|north indian|grain|#E2573B|salad|cucumber:80,tomato:60
raita|Cucumber raita|रायता|side|10|north indian|curry|#F6F1E4|salad|curd:120,cucumber:60
phulka|Phulka|रोटी|staple|20|north indian|flat|#E3C08A|roti|atta:60
jeerarice|Jeera rice|जीरा राइस|staple|20|north indian|grain|#FAF7EE|rice|rice:60,ghee:4
rice|Steamed rice|चावल|staple|20|south indian|grain|#FAF7EE|rice|rice:65
bajraroti|Bajra roti|बाजरा रोटी|staple|25|rajasthani|flat|#B7A079|roti|bajra:70,ghee:4
jowarroti|Jowar bhakri|ज्वार भाकरी|staple|25|maharashtrian|flat|#DCCBA4|roti|jowar:70
makkiroti|Makki ki roti|मक्की की रोटी|staple|30|punjabi|flat|#F0CF6B|roti|makki:80,ghee:5
chikki|Gur and til chikki|गुड़ तिल चिक्की|sweet|20|punjabi|pieces|#C98F3A|sweet|gur:15,til:10
kheer|Rice kheer|खीर|sweet|40|north indian|curry|#F7EFD9|sweet|milk:150,rice:15,gur:15
sheera|Banana sheera|केला शीरा|sweet|20|maharashtrian|grain|#E9B95A|sweet|rava:30,banana:1,gur:12,ghee:7
`;
export const RECIPES: Recipe[] = rows.trim().split('\n').map((l) => {
  const [id, name, hi, role, time, cuisine, kind, base, method, items] = l.split('|');
  return {
    id, name, hi, role: role as Role, time: +time, cuisine, kind: kind as DishKind, base, method,
    items: items.split(',').map((x) => { const [i, q] = x.split(':'); return [i, +q] as [string, number]; }),
  };
});
export const BY_ID: Record<string, Recipe> = Object.fromEntries(RECIPES.map((r) => [r.id, r]));

export const METHODS: Record<string, string[]> = {
  stirfry: ['Wash and chop everything.', 'Heat the oil and add whole spices.', 'Cook the vegetables until just soft.', 'Add the main ingredient and salt, then toss.', 'Cover for 3 minutes and serve hot.'],
  steam: ['Prepare the batter or mix.', 'Grease the mould.', 'Steam for 12 to 15 minutes.', 'Cook the accompaniment.', 'Serve warm.'],
  griddle: ['Make the batter or dough.', 'Add the chopped vegetables and salt.', 'Heat the tawa.', 'Cook both sides with a little oil until golden.', 'Serve hot.'],
  onepot: ['Wash the grain.', 'Heat the fat and add whole spices.', 'Add the vegetables and grain.', 'Add liquid and salt.', 'Cook until soft.'],
  salad: ['Wash everything well.', 'Chop into small pieces.', 'Mix with salt, lemon and roasted cumin.', 'Serve fresh.'],
  dal: ['Wash and soak the dal.', 'Pressure cook with turmeric and salt.', 'Make the tempering in a separate pan.', 'Cook the vegetables in it.', 'Add the dal and simmer for 5 minutes.'],
  beans: ['Soak overnight.', 'Pressure cook until soft.', 'Fry the onion and spices until brown.', 'Add tomato and cook down.', 'Add the beans and simmer.'],
  curry: ['Prepare the vegetables or protein.', 'Fry the aromatics and spices.', 'Add tomato and cook until soft.', 'Add the main ingredient and a little water.', 'Simmer until done.'],
  meat: ['Clean and marinate with turmeric and salt.', 'Brown the aromatics and spices.', 'Add the meat and sear.', 'Add water and cover.', 'Cook until fully done.'],
  sabzi: ['Wash and cut the vegetables.', 'Heat the oil with cumin.', 'Add the vegetables and spices.', 'Cover and cook on low heat.', 'Finish with fresh coriander.'],
  roti: ['Knead a soft dough.', 'Rest for 10 minutes.', 'Roll into rounds.', 'Cook on a hot tawa.', 'Puff over the flame and serve.'],
  rice: ['Wash and soak the rice.', 'Boil water with salt.', 'Add the rice and any tempering.', 'Cover and cook on low until done.'],
  sweet: ['Roast the dry ingredients.', 'Add the jaggery and milk or water.', 'Stir until combined.', 'Set or simmer until thick.'],
};
