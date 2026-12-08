/**
 * Real dish photos from Wikimedia Commons (free licences; credit shown on the recipe page).
 * Picked by hand from each dish's Wikipedia article; dishes without a good match keep the drawn plate.
 * [file path, has a 500px thumbnail, author, licence]
 */
const P: Record<string, [string, boolean, string, string]> = {
  upma: ['8/86/A_photo_of_Upma.jpg', true, 'Thamizhpparithi Maari', 'CC BY-SA 4.0'],
  idli: ['1/11/Idli_Sambar.JPG', true, 'Soumya dey at English Wikipedia', 'CC BY-SA 3.0'],
  dosa: ['9/9f/Dosa_at_Sri_Ganesha_Restauran%2C_Bangkok_%2844570742744%29.jpg', true, 'Vee Satayamas from Bangkok, Thailand', 'CC BY 2.0'],
  moongchilla: ['6/6c/Pesarattu.jpg', false, 'Ryallabandi at en.wikipedia', 'CC BY-SA 3.0'],
  alooparatha: ['1/1e/Triangle_paratha_%28cropped%29.JPG', true, 'Nithyasrm', 'CC BY-SA 4.0'],
  thepla: ['7/74/Thepla_main.jpg', true, 'Rocky231293', 'CC BY-SA 4.0'],
  porridge: ['6/67/Oatmeal_%281%29.jpg', true, 'Renee Comet (Photographer)', 'Public domain'],
  fruitcurd: ['4/45/Curd_in_a_traditional_Manipuri_earthen_pot.JPG', true, 'Goumisao', 'CC BY-SA 4.0'],
  omelette: ['b/b1/FoodOmelete.jpg', true, 'Renee Comet (photographer)', 'Public domain'],
  sandwich: ['a/a7/Bombay_cheese_sandwich.jpg', true, 'Wind Hashira', 'CC BY-SA 4.0'],
  dhokla: ['6/65/Dhokla_on_Gujrart.jpg', true, 'Samirluhar99', 'CC BY-SA 4.0'],
  sambar: ['b/bb/Pumpkin_sambar.JPG', true, 'Kalaiselvi Murugesan', 'CC BY-SA 4.0'],
  rajma: ['3/37/Rajma_Masala_%2832081557778%29.jpg', true, 'Gaurav Nemade', 'CC BY-SA 2.0'],
  kadhi: ['6/67/Kadhi_Pakora.jpg', true, 'Ams4wiki', 'CC BY-SA 4.0'],
  palakpaneer: ['b/b7/Palakpaneer_Rayagada_Odisha_0009.jpg', true, 'Lopanayak', 'CC BY-SA 4.0'],
  matarpaneer: ['9/92/Matar_paneer_dish.jpg', true, 'CNEcija12345', 'CC BY-SA 4.0'],
  usal: ['a/a5/Misal_maharashtran_specialty.jpg', true, 'Nick Gray', 'CC BY-SA 2.0'],
  chanamasala: ['8/8e/Chana_masala.jpg', true, 'Simon Law (sfllaw) from Montréal, QC, Canada', 'CC BY-SA 2.0'],
  khichdi: ['6/63/Dall_Khichdi.jpg', true, 'Rpande', 'CC BY-SA 4.0'],
  muttoncurry: ['8/80/Bengali_Mutton_Curry.JPG', true, 'Kajori.p', 'CC BY-SA 4.0'],
  sarson: ['c/c8/Saagroti.jpg', false, 'Lokantha', 'CC BY-SA 3.0'],
  jeeraaloo: ['2/26/Jeera_aloo_served_with_sprouts_and_dal.jpg', true, 'Kanikatwl', 'CC BY-SA 4.0'],
  gobhimatar: ['a/a9/Aloo_Ghobi.jpg', true, 'Sapanabehl', 'CC BY-SA 4.0'],
  poriyal: ['7/7c/Poriyal.jpg', true, 'VinPrasad', 'CC BY-SA 4.0'],
  bharta: ['4/4d/Baigan_Bharta_from_Nagpur.JPG', true, 'Dheerajk88', 'CC BY-SA 4.0'],
  salad: ['1/12/Kachumber_Salad.JPG', true, 'Miansari66', 'CC0'],
  raita: ['7/78/Cucumber-raita.jpg', true, 'Sonia Goyal', 'CC BY-SA 2.0'],
  phulka: ['f/fe/2_Chapati_warm_and_ready_to_be_eaten.jpg', true, 'KittyKaht from Hong Kong, Hong Kong', 'CC BY-SA 2.0'],
  rice: ['d/d6/Meshi_001.jpg', true, 'Ocdp', 'CC0'],
  bajraroti: ['7/70/Bhakri_1.jpg', true, 'Hemal0105', 'CC BY-SA 4.0'],
  jowarroti: ['7/70/Bhakri_1.jpg', true, 'Hemal0105', 'CC BY-SA 4.0'],
  makkiroti: ['4/49/Makki_Di_Roti.JPG', true, 'Vsigamany', 'CC BY-SA 4.0'],
  chikki: ['6/6c/Peanut_Chikki.JPG', true, 'Zeel Patel', 'CC BY-SA 4.0'],
  kheer: ['4/46/Kheer.jpg', true, 'stu spivack', 'CC BY-SA 2.0'],
};

const BASE = 'https://upload.wikimedia.org/wikipedia/commons/';
export type Photo = { uri: string; by: string; licence: string; page: string };
export function photoOf(id: string | undefined): Photo | undefined {
  const p = id ? P[id] : undefined;
  if (!p) return undefined;
  const [path, thumb, by, licence] = p;
  const file = path.split('/').pop()!;
  return { uri: thumb ? `${BASE}thumb/${path}/500px-${file}` : BASE + path, by, licence, page: `https://commons.wikimedia.org/wiki/File:${file}` };
}
