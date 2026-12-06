// Words for the Live Sky home, the dock and the home cards (en / te / ta).
import type { Locale } from "./api";

export type SkyCopy = {
  kicker: string; title: string; sub: string; today: string; play: string; pause: string;
  daysAgo: (n: number) => string; daysAhead: (n: number) => string; month: string; loading: string; offline: string;
  retro: string; nakshatra: string; tapHint: string; fromLagna: (n: number) => string; fromMoon: (n: number) => string;
  favourable: string; careful: string; makeChart: string; method: string;
  moonLine: (sign: string, star: string) => string; retroLine: (names: string) => string; noRetro: string;
  meaning: Record<string, string>;
  dock: { sky: string; chart: string; horoscope: string; panchangam: string; matching: string; name: string; premium: string; soon: string };
  cards: {
    chartTitle: string; chartText: string; chartDone: (lagna: string, moon: string) => string;
    horoTitle: string; horoText: string; panchTitle: string; panchText: string;
    matchTitle: string; matchText: string; aiTitle: string; aiText: string; nameTitle: string; nameText: string;
    premiumTitle: string; premiumText: string; open: string;
  };
};

const en: SkyCopy = {
  kicker: "Live sky", title: "The heavens, right now", sub: "The nine grahas in the sidereal zodiac at this moment. Drag the timeline or press play to watch them move, and see retrograde loops happen.",
  today: "Today", play: "Play", pause: "Pause", daysAgo: (n) => `${n} days ago`, daysAhead: (n) => `in ${n} days`, month: "month",
  loading: "Reading the sky…", offline: "Could not reach the sky right now.",
  retro: "retrograde", nakshatra: "Nakshatra", tapHint: "Tap a planet", fromLagna: (n) => `${n}${ord(n)} house from your Lagna`, fromMoon: (n) => `${n}${ord(n)} from your Moon`,
  favourable: "Favourable gochara for you", careful: "Go carefully — less supportive gochara", makeChart: "Make your chart to see what this means for you",
  method: "Lahiri sidereal · geocentric · computed for Ujjain",
  moonLine: (sign, star) => `Moon in ${sign}, ${star} nakshatra`, retroLine: (names) => `Retrograde now: ${names}`, noRetro: "No planet is retrograde now",
  meaning: {
    sun: "Soul, father, authority, health and confidence.", moon: "Mind, mother, emotions and daily mood.", mars: "Energy, courage, property, siblings and disputes.",
    mercury: "Intellect, speech, trade, studies and friends.", jupiter: "Wisdom, children, wealth, teachers and grace.", venus: "Love, marriage, comfort, art and vehicles.",
    saturn: "Discipline, work, delays, longevity and karma.", rahu: "Desire, foreign lands, technology and illusion.", ketu: "Detachment, insight, spirituality and sudden turns.",
  },
  dock: { sky: "Live sky", chart: "Birth chart", horoscope: "Horoscope", panchangam: "Panchangam", matching: "Matching", name: "Name", premium: "Premium", soon: "soon" },
  cards: {
    chartTitle: "Your birth chart", chartText: "Lagna, Navamsa, life verdict, dashas and key years — all from your exact birth moment.",
    chartDone: (lagna, moon) => `Lagna ${lagna} · Moon ${moon} — open your full reading`,
    horoTitle: "Month & year ahead", horoText: "What your dasha and the transits bring this month and this year.",
    panchTitle: "Today's Panchangam", panchText: "Tithi, nakshatra, Rahu kalam and good timings for your city.",
    matchTitle: "Kundli matching", matchText: "36 points, ten poruthams, doshas and the years ahead for a couple.",
    aiTitle: "Ask your chart", aiText: "Chat with an AI that answers only from your computed chart.",
    nameTitle: "Name numbers", nameText: "Chaldean name and birth numbers in seconds.",
    premiumTitle: "Premium readings", premiumText: "Deeper personal reports and remedies are on their way.", open: "Open",
  },
};

