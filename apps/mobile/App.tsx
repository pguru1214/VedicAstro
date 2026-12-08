import React, { createContext, createElement, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { getJson, postJson, type Locale } from "./src/api";
import { isLocked, type Plan } from "./src/billing";
import { PremiumLock, PremiumPage } from "./src/PremiumScreen";
import { premiumCopy } from "./src/premium-copy";
import { API_BASE_URL } from "./src/config";
import { analysisCopy } from "./src/chart-analysis-copy";
import { featureCopy } from "./src/feature-copy";
import { calculateNumerology, type NumerologyResult } from "./src/numerology";
import { explanationCopy, type Names, type ChartExplanations, type PeriodHoroscope, type VargaOverview } from "./src/explanation-copy";
import { uiCopy } from "./src/ui-copy";
import { planetReading, type Verdict } from "./src/planet-reading";
import { avoidGems, gemCopy, pickGems } from "./src/gem-pick";
import { vargaReading } from "./src/varga-personal";
import { lifeVerdicts, navamsaOverview, periodReading, transitLine, type AreaVerdict, type PeriodReading, type TimingEvent } from "./src/life-verdict";
import { lifeCopy } from "./src/life-copy";
import { plainCopy } from "./src/life-plain";
import { guideCopy, type Guide, type GuideCopy } from "./src/guide-copy";
import { matchReport, type PersonData } from "./src/match-report";
import { matchCopy } from "./src/match-copy";
import { ChatBubble } from "./src/ChatBubble";
import { AccountControl } from "./src/AccountControl";
import { CosmicBackdrop } from "./src/CosmicBackdrop";
import { LoginScreen } from "./src/LoginScreen";
import { useSession } from "./src/useSession";
import { LiveSky } from "./src/LiveSky";
import { Reveal } from "./src/Reveal";
import { Spotlight } from "./src/Spotlight";
import { skyCopy } from "./src/sky-copy";
import { aiErrorText, aiLeftText, aiLimitText, usedUp, type AiUsage } from "./src/ai-limit-copy";
import { ashtakaReading, friendshipReading, kpReading, moreCopy, sudarshanaReading } from "./src/more-reading";
import { printReport, type Block, type ReportDoc, type Section, type Tone } from "./src/report";
import { reportCopy } from "./src/report-copy";
import { LOGIN_COPY } from "./src/login-copy";
import { creditsCopy, legalLinks, SOURCE_URL } from "./src/credits";
import { BRAND, brandMeaning } from "./src/brand";
import { karanaName, tithiName, untilThen, weekdayName, yogaName, type LimbEnd } from "./src/panchang-names";

// Wake the free API server as soon as the page opens (even on the sign-in screen): it sleeps when idle and
// takes up to a minute to start, which otherwise lands on the first place search.
// The browser tab shows the app name from the first moment (the screens then add its meaning in the chosen language).
if (typeof document !== "undefined") document.title = BRAND;
if (typeof window !== "undefined") fetch(API_BASE_URL.replace(/\/api\/v1$/, "") + "/health").catch(() => undefined);

type Feature = "sky" | "chart" | "panchangam" | "matching" | "horoscope" | "name";
type PlaceOption = { display_name: string; latitude: number; longitude: number; time_zone: string };
type ChartPosition = { planet: string; sign: number; longitude: number; house: number };
type SourceReading = { planet: string; sign: number; house: number; text: string; source: { title: string; translator: string; edition: string; chapter: number; stanzas: string; url: string }; source_note: string };
type TimeWindow = { start: string; end: string };
type Limb = { index: number; ends: LimbEnd; next_index: number };
type PanchangamResult = {
  date: string; place: string; time_zone: string; sunrise_local: string; sunset_local: string; tithi_name: string; nakshatra_name: string; nakshatra_pada: number; yoga_name: string; karana_name: string; weekday_name: string;
  weekday_index?: number; nakshatra_index?: number;
  tithi?: Limb; nakshatra?: Limb; yoga?: Limb; karana?: Limb;
  timings?: { rahu_kalam: TimeWindow; yamaganda: TimeWindow; gulika: TimeWindow; abhijit_muhurta: TimeWindow; durmuhurtam: TimeWindow[]; brahma_muhurta: TimeWindow; method_note: string };
  choghadiya?: { part: "day" | "night"; name: string; traditional_class: "auspicious" | "inauspicious"; start: string; end: string }[];
  planet_positions?: { calculated_for_local_time: string; ayanamsa_lahiri_degrees: number; positions: (ChartPosition & { tropical_sign: number; tropical_longitude: number; retrograde: boolean })[] };
};
type SadeSatiPeriod = { cycle: number; phase: string; saturn_sign: number; start_date: string; end_date: string; starts_before_birth: boolean; continues_past_range: boolean };
type SudarshanaRing = { house: number; sign: number; planets: string[] }[];
type ExtraFeatures = { varga_charts: { factor: number; positions: ChartPosition[]; overview?: VargaOverview }[]; rasi_overview?: VargaOverview; vimshottari_dasha: { balance_at_birth: number[]; periods: { lords: string[]; start_date: string; end_date: string; duration_years: number }[] }; ashtakavarga: { sarva: number[]; sign_order: number[]; note: string }; planet_relationships: { natural_friendships: { planet: string; natural_friends: string[] }[]; note: string }; raja_yogas: { detected_names: string[]; count: number }; transits: { calculated_for_local_time: string; positions: (ChartPosition & { house_from_natal_moon: number })[] }; sade_sati: { status: string; natal_moon_sign: number; transiting_saturn_sign: number; periods?: SadeSatiPeriod[]; method_note: string }; sudarshana_chakra?: { lagna: SudarshanaRing; chandra: SudarshanaRing; surya: SudarshanaRing; method_note: string };
  gochara?: { rows: { planet: string; house_from_moon: number; status: "favourable" | "unfavourable" | "obstructed" | "not_classified"; vedha_house: number | null; obstructed_by: string[] }[]; source: string; method_note: string };
  kp_chart?: { planets: (KpLords & { planet: string })[]; cusps: (KpLords & { cusp: number })[] | null; method_note: string };
  gemstones?: { associations: { planet: string; gem: string; sanskrit: string }[]; ascendant_lord: string; moon_sign_lord: string; source: string; note: string };
};
type KpLords = { sign: number; longitude: number; sign_lord: string; star_lord: string; sub_lord: string };
type MatchPerson = { moon_sign: number; nakshatra_index: number; nakshatra_pada: number; mangal_dosha: boolean };
type MatchingResult = {
  groom: MatchPerson; bride: MatchPerson;
  ashtakoota: { kootas: { name: string; score: number; max: number }[]; total: number; max: number; method_note: string };
  poruthams: { results: { name: string; matches: boolean }[]; matched_count: number; max: number; minimum_poruthams_present: boolean; method_note: string };
  mangal_dosha_note: string;
};
type BirthInput = { date: string; time: string; place: string; selected: PlaceOption | null };
const emptyBirth: BirthInput = { date: "", time: "", place: "", selected: null };
type BirthChartResult = {
  birth: { place: string; time_zone: string; utc_offset_hours: number };
  summary: { ascendant_sign: number; moon_sign: number; nakshatra_index: number; nakshatra_pada: number };
  charts: { rasi: ChartPosition[]; navamsa: ChartPosition[] };
  analysis?: { planet_strength: { planet: string; ratio: number; meets_traditional_minimum: boolean }[]; doshas: string[]; yogas: string[]; dosha_checks?: { mangal_dosha: boolean; kaal_sarp_dosha: boolean; method_note: string } };
  interpretations?: { overall: { status: string; title: string; text: string; reading_count: number }; planet_readings: SourceReading[]; unsupported_positions: { planet: string; sign: number; house: number; text: string }[]; coverage_note: string };
  features?: ExtraFeatures;
  explanations?: ChartExplanations;
  engine: { name: string; version: string };
};

const signNames: Record<Locale, string[]> = {
  en: ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"],
  te: ["మేషం", "వృషభం", "మిథునం", "కర్కాటకం", "సింహం", "కన్య", "తుల", "వృశ్చికం", "ధనుస్సు", "మకరం", "కుంభం", "మీనం"],
  ta: ["மேஷம்", "ரிஷபம்", "மிதுனம்", "கடகம்", "சிம்மம்", "கன்னி", "துலாம்", "விருச்சிகம்", "தனுசு", "மகரம்", "கும்பம்", "மீனம்"],
};
const nakshatraNames: Record<Locale, string[]> = {
  en: ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"],
  te: ["అశ్విని", "భరణి", "కృత్తిక", "రోహిణి", "మృగశిర", "ఆరుద్ర", "పునర్వసు", "పుష్యమి", "ఆశ్లేష", "మఖ", "పుబ్బ", "ఉత్తర", "హస్త", "చిత్త", "స్వాతి", "విశాఖ", "అనూరాధ", "జ్యేష్ఠ", "మూల", "పూర్వాషాఢ", "ఉత్తరాషాఢ", "శ్రవణం", "ధనిష్ఠ", "శతభిషం", "పూర్వాభాద్ర", "ఉత్తరాభాద్ర", "రేవతి"],
  ta: ["அசுவினி", "பரணி", "கார்த்திகை", "ரோகிணி", "மிருகசீரிடம்", "திருவாதிரை", "புனர்பூசம்", "பூசம்", "ஆயில்யம்", "மகம்", "பூரம்", "உத்திரம்", "அஸ்தம்", "சித்திரை", "சுவாதி", "விசாகம்", "அனுஷம்", "கேட்டை", "மூலம்", "பூராடம்", "உத்திராடம்", "திருவோணம்", "அவிட்டம்", "சதயம்", "பூரட்டாதி", "உத்திரட்டாதி", "ரேவதி"],
};
const planetNames: Record<Locale, Record<string, string>> = {
  en: { ascendant: "Ascendant", sun: "Sun", moon: "Moon", mars: "Mars", mercury: "Mercury", jupiter: "Jupiter", venus: "Venus", saturn: "Saturn", rahu: "Rahu", ketu: "Ketu" },
  te: { ascendant: "లగ్నం", sun: "సూర్యుడు", moon: "చంద్రుడు", mars: "కుజుడు", mercury: "బుధుడు", jupiter: "గురుడు", venus: "శుక్రుడు", saturn: "శని", rahu: "రాహు", ketu: "కేతు" },
  ta: { ascendant: "லக்னம்", sun: "சூரியன்", moon: "சந்திரன்", mars: "செவ்வாய்", mercury: "புதன்", jupiter: "குரு", venus: "சுக்கிரன்", saturn: "சனி", rahu: "ராகு", ketu: "கேது" },
};
const resultLabels: Record<Locale, Record<string, string>> = {
  en: { selectPlace: "Select a matching birth place from the suggestions.", rasi: "Rasi chart", navamsa: "Navamsa chart", ascendant: "Ascendant", moon: "Moon sign", star: "Birth star", pada: "Pada", planets: "Planetary positions", sign: "Sign", house: "House", degree: "Degrees", place: "Resolved place", timezone: "Time zone", method: "Sidereal · Lahiri · Mean nodes · South Indian", sourceReadings: "Planet-by-planet notes", overallReading: "Overall chart notes", sourceScope: "House-based notes for Sun through Saturn only. These are paraphrases of a traditional text, not certain or scientific predictions. Sign-specific readings and Rahu/Ketu are not covered yet.", sourceCitation: "Source", sourceLabel: "Bṛhat Jātaka · Chapter", noSource: "No applicable sourced note is available for this placement.", panchTitle: "Today's Panchangam", sunrise: "Sunrise", sunset: "Sunset", tithi: "Tithi", nakshatra: "Nakshatra", yoga: "Yoga", karana: "Karana", weekday: "Weekday", varga: "Divisional charts", dasha: "Vimshottari Dasha", ashtaka: "Ashtakavarga · Sarva scores", relationships: "Natural planetary friendships", transits: "Current transits", sadeSati: "Sade Sati check", raja: "Raja Yoga combinations", active: "Active", inactive: "Not active", entry: "Entry phase", middle: "Middle phase", exit: "Exit phase", noYoga: "No Raja Yoga combination was returned by this library check.", birthBalance: "Balance at birth (years, months, days)" },
  te: { selectPlace: "సూచనల నుండి సరైన జన్మస్థలాన్ని ఎంచుకోండి.", rasi: "రాశి చక్రం", navamsa: "నవాంశ చక్రం", ascendant: "లగ్నం", moon: "చంద్ర రాశి", star: "జన్మ నక్షత్రం", pada: "పాదం", planets: "గ్రహ స్థితులు", sign: "రాశి", house: "భావం", degree: "డిగ్రీలు", place: "ఎంచుకున్న స్థలం", timezone: "సమయ మండలం", method: "నిరయణ · లాహిరి · మధ్యమ రాహు/కేతు · దక్షిణ భారత శైలి", sourceReadings: "గ్రహాల వారీ వివరణలు", overallReading: "మొత్తం జాతక సూచనలు", sourceScope: "సూర్యుడు నుండి శని వరకు భావ ఆధారిత సూచనలు మాత్రమే. ఇవి సంప్రదాయ గ్రంథంలోని భావానువాదాలు; ఖచ్చితమైన లేదా శాస్త్రీయ భవిష్యవాణులు కావు. వివరణ ప్రస్తుతం ఆంగ్లంలో మాత్రమే ఉంది. రాశి ఆధారిత ఫలితాలు, రాహు/కేతు ఇంకా చేర్చలేదు.", sourceCitation: "మూలం", sourceLabel: "బృహత్ జాతకం · అధ్యాయం", noSource: "ఈ గ్రహ స్థానానికి సరిపడే మూలాధార వివరణ అందుబాటులో లేదు.", panchTitle: "నేటి పంచాంగం", sunrise: "సూర్యోదయం", sunset: "సూర్యాస్తమయం", tithi: "తిథి", nakshatra: "నక్షత్రం", yoga: "యోగం", karana: "కరణం", weekday: "వారం", varga: "వర్గ చక్రాలు", dasha: "వింశోత్తరి దశ", ashtaka: "అష్టకవర్గ · సర్వ స్కోర్లు", relationships: "గ్రహాల సహజ మైత్రి", transits: "ప్రస్తుత గ్రహ సంచారాలు", sadeSati: "ఏలినాటి శని తనిఖీ", raja: "రాజయోగ కలయికలు", active: "ప్రస్తుతం ఉంది", inactive: "ప్రస్తుతం లేదు", entry: "ప్రవేశ దశ", middle: "మధ్య దశ", exit: "నిష్క్రమణ దశ", noYoga: "ఈ లైబ్రరీ తనిఖీలో రాజయోగ కలయిక రాలేదు.", birthBalance: "జనన సమయంలో మిగిలిన దశ (సంవత్సరాలు, నెలలు, రోజులు)" },
  ta: { selectPlace: "பரிந்துரைகளில் இருந்து பிறந்த இடத்தைத் தேர்ந்தெடுக்கவும்.", rasi: "ராசி சக்கரம்", navamsa: "நவாம்ச சக்கரம்", ascendant: "லக்னம்", moon: "சந்திர ராசி", star: "ஜென்ம நட்சத்திரம்", pada: "பாதம்", planets: "கிரக நிலைகள்", sign: "ராசி", house: "பாவம்", degree: "பாகை", place: "தேர்ந்தெடுத்த இடம்", timezone: "நேர மண்டலம்", method: "நிராயணம் · லஹிரி · மத்திம ராகு/கேது · தென்னிந்திய முறை", sourceReadings: "கிரகம் வாரியான குறிப்புகள்", overallReading: "மொத்த ஜாதகக் குறிப்புகள்", sourceScope: "சூரியன் முதல் சனி வரையிலான பாவ அடிப்படையிலான குறிப்புகள் மட்டுமே. இவை ஒரு பாரம்பரிய நூலின் எளிய உரை; உறுதியான அல்லது அறிவியல் கணிப்புகள் அல்ல. விளக்கம் தற்போது ஆங்கிலத்தில் மட்டுமே உள்ளது. ராசி சார்ந்த பலன்களும் ராகு/கேதுவும் இன்னும் சேர்க்கப்படவில்லை.", sourceCitation: "ஆதாரம்", sourceLabel: "பிருஹத் ஜாதகம் · அத்தியாயம்", noSource: "இந்த கிரக நிலைக்கு பொருந்தும் ஆதாரக் குறிப்பு இல்லை.", panchTitle: "இன்றைய பஞ்சாங்கம்", sunrise: "சூரிய உதயம்", sunset: "சூரிய அஸ்தமனம்", tithi: "திதி", nakshatra: "நட்சத்திரம்", yoga: "யோகம்", karana: "கரணம்", weekday: "கிழமை", varga: "வர்க்கக் கட்டங்கள்", dasha: "விம்சோத்தரி தசை", ashtaka: "அஷ்டகவர்க்க · சர்வ மதிப்புகள்", relationships: "கிரகங்களின் இயல்பான நட்பு", transits: "தற்போதைய கிரகப் பெயர்ச்சி", sadeSati: "ஏழரை சனி நிலை", raja: "ராஜ யோக சேர்க்கைகள்", active: "செயலில் உள்ளது", inactive: "செயலில் இல்லை", entry: "தொடக்க நிலை", middle: "நடுநிலை", exit: "முடிவு நிலை", noYoga: "இந்த லைப்ரரி சரிபார்ப்பில் ராஜ யோகக் கலவை கிடைக்கவில்லை.", birthBalance: "பிறப்பிலுள்ள தசை மீதி (ஆண்டு, மாதம், நாள்)" },
};
const doshaLabels: Record<Locale, { mangal: string; kaalSarp: string; detected: string; notDetected: string }> = {
  en: { mangal: "Mangal Dosha", kaalSarp: "Kaal Sarp Dosha", detected: "Detected", notDetected: "Not detected" },
  te: { mangal: "కుజ దోషం", kaalSarp: "కాలసర్ప దోషం", detected: "గుర్తించబడింది", notDetected: "గుర్తించబడలేదు" },
  ta: { mangal: "செவ்வாய் தோஷம்", kaalSarp: "கால சர்ப்ப தோஷம்", detected: "கண்டறியப்பட்டது", notDetected: "கண்டறியப்படவில்லை" },
};


type AiReading = { kind: string; locale: string; headline: string; sections: { title: string; body: string }[]; planets?: { planet: string; effects: string; benefits: string; care: string }[]; areas?: { area: string; text: string }[]; charts?: { chart: string; text: string }[]; model: string; usage?: AiUsage };
type ChartTab = "summary" | "life" | "year" | "planets" | "charts" | "dasha" | "more" | "ai";
type HoroTab = "overview" | "dates" | "year" | "ai";
type MatchTab = "verdict" | "points" | "poruthams" | "doshas" | "life" | "people" | "ai";

// ---------- Styles: one base sheet, scaled for text size and for Telugu/Tamil script ----------
const INDIC_FONT = "'Noto Sans Telugu', 'Noto Sans Tamil', 'Nirmala UI', 'Gautami', 'Latha', system-ui, sans-serif";

// Cinzel (a classical capitals face) for English headings on the web; Telugu/Tamil keep their Indic font.
const HEADING_FONT = "Cinzel, Georgia, serif";
const HEADING_KEYS = new Set(["brand", "dockBrand", "topTitle", "formTitle", "resultTitle", "cardTitle", "bentoTitle"]);
function makeStyles(scale: number, indic: boolean): typeof baseStyles {
  const out: Record<string, object> = {};
  for (const [key, value] of Object.entries(baseStyles)) {
    const style: Record<string, unknown> = { ...value };
    if (typeof style.fontSize === "number") {
      const size = style.fontSize * scale * (indic ? 1.12 : 1);
      const given = typeof style.lineHeight === "number" ? style.lineHeight * scale * (indic ? 1.22 : 1) : indic ? size * 1.6 : undefined;
      style.fontSize = Math.round(size);
      if (given !== undefined) style.lineHeight = Math.round(Math.max(given, size * (indic ? 1.55 : 1.3)));
      if (indic) {
        // Letter spacing breaks Telugu/Tamil conjunct letters, and a proper Indic font reads far better.
        style.letterSpacing = 0;
        if (Platform.OS === "web") style.fontFamily = INDIC_FONT;
      }
    }
    if (!indic && Platform.OS === "web" && HEADING_KEYS.has(key)) style.fontFamily = HEADING_FONT;
    out[key] = style;
  }
  return StyleSheet.create(out) as typeof baseStyles;
}

const CHART_SHORT: Record<Locale, Record<string, string>> = {
  en: { ascendant: "Asc", sun: "Su", moon: "Mo", mars: "Ma", mercury: "Me", jupiter: "Ju", venus: "Ve", saturn: "Sa", rahu: "Ra", ketu: "Ke" },
  te: { ascendant: "లగ్న", sun: "సూర్య", moon: "చంద్ర", mars: "కుజ", mercury: "బుధ", jupiter: "గురు", venus: "శుక్ర", saturn: "శని", rahu: "రాహు", ketu: "కేతు" },
  ta: { ascendant: "லக்", sun: "சூரி", moon: "சந்", mars: "செவ்", mercury: "புத", jupiter: "குரு", venus: "சுக்", saturn: "சனி", rahu: "ராகு", ketu: "கேது" },
};

const StyleContext = createContext<typeof baseStyles>(null as unknown as typeof baseStyles);
const useS = () => useContext(StyleContext);
const GuideContext = createContext<GuideCopy>(null as unknown as GuideCopy);

/** Beginner explanation: one always-visible line, with "How to read this" opening the details. */
function Explain({ guide }: { guide: Guide }) {
  const s = useS();
  const g = useContext(GuideContext);
  const [open, setOpen] = useState(false);
  return <View style={s.explain}>
    <Text style={s.explainText}><Text style={s.explainIcon}>ⓘ </Text>{guide.what}</Text>
    {guide.how && <Pressable onPress={() => setOpen(!open)}><Text style={s.explainToggle}>{open ? g.labels.hide : g.labels.how}</Text></Pressable>}
    {open && guide.how && <Text style={s.explainHow}>{guide.how}</Text>}
  </View>;
}

function ChartLegend({ locale }: { locale: Locale }) {
  const s = useS();
  const g = useContext(GuideContext);
  return <View style={s.legend}>
    <Text style={s.legendTitle}>{g.labels.legend}</Text>
    <View style={s.legendRow}>
      {Object.keys(CHART_SHORT[locale]).filter((key) => key !== "ascendant").map((key) => <Text key={key} style={s.legendItem}>
        <Text style={s.legendShort}>{CHART_SHORT[locale][key]}</Text> = {planetNames[locale][key]}
      </Text>)}
      <Text style={s.legendItem}><Text style={s.legendLagna}>{g.labels.lagna}</Text> = {g.labels.lagnaMeans}</Text>
    </View>
  </View>;
}

/** Chandra Lagna: the same birth chart with houses counted from the Moon sign. */
const CHANDRA: Record<Locale, { title: string; tag: string; note: string; what: string; how: string }> = {
  en: { title: "Chandra Lagna chart", tag: "Moon lagna", note: "Numbers show the houses counted from the Moon's box (1).",
    what: "The same birth chart, with the houses counted from your Moon sign instead of the Lagna. The Moon is the mind, so this chart shows how life feels to you and how events touch you emotionally.",
    how: "Read it alongside the Lagna chart: a result that shows up in both charts is much stronger. Gochara (transits), Sade Sati and daily/monthly horoscopes are all counted from this Moon box — for example Saturn passing the 12th, 1st and 2nd boxes here is Sade Sati." },
  te: { title: "చంద్ర లగ్న చక్రం", tag: "చంద్ర లగ్నం", note: "సంఖ్యలు చంద్రుడు ఉన్న గడి (1) నుంచి లెక్కించిన భావాలు.",
    what: "ఇదే జన్మ చక్రం, కానీ భావాలను లగ్నం నుంచి కాకుండా మీ చంద్ర రాశి నుంచి లెక్కిస్తారు. చంద్రుడు మనస్సు కాబట్టి, జీవితం మీకు ఎలా అనిపిస్తుందో, సంఘటనలు మిమ్మల్ని మానసికంగా ఎలా తాకుతాయో ఈ చక్రం చూపుతుంది.",
    how: "దీన్ని లగ్న చక్రంతో కలిపి చదవండి: రెండు చక్రాల్లోనూ కనిపించే ఫలితం చాలా బలమైనది. గోచారం, ఏలినాటి శని, రోజువారీ/నెలవారీ రాశిఫలాలు అన్నీ ఈ చంద్రుని గడి నుంచే లెక్కిస్తారు — ఉదాహరణకు ఇక్కడ 12, 1, 2 గడుల్లో శని సంచారమే ఏలినాటి శని." },
  ta: { title: "சந்திர லக்னக் கட்டம்", tag: "சந்திர லக்னம்", note: "எண்கள் சந்திரன் உள்ள கட்டம் (1) முதல் எண்ணப்பட்ட பாவங்கள்.",
    what: "இதே ஜாதகம், ஆனால் பாவங்கள் லக்னத்திலிருந்து அல்லாமல் உங்கள் சந்திர ராசியிலிருந்து எண்ணப்படுகின்றன. சந்திரன் மனம் என்பதால், வாழ்க்கை உங்களுக்கு எப்படி உணர்கிறது, நிகழ்வுகள் உங்களை மனதளவில் எப்படித் தொடுகின்றன என்பதை இது காட்டும்.",
    how: "இதை லக்னக் கட்டத்துடன் சேர்த்துப் படியுங்கள்: இரண்டிலும் தெரியும் பலன் மிக வலுவானது. கோசாரம், ஏழரைச் சனி, தினசரி/மாதாந்திர ராசிபலன்கள் அனைத்தும் இந்தச் சந்திரக் கட்டத்திலிருந்தே எண்ணப்படுகின்றன — உதாரணமாக இங்கே 12, 1, 2 கட்டங்களில் சனி சஞ்சாரமே ஏழரைச் சனி." },
};
const HOUSE_NOTE: Record<Locale, string> = { en: "Numbers show the houses (bhavas), counted from the Lagna box (1).", te: "సంఖ్యలు భావాలను సూచిస్తాయి — లగ్నం ఉన్న గడి (1) నుంచి లెక్కించబడ్డాయి.", ta: "எண்கள் பாவங்களைக் குறிக்கின்றன — லக்னக் கட்டம் (1) முதல் எண்ணப்பட்டவை." };
function SouthIndianChart({ title, positions, locale, from }: { title: string; positions: ChartPosition[]; locale: Locale; from?: { sign: number; tag: string; note: string } }) {
  const s = useS();
  const gridSigns = [11, 0, 1, 2, 10, -1, -1, 3, 9, -1, -1, 4, 8, 7, 6, 5];
  const g = useContext(GuideContext);
  const short = CHART_SHORT;
  const lagnaSign = positions.find((p) => p.planet === "ascendant")?.sign;
  // Houses are counted from the Lagna, or from another sign (the Moon, for the Chandra Lagna chart).
  const firstSign = from ? from.sign : lagnaSign;
  return <View style={s.chartBlock}>
    <Text style={s.chartTitle}>{title}</Text>
    <View style={s.chartGrid}>
      {gridSigns.map((sign, index) => {
        const occupants = positions.filter((p) => p.sign === sign && p.planet !== "ascendant");
        const isLagna = sign === lagnaSign;
        const isFirst = sign === firstSign;
        return <View key={`${sign}-${index}`} style={[s.chartCell, sign < 0 && s.chartCenter, isFirst && s.chartLagnaCell]}>
          {sign >= 0 ? <>
            <View style={s.chartCellHead}>
              <Text style={[s.chartSign, { flexShrink: 1, minWidth: 0 }]}>{signNames[locale][sign]}</Text>
              {firstSign !== undefined && <Text style={[s.chartHouseNo, isFirst && s.chartHouseNoLagna]}>{((sign - firstSign + 12) % 12) + 1}</Text>}
            </View>
            {from && isFirst && <Text style={s.chartLagnaTag}>{from.tag}</Text>}
            {isLagna && <Text style={s.chartLagnaTag}>{g.labels.lagna}</Text>}
            <Text style={s.chartPlanets}>{occupants.map((p) => short[locale][p.planet] ?? p.planet).join(" ")}</Text>
          </> : null}
        </View>;
      })}
      <View pointerEvents="none" style={s.chartCenterOverlay}><Text style={s.chartCenterCaption}>{title}</Text></View>
    </View>
    {firstSign !== undefined && <Text style={s.chartHouseNote}>{from ? from.note : HOUSE_NOTE[locale]}</Text>}
  </View>;
}

/** Native date/time/month picker on the web; a plain text box with a format hint on phones. */
function DateField({ kind, value, onChange, label }: { kind: "date" | "time" | "month"; value: string; onChange: (value: string) => void; label: string }) {
  const s = useS();
  const placeholder = kind === "date" ? "YYYY-MM-DD" : kind === "time" ? "HH:MM" : "YYYY-MM";
  const flat = StyleSheet.flatten(s.input) as { fontSize?: number };
  return <View style={s.field}>
    <Text style={s.label}>{label}</Text>
    {Platform.OS === "web"
      ? createElement("input", {
        type: kind, value, "aria-label": label,
        onChange: (event: { target: { value: string } }) => onChange(event.target.value),
        style: { minHeight: 50, border: "1px solid #2F3772", borderRadius: 10, padding: "0 14px", fontSize: flat.fontSize ?? 16, color: "#F4EFE2", background: "#0C1130", colorScheme: "dark", width: "100%", boxSizing: "border-box", fontFamily: "system-ui, 'Segoe UI', 'Nirmala UI', sans-serif" },
      })
      : <TextInput value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor="#6F749C" style={s.input} />}
  </View>;
}

function PlaceField({ label, hint, searching: searchingText, none, value, selected, onChange }: { label: string; hint: string; searching: string; none: string; value: string; selected: PlaceOption | null; onChange: (text: string, selected: PlaceOption | null) => void }) {
  const s = useS();
  const [options, setOptions] = useState<PlaceOption[]>([]);
  const [searching, setSearching] = useState(false);
  const [empty, setEmpty] = useState(false);
  useEffect(() => {
    const query = value.trim();
    setEmpty(false);
    if (query.length < 2 || selected?.display_name === query) {
      setOptions([]);
      setSearching(false);
      return;
    }
    let active = true;
    setSearching(true);  // shown at once: the free server may need up to a minute to wake up
    const timer = setTimeout(() => {
      postJson<{ results: PlaceOption[] }>("/places/search", { query })
        .then((response) => { if (active) { setOptions(response.results); setEmpty(response.results.length === 0); } })
        .catch(() => { if (active) setOptions([]); })
        .finally(() => { if (active) setSearching(false); });
    }, 350);
    return () => { active = false; clearTimeout(timer); };
  }, [value, selected]);
  return <View style={s.field}>
    <Text style={s.label}>{label}</Text>
    <View>
      <TextInput value={value} onChangeText={(text) => onChange(text, null)} placeholder={hint} placeholderTextColor="#6F749C" style={[s.input, searching && s.inputBusy]} />
      {searching && <ActivityIndicator size="small" color="#E8B04B" style={s.inputSpinner} />}
    </View>
    {searching && <Text style={s.placeStatus}>{searchingText}</Text>}
    {empty && !searching && !selected && <Text style={[s.placeStatus, s.careText]}>{none}</Text>}
    {options.length > 0 && <View style={s.placeOptions}>{options.map((option) => <Pressable key={`${option.display_name}-${option.time_zone}`} onPress={() => { onChange(option.display_name, option); setOptions([]); }} style={s.placeOption}>
      <Text style={s.placeOptionName}>{option.display_name}</Text>
      <Text style={s.placeOptionZone}>{option.time_zone}</Text>
    </Pressable>)}</View>}
    {selected && <Text style={s.selectedPlace}>✓ {selected.time_zone} · {selected.latitude.toFixed(3)}, {selected.longitude.toFixed(3)}</Text>}
  </View>;
}

function BirthFields({ heading, value, onChange, labels }: { heading?: string; value: BirthInput; onChange: (next: BirthInput) => void; labels: { date: string; time: string; place: string; placeHint: string; placeSearching: string; placeNone: string } }) {
  const s = useS();
  return <View style={heading ? s.personBlock : undefined}>
    {heading && <Text style={s.personHeading}>{heading}</Text>}
    <View style={s.fieldRow}>
      <View style={s.fieldHalf}><DateField kind="date" label={labels.date} value={value.date} onChange={(date) => onChange({ ...value, date })} /></View>
      <View style={s.fieldHalf}><DateField kind="time" label={labels.time} value={value.time} onChange={(time) => onChange({ ...value, time })} /></View>
    </View>
    <PlaceField label={labels.place} hint={labels.placeHint} searching={labels.placeSearching} none={labels.placeNone} value={value.place} selected={value.selected} onChange={(place, selected) => onChange({ ...value, place, selected })} />
  </View>;
}

function Tabs<T extends string>({ items, value, onChange }: { items: { key: T; label: string }[]; value: T; onChange: (key: T) => void }) {
  const s = useS();
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.tabs}>
    {items.map((item) => <Pressable key={item.key} onPress={() => onChange(item.key)} style={[s.tab, value === item.key && s.tabActive]}>
      <Text style={[s.tabText, value === item.key && s.tabTextActive]}>{item.label}</Text>
    </Pressable>)}
  </ScrollView>;
}

