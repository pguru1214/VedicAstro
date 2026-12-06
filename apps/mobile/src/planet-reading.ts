// Plain-language planet-in-house readings, built on device from the computed chart facts.
// The verdict follows common Jyotish rules of thumb: sign dignity, natural benefic/malefic in
// kendra, trikona, upachaya and dusthana houses, combustion and Shadbala. It is a simplified
// guide, not a full judgement of the chart.
import type { Locale } from "./api";
import { personalSections, type DashaSpan } from "./planet-personal";
import type { Names, PlanetFact } from "./explanation-copy";

export type Verdict = "excellent" | "good" | "mixed" | "care" | "challenging";
type Reason =
  | "exalted" | "own" | "friend" | "neutral" | "enemy" | "debilitated" | "vargottama"
  | "trikona" | "kendraBenefic" | "upachayaMalefic" | "gains" | "benefic2"
  | "dusthana" | "beneficWeak" | "malefic2" | "combust" | "weak";

const BENEFICS = new Set(["jupiter", "venus", "mercury", "moon"]);

export function judgePlanet(fact: PlanetFact): { verdict: Verdict; score: number; good: Reason[]; bad: Reason[] } {
  const good: Reason[] = []; const bad: Reason[] = [];
  let score = 0;
  const dignity: Record<string, [number, Reason | null]> = {
    exalted: [3, "exalted"], moolatrikona: [2, "own"], own: [2, "own"], friend: [1, "friend"],
    neutral: [0, "neutral"], enemy: [-1, "enemy"], debilitated: [-3, "debilitated"],
  };
  const [points, reason] = dignity[fact.dignity] ?? [0, null];
  score += points;
  if (reason) (points > 0 ? good : points < 0 ? bad : good).push(reason);
  if (fact.vargottama) { score += 1; good.push("vargottama"); }

  const h = fact.house;
  const benefic = BENEFICS.has(fact.planet);
  if (h === 5 || h === 9) { score += 2; good.push("trikona"); }
  else if ([1, 4, 7, 10].includes(h) && benefic) { score += 2; good.push("kendraBenefic"); }
  if ([3, 6, 10, 11].includes(h) && !benefic) { score += 2; good.push("upachayaMalefic"); }
  if (h === 11 && benefic) { score += 2; good.push("gains"); }
  if ((h === 3 || h === 6) && benefic) { score -= 1; bad.push("beneficWeak"); }
  if (h === 8 || h === 12) { score -= 2; bad.push("dusthana"); }
  if (h === 2) { if (benefic) { score += 1; good.push("benefic2"); } else { score -= 1; bad.push("malefic2"); } }
  if (fact.combust) { score -= 1; bad.push("combust"); }
  if (fact.shadbala_ratio !== null && fact.shadbala_ratio < 1) { score -= 1; bad.push("weak"); }

  const verdict: Verdict = score >= 4 ? "excellent" : score >= 2 ? "good" : score >= 0 ? "mixed" : score >= -2 ? "care" : "challenging";
  return { verdict, score, good, bad };
}

type Phrase = (p: string, sign: string, ord: string) => string;
type ReadingCopy = {
  heads: { meaning: string; verdict: string; benefits: string; watch: string; tip: string; also: string };
  verdict: Record<Verdict, string>;
  karaka: Record<string, string>; gift: Record<string, string>; caution: Record<string, string>; tip: Record<string, string>;
  life: string[]; good: string[]; hard: string[];
  reason: Record<Reason, Phrase>;
  but: string;
  meaning: (p: string, key: string, ord: string, life: string) => string;
  benefits: (p: string, good: string, gift: string, positive: boolean) => string;
  watch: (p: string, hard: string, caution: string, minor: boolean) => string;
  rules: (p: string, list: string, ord: string) => string;
  conj: (list: string) => string;
  title: (p: string, ord: string, sign: string) => string;
};

