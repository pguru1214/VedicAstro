// Words for the downloadable PDF reports (en / te / ta). Section names reuse the app's own tab labels.
import type { Locale } from "./api";

export type ReportCopy = {
  download: string; chartTitle: string; chartSub: string; matchTitle: string; matchSub: string; generated: string;
  date: string; time: string; place: string; keyFacts: string; legend: string; keyYears: string; gems: string; ai: string;
  doshasYogas: string; disclaimer: string; matchDisclaimer: string;
};

const en: ReportCopy = {
  download: "Download PDF",
  chartTitle: "Birth chart report", chartSub: "Your Vedic birth chart, life verdict, planets and timings",
  matchTitle: "Kundli matching report", matchSub: "Ashtakoota points, ten poruthams, doshas and married life",
  generated: "Prepared on", date: "Birth date", time: "Birth time", place: "Birth place",
  keyFacts: "Key facts and birth charts", legend: "Short names in the charts", keyYears: "Your key years ahead", gems: "Gemstones",
  ai: "AI reading (Claude)", doshasYogas: "Doshas, yogas and Sade Sati",
  disclaimer: "This report is traditional Vedic astrological guidance calculated from the birth details above (sidereal zodiac, Lahiri ayanamsa). It describes tendencies, not certainties. Please use your own judgement, and consult a qualified professional for medical, legal or financial decisions.",
  matchDisclaimer: "This report is traditional Vedic astrological guidance calculated from the two birth details above. Matching scores describe tendencies, not certainties; understanding, respect and effort between two people matter most.",
};

const te: ReportCopy = {
  download: "PDF డౌన్‌లోడ్",
  chartTitle: "జన్మ జాతక నివేదిక", chartSub: "మీ వైదిక జన్మ జాతకం, జీవిత తీర్పు, గ్రహాలు, సమయాలు",
  matchTitle: "కుండలి పొంతన నివేదిక", matchSub: "అష్టకూట గుణాలు, పది పొంతనలు, దోషాలు, వైవాహిక జీవితం",
  generated: "తయారు చేసిన తేదీ", date: "పుట్టిన తేదీ", time: "పుట్టిన సమయం", place: "పుట్టిన ప్రదేశం",
  keyFacts: "ముఖ్య వివరాలు, జన్మ చక్రాలు", legend: "చక్రాలలో సంక్షిప్త పేర్లు", keyYears: "మీ ముఖ్యమైన రాబోయే సంవత్సరాలు", gems: "రత్నాలు",
  ai: "AI విశ్లేషణ (Claude)", doshasYogas: "దోషాలు, యోగాలు, ఏలినాటి శని",
  disclaimer: "ఈ నివేదిక పై జన్మ వివరాల ఆధారంగా (నిరయన రాశిచక్రం, లాహిరి అయనాంశ) లెక్కించిన సంప్రదాయ వైదిక జ్యోతిష్య మార్గదర్శనం. ఇది ధోరణులను మాత్రమే చెబుతుంది, ఖచ్చితమైన హామీ కాదు. మీ స్వంత విచక్షణను వాడండి; వైద్య, న్యాయ, ఆర్థిక నిర్ణయాలకు అర్హులైన నిపుణులను సంప్రదించండి.",
  matchDisclaimer: "ఈ నివేదిక పై రెండు జన్మ వివరాల ఆధారంగా లెక్కించిన సంప్రదాయ వైదిక జ్యోతిష్య మార్గదర్శనం. పొంతన గుణాలు ధోరణులను మాత్రమే చెబుతాయి; ఇద్దరి మధ్య అవగాహన, గౌరవం, కృషే అన్నిటికంటే ముఖ్యం.",
};

const ta: ReportCopy = {
  download: "PDF பதிவிறக்கு",
  chartTitle: "ஜாதக அறிக்கை", chartSub: "உங்கள் வேத ஜாதகம், வாழ்க்கைத் தீர்ப்பு, கிரகங்கள், காலங்கள்",
  matchTitle: "ஜாதகப் பொருத்த அறிக்கை", matchSub: "அஷ்டகூடப் புள்ளிகள், பத்துப் பொருத்தங்கள், தோஷங்கள், திருமண வாழ்க்கை",
  generated: "தயாரித்த தேதி", date: "பிறந்த தேதி", time: "பிறந்த நேரம்", place: "பிறந்த இடம்",
  keyFacts: "முக்கிய விவரங்களும் ஜாதகக் கட்டங்களும்", legend: "கட்டங்களில் சுருக்கப் பெயர்கள்", keyYears: "உங்கள் முக்கியமான வரும் ஆண்டுகள்", gems: "ரத்தினங்கள்",
  ai: "AI பகுப்பாய்வு (Claude)", doshasYogas: "தோஷங்கள், யோகங்கள், ஏழரைச் சனி",
  disclaimer: "இந்த அறிக்கை மேலே உள்ள பிறப்பு விவரங்களிலிருந்து (நிராயன ராசிச் சக்கரம், லாஹிரி அயனாம்சம்) கணக்கிடப்பட்ட பாரம்பரிய வேத ஜோதிட வழிகாட்டல். இது போக்குகளை மட்டுமே சொல்கிறது, உறுதியானவை அல்ல. உங்கள் சொந்த விவேகத்தைப் பயன்படுத்துங்கள்; மருத்துவ, சட்ட, நிதி முடிவுகளுக்குத் தகுதியான நிபுணர்களை அணுகுங்கள்.",
  matchDisclaimer: "இந்த அறிக்கை மேலே உள்ள இரு பிறப்பு விவரங்களிலிருந்து கணக்கிடப்பட்ட பாரம்பரிய வேத ஜோதிட வழிகாட்டல். பொருத்தப் புள்ளிகள் போக்குகளை மட்டுமே சொல்கின்றன; இருவருக்கும் இடையிலான புரிதல், மரியாதை, முயற்சியே மிக முக்கியம்.",
};

const COPY: Record<Locale, ReportCopy> = { en, te, ta };
export const reportCopy = (locale: Locale) => COPY[locale];
