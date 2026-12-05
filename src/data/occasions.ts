// Late 2026 and 2027. Lunar festival dates are approximate and must be checked before release.
export type Occasion = { id: string; name: string; hi: string; date: string; faith: string; dishes: string[]; note: string };
export const OCCASIONS: Occasion[] = [
  { id: 'christmas', name: 'Christmas', hi: 'क्रिसमस', date: '2026-12-25', faith: 'Christian', dishes: ['chickenstew', 'jeerarice', 'kheer'], note: 'A light stew keeps the day balanced.' },
  { id: 'lohri', name: 'Lohri', hi: 'लोहड़ी', date: '2027-01-13', faith: 'Punjabi', dishes: ['sarson', 'makkiroti', 'chikki'], note: 'One small piece of chikki each, for the festival.' },
  { id: 'sankranti', name: 'Makar Sankranti', hi: 'मकर संक्रांति', date: '2027-01-14', faith: 'Hindu', dishes: ['bajrakhichdi', 'raita', 'chikki'], note: 'Til and millet are in season.' },
  { id: 'shivratri', name: 'Maha Shivratri fast', hi: 'महाशिवरात्रि', date: '2027-03-06', faith: 'Hindu', dishes: ['fruitcurd', 'sheera'], note: 'A light fruit and curd meal.' },
  { id: 'eid', name: 'Eid al-Fitr', hi: 'ईद', date: '2027-03-10', faith: 'Muslim', dishes: ['chickencurry', 'jeerarice', 'kheer'], note: 'Add a salad to balance the sweet.' },
  { id: 'holi', name: 'Holi', hi: 'होली', date: '2027-03-22', faith: 'Hindu', dishes: ['chole', 'phulka', 'kheer'], note: 'Keep water and curd on the table.' },
  { id: 'ganesh', name: 'Ganesh Chaturthi', hi: 'गणेश चतुर्थी', date: '2027-09-04', faith: 'Hindu', dishes: ['dalplain', 'rice', 'sheera'], note: 'A meal without onion or garlic.' },
  { id: 'diwali', name: 'Diwali', hi: 'दीवाली', date: '2027-10-29', faith: 'Hindu', dishes: ['matarpaneer', 'jeerarice', 'kheer'], note: 'One sweet, in small bowls.' },
];
export const FAITHS = ['Hindu', 'Punjabi', 'Muslim', 'Christian'];