const en: ReadingCopy = {
  heads: { meaning: "What it means", verdict: "Good or bad?", benefits: "Benefits", watch: "Watch out for", tip: "Simple tip", also: "Also" },
  verdict: { excellent: "Very good placement", good: "Good placement", mixed: "Mixed results", care: "Needs care", challenging: "Challenging placement" },
  karaka: {
    sun: "your soul, confidence, father, authority and government", moon: "your mind, emotions, mother and peace", mars: "energy, courage, brothers, land and fighting spirit",
    mercury: "intelligence, speech, learning, business and friends", jupiter: "wisdom, teachers, children, wealth and good fortune", venus: "love, marriage, beauty, comforts, vehicles and art",
    saturn: "hard work, discipline, servants, longevity and delays", rahu: "ambition, foreign things, technology and sudden events", ketu: "detachment, spirituality, intuition and past-life tendencies",
  },
  gift: {
    sun: "confidence, leadership and respect", moon: "emotional balance, care and popularity", mars: "courage, energy and the drive to win",
    mercury: "a sharp mind, good communication and business sense", jupiter: "wisdom, growth and protection", venus: "love, comfort, beauty and artistic taste",
    saturn: "patience, discipline and results that last", rahu: "big ambitions and unusual opportunities", ketu: "intuition, spiritual insight and freedom from attachments",
  },
  caution: {
    sun: "ego, pride or clashes with seniors", moon: "mood swings and worry", mars: "anger, haste and arguments", mercury: "nervousness and overthinking",
    jupiter: "overconfidence or overdoing things", venus: "overindulgence and too much comfort-seeking", saturn: "delays, heavy responsibility and loneliness",
    rahu: "confusion, shortcuts and sudden ups and downs", ketu: "restlessness, dissatisfaction and lack of focus",
  },
  tip: {
    sun: "Keep a regular routine, respect your father and elders, and avoid ego clashes.", moon: "Rest well, spend time with family, and try a few minutes of quiet or meditation daily.",
    mars: "Exercise regularly and pause before reacting when angry.", mercury: "Write things down, keep learning, and avoid overthinking small matters.",
    jupiter: "Keep learning, respect teachers, and be moderate in food and promises.", venus: "Enjoy life's comforts with balance, and be kind in relationships.",
    saturn: "Work steadily, be patient with delays, and help people who have less.", rahu: "Stay grounded, avoid shortcuts, and double-check big decisions.",
    ketu: "Focus on one goal at a time; meditation and simple living help.",
  },
  life: ["your personality, body and health", "money, family and speech", "courage, siblings, short travel and communication", "home, mother, property and peace of mind", "children, intelligence, education and creativity", "health, enemies, debts and daily work", "marriage, spouse and partnerships", "longevity, sudden events, inheritance and secrets", "luck, father, teachers, faith and long travel", "career, status and reputation", "income, gains, wishes and friends", "expenses, sleep, foreign lands and spirituality"],
  good: ["good health, confidence and a strong personality", "savings, family harmony and sweet speech", "courage, success through your own effort and support from siblings", "a happy home, property, vehicles and peace of mind", "intelligence, happiness from children and creative success", "victory over rivals and illness, and success in service jobs", "a supportive spouse and good business partnerships", "research skills, inheritance or hidden gains, and a long life", "good luck, blessings from father and teachers, and meaningful travel", "career growth, promotions and a good name", "rising income, fulfilled wishes and helpful friends", "spiritual growth, foreign connections and a giving nature"],
  hard: ["Health or self-confidence can need attention", "There can be family disagreements, money leaks or harsh words", "There can be friction with siblings or restlessness", "Peace at home or mother's wellbeing can need attention", "There can be worries about children or studies, and losses in speculation", "There can be health issues, debts or disputes at work", "Marriage or partnerships can see delays or friction", "There can be sudden changes, stress and hidden obstacles", "Luck can feel slow, or there can be differences with father or teachers", "Career can have ups and downs and pressure at work", "Income can be irregular, or friends unreliable", "Expenses can be high, and sleep or peace of mind disturbed"],
  reason: {
    exalted: (p, s) => `${p} is exalted in ${s} — its strongest position`, own: (p, s) => `${p} is in its own sign ${s}, where it feels at home`,
    friend: (p, s) => `${p} is in a friendly sign (${s})`, neutral: (p, s) => `${p} is in a neutral sign (${s})`,
    enemy: (p, s) => `${p} is in an unfriendly sign (${s})`, debilitated: (p, s) => `${p} is debilitated in ${s} — its weakest position`,
    vargottama: () => "it is in the same sign in the Navamsa chart, which adds stability", trikona: (_, __, o) => `the ${o} is a lucky house (trikona)`,
    kendraBenefic: () => "a gentle planet in a pillar house (kendra) protects the chart", upachayaMalefic: (_, __, o) => `tough planets do well in the ${o}, a house of growth (upachaya)`,
    gains: () => "the 11th is the house of gains", benefic2: () => "a gentle planet in the 2nd helps money and speech",
    dusthana: (_, __, o) => `the ${o} is a difficult house (dusthana)`, beneficWeak: (_, __, o) => `a gentle planet loses some softness in the ${o}`,
    malefic2: () => "a tough planet in the 2nd can make speech harsh or spending high", combust: () => "it is too close to the Sun (combust), which weakens it",
    weak: () => "its overall strength (Shadbala) is below the traditional minimum",
  },
  but: ", but ",
  meaning: (p, key, o, life) => `${p} represents ${en.karaka[key]}. It sits in your ${o} house, which rules ${life}. So ${p}'s energy shows up mainly in these areas of your life.`,
  benefits: (p, good, gift, positive) => positive ? `You may enjoy ${good}. ${p} also gives ${gift}.` : `In supportive dasha periods you can still gain ${good}, helped by ${p}'s ${gift}.`,
  watch: (_, hard, caution, minor) => minor ? `Only minor: keep ${caution} in check.` : `${hard}. Also watch for ${caution}.`,
  rules: (p, list, o) => `${p} is lord of your ${list} house, so those matters are linked with the ${o} house.`,
  conj: (list) => `It sits together with ${list}, so their influences mix.`,
  title: (p, o, s) => `${p} in your ${o} house · ${s}`,
};

