// 70 well-loved Indian dishes for Discover, each with full step-by-step instructions.
// Quantities in the rows are per adult serving (g, ml or pieces); steps are written for about 4 people.
// They are shown in Discover and can be added to the week, but the automatic planner keeps to the starter set.
// id|name|hindi|role|minutes|cuisine|picture|colour|method|ingredient:qty
export const MORE_ROWS = `
masaladosa|Masala dosa|मसाला डोसा|breakfast|40|south indian|flat|#D9A441|griddle|idlibatter:160,potato:80,onion:30,oil:8
meduvada|Medu vada with sambar|मेदू वड़ा सांभर|breakfast|40|south indian|pieces|#C98F3A|steam|urad:50,toor:20,tomato:30,oil:12
uttapam|Onion tomato uttapam|उत्तपम|breakfast|25|south indian|flat|#E3B96A|griddle|idlibatter:170,onion:40,tomato:40,capsicum:20,oil:7
ravadosa|Rava dosa|रवा डोसा|breakfast|30|south indian|flat|#E8C77A|griddle|rava:40,rice:20,curd:30,onion:20,oil:8
puribhaji|Puri bhaji|पूरी भाजी|breakfast|40|maharashtrian|pieces|#E3A94A|curry|atta:70,potato:100,onion:30,oil:15
sabudanakhichdi|Sabudana khichdi|साबूदाना खिचड़ी|breakfast|25|maharashtrian|grain|#EFE3C0|stirfry|sabudana:70,potato:50,peanut:20,ghee:7
semiyaupma|Vermicelli upma|सेवई उपमा|breakfast|20|south indian|grain|#E8D49A|stirfry|semiya:60,onion:30,carrot:30,peas:20,oil:7
gobiparatha|Gobi paratha with curd|गोभी पराठा, दही|breakfast|35|punjabi|flat|#E3C08A|griddle|atta:70,cauliflower:80,curd:100,ghee:8
paneerparatha|Paneer paratha|पनीर पराठा|breakfast|30|punjabi|flat|#E8C88E|griddle|atta:70,paneer:50,onion:20,curd:80,ghee:8
appam|Appam with vegetable stew|अप्पम स्टू|breakfast|40|kerala|flat|#F3EBD6|griddle|idlibatter:150,coconut:30,potato:50,carrot:30,beans:20,oil:5
khandvi|Khandvi|खांडवी|breakfast|35|gujarati|pieces|#F2D36B|steam|besan:50,curd:80,coconut:10,til:3,oil:5
podiidli|Podi idli|पोडी इडली|breakfast|25|south indian|pieces|#C9893A|steam|idlibatter:150,urad:10,chanadal:10,til:3,ghee:6
butterchicken|Butter chicken|बटर चिकन|main|50|punjabi|curry|#D2691E|meat|chicken:130,tomato:90,curd:40,cashew:10,ghee:10
chickenbiryani|Chicken biryani|चिकन बिरयानी|main|75|hyderabadi|grain|#D9A441|meat|rice:80,chicken:120,onion:60,curd:40,ghee:10
vegbiryani|Vegetable biryani|वेज बिरयानी|main|60|hyderabadi|grain|#E0B354|onepot|rice:80,carrot:40,beans:30,peas:30,potato:40,curd:40,onion:40,ghee:8
muttonbiryani|Mutton biryani|मटन बिरयानी|main|100|lucknowi|grain|#C98F3A|meat|rice:80,mutton:110,onion:60,curd:40,ghee:10
eggbiryani|Egg biryani|अंडा बिरयानी|main|50|hyderabadi|grain|#E0A93A|onepot|rice:80,egg:2,onion:50,tomato:40,curd:30,ghee:8
dalmakhani|Dal makhani|दाल मखनी|main|70|punjabi|curry|#5C2E1E|beans|urad:40,rajma:10,tomato:60,milk:40,ghee:10
cholebhature|Chole bhature|छोले भटूरे|main|60|punjabi|curry|#A9652B|beans|chana:50,maida:70,curd:30,onion:40,tomato:50,oil:18
pavbhaji|Pav bhaji|पाव भाजी|main|45|maharashtrian|curry|#C8461E|curry|bread:80,potato:70,cauliflower:40,peas:30,capsicum:30,tomato:60,ghee:12
misalpav|Misal pav|मिसल पाव|main|45|maharashtrian|curry|#B23A1E|curry|sprouts:100,bread:70,onion:40,tomato:40,coconut:10,oil:10
shahipaneer|Shahi paneer|शाही पनीर|main|40|mughlai|curry|#E8A050|curry|paneer:80,tomato:60,cashew:12,milk:40,ghee:8
kadaipaneer|Kadai paneer|कड़ाही पनीर|main|35|punjabi|curry|#B4491C|curry|paneer:80,capsicum:60,onion:40,tomato:60,oil:8
paneerbuttermasala|Paneer butter masala|पनीर बटर मसाला|main|40|punjabi|curry|#D86A2A|curry|paneer:80,tomato:90,cashew:10,milk:30,ghee:10
chillipaneer|Chilli paneer|चिली पनीर|main|30|indo-chinese|dry|#9A3B1E|stirfry|paneer:90,capsicum:60,onion:40,maida:10,oil:12
malaikofta|Malai kofta|मलाई कोफ्ता|main|60|mughlai|curry|#E39A4A|curry|paneer:50,potato:60,tomato:70,cashew:12,milk:40,oil:15
dumaloo|Dum aloo|दम आलू|main|45|kashmiri|curry|#B33A1E|curry|potato:150,curd:60,tomato:30,oil:10
navratankorma|Navratan korma|नवरतन कोरमा|main|45|mughlai|curry|#F0D9A0|curry|carrot:40,beans:30,peas:30,potato:40,paneer:30,cashew:12,milk:60,ghee:8
kadhipakora|Kadhi pakora|कढ़ी पकौड़ा|main|45|punjabi|curry|#E8C24A|dal|curd:150,besan:35,onion:30,oil:12
tandoorichicken|Tandoori chicken|तंदूरी चिकन|main|60|punjabi|pieces|#C0391B|meat|chicken:160,curd:50,garlic:4,oil:8
chickentikka|Chicken tikka masala|चिकन टिक्का मसाला|main|55|punjabi|curry|#C64A1E|meat|chicken:130,curd:40,tomato:80,onion:40,cashew:8,oil:10
kadaichicken|Kadai chicken|कड़ाही चिकन|main|45|punjabi|curry|#A33A18|meat|chicken:130,capsicum:50,onion:50,tomato:70,oil:10
chickenkorma|Chicken korma|चिकन कोरमा|main|50|mughlai|curry|#D9B27A|meat|chicken:130,onion:60,curd:60,cashew:12,ghee:10
chillichicken|Chilli chicken|चिली चिकन|main|35|indo-chinese|dry|#8E2E14|stirfry|chicken:130,capsicum:50,onion:40,maida:12,oil:12
fishfry|Masala fish fry|मछली फ्राई|main|30|coastal|pieces|#C8641E|griddle|fish:150,garlic:3,rava:10,oil:10
goanfishcurry|Goan fish curry|गोवा फिश करी|main|40|goan|curry|#E0762B|meat|fish:130,coconut:40,tomato:40,onion:30,oil:8
keemamatar|Keema matar|कीमा मटर|main|45|north indian|dry|#7E3A1A|meat|mutton:110,peas:50,onion:50,tomato:50,oil:8
roganjosh|Rogan josh|रोगन जोश|main|90|kashmiri|curry|#8B1E14|meat|mutton:120,curd:60,oil:10
bisibelebath|Bisi bele bath|बिसी बेले भात|main|50|karnataka|grain|#B8662A|onepot|rice:50,toor:35,carrot:30,beans:30,peas:20,ghee:8
curdrice|Curd rice|दही चावल|main|15|south indian|grain|#F7F3E8|onepot|rice:60,curd:150,cucumber:30,oil:3
vegpulao|Vegetable pulao|वेज पुलाव|main|35|north indian|grain|#F0DFA8|onepot|rice:75,carrot:30,beans:30,peas:30,ghee:7
friedrice|Vegetable fried rice|वेज फ्राइड राइस|main|30|indo-chinese|grain|#E8CD8A|stirfry|rice:75,cabbage:30,carrot:30,beans:20,capsicum:20,oil:9
hakkanoodles|Hakka noodles|हक्का नूडल्स|main|25|indo-chinese|dry|#D9A441|stirfry|noodles:70,cabbage:50,capsicum:30,carrot:30,onion:30,oil:10
vegmanchurian|Veg manchurian|वेज मंचूरियन|main|40|indo-chinese|pieces|#7A2E1A|stirfry|cabbage:80,carrot:40,maida:25,onion:30,capsicum:30,oil:14
gobimanchurian|Gobi manchurian|गोभी मंचूरियन|main|35|indo-chinese|pieces|#9A3B1E|stirfry|cauliflower:140,maida:25,capsicum:30,onion:30,oil:14
undhiyu|Undhiyu|उंधियू|main|70|gujarati|dry|#5E7A2E|sabzi|potato:50,brinjal:50,beans:50,methi:30,besan:20,coconut:15,oil:12
dalbaati|Dal baati|दाल बाटी|main|75|rajasthani|pieces|#D9A441|dal|atta:90,toor:30,moong:15,chanadal:10,ghee:18
littichokha|Litti chokha|लिट्टी चोखा|main|70|bihari|pieces|#B48A4A|roti|atta:90,chanadal:30,brinjal:60,tomato:40,potato:40,ghee:10
aloogobi|Aloo gobi|आलू गोभी|side|30|punjabi|dry|#E8C24A|sabzi|potato:70,cauliflower:90,tomato:30,oil:7
aloomatar|Aloo matar|आलू मटर|side|30|north indian|curry|#C8641E|curry|potato:90,peas:50,tomato:50,oil:7
mixveg|Mixed vegetable sabzi|मिक्स वेज|side|30|north indian|dry|#C96A2A|sabzi|carrot:40,beans:30,peas:30,cauliflower:40,potato:30,capsicum:20,oil:7
avial|Avial|अवियल|side|35|kerala|dry|#E8E0B0|sabzi|carrot:40,beans:40,pumpkin:40,potato:30,coconut:30,curd:40,oil:6
rasam|Tomato rasam|टमाटर रसम|side|25|south indian|curry|#C0391B|dal|toor:15,tomato:80,garlic:3,ghee:4
chicken65|Chicken 65|चिकन 65|side|40|south indian|pieces|#B22E14|meat|chicken:120,curd:20,maida:10,garlic:3,oil:12
naan|Butter naan|बटर नान|staple|40|punjabi|flat|#E8D3A0|roti|maida:80,curd:20,ghee:8
lacchaparatha|Lachha paratha|लच्छा पराठा|staple|30|punjabi|flat|#E3C08A|roti|atta:80,ghee:10
puri|Puri|पूरी|staple|25|north indian|pieces|#E3B060|roti|atta:70,oil:12
tandooriroti|Tandoori roti|तंदूरी रोटी|staple|30|punjabi|flat|#D9B27A|roti|atta:80,curd:10,ghee:4
lemonrice|Lemon rice|नींबू चावल|staple|20|south indian|grain|#F2D23A|rice|rice:70,peanut:12,chanadal:5,oil:6
gulabjamun|Gulab jamun|गुलाब जामुन|sweet|50|north indian|pieces|#7E3A1A|sweet|milk:60,maida:15,sugar:40,ghee:10
gajarhalwa|Gajar ka halwa|गाजर का हलवा|sweet|60|punjabi|grain|#E8662A|sweet|carrot:150,milk:150,sugar:20,cashew:6,ghee:8
besanladoo|Besan ladoo|बेसन लड्डू|sweet|35|north indian|pieces|#E3B04A|sweet|besan:35,sugar:20,ghee:15,cashew:4
semiyapayasam|Semiya payasam|सेवई पायसम|sweet|30|south indian|curry|#F3E6C8|sweet|semiya:25,milk:180,sugar:20,cashew:6,ghee:4
shrikhand|Shrikhand|श्रीखंड|sweet|20|maharashtrian|curry|#F5DC8A|sweet|curd:180,sugar:25,cashew:5
moongdalhalwa|Moong dal halwa|मूंग दाल हलवा|sweet|60|rajasthani|grain|#D9902A|sweet|moong:40,milk:80,sugar:30,ghee:20
kulfi|Malai kulfi|मलाई कुल्फी|sweet|30|north indian|pieces|#F5E9C8|sweet|milk:220,sugar:20,cashew:6
jalebi|Jalebi|जलेबी|sweet|45|north indian|pieces|#F09A1E|sweet|maida:40,curd:15,sugar:40,oil:12
ravaladoo|Rava ladoo|रवा लड्डू|sweet|25|south indian|pieces|#F0DFA8|sweet|rava:35,coconut:10,sugar:20,ghee:10,cashew:4
coconutladoo|Coconut ladoo|नारियल लड्डू|sweet|25|south indian|pieces|#F7F3E8|sweet|coconut:40,milk:60,sugar:18,ghee:4
mysorepak|Mysore pak|मैसूर पाक|sweet|40|karnataka|pieces|#E8B84A|sweet|besan:30,sugar:35,ghee:25
`;