function ord(n: number) { return n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th"; }

const te: SkyCopy = {
  kicker: "ప్రత్యక్ష ఆకాశం", title: "ఇప్పుడు ఆకాశంలో గ్రహాలు", sub: "ఈ క్షణంలో నిరయన రాశిచక్రంలో నవగ్రహాలు. టైమ్‌లైన్‌ను జరపండి లేదా ప్లే నొక్కండి — గ్రహాలు కదలడం, వక్ర గమనం కళ్లారా చూడండి.",
  today: "ఈరోజు", play: "ప్లే", pause: "ఆపు", daysAgo: (n) => `${n} రోజుల క్రితం`, daysAhead: (n) => `${n} రోజుల తర్వాత`, month: "నెల",
  loading: "ఆకాశాన్ని చదువుతున్నాం…", offline: "ప్రస్తుతం ఆకాశ వివరాలు అందడం లేదు.",
  retro: "వక్రం", nakshatra: "నక్షత్రం", tapHint: "ఏదైనా గ్రహాన్ని నొక్కండి", fromLagna: (n) => `మీ లగ్నం నుంచి ${n}వ భావం`, fromMoon: (n) => `మీ చంద్రుని నుంచి ${n}వ స్థానం`,
  favourable: "మీకు అనుకూల గోచారం", careful: "జాగ్రత్త — తక్కువ అనుకూల గోచారం", makeChart: "ఇది మీకు ఏమిటో చూడాలంటే మీ జాతకం తయారు చేయండి",
  method: "లాహిరి నిరయన · భూకేంద్రిత · ఉజ్జయిని ఆధారంగా",
  moonLine: (sign, star) => `చంద్రుడు ${sign}లో, ${star} నక్షత్రం`, retroLine: (names) => `ఇప్పుడు వక్రంలో: ${names}`, noRetro: "ఇప్పుడు ఏ గ్రహమూ వక్రంలో లేదు",
  meaning: {
    sun: "ఆత్మ, తండ్రి, అధికారం, ఆరోగ్యం, ఆత్మవిశ్వాసం.", moon: "మనస్సు, తల్లి, భావోద్వేగాలు, రోజువారీ మనోస్థితి.", mars: "శక్తి, ధైర్యం, భూమి, తోబుట్టువులు, వివాదాలు.",
    mercury: "బుద్ధి, మాట, వ్యాపారం, చదువు, స్నేహితులు.", jupiter: "జ్ఞానం, సంతానం, ధనం, గురువులు, దైవానుగ్రహం.", venus: "ప్రేమ, వివాహం, సుఖం, కళలు, వాహనాలు.",
    saturn: "క్రమశిక్షణ, పని, ఆలస్యాలు, ఆయుష్షు, కర్మ.", rahu: "కోరికలు, విదేశాలు, సాంకేతికత, భ్రమ.", ketu: "వైరాగ్యం, అంతర్దృష్టి, ఆధ్యాత్మికత, ఆకస్మిక మలుపులు.",
  },
  dock: { sky: "ఆకాశం", chart: "జన్మ కుండలి", horoscope: "రాశిఫలం", panchangam: "పంచాంగం", matching: "పొంతన", name: "పేరు", premium: "ప్రీమియం", soon: "త్వరలో" },
  cards: {
    chartTitle: "మీ జన్మ కుండలి", chartText: "లగ్నం, నవాంశ, జీవిత తీర్పు, దశలు, ముఖ్య సంవత్సరాలు — మీ పుట్టిన క్షణం ఆధారంగా.",
    chartDone: (lagna, moon) => `లగ్నం ${lagna} · చంద్రుడు ${moon} — పూర్తి ఫలితాలు చూడండి`,
    horoTitle: "నెల & సంవత్సర ఫలం", horoText: "మీ దశ, గోచారం ఈ నెల, ఈ సంవత్సరం ఏమి ఇస్తాయి.",
    panchTitle: "నేటి పంచాంగం", panchText: "తిథి, నక్షత్రం, రాహుకాలం, మీ ఊరికి మంచి సమయాలు.",
    matchTitle: "జాతక పొంతన", matchText: "36 గుణాలు, పది పొంతనలు, దోషాలు, జంటకు రాబోయే సంవత్సరాలు.",
    aiTitle: "మీ జాతకాన్ని అడగండి", aiText: "మీ లెక్కించిన జాతకం ఆధారంగానే సమాధానం ఇచ్చే AI తో మాట్లాడండి.",
    nameTitle: "పేరు సంఖ్యలు", nameText: "కల్దియన్ పేరు సంఖ్య, జన్మ సంఖ్య క్షణాల్లో.",
    premiumTitle: "ప్రీమియం ఫలితాలు", premiumText: "మరింత లోతైన వ్యక్తిగత నివేదికలు, పరిహారాలు త్వరలో.", open: "తెరవండి",
  },
};

const ta: SkyCopy = {
  kicker: "நேரடி வானம்", title: "இப்போது வானில் கிரகங்கள்", sub: "இந்தக் கணத்தில் நிராயன ராசிச் சக்கரத்தில் நவகிரகங்கள். காலக்கோட்டை நகர்த்துங்கள் அல்லது இயக்கு அழுத்துங்கள் — கிரகங்கள் நகர்வதையும் வக்கிரச் சுழல்களையும் பாருங்கள்.",
  today: "இன்று", play: "இயக்கு", pause: "நிறுத்து", daysAgo: (n) => `${n} நாட்களுக்கு முன்`, daysAhead: (n) => `${n} நாட்களில்`, month: "மாதம்",
  loading: "வானத்தைப் படிக்கிறோம்…", offline: "இப்போது வான விவரங்கள் கிடைக்கவில்லை.",
  retro: "வக்கிரம்", nakshatra: "நட்சத்திரம்", tapHint: "ஒரு கிரகத்தைத் தொடுங்கள்", fromLagna: (n) => `உங்கள் லக்னத்திலிருந்து ${n}-ஆம் பாவம்`, fromMoon: (n) => `உங்கள் சந்திரனிலிருந்து ${n}-ஆம் இடம்`,
  favourable: "உங்களுக்குச் சாதகமான கோசாரம்", careful: "கவனம் — குறைவான சாதகக் கோசாரம்", makeChart: "இது உங்களுக்கு என்ன என்று அறிய உங்கள் ஜாதகத்தை உருவாக்குங்கள்",
  method: "லாஹிரி நிராயனம் · பூமையம் · உஜ்ஜைனி அடிப்படையில்",
  moonLine: (sign, star) => `சந்திரன் ${sign} ராசியில், ${star} நட்சத்திரம்`, retroLine: (names) => `இப்போது வக்கிரத்தில்: ${names}`, noRetro: "இப்போது எந்தக் கிரகமும் வக்கிரத்தில் இல்லை",
  meaning: {
    sun: "ஆன்மா, தந்தை, அதிகாரம், உடல்நலம், தன்னம்பிக்கை.", moon: "மனம், தாய், உணர்வுகள், அன்றாட மனநிலை.", mars: "சக்தி, தைரியம், நிலம், உடன்பிறப்புகள், தகராறுகள்.",
    mercury: "புத்தி, பேச்சு, வணிகம், கல்வி, நண்பர்கள்.", jupiter: "ஞானம், குழந்தைகள், செல்வம், குருக்கள், இறையருள்.", venus: "காதல், திருமணம், சுகம், கலை, வாகனங்கள்.",
    saturn: "ஒழுக்கம், உழைப்பு, தாமதங்கள், ஆயுள், கர்மா.", rahu: "ஆசைகள், வெளிநாடு, தொழில்நுட்பம், மாயை.", ketu: "பற்றின்மை, உள்ளுணர்வு, ஆன்மிகம், திடீர் திருப்பங்கள்.",
  },
  dock: { sky: "வானம்", chart: "ஜாதகம்", horoscope: "ராசிபலன்", panchangam: "பஞ்சாங்கம்", matching: "பொருத்தம்", name: "பெயர்", premium: "பிரீமியம்", soon: "விரைவில்" },
  cards: {
    chartTitle: "உங்கள் ஜாதகம்", chartText: "லக்னம், நவாம்சம், வாழ்க்கைத் தீர்ப்பு, தசைகள், முக்கிய ஆண்டுகள் — உங்கள் பிறந்த கணத்திலிருந்து.",
    chartDone: (lagna, moon) => `லக்னம் ${lagna} · சந்திரன் ${moon} — முழுப் பலன்களைத் திறக்கவும்`,
    horoTitle: "மாத & வருட பலன்", horoText: "உங்கள் தசையும் கோசாரமும் இந்த மாதம், இந்த ஆண்டு என்ன தரும்.",
    panchTitle: "இன்றைய பஞ்சாங்கம்", panchText: "திதி, நட்சத்திரம், ராகு காலம், உங்கள் ஊருக்கு நல்ல நேரங்கள்.",
    matchTitle: "ஜாதகப் பொருத்தம்", matchText: "36 புள்ளிகள், பத்துப் பொருத்தங்கள், தோஷங்கள், தம்பதிக்கு வரும் ஆண்டுகள்.",
    aiTitle: "உங்கள் ஜாதகத்திடம் கேளுங்கள்", aiText: "உங்கள் கணக்கிட்ட ஜாதகத்திலிருந்து மட்டுமே பதில் சொல்லும் AI உடன் பேசுங்கள்.",
    nameTitle: "பெயர் எண்கள்", nameText: "கல்தேய பெயர் எண், பிறப்பு எண் நொடிகளில்.",
    premiumTitle: "பிரீமியம் பலன்கள்", premiumText: "இன்னும் ஆழமான தனிப்பட்ட அறிக்கைகளும் பரிகாரங்களும் விரைவில்.", open: "திறக்கவும்",
  },
};

const COPY: Record<Locale, SkyCopy> = { en, te, ta };
export const skyCopy = (locale: Locale) => COPY[locale];

/** Traditional gochara: houses from the natal Moon where a transiting planet gives good results. */
export const GOCHARA_GOOD: Record<string, number[]> = {
  sun: [3, 6, 10, 11], moon: [1, 3, 6, 7, 10, 11], mars: [3, 6, 11], mercury: [2, 4, 6, 8, 10, 11],
  jupiter: [2, 5, 7, 9, 11], venus: [1, 2, 3, 4, 5, 8, 9, 11, 12], saturn: [3, 6, 11], rahu: [3, 6, 11], ketu: [3, 6, 11],
};
