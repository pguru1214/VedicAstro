// Beginner explanations for every chart and section in the app.
// "what" is shown always (one or two sentences); "how" opens on tap ("How to read this").
import type { Locale } from "./api";

export type Guide = { what: string; how?: string };
export type VargaGuide = { name: string; what: string; look: string };

export type GuideCopy = {
  labels: { how: string; hide: string; legend: string; lagna: string; lookFor: string; lagnaMeans: string };
  doshaNames: Record<string, { name: string; what: string }>;
  facts: { lagna: string; moon: string; star: string; dasha: string };
  tabs: { summary: string; planets: string; charts: string; dasha: string; more: string; ai: string; overview: string; dates: string; year: string };
  rasi: Guide; navamsa: Guide; d1Overview: Guide;
  doshas: Guide; yogas: Guide; strength: Guide;
  varga: Record<number, VargaGuide>;
  dasha: Guide; gochara: Guide; sadeSati: Guide;
  ashtaka: Guide; gems: Guide; kp: Guide; sudarshana: Guide; relationships: Guide;
  horoDasha: Guide; opening: Guide; events: Guide; chandrashtama: Guide; varshaphala: Guide;
  panch: Guide; timings: Guide; choghadiya: Guide; positions: Guide;
  matchPeople: Guide; guna: Guide; porutham: Guide;
  numerology: Guide; ai: Guide;
};

const en: GuideCopy = {
  labels: { how: "How to read this ▸", hide: "Hide ▴", legend: "Short names in the chart", lagna: "Lagna", lookFor: "What to look at", lagnaMeans: "your 1st house — count the houses clockwise from this box" },
  doshaNames: {
    "Pitru Dosha": { name: "Pitru Dosha (ancestors)", what: "A pattern linked with ancestors (the Sun or 9th house under pressure). Traditionally answered by remembering and honouring one's ancestors." },
    "Guru Chandala Dosha": { name: "Guru Chandala Dosha", what: "Jupiter sits with Rahu or Ketu. Said to test judgement and trust in teachers; good guidance and honest choices help." },
    "Ganda Moola Dosha": { name: "Ganda Moola Dosha", what: "The Moon is in a star at the meeting point of water and fire signs (Ashwini, Ashlesha, Magha, Jyeshtha, Moola, Revati). Mostly a custom observed soon after birth." },
    "Kalathra Dosha": { name: "Kalathra Dosha (marriage)", what: "A pattern affecting the marriage (7th) house. It is usually checked together with the partner's chart during matching." },
    "Ghata Dosha": { name: "Ghata Dosha (unlucky days)", what: "Certain days, stars and months are considered unlucky for your Moon sign. Tradition avoids them for important beginnings." },
    "Shrapit Dosha": { name: "Shrapit Dosha", what: "Saturn sits with Rahu. Said to bring delays and pressure that ease with patience and steady effort." },
  },
  facts: {
    lagna: "The sign rising in the east when you were born. It shapes your body, nature and the whole chart.",
    moon: "The sign the Moon was in. In South India your rasi is used for daily, monthly and yearly predictions.",
    star: "The star (nakshatra) the Moon was in. Used for naming, matching and to start your dasha periods.",
    dasha: "The planet period you are living in now. Its planets colour this phase of your life.",
  },
  tabs: {
    summary: "Your chart at a glance: your key signs, your two main charts, and any special combinations.",
    planets: "Each planet, the area of life (house) it sits in, and whether that placement is good for you.",
    charts: "Extra charts that zoom in on one area of life each, like career, children or wealth.",
    dasha: "Timing: which planet period you are in, what the planets are doing now, and Sade Sati.",
    more: "Extra tools for people who want more depth. You can skip this tab if you are new.",
    ai: "A full reading in simple words, written by AI from your chart.",
    overview: "The main influences for this period: your running planet period and where the planets stand at the start.",
    dates: "Dates to note in this period: planets changing signs, and days to be careful.",
    year: "Your yearly (birthday-to-birthday) chart, used to read the year ahead.",
  },
  rasi: {
    what: "Your main birth chart (D1). It is a snapshot of the sky at the moment you were born and shows your whole life.",
    how: "The 12 boxes are the 12 zodiac signs, always in the same place (Pisces top-left, then clockwise). The box marked Lagna is your 1st house; count clockwise from it for the 2nd, 3rd… 12th houses. Each house is one area of life (1 self, 2 money, 7 marriage, 10 career…). The short names inside a box are the planets sitting in that sign.",
  },
  navamsa: {
    what: "The Navamsa (D9) is the most important supporting chart. It shows marriage, your inner strength and how your life matures after about age 30.",
    how: "Read it the same way as the main chart. A planet that is strong here (or in the same sign in both charts) gives reliable results. Venus and the 7th house here are checked for marriage.",
  },
  d1Overview: { what: "A quick summary of your main chart: where your Lagna lord sits and which planets are especially strong or weak." },
  doshas: {
    what: "Doshas are traditional warning combinations, like Mangal (Kuja) Dosha, which is checked before marriage.",
    how: "\"Detected\" only means the pattern exists under the rules used. Many traditional exceptions can cancel a dosha, so it is not a final verdict. Never panic about a dosha alone.",
  },
  yogas: {
    what: "Yogas are special planet combinations. Good yogas (like Raja Yoga) are said to bring success, status or wealth.",
    how: "This app checks only a few well-known yogas. \"None found\" does not mean your chart is weak; it just means these specific patterns are not present.",
  },
  strength: {
    what: "How strong each planet is overall (Shadbala). A strong planet gives its results more fully.",
    how: "1.0 is the traditional minimum. Above 1.0 means the planet has enough strength; below 1.0 means its results may be weaker or delayed.",
  },
  varga: {
    2: { name: "Hora (D2) — wealth", what: "Shows money, savings and how you earn and keep wealth.", look: "Planets in the Sun's half (Leo) or Moon's half (Cancer); strong 2nd and 11th lords." },
    3: { name: "Drekkana (D3) — siblings & courage", what: "Shows brothers and sisters, courage and your own effort.", look: "The 3rd house and Mars." },
    4: { name: "Chaturthamsa (D4) — home & property", what: "Shows house, land, vehicles and general good fortune.", look: "The 4th house and its lord." },
    7: { name: "Saptamsa (D7) — children", what: "Shows children and your relationship with them.", look: "The 5th house, its lord and Jupiter." },
    10: { name: "Dasamsa (D10) — career", what: "Shows your job, profession, success and status at work.", look: "The 10th house, its lord, and the Sun, Saturn and Mercury." },
    12: { name: "Dwadasamsa (D12) — parents", what: "Shows your father and mother and what you inherit from them.", look: "The 4th house (mother) and 9th house (father)." },
    16: { name: "Shodasamsa (D16) — vehicles & comforts", what: "Shows vehicles, luxuries and everyday happiness.", look: "The 4th house and Venus." },
    20: { name: "Vimsamsa (D20) — spiritual life", what: "Shows prayer, devotion and spiritual progress.", look: "Jupiter, Ketu and the 9th house." },
    24: { name: "Chaturvimsamsa (D24) — education", what: "Shows learning, studies and academic success.", look: "Mercury, Jupiter and the 4th and 5th houses." },
    27: { name: "Bhamsa (D27) — strengths & weaknesses", what: "Shows your natural strengths, stamina and weak points.", look: "Which planets are strong or weak here." },
    30: { name: "Trimsamsa (D30) — troubles", what: "Shows difficulties and challenges to be careful about.", look: "Planets in the 6th, 8th and 12th houses." },
    40: { name: "Khavedamsa (D40) — good & bad effects", what: "Shows the general auspicious and inauspicious effects in life (mother's side).", look: "Overall strength of the Lagna and its lord." },
    45: { name: "Akshavedamsa (D45) — character", what: "Shows your general character and overall wellbeing (father's side).", look: "Overall strength of the Lagna and its lord." },
    60: { name: "Shashtiamsa (D60) — past karma", what: "A very fine chart linked with past-life karma. It needs a very exact birth time.", look: "Use only if your birth time is accurate to the minute." },
  },
  dasha: {
    what: "Vimshottari Dasha divides your life into planet periods. The planet running now strongly shapes what happens in this phase.",
    how: "Each row shows Main period / Sub-period with dates. The highlighted row is now. A period of a planet that is well placed in your chart (see the Planets tab) is usually a better time.",
  },
  gochara: {
    what: "Gochara means where the planets are moving in the sky today, counted from your Moon sign. It shows the current mood of your life.",
    how: "\"Favourable\" means that planet is in a good house from your Moon now. \"Not favourable\" means it is a harder time for matters of that planet. \"Blocked (Vedha)\" means a good position is cancelled by another planet. Slow planets (Saturn, Jupiter, Rahu, Ketu) matter most.",
  },
  sadeSati: {
    what: "Sade Sati is the 7½-year period when Saturn passes over your Moon sign and the signs on either side. It is known as a time of hard work and lessons.",
    how: "It has three phases of about 2½ years each: entry, middle (often the most intense) and exit. It is not only bad; it often brings maturity and lasting results through effort.",
  },
  ashtaka: {
    what: "Ashtakavarga gives each sign a score. Higher scores show areas and times where things go more smoothly.",
    how: "28 or more is good (shown in green); below 25 is weak. When a slow planet like Saturn or Jupiter passes through a high-scoring sign, that period tends to go better.",
  },
  gems: {
    what: "Every planet has a traditional gemstone, but you do not wear all of them. We pick at most two for your chart: the stone of your Lagna lord, and the stone of the stronger lord of your lucky houses (5th or 9th).",
    how: "This is cultural information only, not a recommendation to buy anything. Talk to someone you trust before spending money on gems.",
  },
  kp: {
    what: "KP (Krishnamurti Paddhati) is a modern South Indian method that uses very fine divisions called star lord and sub lord to time events.",
    how: "Each planet and house cusp has a sign lord, star lord and sub lord. KP astrologers mainly judge results from the sub lord. If you are new, you can skip this table.",
  },
  sudarshana: {
    what: "Sudarshana Chakra reads your chart from three starting points at once: your Lagna (body), Moon (mind) and Sun (soul).",
    how: "Each row is one house counted from each of the three. If a house looks good from all three, that area of life is strongly supported.",
  },
  relationships: { what: "Which planets are natural friends. Planets that are friends support each other when they sit together or in each other's signs." },
  horoDasha: { what: "The planet period running during this month or year. It sets the main theme of the period." },
  opening: {
    what: "Where each planet is at the start of the period, counted from your Moon sign, and whether that position is helpful.",
    how: "Each planet affects the area of life of the house it is in from your Moon. The points (out of 8) show how much support it gets: 4 or more is supportive.",
  },
  events: { what: "Dates when a planet changes sign or starts moving backward/forward. Around these dates the matters of that planet can shift." },
  chandrashtama: {
    what: "Chandrashtama days come every month when the Moon is in the 8th sign from your Moon. Tradition advises not starting important new things on these days.",
    how: "It lasts about 2¼ days each month. Use these days for routine work, rest and avoiding arguments.",
  },
  varshaphala: {
    what: "Varshaphala is a chart made for your birthday each year. It shows the theme of the year ahead.",
    how: "Muntha is a point that moves one sign every year; the house it falls in shows the year's focus. A Muntha in a good house (like 9, 10 or 11) is considered helpful.",
  },
  panch: {
    what: "Panchangam is the traditional Hindu calendar for the day. It has five parts: weekday, tithi (lunar day), nakshatra (star), yoga and karana.",
    how: "These five are checked to pick good times for events like weddings, travel or starting work. The tithi and nakshatra are the most commonly used.",
  },
  timings: {
    what: "Times of the day to avoid (⚠) and good times (✓) for starting something new.",
    how: "Rahu Kalam, Yamaganda, Gulika and Durmuhurtam are traditionally avoided for new beginnings. Abhijit Muhurta (around midday) and Brahma Muhurta (before sunrise) are considered good.",
  },
  choghadiya: { what: "The day and night are split into eight parts each. Each part is marked good or not good for starting work, as many families follow for travel and shopping." },
  positions: { what: "Where each planet is in the sky right now. (R) means the planet appears to move backward (retrograde), which is said to bring delays or rethinking." },
  matchPeople: { what: "The birth star and Moon sign of each person, used for matching, and whether Mangal (Kuja) Dosha is present." },
  guna: {
    what: "Ashtakoota (Guna Milan) is the North Indian method. It checks 8 areas of compatibility and gives a total out of 36.",
    how: "18 or more out of 36 is traditionally acceptable; 25 or more is considered very good. Nadi and Bhakoot carry the most weight.",
  },
  porutham: {
    what: "Porutham is the South Indian method. It checks 10 matches between the two birth stars.",
    how: "Families usually look for at least 5–6 matches, with Dina, Gana, Yoni, Rasi and Rajju considered most important. Rajju is often treated as essential.",
  },
  numerology: { what: "Chaldean numerology turns the letters of a name into numbers. The single number at the end is said to describe how the name feels to others." },
  ai: { what: "The AI reads all the calculated facts of your chart and writes a reading in plain words. It explains why, but it is an interpretation, not a certainty." },
};