/** Full instructions for the dishes above, for about 4 people. */
export const STEPS: Record<string, string[]> = {
  masaladosa: [
    'Boil 4 potatoes until soft, peel and mash them roughly. Keep some small chunks for texture.',
    'Heat 2 tbsp oil. Add 1 tsp mustard seeds, and when they crackle add 1 tsp urad dal, 10 curry leaves and 2 slit green chillies.',
    'Add 2 sliced onions and cook for 4 to 5 minutes until soft but not brown.',
    'Add ½ tsp turmeric, salt and the mashed potato. Splash in ¼ cup water, mix well and cook for 2 minutes. This is the masala.',
    'Stir the dosa batter. It should pour like thick cream; add a little water if it is too thick.',
    'Heat a flat tawa on medium-high. Sprinkle a few drops of water: if they sizzle away, the tawa is ready. Wipe it with an oiled cloth.',
    'Pour one ladle of batter in the centre and spread it outwards in circles with the back of the ladle, as thin as you can.',
    'Drizzle ½ tsp oil around the edge. Cook until the bottom is golden and crisp, about 2 minutes. Do not flip.',
    'Put 2 spoons of potato masala in the middle, fold the dosa over and lift it off.',
    'Serve at once with coconut chutney and sambar. Wipe the tawa before each new dosa.',
  ],
  meduvada: [
    'Wash 1 cup urad dal and soak it in water for 4 hours.',
    'Drain well. Grind to a smooth, fluffy batter using only 2 to 3 tbsp cold water at a time. The batter must be thick, not runny.',
    'Beat the batter with your hand for 2 minutes to trap air. A drop of batter placed in water should float.',
    'Mix in salt, 1 chopped green chilli, 1 tsp crushed pepper, a little chopped ginger and 8 curry leaves.',
    'Heat oil for deep frying on medium heat.',
    'Wet your hands. Take a lemon-sized ball of batter, flatten it slightly and press a hole in the middle with your thumb.',
    'Slide it gently into the oil. Fry 3 to 4 at a time, turning once, until deep golden and crisp, about 4 minutes.',
    'Drain on paper. Meanwhile cook ½ cup toor dal with tomato, sambar powder and tamarind for the sambar.',
    'Serve the vadas hot, dipped in sambar or with coconut chutney.',
  ],
  uttapam: [
    'Stir the dosa batter well. For uttapam it should be thicker than for dosa.',
    'Finely chop 2 onions, 2 tomatoes, 1 capsicum, 2 green chillies and a handful of coriander. Mix with a pinch of salt.',
    'Heat a tawa on medium. Wipe it with a little oil.',
    'Pour one ladle of batter and spread it only slightly, to a thick round about the size of your palm.',
    'Scatter 2 spoons of the vegetable mix on top and press it gently into the batter.',
    'Drizzle ½ tsp oil around the edge and on top. Cover and cook for 2 to 3 minutes until the bottom is golden.',
    'Flip and cook the vegetable side for 1 to 2 minutes so the onions get a little colour.',
    'Serve hot with coconut chutney or sambar.',
  ],
  ravadosa: [
    'In a bowl mix 1 cup rava, ½ cup rice flour, 2 tbsp curd and salt.',
    'Add 3 cups water and whisk to a very thin, watery batter. It should be much thinner than normal dosa batter.',
    'Add 1 chopped onion, 1 green chilli, 1 tsp cumin, 1 tsp crushed pepper, curry leaves and coriander. Rest for 15 minutes.',
    'Heat a tawa until very hot, then lower the heat to medium.',
    'Stir the batter from the bottom every time, because rava settles.',
    'Pour the batter from a height, starting at the edge and moving inwards, so it makes a lacy net. Fill big gaps lightly; small holes are good.',
    'Drizzle 1 tsp oil over it. Cook on medium for 3 to 4 minutes until crisp and golden.',
    'Fold and serve straight away with chutney and sambar.',
  ],
  puribhaji: [
    'For the bhaji, boil 4 potatoes, peel and cut into small cubes.',
    'Heat 2 tbsp oil. Add 1 tsp mustard seeds, 1 tsp cumin, a pinch of hing and curry leaves.',
    'Add 2 sliced onions and 2 green chillies. Cook until the onions are soft.',
    'Add ½ tsp turmeric, salt and the potatoes. Add 1 cup water, mash a few potato pieces to thicken, and simmer 5 minutes. Finish with coriander and lemon.',
    'For the puris, knead 2 cups atta with salt, 1 tbsp oil and a little water into a stiff dough. Rest 15 minutes.',
    'Divide into small balls and roll each into a 4-inch round. Use a drop of oil instead of dry flour.',
    'Heat oil until a pinch of dough rises at once. Slide in one puri and press it gently with the spoon so it puffs.',
    'Flip once when it puffs and fry until light golden. Drain.',
    'Serve the puris hot with the bhaji.',
  ],
  sabudanakhichdi: [
    'Wash 1 cup sabudana 2 to 3 times until the water is clear.',
    'Soak it in just enough water to cover by a few millimetres for 5 to 6 hours or overnight. Each pearl should press flat between your fingers.',
    'Dry-roast ½ cup peanuts, rub off the skins and crush them coarsely.',
    'Mix the sabudana with the peanuts, salt and 1 tsp sugar so the pearls stay separate.',
    'Heat 2 tbsp ghee. Add 1 tsp cumin and 2 chopped green chillies.',
    'Add 1 boiled potato, cubed, and fry for 2 minutes.',
    'Add the sabudana mix and cook on low heat, stirring gently, for 5 to 7 minutes until the pearls turn see-through.',
    'Do not overcook or it will turn sticky. Finish with lemon juice and coriander and serve hot.',
  ],
  semiyaupma: [
    'Dry-roast 2 cups vermicelli in 1 tsp ghee until light golden. Set aside.',
    'Heat 2 tbsp oil. Add 1 tsp mustard seeds, 1 tsp urad dal, curry leaves and 2 green chillies.',
    'Add 1 chopped onion and cook until soft.',
    'Add 1 chopped carrot and a handful of peas. Cook for 3 minutes.',
    'Pour in 3 cups water with salt and bring to a boil.',
    'Add the roasted vermicelli, stir once and cover. Cook on low for 5 minutes until the water is absorbed.',
    'Fluff with a fork, add lemon juice and coriander, and serve warm.',
  ],
  gobiparatha: [
    'Knead 2 cups atta with salt and water into a soft dough. Cover and rest 20 minutes.',
    'Grate 1 small cauliflower finely. Sprinkle salt, wait 10 minutes and squeeze out all the water. This stops the paratha tearing.',
    'Mix the cauliflower with green chilli, ginger, ½ tsp ajwain, ½ tsp garam masala, red chilli powder and coriander.',
    'Roll a ball of dough into a small round. Put 2 spoons of filling in the centre.',
    'Bring the edges together, pinch to seal and flatten gently.',
    'Dust with flour and roll carefully into a 7-inch paratha.',
    'Cook on a hot tawa for 1 minute, flip, then brush with ghee on both sides and press with a spatula until golden spots appear.',
    'Serve hot with curd, butter and pickle.',
  ],
  paneerparatha: [
    'Knead 2 cups atta with salt and water into a soft dough. Rest 20 minutes.',
    'Grate 200 g paneer. Mix with 1 finely chopped onion, green chilli, coriander, salt, ½ tsp garam masala and ½ tsp chaat masala.',
    'Roll a ball of dough into a small round and place 2 spoons of filling in the middle.',
    'Seal the edges, flatten and roll gently into a 7-inch round.',
    'Cook on a hot tawa until small bubbles appear, then flip.',
    'Brush both sides with ghee and cook, pressing lightly, until golden brown.',
    'Serve hot with curd or mint chutney.',
  ],
  appam: [
    'Mix 2 cups dosa batter with ½ cup grated coconut ground smooth, ½ tsp sugar and a pinch of salt. The batter should be thinner than dosa batter.',
    'For the stew, heat 1 tbsp oil. Add cinnamon, 2 cloves, 2 cardamom, sliced ginger and green chillies.',
    'Add 1 sliced onion, then cubed potato, carrot and beans. Stir for 2 minutes.',
    'Add 1 cup thin coconut milk and salt. Cover and cook until the vegetables are soft, about 12 minutes.',
    'Add ½ cup thick coconut milk, warm through without boiling, and add curry leaves.',
    'Heat an appam pan or small kadai. Pour one ladle of batter and swirl the pan so the batter coats the sides thinly.',
    'Cover and cook on medium for 2 minutes until the centre is soft and spongy and the edges are crisp.',
    'Serve the appams with the hot stew.',
  ],
  khandvi: [
    'Whisk 1 cup besan, 1 cup curd, 2 cups water, ½ tsp turmeric, salt and ginger-chilli paste until there are no lumps.',
    'Grease the back of 2 large plates or a clean counter with a little oil.',
    'Cook the batter in a heavy pan on medium-low heat, stirring all the time so it does not stick.',
    'After 8 to 10 minutes it will thicken like a paste. Test: spread a little on a plate, wait 1 minute and roll it. If it rolls, it is ready.',
    'Quickly spread the hot batter very thin on the greased plates with a spatula.',
    'Let it set for 5 minutes, then cut into 2-inch wide strips and roll each one up tightly.',
    'Heat 1 tbsp oil, add mustard seeds, sesame seeds and curry leaves, and pour this over the rolls.',
    'Garnish with grated coconut and coriander. Serve at room temperature.',
  ],
  podiidli: [
    'Steam small idlis from the batter for 10 to 12 minutes and let them cool a little.',
    'For the podi, dry-roast 2 tbsp urad dal, 2 tbsp chana dal, 1 tbsp sesame and 4 dry red chillies on low heat until golden.',
    'Cool and grind with salt and a pinch of hing into a coarse powder.',
    'Heat 2 tbsp ghee in a pan. Add mustard seeds and curry leaves.',
    'Add the idlis and toss gently so they are coated in ghee.',
    'Sprinkle 3 tbsp of the podi and toss again until every idli is coated.',
    'Serve warm. Extra podi keeps for a month in a dry jar.',
  ],
  butterchicken: [
    'Cut 500 g boneless chicken into pieces. Marinate with ½ cup curd, 1 tbsp ginger-garlic paste, 1 tsp Kashmiri chilli, 1 tsp garam masala, lemon and salt for at least 1 hour.',
    'Cook the chicken in a hot pan with a little oil, or grill it, until charred at the edges and just cooked. Set aside.',
    'In the same pan melt 2 tbsp butter or ghee. Add 1 bay leaf, 2 cardamom and 1 cinnamon stick.',
    'Add 4 chopped tomatoes and 12 soaked cashews. Cook for 10 minutes until the tomatoes are completely soft.',
    'Cool slightly and blend to a smooth purée. Strain it for a silky sauce.',
    'Return the purée to the pan with 1 tsp Kashmiri chilli and salt. Simmer 5 minutes until it thickens.',
    'Add the chicken and ½ cup water or cream. Simmer gently for 5 minutes.',
    'Crush 1 tsp dried methi leaves between your palms and stir in with 1 tsp sugar and a knob of butter.',
    'Serve hot with naan or rice.',
  ],
  chickenbiryani: [
    'Marinate 750 g chicken with 1 cup curd, 2 tbsp ginger-garlic paste, 2 tsp biryani masala, 1 tsp red chilli, ½ tsp turmeric, mint, coriander and salt for 1 to 2 hours.',
    'Wash 2 cups basmati rice and soak it for 30 minutes.',
    'Slice 3 onions thinly and fry in oil until deep golden. Keep half for the top.',
    'Boil plenty of water with salt, 2 bay leaves, 4 cardamom, 4 cloves and a cinnamon stick. Add the rice and cook until 70% done, about 5 minutes. Drain.',
    'In a heavy pot, cook the chicken with half the fried onions on medium heat for 10 minutes until it starts to cook.',
    'Spread the rice over the chicken in an even layer. Do not stir.',
    'Top with the remaining fried onions, mint, 2 tbsp ghee and saffron soaked in 3 tbsp warm milk.',
    'Seal the lid with foil or dough. Cook on high for 3 minutes, then on the lowest heat for 25 minutes. This is the dum.',
    'Rest 10 minutes before opening. Mix gently from the side and serve with raita.',
  ],
  vegbiryani: [
    'Wash 2 cups basmati rice and soak for 30 minutes.',
    'Cut carrot, beans, potato and cauliflower into even pieces. Add a handful of peas.',
    'Fry 2 sliced onions in ghee until golden. Keep half aside.',
    'To the remaining onions add whole spices, 1 tbsp ginger-garlic paste and the vegetables. Fry for 3 minutes.',
    'Add 1 cup curd, 2 tsp biryani masala, red chilli and salt. Cook for 8 minutes until the vegetables are half done.',
    'Parboil the rice in salted water with whole spices until 70% done. Drain.',
    'Layer the rice over the vegetables. Top with fried onions, mint, coriander, ghee and saffron milk.',
    'Cover tightly and cook on very low heat for 20 minutes.',
    'Rest 5 minutes, then fluff gently and serve with raita.',
  ],
  muttonbiryani: [
    'Marinate 750 g mutton with 1 cup curd, 2 tbsp ginger-garlic paste, 2 tsp biryani masala, chilli, turmeric and salt for at least 4 hours.',
    'Pressure cook the mutton with ½ cup water for 5 whistles until almost tender.',
    'Fry 3 sliced onions in ghee until deep brown. Keep half for the top.',
    'Mix the cooked mutton with half the onions, mint and coriander. Reduce the liquid until it is a thick gravy.',
    'Soak 2 cups basmati for 30 minutes, then boil with whole spices and salt until 70% done. Drain.',
    'Layer the rice over the mutton. Add fried onions, ghee, saffron milk and a few drops of kewra water.',
    'Seal and cook on high for 3 minutes, then the lowest heat for 30 minutes.',
    'Rest 10 minutes and serve with raita and salan.',
  ],
  eggbiryani: [
    'Boil 6 eggs for 10 minutes, peel and make shallow cuts on each.',
    'Fry the eggs in 1 tbsp oil with ½ tsp chilli and turmeric until lightly blistered. Set aside.',
    'Soak 2 cups basmati for 30 minutes.',
    'Fry 2 sliced onions until golden. Add 1 tbsp ginger-garlic paste, 2 chopped tomatoes, 2 tsp biryani masala and salt. Cook until soft.',
    'Stir in ½ cup curd and cook 3 minutes. Add the eggs.',
    'Parboil the rice with whole spices until 70% done and drain.',
    'Layer the rice over the egg masala. Top with mint, coriander, fried onions and ghee.',
    'Cover tightly and cook on low heat for 20 minutes. Rest 5 minutes and serve.',
  ],
  dalmakhani: [
    'Wash ¾ cup whole urad dal and 2 tbsp rajma. Soak overnight.',
    'Pressure cook with 4 cups water and salt for 8 to 10 whistles until completely soft. Mash lightly.',
    'Heat 2 tbsp butter or ghee. Add 1 tsp cumin and 1 tbsp ginger-garlic paste.',
    'Add 1 cup tomato purée, 1 tsp Kashmiri chilli and cook for 8 minutes until the fat separates.',
    'Add the dal and 1 cup water. Simmer on low for at least 30 minutes, stirring often. The longer, the creamier.',
    'Stir in ½ cup milk or cream and 1 tsp crushed dried methi.',
    'Finish with a spoon of butter. Serve with naan, jeera rice or roti.',
  ],
  cholebhature: [
    'Soak 1½ cups kabuli chana overnight.',
    'Pressure cook with 2 tea bags, salt and 4 cups water for 5 to 6 whistles. The tea gives the dark colour. Remove the tea bags.',
    'Heat 3 tbsp oil. Fry 2 chopped onions until brown, then add 1 tbsp ginger-garlic paste.',
    'Add 2 chopped tomatoes and 2 tbsp chole masala. Cook until thick and oily.',
    'Add the chana with its water. Mash a few chickpeas and simmer for 15 minutes.',
    'For the bhature, knead 2 cups maida with ¼ cup curd, ½ tsp baking soda, 1 tsp sugar, salt and 1 tbsp oil into a soft dough. Rest for 2 hours.',
    'Roll each ball into an oval, a little thicker than a puri.',
    'Fry in very hot oil, pressing gently so it puffs up big. Flip once and fry until light golden.',
    'Serve the bhature hot with chole, sliced onion, lemon and pickle.',
  ],
  pavbhaji: [
    'Boil 3 potatoes, 1 cup cauliflower and ½ cup peas until soft. Drain and mash.',
    'Melt 3 tbsp butter in a wide pan. Add 1 chopped onion and cook until soft.',
    'Add 1 tbsp ginger-garlic paste and 1 chopped capsicum. Cook for 3 minutes.',
    'Add 4 chopped tomatoes, 2 tbsp pav bhaji masala, 1 tsp Kashmiri chilli and salt. Cook until mushy.',
    'Add the mashed vegetables and 1 cup water. Mash everything together with a masher while it simmers for 10 minutes.',
    'Finish with a knob of butter, lemon juice and coriander.',
    'Slit the pav, spread butter and a pinch of pav bhaji masala, and toast on the tawa until crisp.',
    'Serve the bhaji with pav, chopped onion and lemon.',
  ],
  misalpav: [
    'Cook 2 cups moth or moong sprouts with salt and turmeric until just soft, keeping their shape.',
    'For the masala, roast 1 sliced onion and ¼ cup dry coconut until brown. Grind with ginger, garlic and a little water.',
    'Heat 3 tbsp oil. Add mustard seeds, hing and curry leaves, then 1 chopped onion.',
    'Add 1 chopped tomato, the ground masala, 2 tsp misal or goda masala and 2 tsp red chilli. Cook until the oil floats.',
    'Add 4 cups water and salt and boil for 10 minutes to make the spicy tarri.',
    'Add half of the tarri to the sprouts and simmer for 5 minutes.',
    'To serve, put sprouts in a bowl, pour tarri on top, and add farsan, chopped onion, coriander and lemon.',
    'Serve with soft pav on the side.',
  ],
  shahipaneer: [
    'Cut 300 g paneer into cubes and soak in warm water so it stays soft.',
    'Boil 2 onions, 3 tomatoes and 15 cashews in a little water for 8 minutes. Cool and blend to a smooth paste.',
    'Heat 2 tbsp ghee. Add bay leaf, 2 cardamom and 1 tbsp ginger-garlic paste.',
    'Add the paste, 1 tsp Kashmiri chilli, ½ tsp garam masala and salt. Cook on low for 10 minutes, stirring.',
    'Add ½ cup milk and simmer for 2 minutes until creamy.',
    'Add the paneer, a pinch of sugar and crushed dried methi. Simmer 2 minutes.',
    'Finish with a spoon of cream and serve with naan or pulao.',
  ],
  kadaipaneer: [
    'Dry-roast 2 tsp coriander seeds and 3 dry red chillies, then crush them coarsely. This is the kadai masala.',
    'Cut 300 g paneer, 1 capsicum and 1 onion into squares.',
    'Heat 1 tbsp oil and toss the capsicum and onion squares on high heat for 2 minutes. Set aside.',
    'In 2 tbsp oil, fry 1 chopped onion until golden. Add 1 tbsp ginger-garlic paste.',
    'Add 3 chopped tomatoes and cook until soft. Add the kadai masala, ½ tsp turmeric and salt.',
    'Add ¼ cup water, then the paneer and the vegetables. Toss for 3 minutes.',
    'Finish with dried methi, garam masala and coriander. Serve with roti.',
  ],
  paneerbuttermasala: [
    'Cut 300 g paneer into cubes.',
    'Cook 4 tomatoes, 1 onion and 12 cashews in a little water for 10 minutes. Blend smooth.',
    'Melt 2 tbsp butter. Add 1 tbsp ginger-garlic paste and cook for 1 minute.',
    'Add the purée, 1 tsp Kashmiri chilli, ½ tsp garam masala and salt. Simmer for 8 minutes.',
    'Stir in ½ cup milk or cream and 1 tsp sugar.',
    'Add the paneer and crushed dried methi. Simmer for 3 minutes.',
    'Finish with butter and serve with naan or jeera rice.',
  ],
  chillipaneer: [
    'Cut 250 g paneer into cubes. Coat with 2 tbsp maida, 1 tbsp cornflour, salt, pepper and 2 tbsp water.',
    'Shallow fry the paneer in hot oil until golden on all sides. Drain.',
    'In 1 tbsp oil on high heat, stir-fry 1 tbsp chopped garlic and 2 slit green chillies for 30 seconds.',
    'Add 1 onion and 1 capsicum cut into squares. Toss for 2 minutes so they stay crunchy.',
    'Add 1 tbsp soy sauce, 1 tbsp chilli sauce, 1 tbsp tomato ketchup and 1 tsp vinegar.',
    'For gravy, add ½ cup water mixed with 1 tsp cornflour and cook until glossy. For dry, skip this.',
    'Add the paneer, toss to coat and finish with spring onion greens.',
  ],
  malaikofta: [
    'Boil and mash 3 potatoes. Mix with 150 g grated paneer, 2 tbsp cornflour, salt and chopped cashews.',
    'Shape into 12 smooth balls. Fry in medium-hot oil until golden. Drain.',
    'Cook 2 onions, 4 tomatoes and 15 cashews in a little water for 10 minutes. Blend to a smooth paste.',
    'Heat 2 tbsp ghee with whole spices and 1 tbsp ginger-garlic paste.',
    'Add the paste, Kashmiri chilli, garam masala and salt. Cook for 10 minutes.',
    'Add ½ cup milk or cream and a pinch of sugar. Simmer until creamy.',
    'Put the koftas in the serving bowl and pour the hot gravy over just before serving, so they do not break.',
  ],
  dumaloo: [
    'Boil 500 g small potatoes until just done. Peel and prick all over with a fork.',
    'Fry the potatoes in oil until golden all over. Set aside.',
    'Whisk 1 cup curd with 2 tsp Kashmiri chilli, 1 tsp fennel powder and 1 tsp ginger powder.',
    'Heat 2 tbsp oil with 1 bay leaf, 2 cloves, 2 cardamom and a pinch of hing.',
    'Lower the heat and add the curd, stirring all the time so it does not split.',
    'Add 1 cup water and salt. Bring to a gentle simmer.',
    'Add the potatoes, cover and cook on low for 15 minutes until the gravy is thick and red.',
    'Finish with garam masala and serve with rice or roti.',
  ],
  navratankorma: [
    'Cut carrot, beans, potato and cauliflower into small even pieces. Add peas. Boil until just tender and drain.',
    'Lightly fry 100 g paneer cubes and 2 tbsp cashews in ghee. Set aside.',
    'Blend 1 boiled onion with 15 cashews into a smooth white paste.',
    'Heat 2 tbsp ghee with cardamom and cinnamon. Add 1 tsp ginger paste.',
    'Add the paste and cook on low for 5 minutes. It should stay pale.',
    'Add 1 cup milk, salt and a pinch of sugar. Simmer until creamy.',
    'Add the vegetables and paneer. Simmer 3 minutes.',
    'Top with a few pineapple pieces or raisins if you like, and serve with naan or pulao.',
  ],
  kadhipakora: [
    'Whisk 2 cups sour curd, 4 tbsp besan, ½ tsp turmeric, salt and 4 cups water until smooth.',
    'For pakoras, mix ¾ cup besan, 1 sliced onion, green chilli, ajwain, salt and a little water into a thick batter.',
    'Fry small spoonfuls of batter in hot oil until golden. Drain.',
    'Heat 1 tbsp oil. Add cumin, mustard seeds, methi seeds, 2 dry red chillies and curry leaves.',
    'Pour in the curd mixture and bring to a boil, stirring all the time.',
    'Lower the heat and simmer for 25 to 30 minutes until it thickens and loses the raw besan taste.',
    'Add the pakoras 5 minutes before serving so they soak up the kadhi.',
    'Serve hot with steamed rice.',
  ],
  tandoorichicken: [
    'Make deep cuts in 1 kg chicken legs. Rub with lemon juice, salt and 1 tsp Kashmiri chilli. Rest 20 minutes.',
    'Mix ¾ cup thick curd, 2 tbsp ginger-garlic paste, 2 tsp tandoori masala, 1 tsp garam masala, 2 tbsp mustard oil and salt.',
    'Coat the chicken well, pushing the marinade into the cuts. Refrigerate for at least 4 hours or overnight.',
    'Heat the oven to 220°C. Place the chicken on a rack over a tray.',
    'Bake for 25 to 30 minutes, turning once and basting with butter.',
    'Grill for the last 3 minutes for charred edges. Check the thickest part is cooked through.',
    'Serve with onion rings, lemon and green chutney.',
  ],
  chickentikka: [
    'Marinate 500 g boneless chicken with ½ cup curd, ginger-garlic paste, chilli, garam masala, lemon and salt for 1 hour.',
    'Grill or pan-sear the chicken until charred on the edges. Set aside.',
    'Heat 2 tbsp oil. Fry 2 chopped onions until golden.',
    'Add 1 tbsp ginger-garlic paste, then 3 tomatoes and 8 cashews. Cook until soft, then blend smooth.',
    'Return to the pan with 1 tsp Kashmiri chilli, 1 tsp coriander powder and salt. Simmer 5 minutes.',
    'Add the chicken tikka, ½ cup cream or milk and dried methi.',
    'Simmer for 5 minutes and serve with naan.',
  ],
  kadaichicken: [
    'Dry-roast 2 tsp coriander seeds and 4 dry red chillies, then crush coarsely.',
    'Heat 3 tbsp oil. Fry 2 chopped onions until golden.',
    'Add 1 tbsp ginger-garlic paste and 750 g chicken. Sear on high for 5 minutes.',
    'Add 3 chopped tomatoes, the crushed masala, turmeric and salt.',
    'Cover and cook for 15 minutes until the chicken is tender and the masala is thick.',
    'Add 1 capsicum cut into squares and toss for 3 minutes.',
    'Finish with garam masala, dried methi, ginger strips and coriander.',
  ],
  chickenkorma: [
    'Marinate 750 g chicken with 1 cup curd, salt and 1 tsp ginger-garlic paste for 30 minutes.',
    'Fry 2 sliced onions in ghee until golden. Blend them with 15 cashews and a little water.',
    'Heat 2 tbsp ghee with cardamom, cloves, cinnamon and bay leaf.',
    'Add the chicken and cook on medium for 8 minutes.',
    'Add the onion-cashew paste, coriander powder, white pepper and salt.',
    'Add ½ cup water, cover and simmer for 20 minutes until tender.',
    'Finish with a pinch of garam masala and saffron or kewra water. Serve with naan.',
  ],
  chillichicken: [
    'Coat 500 g boneless chicken with 1 egg, 2 tbsp maida, 2 tbsp cornflour, soy sauce, pepper and salt.',
    'Deep fry the pieces until golden and crisp. Drain.',
    'Heat 1 tbsp oil on high. Add chopped garlic, ginger and green chillies.',
    'Add onion and capsicum squares and toss for 2 minutes.',
    'Add 1 tbsp soy sauce, 1 tbsp chilli sauce, 1 tbsp ketchup and 1 tsp vinegar.',
    'For gravy, add ½ cup water with 1 tsp cornflour and cook until glossy.',
    'Add the chicken, toss well and finish with spring onion greens.',
  ],
  fishfry: [
    'Clean 500 g fish slices (surmai, pomfret or rohu) and pat dry.',
    'Rub with lemon juice, salt and turmeric. Rest 10 minutes.',
    'Mix 2 tsp red chilli, 1 tsp coriander powder, 1 tsp ginger-garlic paste and a little oil into a paste. Coat the fish.',
    'Rest for 20 minutes.',
    'Press both sides of each slice into rava mixed with a little rice flour.',
    'Shallow fry in hot oil on medium for 3 to 4 minutes on each side until crisp.',
    'Serve hot with onion rings and lemon.',
  ],
  goanfishcurry: [
    'Rub 500 g fish pieces with salt and turmeric. Rest 10 minutes.',
    'Grind 1 cup grated coconut, 6 Kashmiri chillies, 1 tsp coriander seeds, ½ tsp cumin, 4 garlic cloves and a small piece of tamarind with water to a smooth paste.',
    'Heat 2 tbsp oil and fry 1 chopped onion until soft.',
    'Add 1 chopped tomato and cook until soft.',
    'Add the coconut paste and 2 cups water. Simmer for 8 minutes.',
    'Add the fish and slit green chillies. Simmer gently for 6 to 8 minutes without stirring hard.',
    'Serve with steamed rice.',
  ],
  keemamatar: [
    'Heat 3 tbsp oil with 1 bay leaf, cumin and whole spices.',
    'Fry 2 chopped onions until golden. Add 1 tbsp ginger-garlic paste.',
    'Add 500 g mutton keema. Break it up and fry on high for 8 minutes until browned.',
    'Add 2 chopped tomatoes, chilli, coriander powder, turmeric and salt. Cook until the oil separates.',
    'Add 1 cup peas and ½ cup water. Cover and cook for 20 minutes, or 3 whistles in a cooker.',
    'Cook uncovered until dry. Finish with garam masala and coriander.',
    'Serve with roti or pav.',
  ],
  roganjosh: [
    'Wash 750 g mutton on the bone.',
    'Heat 4 tbsp oil until smoking, then lower the heat. Add cardamom, cloves, cinnamon, bay leaf and a pinch of hing.',
    'Add the mutton and sear on high for 10 minutes until browned.',
    'Whisk 1 cup curd with 3 tsp Kashmiri chilli, 2 tsp fennel powder and 1 tsp ginger powder.',
    'Lower the heat and add the curd slowly, stirring, so it does not split.',
    'Add 2 cups water and salt. Cover and cook on low for 60 to 75 minutes, or 6 whistles in a cooker.',
    'Simmer uncovered until the gravy is thick and deep red. Finish with garam masala.',
  ],
  bisibelebath: [
    'Wash ½ cup rice and ½ cup toor dal together. Pressure cook with 4 cups water and turmeric for 4 whistles until mushy.',
    'Cook carrot, beans and peas in a little water with salt until tender.',
    'Soak a lemon-sized ball of tamarind in warm water and squeeze out the juice.',
    'Add the tamarind water, 3 tbsp bisi bele bath powder and a little jaggery to the vegetables. Boil for 5 minutes.',
    'Add the rice-dal and mix well. Add hot water to make it porridge-like, because it thickens as it sits.',
    'Make a tempering of ghee, mustard seeds, cashews, curry leaves and dry red chillies.',
    'Pour it over and serve hot with boondi or papad.',
  ],
  curdrice: [
    'Cook 1 cup rice with extra water until very soft. Mash it lightly while warm.',
    'Cool the rice, then mix in 2 cups curd, ½ cup milk and salt.',
    'Add grated cucumber or carrot and chopped coriander.',
    'Heat 1 tbsp oil. Add mustard seeds, urad dal, chopped ginger, green chilli, curry leaves and a pinch of hing.',
    'Pour the tempering over the rice and mix.',
    'Serve cool with pickle. Add a little milk before serving if it thickens.',
  ],
  vegpulao: [
    'Wash 1½ cups basmati rice and soak for 20 minutes.',
    'Heat 2 tbsp ghee with bay leaf, 1 tsp cumin, 3 cloves, 2 cardamom and cinnamon.',
    'Add 1 sliced onion and fry until light golden.',
    'Add carrot, beans and peas and fry for 3 minutes.',
    'Add the drained rice and fry gently for 1 minute.',
    'Add 2¾ cups hot water and salt. Bring to a boil.',
    'Cover and cook on low for 12 minutes. Rest 5 minutes before fluffing.',
  ],
  friedrice: [
    'Cook 1½ cups rice so the grains stay separate. Spread out and cool completely; day-old rice works best.',
    'Chop cabbage, carrot, beans, capsicum and spring onions very finely.',
    'Heat 2 tbsp oil until smoking. Add chopped garlic and stir for 20 seconds.',
    'Add the hard vegetables first and stir-fry on high for 2 minutes, then the rest for 1 minute.',
    'Add the rice, 1 tbsp soy sauce, 1 tsp vinegar, ½ tsp pepper and salt.',
    'Toss on high heat for 2 minutes so every grain is coated.',
    'Finish with spring onion greens and serve with manchurian or chilli paneer.',
  ],
  hakkanoodles: [
    'Boil 200 g noodles in salted water until just done. Drain, rinse in cold water and toss with 1 tsp oil.',
    'Slice cabbage, capsicum, carrot and onion into thin strips.',
    'Heat 2 tbsp oil until very hot. Add chopped garlic and green chilli.',
    'Add the vegetables and stir-fry on high for 2 minutes. They should stay crunchy.',
    'Add the noodles, 1 tbsp soy sauce, 1 tsp vinegar, 1 tsp chilli sauce, pepper and salt.',
    'Toss with two spatulas for 2 minutes.',
    'Finish with spring onion greens and serve hot.',
  ],
  vegmanchurian: [
    'Grate 2 cups cabbage and 1 carrot. Squeeze out a little water.',
    'Mix with spring onion, garlic, salt, pepper, 4 tbsp maida and 3 tbsp cornflour to a firm mix.',
    'Shape into small balls and deep fry until golden. Drain.',
    'Heat 1 tbsp oil. Add chopped garlic, ginger and green chillies.',
    'Add chopped onion and capsicum and toss for 1 minute.',
    'Add 1 tbsp soy sauce, 1 tbsp chilli sauce, 1 tbsp ketchup and 1 cup water mixed with 1 tbsp cornflour. Stir until glossy.',
    'Add the balls just before serving and top with spring onion greens.',
  ],
  gobimanchurian: [
    'Cut 1 cauliflower into small florets. Blanch in hot salted water for 3 minutes and drain.',
    'Make a batter of 4 tbsp maida, 3 tbsp cornflour, ginger-garlic paste, chilli, salt and water.',
    'Coat the florets and deep fry until crisp and golden. Drain.',
    'Heat 1 tbsp oil. Add chopped garlic, ginger and green chillies.',
    'Add onion and capsicum and toss on high heat.',
    'Add soy sauce, chilli sauce, ketchup and a little vinegar.',
    'Add the gobi, toss quickly so it stays crisp, and serve straight away.',
  ],
  undhiyu: [
    'For the methi muthia, mix ½ cup besan, 1 cup chopped methi, 2 tbsp atta, sugar, salt, chilli and 1 tbsp oil. Shape small dumplings and fry until golden.',
    'Grind ½ cup grated coconut, 1 cup coriander, green chillies, ginger, 2 tbsp sugar, lemon juice and salt into a coarse green masala.',
    'Cut small brinjals with a cross at the bottom and stuff with some masala.',
    'Cut potatoes, sweet potato and surti papdi or beans into pieces. Mix them with the rest of the masala.',
    'Heat 4 tbsp oil with ajwain and a pinch of hing in a heavy pot.',
    'Add the beans and potatoes first, then the brinjals on top. Sprinkle a little water.',
    'Cover and cook on low for 30 minutes, gently shaking the pot now and then.',
    'Add the muthia and cook 5 more minutes. Serve hot with puri.',
  ],
  dalbaati: [
    'For baati, mix 2 cups atta, ¼ cup rava, ½ tsp ajwain, salt and ¼ cup ghee. Knead to a firm dough with water.',
    'Shape into 8 balls and make a dent on top of each.',
    'Bake at 200°C for 30 to 35 minutes, turning once, until golden and cracked.',
    'While warm, press each baati gently and dip it in melted ghee.',
    'For the dal, pressure cook toor, moong and chana dal with turmeric and salt for 4 whistles.',
    'Heat ghee with cumin, hing, dry red chillies, ginger and 1 chopped tomato. Add red chilli powder.',
    'Pour the tempering into the dal and simmer for 5 minutes.',
    'Serve the baati broken into pieces with dal poured over and extra ghee.',
  ],
  littichokha: [
    'For the filling, mix 1 cup sattu or roasted chana dal powder with chopped onion, garlic, ginger, ajwain, pickle oil, lemon and salt.',
    'Knead 2 cups atta with salt and water into a firm dough.',
    'Stuff each ball of dough with 2 spoons of filling and seal well.',
    'Bake at 200°C for 30 minutes, or cook on coals, until hard and golden. Dip in ghee.',
    'For chokha, roast 1 brinjal, 2 tomatoes and 2 boiled potatoes over a flame until charred. Peel.',
    'Mash them together with mustard oil, chopped onion, garlic, green chilli and salt.',
    'Serve the litti hot with chokha.',
  ],
  aloogobi: [
    'Cut 1 cauliflower into florets and 2 potatoes into cubes.',
    'Heat 3 tbsp oil. Add 1 tsp cumin and 1 tsp chopped ginger.',
    'Add the potatoes and cook for 5 minutes.',
    'Add the cauliflower, ½ tsp turmeric, 1 tsp coriander powder, chilli and salt.',
    'Cover and cook on low for 12 minutes, stirring gently once or twice.',
    'Add 1 chopped tomato and cook uncovered until the vegetables are tender and dry.',
    'Finish with garam masala, amchur and coriander.',
  ],
  aloomatar: [
    'Peel and cube 3 potatoes.',
    'Heat 2 tbsp oil with cumin. Add 1 chopped onion and fry until golden.',
    'Add 1 tsp ginger-garlic paste and 2 chopped tomatoes. Cook until soft.',
    'Add turmeric, chilli, coriander powder and salt.',
    'Add the potatoes, 1 cup peas and 2 cups water.',
    'Cover and cook for 15 minutes, or 2 whistles, until the potatoes are soft.',
    'Mash a few potatoes to thicken the gravy. Finish with garam masala and coriander.',
  ],
  mixveg: [
    'Cut carrot, beans, cauliflower, potato and capsicum into even pieces. Add peas.',
    'Heat 2 tbsp oil with cumin. Add 1 chopped onion and fry until soft.',
    'Add 1 tsp ginger-garlic paste and 1 chopped tomato.',
    'Add turmeric, chilli, coriander powder and salt.',
    'Add the vegetables, sprinkle water, cover and cook on low for 12 minutes.',
    'Cook uncovered until dry. Finish with garam masala and kasuri methi.',
  ],
  avial: [
    'Cut carrot, beans, raw banana, pumpkin and drumstick into finger-length pieces.',
    'Cook them with turmeric, salt and ½ cup water until just tender.',
    'Grind 1 cup coconut, 2 green chillies and 1 tsp cumin to a coarse paste.',
    'Add the paste to the vegetables and cook 3 minutes.',
    'Lower the heat and stir in ½ cup beaten sour curd. Do not boil after this.',
    'Pour over 1 tbsp coconut oil and a handful of curry leaves. Cover for 5 minutes and serve.',
  ],
  rasam: [
    'Cook 2 tbsp toor dal with turmeric until mushy, then whisk with 2 cups water.',
    'Squeeze a small ball of tamarind soaked in warm water.',
    'Boil 2 chopped tomatoes with the tamarind water, 2 tsp rasam powder, crushed garlic and salt for 8 minutes.',
    'Add the dal water and bring just to a froth. Do not boil hard.',
    'Heat 1 tsp ghee with mustard seeds, cumin, dry red chilli, hing and curry leaves.',
    'Pour the tempering over the rasam and add coriander.',
    'Serve hot with rice or drink it like soup.',
  ],
  chicken65: [
    'Cut 500 g boneless chicken into small pieces.',
    'Marinate with 2 tbsp curd, 1 tbsp ginger-garlic paste, 2 tsp Kashmiri chilli, lemon, salt, 2 tbsp maida and 2 tbsp cornflour for 30 minutes.',
    'Deep fry in batches on medium-high heat until crisp and deep red, about 5 minutes.',
    'Heat 1 tbsp oil. Add chopped garlic, slit green chillies and curry leaves.',
    'Add the fried chicken and toss with a pinch of chilli.',
    'Serve hot with onion and lemon.',
  ],
  naan: [
    'Mix 2 cups maida, 1 tsp sugar, ½ tsp baking powder, ¼ tsp baking soda and salt.',
    'Add ¼ cup curd and 1 tbsp oil. Knead with warm milk into a soft, sticky dough.',
    'Cover and rest for 2 hours.',
    'Divide into balls. Roll each into a teardrop shape about ¼ inch thick.',
    'Wet one side with water. Place it wet side down on a very hot iron tawa.',
    'When bubbles appear, turn the tawa upside down over a flame so the top chars.',
    'Brush with butter and garlic and serve hot.',
  ],
  lacchaparatha: [
    'Knead 2 cups atta with salt and water into a soft dough. Rest 20 minutes.',
    'Roll a ball into a thin large round.',
    'Spread ghee all over and dust lightly with flour.',
    'Pleat it like a paper fan from one end to the other.',
    'Roll the pleated strip into a spiral and tuck the end under.',
    'Roll it out gently into a 6-inch round.',
    'Cook on a hot tawa with ghee on both sides until golden. Crush it lightly in your hands to open the layers.',
  ],
  puri: [
    'Mix 2 cups atta, salt, 1 tsp rava and 1 tbsp oil.',
    'Knead with water into a stiff dough. Rest 15 minutes.',
    'Divide into small balls and roll into 4-inch rounds, using a drop of oil instead of flour.',
    'Heat oil until a pinch of dough rises immediately.',
    'Slide in one puri and press gently with the spoon until it puffs.',
    'Flip, fry for a few seconds until light golden, and drain.',
  ],
  tandooriroti: [
    'Mix 2 cups atta with salt, 2 tbsp curd and ½ tsp baking soda.',
    'Knead with water into a soft dough. Rest for 1 hour.',
    'Roll each ball into a thick round.',
    'Wet one side with water and stick it, wet side down, on a hot iron tawa.',
    'When it bubbles, turn the tawa over a direct flame to cook the top until charred spots appear.',
    'Remove, brush with ghee or butter and serve.',
  ],
  lemonrice: [
    'Cook 1 cup rice so the grains are separate. Spread out to cool.',
    'Heat 2 tbsp oil. Add mustard seeds, 1 tsp chana dal and 1 tsp urad dal.',
    'Add 2 tbsp peanuts and fry until crunchy.',
    'Add green chillies, curry leaves, ginger, ½ tsp turmeric and a pinch of hing.',
    'Turn off the heat and add the juice of 1 large lemon and salt.',
    'Add the rice and mix gently so every grain turns yellow. Serve warm or cold.',
  ],
  gulabjamun: [
    'Make syrup: boil 1½ cups sugar with 1½ cups water for 5 minutes. Add cardamom and a few drops of rose water. Keep it warm.',
    'Mix 1 cup milk powder, 3 tbsp maida, a pinch of baking soda and 1 tbsp ghee.',
    'Add milk a spoon at a time to make a soft, smooth dough. Do not knead hard.',
    'Rest 10 minutes. Roll into 16 small balls with no cracks.',
    'Heat ghee or oil on low. The balls should rise slowly when dropped in.',
    'Fry on low heat, rolling them all the time, until deep brown, about 8 minutes.',
    'Drop them straight into the warm syrup. Soak for at least 1 hour before serving.',
  ],
  gajarhalwa: [
    'Grate 1 kg red carrots.',
    'Cook the carrots with 1 litre milk in a heavy pan, stirring often, until the milk is completely absorbed, about 40 minutes.',
    'Add ¾ cup sugar. It will turn liquid again; keep stirring until dry.',
    'Add 4 tbsp ghee and cook for 10 minutes until it shines.',
    'Add cardamom powder and fried cashews and raisins.',
    'Serve warm, with khoya or vanilla ice cream if you like.',
  ],
  besanladoo: [
    'Heat ½ cup ghee in a heavy pan on low.',
    'Add 2 cups besan and roast, stirring all the time, for 20 to 25 minutes until it smells nutty and turns golden brown.',
    'Take it off the heat and cool until just warm.',
    'Add 1 cup powdered sugar, cardamom powder and chopped cashews.',
    'Mix well and press handfuls into round ladoos.',
    'Store in an airtight box for up to 2 weeks.',
  ],
  semiyapayasam: [
    'Fry 2 tbsp cashews and raisins in 1 tbsp ghee. Set aside.',
    'In the same pan, roast ½ cup vermicelli until golden.',
    'Add 4 cups milk and bring to a boil.',
    'Simmer for 10 minutes, stirring, until the vermicelli is soft.',
    'Add ½ cup sugar and cardamom powder. Simmer 5 minutes.',
    'Add the cashews and raisins. Serve warm or chilled; it thickens as it cools.',
  ],
  shrikhand: [
    'Tie 1 kg curd in a muslin cloth and hang it in the fridge for 6 to 8 hours to drain all the water.',
    'You should have about 2 cups of thick hung curd.',
    'Whisk it with ¾ cup powdered sugar until completely smooth.',
    'Add a pinch of saffron soaked in warm milk and cardamom powder.',
    'Chill for 1 hour. Top with chopped pistachios and serve with puri.',
  ],
  moongdalhalwa: [
    'Soak 1 cup moong dal for 4 hours. Drain and grind coarsely with very little water.',
    'Heat ¾ cup ghee in a heavy pan. Add the ground dal.',
    'Cook on low heat, stirring all the time, for 30 to 40 minutes. It will turn from sticky to grainy and golden.',
    'Meanwhile warm 1 cup milk with 1 cup sugar and saffron.',
    'Add the milk carefully because it will splutter. Keep stirring until absorbed.',
    'Cook until the ghee separates. Add cardamom and nuts and serve warm.',
  ],
  kulfi: [
    'Boil 1 litre full-fat milk in a heavy pan and simmer, stirring often, until it reduces to a third, about 45 minutes.',
    'Scrape the cream from the sides back into the milk.',
    'Add ⅓ cup sugar and simmer 5 minutes.',
    'Add cardamom powder, saffron and chopped pistachios and cashews.',
    'Cool completely, then pour into kulfi moulds or small cups.',
    'Freeze for 8 hours. Dip the mould in warm water to unmould and serve.',
  ],
  jalebi: [
    'Mix 1 cup maida, 2 tbsp curd, a pinch of turmeric and water into a thick, smooth batter. Ferment for 8 to 12 hours.',
    'Make syrup: boil 1½ cups sugar with ¾ cup water to one-string consistency. Add saffron and lemon juice. Keep warm.',
    'Beat the batter well and fill it into a squeeze bottle or a cloth with a small hole.',
    'Heat oil about 2 cm deep on medium.',
    'Squeeze the batter in spirals, from the centre outwards.',
    'Fry until crisp and light golden, turning once.',
    'Dip in warm syrup for 30 seconds and serve hot.',
  ],
  ravaladoo: [
    'Roast 1 cup rava in 3 tbsp ghee on low heat until fragrant, about 8 minutes.',
    'Add ¼ cup grated coconut and roast 2 more minutes.',
    'Add ¾ cup powdered sugar, cardamom and fried cashews and raisins.',
    'Sprinkle 3 to 4 tbsp warm milk and mix.',
    'While still warm, press into small ladoos. Add a little more milk if they do not hold.',
  ],
  coconutladoo: [
    'Heat 1 tsp ghee and roast 2 cups grated coconut for 3 minutes.',
    'Add 1 cup milk and ½ cup sugar.',
    'Cook on low, stirring, until the mix leaves the sides of the pan, about 15 minutes.',
    'Add cardamom powder and chopped nuts.',
    'Cool slightly, then roll into small balls. Roll in dry coconut to finish.',
  ],
  mysorepak: [
    'Sift 1 cup besan. Melt 1½ cups ghee and keep it hot.',
    'Mix the besan with ½ cup of the hot ghee into a smooth paste.',
    'Boil 1½ cups sugar with ½ cup water to one-string consistency.',
    'Add the besan paste to the syrup, stirring all the time.',
    'Add the remaining hot ghee a ladle at a time. The mix will bubble and froth.',
    'When it turns porous and leaves the sides, pour into a greased tray.',
    'Cut into pieces while warm and let it set completely.',
  ],
};