const te: ReadingCopy = {
  heads: { meaning: "దీని అర్థం", verdict: "మంచిదా, కాదా?", benefits: "లాభాలు", watch: "జాగ్రత్తలు", tip: "సులభమైన సూచన", also: "ఇంకా" },
  verdict: { excellent: "చాలా మంచి స్థానం", good: "మంచి స్థానం", mixed: "మిశ్రమ ఫలితాలు", care: "జాగ్రత్త అవసరం", challenging: "కష్టమైన స్థానం" },
  karaka: {
    sun: "ఆత్మ, ఆత్మవిశ్వాసం, తండ్రి, అధికారం, ప్రభుత్వం", moon: "మనస్సు, భావోద్వేగాలు, తల్లి, మనశ్శాంతి", mars: "శక్తి, ధైర్యం, సోదరులు, భూమి, పోరాట స్వభావం",
    mercury: "బుద్ధి, మాట, విద్య, వ్యాపారం, స్నేహితులు", jupiter: "జ్ఞానం, గురువులు, సంతానం, ధనం, అదృష్టం", venus: "ప్రేమ, వివాహం, అందం, సుఖాలు, వాహనాలు, కళలు",
    saturn: "కష్టపడి పని, క్రమశిక్షణ, సేవకులు, ఆయుష్షు, ఆలస్యాలు", rahu: "ఆశయాలు, విదేశీ విషయాలు, సాంకేతికత, ఆకస్మిక సంఘటనలు", ketu: "వైరాగ్యం, ఆధ్యాత్మికత, అంతర్దృష్టి, పూర్వజన్మ సంస్కారాలు",
  },
  gift: {
    sun: "ఆత్మవిశ్వాసం, నాయకత్వం, గౌరవం", moon: "మానసిక సమతుల్యత, ఆప్యాయత, ప్రజాదరణ", mars: "ధైర్యం, శక్తి, గెలవాలనే పట్టుదల",
    mercury: "చురుకైన బుద్ధి, మంచి మాటతీరు, వ్యాపార నైపుణ్యం", jupiter: "జ్ఞానం, అభివృద్ధి, రక్షణ", venus: "ప్రేమ, సుఖం, అందం, కళాభిరుచి",
    saturn: "ఓర్పు, క్రమశిక్షణ, నిలకడైన ఫలితాలు", rahu: "పెద్ద ఆశయాలు, అసాధారణ అవకాశాలు", ketu: "అంతర్దృష్టి, ఆధ్యాత్మిక అవగాహన, బంధాల నుండి విముక్తి",
  },
  caution: {
    sun: "అహంకారం లేదా పెద్దలతో విభేదాలు", moon: "మనసు చంచలత్వం, ఆందోళన", mars: "కోపం, తొందరపాటు, వాదనలు", mercury: "నరాల ఒత్తిడి, అతిగా ఆలోచించడం",
    jupiter: "అతి విశ్వాసం లేదా అతిగా చేయడం", venus: "భోగాలపై అతి ఆసక్తి", saturn: "ఆలస్యాలు, భారమైన బాధ్యతలు, ఒంటరితనం",
    rahu: "గందరగోళం, అడ్డదారులు, ఆకస్మిక ఒడిదుడుకులు", ketu: "అశాంతి, అసంతృప్తి, ఏకాగ్రత లోపం",
  },
  tip: {
    sun: "క్రమమైన దినచర్య పాటించండి, తండ్రిని, పెద్దలను గౌరవించండి, అహంకార ఘర్షణలు నివారించండి.", moon: "తగినంత విశ్రాంతి తీసుకోండి, కుటుంబంతో సమయం గడపండి, రోజూ కొన్ని నిమిషాలు ధ్యానం చేయండి.",
    mars: "క్రమం తప్పకుండా వ్యాయామం చేయండి; కోపం వచ్చినప్పుడు స్పందించే ముందు ఆగండి.", mercury: "విషయాలు రాసుకోండి, నేర్చుకుంటూ ఉండండి, చిన్న విషయాలపై అతిగా ఆలోచించకండి.",
    jupiter: "నేర్చుకుంటూ ఉండండి, గురువులను గౌరవించండి, ఆహారం, వాగ్దానాల్లో మితంగా ఉండండి.", venus: "సుఖాలను సమతుల్యంగా ఆస్వాదించండి; సంబంధాల్లో దయగా ఉండండి.",
    saturn: "నిలకడగా పని చేయండి, ఆలస్యాలను ఓర్పుతో భరించండి, తక్కువ ఉన్నవారికి సహాయం చేయండి.", rahu: "నేల మీద నిలబడండి, అడ్డదారులు వద్దు, పెద్ద నిర్ణయాలను రెండుసార్లు పరిశీలించండి.",
    ketu: "ఒకేసారి ఒక లక్ష్యంపై దృష్టి పెట్టండి; ధ్యానం, సరళ జీవనం సహాయపడతాయి.",
  },
  life: ["మీ వ్యక్తిత్వం, శరీరం, ఆరోగ్యం", "ధనం, కుటుంబం, మాట", "ధైర్యం, తోబుట్టువులు, చిన్న ప్రయాణాలు", "ఇల్లు, తల్లి, ఆస్తి, మనశ్శాంతి", "సంతానం, బుద్ధి, విద్య, సృజనాత్మకత", "ఆరోగ్యం, శత్రువులు, అప్పులు, రోజువారీ పని", "వివాహం, జీవిత భాగస్వామి, భాగస్వామ్యాలు", "ఆయుష్షు, ఆకస్మిక సంఘటనలు, వారసత్వం, రహస్యాలు", "అదృష్టం, తండ్రి, గురువులు, ధర్మం, దూర ప్రయాణాలు", "వృత్తి, హోదా, పేరుప్రతిష్ఠలు", "ఆదాయం, లాభాలు, కోరికలు, స్నేహితులు", "ఖర్చులు, నిద్ర, విదేశాలు, ఆధ్యాత్మికత"],
  good: ["మంచి ఆరోగ్యం, ఆత్మవిశ్వాసం, బలమైన వ్యక్తిత్వం", "పొదుపు, కుటుంబ సామరస్యం, మధురమైన మాట", "ధైర్యం, స్వయంకృషితో విజయం, తోబుట్టువుల సహకారం", "సంతోషకరమైన ఇల్లు, ఆస్తి, వాహనాలు, మనశ్శాంతి", "తెలివితేటలు, సంతాన సౌఖ్యం, సృజనాత్మక విజయం", "ప్రత్యర్థులు, రోగాలపై విజయం, సేవా ఉద్యోగాల్లో విజయం", "సహకరించే జీవిత భాగస్వామి, మంచి వ్యాపార భాగస్వామ్యాలు", "పరిశోధనా నైపుణ్యం, వారసత్వం లేదా అనుకోని లాభాలు, దీర్ఘాయుష్షు", "అదృష్టం, తండ్రి, గురువుల ఆశీస్సులు, ఫలవంతమైన ప్రయాణాలు", "వృత్తిలో ఎదుగుదల, పదోన్నతులు, మంచి పేరు", "పెరిగే ఆదాయం, నెరవేరే కోరికలు, సహాయపడే స్నేహితులు", "ఆధ్యాత్మిక ఎదుగుదల, విదేశీ సంబంధాలు, దాన గుణం"],
  hard: ["ఆరోగ్యం లేదా ఆత్మవిశ్వాసంపై శ్రద్ధ అవసరం", "కుటుంబ విభేదాలు, డబ్బు వృథా లేదా కఠినమైన మాటలు రావచ్చు", "తోబుట్టువులతో విభేదాలు లేదా అశాంతి ఉండవచ్చు", "ఇంట్లో శాంతి లేదా తల్లి ఆరోగ్యంపై శ్రద్ధ అవసరం", "సంతానం లేదా చదువు గురించి ఆందోళన, ఊహాజనిత పెట్టుబడుల్లో నష్టాలు ఉండవచ్చు", "ఆరోగ్య సమస్యలు, అప్పులు లేదా పనిలో వివాదాలు రావచ్చు", "వివాహం లేదా భాగస్వామ్యాల్లో ఆలస్యం లేదా ఘర్షణ ఉండవచ్చు", "ఆకస్మిక మార్పులు, ఒత్తిడి, కనిపించని అడ్డంకులు రావచ్చు", "అదృష్టం నెమ్మదిగా అనిపించవచ్చు లేదా తండ్రి, గురువులతో భేదాభిప్రాయాలు రావచ్చు", "వృత్తిలో ఒడిదుడుకులు, పని ఒత్తిడి ఉండవచ్చు", "ఆదాయం క్రమం తప్పవచ్చు లేదా స్నేహితులు నమ్మదగనివారు కావచ్చు", "ఖర్చులు ఎక్కువ కావచ్చు, నిద్ర లేదా మనశ్శాంతి దెబ్బతినవచ్చు"],
  reason: {
    exalted: (p, s) => `${p} ఉచ్ఛ స్థితిలో ఉంది (${s}) — అత్యంత బలమైన స్థానం`, own: (p, s) => `${p} స్వక్షేత్రంలో ఉంది (${s}) — సొంత ఇంట్లో ఉన్నట్టు బలంగా ఉంటుంది`,
    friend: (p, s) => `${p} మిత్ర రాశిలో ఉంది (${s})`, neutral: (p, s) => `${p} సమ రాశిలో ఉంది (${s})`,
    enemy: (p, s) => `${p} శత్రు రాశిలో ఉంది (${s})`, debilitated: (p, s) => `${p} నీచ స్థితిలో ఉంది (${s}) — బలహీనమైన స్థానం`,
    vargottama: () => "నవాంశలో కూడా అదే రాశిలో ఉండటం (వర్గోత్తమం) స్థిరత్వం ఇస్తుంది", trikona: (_, __, o) => `${o} భావం అదృష్ట భావం (త్రికోణం)`,
    kendraBenefic: () => "శుభ గ్రహం కేంద్రంలో ఉండటం జాతకానికి రక్షణ", upachayaMalefic: (_, __, o) => `${o} భావం వృద్ధి భావం (ఉపచయం); ఇక్కడ పాప గ్రహాలు మంచి ఫలితాలు ఇస్తాయి`,
    gains: () => "11వ భావం లాభ స్థానం", benefic2: () => "2వ భావంలో శుభ గ్రహం ధనానికి, మాటకు మంచిది",
    dusthana: (_, __, o) => `${o} భావం కష్ట స్థానం (దుస్థానం)`, beneficWeak: (_, __, o) => `శుభ గ్రహం ${o} భావంలో కొంత మృదుత్వం కోల్పోతుంది`,
    malefic2: () => "2వ భావంలో పాప గ్రహం మాటలో కఠినత్వం లేదా ఖర్చులు పెంచవచ్చు", combust: () => "సూర్యుడికి చాలా దగ్గరగా ఉండటం (అస్తంగత్వం) బలాన్ని తగ్గిస్తుంది",
    weak: () => "మొత్తం బలం (షడ్బలం) సంప్రదాయ కనిష్ఠం కంటే తక్కువ",
  },
  but: "; కానీ ",
  meaning: (p, key, o, life) => `${p} — ${te.karaka[key]} కారకుడు. ఇది మీ ${o} భావంలో ఉంది. ఈ భావం ${life} ను సూచిస్తుంది. కాబట్టి ఈ గ్రహ ప్రభావం ఎక్కువగా ఈ విషయాల్లో కనిపిస్తుంది.`,
  benefits: (p, good, gift, positive) => positive ? `మీకు ${good} లభించే అవకాశం ఉంది. ${p} అందించేవి: ${gift}.` : `అనుకూల దశల్లో ${good} కూడా పొందవచ్చు. ${p} అందించేవి: ${gift}.`,
  watch: (_, hard, caution, minor) => minor ? `చిన్న విషయం మాత్రమే: ${caution} పట్ల కొంచెం జాగ్రత్త.` : `${hard}. అలాగే ${caution} పట్ల జాగ్రత్త.`,
  rules: (p, list, o) => `${p} మీ ${list} భావాలకు అధిపతి, కాబట్టి ఆ విషయాలు కూడా ${o} భావ విషయాలతో ముడిపడి ఉంటాయి.`,
  conj: (list) => `${list} తో కలిసి ఉంది — వీటి ప్రభావాలు కలిసిపోతాయి.`,
  title: (p, o, s) => `${p} · మీ ${o} భావంలో · ${s}`,
};