const te: GuideCopy = {
  labels: { how: "ఎలా చదవాలి ▸", hide: "దాచు ▴", legend: "చక్రంలోని చిన్న పేర్లు", lagna: "లగ్నం", lookFor: "ఏమి చూడాలి", lagnaMeans: "మీ 1వ భావం — ఈ గది నుండి సవ్యదిశలో భావాలను లెక్కించండి" },
  doshaNames: {
    "Pitru Dosha": { name: "పితృ దోషం (పూర్వీకులు)", what: "పూర్వీకులతో ముడిపడిన యోగం (సూర్యుడు లేదా 9వ భావం ఒత్తిడిలో). పూర్వీకులను స్మరించడం, గౌరవించడం సంప్రదాయ పరిష్కారం." },
    "Guru Chandala Dosha": { name: "గురు చండాల దోషం", what: "గురుడు రాహు లేదా కేతువుతో కలిసి ఉన్నాడు. నిర్ణయాలు, గురువులపై నమ్మకాన్ని పరీక్షిస్తుందని అంటారు; మంచి సలహా, నిజాయితీ నిర్ణయాలు సహాయపడతాయి." },
    "Ganda Moola Dosha": { name: "గండమూల దోషం", what: "చంద్రుడు జల-అగ్ని రాశుల సంధిలోని నక్షత్రంలో (అశ్విని, ఆశ్లేష, మఖ, జ్యేష్ఠ, మూల, రేవతి) ఉన్నాడు. ఎక్కువగా పుట్టిన కొద్ది రోజుల్లో పాటించే ఆచారం." },
    "Kalathra Dosha": { name: "కళత్ర దోషం (వివాహం)", what: "వివాహ (7వ) భావాన్ని ప్రభావితం చేసే యోగం. సాధారణంగా పొంతన సమయంలో భాగస్వామి జాతకంతో కలిపి చూస్తారు." },
    "Ghata Dosha": { name: "ఘాత దోషం (అశుభ రోజులు)", what: "మీ చంద్ర రాశికి కొన్ని రోజులు, నక్షత్రాలు, నెలలు అశుభంగా భావిస్తారు. ముఖ్యమైన ప్రారంభాలకు వాటిని సంప్రదాయంగా వదిలేస్తారు." },
    "Shrapit Dosha": { name: "శాపిత దోషం", what: "శని రాహువుతో కలిసి ఉన్నాడు. ఆలస్యాలు, ఒత్తిడి ఇస్తుందని, ఓర్పు, నిలకడైన కృషితో తగ్గుతుందని అంటారు." },
  },
  facts: {
    lagna: "మీరు పుట్టిన క్షణంలో తూర్పున ఉదయిస్తున్న రాశి. ఇది మీ శరీరం, స్వభావం, మొత్తం జాతకాన్ని నిర్ణయిస్తుంది.",
    moon: "పుట్టినప్పుడు చంద్రుడు ఉన్న రాశి. దక్షిణాదిలో రోజు, నెల, సంవత్సర ఫలాలు ఈ రాశి నుండే చూస్తారు.",
    star: "పుట్టినప్పుడు చంద్రుడు ఉన్న నక్షత్రం. పేరు పెట్టడం, పొంతనలు, దశల ప్రారంభం దీని ఆధారంగానే.",
    dasha: "మీరు ఇప్పుడు ఉన్న గ్రహ దశ. ఈ దశ గ్రహాలు మీ జీవితంలోని ఈ కాలాన్ని ప్రభావితం చేస్తాయి.",
  },
  tabs: {
    summary: "మీ జాతకం ఒక్క చూపులో: ముఖ్యమైన రాశులు, రెండు ప్రధాన చక్రాలు, ప్రత్యేక యోగాలు.",
    planets: "ప్రతి గ్రహం ఏ భావంలో (జీవిత రంగంలో) ఉంది, ఆ స్థానం మీకు మంచిదా కాదా.",
    charts: "ఒక్కో జీవిత రంగాన్ని (వృత్తి, సంతానం, ధనం వంటివి) దగ్గరగా చూపే అదనపు చక్రాలు.",
    dasha: "కాలనిర్ణయం: మీరు ఏ దశలో ఉన్నారు, ఇప్పుడు గ్రహాలు ఎక్కడ ఉన్నాయి, ఏలినాటి శని.",
    more: "లోతుగా తెలుసుకోవాలనుకునే వారికి అదనపు సాధనాలు. కొత్తవారు ఈ ట్యాబ్ వదిలేయవచ్చు.",
    ai: "మీ జాతకం ఆధారంగా AI సరళమైన మాటల్లో రాసే పూర్తి ఫలితం.",
    overview: "ఈ కాలంలో ముఖ్య ప్రభావాలు: నడుస్తున్న దశ, కాలం ప్రారంభంలో గ్రహాల స్థితి.",
    dates: "ఈ కాలంలో గుర్తుంచుకోవాల్సిన తేదీలు: గ్రహాలు రాశి మారే రోజులు, జాగ్రత్తగా ఉండాల్సిన రోజులు.",
    year: "మీ వార్షిక (పుట్టినరోజు నుండి పుట్టినరోజు వరకు) చక్రం — రాబోయే సంవత్సరాన్ని చదవడానికి.",
  },
  rasi: {
    what: "మీ ప్రధాన జన్మ చక్రం (D1). మీరు పుట్టిన క్షణంలో ఆకాశం ఎలా ఉందో చూపే చిత్రం; మొత్తం జీవితాన్ని ఇది సూచిస్తుంది.",
    how: "12 గదులు 12 రాశులు; ఇవి ఎప్పుడూ ఒకే చోట ఉంటాయి (పైన ఎడమ మీనం, తర్వాత సవ్యదిశలో). 'లగ్నం' అని గుర్తించిన గది మీ 1వ భావం; అక్కడి నుండి సవ్యదిశలో లెక్కిస్తే 2, 3… 12వ భావాలు. ఒక్కో భావం ఒక జీవిత రంగం (1 స్వయం, 2 ధనం, 7 వివాహం, 10 వృత్తి…). గదిలోని చిన్న పేర్లు ఆ రాశిలో ఉన్న గ్రహాలు.",
  },
  navamsa: {
    what: "నవాంశ (D9) అత్యంత ముఖ్యమైన సహాయక చక్రం. వివాహం, అంతర్గత బలం, సుమారు 30 ఏళ్ల తర్వాత జీవితం ఎలా పరిణతి చెందుతుందో చూపుతుంది.",
    how: "ప్రధాన చక్రంలాగే చదవండి. ఇక్కడ బలంగా ఉన్న గ్రహం (లేదా రెండు చక్రాల్లో ఒకే రాశిలో ఉన్నది) నమ్మదగిన ఫలితాలు ఇస్తుంది. వివాహానికి ఇక్కడ శుక్రుడు, 7వ భావం చూస్తారు.",
  },
  d1Overview: { what: "మీ ప్రధాన చక్రం సారాంశం: లగ్నాధిపతి ఎక్కడ ఉన్నాడు, ఏ గ్రహాలు ప్రత్యేకంగా బలంగా లేదా బలహీనంగా ఉన్నాయి." },
  doshas: {
    what: "దోషాలు సంప్రదాయ హెచ్చరిక యోగాలు — ఉదాహరణకు వివాహానికి ముందు చూసే కుజ దోషం.",
    how: "'గుర్తించబడింది' అంటే ఉపయోగించిన నియమాల ప్రకారం ఆ యోగం ఉందని మాత్రమే. చాలా సంప్రదాయ మినహాయింపులు దోషాన్ని రద్దు చేయగలవు; ఇది తుది తీర్పు కాదు. దోషం ఒక్కదాని గురించే భయపడకండి.",
  },
  yogas: {
    what: "యోగాలు ప్రత్యేక గ్రహ కలయికలు. రాజయోగం వంటి శుభ యోగాలు విజయం, హోదా, ధనం ఇస్తాయని సంప్రదాయం.",
    how: "ఈ యాప్ కొన్ని ప్రసిద్ధ యోగాలను మాత్రమే చూస్తుంది. 'ఏదీ లేదు' అంటే మీ జాతకం బలహీనమని కాదు; ఈ నిర్దిష్ట కలయికలు లేవని మాత్రమే.",
  },
  strength: {
    what: "ప్రతి గ్రహం మొత్తం బలం (షడ్బలం). బలమైన గ్రహం తన ఫలితాలను పూర్తిగా ఇస్తుంది.",
    how: "1.0 సంప్రదాయ కనిష్ఠం. 1.0 పైన ఉంటే తగిన బలం ఉంది; తక్కువ ఉంటే ఫలితాలు బలహీనంగా లేదా ఆలస్యంగా రావచ్చు.",
  },
  varga: {
    2: { name: "హోర (D2) — ధనం", what: "డబ్బు, పొదుపు, సంపాదన, నిలుపుకోవడం చూపుతుంది.", look: "సూర్య హోర (సింహం) లేదా చంద్ర హోర (కర్కాటకం)లో గ్రహాలు; 2వ, 11వ అధిపతుల బలం." },
    3: { name: "ద్రేక్కాణం (D3) — తోబుట్టువులు, ధైర్యం", what: "సోదరసోదరీలు, ధైర్యం, స్వయంకృషి చూపుతుంది.", look: "3వ భావం, కుజుడు." },
    4: { name: "చతుర్థాంశ (D4) — ఇల్లు, ఆస్తి", what: "ఇల్లు, భూమి, వాహనాలు, సాధారణ అదృష్టం చూపుతుంది.", look: "4వ భావం, దాని అధిపతి." },
    7: { name: "సప్తాంశ (D7) — సంతానం", what: "సంతానం, వారితో మీ సంబంధం చూపుతుంది.", look: "5వ భావం, దాని అధిపతి, గురుడు." },
    10: { name: "దశాంశ (D10) — వృత్తి", what: "ఉద్యోగం, వృత్తి, పనిలో విజయం, హోదా చూపుతుంది.", look: "10వ భావం, దాని అధిపతి, సూర్యుడు, శని, బుధుడు." },
    12: { name: "ద్వాదశాంశ (D12) — తల్లిదండ్రులు", what: "తండ్రి, తల్లి, వారి నుండి వచ్చే వారసత్వం చూపుతుంది.", look: "4వ భావం (తల్లి), 9వ భావం (తండ్రి)." },
    16: { name: "షోడశాంశ (D16) — వాహనాలు, సుఖాలు", what: "వాహనాలు, విలాసాలు, రోజువారీ సంతోషం చూపుతుంది.", look: "4వ భావం, శుక్రుడు." },
    20: { name: "వింశాంశ (D20) — ఆధ్యాత్మికత", what: "పూజ, భక్తి, ఆధ్యాత్మిక పురోగతి చూపుతుంది.", look: "గురుడు, కేతు, 9వ భావం." },
    24: { name: "చతుర్వింశాంశ (D24) — విద్య", what: "చదువు, విద్యలో విజయం చూపుతుంది.", look: "బుధుడు, గురుడు, 4వ, 5వ భావాలు." },
    27: { name: "భాంశ (D27) — బలాలు, బలహీనతలు", what: "సహజ బలాలు, శక్తి, బలహీనతలు చూపుతుంది.", look: "ఇక్కడ ఏ గ్రహాలు బలంగా లేదా బలహీనంగా ఉన్నాయి." },
    30: { name: "త్రింశాంశ (D30) — కష్టాలు", what: "జాగ్రత్తగా ఉండాల్సిన కష్టాలు, సవాళ్లు చూపుతుంది.", look: "6, 8, 12వ భావాల్లోని గ్రహాలు." },
    40: { name: "ఖవేదాంశ (D40) — శుభాశుభ ఫలాలు", what: "జీవితంలో సాధారణ శుభ, అశుభ ఫలితాలు (తల్లి వైపు) చూపుతుంది.", look: "లగ్నం, లగ్నాధిపతి మొత్తం బలం." },
    45: { name: "అక్షవేదాంశ (D45) — స్వభావం", what: "సాధారణ స్వభావం, మొత్తం శ్రేయస్సు (తండ్రి వైపు) చూపుతుంది.", look: "లగ్నం, లగ్నాధిపతి మొత్తం బలం." },
    60: { name: "షష్ట్యంశ (D60) — పూర్వ కర్మ", what: "పూర్వజన్మ కర్మతో ముడిపడిన చాలా సూక్ష్మ చక్రం. దీనికి చాలా ఖచ్చితమైన జనన సమయం కావాలి.", look: "జనన సమయం నిమిషం వరకు ఖచ్చితంగా ఉంటేనే దీన్ని వాడండి." },
  },
  dasha: {
    what: "వింశోత్తరి దశ మీ జీవితాన్ని గ్రహ కాలాలుగా విభజిస్తుంది. ఇప్పుడు నడుస్తున్న గ్రహం ఈ కాలంలో జరిగే విషయాలను బలంగా ప్రభావితం చేస్తుంది.",
    how: "ప్రతి వరుస మహాదశ / అంతర్దశ, తేదీలతో చూపుతుంది. హైలైట్ చేసిన వరుస ప్రస్తుత కాలం. మీ జాతకంలో బాగా ఉన్న గ్రహం (గ్రహాలు ట్యాబ్ చూడండి) దశ సాధారణంగా మంచి కాలం.",
  },
  gochara: {
    what: "గోచారం అంటే ఈ రోజు ఆకాశంలో గ్రహాలు ఎక్కడ సంచరిస్తున్నాయో, మీ చంద్ర రాశి నుండి లెక్కించడం. ఇది ప్రస్తుత జీవిత వాతావరణాన్ని చూపుతుంది.",
    how: "'శుభ స్థానం' అంటే ఆ గ్రహం ఇప్పుడు మీ చంద్రుడి నుండి మంచి భావంలో ఉంది. 'శుభ స్థానం కాదు' అంటే ఆ గ్రహ విషయాలకు కొంచెం కష్ట కాలం. 'వేధ' అంటే మంచి స్థానాన్ని మరో గ్రహం అడ్డుకుంటోంది. నెమ్మదిగా కదిలే గ్రహాలు (శని, గురు, రాహు, కేతు) ఎక్కువ ముఖ్యం.",
  },
  sadeSati: {
    what: "ఏలినాటి శని అంటే శని మీ చంద్ర రాశి, దానికి ముందు-వెనుక రాశుల గుండా వెళ్లే 7½ సంవత్సరాల కాలం. కష్టపడి పని, జీవిత పాఠాల కాలంగా ప్రసిద్ధి.",
    how: "ఇందులో సుమారు 2½ సంవత్సరాల చొప్పున మూడు దశలు: ప్రవేశం, మధ్య (తరచుగా ఎక్కువ ప్రభావం), నిష్క్రమణ. ఇది కేవలం చెడు కాదు; కృషితో పరిణతి, శాశ్వత ఫలితాలు కూడా ఇస్తుంది.",
  },
  ashtaka: {
    what: "అష్టకవర్గ ప్రతి రాశికి ఒక స్కోరు ఇస్తుంది. ఎక్కువ స్కోరు ఉన్న రంగాలు, కాలాల్లో పనులు సులభంగా సాగుతాయి.",
    how: "28 లేదా ఎక్కువ మంచిది (ఆకుపచ్చ); 25 కంటే తక్కువ బలహీనం. శని లేదా గురుడు ఎక్కువ స్కోరు ఉన్న రాశి గుండా వెళ్లే కాలం సాధారణంగా మంచిగా ఉంటుంది.",
  },
  gems: {
    what: "ప్రతి గ్రహానికి ఒక సంప్రదాయ రత్నం ఉంటుంది, కానీ అన్నీ ధరించరు. మీ జాతకానికి గరిష్ఠంగా రెండు ఎంచుకుంటాం: మీ లగ్నాధిపతి రత్నం, మీ అదృష్ట భావాల (5వ లేదా 9వ) అధిపతుల్లో బలమైనదాని రత్నం.",
    how: "ఇది సాంస్కృతిక సమాచారం మాత్రమే; ఏదైనా కొనమని సిఫార్సు కాదు. రత్నాలపై డబ్బు ఖర్చు చేసే ముందు మీరు నమ్మే వారితో మాట్లాడండి.",
  },
  kp: {
    what: "KP (కృష్ణమూర్తి పద్ధతి) ఒక ఆధునిక దక్షిణాది పద్ధతి. నక్షత్రాధిపతి, ఉపాధిపతి అనే సూక్ష్మ విభాగాలతో సంఘటనల సమయం చెబుతుంది.",
    how: "ప్రతి గ్రహానికి, భావ సంధికి రాశ్యాధిపతి, నక్షత్రాధిపతి, ఉపాధిపతి ఉంటారు. KP జ్యోతిష్కులు ప్రధానంగా ఉపాధిపతి నుండి ఫలితం చెబుతారు. కొత్తవారు ఈ పట్టికను వదిలేయవచ్చు.",
  },
  sudarshana: {
    what: "సుదర్శన చక్రం మీ జాతకాన్ని మూడు చోట్ల నుండి ఒకేసారి చదువుతుంది: లగ్నం (శరీరం), చంద్రుడు (మనస్సు), సూర్యుడు (ఆత్మ).",
    how: "ప్రతి వరుస మూడింటి నుండి లెక్కించిన ఒక భావం. ఒక భావం మూడింటి నుండి మంచిగా కనిపిస్తే ఆ జీవిత రంగానికి బలమైన మద్దతు ఉంది.",
  },
  relationships: { what: "ఏ గ్రహాలు సహజ మిత్రులు. మిత్ర గ్రహాలు కలిసి ఉన్నప్పుడు లేదా ఒకరి రాశిలో మరొకరు ఉన్నప్పుడు పరస్పరం సహాయపడతాయి." },
  horoDasha: { what: "ఈ నెల లేదా సంవత్సరంలో నడుస్తున్న గ్రహ దశ. ఇది ఈ కాలపు ప్రధాన అంశాన్ని నిర్ణయిస్తుంది." },
  opening: {
    what: "కాలం ప్రారంభంలో ప్రతి గ్రహం మీ చంద్ర రాశి నుండి ఎక్కడ ఉంది, ఆ స్థానం సహాయకరమా కాదా.",
    how: "ప్రతి గ్రహం మీ చంద్రుడి నుండి అది ఉన్న భావపు జీవిత రంగాన్ని ప్రభావితం చేస్తుంది. బిందువులు (8 లో) దానికి ఎంత మద్దతు ఉందో చూపుతాయి: 4 లేదా ఎక్కువ అయితే అనుకూలం.",
  },
  events: { what: "గ్రహం రాశి మారే లేదా వక్ర/మార్గి అయ్యే తేదీలు. ఈ తేదీల చుట్టూ ఆ గ్రహ విషయాలు మారవచ్చు." },
  chandrashtama: {
    what: "చంద్రుడు మీ చంద్ర రాశి నుండి 8వ రాశిలో ఉన్న రోజులు చంద్రాష్టమం; ప్రతి నెలా వస్తాయి. ఈ రోజుల్లో ముఖ్యమైన కొత్త పనులు ప్రారంభించవద్దని సంప్రదాయం.",
    how: "ప్రతి నెల సుమారు 2¼ రోజులు ఉంటుంది. ఈ రోజులను రోజువారీ పనులు, విశ్రాంతి, వాదనలు నివారించడానికి వాడండి.",
  },
  varshaphala: {
    what: "వర్షఫలం ప్రతి సంవత్సరం మీ పుట్టినరోజుకు వేసే చక్రం. రాబోయే సంవత్సరపు ముఖ్య అంశాన్ని చూపుతుంది.",
    how: "ముంథ ప్రతి సంవత్సరం ఒక రాశి కదిలే బిందువు; అది పడే భావం ఆ సంవత్సరపు దృష్టిని చూపుతుంది. 9, 10, 11 వంటి మంచి భావంలో ముంథ ఉంటే సహాయకరం.",
  },
  panch: {
    what: "పంచాంగం అంటే ఆ రోజు సంప్రదాయ హిందూ క్యాలెండర్. ఇందులో ఐదు అంగాలు: వారం, తిథి, నక్షత్రం, యోగం, కరణం.",
    how: "వివాహం, ప్రయాణం, పని ప్రారంభం వంటి వాటికి మంచి సమయం ఎంచుకోవడానికి ఈ ఐదింటిని చూస్తారు. తిథి, నక్షత్రం ఎక్కువగా వాడతారు.",
  },
  timings: {
    what: "కొత్త పని ప్రారంభానికి వదిలేయాల్సిన సమయాలు (⚠), మంచి సమయాలు (✓).",
    how: "రాహుకాలం, యమగండం, గుళిక, దుర్ముహూర్తం కొత్త ప్రారంభాలకు సంప్రదాయంగా వదిలేస్తారు. అభిజిత్ ముహూర్తం (మధ్యాహ్నం), బ్రహ్మ ముహూర్తం (సూర్యోదయానికి ముందు) మంచివి.",
  },
  choghadiya: { what: "పగలు, రాత్రి ఒక్కొక్కటి ఎనిమిది భాగాలు. ప్రతి భాగం పని ప్రారంభానికి మంచిదా కాదా అని గుర్తిస్తారు — ప్రయాణం, కొనుగోళ్లకు చాలా కుటుంబాలు దీన్ని పాటిస్తాయి." },
  positions: { what: "ప్రస్తుతం ఆకాశంలో ప్రతి గ్రహం ఎక్కడ ఉంది. (వక్రం) అంటే గ్రహం వెనక్కి కదులుతున్నట్టు కనిపిస్తుంది; ఆలస్యాలు లేదా పునరాలోచన ఇస్తుందని అంటారు." },
  matchPeople: { what: "పొంతనకు వాడే ఇద్దరి జన్మ నక్షత్రం, చంద్ర రాశి, కుజ దోషం ఉందో లేదో." },
  guna: {
    what: "అష్టకూటం (గుణ మిలనం) ఉత్తరాది పద్ధతి. 8 అంశాల్లో అనుకూలతను చూసి 36 కి మొత్తం స్కోరు ఇస్తుంది.",
    how: "36 లో 18 లేదా ఎక్కువ సంప్రదాయంగా ఆమోదయోగ్యం; 25 లేదా ఎక్కువ చాలా మంచిది. నాడి, భకూటానికి ఎక్కువ ప్రాధాన్యం.",
  },
  porutham: {
    what: "పొంతనలు దక్షిణాది పద్ధతి. ఇద్దరి జన్మ నక్షత్రాల మధ్య 10 పొంతనలు చూస్తుంది.",
    how: "కుటుంబాలు సాధారణంగా కనీసం 5–6 పొంతనలు చూస్తారు; దిన, గణ, యోని, రాశి, రజ్జు ముఖ్యమైనవి. రజ్జు తప్పనిసరిగా భావిస్తారు.",
  },
  numerology: { what: "కల్దియన్ సంఖ్యాశాస్త్రం పేరులోని అక్షరాలను సంఖ్యలుగా మారుస్తుంది. చివరి ఒక్క అంకె ఆ పేరు ఇతరులకు ఎలా అనిపిస్తుందో చెబుతుందని అంటారు." },
  ai: { what: "AI మీ జాతకంలో లెక్కించిన అన్ని వివరాలను చదివి సరళమైన మాటల్లో ఫలితం రాస్తుంది. కారణాలు చెబుతుంది, కానీ ఇది వివరణ మాత్రమే, ఖచ్చితం కాదు." },
};

