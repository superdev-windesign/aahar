import * as Speech from 'expo-speech';
import { Linking } from 'react-native';
import { BY_ID } from '../data/recipes';
import { SLOTS, type Day } from './planner';

export const speak = (text: string, hi: boolean) => {
  Speech.stop();
  Speech.speak(text, { language: hi ? 'hi-IN' : 'en-IN' });
};

/** Opens WhatsApp with the text filled in. The person presses send. */
export const whatsapp = (text: string, phone = '') => {
  const digits = phone.replace(/\D/g, '');
  const to = digits.length === 10 ? `91${digits}` : digits;
  return Linking.openURL(`https://wa.me/${to}?text=${encodeURIComponent(text)}`).catch(() => {});
};

export const SLOT_HI = { breakfast: 'नाश्ता', lunch: 'दोपहर', dinner: 'रात' };
export const SLOT_TIME = { breakfast: '8:00', lunch: '1:30', dinner: '8:30' };
export const SLOT_EN = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner' };

export function menuText(day: Day, hi: boolean) {
  const lines = SLOTS.filter((s) => day[s].length).map(
    (s) => `${hi ? SLOT_HI[s] : SLOT_EN[s]}: ${day[s].map((id) => (hi ? BY_ID[id].hi : BY_ID[id].name)).join(', ')}`,
  );
  return `${hi ? 'आज का मेनू' : "Today's menu"}\n${lines.join('\n')}`;
}

/** The meal coming up next, by the clock. */
export const nextSlot = (): 'breakfast' | 'lunch' | 'dinner' => {
  const h = new Date().getHours();
  return h < 11 ? 'breakfast' : h < 16 ? 'lunch' : 'dinner';
};