const ta: ReadingCopy = {
  heads: { meaning: "இதன் பொருள்", verdict: "நல்லதா, இல்லையா?", benefits: "நன்மைகள்", watch: "கவனிக்க வேண்டியவை", tip: "எளிய ஆலோசனை", also: "மேலும்" },
  verdict: { excellent: "மிகவும் நல்ல நிலை", good: "நல்ல நிலை", mixed: "கலவையான பலன்", care: "கவனம் தேவை", challenging: "சவாலான நிலை" },
  karaka: {
    sun: "ஆன்மா, தன்னம்பிக்கை, தந்தை, அதிகாரம், அரசு", moon: "மனம், உணர்வுகள், தாய், மன அமைதி", mars: "சக்தி, தைரியம், சகோதரர்கள், நிலம், போராட்ட குணம்",
    mercury: "புத்தி, பேச்சு, கல்வி, வியாபாரம், நண்பர்கள்", jupiter: "ஞானம், குருமார்கள், குழந்தைகள், செல்வம், அதிர்ஷ்டம்", venus: "காதல், திருமணம், அழகு, சுகங்கள், வாகனங்கள், கலை",
    saturn: "கடின உழைப்பு, ஒழுக்கம், பணியாளர்கள், ஆயுள், தாமதங்கள்", rahu: "லட்சியம், வெளிநாட்டு விஷயங்கள், தொழில்நுட்பம், திடீர் நிகழ்வுகள்", ketu: "பற்றின்மை, ஆன்மிகம், உள்ளுணர்வு, முன்ஜென்ம வாசனைகள்",
  },
  gift: {
    sun: "தன்னம்பிக்கை, தலைமைப் பண்பு, மரியாதை", moon: "மன சமநிலை, அன்பு, மக்கள் ஆதரவு", mars: "தைரியம், சக்தி, வெற்றி பெறும் உந்துதல்",
    mercury: "கூர்மையான புத்தி, நல்ல பேச்சுத்திறன், வியாபார அறிவு", jupiter: "ஞானம், வளர்ச்சி, பாதுகாப்பு", venus: "காதல், சுகம், அழகு, கலை ரசனை",
    saturn: "பொறுமை, ஒழுக்கம், நிலைத்த பலன்கள்", rahu: "பெரிய லட்சியங்கள், அசாதாரண வாய்ப்புகள்", ketu: "உள்ளுணர்வு, ஆன்மிக புரிதல், பற்றுகளிலிருந்து விடுதலை",
  },
  caution: {
    sun: "அகங்காரம் அல்லது மேலதிகாரிகளுடன் மோதல்", moon: "மன ஊசலாட்டம், கவலை", mars: "கோபம், அவசரம், வாக்குவாதங்கள்", mercury: "பதற்றம், அதிகமாக யோசித்தல்",
    jupiter: "அதீத நம்பிக்கை அல்லது அளவுக்கு மீறுதல்", venus: "சுகபோகங்களில் அதிக ஈடுபாடு", saturn: "தாமதங்கள், கனமான பொறுப்புகள், தனிமை",
    rahu: "குழப்பம், குறுக்கு வழிகள், திடீர் ஏற்றத்தாழ்வுகள்", ketu: "அமைதியின்மை, அதிருப்தி, கவனக்குறைவு",
  },
  tip: {
    sun: "ஒழுங்கான தினசரி வழக்கத்தைக் கடைப்பிடியுங்கள்; தந்தை, பெரியோரை மதியுங்கள்; அகங்கார மோதல்களைத் தவிருங்கள்.", moon: "நன்றாக ஓய்வெடுங்கள், குடும்பத்துடன் நேரம் செலவிடுங்கள், தினமும் சில நிமிடங்கள் தியானம் செய்யுங்கள்.",
    mars: "தவறாமல் உடற்பயிற்சி செய்யுங்கள்; கோபம் வரும்போது பதிலளிக்கும் முன் சற்று நிதானியுங்கள்.", mercury: "விஷயங்களை எழுதி வையுங்கள், கற்றுக்கொண்டே இருங்கள், சிறிய விஷயங்களை அதிகமாக யோசிக்காதீர்கள்.",
    jupiter: "கற்றுக்கொண்டே இருங்கள், குருமார்களை மதியுங்கள், உணவிலும் வாக்குறுதிகளிலும் அளவோடு இருங்கள்.", venus: "சுகங்களை சமநிலையுடன் அனுபவியுங்கள்; உறவுகளில் அன்பாக இருங்கள்.",
    saturn: "நிதானமாக உழையுங்கள், தாமதங்களைப் பொறுமையுடன் ஏற்றுக்கொள்ளுங்கள், இல்லாதவர்களுக்கு உதவுங்கள்.", rahu: "நிதானமாக இருங்கள், குறுக்கு வழிகளைத் தவிருங்கள், பெரிய முடிவுகளை இருமுறை சரிபாருங்கள்.",
    ketu: "ஒரே நேரத்தில் ஒரு இலக்கில் கவனம் செலுத்துங்கள்; தியானமும் எளிய வாழ்க்கையும் உதவும்.",
  },
  life: ["உங்கள் ஆளுமை, உடல், ஆரோக்கியம்", "பணம், குடும்பம், பேச்சு", "தைரியம், உடன்பிறந்தோர், குறுகிய பயணங்கள்", "வீடு, தாய், சொத்து, மன அமைதி", "குழந்தைகள், புத்தி, கல்வி, படைப்பாற்றல்", "ஆரோக்கியம், எதிரிகள், கடன்கள், அன்றாட வேலை", "திருமணம், வாழ்க்கைத் துணை, கூட்டாண்மை", "ஆயுள், திடீர் நிகழ்வுகள், பரம்பரைச் சொத்து, ரகசியங்கள்", "அதிர்ஷ்டம், தந்தை, குருமார்கள், தர்மம், தொலைதூரப் பயணம்", "தொழில், அந்தஸ்து, புகழ்", "வருமானம், லாபம், ஆசைகள், நண்பர்கள்", "செலவுகள், தூக்கம், வெளிநாடு, ஆன்மிகம்"],
  good: ["நல்ல ஆரோக்கியம், தன்னம்பிக்கை, வலுவான ஆளுமை", "சேமிப்பு, குடும்ப ஒற்றுமை, இனிய பேச்சு", "தைரியம், சொந்த முயற்சியால் வெற்றி, உடன்பிறந்தோர் ஆதரவு", "மகிழ்ச்சியான வீடு, சொத்து, வாகனங்கள், மன அமைதி", "புத்திசாலித்தனம், குழந்தைகளால் மகிழ்ச்சி, படைப்பில் வெற்றி", "போட்டியாளர்கள், நோய்கள் மீது வெற்றி, சேவைப் பணிகளில் வெற்றி", "ஆதரவான வாழ்க்கைத் துணை, நல்ல வியாபாரக் கூட்டாண்மை", "ஆராய்ச்சித் திறன், பரம்பரை அல்லது எதிர்பாராத லாபம், நீண்ட ஆயுள்", "அதிர்ஷ்டம், தந்தை, குருமார்களின் ஆசி, பயனுள்ள பயணங்கள்", "தொழில் வளர்ச்சி, பதவி உயர்வு, நல்ல பெயர்", "உயரும் வருமானம், நிறைவேறும் ஆசைகள், உதவும் நண்பர்கள்", "ஆன்மிக வளர்ச்சி, வெளிநாட்டுத் தொடர்புகள், கொடைக் குணம்"],
  hard: ["ஆரோக்கியம் அல்லது தன்னம்பிக்கையில் கவனம் தேவை", "குடும்பக் கருத்து வேறுபாடுகள், பண விரயம் அல்லது கடுமையான பேச்சு ஏற்படலாம்", "உடன்பிறந்தோருடன் உரசல் அல்லது அமைதியின்மை இருக்கலாம்", "வீட்டில் அமைதி அல்லது தாயின் நலனில் கவனம் தேவை", "குழந்தைகள் அல்லது கல்வி குறித்து கவலை, ஊக முதலீடுகளில் இழப்பு ஏற்படலாம்", "உடல்நலக் குறைவு, கடன்கள் அல்லது வேலையில் சச்சரவுகள் வரலாம்", "திருமணம் அல்லது கூட்டாண்மையில் தாமதம் அல்லது உரசல் இருக்கலாம்", "திடீர் மாற்றங்கள், மன அழுத்தம், மறைமுகத் தடைகள் வரலாம்", "அதிர்ஷ்டம் மெதுவாகத் தோன்றலாம் அல்லது தந்தை, குருமார்களுடன் கருத்து வேறுபாடு வரலாம்", "தொழிலில் ஏற்றத்தாழ்வுகள், வேலை அழுத்தம் இருக்கலாம்", "வருமானம் சீரற்றதாக இருக்கலாம் அல்லது நண்பர்கள் நம்பகமற்றவர்களாக இருக்கலாம்", "செலவுகள் அதிகமாகலாம், தூக்கம் அல்லது மன அமைதி பாதிக்கப்படலாம்"],
  reason: {
    exalted: (p, s) => `${p} உச்சம் பெற்றுள்ளது (${s}) — மிக வலுவான நிலை`, own: (p, s) => `${p} ஆட்சி பெற்றுள்ளது (${s}) — சொந்த வீட்டில் இருப்பது போல் வலுவானது`,
    friend: (p, s) => `${p} நட்பு ராசியில் உள்ளது (${s})`, neutral: (p, s) => `${p} சம ராசியில் உள்ளது (${s})`,
    enemy: (p, s) => `${p} பகை ராசியில் உள்ளது (${s})`, debilitated: (p, s) => `${p} நீசம் பெற்றுள்ளது (${s}) — பலவீனமான நிலை`,
    vargottama: () => "நவாம்சத்திலும் அதே ராசியில் இருப்பது (வர்கோத்தமம்) நிலைத்தன்மை தரும்", trikona: (_, __, o) => `${o} பாவம் அதிர்ஷ்ட பாவம் (திரிகோணம்)`,
    kendraBenefic: () => "சுப கிரகம் கேந்திரத்தில் இருப்பது ஜாதகத்திற்குப் பாதுகாப்பு", upachayaMalefic: (_, __, o) => `${o} பாவம் வளர்ச்சி பாவம் (உபசயம்); இங்கே பாப கிரகங்கள் நல்ல பலன் தரும்`,
    gains: () => "11-ஆம் பாவம் லாப ஸ்தானம்", benefic2: () => "2-ஆம் பாவத்தில் சுப கிரகம் பணத்திற்கும் பேச்சுக்கும் நல்லது",
    dusthana: (_, __, o) => `${o} பாவம் கடினமான பாவம் (துஸ்தானம்)`, beneficWeak: (_, __, o) => `சுப கிரகம் ${o} பாவத்தில் சற்று மென்மையை இழக்கிறது`,
    malefic2: () => "2-ஆம் பாவத்தில் பாப கிரகம் கடுமையான பேச்சு அல்லது செலவை அதிகரிக்கலாம்", combust: () => "சூரியனுக்கு மிக அருகில் இருப்பது (அஸ்தங்கம்) வலிமையைக் குறைக்கிறது",
    weak: () => "மொத்த வலிமை (ஷட்பலம்) மரபு குறைந்தபட்சத்தை விடக் குறைவு",
  },
  but: "; ஆனால் ",
  meaning: (p, key, o, life) => `${p} — ${ta.karaka[key]} ஆகியவற்றின் காரகர். இது உங்கள் ${o} பாவத்தில் உள்ளது. இந்தப் பாவம் ${life} ஆகியவற்றைக் குறிக்கிறது. எனவே இந்தக் கிரகத்தின் தாக்கம் பெரும்பாலும் இவ்விஷயங்களில் தெரியும்.`,
  benefits: (p, good, gift, positive) => positive ? `${good} கிடைக்க வாய்ப்பு உண்டு. ${p} தருவது: ${gift}.` : `சாதகமான தசைகளில் ${good} கூட கிடைக்கலாம். ${p} தருவது: ${gift}.`,
  watch: (_, hard, caution, minor) => minor ? `சிறிய விஷயம் மட்டும்: ${caution} குறித்து சற்று கவனம்.` : `${hard}. மேலும் ${caution} குறித்து கவனம்.`,
  rules: (p, list, o) => `${p} உங்கள் ${list} பாவங்களுக்கு அதிபதி; எனவே அவ்விஷயங்களும் ${o} பாவ விஷயங்களுடன் இணைகின்றன.`,
  conj: (list) => `${list} உடன் சேர்ந்து உள்ளது — அவற்றின் தாக்கங்கள் கலக்கின்றன.`,
  title: (p, o, s) => `${p} · உங்கள் ${o} பாவத்தில் · ${s}`,
};