function Card({ title, info, children }: { title?: string; info?: Guide; children: React.ReactNode }) {
  const s = useS();
  return <View style={s.card}>
    {title && <Text style={s.cardTitle}>{title}</Text>}
    {info && <Explain guide={info} />}
    {children}
  </View>;
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  const s = useS();
  return <View style={s.row}>
    <Text style={[s.rowLabel, muted && s.muted]}>{label}</Text>
    <Text style={s.rowValue}>{value}</Text>
  </View>;
}

function shiftDate(iso: string, days: number) {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function birthPayload(input: BirthInput) {
  return {
    date: input.date,
    local_time: input.time,
    place_query: input.selected!.display_name,
    latitude: input.selected!.latitude,
    longitude: input.selected!.longitude,
    time_zone: input.selected!.time_zone,
  };
}

const copy = {
  en: {
    eyebrow: "VEDIC ASTROLOGY, MADE CLEAR",
    title: "Your sky,\nthoughtfully read.",
    intro: "South Indian astrology for everyday life. Private by design, clear about its traditions.",
    chart: "Birth chart",
    panchangam: "Panchangam",
    name: "Name reading",
    chartSub: "Explore your Rasi and Navamsa",
    panchSub: "See today's traditional timings",
    nameSub: "Start with the name you know",
    date: "Birth date",
    time: "Birth time",
    place: "Birth place",
    placeHint: "City, region, country",
    placeSearching: "Searching places…",
    placeNone: "No matching place. Try the nearest town or city.",
    chartAction: "Prepare my chart",
    dateAction: "View Panchangam",
    nameField: "Your name",
    nameAction: "Explore this name",
    dateToday: "Today",
    privacy: "Your details stay yours",
    privacyText: "Your account keeps only your Google name and email. Birth details are never stored. Core astrology features do not depend on an AI service.",
    method: "Calculation method",
    methodText: "Sidereal zodiac · Lahiri ayanamsa · South Indian chart",
    note: "A name alone cannot determine a birth chart or birth star. Name readings are a separate, limited tradition.",
    resultReady: "Request received",
    enginePending: "The calculation engine is not connected yet. Your form is ready; chart results will appear when the verified engine is integrated.",
    loading: "Preparing…",
    fallback: "Backend unavailable. Start the API server to continue.",
    select: "Choose a section",
    fillRequired: "Please complete the required fields first.",
    chartKicker: "01 / BIRTH DETAILS",
    panchKicker: "02 / DAILY ALMANAC",
    nameKicker: "03 / NAME TRADITION",
  },
  te: {
    eyebrow: "వేద జ్యోతిష్యం — సులభంగా",
    title: "మీ ఆకాశం,\nస్పష్టమైన వివరణతో.",
    intro: "దక్షిణ భారత సంప్రదాయ జ్యోతిష్యం. మీ గోప్యతకు ప్రాధాన్యం, సంప్రదాయాలపై స్పష్టత.",
    chart: "జన్మ కుండలి",
    panchangam: "పంచాంగం",
    name: "పేరు విశ్లేషణ",
    chartSub: "రాశి, నవాంశం తెలుసుకోండి",
    panchSub: "నేటి సంప్రదాయ సమయాలు చూడండి",
    nameSub: "మీకు తెలిసిన పేరుతో ప్రారంభించండి",
    date: "పుట్టిన తేదీ",
    time: "పుట్టిన సమయం",
    place: "పుట్టిన ప్రదేశం",
    placeHint: "నగరం, ప్రాంతం, దేశం",
    placeSearching: "స్థలాలను వెతుకుతున్నాం…",
    placeNone: "సరిపడే స్థలం దొరకలేదు. దగ్గరలోని పట్టణం లేదా నగరం పేరు ఇవ్వండి.",
    chartAction: "నా కుండలి చూడండి",
    dateAction: "పంచాంగం చూడండి",
    nameField: "మీ పేరు",
    nameAction: "పేరు తెలుసుకోండి",
    dateToday: "ఈ రోజు",
    privacy: "మీ వివరాలు మీవే",
    privacyText: "మీ ఖాతాలో Google పేరు, ఈమెయిల్ మాత్రమే ఉంటాయి. జన్మ వివరాలు ఎప్పుడూ నిల్వ చేయబడవు. ప్రధాన జ్యోతిష్య ఫీచర్లకు AI అవసరం లేదు.",
    method: "గణన పద్ధతి",
    methodText: "నిరయణం · లాహిరి అయనాంశం · దక్షిణ భారత కుండలి",
    note: "పేరు మాత్రమే జన్మ కుండలి లేదా జన్మ నక్షత్రాన్ని నిర్ణయించదు. పేరు విశ్లేషణ వేరైన, పరిమిత సంప్రదాయం.",
    resultReady: "అభ్యర్థన అందింది",
    enginePending: "గణన వ్యవస్థ ఇంకా అనుసంధానించబడలేదు. ధృవీకరించిన గణన వ్యవస్థ జోడించిన తర్వాత ఫలితాలు కనిపిస్తాయి.",
    loading: "సిద్ధం చేస్తున్నాం…",
    fallback: "బ్యాకెండ్ అందుబాటులో లేదు. కొనసాగించడానికి API సర్వర్‌ను ప్రారంభించండి.",
    select: "విభాగాన్ని ఎంచుకోండి",
    fillRequired: "దయచేసి అవసరమైన వివరాలను నమోదు చేయండి.",
    chartKicker: "01 / జన్మ వివరాలు",
    panchKicker: "02 / నేటి పంచాంగం",
    nameKicker: "03 / పేరు సంప్రదాయం",
  },
  ta: {
    eyebrow: "வேத ஜோதிடம் — தெளிவாக",
    title: "உங்கள் வானம்,\nகவனமான விளக்கத்துடன்.",
    intro: "தென்னிந்திய ஜோதிடம். தனியுரிமைக்கு முன்னுரிமை; மரபுகள் தெளிவாகக் குறிப்பிடப்படும்.",
    chart: "ஜாதகம்",
    panchangam: "பஞ்சாங்கம்",
    name: "பெயர் வாசிப்பு",
    chartSub: "ராசி மற்றும் நவாம்சத்தை அறியுங்கள்",
    panchSub: "இன்றைய பாரம்பரிய நேரங்களைப் பாருங்கள்",
    nameSub: "உங்களுக்குத் தெரிந்த பெயரில் தொடங்குங்கள்",
    date: "பிறந்த தேதி",
    time: "பிறந்த நேரம்",
    place: "பிறந்த இடம்",
    placeHint: "நகரம், பகுதி, நாடு",
    placeSearching: "இடங்களைத் தேடுகிறோம்…",
    placeNone: "பொருந்தும் இடம் இல்லை. அருகிலுள்ள ஊர் அல்லது நகரத்தை முயற்சிக்கவும்.",
    chartAction: "என் ஜாதகத்தைப் பார்க்கவும்",
    dateAction: "பஞ்சாங்கத்தைப் பார்க்கவும்",
    nameField: "உங்கள் பெயர்",
    nameAction: "இந்தப் பெயரை அறியுங்கள்",
    dateToday: "இன்று",
    privacy: "உங்கள் விவரங்கள் உங்களுக்கே",
    privacyText: "உங்கள் கணக்கில் Google பெயர், மின்னஞ்சல் மட்டுமே இருக்கும். பிறப்பு விவரங்கள் ஒருபோதும் சேமிக்கப்படாது. முக்கிய ஜோதிட அம்சங்களுக்கு AI தேவையில்லை.",
    method: "கணிப்பு முறை",
    methodText: "நிரயண ராசி · லாஹிரி அயனாம்சம் · தென்னிந்திய ஜாதகம்",
    note: "பெயர் மட்டும் பிறப்பு ஜாதகம் அல்லது நட்சத்திரத்தை நிர்ணயிக்காது. பெயர் வாசிப்பு தனியான, வரையறுக்கப்பட்ட மரபு.",
    resultReady: "கோரிக்கை பெறப்பட்டது",
    enginePending: "கணிப்பு இயந்திரம் இன்னும் இணைக்கப்படவில்லை. சரிபார்க்கப்பட்ட இயந்திரம் இணைந்த பிறகு ஜாதக முடிவுகள் காட்டப்படும்.",
    loading: "தயார் செய்கிறது…",
    fallback: "API கிடைக்கவில்லை. தொடர FastAPI சேவையகத்தைத் தொடங்கவும்.",
    select: "ஒரு பகுதியைத் தேர்ந்தெடுக்கவும்",
    fillRequired: "தேவையான விவரங்களை முதலில் நிரப்பவும்.",
    chartKicker: "01 / பிறப்பு விவரங்கள்",
    panchKicker: "02 / தினசரி பஞ்சாங்கம்",
    nameKicker: "03 / பெயர் மரபு",
  },
} satisfies Record<Locale, Record<string, string>>;

const features: Feature[] = ["chart", "horoscope", "panchangam", "matching", "name"];
const vargaSourceNote = "Divisional chart uses as listed in the sodasavarga chapter of Brhat Parasara Hora Sastra; edition to be confirmed.";
const MAJOR_PLANETS = new Set(["mars", "jupiter", "saturn", "rahu", "ketu"]);
const TEXT_SCALES = [1, 1.15, 1.3];

function localDateISO() {
  const now = new Date();
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

const LOCALE_KEY = "jyotish.locale";
const storedLocale = (): Locale => {
  try {
    const v = typeof localStorage !== "undefined" ? localStorage.getItem(LOCALE_KEY) : null;
    return v === "te" || v === "ta" ? v : "en";
  } catch { return "en"; }
};

// Nothing is shown until the user signs in (web). Android sign-in comes later, so there the app opens directly.
export default function App() {
  const auth = useSession();
  const [locale, setLocaleState] = useState<Locale>(storedLocale);
  const changeLocale = (value: Locale) => {
    setLocaleState(value);
    try { localStorage.setItem(LOCALE_KEY, value); } catch { /* storage unavailable */ }
  };
  if (auth.status === "loading" || auth.status === "offline" || auth.status === "signed_out") {
    return <LoginScreen locale={locale} onLocale={changeLocale} status={auth.status} config={auth.config}
      onSignedIn={auth.setSession} onRetry={auth.retry} />;
  }
  const session = auth.session;
  return <MainApp key={session?.user.id ?? "guest"} initialLocale={locale} onLocaleChange={changeLocale}
    account={(current, compact) => session ? <AccountControl locale={current} compact={compact} session={session} onSignedOut={() => auth.setSession(null)} /> : null} />;
}

function MainApp({ initialLocale, onLocaleChange, account }: {
  initialLocale: Locale; onLocaleChange: (locale: Locale) => void; account: (locale: Locale, compact: boolean) => React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const setLocale = (value: Locale) => { setLocaleState(value); onLocaleChange(value); };
  const [scaleIndex, setScaleIndex] = useState(1);
  const [feature, setFeature] = useState<Feature>("sky");
  const [myBirth, setMyBirth] = useState<BirthInput>(emptyBirth);
  const [formOpen, setFormOpen] = useState(true);
  const [showNotes, setShowNotes] = useState(false);
  const [showAllDashas, setShowAllDashas] = useState(false);
  const [openWhy, setOpenWhy] = useState<Record<string, boolean>>({});
  const [panchPlace, setPanchPlace] = useState<{ text: string; selected: PlaceOption | null }>({ text: "", selected: null });
  const [name, setName] = useState("");
  const [nameBirthDate, setNameBirthDate] = useState("");
  const [numerologyResult, setNumerologyResult] = useState<NumerologyResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [chartResult, setChartResult] = useState<BirthChartResult | null>(null);
  const [chartTab, setChartTab] = useState<ChartTab>("summary");
  const [vargaFactor, setVargaFactor] = useState(10);
  const [panchangamResult, setPanchangamResult] = useState<PanchangamResult | null>(null);
  const [groom, setGroom] = useState<BirthInput>(emptyBirth);
  const [bride, setBride] = useState<BirthInput>(emptyBirth);
  const [matchingResult, setMatchingResult] = useState<MatchingResult | null>(null);
  const [matchCharts, setMatchCharts] = useState<{ groom: BirthChartResult | null; bride: BirthChartResult | null }>({ groom: null, bride: null });
  const [matchTab, setMatchTab] = useState<MatchTab>("verdict");
  const [horoPeriod, setHoroPeriod] = useState<"month" | "year">("month");
  const [horoValue, setHoroValue] = useState(localDateISO().slice(0, 7));
  const [horoResult, setHoroResult] = useState<PeriodHoroscope | null>(null);
  const [horoTab, setHoroTab] = useState<HoroTab>("overview");
  const [yearStart, setYearStart] = useState(Number(localDateISO().slice(0, 4)));
  const [yearBusy, setYearBusy] = useState(false);
  const [showAllEvents, setShowAllEvents] = useState(false);
  const [aiEnabled, setAiEnabled] = useState(false);
  const [aiConsent, setAiConsent] = useState(false);
  const [aiResults, setAiResults] = useState<Record<string, AiReading>>({});
  const [aiBusyKey, setAiBusyKey] = useState<string | null>(null);
  const [aiError, setAiError] = useState("");
  const [aiUsage, setAiUsage] = useState<{ reading?: AiUsage; chat?: AiUsage; plan?: Plan }>({});
  // Today's AI allowance and the plan, shown before the first use (the server is the one that enforces both).
  const refreshUsage = () => getJson<{ reading: AiUsage; chat: AiUsage; plan: Plan }>("/ai/usage").then(setAiUsage).catch(() => undefined);
  useEffect(() => { refreshUsage(); }, []);
  const plan = aiUsage.plan;
  const locked = isLocked(plan); // free plan once payments are open
  const billingOpen = Boolean(plan?.billing);
  // Premium is its own page (/premium on the web, so Back and shared links work).
  const onPremiumPath = () => Platform.OS === "web" && typeof window !== "undefined" && window.location.pathname === "/premium";
  const [premiumOpen, setPremiumOpen] = useState(onPremiumPath);
  const scrollRef = useRef<{ scrollTo: (options: { y: number; animated: boolean }) => void } | null>(null);
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const sync = () => setPremiumOpen(onPremiumPath());
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  const openPremium = () => {
    if (Platform.OS === "web" && !onPremiumPath()) window.history.pushState({ premium: true }, "", "/premium");
    setPremiumOpen(true);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };
  const closePremium = () => {
    if (Platform.OS === "web" && onPremiumPath()) {
      if (window.history.state?.premium) window.history.back();
      else window.history.replaceState(null, "", "/");
    }
    setPremiumOpen(false);
  };
  const readingLeft = aiLeftText(aiUsage.reading, locale);
  const readingDone = usedUp(aiUsage.reading);
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const indic = locale !== "en";
  const s = useMemo(() => makeStyles(TEXT_SCALES[scaleIndex], indic), [scaleIndex, indic]);

  const t = copy[locale];
  // Browser tab title: the name and its meaning, in the reader's language.
  useEffect(() => { if (Platform.OS === "web") document.title = `${BRAND} · ${brandMeaning(locale)}`; }, [locale]);
  const fc = featureCopy[locale];
  const rl = resultLabels[locale];
  const ex = explanationCopy[locale];
  const ui = uiCopy[locale];
  const g = guideCopy[locale];
  const lc = lifeCopy(locale);
  const ac = analysisCopy[locale];
  const dl = doshaLabels[locale];
  const names: Names = { planet: (planet) => planetNames[locale][planet] ?? planet, sign: (sign) => signNames[locale][sign] ?? String(sign) };
  const gocharaStatus: Record<string, string> = { favourable: fc.favourable, unfavourable: fc.unfavourable, obstructed: fc.obstructed, not_classified: fc.notClassified };
  const featureText = (item: Feature) => ({
    sky: { title: skyCopy(locale).dock.sky, sub: skyCopy(locale).sub, action: skyCopy(locale).cards.open },
    chart: { title: t.chart, sub: t.chartSub, action: t.chartAction },
    panchangam: { title: t.panchangam, sub: t.panchSub, action: t.dateAction },
    matching: { title: fc.matching, sub: fc.matchingSub, action: fc.matchingAction },
    horoscope: { title: ex.labels.horoscope, sub: ex.labels.horoscopeSub, action: ex.labels.horoscopeAction },
    name: { title: t.name, sub: fc.nameSubNew, action: fc.nameAction },
  })[item];
  const birthLabels = { date: t.date, time: t.time, place: t.place, placeHint: t.placeHint, placeSearching: t.placeSearching, placeNone: t.placeNone };
  const note = (text: string | undefined, key?: string) => showNotes && text ? <Text key={key} style={s.note}>{text}</Text> : null;
  const today = localDateISO();
  const [panchDate, setPanchDate] = useState(localDateISO());

  useEffect(() => {
    if (Platform.OS !== "web" || document.getElementById("jy-fonts")) return;
    const link = document.createElement("link");
    link.id = "jy-fonts"; link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&display=swap";
    document.head.appendChild(link);
    // Phones: size the app to the visible screen (100dvh), so the browser's toolbar never hides the bottom bar.
    const fit = document.createElement("style");
    fit.textContent = "@supports (height: 100dvh) { html, body, #root { height: 100dvh; } }";
    document.head.appendChild(fit);
  }, []);

  useEffect(() => {
    fetch(`${API_BASE_URL}/capabilities`)
      .then((response) => response.json())
      .then((caps) => setAiEnabled(Boolean(caps?.features?.llm_explanations)))
      .catch(() => setAiEnabled(false));
  }, []);

  function updateMyBirth(next: BirthInput) {
    setMyBirth(next);
    setChartResult(null);
    setHoroResult(null);
  }

  function chooseFeature(item: Feature) {
    if (premiumOpen) closePremium();
    setFeature(item);
    setMessage("");
    const hasResult = item === "chart" ? chartResult : item === "horoscope" ? horoResult : item === "matching" ? matchingResult : null;
    setFormOpen(!hasResult);
  }

  const birthComplete = (input: BirthInput) => Boolean(input.date.trim() && input.time.trim());
  const formPeople = feature === "matching" ? [groom, bride] : feature === "chart" || feature === "horoscope" ? [myBirth] : [];
  const placesReady = formPeople.every((person) => person.selected) && (feature !== "panchangam" || !!panchPlace.selected);

  async function submit() {
    const people = feature === "matching" ? [groom, bride] : feature === "chart" || feature === "horoscope" ? [myBirth] : [];
    if (people.some((person) => !birthComplete(person))) { setMessage(t.fillRequired); return; }
    if (people.some((person) => !person.selected)) { setMessage(rl.selectPlace); return; }
    if (feature === "horoscope" && !(horoPeriod === "month" ? /^\d{4}-(0[1-9]|1[0-2])$/ : /^\d{4}$/).test(horoValue.trim())) { setMessage(ex.labels.invalidPeriod); return; }
    if (feature === "panchangam" && !panchPlace.selected) { setMessage(rl.selectPlace); return; }
    if (feature === "name" && !name.trim()) { setMessage(t.fillRequired); return; }
    setBusy(true);
    setMessage("");
    try {
      if (feature === "horoscope") {
        const [yearPart, monthPart] = horoValue.trim().split("-");
        const result = await postJson<PeriodHoroscope>("/horoscope/period", {
          birth: birthPayload(myBirth), period: horoPeriod, year: Number(yearPart),
          month: horoPeriod === "month" ? Number(monthPart) : null, locale,
        });
        setShowAllEvents(horoPeriod === "month");
        setHoroResult(result);
        setHoroTab("overview");
        setFormOpen(false);
      } else if (feature === "matching") {
        // Both people's own charts feed the married-life, children and timing parts of the report.
        const chartOf = (person: BirthInput) => postJson<BirthChartResult>("/charts/birth", {
          birth: birthPayload(person), conventions: { zodiac: "sidereal", ayanamsa: "lahiri", nodes: "mean", chart_style: "south_indian" }, locale,
        }).catch(() => null);
        const [match, groomChart, brideChart] = await Promise.all([
          postJson<MatchingResult>("/matching/ashtakoota", { groom: birthPayload(groom), bride: birthPayload(bride), locale }), chartOf(groom), chartOf(bride),
        ]);
        setMatchingResult(match);
        setMatchCharts({ groom: groomChart, bride: brideChart });
        setMatchTab("verdict");
        setFormOpen(false);
      } else if (feature === "chart") {
        const result = await postJson<BirthChartResult>("/charts/birth", {
          birth: birthPayload(myBirth),
          conventions: { zodiac: "sidereal", ayanamsa: "lahiri", nodes: "mean", chart_style: "south_indian" },
          locale,
        });
        setChartResult(result);
        setChartTab("summary");
        setFormOpen(false);
      } else if (feature === "panchangam") {
        const place = panchPlace.selected!;
        setPanchangamResult(await postJson<PanchangamResult>("/panchangam", { place_query: place.display_name, latitude: place.latitude, longitude: place.longitude, time_zone: place.time_zone, date: panchDate, locale }));
      } else {
        // Numerology runs on the device; the name is never sent to the API.
        const result = calculateNumerology(name, nameBirthDate);
        setNumerologyResult(result);
        if (result.lettersCounted === 0) setMessage(fc.noLatinLetters);
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t.fallback);
    } finally {
      setBusy(false);
    }
  }

  // ---------- AI reading ----------
  const birthKey = `${myBirth.date}|${myBirth.time}|${myBirth.selected?.display_name ?? ""}`;
  const aiKey = (kind: string, period = "") => `${kind}|${period}|${locale}|${birthKey}`;

  async function requestAi(kind: "chart" | "month" | "year") {
    const key = aiKey(kind, kind === "chart" ? "" : horoValue);
    const [yearPart, monthPart] = horoValue.trim().split("-");
    setAiBusyKey(key);
    setAiError("");
    try {
      const result = await postJson<AiReading>("/ai/reading", {
        birth: birthPayload(myBirth), kind, locale, consent: aiConsent,
        year: kind === "chart" ? null : Number(yearPart), month: kind === "month" ? Number(monthPart) : null,
      });
      setAiResults((current) => ({ ...current, [key]: result }));
      if (result.usage) setAiUsage((current) => ({ ...current, reading: result.usage }));
      refreshUsage();
    } catch (error) {
      setAiError(aiErrorText(error, locale, "reading", t.fallback));
    } finally {
      setAiBusyKey(null);
    }
  }

  const matchAiKey = () => `match|${locale}|${groom.date}|${groom.time}|${groom.selected?.display_name ?? ""}|${bride.date}|${bride.time}|${bride.selected?.display_name ?? ""}`;

  async function requestMatchAi() {
    const key = matchAiKey();
    setAiBusyKey(key);
    setAiError("");
    try {
      const result = await postJson<AiReading>("/ai/match", { groom: birthPayload(groom), bride: birthPayload(bride), locale, consent: aiConsent });
      setAiResults((current) => ({ ...current, [key]: result }));
      if (result.usage) setAiUsage((current) => ({ ...current, reading: result.usage }));
      refreshUsage();
    } catch (error) {
      setAiError(aiErrorText(error, locale, "reading", t.fallback));
    } finally {
      setAiBusyKey(null);
    }
  }

  /** One person's data for the matching report: planets, houses, dasha periods and life-area verdicts. */
  function personData(chart: BirthChartResult | null, birthDate: string): PersonData | null {
    const f = chart?.features;
    if (!chart?.explanations || !f) return null;
    const dashas = f.vimshottari_dasha.periods;
    const areas = lifeVerdicts({
      planets: chart.explanations.planets, houses: chart.explanations.houses, sarva: f.ashtakavarga.sarva,
      vargas: { ...Object.fromEntries(f.varga_charts.map((v) => [v.factor, v.overview])), 9: navamsaOverview(chart.charts.navamsa) ?? undefined },
      dashas, today, birthDate, mangalDosha: chart.analysis?.dosha_checks?.mangal_dosha ?? null,
    }, locale, names, ex.ord);
    return { planets: chart.explanations.planets, houses: chart.explanations.houses, dashas, areas };
  }

  // ---------- Kundli matching result ----------
  function renderMatching(m: MatchingResult) {
    const mc = matchCopy(locale);
    const gd = personData(matchCharts.groom, groom.date), bd = personData(matchCharts.bride, bride.date);
    const r = matchReport(m, gd, bd, locale, names, ex.ord, today, [Number(groom.date.slice(0, 4)), Number(bride.date.slice(0, 4))]);
    const yearLine = (past: string | null, coming: string | null) => <Text style={s.body}>
      {r.years.since !== null && <Text style={s.bodyMuted}>{mc.ui.past}: </Text>}{r.years.since !== null && (past ?? mc.ui.none)}
      {r.years.since !== null && "  ·  "}<Text style={s.bodyMuted}>{mc.ui.coming}: </Text>{coming ?? mc.ui.none}
    </Text>;
    const levelVerdict: Verdict = r.level === "good" ? "good" : r.level === "care" ? "mixed" : "challenging";
    const badge = (v: Verdict, label: string) => <View style={[s.badge, s[`badge_${v}` as `badge_${Verdict}`]]}><Text style={s.badgeText}>{label}</Text></View>;
    const tabs: { key: MatchTab; label: string }[] = (Object.keys(mc.ui.tabs) as MatchTab[]).map((key) => ({ key, label: mc.ui.tabs[key] }));
    const aiKeyNow = matchAiKey();
    const aiResult = aiResults[aiKeyNow];
    const aiLoading = aiBusyKey === aiKeyNow;
    const dashaNow = (d: PersonData | null) => {
      const row = d?.dashas.find((p) => p.start_date <= today && today <= p.end_date);
      return row ? `${row.lords.map(names.planet).join(" – ")} (${row.start_date.slice(0, 4)}–${row.end_date.slice(0, 4)})` : "—";
    };
    return <View>
      <Tabs items={tabs} value={matchTab} onChange={setMatchTab} />
      {matchTab === "verdict" && <Text style={s.tabIntro}>{mc.ui.intro}</Text>}

      {matchTab === "verdict" && <View>
        <View style={[s.card, s.cardHighlight]}>
          <View style={s.planetHead}>
            <View style={s.planetTitle}><Text style={s.cardTitle}>{r.levelLabel}</Text></View>
            {badge(levelVerdict, `${r.total} / 36`)}
          </View>
          <Text style={s.body}>{r.levelText}</Text>
        </View>
        <Card title={mc.ui.scoreHead}>
          <Row label={r.scoreLabel} value={`${r.total} / 36`} />
          <Text style={s.bodyMuted}>{r.scoreText}</Text>
          <Row label={mc.ui.tabs.poruthams} value={mc.ui.poruthamsOf(r.porCount, r.porMax)} />
          <Text style={s.bodyMuted}>{m.poruthams.minimum_poruthams_present ? mc.ui.minimumOk : mc.ui.minimumNo}</Text>
        </Card>
        {r.plus.length > 0 && <Card title={`✔ ${mc.ui.plus}`}>{r.plus.map((line, i) => <Text key={i} style={[s.body, i > 0 && s.paraGap]}><Text style={s.goodText}>✔ </Text>{line}</Text>)}</Card>}
        {r.minus.length > 0 && <Card title={`⚠ ${mc.ui.minus}`}>{r.minus.map((line, i) => <Text key={i} style={[s.body, i > 0 && s.paraGap]}><Text style={s.careText}>⚠ </Text>{line}</Text>)}</Card>}
        {(gd && bd) ? <Card title={`🕒 ${mc.ui.yearsHead}`}>
          {r.years.since !== null && <Text style={s.bodyMuted}>{mc.ui.sinceNote(r.years.since)}</Text>}
          <Text style={[s.bodyStrong, s.paraGap]}>💍 {mc.ui.marry}</Text>{yearLine(r.years.marryPast, r.years.marry)}
          <Text style={[s.goodText, s.paraGap]}>✔ {mc.ui.goodYears}</Text>{yearLine(r.years.goodPast, r.years.good)}
          <Text style={[s.careText, s.paraGap]}>⚠ {mc.ui.carefulYears}</Text>{yearLine(r.years.carefulPast, r.years.careful)}
        </Card> : <Text style={s.note}>{mc.ui.loadingCharts}</Text>}
        {aiEnabled && <Pressable onPress={() => setMatchTab("ai")} style={s.cta}><Text style={s.ctaText}>✦ {mc.ui.aiTitle} →</Text></Pressable>}
        <View style={s.alert}><Text style={s.alertText}>{mc.ui.disclaimer}</Text></View>
      </View>}

      {matchTab === "points" && <View>
        <Text style={s.tabIntro}>{mc.ui.scoreHead}: {r.total} / 36 · {r.scoreLabel}</Text>
        {r.kootas.map((k) => <View key={k.key} style={s.card}>
          <View style={s.planetHead}>
            <View style={s.planetTitle}><Text style={s.cardTitle}>{k.label}</Text></View>
            {badge(k.status === "full" ? "good" : k.status === "partial" ? "mixed" : "challenging", `${k.score} / ${k.max}`)}
          </View>
          <Text style={s.bodyMuted}>{mc.ui.checks}: {k.what}</Text>
          <Text style={[s.body, s.paraGap]}>{k.says}</Text>
        </View>)}
        {note(m.ashtakoota.method_note)}
      </View>}

      {matchTab === "poruthams" && <View>
        <Text style={s.tabIntro}>{mc.ui.poruthamsOf(r.porCount, r.porMax)} · {m.poruthams.minimum_poruthams_present ? mc.ui.minimumOk : mc.ui.minimumNo}</Text>
        {r.poruthams.map((p) => <View key={p.key} style={s.card}>
          <View style={s.planetHead}>
            <View style={s.planetTitle}><Text style={s.cardTitle}>{p.label}{p.key === "rajju" || p.key === "vedha" ? ` · ${mc.ui.seriousTag}` : ""}</Text></View>
            {badge(p.matches ? "good" : p.key === "rajju" || p.key === "vedha" ? "challenging" : "care", p.matches ? `✓ ${fc.matches}` : `✗ ${fc.noMatch}`)}
          </View>
          <Text style={s.bodyMuted}>{mc.ui.checks}: {p.what}</Text>
          <Text style={[s.body, s.paraGap]}>{p.says}</Text>
        </View>)}
        {note(m.poruthams.method_note)}
      </View>}

      {matchTab === "doshas" && <View>
        {r.doshas.map((d) => <View key={d.key} style={s.card}>
          <View style={s.planetHead}>
            <View style={s.planetTitle}><Text style={s.cardTitle}>{d.label}</Text></View>
            {badge(d.status === "none" ? "good" : d.status === "cancelled" ? "mixed" : d.serious ? "challenging" : "care", mc.ui.status[d.status])}
          </View>
          <Text style={s.body}>{d.text}</Text>
          {d.details?.map((line, i) => <Text key={i} style={[s.bodyMuted, s.paraGap]}>• {line}</Text>)}
        </View>)}
        {note(m.mangal_dosha_note)}
      </View>}

      {matchTab === "life" && <View>
        {!(gd && bd) && <Text style={s.note}>{mc.ui.loadingCharts}</Text>}
        {r.life.map((row) => <View key={row.key} style={s.card}>
          <View style={s.planetHead}>
            <View style={s.planetTitle}><Text style={s.cardTitle}>{row.title}</Text></View>
            {badge(row.verdict, row.label)}
          </View>
          <Text style={s.body}>{row.text}</Text>
          {row.groom && <Text style={[s.body, s.paraGap]}><Text style={s.bodyStrong}>{mc.ui.forGroom}: </Text>{row.groom}</Text>}
          {row.bride && <Text style={[s.body, s.paraGap]}><Text style={s.bodyStrong}>{mc.ui.forBride}: </Text>{row.bride}</Text>}
        </View>)}
      </View>}

      {matchTab === "people" && <View>
        <Text style={s.tabIntro}>{mc.ui.peopleIntro}</Text>
        <View style={[s.chartsPair, wide && s.chartsPairWide]}>
          {([[mc.ui.groom, m.groom, matchCharts.groom, gd], [mc.ui.bride, m.bride, matchCharts.bride, bd]] as const).map(([label, person, chart, data]) => <View key={label} style={s.chartHalf}>
            <Card title={label}>
              {chart && <Row label={mc.ui.lagna} value={names.sign(chart.summary.ascendant_sign)} />}
              <Row label={mc.ui.moonSign} value={names.sign(person.moon_sign)} />
              <Row label={mc.ui.star} value={`${nakshatraNames[locale][person.nakshatra_index - 1]} · ${rl.pada} ${person.nakshatra_pada}`} />
              <Row label={mc.ui.mangal} value={person.mangal_dosha ? mc.ui.yes : mc.ui.no} />
              <Row label={mc.ui.currentDasha} value={dashaNow(data)} />
            </Card>
            {chart && <SouthIndianChart title={`${label} · ${rl.rasi}`} positions={chart.charts.rasi} locale={locale} />}
          </View>)}
        </View>
        {note(m.mangal_dosha_note)}
      </View>}

      {matchTab === "ai" && (!aiEnabled ? <Card title={mc.ui.aiTitle}><Text style={s.body}>{ui.aiNotSetUp}</Text></Card> : <View>
        <Card title={mc.ui.aiTitle} info={g.ai}>
          <Text style={s.body}>{mc.ui.aiIntro}</Text>
          {!aiResult && <Pressable onPress={() => setAiConsent(!aiConsent)} style={s.consentRow}>
            <View style={[s.checkbox, aiConsent && s.checkboxOn]}>{aiConsent && <Text style={s.checkboxTick}>✓</Text>}</View>
            <Text style={s.consentText}>{mc.ui.aiConsent}</Text>
          </Pressable>}
          {!!readingLeft && <View style={[s.aiQuota, readingDone && s.aiQuotaDone]}><Text style={[s.aiQuotaText, readingDone && s.careText]}>{readingDone ? aiLimitText("reading", locale) : `✦ ${readingLeft}`}</Text></View>}
          {readingDone && billingOpen && !plan?.premium && <Pressable onPress={openPremium} accessibilityRole="button"><Text style={s.upgradeLink}>★ {premiumCopy(locale).upgradeLink}</Text></Pressable>}
          {!aiResult && billingOpen && !plan?.match_report && <PremiumLock locale={locale} text={premiumCopy(locale).matchLockText} onOpen={openPremium} />}
          {!aiResult && !(billingOpen && !plan?.match_report) && <Pressable disabled={!aiConsent || aiLoading || readingDone} onPress={requestMatchAi} style={[s.submit, (!aiConsent || aiLoading || readingDone) && s.submitDisabled]}>
            {aiLoading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={s.submitText}>{ui.aiButton} ✦</Text>}
          </Pressable>}
          {aiLoading && <Text style={s.note}>{ui.aiLoading}</Text>}
          {!!aiError && !aiLoading && <View style={s.alert}><Text style={s.alertText}>{aiError}</Text></View>}
        </Card>
        {aiResult && <>
          {!!aiResult.headline && <View style={s.headline}><Text style={s.headlineText}>{aiResult.headline}</Text></View>}
          {aiResult.sections.map((section, index) => <Card key={`mai-${index}`} title={section.title}>
            {section.body.split(/\n+/).map((para, i) => <Text key={i} style={[s.aiBody, i > 0 && s.paraGap]}>{para}</Text>)}
          </Card>)}
          <View style={s.alert}><Text style={s.alertText}>{mc.ui.disclaimer}</Text></View>
          <Pressable disabled={aiLoading} onPress={requestMatchAi} style={s.secondaryButton}>
            {aiLoading ? <ActivityIndicator color="#E8B04B" /> : <Text style={s.secondaryButtonText}>↻ {ui.aiAgain}</Text>}
          </Pressable>
          <Text style={s.note}>{aiResult.model}</Text>
        </>}
      </View>)}
    </View>;
  }

  /** Loads the yearly horoscope for the birth chart's own "Year ahead" tab. */
  async function loadYear(year: number) {
    setYearBusy(true);
    setMessage("");
    setHoroPeriod("year");
    setHoroValue(String(year));
    try {
      const result = await postJson<PeriodHoroscope>("/horoscope/period", { birth: birthPayload(myBirth), period: "year", year, month: null, locale });
      setShowAllEvents(false);
      setHoroResult(result);
      setHoroTab("overview");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t.fallback);
    } finally {
      setYearBusy(false);
    }
  }

  async function changePanchDate(date: string) {
    const place = panchPlace.selected;
    if (!place) return;
    setPanchDate(date);
    setBusy(true);
    setMessage("");
    try {
      setPanchangamResult(await postJson<PanchangamResult>("/panchangam", { place_query: place.display_name, latitude: place.latitude, longitude: place.longitude, time_zone: place.time_zone, date, locale }));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t.fallback);
    } finally {
      setBusy(false);
    }
  }

  function renderAi(kind: "chart" | "month" | "year") {
    const key = aiKey(kind, kind === "chart" ? "" : horoValue);
    const result = aiResults[key];
    const loading = aiBusyKey === key;
    if (!aiEnabled) return <Card title={ui.aiTitle}><Text style={s.body}>{ui.aiNotSetUp}</Text></Card>;
    return <View>
      <Card title={kind === "chart" ? ui.aiTitle : ui.aiPeriodTitle} info={g.ai}>
        {!result && <Pressable onPress={() => setAiConsent(!aiConsent)} style={s.consentRow}>
          <View style={[s.checkbox, aiConsent && s.checkboxOn]}>{aiConsent && <Text style={s.checkboxTick}>✓</Text>}</View>
          <Text style={s.consentText}>{ui.aiConsent}</Text>
        </Pressable>}
        {!!readingLeft && <View style={[s.aiQuota, readingDone && s.aiQuotaDone]}><Text style={[s.aiQuotaText, readingDone && s.careText]}>{readingDone ? aiLimitText("reading", locale) : `✦ ${readingLeft}`}</Text></View>}
          {readingDone && billingOpen && !plan?.premium && <Pressable onPress={openPremium} accessibilityRole="button"><Text style={s.upgradeLink}>★ {premiumCopy(locale).upgradeLink}</Text></Pressable>}
        {!result && <Pressable disabled={!aiConsent || loading || readingDone} onPress={() => requestAi(kind)} style={[s.submit, (!aiConsent || loading || readingDone) && s.submitDisabled]}>
          {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={s.submitText}>{ui.aiButton} ✦</Text>}
        </Pressable>}
        {loading && <Text style={s.note}>{ui.aiLoading}</Text>}
        {!!aiError && !loading && <View style={s.alert}><Text style={s.alertText}>{aiError}</Text></View>}
      </Card>
      {result && <>
        {!!result.headline && <View style={s.headline}><Text style={s.headlineText}>{result.headline}</Text></View>}
        {result.sections.map((section, index) => <Card key={`ai-${index}`} title={section.title}>
          {section.body.split(/\n+/).map((para, p) => <Text key={p} style={[s.aiBody, p > 0 && s.paraGap]}>{para}</Text>)}
        </Card>)}
        <View style={s.alert}><Text style={s.alertText}>{ui.aiDisclaimer}</Text></View>
        <Pressable disabled={loading} onPress={() => requestAi(kind)} style={s.secondaryButton}>
          {loading ? <ActivityIndicator color="#E8B04B" /> : <Text style={s.secondaryButtonText}>↻ {ui.aiAgain}</Text>}
        </Pressable>
        <Text style={s.note}>{result.model}</Text>
      </>}
    </View>;
  }

  // ---------- Birth chart result ----------
  function renderChart(chart: BirthChartResult) {
    const f = chart.features;
    const dashaPeriods = f?.vimshottari_dasha.periods ?? [];
    const currentIndex = dashaPeriods.findIndex((p) => p.start_date <= today && today <= p.end_date);
    const current = currentIndex >= 0 ? dashaPeriods[currentIndex] : null;
    const aiChart = aiResults[aiKey("chart")];
    const planetFacts = chart.explanations?.planets ?? [];
    const periodCard = (r: PeriodReading, key: string, highlight = false) => <View key={key} style={[s.card, highlight && s.cardHighlight]}>
      <View style={s.planetHead}>
        <View style={s.planetTitle}><Text style={s.cardTitle}>{r.title}</Text><Text style={s.bodyMuted}>{r.years}</Text></View>
        <View style={[s.badge, s[`badge_${r.verdict}` as `badge_${Verdict}`]]}><Text style={s.badgeText}>{r.verdictLabel}</Text></View>
      </View>
      {r.lines.map((line, index) => <Text key={index} style={[s.body, index > 0 && s.paraGap]}>{line}</Text>)}
      {r.improves.length > 0 && <Text style={[s.body, s.paraGap]}><Text style={s.goodText}>✔ {lc.ui.improves}: </Text>{r.improves.join(", ")}</Text>}
      {r.care.length > 0 && <Text style={[s.body, s.paraGap]}><Text style={s.careText}>⚠ {lc.ui.care}: </Text>{r.care.join(", ")}</Text>}
    </View>;
    const gemCard = f?.gemstones && (() => {
          const gc = gemCopy(locale);
          const picks = pickGems(planetFacts);
          const gemOf = (planet: string) => f.gemstones!.associations.find((a) => a.planet === planet);
          const avoid = avoidGems(planetFacts, picks.map((pick) => pick.planet));
          return <Card title={`💎 ${gc.title}`} info={g.gems}>
            <Text style={s.body}>{gc.intro}</Text>
            {picks.map((pick) => {
              const item = gemOf(pick.planet);
              if (!item) return null;
              return <View key={`pick-${pick.planet}`} style={s.gemPick}>
                <Text style={s.gemName}>{fc.gemNames[item.gem] ?? item.gem} ({item.sanskrit})</Text>
                <Text style={s.bodyStrong}>{names.planet(pick.planet)}</Text>
                <Text style={s.body}>{gc.why[pick.role](names.planet(pick.planet))}</Text>
                {pick.weak && <Text style={[s.bodyMuted, s.paraGap]}>⚠ {gc.weak}</Text>}
              </View>;
            })}
            {avoid.length > 0 && <View style={s.readingBlock}>
              <Text style={[s.smallHeading, s.careText]}>✖ {gc.avoidHead}</Text>
              {avoid.map((a) => {
                const item = gemOf(a.planet);
                return item ? <Text key={`avoid-${a.planet}`} style={[s.body, s.paraGap]}>• {gc.avoid(fc.gemNames[item.gem] ?? item.gem, names.planet(a.planet), a.houses.map(ex.ord).join(", "))}</Text> : null;
              })}
            </View>}
            <Text style={[s.bodyMuted, s.paraGap]}>{gc.others}</Text>
            <Text style={s.note}>{gc.caution}</Text>
          </Card>;
        })();
    const lifeAreas: AreaVerdict[] = chart.explanations && f ? lifeVerdicts({
      planets: planetFacts, houses: chart.explanations.houses, sarva: f.ashtakavarga.sarva,
      vargas: { ...Object.fromEntries(f.varga_charts.map((v) => [v.factor, v.overview])), 9: navamsaOverview(chart.charts.navamsa) ?? undefined },
      dashas: dashaPeriods, today, birthDate: myBirth.date, mangalDosha: chart.analysis?.dosha_checks?.mangal_dosha ?? null,
    }, locale, names, ex.ord) : [];
    const mahaSpans: Record<string, { from: string; to: string }> = {};
    for (const period of dashaPeriods) {
      const lord = period.lords[0];
      const span = mahaSpans[lord];
      if (!span) mahaSpans[lord] = { from: period.start_date, to: period.end_date };
      else { if (period.start_date < span.from) span.from = period.start_date; if (period.end_date > span.to) span.to = period.end_date; }
    }
    const tabs: { key: ChartTab; label: string }[] = [
      { key: "summary", label: ui.tabSummary }, { key: "life", label: lc.ui.tab }, { key: "year", label: lc.ui.yearTab }, { key: "planets", label: ui.tabPlanets }, { key: "charts", label: ui.tabCharts },
      { key: "dasha", label: ui.tabDasha }, { key: "more", label: ui.tabMore }, { key: "ai", label: ui.tabAi },
    ];
    return <View>
      <Tabs items={tabs} value={chartTab} onChange={(key) => {
        setChartTab(key);
        if (key === "year" && !locked && !(horoResult?.period === "year") && !yearBusy) { const next = Number(today.slice(0, 4)) + 1; setYearStart(next - 1); loadYear(next); }
      }} />
      <Text style={s.tabIntro}>{chartTab === "life" ? lc.ui.intro : chartTab === "year" ? lc.ui.yearIntro : chartTab === "dasha" ? lc.ui.dashaIntro : g.tabs[chartTab]}</Text>

      {chartTab === "summary" && <View>
        <View style={[s.factGrid, wide && s.factGridWide]}>
          {[
            [rl.ascendant, names.sign(chart.summary.ascendant_sign), g.facts.lagna],
            [rl.moon, names.sign(chart.summary.moon_sign), g.facts.moon],
            [rl.star, `${nakshatraNames[locale][chart.summary.nakshatra_index - 1]} · ${rl.pada} ${chart.summary.nakshatra_pada}`, g.facts.star],
            [ui.currentDasha, current ? current.lords.map(names.planet).join(" / ") : "—", g.facts.dasha],
          ].map(([label, value, hint]) => <View key={label} style={[s.fact, wide && s.factWide]}>
            <Text style={s.factLabel}>{label}</Text>
            <Text style={s.factValue}>{value}</Text>
            <Text style={s.factHint}>{hint}</Text>
          </View>)}
        </View>
        <View style={[s.chartsPair, wide && s.chartsPairWide]}>
          <View style={s.chartHalf}><SouthIndianChart title={rl.rasi} positions={chart.charts.rasi} locale={locale} /><Explain guide={g.rasi} /></View>
          <View style={s.chartHalf}><SouthIndianChart title={rl.navamsa} positions={chart.charts.navamsa} locale={locale} /><Explain guide={g.navamsa} /></View>
        </View>
        <View style={[s.chartsPair, wide && s.chartsPairWide]}>
          <View style={s.chartHalf}><SouthIndianChart title={CHANDRA[locale].title} positions={chart.charts.rasi} locale={locale}
            from={{ sign: chart.summary.moon_sign, tag: CHANDRA[locale].tag, note: CHANDRA[locale].note }} /></View>
          <View style={[s.chartHalf, wide && { justifyContent: "center" }]}><Explain guide={{ what: CHANDRA[locale].what, how: CHANDRA[locale].how }} /></View>
        </View>
        <ChartLegend locale={locale} />
        {f?.rasi_overview && <Card title={ex.labels.vargaOverview} info={g.d1Overview}>
          {ex.vargaLines(f.rasi_overview, names).map((line, index) => <Text key={`d1-${index}`} style={index === 0 ? s.bodyStrong : s.body}>{line}</Text>)}
        </Card>}
        {chart.analysis && <Card title={ac.doshaTitle} info={g.doshas}>
          {chart.analysis.dosha_checks && <>
            <Row label={dl.mangal} value={chart.analysis.dosha_checks.mangal_dosha ? dl.detected : dl.notDetected} />
            <Row label={dl.kaalSarp} value={chart.analysis.dosha_checks.kaal_sarp_dosha ? dl.detected : dl.notDetected} />
          </>}
          {chart.analysis.doshas.filter((dosha) => !(chart.analysis?.dosha_checks && (dosha === "Manglik Dosha" || dosha === "Kala Sarpa Dosha"))).map((dosha) => <View key={`dosha-${dosha}`} style={s.listItem}>
            <View style={s.rowInline}><Text style={s.rowLabel}>{g.doshaNames[dosha]?.name ?? dosha}</Text><Text style={s.rowValue}>{dl.detected}</Text></View>
            {g.doshaNames[dosha] && <Text style={s.bodyMuted}>{g.doshaNames[dosha].what}</Text>}
          </View>)}
          {f && <Row label={ui.sadeSatiNow} value={rl[f.sade_sati.status] ?? f.sade_sati.status} />}
          {note(chart.analysis.dosha_checks?.method_note)}
        </Card>}
        {chart.analysis && <Card title={ac.yogaTitle} info={g.yogas}>
          {chart.analysis.yogas.length === 0 && (f?.raja_yogas.detected_names.length ?? 0) === 0
            ? <Text style={s.body}>{ac.noYogas}</Text>
            : [...chart.analysis.yogas.map((yoga) => ac.yogas[yoga] ?? yoga), ...(f?.raja_yogas.detected_names ?? [])].map((yoga) => <Text key={`yoga-${yoga}`} style={s.body}>• {yoga}</Text>)}
        </Card>}
        {f?.gemstones && (() => {
          const gc = gemCopy(locale);
          const picks = pickGems(planetFacts).map((pick) => f.gemstones!.associations.find((a) => a.planet === pick.planet)).filter(Boolean);
          return picks.length ? <Pressable onPress={() => setChartTab("life")} style={s.gemPick}>
            <Text style={s.smallHeading}>💎 {gc.title}</Text>
            <Text style={s.gemName}>{picks.map((item) => `${fc.gemNames[item!.gem] ?? item!.gem} (${names.planet(item!.planet)})`).join("  ·  ")}</Text>
            <Text style={s.link}>{lc.ui.tab} →</Text>
          </Pressable> : null;
        })()}
        <View style={s.cta}>
          <Text style={s.ctaTitle}>✦ {ui.aiCtaTitle}</Text>
          <Text style={s.ctaText}>{ui.aiCtaText}</Text>
          <Pressable onPress={() => setChartTab("ai")} style={s.ctaButton}><Text style={s.ctaButtonText}>{ui.aiCtaButton} →</Text></Pressable>
        </View>
      </View>}

      {chartTab === "year" && locked && <PremiumLock locale={locale} onOpen={openPremium} />}
      {chartTab === "year" && !locked && <View>
        {(() => {
          const thisYear = Number(today.slice(0, 4));
          const birthYear = Number(myBirth.date.slice(0, 4)) || 1900;
          const years = [0, 1, 2, 3].map((i) => yearStart + i).filter((y) => y >= birthYear && y <= 2100);
          const shown = horoResult?.period === "year" ? horoResult.year : null;
          return <View style={s.yearBar}>
            <Pressable disabled={yearStart <= birthYear} onPress={() => setYearStart(Math.max(birthYear, yearStart - 4))} style={s.yearArrow}><Text style={s.link}>{lc.ui.prevYear}</Text></Pressable>
            {years.map((y) => <Pressable key={y} onPress={() => loadYear(y)} style={[s.yearChip, shown === y && s.yearChipActive]}>
              <Text style={[s.yearChipText, shown === y && s.yearChipTextActive]}>{y}</Text>
              {y === thisYear && <Text style={[s.yearChipSub, shown === y && s.yearChipTextActive]}>{lc.ui.thisYear}</Text>}
            </Pressable>)}
            <Pressable disabled={yearStart + 4 > 2100} onPress={() => setYearStart(yearStart + 4)} style={s.yearArrow}><Text style={s.link}>{lc.ui.nextYear}</Text></Pressable>
          </View>;
        })()}
        {yearBusy && <View style={s.cta}><ActivityIndicator color="#E8B04B" /><Text style={s.note}>{lc.ui.loading}</Text></View>}
        {!yearBusy && horoResult?.period === "year" && <>
          <Text style={s.sectionHeading}>{lc.ui.yearMeans(horoResult.year)}</Text>
          {horoResult.dasha_periods.map((period, index) => periodCard(periodReading([period.maha, ...(period.antar ? [period.antar] : [])], period.start_date, period.end_date, planetFacts, locale, names, ex.ord), `yr-${index}`))}
          {renderHoroscope(horoResult)}
        </>}
      </View>}

      {chartTab === "life" && <View>
        {(() => {
          const pc = plainCopy(locale);
          const rows = dashaPeriods.filter((d) => d.end_date >= today).slice(0, 8).map((d) => {
            const hits = (good: boolean) => lifeAreas.filter((a) => a.key !== "profession" && a.events.some((e) => e.good === good && e.from < d.end_date && e.to > d.start_date)).map((a) => a.title);
            return { d, good: hits(true), care: hits(false) };
          }).filter((r) => r.good.length || r.care.length).slice(0, 6);
          if (!rows.length) return null;
          return <Card title={`🗓 ${pc.heads.overallTitle}`}>
            <Text style={s.bodyMuted}>{pc.heads.overallIntro}</Text>
            {rows.map(({ d, good, care }) => {
              const a = d.start_date.slice(0, 4), b = d.end_date.slice(0, 4);
              const now = d.start_date <= today && today <= d.end_date;
              return <View key={d.start_date} style={[s.timelineRow, now && s.timelineNow]}>
                <Text style={s.timelineYears}>{a === b ? a : `${a}–${b}`}{now ? ` · ${pc.heads.now}` : ""}  <Text style={s.timelineAge}>{pc.period(d.lords.map(names.planet).join("–"))}</Text></Text>
                {good.length > 0 && <Text style={s.body}><Text style={[s.bodyStrong, s.goodText]}>✔ {pc.heads.goodFor}: </Text>{good.join(", ")}</Text>}
                {care.length > 0 && <Text style={s.body}><Text style={[s.bodyStrong, s.careText]}>⚠ {pc.heads.careFor}: </Text>{care.join(", ")}</Text>}
              </View>;
            })}
          </Card>;
        })()}
        {gemCard}
        {(locked ? lifeAreas.slice(0, 3) : lifeAreas).map((area) => <View key={`life-${area.key}`} style={s.card}>
          <View style={s.planetHead}>
            <Text style={[s.cardTitle, s.planetTitle]}>{area.title}</Text>
            {area.key !== "profession" && <View style={[s.badge, s[`badge_${area.verdict}` as `badge_${Verdict}`]]}><Text style={s.badgeText}>{area.verdictLabel}</Text></View>}
          </View>
          <Text style={s.bodyMuted}>{area.what}</Text>
          {!!area.summary && <Text style={[s.bodyStrong, s.paraGap]}>{area.summary}</Text>}
          {area.good.length > 0 && <View style={s.readingBlock}>
            <Text style={[s.smallHeading, s.goodText]}>✔ {plainCopy(locale).heads.good}</Text>
            {area.good.map((line, index) => <Text key={index} style={[s.body, index > 0 && s.paraGap]}>• {line}</Text>)}
          </View>}
          {area.bad.length > 0 && <View style={s.readingBlock}>
            <Text style={[s.smallHeading, s.careText]}>⚠ {plainCopy(locale).heads.bad}</Text>
            {area.bad.map((line, index) => <Text key={index} style={[s.body, index > 0 && s.paraGap]}>• {line}</Text>)}
          </View>}
          {(() => {
            const pc = plainCopy(locale);
            const coming = area.events.filter((e) => !e.past).slice(0, 4);
            const earlier = area.events.filter((e) => e.past).slice(-3);
            const line = (e: TimingEvent, i: number) => <View key={`${e.from}-${i}`} style={[s.timelineRow, e.now && s.timelineNow]}>
              <Text style={[s.timelineYears, e.good ? s.goodText : s.careText]}>{e.good ? "✔" : "⚠"} {e.years}{e.now ? ` · ${pc.heads.now}` : ""}</Text>
              <Text style={s.timelineAge}>{e.ages}</Text>
              <Text style={s.body}>{e.text}.</Text>
              <Text style={s.timelineWhy}>{e.why}</Text>
            </View>;
            return <View style={s.readingBlock}>
              <Text style={s.smallHeading}>🗓 {pc.heads.timeline}</Text>
              {coming.length ? coming.map(line) : <Text style={s.bodyMuted}>{pc.heads.noTimeline}</Text>}
              {earlier.length > 0 && <>
                <Text style={[s.smallHeading, s.paraGap, s.muted]}>{pc.heads.earlier}</Text>
                {earlier.map(line)}
              </>}
            </View>;
          })()}
          <View style={s.readingBlock}>
            <Text style={s.smallHeading}>💡 {lc.ui.tipHead}</Text>
            <Text style={s.body}>{area.tip}</Text>
          </View>
          {(area.whyGood.length > 0 || area.whyBad.length > 0) && <Pressable onPress={() => setOpenWhy({ ...openWhy, [area.key]: !openWhy[area.key] })}>
            <Text style={[s.link, s.paraGap]}>{openWhy[area.key] ? plainCopy(locale).heads.hideWhy : plainCopy(locale).heads.why}</Text>
          </Pressable>}
          {openWhy[area.key] && <View style={s.technical}>
            {area.whyGood.length > 0 && <Text style={[s.smallHeading, s.goodText]}>{plainCopy(locale).heads.whyGood}</Text>}
            {area.whyGood.map((line, index) => <Text key={`wg${index}`} style={s.bodyMuted}>• {line}</Text>)}
            {area.whyBad.length > 0 && <Text style={[s.smallHeading, s.careText]}>{plainCopy(locale).heads.whyBad}</Text>}
            {area.whyBad.map((line, index) => <Text key={`wb${index}`} style={s.bodyMuted}>• {line}</Text>)}
            {area.extra.map((line, index) => <Text key={`x${index}`} style={s.bodyMuted}>{line}</Text>)}
          </View>}
          {(() => {
            const ai = aiChart?.areas?.find((item) => item.area === area.key);
            return ai ? <View style={s.aiPlanetBox}><Text style={s.smallHeading}>{ui.aiPlanetHead}</Text><Text style={s.aiBody}>{ai.text}</Text></View> : null;
          })()}
        </View>)}
        {locked && lifeAreas.length > 3 && <PremiumLock locale={locale} text={premiumCopy(locale).lifeMore(lifeAreas.length - 3)} onOpen={openPremium} />}
        {!aiChart?.areas?.length && aiEnabled && <Pressable onPress={() => setChartTab("ai")} style={s.cta}><Text style={s.ctaText}>✦ {ui.aiPlanetCta} →</Text></Pressable>}
        <View style={s.alert}><Text style={s.alertText}>{lc.ui.disclaimer}</Text></View>
      </View>}

      {chartTab === "planets" && <View>
        {chart.explanations?.planets.map((fact) => {
          const reading = chart.interpretations?.planet_readings.find((item) => item.planet === fact.planet);
          const plain = planetReading(fact, locale, names, ex.ord, mahaSpans[fact.planet] ?? null, today);
          return <View key={`explain-${fact.planet}`} style={s.card}>
            <View style={s.planetHead}>
              <Text style={[s.cardTitle, s.planetTitle]}>{plain.title}</Text>
              <View style={[s.badge, s[`badge_${plain.verdict}` as `badge_${Verdict}`]]}><Text style={s.badgeText}>{plain.verdictLabel}</Text></View>
            </View>
            {plain.sections.map((section, index) => <View key={index} style={s.readingBlock}>
              <Text style={s.smallHeading}>{section.heading}</Text>
              <Text style={s.body}>{section.text}</Text>
            </View>)}
            {(() => {
              const ai = aiChart?.planets?.find((item) => item.planet === fact.planet);
              if (!ai) return null;
              return <View style={s.aiPlanetBox}>
                <Text style={s.smallHeading}>{ui.aiPlanetHead}</Text>
                {[[ui.aiEffects, ai.effects], [ui.aiBenefits, ai.benefits], [ui.aiCare, ai.care]].filter(([, text]) => text).map(([label, text]) => <Text key={label} style={[s.aiBody, s.paraGap]}><Text style={s.bodyStrong}>{label}: </Text>{text}</Text>)}
              </View>;
            })()}
            {showNotes && <View style={s.technical}>
              {ex.planetLines(fact, names).map((line, index) => <Text key={index} style={s.bodyMuted}>{line}</Text>)}
              {reading && <>
                <Text style={s.smallHeading}>{ex.labels.sourcedNote}</Text>
                <Text style={s.bodyMuted}>{reading.text}</Text>
                <Pressable onPress={() => Linking.openURL(reading.source.url)}><Text style={s.link}>{rl.sourceCitation}: {reading.source.title}, {rl.sourceLabel} {reading.source.chapter}, {reading.source.stanzas}</Text></Pressable>
              </>}
            </View>}
          </View>;
        })}
        {!aiChart?.planets?.length && aiEnabled && <Pressable onPress={() => setChartTab("ai")} style={s.cta}><Text style={s.ctaText}>✦ {ui.aiPlanetCta} →</Text></Pressable>}
        <Text style={s.note}>{ui.planetGuideNote}</Text>
        {chart.analysis && <Card title={ui.strength} info={g.strength}>
          {chart.analysis.planet_strength.map((item) => <Row key={`strength-${item.planet}`} label={names.planet(item.planet)} value={`${item.ratio.toFixed(2)} · ${item.meets_traditional_minimum ? ac.meets : ac.below}`} muted={!item.meets_traditional_minimum} />)}
          <Text style={s.note}>{ac.strengthNote}</Text>
        </Card>}
        {note(chart.explanations?.method_note)}
        {note(chart.explanations?.source)}
        {note(rl.sourceScope)}
      </View>}

      {chartTab === "charts" && f && <View>
        <Text style={s.label}>{ui.chooseChart}</Text>
        <Tabs items={f.varga_charts.map((v) => ({ key: String(v.factor), label: `D${v.factor}` }))} value={String(vargaFactor)} onChange={(key) => setVargaFactor(Number(key))} />
        {(() => {
          const varga = f.varga_charts.find((v) => v.factor === vargaFactor) ?? f.varga_charts[0];
          if (!varga) return null;
          if (locked && varga.factor !== 1 && varga.factor !== 9) return <PremiumLock locale={locale} onOpen={openPremium} />;
          const vg = g.varga[varga.factor];
          return <View>
            {(() => {
              const personal = varga.overview ? vargaReading(varga.overview, locale, names) : null;
              const aiText = aiChart?.charts?.find((item) => item.chart === `D${varga.factor}`)?.text;
              return <View style={s.card}>
                <View style={s.planetHead}>
                  <Text style={[s.cardTitle, s.planetTitle]}>{vg?.name ?? `D${varga.factor}`}</Text>
                  {personal && <View style={[s.badge, s[`badge_${personal.verdict}` as `badge_${Verdict}`]]}><Text style={s.badgeText}>{personal.verdictLabel}</Text></View>}
                </View>
                {vg && <Text style={s.bodyMuted}>{vg.what}</Text>}
                {personal && <View style={s.readingBlock}>
                  <Text style={s.smallHeading}>{personal.head}</Text>
                  {personal.lines.map((line, index) => <Text key={index} style={[s.body, index > 0 && s.paraGap]}>{line}</Text>)}
                </View>}
                {aiText ? <View style={s.aiPlanetBox}>
                  <Text style={s.smallHeading}>{ui.aiPlanetHead}</Text>
                  <Text style={s.aiBody}>{aiText}</Text>
                </View> : aiEnabled && <Pressable onPress={() => setChartTab("ai")}><Text style={s.link}>✦ {ui.aiChartCta} →</Text></Pressable>}
              </View>;
            })()}
            <View style={wide ? s.chartSingleWide : undefined}><SouthIndianChart title={`D${varga.factor}`} positions={varga.positions} locale={locale} /></View>
            <ChartLegend locale={locale} />
            {showNotes && varga.overview && <Card title={ex.labels.vargaOverview}>
              {ex.vargaLines(varga.overview, names).slice(1).map((line, index) => <Text key={index} style={[s.bodyMuted, index > 0 && s.paraGap]}>{line}</Text>)}
            </Card>}
          </View>;
        })()}
        {note(vargaSourceNote)}
      </View>}

      {chartTab === "dasha" && f && <View>
        <Text style={s.sectionHeading}>{lc.ui.nowHead}</Text>
        {current && periodCard(periodReading(current.lords, current.start_date, current.end_date, planetFacts, locale, names, ex.ord), "now", true)}
        <Text style={s.sectionHeading}>{lc.ui.comingHead}</Text>
        {dashaPeriods.slice(currentIndex + 1, currentIndex + 1 + (showAllDashas ? 12 : 4)).map((period, index) =>
          periodCard(periodReading(period.lords, period.start_date, period.end_date, planetFacts, locale, names, ex.ord, period.lords[0] === current?.lords[0]), `next-${index}`))}
        <Pressable onPress={() => setShowAllDashas(!showAllDashas)}><Text style={s.link}>{showAllDashas ? lc.ui.showLess : lc.ui.showMore}</Text></Pressable>
        <Card title={lc.ui.mahaHead} info={g.dasha}>
          {Object.entries(mahaSpans).sort((a, b) => a[1].from.localeCompare(b[1].from)).map(([lord, span]) => {
            const r = periodReading([lord], span.from, span.to, planetFacts, locale, names, ex.ord);
            const isNow = span.from <= today && today <= span.to;
            return <View key={`maha-${lord}`} style={[s.listItem, isNow && s.rowHighlight]}>
              <View style={s.rowInline}>
                <Text style={[s.rowLabel, s.rowLabelStrong]}>{r.title} · {span.from.slice(0, 4)}–{span.to.slice(0, 4)}{isNow ? ` ← ${ui.currentDasha}` : ""}</Text>
                <View style={[s.badge, s[`badge_${r.verdict}` as `badge_${Verdict}`]]}><Text style={s.badgeText}>{r.verdictLabel}</Text></View>
              </View>
              <Text style={s.bodyMuted}>{r.lines[0]}</Text>
            </View>;
          })}
          {note(`${rl.birthBalance}: ${f.vimshottari_dasha.balance_at_birth.join(" · ")}`)}
        </Card>
        {f.gochara && <Card title={lc.ui.transitHead} info={g.gochara}>
          <Text style={s.body}>{lc.ui.transitIntro}</Text>
          {[["saturn", "jupiter", "rahu", "ketu"], ["sun", "mars", "mercury", "venus", "moon"]].map((group, gi) => <View key={`tg-${gi}`} style={s.readingBlock}>
            <Text style={s.smallHeading}>{gi === 0 ? lc.ui.slowHead : lc.ui.fastHead}</Text>
            {group.map((planet) => {
              const row = f.gochara!.rows.find((r) => r.planet === planet);
              if (!row) return null;
              const position = f.transits.positions.find((p) => p.planet === planet);
              const t = transitLine(row, locale, names, ex.ord, position ? names.sign(position.sign) : "");
              return <View key={`tr-${planet}`} style={s.listItem}>
                <View style={s.rowInline}>
                  <Text style={[s.rowLabel, s.rowLabelStrong]}>{names.planet(planet)}</Text>
                  <Text style={[s.rowValue, t.good === true ? s.goodText : t.good === false ? s.careText : null]}>{gocharaStatus[t.status as keyof typeof gocharaStatus] ?? gocharaStatus[row.status]}</Text>
                </View>
                <Text style={gi === 0 ? s.body : s.bodyMuted}>{t.text}</Text>
              </View>;
            })}
          </View>)}
          {note(f.gochara.method_note)}
          {note(f.gochara.source)}
        </Card>}
        <Card title={rl.sadeSati} info={g.sadeSati}>
          <Row label={ui.sadeSatiNow} value={`${rl[f.sade_sati.status] ?? f.sade_sati.status} · ${names.sign(f.sade_sati.natal_moon_sign)} → ${names.sign(f.sade_sati.transiting_saturn_sign)}`} />
          {(f.sade_sati.periods ?? []).filter((p) => p.end_date >= today).slice(0, 6).map((period, index) => <Row key={`sade-${index}`}
            label={`${fc.cycle} ${period.cycle} · ${rl[period.phase] ?? period.phase}`}
            value={`${period.start_date} — ${period.end_date} · ${names.sign(period.saturn_sign)}`} />)}
          {note(f.sade_sati.method_note)}
        </Card>
      </View>}

      {chartTab === "more" && f && locked && <PremiumLock locale={locale} onOpen={openPremium} />}
      {chartTab === "more" && f && !locked && (() => {
        // Each card: what it is, what it says for this chart (plain words), then the full table.
        const mc = moreCopy(locale);
        const fn = { planet: names.planet, sign: names.sign, ord: ex.ord, topic: (h: number) => lc.houseTopic[h - 1] };
        const lagna = chart.summary.ascendant_sign;
        const av = ashtakaReading(f.ashtakavarga.sarva, lagna, fn, mc);
        const kp = f.kp_chart ? kpReading(f.kp_chart.cusps, planetFacts, fn, mc) : [];
        const sud = f.sudarshana_chakra ? sudarshanaReading([f.sudarshana_chakra.lagna, f.sudarshana_chakra.chandra, f.sudarshana_chakra.surya], fn, mc) : null;
        const friends = friendshipReading(planetFacts, current ? current.lords : null, fn, mc);
        const what = (text: string) => <View style={s.moreWhat}><Text style={s.moreWhatHead}>ⓘ {mc.whatHead}</Text><Text style={s.body}>{text}</Text></View>;
        const list = (head: string, items: string[], tone: "good" | "care") => items.length > 0 && <View style={s.paraGap}>
          <Text style={[s.smallHeading, tone === "good" ? s.goodText : s.careText]}>{head}</Text>
          {items.map((item, i) => <Text key={i} style={[s.body, s.paraGap]}>• {item}</Text>)}
        </View>;
        return <View>
          <Card title={rl.ashtaka}>
            {what(mc.ashtakaWhat)}
            <Text style={s.moreForYou}>✦ {mc.forYou}</Text>
            {list(mc.ashtakaStrong, av.strong, "good")}
            {list(mc.ashtakaWeak, av.weak, "care")}
            {av.tip && <Text style={[s.bodyStrong, s.paraGap]}>◷ {av.tip}</Text>}
            <View style={[s.miniGrid, s.paraGap]}>
              {Array.from({ length: 12 }, (_, i) => (lagna + i) % 12).map((sign, i) => {
                const score = f.ashtakavarga.sarva[sign];
                return <View key={`sav-${sign}`} style={s.miniCell}>
                  <Text style={s.miniLabel}>{mc.ashtakaHouse(ex.ord(i + 1))} · {names.sign(sign)}</Text>
                  <Text style={[s.miniValue, score >= 28 && s.good, score < 25 && s.careText]}>{score}</Text>
                  <View style={s.scoreTrack}><View style={[s.scoreFill, { width: `${Math.min(100, (score / 45) * 100)}%` }, score >= 28 ? s.scoreGood : score < 25 ? s.scoreWeak : null]} /></View>
                </View>;
              })}
            </View>
            <Text style={s.note}>{mc.ashtakaNote}</Text>
          </Card>
          {f.kp_chart && <Card title={fc.kpTitle}>
            {what(mc.kpWhat)}
            {kp.length > 0 && <>
              <Text style={s.moreForYou}>✦ {mc.forYou}</Text>
              {kp.map((row, i) => <View key={`kpr-${i}`} style={s.paraGap}>
                <Text style={s.body}>{row.text}</Text>
                <Text style={[s.bodyStrong, row.verdict === "strong" ? s.goodText : row.verdict === "blocked" ? s.careText : null]}>→ {mc.kpVerdict[row.verdict]}</Text>
              </View>)}
              <Text style={[s.note, s.paraGap]}>{mc.kpNote}</Text>
            </>}
            <Text style={[s.smallHeading, s.paraGap]}>{mc.kpTableHead}</Text>
            <View style={s.row}>
              <Text style={[s.rowLabel, s.kpLabel]}>{fc.kpPlanets}</Text>
              {[fc.signLord, fc.starLord, fc.subLord].map((label) => <Text key={label} style={[s.rowLabel, s.tableCell]}>{label}</Text>)}
            </View>
            {[
              ...f.kp_chart.planets.map((row) => ({ key: row.planet, label: names.planet(row.planet), row })),
              ...(f.kp_chart.cusps ?? []).map((row) => ({ key: `cusp-${row.cusp}`, label: `${fc.cusp} ${row.cusp}`, row })),
            ].map(({ key, label, row }) => <View key={`kp-${key}`} style={s.row}>
              <Text style={[s.rowLabel, s.kpLabel]}>{label}</Text>
              {[row.sign_lord, row.star_lord, row.sub_lord].map((lord, index) => <Text key={index} style={[s.rowValue, s.tableCell]}>{names.planet(lord)}</Text>)}
            </View>)}
            {!f.kp_chart.cusps && <Text style={s.note}>{fc.kpNoCusps}</Text>}
            {note(f.kp_chart.method_note)}
          </Card>}
          {f.sudarshana_chakra && sud && <Card title={fc.sudarshana}>
            {what(mc.sudWhat)}
            <Text style={s.moreForYou}>✦ {mc.forYou}</Text>
            {list(mc.sudGood, sud.good, "good")}
            {list(mc.sudHard, sud.hard, "care")}
            {!sud.good.length && !sud.hard.length && <Text style={[s.body, s.paraGap]}>{mc.sudNone}</Text>}
            <Text style={[s.smallHeading, s.paraGap]}>{mc.tableHead}</Text>
            <View style={s.row}>
              <Text style={[s.rowLabel, s.houseCol]}>{rl.house}</Text>
              {[fc.fromLagna, fc.fromMoon, fc.fromSun].map((label) => <Text key={label} style={[s.rowLabel, s.tableCell]}>{label}</Text>)}
            </View>
            {f.sudarshana_chakra.lagna.map((row, index) => <View key={`sud-${row.house}`} style={s.row}>
              <Text style={[s.rowLabel, s.houseCol]}>{row.house}</Text>
              {[row, f.sudarshana_chakra!.chandra[index], f.sudarshana_chakra!.surya[index]].map((cell, ring) => <Text key={ring} style={[s.rowValue, s.tableCell]}>{names.sign(cell.sign)}{cell.planets.length ? `\n${cell.planets.map(names.planet).join(", ")}` : ""}</Text>)}
            </View>)}
            {note(f.sudarshana_chakra.method_note)}
          </Card>}
          <Card title={rl.relationships}>
            {what(mc.friendWhat)}
            {friends.length > 0 && <>
              <Text style={s.moreForYou}>✦ {mc.forYou}</Text>
              {friends.map((line, i) => <Text key={`fr-${i}`} style={[s.body, s.paraGap]}>• {line}</Text>)}
            </>}
            <Text style={[s.smallHeading, s.paraGap]}>{mc.tableHead}</Text>
            {f.planet_relationships.natural_friendships.slice(0, 7).map((row) => <Row key={`friend-${row.planet}`} label={names.planet(row.planet)} value={row.natural_friends.filter((p) => p !== "ascendant" && p in planetNames.en).map(names.planet).join(", ") || "—"} />)}
          </Card>
          <Text style={s.note}>{chart.engine.name} {chart.engine.version} · {rl.method}</Text>
        </View>;
      })()}

      {chartTab === "ai" && renderAi("chart")}
    </View>;
  }

  // ---------- Monthly / yearly horoscope result ----------
  function renderHoroscope(horo: PeriodHoroscope) {
    const events = horo.events.filter((event) => showAllEvents || MAJOR_PLANETS.has(event.planet));
    const tabs: { key: HoroTab; label: string }[] = [
      { key: "overview", label: ui.tabOverview }, { key: "dates", label: ui.tabDates },
      ...(horo.varshaphala ? [{ key: "year" as HoroTab, label: ui.tabYearChart }] : []),
      { key: "ai", label: ui.tabAi },
    ];
    return <View>
      <Text style={s.resultTitle}>{horo.period === "month" ? ex.labels.monthlyTitle : ex.labels.yearlyTitle}</Text>
      <Text style={s.resultSub}>{horo.start_date} — {horo.end_date} · {ex.labels.natalBasis}: {names.sign(horo.natal.moon_sign)} · {rl.ascendant}: {names.sign(horo.natal.lagna_sign)}</Text>
      <Tabs items={tabs} value={horoTab} onChange={setHoroTab} />
      <Text style={s.tabIntro}>{g.tabs[horoTab]}</Text>

      {horoTab === "overview" && <View>
        <Card title={ex.labels.dasha} info={g.horoDasha}>
          {horo.dasha_periods.map((row, index) => {
            const lord = row.antar ?? row.maha;
            return <View key={`horo-dasha-${index}`} style={index > 0 ? s.paraGap : undefined}>
              <Text style={s.bodyStrong}>{row.start_date} — {row.end_date}</Text>
              <Text style={s.body}>{ex.dashaLine(row.maha, row.antar, horo.natal.planet_houses[lord], horo.natal.owned_houses[lord] ?? [], names)}</Text>
            </View>;
          })}
          <Row label={ex.labels.sadeSatiStart} value={rl[horo.sade_sati_at_start] ?? horo.sade_sati_at_start} />
        </Card>
        <Card title={ex.labels.opening} info={g.opening}>
          {horo.opening_positions.map((row) => {
            const status = horo.opening_gochara.find((item) => item.planet === row.planet);
            return <View key={`horo-open-${row.planet}`} style={s.listItem}>
              <Text style={s.bodyStrong}>{names.planet(row.planet)} · {names.sign(row.sign)} · {ex.ord(row.house_from_natal_moon)} {ex.labels.houseFromMoon}</Text>
              <Text style={s.body}>{ex.house[row.house_from_natal_moon - 1]}.{status && gocharaStatus[status.status] ? ` ${gocharaStatus[status.status]}${status.obstructed_by.length ? ` (${fc.vedhaBy} ${status.obstructed_by.map(names.planet).join(", ")})` : ""}.` : ""}</Text>
              {row.ashtakavarga && row.ashtakavarga.bhinna !== null && <Text style={s.bodyMuted}>{ex.avLine(row.ashtakavarga)}</Text>}
            </View>;
          })}
        </Card>
        <View style={s.cta}>
          <Text style={s.ctaTitle}>✦ {ui.aiCtaTitle}</Text>
          <Pressable onPress={() => setHoroTab("ai")} style={s.ctaButton}><Text style={s.ctaButtonText}>{ui.aiCtaButton} →</Text></Pressable>
        </View>
        {note(horo.method_note)}
        {note(horo.gochara_source)}
      </View>}

      {horoTab === "dates" && <View>
        {horo.chandrashtama && <Card title={ex.labels.chandrashtama} info={g.chandrashtama}>
          {horo.chandrashtama.map((span, index) => <Row key={`chandra-${index}`} label={`${span.start} — ${span.end}`} value={names.sign(span.moon_sign)} />)}
          <Text style={s.note}>{ex.labels.chandrashtamaNote}</Text>
        </Card>}
        <Card title={ex.labels.events} info={g.events}>
          {horo.period === "year" && <Pressable onPress={() => setShowAllEvents(!showAllEvents)}><Text style={s.link}>{showAllEvents ? ex.labels.showMajor : ex.labels.showAll}</Text></Pressable>}
          {events.length === 0
            ? <Text style={s.body}>{ex.labels.noEvents}</Text>
            : events.map((event, index) => <View key={`horo-event-${index}`} style={s.listItem}><Text style={s.body}>{ex.eventLine(event, names, gocharaStatus)}</Text></View>)}
        </Card>
      </View>}

      {horoTab === "year" && horo.varshaphala && <Card title={ex.labels.varshaphala} info={g.varshaphala}>
        <Row label={ex.labels.startsOn} value={horo.varshaphala.starts_on} />
        <Row label={rl.ascendant} value={names.sign(horo.varshaphala.lagna_sign)} />
        <Row label={ex.labels.muntha} value={`${names.sign(horo.varshaphala.muntha_sign)} · ${rl.house} ${horo.varshaphala.muntha_house} (${ex.houseShort[horo.varshaphala.muntha_house - 1]}) · ${names.planet(horo.varshaphala.muntha_lord)}`} />
        <View style={wide ? s.chartSingleWide : undefined}><SouthIndianChart title={ex.labels.varshaphala} positions={horo.varshaphala.positions} locale={locale} /></View>
        <ChartLegend locale={locale} />
        {note(horo.varshaphala.method_note)}
      </Card>}

      {horoTab === "ai" && renderAi(horo.period)}
    </View>;
  }

  // ---------- Downloadable PDF reports (web: print layout → Save as PDF) ----------
  const reportCells = (positions: ChartPosition[], from?: number) => {
    const lagna = positions.find((p) => p.planet === "ascendant")?.sign;
    const first = from ?? lagna;
    return Array.from({ length: 12 }, (_, sign) => ({
      label: signNames[locale][sign], lagna: sign === first, house: first === undefined ? undefined : ((sign - first + 12) % 12) + 1,
      planets: positions.filter((p) => p.sign === sign && p.planet !== "ascendant").map((p) => CHART_SHORT[locale][p.planet] ?? p.planet).join(" "),
    }));
  };
  const placeOf = (b: BirthInput) => b.selected?.display_name ?? b.place;
  const legendLine = () => Object.entries(CHART_SHORT[locale]).filter(([k]) => k !== "ascendant").map(([k, v]) => `${v} = ${names.planet(k)}`).join(" · ");
  const periodBlock = (r: PeriodReading, highlight = false): Block => ({
    t: "card", title: r.title, sub: r.years, badge: { label: r.verdictLabel, tone: r.verdict }, highlight,
    blocks: [
      ...r.lines.map((text): Block => ({ t: "p", text })),
      ...(r.improves.length ? [{ t: "p", text: `✔ ${lc.ui.improves}: ${r.improves.join(", ")}` } as Block] : []),
      ...(r.care.length ? [{ t: "p", text: `⚠ ${lc.ui.care}: ${r.care.join(", ")}` } as Block] : []),
    ],
  });
  const aiBlocks = (ai: AiReading | undefined): Block[] => ai ? [
    { t: "p", text: ai.headline, tone: "strong" },
    ...ai.sections.map((sec): Block => ({ t: "card", title: sec.title, blocks: sec.body.split(/\n+/).filter(Boolean).map((text): Block => ({ t: "p", text })) })),
  ] : [];

  function chartReportDoc(chart: BirthChartResult): ReportDoc {
    const rc = reportCopy(locale);
    const pc = plainCopy(locale);
    const f = chart.features;
    const dashas = f?.vimshottari_dasha.periods ?? [];
    const currentIndex = dashas.findIndex((p) => p.start_date <= today && today <= p.end_date);
    const current = currentIndex >= 0 ? dashas[currentIndex] : null;
    const planetFacts = chart.explanations?.planets ?? [];
    const areas = personData(chart, myBirth.date)?.areas ?? [];
    const aiChart = aiResults[aiKey("chart")];
    const spans: Record<string, { from: string; to: string }> = {};
    for (const p of dashas) {
      const span = spans[p.lords[0]];
      if (!span) spans[p.lords[0]] = { from: p.start_date, to: p.end_date };
      else { if (p.start_date < span.from) span.from = p.start_date; if (p.end_date > span.to) span.to = p.end_date; }
    }
    const star = `${nakshatraNames[locale][chart.summary.nakshatra_index - 1]} · ${rl.pada} ${chart.summary.nakshatra_pada}`;
    const dashaNow = current ? `${current.lords.map(names.planet).join(" / ")} (${current.start_date.slice(0, 4)}–${current.end_date.slice(0, 4)})` : "—";

    // Coming periods with the life areas they help or need care in (same as the Life tab's top card).
    const keyYears = dashas.filter((d) => d.end_date >= today).slice(0, 8).map((d) => {
      const hits = (good: boolean) => areas.filter((a) => a.key !== "profession" && a.events.some((e) => e.good === good && e.from < d.end_date && e.to > d.start_date)).map((a) => a.title);
      return { d, good: hits(true), care: hits(false) };
    }).filter((r) => r.good.length || r.care.length).slice(0, 6);

    const areaCard = (area: AreaVerdict): Block => {
      const coming = area.events.filter((e) => !e.past).slice(0, 4);
      const earlier = area.events.filter((e) => e.past).slice(-3);
      const item = (e: TimingEvent) => ({ years: e.years, ages: e.ages, text: `${e.text}.`, why: e.why, good: e.good, now: e.now });
      return {
        t: "card", title: area.title, sub: area.what,
        badge: area.key !== "profession" ? { label: area.verdictLabel, tone: area.verdict } : undefined,
        blocks: [
          ...(area.summary ? [{ t: "p", text: area.summary, tone: "strong" } as Block] : []),
          ...(area.good.length ? [{ t: "list", head: `✔ ${pc.heads.good}`, tone: "good", items: area.good } as Block] : []),
          ...(area.bad.length ? [{ t: "list", head: `⚠ ${pc.heads.bad}`, tone: "care", items: area.bad } as Block] : []),
          coming.length ? { t: "timeline", head: pc.heads.timeline, items: coming.map(item) } : { t: "p", text: pc.heads.noTimeline, tone: "muted" },
          ...(earlier.length ? [{ t: "timeline", head: pc.heads.earlier, items: earlier.map(item) } as Block] : []),
          { t: "p", text: area.tip, tone: "muted" },
        ],
      };
    };

    const gemBlocks: Block[] = (() => {
      if (!f?.gemstones) return [];
      const gc = gemCopy(locale);
      const gemOf = (planet: string) => f.gemstones!.associations.find((a) => a.planet === planet);
      const picks = pickGems(planetFacts);
      const avoid = avoidGems(planetFacts, picks.map((p) => p.planet));
      return [
        { t: "p", text: gc.intro },
        ...picks.map((pick): Block | null => {
          const item = gemOf(pick.planet);
          return item ? { t: "card", title: `${fc.gemNames[item.gem] ?? item.gem} (${item.sanskrit})`, sub: names.planet(pick.planet), highlight: true,
            blocks: [{ t: "p", text: gc.why[pick.role](names.planet(pick.planet)) }, ...(pick.weak ? [{ t: "p", text: `⚠ ${gc.weak}`, tone: "muted" } as Block] : [])] } : null;
        }).filter((b): b is Block => b !== null),
        ...(avoid.length ? [{ t: "list", head: `✖ ${gc.avoidHead}`, tone: "care", items: avoid.map((a) => {
          const item = gemOf(a.planet);
          return item ? gc.avoid(fc.gemNames[item.gem] ?? item.gem, names.planet(a.planet), a.houses.map(ex.ord).join(", ")) : "";
        }).filter(Boolean) } as Block] : []),
        { t: "p", text: gc.caution, tone: "muted" },
      ];
    })();

    const doshaRows: [string, string][] = [];
    if (chart.analysis?.dosha_checks) {
      doshaRows.push([dl.mangal, chart.analysis.dosha_checks.mangal_dosha ? dl.detected : dl.notDetected]);
      doshaRows.push([dl.kaalSarp, chart.analysis.dosha_checks.kaal_sarp_dosha ? dl.detected : dl.notDetected]);
    }
    for (const dosha of chart.analysis?.doshas ?? []) {
      if (chart.analysis?.dosha_checks && (dosha === "Manglik Dosha" || dosha === "Kala Sarpa Dosha")) continue;
      doshaRows.push([g.doshaNames[dosha]?.name ?? dosha, `${dl.detected}${g.doshaNames[dosha] ? ` — ${g.doshaNames[dosha].what}` : ""}`]);
    }
    if (f) doshaRows.push([ui.sadeSatiNow, rl[f.sade_sati.status] ?? f.sade_sati.status]);
    const yogas = chart.analysis ? [...chart.analysis.yogas.map((y) => ac.yogas[y] ?? y), ...(f?.raja_yogas.detected_names ?? [])] : [];
    const sade = (f?.sade_sati.periods ?? []).filter((p) => p.end_date >= today).slice(0, 6)
      .map((p): [string, string] => [`${fc.cycle} ${p.cycle} · ${rl[p.phase] ?? p.phase}`, `${p.start_date} — ${p.end_date} · ${names.sign(p.saturn_sign)}`]);

    const sections: Section[] = [
      {
        title: rc.keyFacts, blocks: [
          { t: "kv", rows: [[rl.ascendant, names.sign(chart.summary.ascendant_sign)], [rl.moon, names.sign(chart.summary.moon_sign)], [rl.star, star], [ui.currentDasha, dashaNow]] },
          { t: "charts", charts: [
            { title: rl.rasi, cells: reportCells(chart.charts.rasi), lagnaTag: g.labels.lagna },
            { title: rl.navamsa, cells: reportCells(chart.charts.navamsa), lagnaTag: g.labels.lagna },
            { title: CHANDRA[locale].title, cells: reportCells(chart.charts.rasi, chart.summary.moon_sign), lagnaTag: CHANDRA[locale].tag },
          ] },
          { t: "p", text: CHANDRA[locale].what, tone: "muted" },
          { t: "p", text: `${rc.legend}: ${legendLine()}. ${HOUSE_NOTE[locale]}`, tone: "muted" },
          ...(keyYears.length ? [{ t: "head", text: rc.keyYears } as Block, {
            t: "kv", rows: keyYears.map(({ d, good, care }): [string, string] => [
              `${d.start_date.slice(0, 4)}–${d.end_date.slice(0, 4)} · ${pc.period(d.lords.map(names.planet).join("–"))}`,
              [good.length ? `✔ ${pc.heads.goodFor}: ${good.join(", ")}` : "", care.length ? `⚠ ${pc.heads.careFor}: ${care.join(", ")}` : ""].filter(Boolean).join("   "),
            ]),
          } as Block] : []),
        ],
      },
      { title: lc.ui.tab, newPage: true, blocks: areas.map(areaCard) },
      {
        title: ui.tabPlanets, newPage: true, blocks: planetFacts.map((fact): Block => {
          const plain = planetReading(fact, locale, names, ex.ord, spans[fact.planet] ?? null, today);
          const ai = aiChart?.planets?.find((item) => item.planet === fact.planet);
          return {
            t: "card", title: plain.title, badge: { label: plain.verdictLabel, tone: plain.verdict },
            blocks: [
              ...plain.sections.flatMap((sec): Block[] => [{ t: "head", text: sec.heading }, { t: "p", text: sec.text }]),
              ...(ai ? [{ t: "head", text: ui.aiPlanetHead } as Block, ...([[ui.aiEffects, ai.effects], [ui.aiBenefits, ai.benefits], [ui.aiCare, ai.care]] as const)
                .filter(([, text]) => text).map(([label, text]): Block => ({ t: "p", text: `${label}: ${text}` }))] : []),
            ],
          };
        }),
      },
      {
        title: ui.tabDasha, intro: lc.ui.dashaIntro, newPage: true, blocks: [
          ...(current ? [{ t: "head", text: lc.ui.nowHead } as Block, periodBlock(periodReading(current.lords, current.start_date, current.end_date, planetFacts, locale, names, ex.ord), true)] : []),
          { t: "head", text: lc.ui.comingHead },
          ...dashas.slice(currentIndex + 1, currentIndex + 7).map((p) => periodBlock(periodReading(p.lords, p.start_date, p.end_date, planetFacts, locale, names, ex.ord, p.lords[0] === current?.lords[0]))),
          { t: "head", text: lc.ui.mahaHead },
          { t: "kv", rows: Object.entries(spans).sort((a, b) => a[1].from.localeCompare(b[1].from)).map(([lord, span]): [string, string] => {
            const r = periodReading([lord], span.from, span.to, planetFacts, locale, names, ex.ord);
            return [`${r.title} · ${span.from.slice(0, 4)}–${span.to.slice(0, 4)}`, `${r.verdictLabel} — ${r.lines[0] ?? ""}`];
          }) },
        ],
      },
      {
        title: rc.doshasYogas, blocks: [
          ...(doshaRows.length ? [{ t: "kv", rows: doshaRows } as Block] : []),
          { t: "list", head: ac.yogaTitle, items: yogas.length ? yogas : [ac.noYogas] },
          ...(sade.length ? [{ t: "head", text: rl.sadeSati } as Block, { t: "kv", rows: sade } as Block] : []),
        ],
      },
      { title: rc.gems, blocks: gemBlocks },
      { title: rc.ai, newPage: true, blocks: aiBlocks(aiChart) },
    ];
    return {
      locale, kind: "chart", title: rc.chartTitle, subtitle: rc.chartSub, filename: `${BRAND}-Birth-Chart-${myBirth.date}`,
      meta: [[rc.date, myBirth.date], [rc.time, myBirth.time], [rc.place, placeOf(myBirth)], [rl.ascendant, names.sign(chart.summary.ascendant_sign)], [rl.star, star]],
      sections, disclaimer: rc.disclaimer, generatedLabel: rc.generated, brandLine: LOGIN_COPY[locale].footer,
    };
  }

  function matchReportDoc(m: MatchingResult): ReportDoc {
    const rc = reportCopy(locale);
    const mc = matchCopy(locale);
    const gd = personData(matchCharts.groom, groom.date), bd = personData(matchCharts.bride, bride.date);
    const r = matchReport(m, gd, bd, locale, names, ex.ord, today, [Number(groom.date.slice(0, 4)), Number(bride.date.slice(0, 4))]);
    const levelTone: Tone = r.level === "good" ? "good" : r.level === "care" ? "mixed" : "challenging";
    const yearText = (past: string | null, coming: string | null) => r.years.since !== null
      ? `${mc.ui.past}: ${past ?? mc.ui.none}  ·  ${mc.ui.coming}: ${coming ?? mc.ui.none}` : `${mc.ui.coming}: ${coming ?? mc.ui.none}`;
    const person = (label: string, p: MatchingResult["groom"], chart: BirthChartResult | null, b: BirthInput): Block => ({
      t: "card", title: label, blocks: [{
        t: "kv", rows: [
          [rc.date, `${b.date} · ${b.time}`], [rc.place, placeOf(b)],
          ...(chart ? [[mc.ui.lagna, names.sign(chart.summary.ascendant_sign)] as [string, string]] : []),
          [mc.ui.moonSign, names.sign(p.moon_sign)],
          [mc.ui.star, `${nakshatraNames[locale][p.nakshatra_index - 1]} · ${rl.pada} ${p.nakshatra_pada}`],
          [mc.ui.mangal, p.mangal_dosha ? mc.ui.yes : mc.ui.no],
        ],
      }],
    });
    const sections: Section[] = [
      {
        title: mc.ui.tabs.verdict, intro: mc.ui.intro, blocks: [
          { t: "card", title: r.levelLabel, badge: { label: `${r.total} / 36`, tone: levelTone }, highlight: true, blocks: [{ t: "p", text: r.levelText }] },
          { t: "kv", rows: [[r.scoreLabel, `${r.total} / 36`], [mc.ui.tabs.poruthams, mc.ui.poruthamsOf(r.porCount, r.porMax)]] },
          { t: "p", text: r.scoreText, tone: "muted" },
          { t: "p", text: m.poruthams.minimum_poruthams_present ? mc.ui.minimumOk : mc.ui.minimumNo, tone: "muted" },
          ...(r.plus.length ? [{ t: "list", head: `✔ ${mc.ui.plus}`, tone: "good", items: r.plus } as Block] : []),
          ...(r.minus.length ? [{ t: "list", head: `⚠ ${mc.ui.minus}`, tone: "care", items: r.minus } as Block] : []),
          ...(gd && bd ? [{
            t: "card", title: mc.ui.yearsHead, blocks: [
              ...(r.years.since !== null ? [{ t: "p", text: mc.ui.sinceNote(r.years.since), tone: "muted" } as Block] : []),
              { t: "kv", rows: [[mc.ui.marry, yearText(r.years.marryPast, r.years.marry)], [`✔ ${mc.ui.goodYears}`, yearText(r.years.goodPast, r.years.good)], [`⚠ ${mc.ui.carefulYears}`, yearText(r.years.carefulPast, r.years.careful)]] },
            ],
          } as Block] : []),
        ],
      },
      {
        title: mc.ui.tabs.points, newPage: true, blocks: r.kootas.map((k): Block => ({
          t: "card", title: k.label, badge: { label: `${k.score} / ${k.max}`, tone: k.status === "full" ? "good" : k.status === "partial" ? "mixed" : "challenging" },
          blocks: [{ t: "p", text: `${mc.ui.checks}: ${k.what}`, tone: "muted" }, { t: "p", text: k.says }],
        })),
      },
      {
        title: mc.ui.tabs.poruthams, intro: `${mc.ui.poruthamsOf(r.porCount, r.porMax)} · ${m.poruthams.minimum_poruthams_present ? mc.ui.minimumOk : mc.ui.minimumNo}`, newPage: true,
        blocks: r.poruthams.map((p): Block => ({
          t: "card", title: `${p.label}${p.key === "rajju" || p.key === "vedha" ? ` · ${mc.ui.seriousTag}` : ""}`,
          badge: { label: p.matches ? `✓ ${fc.matches}` : `✗ ${fc.noMatch}`, tone: p.matches ? "good" : p.key === "rajju" || p.key === "vedha" ? "challenging" : "care" },
          blocks: [{ t: "p", text: `${mc.ui.checks}: ${p.what}`, tone: "muted" }, { t: "p", text: p.says }],
        })),
      },
      {
        title: mc.ui.tabs.doshas, newPage: true, blocks: r.doshas.map((d): Block => ({
          t: "card", title: d.label,
          badge: { label: mc.ui.status[d.status], tone: d.status === "none" ? "good" : d.status === "cancelled" ? "mixed" : d.serious ? "challenging" : "care" },
          blocks: [{ t: "p", text: d.text }, ...(d.details?.length ? [{ t: "list", items: d.details } as Block] : [])],
        })),
      },
      {
        title: mc.ui.tabs.life, blocks: r.life.map((row): Block => ({
          t: "card", title: row.title, badge: { label: row.label, tone: row.verdict },
          blocks: [
            { t: "p", text: row.text },
            ...(row.groom ? [{ t: "p", text: `${mc.ui.forGroom}: ${row.groom}` } as Block] : []),
            ...(row.bride ? [{ t: "p", text: `${mc.ui.forBride}: ${row.bride}` } as Block] : []),
          ],
        })),
      },
      {
        title: mc.ui.tabs.people, newPage: true, blocks: [
          person(mc.ui.groom, m.groom, matchCharts.groom, groom),
          person(mc.ui.bride, m.bride, matchCharts.bride, bride),
          ...(matchCharts.groom && matchCharts.bride ? [{ t: "charts", charts: [
            { title: `${mc.ui.groom} · ${rl.rasi}`, cells: reportCells(matchCharts.groom.charts.rasi), lagnaTag: g.labels.lagna },
            { title: `${mc.ui.bride} · ${rl.rasi}`, cells: reportCells(matchCharts.bride.charts.rasi), lagnaTag: g.labels.lagna },
          ] } as Block, { t: "p", text: `${rc.legend}: ${legendLine()}. ${HOUSE_NOTE[locale]}`, tone: "muted" } as Block] : []),
        ],
      },
      { title: mc.ui.aiTitle, newPage: true, blocks: aiBlocks(aiResults[matchAiKey()]) },
    ];
    return {
      locale, kind: "match", title: rc.matchTitle, subtitle: rc.matchSub, filename: `${BRAND}-Kundli-Matching-${groom.date}-${bride.date}`,
      meta: [[mc.ui.groom, `${groom.date} · ${groom.time} · ${placeOf(groom)}`], [mc.ui.bride, `${bride.date} · ${bride.time} · ${placeOf(bride)}`], [r.scoreLabel, `${r.total} / 36 · ${r.levelLabel}`]],
      sections, disclaimer: rc.matchDisclaimer, generatedLabel: rc.generated, brandLine: LOGIN_COPY[locale].footer,
    };
  }

  // ---------- Dock (side rail on wide screens, bottom bar on phones) and the Live Sky home ----------
  const sc = skyCopy(locale);
  const DOCK: [Feature, string, string][] = [
    ["sky", "✦", sc.dock.sky], ["chart", "ॐ", sc.dock.chart], ["horoscope", "☾", sc.dock.horoscope],
    ["panchangam", "◐", sc.dock.panchangam], ["matching", "⚭", sc.dock.matching], ["name", "#", sc.dock.name],
  ];
  const DOCK_SHORT: Record<Locale, Partial<Record<Feature, string>>> = {
    en: { chart: "Chart", panchangam: "Panchang" },
    te: { chart: "జాతకం", horoscope: "ఫలాలు" },
    ta: { horoscope: "பலன்" },
  };
  const hovered = (state: unknown) => Boolean((state as { hovered?: boolean }).hovered);
  function renderDock(vertical: boolean) {
    if (!vertical) return <View style={s.dockBar}>
      {DOCK.map(([key, icon, label]) => <Pressable key={key} onPress={() => chooseFeature(key)} accessibilityRole="tab" accessibilityState={{ selected: feature === key }}
        style={[s.dockBarItem, feature === key && s.dockBarItemActive]}>
        <Text style={[s.dockBarIcon, feature === key && s.dockIconTextActive]}>{icon}</Text>
        <Text numberOfLines={2} style={[s.dockBarLabel, locale !== "en" && s.dockBarLabelIndic, feature === key && s.dockLabelActive]}>{DOCK_SHORT[locale][key] ?? label}</Text>
      </Pressable>)}
    </View>;
    return <View style={s.dock}>
      <View style={s.dockBrandRow}>
        <View style={s.brandMark}><Text style={s.brandGlyph}>ॐ</Text></View>
        <View><Text style={s.dockBrand}>{BRAND}</Text><Text style={s.dockBrandSub}>{brandMeaning(locale)}</Text></View>
      </View>
      {DOCK.map(([key, icon, label]) => <Pressable key={key} onPress={() => chooseFeature(key)} accessibilityRole="tab" accessibilityState={{ selected: feature === key }}
        style={(state) => [s.dockItem, hovered(state) && s.dockItemHover, feature === key && s.dockItemActive]}>
        <View style={[s.dockIcon, feature === key && s.dockIconActive]}><Text style={[s.dockIconText, feature === key && s.dockIconTextActive]}>{icon}</Text></View>
        <Text style={[s.dockLabel, feature === key && s.dockLabelActive]}>{label}</Text>
      </Pressable>)}
      <View style={s.dockDivider} />
      <Pressable onPress={openPremium} accessibilityRole="button" style={(state) => [s.dockItem, hovered(state) && s.dockItemHover, premiumOpen && s.dockItemActive]}>
        <View style={[s.dockIcon, s.dockIconPremium]}><Text style={[s.dockIconText, s.dockIconTextActive]}>★</Text></View>
        <Text style={[s.dockLabel, { flex: 1 }]}>{sc.dock.premium}</Text>
        {plan?.premium && <Text style={[s.soonPill, { flexShrink: 0 }]} numberOfLines={1}>✔</Text>}
      </Pressable>
      <View style={{ flex: 1 }} />
      <Pressable onPress={() => Linking.openURL(SOURCE_URL)} accessibilityRole="link" style={s.dockSource}>
        <Text style={s.dockSourceText}>{creditsCopy(locale).source} · AGPL-3.0</Text>
      </Pressable>
    </View>;
  }

  function renderHome() {
    const natal = chartResult ? { lagna: chartResult.summary.ascendant_sign, moon: chartResult.summary.moon_sign } : null;
    const tile = (key: string, icon: string, title: string, text: string, onPress?: () => void, extra?: React.ReactNode) => <View key={key} style={s.bentoBody}>
      <View style={s.bentoTop}><Text style={s.bentoIcon}>{icon}</Text>{extra}</View>
      <Text style={s.bentoTitle}>{title}</Text>
      <Text style={s.bentoText}>{text}</Text>
      {onPress && <Text style={s.bentoOpen}>{sc.cards.open} →</Text>}
    </View>;
    return <View>
      <LiveSky locale={locale} planetName={names.planet} signName={names.sign} nakshatraName={(i) => nakshatraNames[locale][i - 1]}
        natal={natal} onMakeChart={() => chooseFeature("chart")} />
      <Reveal>
        <View style={s.bento}>
          <Spotlight grow={2} tone="gold" label={sc.cards.chartTitle} onPress={() => chooseFeature("chart")}>
            {tile("chart", "ॐ", sc.cards.chartTitle, natal ? sc.cards.chartDone(names.sign(natal.lagna), names.sign(natal.moon)) : sc.cards.chartText, () => null)}
          </Spotlight>
          <Spotlight tone="teal" label={sc.cards.panchTitle} onPress={() => chooseFeature("panchangam")}>
            {tile("panch", "◐", sc.cards.panchTitle, sc.cards.panchText, () => null)}
          </Spotlight>
          <Spotlight tone="violet" label={sc.cards.horoTitle} onPress={() => chooseFeature("horoscope")}>
            {tile("horo", "☾", sc.cards.horoTitle, sc.cards.horoText, () => null)}
          </Spotlight>
          <Spotlight tone="rose" label={sc.cards.matchTitle} onPress={() => chooseFeature("matching")}>
            {tile("match", "⚭", sc.cards.matchTitle, sc.cards.matchText, () => null)}
          </Spotlight>
          {aiEnabled && <Spotlight tone="violet" label={sc.cards.aiTitle} onPress={() => chooseFeature("chart")}>
            {tile("ai", "✦", sc.cards.aiTitle, sc.cards.aiText, () => null)}
          </Spotlight>}
          <Spotlight tone="teal" label={sc.cards.nameTitle} onPress={() => chooseFeature("name")}>
            {tile("name", "#", sc.cards.nameTitle, sc.cards.nameText, () => null)}
          </Spotlight>
          <Spotlight grow={2} tone="gold" label={premiumCopy(locale).title} onPress={openPremium}>
            {tile("premium", "★", premiumCopy(locale).title, premiumCopy(locale).sub, () => null)}
          </Spotlight>
        </View>
      </Reveal>
    </View>;
  }

  const showForm = feature !== "sky" && (formOpen || (feature === "chart" && !chartResult) || (feature === "horoscope" && !horoResult) || (feature === "matching" && !matchingResult));
  const summaryLine = feature === "matching"
    ? `${fc.groom}: ${groom.date} · ${fc.bride}: ${bride.date}`
    : `${myBirth.date} · ${myBirth.time} · ${myBirth.selected?.display_name ?? myBirth.place}${feature === "horoscope" ? ` · ${horoValue}` : ""}`;

  // The chat bubble appears once a chart (or a match) has been generated and follows the screen in view.
  const chatContext = feature === "matching" && matchingResult
    ? { couple: true, key: `couple|${matchAiKey()}`, payload: () => ({ groom: birthPayload(groom), bride: birthPayload(bride) }) }
    : (feature === "chart" && chartResult) || (feature === "horoscope" && horoResult)
      ? {
        couple: false, key: `chart|${locale}|${birthKey}`,
        payload: () => ({
          birth: birthPayload(myBirth),
          // The app's own life-area verdicts (derived facts only) so chat answers match the Life verdict tab.
          areas: (personData(chartResult, myBirth.date)?.areas ?? []).map((a) => ({
            area: a.key, verdict: a.verdict, summary: a.summary, good: a.good, needs_care: a.bad,
            reasons_good: a.whyGood.slice(0, 5), reasons_care: a.whyBad.slice(0, 5),
            // Last 2 past + next 6 periods are enough for timing questions and keep the request small.
            timeline: [...a.events.filter((e) => e.past).slice(-2), ...a.events.filter((e) => !e.past).slice(0, 6)]
              .map((e) => `${e.past ? "past" : e.now ? "now" : "coming"} ${e.years} (${e.ages}) ${e.good ? "good" : "careful"}: ${e.text} [${e.why}]`),
          })),
        }),
      }
      : null;

  return (
    <StyleContext.Provider value={s}><GuideContext.Provider value={g}>
      <View style={s.screen}>
        <CosmicBackdrop />
        <StatusBar barStyle="light-content" />
        <View style={[s.shell, wide && s.shellWide]}>
        {wide && renderDock(true)}
        <ScrollView ref={scrollRef as never} style={s.scroller} contentContainerStyle={[s.page, wide && s.pageWide, !wide && s.pageWithBar]}>
          <View style={[s.topbar, { zIndex: 20 }]}>
            {wide ? <View>
              <Text style={s.topTitle}>{premiumOpen ? sc.dock.premium : DOCK.find(([key]) => key === feature)?.[2]}</Text>
              <Text style={s.brandSub}>{t.methodText}</Text>
            </View> : <View style={s.phoneTopRow}>
              <View style={s.brandRow}>
                <View style={s.brandMark}><Text style={s.brandGlyph}>ॐ</Text></View>
                <Text style={s.brand}>{BRAND}</Text>
              </View>
              <View style={s.phoneTopRight}>
                <Pressable onPress={openPremium} accessibilityRole="button" accessibilityLabel={sc.dock.premium} style={s.premiumChip}>
                  <Text style={s.premiumChipText}>★{plan?.premium ? " ✔" : ""}</Text>
                </Pressable>
                {account(locale, true)}
              </View>
            </View>}
            <View style={[s.topControls, !wide && s.topControlsPhone]}>
              <View style={s.segment}>
                {TEXT_SCALES.map((_, index) => <Pressable key={index} accessibilityLabel={`${ui.textSize} ${index + 1}`} onPress={() => setScaleIndex(index)} style={[s.segmentItem, scaleIndex === index && s.segmentActive]}>
                  <Text style={[s.segmentText, { fontSize: 12 + index * 3 }, scaleIndex === index && s.segmentTextActive]}>A</Text>
                </Pressable>)}
              </View>
              <View style={s.segment}>
                {([["en", "EN"], ["te", "తెలుగు"], ["ta", "தமிழ்"]] as [Locale, string][]).map(([value, label]) => (
                  <Pressable key={value} onPress={() => setLocale(value)} style={[s.segmentItem, locale === value && s.segmentActive]}>
                    <Text style={[s.segmentText, locale === value && s.segmentTextActive]}>{label}</Text>
                  </Pressable>
                ))}
              </View>
              {wide && account(locale, false)}
            </View>
          </View>


          {premiumOpen && <View style={s.main}>
            <PremiumPage locale={locale} plan={plan} onBack={closePremium}
              onPlan={(next) => { setAiUsage((current) => ({ ...current, plan: { ...current.plan, ...next } })); refreshUsage(); }} />
          </View>}
          <View style={[s.main, premiumOpen && { display: "none" }]}>
            {feature === "sky" ? null : !showForm ? <View style={s.summaryBar}>
              <View style={s.summaryInfo}>
                <Text style={s.summaryLabel}>{ui.yourDetails}</Text>
                <Text style={s.summaryText}>{summaryLine}</Text>
              </View>
              {Platform.OS === "web" && ((feature === "chart" && chartResult) || (feature === "matching" && matchingResult)) && <Pressable
                accessibilityRole="button"
                accessibilityHint={locked ? premiumCopy(locale).pdfLock : undefined}
                onPress={() => locked ? openPremium() : printReport(feature === "chart" ? chartReportDoc(chartResult!) : matchReportDoc(matchingResult!))}
                style={[s.editButton, s.downloadButton]}><Text style={s.downloadButtonText}>{locked ? "★" : "⬇"} {reportCopy(locale).download}</Text></Pressable>}
              <Pressable onPress={() => setFormOpen(true)} style={s.editButton}><Text style={s.editButtonText}>✎ {ui.edit}</Text></Pressable>
            </View> : <View style={s.formCard}>
              <Text style={s.formTitle}>{featureText(feature).title}</Text>
              <Text style={s.formSub}>{featureText(feature).sub}</Text>
              {(feature === "chart" || feature === "horoscope") && <BirthFields value={myBirth} onChange={updateMyBirth} labels={birthLabels} />}
              {feature === "horoscope" && <>
                <View style={s.segmentInline}>
                  {(["month", "year"] as const).map((value) => <Pressable key={value} onPress={() => { setHoroPeriod(value); setHoroValue(value === "month" ? today.slice(0, 7) : today.slice(0, 4)); setHoroResult(null); }} style={[s.segmentItemLarge, horoPeriod === value && s.segmentActive]}>
                    <Text style={[s.segmentTextLarge, horoPeriod === value && s.segmentTextActive]}>{ex.labels[value]}</Text>
                  </Pressable>)}
                </View>
                {horoPeriod === "month"
                  ? <DateField kind="month" label={ex.labels.monthField} value={horoValue} onChange={(value) => { setHoroValue(value); setHoroResult(null); }} />
                  : <View style={s.field}><Text style={s.label}>{ex.labels.yearField}</Text><TextInput value={horoValue} keyboardType="number-pad" onChangeText={(value) => { setHoroValue(value); setHoroResult(null); }} placeholder="YYYY" placeholderTextColor="#6F749C" style={s.input} /></View>}
              </>}
              {feature === "matching" && <>
                <Text style={s.hint}>{fc.rolesNote}</Text>
                <BirthFields heading={fc.groom} value={groom} onChange={(next) => { setGroom(next); setMatchingResult(null); }} labels={birthLabels} />
                <BirthFields heading={fc.bride} value={bride} onChange={(next) => { setBride(next); setMatchingResult(null); }} labels={birthLabels} />
              </>}
              {feature === "panchangam" && <>
                <PlaceField label={t.place.replace(/birth /i, "")} hint={t.placeHint} searching={t.placeSearching} none={t.placeNone} value={panchPlace.text} selected={panchPlace.selected} onChange={(text, selected) => { setPanchPlace({ text, selected }); setPanchangamResult(null); }} />
                <DateField kind="date" label={lc.ui.pickDate} value={panchDate} onChange={(value) => { setPanchDate(value); setPanchangamResult(null); }} />
                <Pressable onPress={() => { setPanchDate(today); setPanchangamResult(null); }}><Text style={s.link}>◷ {lc.ui.today}</Text></Pressable>
              </>}
              {feature === "name" && <>
                <View style={s.field}><Text style={s.label}>{t.nameField}</Text><TextInput value={name} onChangeText={(value) => { setName(value); setNumerologyResult(null); }} placeholderTextColor="#6F749C" style={s.input} /></View>
                <DateField kind="date" label={fc.numerologyDate} value={nameBirthDate} onChange={(value) => { setNameBirthDate(value); setNumerologyResult(null); }} />
                <Text style={s.hint}>{t.note}</Text>
              </>}
              <Pressable onPress={submit} disabled={busy || !placesReady} style={[s.submit, (busy || !placesReady) && s.submitDisabled]}>
                {busy ? <ActivityIndicator color="#FFFFFF" /> : <Text style={s.submitText}>{featureText(feature).action} →</Text>}
              </Pressable>
              {!placesReady && !busy && <Text style={[s.hint, { textAlign: "center" }]}>{rl.selectPlace}</Text>}
              <Text style={s.privacy}>🔒 {ui.privacyShort}</Text>
            </View>}

            {!!message && <View style={s.alert}><Text style={s.alertText}>{message}</Text></View>}

            {feature === "sky" && renderHome()}
            {feature === "chart" && chartResult && <Reveal key={`c-${chartTab}-${locale}`}>{renderChart(chartResult)}</Reveal>}
            {feature === "horoscope" && horoResult && <Reveal key={`h-${horoTab}-${locale}`}>{renderHoroscope(horoResult)}</Reveal>}

            {feature === "matching" && matchingResult && <Reveal key={`m-${matchTab}-${locale}`}>{renderMatching(matchingResult)}</Reveal>}

            {feature === "panchangam" && panchangamResult && <View>
              <View style={s.yearBar}>
                {([[-1, lc.ui.prevDay], [0, lc.ui.today], [1, lc.ui.nextDay]] as const).map(([step, label]) => <Pressable key={label} disabled={busy}
                  onPress={() => changePanchDate(step === 0 ? today : shiftDate(panchDate, step))}
                  style={[s.yearChip, step === 0 && panchDate === today && s.yearChipActive]}>
                  <Text style={[s.yearChipText, step === 0 && panchDate === today && s.yearChipTextActive]}>{label}</Text>
                </Pressable>)}
              </View>
              <Text style={s.resultTitle}>{panchDate === today ? rl.panchTitle : lc.ui.panchTitle} · {new Date(`${panchDate}T12:00:00`).toLocaleDateString(locale === "en" ? "en-IN" : locale === "te" ? "te-IN" : "ta-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</Text>
              <Text style={s.resultSub}>{panchangamResult.place}</Text>
              <View style={[s.chartsPair, wide && s.chartsPairWide]}>
                <View style={s.chartHalf}><Card info={g.panch}>
                  {(() => {
                    // Limb at sunrise + "until HH:MM, then …" (localised); falls back to the plain names from older APIs.
                    const p = panchangamResult;
                    const line = (name: string, limb: Limb | undefined, next: (i: number) => string) => limb ? `${name}\n${untilThen(limb.ends, next(limb.next_index), locale)}` : name;
                    const nak = (i: number) => nakshatraNames[locale][i - 1];
                    return <>
                      <Row label={rl.weekday} value={p.weekday_index !== undefined ? weekdayName(p.weekday_index, locale) : p.weekday_name} />
                      <Row label={rl.tithi} value={p.tithi ? line(tithiName(p.tithi.index, locale), p.tithi, (i) => tithiName(i, locale)) : p.tithi_name} />
                      <Row label={rl.nakshatra} value={p.nakshatra ? line(`${nak(p.nakshatra.index)} · ${rl.pada} ${p.nakshatra_pada}`, p.nakshatra, nak) : `${p.nakshatra_name} · ${rl.pada} ${p.nakshatra_pada}`} />
                      <Row label={rl.yoga} value={p.yoga ? line(yogaName(p.yoga.index, locale), p.yoga, (i) => yogaName(i, locale)) : p.yoga_name} />
                      <Row label={rl.karana} value={p.karana ? line(karanaName(p.karana.index, locale), p.karana, (i) => karanaName(i, locale)) : p.karana_name} />
                    </>;
                  })()}
                  <Row label={rl.sunrise} value={panchangamResult.sunrise_local} />
                  <Row label={rl.sunset} value={panchangamResult.sunset_local} />
                </Card></View>
                {panchangamResult.timings && <View style={s.chartHalf}><Card title={fc.timings} info={g.timings}>
                  {([
                    [fc.rahuKalam, panchangamResult.timings.rahu_kalam, true],
                    [fc.yamaganda, panchangamResult.timings.yamaganda, true],
                    [fc.gulika, panchangamResult.timings.gulika, true],
                    ...panchangamResult.timings.durmuhurtam.map((window) => [fc.durmuhurtam, window, true] as const),
                    [fc.abhijit, panchangamResult.timings.abhijit_muhurta, false],
                    [fc.brahma, panchangamResult.timings.brahma_muhurta, false],
                  ] as const).map(([label, window, avoid], index) => <Row key={`timing-${index}`} label={`${avoid ? "⚠ " : "✓ "}${label}`} value={`${window.start} – ${window.end}`} muted={avoid} />)}
                  {note(panchangamResult.timings.method_note)}
                </Card></View>}
              </View>
              {panchangamResult.choghadiya && <Card title={fc.choghadiya} info={g.choghadiya}>
                {panchangamResult.choghadiya.map((slot, index) => <Row key={`chog-${index}`} muted={slot.traditional_class === "inauspicious"}
                  label={`${slot.part === "day" ? fc.day : fc.night} · ${fc.choghadiyaNames[slot.name] ?? slot.name}`}
                  value={`${slot.start} – ${slot.end} · ${slot.traditional_class === "auspicious" ? fc.auspicious : fc.inauspicious}`} />)}
              </Card>}
              {panchangamResult.planet_positions && <Card title={fc.positionsNow} info={g.positions}>
                {panchangamResult.planet_positions.positions.map((position) => <Row key={`now-${position.planet}`}
                  label={`${names.planet(position.planet)}${position.retrograde && position.planet !== "rahu" && position.planet !== "ketu" ? ` (${fc.retrograde})` : ""}`}
                  value={`${names.sign(position.sign)} ${position.longitude.toFixed(1)}°`} />)}
                {note(`${panchangamResult.planet_positions.calculated_for_local_time} · ${fc.ayanamsa} ${panchangamResult.planet_positions.ayanamsa_lahiri_degrees.toFixed(4)}°`)}
              </Card>}
            </View>}

            {feature === "name" && numerologyResult && numerologyResult.lettersCounted > 0 && <Card title={fc.numerologyTitle} info={g.numerology}>
              <Row label={fc.nameNumber} value={`${numerologyResult.nameCompound} → ${numerologyResult.nameSingle}`} />
              {numerologyResult.birthNumber !== null && <Row label={fc.birthNumber} value={String(numerologyResult.birthNumber)} />}
              {numerologyResult.dateTotal !== null && <Row label={fc.dateTotal} value={String(numerologyResult.dateTotal)} />}
              <Text style={s.note}>{numerologyResult.lettersCounted} {fc.lettersCounted}{numerologyResult.unsupportedLetters > 0 ? ` · ${numerologyResult.unsupportedLetters} ${fc.unsupportedLetters}` : ""}</Text>
              <Text style={s.note}>{fc.numerologyNote}</Text>
            </Card>}

            {(chartResult || horoResult || matchingResult || panchangamResult) && <Pressable onPress={() => setShowNotes(!showNotes)} style={s.notesToggle}>
              <Text style={s.link}>{showNotes ? ui.hideNotes : ui.showNotes}</Text>
            </Pressable>}
          </View>
          <Text style={s.footer}>{t.privacyText}</Text>
          <View style={s.footerLegal}>
            {legalLinks(locale).map((link) => <Pressable key={link.url} onPress={() => Linking.openURL(link.url)} accessibilityRole="link">
              <Text style={[s.footer, s.footerLink]}>{link.label}</Text>
            </Pressable>)}
            {!wide && <Pressable onPress={() => Linking.openURL(SOURCE_URL)} accessibilityRole="link">
              <Text style={[s.footer, s.footerLink]}>{creditsCopy(locale).source}</Text>
            </Pressable>}
          </View>
        </ScrollView>
        {!wide && renderDock(false)}
        </View>
        {aiEnabled && chatContext && !premiumOpen && <View pointerEvents="box-none" style={[s.chatLayer, !wide && s.chatLayerAboveBar]}>
          <ChatBubble locale={locale} scale={TEXT_SCALES[scaleIndex]} couple={chatContext.couple}
            contextKey={chatContext.key} payload={chatContext.payload} planetName={names.planet} ord={ex.ord} fallbackError={t.fallback}
            usage={aiUsage.chat} onUsage={(chat) => setAiUsage((current) => ({ ...current, chat }))}
            onUpgrade={billingOpen && !plan?.premium ? openPremium : undefined} />
        </View>}
      </View>
    </GuideContext.Provider></StyleContext.Provider>
  );
}

const C = { bg: "#05071A", card: "rgba(17,21,58,0.78)", line: "rgba(170,160,255,0.16)", ink: "#F4EFE2", body: "#C8CAE3", muted: "#8F94BC", accent: "#E8B04B", green: "#7059E0", soft: "#171D47" };

const baseStyles = {
  screen: { flex: 1, backgroundColor: C.bg },
  page: { width: "100%", maxWidth: 960, alignSelf: "center", paddingHorizontal: 16, paddingBottom: 48 },
  pageWide: { maxWidth: 1180, paddingHorizontal: 28 },
  pageWithBar: { paddingBottom: 110 },
  shell: { flex: 1 },
  shellWide: { flexDirection: "row" },
  scroller: { flex: 1 },
  topTitle: { color: C.ink, fontSize: 24, fontWeight: "700", letterSpacing: 0.5 },
  dock: { width: 228, paddingTop: 22, paddingBottom: 18, paddingHorizontal: 14, gap: 4, backgroundColor: "rgba(5,7,24,0.78)", borderRightWidth: 1, borderColor: "rgba(232,176,75,0.14)" },
  dockBrandRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 6, marginBottom: 18 },
  dockBrand: { color: C.ink, fontSize: 20, fontWeight: "700", letterSpacing: 1 },
  dockBrandSub: { color: C.muted, fontSize: 12 },
  dockItem: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 9, paddingHorizontal: 10, borderRadius: 14, borderWidth: 1, borderColor: "transparent" },
  dockItemHover: { backgroundColor: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.06)" },
  dockItemActive: { backgroundColor: "rgba(232,176,75,0.10)", borderColor: "rgba(232,176,75,0.38)" },
  dockIcon: { width: 34, height: 34, borderRadius: 11, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.05)" },
  dockIconActive: { backgroundColor: "rgba(232,176,75,0.20)" },
  dockIconPremium: { backgroundColor: "rgba(232,176,75,0.12)", borderWidth: 1, borderColor: "rgba(232,176,75,0.35)" },
  dockIconText: { color: "#B3A6FF", fontSize: 17, fontWeight: "700" },
  dockIconTextActive: { color: "#F7D58A" },
  dockLabel: { color: C.body, fontSize: 15, fontWeight: "600", flexShrink: 1 },
  dockLabelActive: { color: "#FFF3D6" },
  dockSource: { paddingHorizontal: 8, paddingVertical: 4 },
  dockSourceText: { color: "#4E5380", fontSize: 10.5 },
  dockDivider: { height: 1, backgroundColor: "rgba(255,255,255,0.08)", marginVertical: 10, marginHorizontal: 6 },
  soonPill: { color: "#1A1240", backgroundColor: "#E8B04B", fontSize: 10, fontWeight: "800", paddingHorizontal: 7, paddingVertical: 2, borderRadius: 99, overflow: "hidden", textTransform: "uppercase", letterSpacing: 0.6 },
  dockBar: { position: (Platform.OS === "web" ? "fixed" : "absolute") as "absolute", zIndex: 50, left: 6, right: 6, bottom: 8, flexDirection: "row", justifyContent: "space-between", paddingVertical: 6, paddingHorizontal: 3, borderRadius: 22, backgroundColor: "rgba(9,11,34,0.94)", borderWidth: 1, borderColor: "rgba(232,176,75,0.28)" },
  dockBarItem: { flex: 1, alignItems: "center", paddingVertical: 5, paddingHorizontal: 1, borderRadius: 14, minWidth: 0 },
  dockBarItemActive: { backgroundColor: "rgba(232,176,75,0.14)" },
  dockBarIcon: { color: "#B3A6FF", fontSize: 18, fontWeight: "700" },
  dockBarLabel: { color: C.muted, fontSize: 10, fontWeight: "600", marginTop: 1, textAlign: "center" },
  dockBarLabelIndic: { fontSize: 9.5, lineHeight: 13, letterSpacing: 0 },
  chatLayer: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0 },
  chatLayerAboveBar: { bottom: 78 },
  bento: { flexDirection: "row", flexWrap: "wrap", gap: 14, marginBottom: 8 },
  moreWhat: { backgroundColor: "rgba(139,123,255,0.08)", borderLeftWidth: 3, borderLeftColor: "#8B7BFF", borderRadius: 10, padding: 12, marginBottom: 6 },
  moreWhatHead: { color: "#B3A6FF", fontSize: 14, fontWeight: "800", marginBottom: 4 },
  moreForYou: { color: "#F7D58A", fontSize: 16, fontWeight: "800", marginTop: 12 },
  scoreTrack: { height: 4, borderRadius: 2, backgroundColor: "rgba(255,255,255,0.08)", marginTop: 6, width: "100%", overflow: "hidden" },
  scoreFill: { height: 4, borderRadius: 2, backgroundColor: "#8B7BFF" },
  scoreGood: { backgroundColor: "#4FD08A" },
  scoreWeak: { backgroundColor: "#FFB454" },
  bentoBody: { flex: 1, flexDirection: "column" },
  bentoTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  bentoIcon: { color: "#F7D58A", fontSize: 24, fontWeight: "700" },
  bentoTitle: { color: C.ink, fontSize: 18, fontWeight: "700", marginTop: 10 },
  bentoText: { color: C.body, fontSize: 14, lineHeight: 21, marginTop: 6 },
  bentoOpen: { color: "#F7D58A", fontSize: 13, fontWeight: "700", marginTop: 12 },
  topbar: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10, paddingVertical: 14 },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  brandMark: { width: 38, height: 38, borderRadius: 19, backgroundColor: "#2A1F6B", borderWidth: 1, borderColor: "#E8B04B", alignItems: "center", justifyContent: "center" },
  brandGlyph: { color: "#FFE3A3", fontSize: 20 },
  brand: { color: C.ink, fontSize: 19, fontWeight: "800" },
  brandSub: { color: C.muted, fontSize: 12 },
  topControls: { flexDirection: "row", flexWrap: "wrap", gap: 8, flexShrink: 1, justifyContent: "flex-end" },
  segment: { flexDirection: "row", backgroundColor: "#1A2050", borderRadius: 22, padding: 3 },
  segmentInline: { flexDirection: "row", alignSelf: "flex-start", backgroundColor: "#1A2050", borderRadius: 22, padding: 3, marginBottom: 14 },
  segmentItem: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 19, justifyContent: "center" },
  phoneTopRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  premiumChip: { height: 34, minWidth: 34, paddingHorizontal: 10, borderRadius: 17, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(232,176,75,0.14)", borderWidth: 1, borderColor: "rgba(232,176,75,0.5)" },
  premiumChipText: { color: "#E8B04B", fontSize: 15, fontWeight: "800" },
  upgradeLink: { color: "#E8B04B", fontSize: 14, fontWeight: "800", marginBottom: 10 },
  phoneTopRow: { width: "100%", flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  topControlsPhone: { width: "100%", justifyContent: "space-between", flexWrap: "nowrap" },
  segmentItemLarge: { paddingHorizontal: 20, paddingVertical: 9, borderRadius: 19 },
  segmentActive: { backgroundColor: "#3A2F8F" },
  segmentText: { color: C.muted, fontSize: 14, fontWeight: "700" },
  segmentTextLarge: { color: C.muted, fontSize: 15, fontWeight: "700" },
  segmentTextActive: { color: C.ink },
  nav: { gap: 8, paddingBottom: 6, paddingTop: 2 },
  navItem: { paddingHorizontal: 16, paddingVertical: 11, borderRadius: 12, backgroundColor: "#121842", borderWidth: 1, borderColor: "#252C5C", minWidth: 120 },
  navWide: { flexDirection: "row", width: "100%" },
  navItemWide: { flex: 1, minWidth: 0 },
  navItemActive: { backgroundColor: C.green, borderColor: C.green },
  navTitle: { color: C.ink, fontSize: 16, fontWeight: "700" },
  navTitleActive: { color: "#FFFFFF" },
  navSub: { color: C.muted, fontSize: 12, marginTop: 2, maxWidth: 190 },
  navSubActive: { color: "#DCD6FF" },
  main: { marginTop: 12 },
  formCard: { backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.line, padding: 18, marginBottom: 12 },
  formTitle: { color: C.ink, fontSize: 22, fontWeight: "700" },
  formSub: { color: C.muted, fontSize: 14, marginTop: 2, marginBottom: 16 },
  field: { marginBottom: 14 },
  fieldRow: { flexDirection: "row", flexWrap: "wrap", columnGap: 12 },
  fieldHalf: { flexGrow: 1, flexBasis: 200 },
  label: { color: "#B9BCDA", fontSize: 14, fontWeight: "700", marginBottom: 6 },
  input: { minHeight: 50, borderWidth: 1, borderColor: "#2F3772", borderRadius: 10, paddingHorizontal: 14, color: "#F4EFE2", backgroundColor: "#0C1130", fontSize: 16 },
  placeOptions: { marginTop: 6, borderWidth: 1, borderColor: "#2F3772", borderRadius: 10, backgroundColor: "#0C1130", overflow: "hidden" },
  placeOption: { paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#222A58" },
  placeOptionName: { color: "#F4EFE2", fontSize: 15, fontWeight: "600" },
  placeOptionZone: { color: C.muted, fontSize: 12, marginTop: 2 },
  selectedPlace: { color: "#6FD39A", fontSize: 13, marginTop: 6 },
  placeStatus: { color: "#B9BEE0", fontSize: 13, marginTop: 6 },
  aiQuota: { alignSelf: "flex-start", backgroundColor: "rgba(232,176,75,0.12)", borderColor: "rgba(232,176,75,0.45)", borderWidth: 1, borderRadius: 999, paddingVertical: 6, paddingHorizontal: 14, marginTop: 12 },
  aiQuotaDone: { backgroundColor: "rgba(255,159,107,0.12)", borderColor: "rgba(255,159,107,0.5)", borderRadius: 12 },
  aiQuotaText: { color: "#F7D58A", fontSize: 14, fontWeight: "700" },
  inputBusy: { paddingRight: 40 },
  inputSpinner: { position: "absolute", right: 12, top: 0, bottom: 0 },
  personBlock: { marginBottom: 8, paddingTop: 12, borderTopWidth: 1, borderTopColor: "#222A58" },
  personHeading: { color: C.accent, fontSize: 15, fontWeight: "800", marginBottom: 10 },
  hint: { color: "#E6CC97", backgroundColor: "#1A1A40", padding: 12, borderRadius: 10, fontSize: 14, lineHeight: 21, marginBottom: 14 },
  submit: { minHeight: 52, backgroundColor: C.green, alignItems: "center", justifyContent: "center", borderRadius: 12, marginTop: 6, paddingHorizontal: 16 },
  submitDisabled: { opacity: 0.5 },
  submitText: { color: "#FFFFFF", fontWeight: "700", fontSize: 16 },
  secondaryButton: { minHeight: 46, borderWidth: 1, borderColor: C.green, alignItems: "center", justifyContent: "center", borderRadius: 12, marginTop: 4, marginBottom: 8 },
  secondaryButtonText: { color: "#B3A6FF", fontWeight: "700", fontSize: 15 },
  privacy: { color: C.muted, fontSize: 13, lineHeight: 19, marginTop: 12 },
  summaryInfo: { flexGrow: 1, flexShrink: 1, flexBasis: 240, minWidth: 0 },
  summaryBar: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 12, backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.line, paddingVertical: 12, paddingHorizontal: 16, marginBottom: 12 },
  summaryLabel: { color: C.accent, fontSize: 12, fontWeight: "800" },
  summaryText: { color: C.ink, fontSize: 15, fontWeight: "600", marginTop: 2 },
  editButton: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 10, backgroundColor: C.soft },
  editButtonText: { color: "#B3A6FF", fontSize: 14, fontWeight: "700" },
  downloadButton: { backgroundColor: "#3A2A12", borderWidth: 1, borderColor: C.accent },
  downloadButtonText: { color: C.accent, fontSize: 14, fontWeight: "700" },
  alert: { backgroundColor: "#241D3A", borderLeftWidth: 3, borderLeftColor: C.accent, padding: 12, borderRadius: 8, marginVertical: 10 },
  alertText: { color: "#F0D49C", fontSize: 14, lineHeight: 21 },
  tabs: { gap: 6, paddingVertical: 8 },
  tab: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, backgroundColor: "#1A2050" },
  tabActive: { backgroundColor: C.green },
  tabText: { color: "#B9BCDA", fontSize: 14, fontWeight: "700" },
  tabTextActive: { color: "#FFFFFF" },
  resultTitle: { color: C.ink, fontSize: 22, fontWeight: "700", marginTop: 6 },
  resultSub: { color: C.muted, fontSize: 14, marginTop: 2 },
  card: { backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.line, padding: 16, marginTop: 10 },
  cardTitle: { color: C.ink, fontSize: 17, fontWeight: "700", marginBottom: 8 },
  body: { color: C.body, fontSize: 15, lineHeight: 24 },
  bodyStrong: { color: C.ink, fontSize: 15, lineHeight: 24, fontWeight: "700" },
  bodyMuted: { color: C.muted, fontSize: 14, lineHeight: 22 },
  aiBody: { color: "#D9DBEE", fontSize: 16, lineHeight: 27 },
  paraGap: { marginTop: 8 },
  smallHeading: { color: C.accent, fontSize: 13, fontWeight: "800", marginTop: 12, marginBottom: 2 },
  link: { color: "#B3A6FF", fontSize: 14, lineHeight: 21, textDecorationLine: "underline", marginTop: 4 },
  note: { color: C.muted, fontSize: 13, lineHeight: 20, marginTop: 8 },
  notesToggle: { alignSelf: "center", marginTop: 16 },
  listItem: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#20285A" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 10, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: "#20285A" },
  rowHighlight: { backgroundColor: "#1C2A4A", paddingHorizontal: 8, borderRadius: 8 },
  rowLabel: { color: C.ink, fontSize: 15, fontWeight: "600", flexShrink: 1 },
  rowLabelStrong: { fontWeight: "800" },
  rowValue: { color: C.body, fontSize: 15, textAlign: "right", flexShrink: 1 },
  muted: { color: "#7F84AC" },
  good: { color: "#6FD39A" },
  tableCell: { flex: 1, textAlign: "left" },
  kpLabel: { width: 96 },
  houseCol: { width: 44 },
  factGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 6 },
  factGridWide: { flexWrap: "nowrap" },
  fact: { flexGrow: 1, flexBasis: 150, backgroundColor: C.card, borderRadius: 12, borderWidth: 1, borderColor: C.line, padding: 12 },
  factWide: { flexBasis: 0 },
  factLabel: { color: C.accent, fontSize: 12, fontWeight: "800" },
  factValue: { color: C.ink, fontSize: 17, fontWeight: "700", marginTop: 4 },
  chartsPair: { gap: 10 },
  chartsPairWide: { flexDirection: "row" },
  chartHalf: { flex: 1 },
  chartSingleWide: { maxWidth: 520, width: "100%", alignSelf: "center" },
  chartBlock: { marginTop: 10 },
  chartTitle: { color: C.accent, fontSize: 14, fontWeight: "800", marginBottom: 6 },
  chartGrid: { flexDirection: "row", flexWrap: "wrap", position: "relative", borderTopWidth: 1, borderLeftWidth: 1, borderColor: "#3B4486", backgroundColor: "#0D1236", borderRadius: 4, overflow: "hidden" },
  chartCell: { width: "25%", minHeight: 80, borderRightWidth: 1, borderBottomWidth: 1, borderColor: "#3B4486", padding: 5, justifyContent: "space-between" },
  chartCenter: { backgroundColor: "#090D2A" },
  chartSign: { color: "#9CA1C8", fontSize: 11, fontWeight: "600" },
  chartHouseNote: { color: C.muted, fontSize: 11, marginTop: 4 },
  chartCellHead: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-start", gap: 4 },
  chartHouseNo: { color: "#B3A6FF", fontSize: 11, fontWeight: "800", minWidth: 18, flexShrink: 0, textAlign: "center", borderRadius: 9, backgroundColor: "#1E2560", paddingHorizontal: 4, overflow: "hidden" },
  chartHouseNoLagna: { color: "#1A1240", backgroundColor: C.accent },
  chartPlanets: { color: "#F5C76A", fontSize: 13, lineHeight: 18, fontWeight: "800" },
  chartCenterOverlay: { position: "absolute", left: "25%", top: "25%", width: "50%", height: "50%", alignItems: "center", justifyContent: "center" },
  chartCenterCaption: { color: C.accent, fontSize: 13, fontWeight: "800", textAlign: "center" },
  miniGrid: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  miniCell: { flexBasis: 90, flexGrow: 1, backgroundColor: "#151B46", borderRadius: 8, padding: 8, alignItems: "center" },
  miniLabel: { color: C.muted, fontSize: 12 },
  miniValue: { color: C.ink, fontSize: 18, fontWeight: "800" },
  cta: { backgroundColor: "#171C4C", borderRadius: 14, padding: 16, marginTop: 12, borderWidth: 1, borderColor: "#3A3F8A" },
  ctaTitle: { color: "#F4EFE2", fontSize: 17, fontWeight: "800" },
  ctaText: { color: "#C8CAE3", fontSize: 14, lineHeight: 21, marginTop: 4 },
  ctaButton: { alignSelf: "flex-start", backgroundColor: C.green, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10, marginTop: 10 },
  ctaButtonText: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
  planetHead: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 4 },
  planetTitle: { marginBottom: 0, flexShrink: 1 },
  badge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 14 },
  badgeText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
  badge_excellent: { backgroundColor: "#2F9E6A" },
  badge_good: { backgroundColor: "#4C8F63" },
  badge_mixed: { backgroundColor: "#B8892F" },
  badge_care: { backgroundColor: "#C8682F" },
  badge_challenging: { backgroundColor: "#B8463E" },
  readingBlock: { marginTop: 6 },
  technical: { marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: "#20285A" },
  explain: { backgroundColor: "#151A42", borderRadius: 10, padding: 10, marginTop: 6, marginBottom: 8, borderLeftWidth: 3, borderLeftColor: "#E8B04B" },
  explainText: { color: "#C8CAE3", fontSize: 14, lineHeight: 21 },
  explainIcon: { color: C.accent, fontSize: 14, fontWeight: "800" },
  explainToggle: { color: "#B3A6FF", fontSize: 14, fontWeight: "700", marginTop: 6 },
  explainHow: { color: "#C8CAE3", fontSize: 14, lineHeight: 22, marginTop: 6 },
  tabIntro: { color: C.muted, fontSize: 14, lineHeight: 21, marginTop: 2, marginBottom: 4 },
  factHint: { color: C.muted, fontSize: 12, lineHeight: 17, marginTop: 6 },
  legend: { backgroundColor: C.card, borderRadius: 10, borderWidth: 1, borderColor: C.line, padding: 10, marginTop: 8 },
  legendTitle: { color: C.accent, fontSize: 12, fontWeight: "800", marginBottom: 4 },
  legendRow: { flexDirection: "row", flexWrap: "wrap", columnGap: 14, rowGap: 4 },
  legendItem: { color: C.body, fontSize: 13 },
  legendShort: { color: "#F5C76A", fontWeight: "800" },
  legendLagna: { color: C.accent, fontWeight: "800" },
  chartLagnaCell: { backgroundColor: "#2A2160" },
  chartLagnaTag: { color: C.accent, fontSize: 11, fontWeight: "800" },
  sectionHeading: { fontSize: 17, fontWeight: "800", color: "#F4EFE2", marginTop: 14, marginBottom: 8 },
  goodText: { color: "#6FD39A" },
  gemPick: { marginTop: 12, padding: 12, borderRadius: 10, backgroundColor: "#14213F", borderLeftWidth: 3, borderLeftColor: "#6FD39A" },
  gemName: { fontSize: 17, fontWeight: "800", color: "#F4EFE2" },
  yearBar: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8, marginVertical: 10 },
  yearArrow: { paddingHorizontal: 6, paddingVertical: 8 },
  yearChip: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 999, backgroundColor: "#141A44", alignItems: "center" },
  yearChipActive: { backgroundColor: "#7059E0" },
  yearChipText: { fontWeight: "800", color: "#F4EFE2", fontSize: 15 },
  yearChipSub: { fontSize: 11, color: "#8F94BC" },
  yearChipTextActive: { color: "#FFFFFF" },
  careText: { color: "#FF9F6B" },
  cardHighlight: { borderColor: "#E8B04B", borderWidth: 2 },
  aiPlanetBox: { marginTop: 12, padding: 12, borderRadius: 10, backgroundColor: "#1B1846", borderLeftWidth: 3, borderLeftColor: "#9D8BFF" },
  rowInline: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 10 },
  consentRow: { flexDirection: "row", gap: 10, alignItems: "flex-start", marginTop: 12, marginBottom: 6 },
  checkbox: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: C.green, alignItems: "center", justifyContent: "center", marginTop: 2 },
  checkboxOn: { backgroundColor: C.green },
  checkboxTick: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
  consentText: { flex: 1, color: C.body, fontSize: 14, lineHeight: 21 },
  headline: { backgroundColor: "#241A5E", borderRadius: 14, padding: 16, marginTop: 12, borderWidth: 1, borderColor: "#5B4AB8" },
  headlineText: { color: "#FFFFFF", fontSize: 18, lineHeight: 28, fontWeight: "600" },
  timelineRow: { marginTop: 10, paddingLeft: 12, borderLeftWidth: 2, borderLeftColor: "#3A3F8A" },
  timelineNow: { borderLeftColor: "#E8B04B", backgroundColor: "#1A1A40", paddingVertical: 6, borderRadius: 6 },
  timelineYears: { fontSize: 15, fontWeight: "800", color: "#F4EFE2" },
  timelineAge: { fontSize: 12, color: "#8F94BC", fontWeight: "600", marginBottom: 2 },
  timelineWhy: { fontSize: 12, color: "#8F94BC", lineHeight: 18, marginTop: 2 },
  footer: { color: "#6F749C", fontSize: 12, lineHeight: 18, textAlign: "center", marginTop: 28 },
  footerLegal: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", columnGap: 14 },
  footerLink: { marginTop: 8, color: "#9AA0D8", textDecorationLine: "underline" },
  footerCredits: { marginTop: 4, fontSize: 11, marginBottom: 8 },
} satisfies Record<string, ViewStyle & TextStyle>;
