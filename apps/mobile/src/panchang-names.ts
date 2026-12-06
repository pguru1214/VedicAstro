// Localised names for the panchangam limbs, and the "until HH:MM, then …" phrase.
import type { Locale } from "./api";

const TITHI = {
  en: ["Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi"],
  te: ["పాడ్యమి", "విదియ", "తదియ", "చవితి", "పంచమి", "షష్ఠి", "సప్తమి", "అష్టమి", "నవమి", "దశమి", "ఏకాదశి", "ద్వాదశి", "త్రయోదశి", "చతుర్దశి"],
  ta: ["பிரதமை", "துவிதியை", "திருதியை", "சதுர்த்தி", "பஞ்சமி", "சஷ்டி", "சப்தமி", "அஷ்டமி", "நவமி", "தசமி", "ஏகாதசி", "துவாதசி", "திரயோதசி", "சதுர்த்தசி"],
};
const FULL = { en: "Purnima", te: "పౌర్ణమి", ta: "பௌர்ணமி" };
const NEW = { en: "Amavasya", te: "అమావాస్య", ta: "அமாவாசை" };
const PAKSHA = { en: ["Shukla", "Krishna"], te: ["శుక్ల", "బహుళ"], ta: ["வளர்பிறை", "தேய்பிறை"] };
const YOGA = {
  en: ["Vishkambha", "Priti", "Ayushman", "Saubhagya", "Shobhana", "Atiganda", "Sukarma", "Dhriti", "Shula", "Ganda", "Vriddhi", "Dhruva", "Vyaghata", "Harshana",
    "Vajra", "Siddhi", "Vyatipata", "Variyan", "Parigha", "Shiva", "Siddha", "Sadhya", "Shubha", "Shukla", "Brahma", "Indra", "Vaidhriti"],
  te: ["విష్కంభం", "ప్రీతి", "ఆయుష్మాన్", "సౌభాగ్యం", "శోభనం", "అతిగండం", "సుకర్మ", "ధృతి", "శూలం", "గండం", "వృద్ధి", "ధ్రువం", "వ్యాఘాతం", "హర్షణం",
    "వజ్రం", "సిద్ధి", "వ్యతీపాతం", "వరీయాన్", "పరిఘం", "శివం", "సిద్ధం", "సాధ్యం", "శుభం", "శుక్లం", "బ్రహ్మం", "ఐంద్రం", "వైధృతి"],
  ta: ["விஷ்கம்பம்", "ப்ரீதி", "ஆயுஷ்மான்", "சௌபாக்கியம்", "சோபனம்", "அதிகண்டம்", "சுகர்மம்", "திருதி", "சூலம்", "கண்டம்", "விருத்தி", "துருவம்", "வியாகாதம்", "ஹர்ஷணம்",
    "வஜ்ரம்", "சித்தி", "வியதீபாதம்", "வரீயான்", "பரிகம்", "சிவம்", "சித்தம்", "சாத்தியம்", "சுபம்", "சுக்லம்", "பிரம்மம்", "ஐந்திரம்", "வைதிருதி"],
};
// Bava…Vishti repeat; then Shakuni, Chatushpada, Naga, Kimstughna.
const KARANA = {
  en: ["Bava", "Balava", "Kaulava", "Taitila", "Gara", "Vanija", "Vishti (Bhadra)", "Shakuni", "Chatushpada", "Naga", "Kimstughna"],
  te: ["బవ", "బాలవ", "కౌలవ", "తైతుల", "గరజ", "వణిజ", "విష్టి (భద్ర)", "శకుని", "చతుష్పాత్", "నాగవం", "కింస్తుఘ్నం"],
  ta: ["பவம்", "பாலவம்", "கௌலவம்", "தைதுலம்", "கரசை", "வணிசை", "பத்திரை", "சகுனி", "சதுஷ்பாதம்", "நாகவம்", "கிம்ஸ்துக்னம்"],
};
const WEEKDAY = {
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  te: ["ఆదివారం", "సోమవారం", "మంగళవారం", "బుధవారం", "గురువారం", "శుక్రవారం", "శనివారం"],
  ta: ["ஞாயிறு", "திங்கள்", "செவ்வாய்", "புதன்", "வியாழன்", "வெள்ளி", "சனி"],
};

/** Tithi 1..30 → "Krishna Ekadashi" (15 = Purnima, 30 = Amavasya). */
export function tithiName(index: number, locale: Locale) {
  if (index === 15) return `${PAKSHA[locale][0]} ${FULL[locale]}`;
  if (index === 30) return `${PAKSHA[locale][1]} ${NEW[locale]}`;
  return `${PAKSHA[locale][index > 15 ? 1 : 0]} ${TITHI[locale][(index - 1) % 15]}`;
}
export const yogaName = (index: number, locale: Locale) => YOGA[locale][(index - 1) % 27];
export function karanaName(index: number, locale: Locale) {
  const k = index === 1 ? 10 : index >= 58 ? index - 51 : (index - 2) % 7;
  return KARANA[locale][k];
}
export const weekdayName = (index: number, locale: Locale) => WEEKDAY[locale][index % 7];

export type LimbEnd = { time: string; next_day: boolean } | null;
/** "until 07:21, then Dwadashi" in the chosen language. */
export function untilThen(end: LimbEnd, next: string, locale: Locale) {
  if (!end) return "";
  const t = end.next_day ? { en: `${end.time} next day`, te: `మరుసటి రోజు ${end.time}`, ta: `மறுநாள் ${end.time}` }[locale] : end.time;
  return { en: `until ${t}, then ${next}`, te: `${t} వరకు, తర్వాత ${next}`, ta: `${t} வரை, பின் ${next}` }[locale];
}