export type PlanetReading = {
  title: string; verdict: Verdict; verdictLabel: string;
  sections: { heading: string; text: string }[];
};

export function planetReading(fact: PlanetFact, locale: Locale, names: Names, ord: (n: number) => string, dasha: DashaSpan = null, today = new Date().toISOString().slice(0, 10)): PlanetReading {
  const c = { en, te, ta }[locale];
  const p = names.planet(fact.planet);
  const sign = names.sign(fact.sign);
  const o = ord(fact.house);
  const judged = judgePlanet(fact);
  const reasonText = (r: Reason) => c.reason[r](p, sign, o);
  const goodText = judged.good.map(reasonText).join("; ");
  const badText = judged.bad.map(reasonText).join("; ");
  const why = [goodText, badText].filter(Boolean).join(c.but);
  const verdictLabel = c.verdict[judged.verdict];
  const sections = [
    { heading: c.heads.meaning, text: c.meaning(p, fact.planet, o, c.life[fact.house - 1]) },
    { heading: c.heads.verdict, text: `${verdictLabel}. ${why ? why.charAt(0).toUpperCase() + why.slice(1) + "." : ""}` },
    { heading: c.heads.benefits, text: c.benefits(p, c.good[fact.house - 1], c.gift[fact.planet], judged.score >= 0) },
    { heading: c.heads.watch, text: c.watch(p, c.hard[fact.house - 1], c.caution[fact.planet], judged.score >= 2) },
    { heading: c.heads.tip, text: c.tip[fact.planet] },
  ];
  const personal = personalSections(fact, locale, names, ord, dasha, today);
  if (personal.effects.length) sections.splice(2, 0, { heading: personal.headEffects, text: personal.effects.join(" ") });
  if (personal.when) sections.push({ heading: personal.headWhen, text: personal.when });
  return { title: c.title(p, o, sign), verdict: judged.verdict, verdictLabel, sections };
}
