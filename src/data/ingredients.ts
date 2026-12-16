// Approximate values per 100 g (or 100 ml). Sample data only, NOT from IFCT 2017.
export type Group = 'cereal' | 'pulse' | 'milk' | 'veg' | 'fruit' | 'nuts' | 'oil' | 'other';
export type Aisle = 'grain' | 'dal' | 'oil' | 'spice' | 'dairy' | 'veg' | 'meat';
export type Ingredient = {
  name: string; hi: string; kcal: number; p: number; c: number; f: number; fib: number;
  group: Group; aisle: Aisle; pack: number; unit: 'g' | 'ml' | 'pc'; tags: string[];
};
// id|name|hindi|kcal|protein|carb|fat|fibre|group|aisle|pack|unit|tags
const rows = `
atta|Wheat atta|गेहूं आटा|340|12|69|2|11|cereal|grain|1000|g|gluten
rice|Rice|चावल|350|7|78|1|1|cereal|grain|1000|g|
poha|Poha|पोहा|350|7|77|1|2|cereal|grain|500|g|
rava|Rava|रवा|348|10|73|1|4|cereal|grain|500|g|gluten
oats|Oats|ओट्स|375|13|66|7|10|cereal|grain|500|g|gluten
bajra|Bajra|बाजरा|350|11|65|5|11|cereal|grain|500|g|
makki|Maize flour|मक्की आटा|355|9|74|4|7|cereal|grain|500|g|
jowar|Jowar flour|ज्वार आटा|345|10|68|2|10|cereal|grain|500|g|
idlibatter|Idli dosa batter|इडली घोल|150|5|30|1|2|cereal|grain|1000|g|
bread|Brown bread|ब्राउन ब्रेड|250|9|45|3|6|cereal|grain|400|g|gluten
noodles|Noodles|नूडल्स|350|11|72|2|3|cereal|grain|200|g|gluten
toor|Toor dal|तूर दाल|335|22|58|2|15|pulse|dal|500|g|
moong|Moong dal|मूंग दाल|345|24|60|1|16|pulse|dal|500|g|
sprouts|Moong sprouts|अंकुरित मूंग|105|8|18|1|4|pulse|dal|250|g|
masoor|Masoor dal|मसूर दाल|340|24|59|1|11|pulse|dal|500|g|
chanadal|Chana dal|चना दाल|360|21|60|5|15|pulse|dal|500|g|
rajma|Rajma|राजमा|300|23|52|1|17|pulse|dal|500|g|
chana|Kabuli chana|काबुली चना|360|19|61|6|17|pulse|dal|500|g|
lobia|Lobia|लोबिया|320|24|54|1|11|pulse|dal|500|g|
besan|Besan|बेसन|370|22|58|6|11|pulse|dal|500|g|
soya|Soya chunks|सोया बड़ी|345|52|33|1|13|pulse|dal|200|g|
milk|Milk|दूध|65|3|5|4|0|milk|dairy|500|ml|dairy
curd|Curd|दही|60|3|5|3|0|milk|dairy|500|g|dairy
paneer|Paneer|पनीर|265|18|3|20|0|milk|dairy|200|g|dairy
egg|Eggs|अंडे|140|13|1|10|0|pulse|dairy|6|pc|egg
chicken|Chicken|चिकन|170|25|0|7|0|pulse|meat|500|g|meat
fish|Fish|मछली|120|20|0|4|0|pulse|meat|500|g|meat
mutton|Mutton|मटन|230|20|0|16|0|pulse|meat|500|g|meat
onion|Onion|प्याज़|40|1|9|0|2|veg|veg|500|g|onion,root
garlic|Garlic|लहसुन|150|6|33|0|2|veg|veg|100|g|onion,root
potato|Potato|आलू|75|2|17|0|2|veg|veg|500|g|root
tomato|Tomato|टमाटर|20|1|4|0|1|veg|veg|500|g|
spinach|Spinach|पालक|23|3|4|0|2|veg|veg|250|g|
mustard|Mustard greens|सरसों साग|27|3|5|0|3|veg|veg|500|g|
methi|Methi leaves|मेथी|35|4|6|1|3|veg|veg|250|g|
lauki|Lauki|लौकी|15|1|3|0|1|veg|veg|500|g|
bhindi|Bhindi|भिंडी|33|2|7|0|3|veg|veg|250|g|
brinjal|Brinjal|बैंगन|25|1|6|0|3|veg|veg|250|g|brinjal
karela|Karela|करेला|20|1|4|0|3|veg|veg|250|g|karela
mushroom|Mushroom|मशरूम|25|3|3|0|1|veg|veg|200|g|mushroom
cauliflower|Cauliflower|फूलगोभी|25|2|5|0|2|veg|veg|500|g|
cabbage|Cabbage|पत्तागोभी|25|1|6|0|3|veg|veg|500|g|
carrot|Carrot|गाजर|40|1|10|0|3|veg|veg|500|g|root
peas|Green peas|हरी मटर|80|5|14|0|5|veg|veg|250|g|
beans|French beans|फलियां|30|2|7|0|3|veg|veg|250|g|
capsicum|Capsicum|शिमला मिर्च|20|1|5|0|2|veg|veg|250|g|
cucumber|Cucumber|खीरा|15|1|4|0|1|veg|veg|250|g|
pumpkin|Pumpkin|कद्दू|26|1|7|0|1|veg|veg|500|g|
banana|Banana|केला|90|1|23|0|3|fruit|veg|6|pc|
fruit|Seasonal fruit|मौसमी फल|55|1|13|0|2|fruit|veg|500|g|
peanut|Peanuts|मूंगफली|567|26|16|49|9|nuts|dal|250|g|peanut
til|Til|तिल|570|18|23|50|12|nuts|spice|100|g|
coconut|Coconut|नारियल|350|3|15|33|9|nuts|veg|200|g|
gur|Jaggery|गुड़|383|0|98|0|0|other|spice|500|g|
oil|Cooking oil|खाने का तेल|900|0|0|100|0|oil|oil|1000|ml|
ghee|Ghee|घी|900|0|0|100|0|oil|oil|500|g|dairy
urad|Urad dal|उड़द दाल|340|25|59|2|18|pulse|dal|500|g|
cashew|Cashews|काजू|575|18|30|46|3|nuts|dal|200|g|
sabudana|Sabudana|साबूदाना|355|0|88|0|1|cereal|grain|500|g|
semiya|Vermicelli|सेवई|350|11|74|1|3|cereal|grain|400|g|gluten
maida|Maida|मैदा|350|10|74|1|3|cereal|grain|1000|g|gluten
soysauce|Soy sauce|सोया सॉस|60|8|6|0|0|other|spice|200|ml|gluten
milkpowder|Milk powder|दूध पाउडर|490|26|38|27|0|milk|dairy|200|g|dairy
sugar|Sugar|चीनी|400|0|100|0|0|other|spice|1000|g|
`;
/** Edible weight of one egg or banana, for nutrition. */
export const PIECE_G: Record<string, number> = { egg: 50, banana: 100 };

export const ING: Record<string, Ingredient> = Object.fromEntries(
  rows.trim().split('\n').map((l) => {
    const [id, name, hi, kcal, p, c, f, fib, group, aisle, pack, unit, tags] = l.split('|');
    return [id, {
      name, hi, kcal: +kcal, p: +p, c: +c, f: +f, fib: +fib, group: group as Group,
      aisle: aisle as Aisle, pack: +pack, unit: unit as Ingredient['unit'], tags: tags ? tags.split(',') : [],
    }];
  }),
);