const ta: GuideCopy = {
  labels: { how: "எப்படிப் படிப்பது ▸", hide: "மறை ▴", legend: "சக்கரத்தில் உள்ள சுருக்கப் பெயர்கள்", lagna: "லக்னம்", lookFor: "எதைப் பார்க்க வேண்டும்", lagnaMeans: "உங்கள் 1-ஆம் பாவம் — இந்தக் கட்டத்திலிருந்து கடிகாரச் சுற்றில் பாவங்களை எண்ணுங்கள்" },
  doshaNames: {
    "Pitru Dosha": { name: "பித்ரு தோஷம் (முன்னோர்)", what: "முன்னோர்களுடன் தொடர்புடைய அமைப்பு (சூரியன் அல்லது 9-ஆம் பாவம் அழுத்தத்தில்). முன்னோர்களை நினைவுகூர்ந்து மதிப்பது மரபு வழி." },
    "Guru Chandala Dosha": { name: "குரு சண்டாள தோஷம்", what: "குரு ராகு அல்லது கேதுவுடன் சேர்ந்துள்ளார். முடிவெடுத்தல், குருமார்கள் மீதான நம்பிக்கையைச் சோதிக்கும் என்பர்; நல்ல வழிகாட்டலும் நேர்மையான முடிவுகளும் உதவும்." },
    "Ganda Moola Dosha": { name: "கண்டமூல தோஷம்", what: "சந்திரன் நீர்-நெருப்பு ராசிகளின் சந்திப்பில் உள்ள நட்சத்திரத்தில் (அசுவினி, ஆயில்யம், மகம், கேட்டை, மூலம், ரேவதி) உள்ளார். பெரும்பாலும் பிறந்த சில நாட்களில் கடைப்பிடிக்கும் வழக்கம்." },
    "Kalathra Dosha": { name: "களத்திர தோஷம் (திருமணம்)", what: "திருமண (7-ஆம்) பாவத்தைப் பாதிக்கும் அமைப்பு. பொதுவாகப் பொருத்தம் பார்க்கும்போது துணையின் ஜாதகத்துடன் சேர்த்துப் பார்க்கப்படும்." },
    "Ghata Dosha": { name: "காத தோஷம் (அசுப நாட்கள்)", what: "உங்கள் சந்திர ராசிக்குச் சில நாட்கள், நட்சத்திரங்கள், மாதங்கள் அசுபமாகக் கருதப்படும். முக்கிய தொடக்கங்களுக்கு மரபில் தவிர்க்கப்படும்." },
    "Shrapit Dosha": { name: "சாபித தோஷம்", what: "சனி ராகுவுடன் சேர்ந்துள்ளார். தாமதங்களையும் அழுத்தத்தையும் தரும், பொறுமையும் தொடர் முயற்சியும் அதைக் குறைக்கும் என்பர்." },
  },
  facts: {
    lagna: "நீங்கள் பிறந்த நொடியில் கிழக்கில் உதித்த ராசி. இது உங்கள் உடல், இயல்பு, முழு ஜாதகத்தையும் தீர்மானிக்கிறது.",
    moon: "பிறக்கும்போது சந்திரன் இருந்த ராசி. தென்னிந்தியாவில் தின, மாத, வருட பலன்கள் இந்த ராசியிலிருந்தே பார்க்கப்படும்.",
    star: "பிறக்கும்போது சந்திரன் இருந்த நட்சத்திரம். பெயர் வைத்தல், பொருத்தம், தசை தொடக்கம் இதை வைத்தே.",
    dasha: "நீங்கள் இப்போது இருக்கும் கிரக தசை. இந்த தசையின் கிரகங்கள் வாழ்க்கையின் இந்தக் காலத்தை வடிவமைக்கின்றன.",
  },
  tabs: {
    summary: "உங்கள் ஜாதகம் ஒரே பார்வையில்: முக்கிய ராசிகள், இரண்டு முக்கிய சக்கரங்கள், சிறப்பு யோகங்கள்.",
    planets: "ஒவ்வொரு கிரகமும் எந்தப் பாவத்தில் (வாழ்க்கைப் பகுதியில்) உள்ளது, அந்த நிலை உங்களுக்கு நல்லதா என்பது.",
    charts: "தொழில், குழந்தைகள், செல்வம் போன்ற ஒவ்வொரு பகுதியையும் நெருக்கமாகக் காட்டும் கூடுதல் சக்கரங்கள்.",
    dasha: "காலம்: நீங்கள் எந்த தசையில் இருக்கிறீர்கள், இப்போது கிரகங்கள் எங்கே உள்ளன, ஏழரை சனி.",
    more: "ஆழமாக அறிய விரும்புவோருக்கான கூடுதல் கருவிகள். புதியவர்கள் இந்தப் பகுதியைத் தவிர்க்கலாம்.",
    ai: "உங்கள் ஜாதகத்திலிருந்து AI எளிய வார்த்தைகளில் எழுதும் முழு பலன்.",
    overview: "இந்தக் காலத்தின் முக்கிய தாக்கங்கள்: நடக்கும் தசை, காலத் தொடக்கத்தில் கிரக நிலைகள்.",
    dates: "இந்தக் காலத்தில் குறித்துக்கொள்ள வேண்டிய தேதிகள்: கிரகப் பெயர்ச்சிகள், கவனமாக இருக்க வேண்டிய நாட்கள்.",
    year: "உங்கள் வருடச் (பிறந்தநாள் முதல் பிறந்தநாள் வரை) சக்கரம் — வரும் ஆண்டைப் படிக்க.",
  },
  rasi: {
    what: "உங்கள் முக்கிய ஜனன சக்கரம் (D1). நீங்கள் பிறந்த நொடியில் வானம் எப்படி இருந்தது என்பதன் படம்; முழு வாழ்க்கையையும் காட்டுகிறது.",
    how: "12 கட்டங்கள் 12 ராசிகள்; இவை எப்போதும் ஒரே இடத்தில் இருக்கும் (மேல் இடது மீனம், பிறகு கடிகாரச் சுற்றில்). 'லக்னம்' என்று குறித்த கட்டம் உங்கள் 1-ஆம் பாவம்; அங்கிருந்து கடிகாரச் சுற்றில் எண்ணினால் 2, 3… 12-ஆம் பாவங்கள். ஒவ்வொரு பாவமும் ஒரு வாழ்க்கைப் பகுதி (1 சுயம், 2 பணம், 7 திருமணம், 10 தொழில்…). கட்டத்தில் உள்ள சுருக்கப் பெயர்கள் அந்த ராசியில் உள்ள கிரகங்கள்.",
  },
  navamsa: {
    what: "நவாம்சம் (D9) மிக முக்கியமான துணைச் சக்கரம். திருமணம், உள் வலிமை, சுமார் 30 வயதுக்குப் பிறகு வாழ்க்கை எப்படி முதிர்கிறது என்பதைக் காட்டுகிறது.",
    how: "முக்கிய சக்கரம் போலவே படியுங்கள். இங்கே வலுவான கிரகம் (அல்லது இரண்டிலும் ஒரே ராசியில் உள்ளது) நம்பகமான பலன் தரும். திருமணத்திற்கு இங்கே சுக்கிரன், 7-ஆம் பாவம் பார்க்கப்படும்.",
  },
  d1Overview: { what: "உங்கள் முக்கிய சக்கரத்தின் சுருக்கம்: லக்னாதிபதி எங்கே உள்ளார், எந்தக் கிரகங்கள் சிறப்பாக வலுவாக அல்லது பலவீனமாக உள்ளன." },
  doshas: {
    what: "தோஷங்கள் மரபு எச்சரிக்கை அமைப்புகள் — உதாரணமாக திருமணத்திற்கு முன் பார்க்கப்படும் செவ்வாய் தோஷம்.",
    how: "'கண்டறியப்பட்டது' என்றால் பயன்படுத்திய விதிகளின்படி அந்த அமைப்பு உள்ளது என்பது மட்டுமே. பல மரபு விதிவிலக்குகள் தோஷத்தை நீக்கலாம்; இது இறுதித் தீர்ப்பு அல்ல. தோஷத்தை மட்டும் வைத்துப் பயப்பட வேண்டாம்.",
  },
  yogas: {
    what: "யோகங்கள் சிறப்பு கிரகச் சேர்க்கைகள். ராஜ யோகம் போன்ற நல்ல யோகங்கள் வெற்றி, அந்தஸ்து, செல்வம் தரும் என்பது மரபு.",
    how: "இந்த ஆப் சில பிரபல யோகங்களை மட்டுமே சரிபார்க்கிறது. 'எதுவும் இல்லை' என்றால் உங்கள் ஜாதகம் பலவீனம் என்று அர்த்தமல்ல; இந்தக் குறிப்பிட்ட அமைப்புகள் இல்லை என்பது மட்டுமே.",
  },
  strength: {
    what: "ஒவ்வொரு கிரகத்தின் மொத்த வலிமை (ஷட்பலம்). வலுவான கிரகம் தன் பலன்களை முழுமையாகத் தரும்.",
    how: "1.0 மரபு குறைந்தபட்சம். 1.0க்கு மேல் என்றால் போதுமான வலிமை; குறைவு என்றால் பலன்கள் பலவீனமாக அல்லது தாமதமாக வரலாம்.",
  },
  varga: {
    2: { name: "ஹோரை (D2) — செல்வம்", what: "பணம், சேமிப்பு, சம்பாதித்தல், தக்கவைத்தல் ஆகியவற்றைக் காட்டுகிறது.", look: "சூரிய ஹோரை (சிம்மம்) அல்லது சந்திர ஹோரை (கடகம்)யில் உள்ள கிரகங்கள்; 2, 11-ஆம் அதிபதிகளின் வலிமை." },
    3: { name: "திரேக்காணம் (D3) — உடன்பிறந்தோர், தைரியம்", what: "சகோதர சகோதரிகள், தைரியம், சொந்த முயற்சியைக் காட்டுகிறது.", look: "3-ஆம் பாவம், செவ்வாய்." },
    4: { name: "சதுர்த்தாம்சம் (D4) — வீடு, சொத்து", what: "வீடு, நிலம், வாகனங்கள், பொது அதிர்ஷ்டத்தைக் காட்டுகிறது.", look: "4-ஆம் பாவம், அதன் அதிபதி." },
    7: { name: "சப்தாம்சம் (D7) — குழந்தைகள்", what: "குழந்தைகள், அவர்களுடனான உறவைக் காட்டுகிறது.", look: "5-ஆம் பாவம், அதன் அதிபதி, குரு." },
    10: { name: "தசாம்சம் (D10) — தொழில்", what: "வேலை, தொழில், பணியில் வெற்றி, அந்தஸ்தைக் காட்டுகிறது.", look: "10-ஆம் பாவம், அதன் அதிபதி, சூரியன், சனி, புதன்." },
    12: { name: "துவாதசாம்சம் (D12) — பெற்றோர்", what: "தந்தை, தாய், அவர்களிடமிருந்து வரும் பரம்பரையைக் காட்டுகிறது.", look: "4-ஆம் பாவம் (தாய்), 9-ஆம் பாவம் (தந்தை)." },
    16: { name: "ஷோடசாம்சம் (D16) — வாகனம், சுகம்", what: "வாகனங்கள், ஆடம்பரங்கள், அன்றாட மகிழ்ச்சியைக் காட்டுகிறது.", look: "4-ஆம் பாவம், சுக்கிரன்." },
    20: { name: "விம்சாம்சம் (D20) — ஆன்மிகம்", what: "வழிபாடு, பக்தி, ஆன்மிக முன்னேற்றத்தைக் காட்டுகிறது.", look: "குரு, கேது, 9-ஆம் பாவம்." },
    24: { name: "சதுர்விம்சாம்சம் (D24) — கல்வி", what: "படிப்பு, கல்வியில் வெற்றியைக் காட்டுகிறது.", look: "புதன், குரு, 4, 5-ஆம் பாவங்கள்." },
    27: { name: "பாம்சம் (D27) — பலம், பலவீனம்", what: "இயல்பான பலங்கள், சக்தி, பலவீனங்களைக் காட்டுகிறது.", look: "இங்கே எந்தக் கிரகங்கள் வலுவாக அல்லது பலவீனமாக உள்ளன." },
    30: { name: "திரிம்சாம்சம் (D30) — துன்பங்கள்", what: "கவனமாக இருக்க வேண்டிய சிரமங்கள், சவால்களைக் காட்டுகிறது.", look: "6, 8, 12-ஆம் பாவங்களில் உள்ள கிரகங்கள்." },
    40: { name: "கவேதாம்சம் (D40) — சுப அசுப பலன்கள்", what: "வாழ்க்கையின் பொதுவான சுப, அசுப பலன்களை (தாய் வழி) காட்டுகிறது.", look: "லக்னம், லக்னாதிபதியின் மொத்த வலிமை." },
    45: { name: "அக்ஷவேதாம்சம் (D45) — குணம்", what: "பொதுவான குணம், மொத்த நலனை (தந்தை வழி) காட்டுகிறது.", look: "லக்னம், லக்னாதிபதியின் மொத்த வலிமை." },
    60: { name: "ஷஷ்டியாம்சம் (D60) — முன்வினை", what: "முன்ஜென்ம கர்மத்துடன் தொடர்புடைய மிக நுணுக்கமான சக்கரம். இதற்கு மிகத் துல்லியமான பிறப்பு நேரம் தேவை.", look: "பிறப்பு நேரம் நிமிடம் வரை துல்லியமாக இருந்தால் மட்டும் பயன்படுத்துங்கள்." },
  },
  dasha: {
    what: "விம்சோத்தரி தசை உங்கள் வாழ்க்கையைக் கிரகக் காலங்களாகப் பிரிக்கிறது. இப்போது நடக்கும் கிரகம் இந்தக் காலத்தில் நடப்பதை வலுவாக வடிவமைக்கிறது.",
    how: "ஒவ்வொரு வரியும் தசை / புக்தி, தேதிகளுடன். ஒளிரும் வரி தற்போதைய காலம். உங்கள் ஜாதகத்தில் நன்றாக உள்ள கிரகத்தின் (கிரகங்கள் பகுதியைப் பாருங்கள்) தசை பொதுவாக நல்ல காலம்.",
  },
  gochara: {
    what: "கோசாரம் என்பது இன்று வானத்தில் கிரகங்கள் எங்கே நகர்கின்றன என்பதை உங்கள் சந்திர ராசியிலிருந்து எண்ணுவது. இது தற்போதைய வாழ்க்கைச் சூழலைக் காட்டுகிறது.",
    how: "'சுப ஸ்தானம்' என்றால் அந்தக் கிரகம் இப்போது உங்கள் சந்திரனிலிருந்து நல்ல பாவத்தில் உள்ளது. 'சுப ஸ்தானம் அல்ல' என்றால் அந்தக் கிரக விஷயங்களுக்குச் சற்றுக் கடினமான காலம். 'வேதை' என்றால் நல்ல நிலையை வேறொரு கிரகம் தடுக்கிறது. மெதுவாக நகரும் கிரகங்கள் (சனி, குரு, ராகு, கேது) மிக முக்கியம்.",
  },
  sadeSati: {
    what: "ஏழரை சனி என்பது சனி உங்கள் சந்திர ராசி, அதன் முன்-பின் ராசிகளைக் கடக்கும் 7½ ஆண்டுக் காலம். கடின உழைப்பு, வாழ்க்கைப் பாடங்களின் காலமாக அறியப்படுகிறது.",
    how: "சுமார் 2½ ஆண்டுகள் வீதம் மூன்று நிலைகள்: தொடக்கம், நடு (பெரும்பாலும் தீவிரமானது), முடிவு. இது கெட்டது மட்டுமல்ல; முயற்சியால் முதிர்ச்சியும் நிலைத்த பலனும் தரும்.",
  },
  ashtaka: {
    what: "அஷ்டகவர்க்கம் ஒவ்வொரு ராசிக்கும் ஒரு மதிப்பெண் தருகிறது. அதிக மதிப்பெண் உள்ள பகுதிகளிலும் காலங்களிலும் காரியங்கள் சுலபமாக நடக்கும்.",
    how: "28 அல்லது அதிகம் நல்லது (பச்சை); 25க்குக் கீழ் பலவீனம். சனி அல்லது குரு அதிக மதிப்பெண் உள்ள ராசியைக் கடக்கும் காலம் பொதுவாக நன்றாக இருக்கும்.",
  },
  gems: {
    what: "ஒவ்வொரு கிரகத்திற்கும் ஒரு மரபு ரத்தினம் உண்டு, ஆனால் எல்லாவற்றையும் அணிவதில்லை. உங்கள் ஜாதகத்திற்கு அதிகபட்சம் இரண்டைத் தேர்கிறோம்: உங்கள் லக்னாதிபதியின் ரத்தினம், உங்கள் அதிர்ஷ்ட பாவங்களின் (5 அல்லது 9) அதிபதிகளில் வலுவானதின் ரத்தினம்.",
    how: "இது கலாச்சாரத் தகவல் மட்டுமே; எதையும் வாங்கச் சொல்லும் பரிந்துரை அல்ல. ரத்தினங்களுக்குப் பணம் செலவழிக்கும் முன் நீங்கள் நம்புபவரிடம் பேசுங்கள்.",
  },
  kp: {
    what: "KP (கிருஷ்ணமூர்த்தி பத்ததி) ஒரு நவீன தென்னிந்திய முறை. நட்சத்திர அதிபதி, உப அதிபதி எனும் நுண்ணிய பிரிவுகளால் நிகழ்வுகளின் நேரத்தைச் சொல்கிறது.",
    how: "ஒவ்வொரு கிரகத்திற்கும் பாவ முனைக்கும் ராசி அதிபதி, நட்சத்திர அதிபதி, உப அதிபதி உண்டு. KP ஜோதிடர்கள் முக்கியமாக உப அதிபதியிலிருந்து பலன் சொல்வார்கள். புதியவர்கள் இந்த அட்டவணையைத் தவிர்க்கலாம்.",
  },
  sudarshana: {
    what: "சுதர்சன சக்கரம் உங்கள் ஜாதகத்தை மூன்று தொடக்கப் புள்ளிகளிலிருந்து ஒரே நேரத்தில் படிக்கிறது: லக்னம் (உடல்), சந்திரன் (மனம்), சூரியன் (ஆன்மா).",
    how: "ஒவ்வொரு வரியும் மூன்றிலிருந்தும் எண்ணிய ஒரு பாவம். ஒரு பாவம் மூன்றிலிருந்தும் நன்றாகத் தெரிந்தால் அந்த வாழ்க்கைப் பகுதிக்கு வலுவான ஆதரவு உண்டு.",
  },
  relationships: { what: "எந்தக் கிரகங்கள் இயல்பான நண்பர்கள். நட்புக் கிரகங்கள் சேர்ந்திருக்கும்போது அல்லது ஒன்றின் ராசியில் மற்றொன்று இருக்கும்போது ஒன்றுக்கொன்று உதவும்." },
  horoDasha: { what: "இந்த மாதம் அல்லது ஆண்டில் நடக்கும் கிரக தசை. இதுவே இந்தக் காலத்தின் முக்கிய கருப்பொருள்." },
  opening: {
    what: "காலத் தொடக்கத்தில் ஒவ்வொரு கிரகமும் உங்கள் சந்திர ராசியிலிருந்து எங்கே உள்ளது, அந்த நிலை உதவியானதா என்பது.",
    how: "ஒவ்வொரு கிரகமும் உங்கள் சந்திரனிலிருந்து அது உள்ள பாவத்தின் வாழ்க்கைப் பகுதியைப் பாதிக்கிறது. புள்ளிகள் (8இல்) அதற்கு எவ்வளவு ஆதரவு என்பதைக் காட்டும்: 4 அல்லது அதிகம் சாதகம்.",
  },
  events: { what: "கிரகம் ராசி மாறும் அல்லது வக்ரம்/நேர்கதி அடையும் தேதிகள். இந்தத் தேதிகளைச் சுற்றி அந்தக் கிரக விஷயங்கள் மாறலாம்." },
  chandrashtama: {
    what: "சந்திரன் உங்கள் சந்திர ராசியிலிருந்து 8-ஆம் ராசியில் இருக்கும் நாட்கள் சந்திராஷ்டமம்; ஒவ்வொரு மாதமும் வரும். இந்நாட்களில் முக்கியமான புதிய காரியங்களைத் தொடங்க வேண்டாம் என்பது மரபு.",
    how: "ஒவ்வொரு மாதமும் சுமார் 2¼ நாட்கள். இந்நாட்களை வழக்கமான வேலை, ஓய்வு, வாக்குவாதங்களைத் தவிர்ப்பதற்குப் பயன்படுத்துங்கள்.",
  },
  varshaphala: {
    what: "வருஷபலன் என்பது ஒவ்வொரு ஆண்டும் உங்கள் பிறந்தநாளுக்குப் போடப்படும் சக்கரம். வரும் ஆண்டின் கருப்பொருளைக் காட்டுகிறது.",
    how: "முந்தா ஆண்டுக்கு ஒரு ராசி நகரும் புள்ளி; அது விழும் பாவம் அந்த ஆண்டின் கவனத்தைக் காட்டும். 9, 10, 11 போன்ற நல்ல பாவத்தில் முந்தா இருந்தால் உதவியானது.",
  },
  panch: {
    what: "பஞ்சாங்கம் என்பது அன்றைய மரபு இந்து நாட்காட்டி. இதில் ஐந்து அங்கங்கள்: கிழமை, திதி, நட்சத்திரம், யோகம், கரணம்.",
    how: "திருமணம், பயணம், வேலைத் தொடக்கம் போன்றவற்றுக்கு நல்ல நேரம் தேர்வு செய்ய இந்த ஐந்தும் பார்க்கப்படும். திதியும் நட்சத்திரமும் அதிகம் பயன்படுபவை.",
  },
  timings: {
    what: "புதிய காரியம் தொடங்கத் தவிர்க்க வேண்டிய நேரங்கள் (⚠), நல்ல நேரங்கள் (✓).",
    how: "ராகு காலம், எமகண்டம், குளிகை, துர்முகூர்த்தம் புதிய தொடக்கங்களுக்கு மரபில் தவிர்க்கப்படும். அபிஜித் முகூர்த்தம் (நண்பகல்), பிரம்ம முகூர்த்தம் (சூரிய உதயத்திற்கு முன்) நல்லவை.",
  },
  choghadiya: { what: "பகலும் இரவும் தலா எட்டுப் பகுதிகள். ஒவ்வொரு பகுதியும் வேலை தொடங்க நல்லதா என்று குறிக்கப்படும் — பயணம், வாங்குதலுக்குப் பல குடும்பங்கள் இதைப் பின்பற்றுகின்றன." },
  positions: { what: "இப்போது வானத்தில் ஒவ்வொரு கிரகமும் எங்கே உள்ளது. (வக்ரம்) என்றால் கிரகம் பின்னோக்கி நகர்வது போல் தெரியும்; தாமதம் அல்லது மறுபரிசீலனை தரும் என்பர்." },
  matchPeople: { what: "பொருத்தத்திற்குப் பயன்படும் இருவரின் ஜென்ம நட்சத்திரம், சந்திர ராசி, செவ்வாய் தோஷம் உள்ளதா என்பது." },
  guna: {
    what: "அஷ்டகூடம் (குண மிலன்) வட இந்திய முறை. 8 அம்சங்களில் பொருத்தத்தைச் சரிபார்த்து 36க்கு மொத்த மதிப்பெண் தருகிறது.",
    how: "36இல் 18 அல்லது அதிகம் மரபில் ஏற்கத்தக்கது; 25 அல்லது அதிகம் மிக நல்லது. நாடி, பகூட்டிற்கு அதிக முக்கியத்துவம்.",
  },
  porutham: {
    what: "பொருத்தம் தென்னிந்திய முறை. இருவரின் ஜென்ம நட்சத்திரங்களுக்கிடையே 10 பொருத்தங்களைப் பார்க்கிறது.",
    how: "குடும்பங்கள் பொதுவாகக் குறைந்தது 5–6 பொருத்தங்களைப் பார்ப்பார்கள்; தினம், கணம், யோனி, ராசி, ரஜ்ஜு முக்கியமானவை. ரஜ்ஜு அவசியமாகக் கருதப்படுகிறது.",
  },
  numerology: { what: "கால்டியன் எண் கணிதம் பெயரின் எழுத்துகளை எண்களாக மாற்றுகிறது. கடைசி ஒற்றை எண் அந்தப் பெயர் மற்றவர்களுக்கு எப்படித் தோன்றுகிறது என்பதைச் சொல்லும் என்பர்." },
  ai: { what: "AI உங்கள் ஜாதகத்தில் கணக்கிட்ட எல்லா விவரங்களையும் படித்து எளிய வார்த்தைகளில் பலன் எழுதுகிறது. காரணங்களைச் சொல்லும், ஆனால் இது விளக்கம் மட்டுமே, உறுதியானது அல்ல." },
};

export const guideCopy: Record<Locale, GuideCopy> = { en, te, ta };
