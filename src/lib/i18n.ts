import { useStore } from './store';
import type { Recipe } from '../data/recipes';

// English text is the key. Anything missing falls back to English.
const HI: Record<string, string> = {
  'Aaj kya banau? Sorted for the week.': 'आज क्या बनाऊँ? पूरा हफ़्ता तय।',
  'Your family sets its food choices once. Your cook sees the menu in her language.': 'परिवार अपनी पसंद एक बार बताए। कुक अपनी भाषा में मेनू देखे।',
  'Continue with phone number': 'फ़ोन नंबर से आगे बढ़ें', 'Continue with Google': 'Google से आगे बढ़ें', 'Continue with Apple': 'Apple से आगे बढ़ें',
  'Cook from home': 'घर में जो है, उससे बनाएँ', 'items at home': 'चीज़ें घर में', 'Uses': 'इसमें लगेगा', 'Buy': 'खरीदें',
  'Cook this for': 'यह बनाएँ:', 'Ready to cook': 'अभी बन सकता है', 'Buy one thing': 'बस एक चीज़ लानी है',
  'See the recipe': 'रेसिपी देखें', 'Open Ration': 'राशन खोलें', 'What can I cook from home?': 'घर में जो है, उससे क्या बनाऊँ?',
  'Tick what you already have at home on the Ration page, and dishes you can make will show here.': 'राशन पेज पर जो घर में है उस पर टिक करें, फिर यहाँ दिखेगा कि क्या बन सकता है।',
  'Nothing fits with what is at home. Tick more items on the Ration page.': 'घर के सामान से कुछ नहीं बनता। राशन पेज पर और चीज़ें टिक करें।',
  'Oil, ghee, sugar and seeds are taken as always at home. Dishes that use up vegetables and dairy come first.': 'तेल, घी, चीनी और बीज हमेशा घर में माने गए हैं। सब्ज़ी और दूध-दही पहले खत्म करने वाले व्यंजन ऊपर हैं।',
  'Signed in with Google': 'Google से साइन इन है', 'Sign out': 'साइन आउट करें',
  'Tap again to sign out. Your plan stays in your Google account.': 'साइन आउट के लिए फिर से दबाएँ। आपका प्लान Google खाते में सुरक्षित रहेगा।',
  'Continue without signing in': 'बिना साइन इन किए आगे बढ़ें', 'Get started': 'शुरू करें',
  'Sign in with Google to keep your plan if you change phones.': 'Google से साइन इन करें, ताकि फ़ोन बदलने पर भी आपका प्लान बना रहे।',
  'Your plan is saved on this phone. Google sign-in comes in the installed app.': 'आपका प्लान इसी फ़ोन में सेव है। Google साइन इन इंस्टॉल किए गए ऐप में मिलेगा।',
  'I am a cook and I have an invite': 'मैं कुक हूँ और मेरे पास निमंत्रण है',
  'Language': 'भाषा', 'Next': 'आगे', 'Skip': 'छोड़ें', 'Back': 'वापस', 'Done': 'हो गया',
  'What does your family eat?': 'आपका परिवार क्या खाता है?', 'Who are we cooking for?': 'खाना किसके लिए बनेगा?', 'What do you like to eat?': 'आपको क्या पसंद है?',
  'Which days are non-veg?': 'किस दिन नॉन-वेज?', 'No onion, no garlic': 'बिना प्याज़-लहसुन',
  'Adults': 'बड़े', 'Children': 'बच्चे', 'Seniors': 'बुज़ुर्ग', 'Any health focus?': 'सेहत का कोई ध्यान?', 'Never put these in the plan': 'ये कभी न रखें',
  'Cuisines at home': 'घर का खाना', 'Family favourites': 'परिवार की पसंद', 'Cooking time for one meal': 'एक बार का पकाने का समय',
  'Create my week': 'मेरा हफ़्ता बनाएं', 'I will build it myself': 'मैं खुद बनाऊँगा',
  'Your week is ready': 'आपका हफ़्ता तैयार है', 'Continue': 'आगे बढ़ें', 'Change my answers': 'जवाब बदलें', 'What this plan follows': 'यह प्लान क्या मानता है',
  'Add your cook': 'अपनी कुक जोड़ें', 'Add my cook': 'कुक जोड़ें', 'Skip for now': 'अभी छोड़ें',
  "Today's menu": 'आज का मेनू', 'Breakfast': 'नाश्ता', 'Lunch': 'दोपहर', 'Dinner': 'रात', 'Per adult today': 'आज प्रति वयस्क',
  'Today': 'आज', 'Week': 'हफ़्ता', 'Feed': 'नया', 'Ration': 'राशन', 'My home': 'मेरा घर',
  'Remake week': 'हफ़्ता फिर बनाएं', 'Swap': 'बदलें', 'Add a dish': 'डिश जोड़ें', 'Add my own dish': 'अपनी डिश जोड़ें', 'Use this': 'यही रखें', 'Show 4 more': '4 और दिखाएं',
  'Ingredients': 'सामग्री', 'Steps': 'तरीका', 'Servings': 'कितने लोग', 'Watch the video': 'वीडियो देखें', 'Send to cook': 'कुक को भेजें',
  'Health this week': 'इस हफ़्ते की सेहत', 'Two small fixes': 'दो छोटे सुधार', 'Fix my week': 'हफ़्ता सुधारें',
  'Whole month': 'पूरा महीना', 'Fresh this week': 'इस हफ़्ते ताज़ा', 'Share list on WhatsApp': 'WhatsApp पर सूची भेजें', 'Tick what you already have at home.': 'जो घर में है उस पर निशान लगाएं।',
  'New this week': 'इस हफ़्ते नया', 'Add to my week': 'हफ़्ते में जोड़ें',
  'Food choices': 'खाने की पसंद', 'Family and health': 'परिवार और सेहत', 'Taste and time': 'स्वाद और समय', 'Occasions I follow': 'मेरे त्योहार', 'Download my data': 'मेरा डेटा लें',
  'Tap a meal to change it. Hold a dish and drag it onto another meal to swap them.': 'बदलने के लिए किसी भोजन पर टैप करें। अदला-बदली के लिए डिश को दबाकर दूसरे भोजन पर खींचें।',
  'A breakfast dish stays at breakfast.': 'नाश्ते की डिश नाश्ते में ही रहेगी।', 'Only breakfast dishes go at breakfast.': 'नाश्ते में सिर्फ़ नाश्ते की डिश जाती है।',
  'That day does not allow this dish in your food choices.': 'आपकी पसंद के हिसाब से उस दिन यह डिश नहीं बनती।',
  'Up next': 'अगला', 'Dishes from what you have in the kitchen': 'रसोई में जो है, उससे बनने वाले व्यंजन', 'g protein': 'ग्राम प्रोटीन', 'g fibre': 'ग्राम फ़ाइबर',
  'to buy': 'खरीदना है', 'at home': 'घर में', 'Everything is at home': 'सब कुछ घर में है', 'Show ticked': 'टिक वाले दिखाएँ', 'Hide ticked': 'टिक वाले छिपाएँ',
  'Cook says these are finished': 'कुक के अनुसार ये खत्म हैं', 'Tap one when you have bought it.': 'खरीदने के बाद उस पर टैप करें।', 'finished': 'खत्म',
  'For you': 'आपके लिए', 'High protein': 'ज़्यादा प्रोटीन', 'Under 20 min': '20 मिनट से कम', 'Millets': 'मोटा अनाज', 'protein': 'प्रोटीन',
  'Six picks, changing every week': 'हर हफ़्ते छह नए व्यंजन', 'Pick of the week': 'इस हफ़्ते की पसंद', 'More to try': 'और आज़माएँ',
  'Already in your week': 'पहले से आपके हफ़्ते में है', 'In your week': 'हफ़्ते में है', 'Nothing matches this filter with your food choices.': 'आपकी पसंद में इस फ़िल्टर से कुछ नहीं मिला।',
  'Vegetarian': 'शाकाहारी', 'Eggetarian': 'अंडा-शाकाहारी', 'Non-veg': 'मांसाहारी', 'Jain': 'जैन', 'Vegan': 'वीगन', 'Mixed': 'मिला-जुला', 'home': 'घर',
  'adults': 'बड़े', 'children': 'बच्चे', 'seniors': 'बुज़ुर्ग', 'Up to': 'अधिकतम', 'Saved on this phone only': 'सिर्फ़ इसी फ़ोन में सेव', 'Cook': 'कुक', 'Settings': 'सेटिंग',
  'not joined yet': 'अभी जुड़ी नहीं', 'She gets the menu every day in her language.': 'उसे हर दिन मेनू उसकी भाषा में मिलेगा।', "Open the cook's view": 'कुक का व्यू खोलें',
  'Next occasion': 'अगला त्योहार', 'Account and data': 'खाता और डेटा', 'Keep your plan safe': 'अपना प्लान सुरक्षित रखें',
  'Sign in with Google to get your plan back on a new phone.': 'नए फ़ोन पर प्लान वापस पाने के लिए Google से साइन इन करें।',
  'Tap again to erase everything': 'सब मिटाने के लिए फिर से दबाएँ', 'Erase my data and start over': 'मेरा डेटा मिटाएँ और फिर से शुरू करें',
  "Family plan: price not decided yet. Your cook's side is always free.": 'फ़ैमिली प्लान: कीमत अभी तय नहीं। कुक के लिए हमेशा मुफ़्त।',
  'All meals done today': 'आज का सारा खाना बन गया', 'Tick a meal once it is cooked.': 'खाना बनने पर उस पर टिक करें।', 'planned per adult': 'प्रति वयस्क तय', 'cooked': 'बन गया',
  'ready': 'तैयार', 'Step': 'चरण', 'Tap a step when it is done.': 'चरण पूरा होने पर उस पर टैप करें।', 'All steps done. Enjoy your meal!': 'सब चरण पूरे। खाने का आनंद लें!',
  'Basic method. Full tested recipes are still to be written.': 'सामान्य तरीका। पूरी जाँची हुई रेसिपी अभी लिखी जानी है।',
  'kcal a day': 'kcal रोज़', 'g protein a day': 'ग्राम प्रोटीन रोज़', 'different dishes': 'अलग व्यंजन', 'non-veg days': 'नॉन-वेज दिन', 'Day by day': 'दिन-ब-दिन', 'Whole week': 'पूरा हफ़्ता', 'fibre': 'फ़ाइबर', 'sides': 'साथ में',
  'All at home': 'सब घर में है', 'For': 'इसके लिए:',
  'Shopping list': 'खरीदारी की सूची', 'Send list on WhatsApp': 'WhatsApp पर सूची भेजें', 'Made from your menu. It changes by itself when you change a dish.': 'आपके मेनू से बनी। डिश बदलने पर अपने आप बदल जाती है।',
  'No menu yet': 'अभी मेनू नहीं है', 'Make your week first, and the list will fill in.': 'पहले हफ़्ता बनाएँ, सूची अपने आप भर जाएगी।', 'Open Week': 'हफ़्ता खोलें',
  'You have everything for this week': 'इस हफ़्ते का सब सामान घर में है', 'To buy': 'खरीदना है', 'Tap when you have it': 'मिल जाए तो टैप करें', 'Finished at home': 'घर में खत्म',
  'At home': 'घर में है', 'Hide': 'छिपाएँ', 'Show': 'दिखाएँ', 'Cook says finished': 'कुक: खत्म', 'monthly': 'महीने का',
  'Grains and flour': 'अनाज और आटा', 'Dals and pulses': 'दालें', 'Oil and ghee': 'तेल और घी', 'Sweeteners and seeds': 'मीठा और बीज', 'Dairy and eggs': 'दूध, दही, अंडे', 'Vegetables and fruit': 'सब्ज़ी और फल', 'Meat and fish': 'मांस और मछली',
  'of': 'में से', 'already at home': 'पहले से घर में', 'Updates by itself from your menu': 'मेनू से अपने आप बदलती है', 'All': 'सब', 'This week': 'इस हफ़्ते', 'Monthly': 'महीने का', 'Got all': 'सब मिल गया',
  'Tap an item when you have it. It moves to At home.': 'चीज़ मिल जाए तो टैप करें। वह "घर में है" में चली जाएगी।',
  'Swapped': 'बदल दिया', 'Undo': 'वापस करें', 'New week made': 'नया हफ़्ता बना',
  'Add to list': 'सूची में जोड़ें', 'Add': 'जोड़ें', 'Manage': 'बदलें',
};

export function useT() {
  const lang = useStore((s) => s.lang);
  return (s: string) => (lang === 'hi' ? HI[s] ?? s : s);
}
export function useDishName() {
  const lang = useStore((s) => s.lang);
  return (r: Recipe) => (lang === 'hi' ? r.hi : r.name);
}
