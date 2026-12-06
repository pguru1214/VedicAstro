// A short, personal reading of one divisional chart: what it says for THIS person, in plain words,
// without chart theory. Built from the computed overview (lagna lord house, dignities).
import type { Locale } from "./api";
import type { Names, VargaOverview } from "./explanation-copy";
import type { Verdict } from "./planet-reading";

type VargaCopy = {
  head: string; aiHead: string;
  verdict: Record<Verdict, string>;
  lord: { strong: (p: string) => string; ok: (p: string) => string; hard: (p: string) => string };
  strong: (list: string) => string;
  weak: (list: string) => string;
  none: string;
  summary: Record<Verdict, string>;
};

const COPY: Record<Locale, VargaCopy> = {
  en: {
    head: "What this chart says for you", aiHead: "AI reading of this chart",
    verdict: { excellent: "Very strong", good: "Supportive", mixed: "Mixed", care: "Needs effort", challenging: "Needs patience" },
    lord: {
      strong: (p) => `The ruler of this chart, ${p}, sits in a strong house — you have natural backing in this area of life.`,
      ok: (p) => `The ruler of this chart, ${p}, sits in a neutral house — results here grow with steady effort.`,
      hard: (p) => `The ruler of this chart, ${p}, sits in a difficult house — this area may bring delays or extra work before it settles.`,
    },
    strong: (list) => `Strong planets here: ${list}. Their good qualities show clearly in this part of your life.`,
    weak: (list) => `Weak planets here: ${list}. Matters linked to them in this area need more patience and care.`,
    none: "No planet is especially strong or weak here, so this area follows your main birth chart.",
    summary: {
      excellent: "Overall: this is one of the strong areas of your life.",
      good: "Overall: this area is supportive for you.",
      mixed: "Overall: a mix of ease and effort in this area.",
      care: "Overall: this area asks for effort and good choices.",
      challenging: "Overall: this area tests your patience; progress comes slowly but surely with effort.",
    },
  },
  te: {
    head: "ఈ చక్రం మీ గురించి ఏమి చెబుతుంది", aiHead: "ఈ చక్రంపై AI వివరణ",
    verdict: { excellent: "చాలా బలంగా", good: "అనుకూలం", mixed: "మిశ్రమం", care: "కృషి అవసరం", challenging: "ఓర్పు అవసరం" },
    lord: {
      strong: (p) => `ఈ చక్రానికి అధిపతి ${p} బలమైన భావంలో ఉన్నాడు — ఈ జీవిత విషయంలో మీకు సహజమైన అండ ఉంది.`,
      ok: (p) => `ఈ చక్రానికి అధిపతి ${p} సాధారణ భావంలో ఉన్నాడు — నిలకడైన కృషితో ఇక్కడ ఫలితాలు పెరుగుతాయి.`,
      hard: (p) => `ఈ చక్రానికి అధిపతి ${p} కష్టమైన భావంలో ఉన్నాడు — ఈ విషయంలో స్థిరపడే ముందు ఆలస్యాలు లేదా అదనపు శ్రమ ఉండవచ్చు.`,
    },
    strong: (list) => `ఇక్కడ బలమైన గ్రహాలు: ${list}. వాటి మంచి గుణాలు మీ జీవితంలోని ఈ భాగంలో స్పష్టంగా కనిపిస్తాయి.`,
    weak: (list) => `ఇక్కడ బలహీన గ్రహాలు: ${list}. ఈ విషయంలో వాటికి సంబంధించిన అంశాలకు ఎక్కువ ఓర్పు, జాగ్రత్త అవసరం.`,
    none: "ఇక్కడ ఏ గ్రహమూ ప్రత్యేకంగా బలంగా లేదా బలహీనంగా లేదు; ఈ విషయం మీ ప్రధాన జన్మ చక్రాన్ని అనుసరిస్తుంది.",
    summary: {
      excellent: "మొత్తంగా: ఇది మీ జీవితంలో బలమైన విషయాల్లో ఒకటి.",
      good: "మొత్తంగా: ఈ విషయం మీకు అనుకూలంగా ఉంది.",
      mixed: "మొత్తంగా: ఈ విషయంలో సులువు, శ్రమ రెండూ ఉంటాయి.",
      care: "మొత్తంగా: ఈ విషయంలో కృషి, మంచి నిర్ణయాలు అవసరం.",
      challenging: "మొత్తంగా: ఈ విషయం మీ ఓర్పును పరీక్షిస్తుంది; కృషితో నెమ్మదిగా కానీ నిశ్చయంగా పురోగతి వస్తుంది.",
    },
  },
  ta: {
    head: "இந்தச் சக்கரம் உங்களைப் பற்றி என்ன சொல்கிறது", aiHead: "இந்தச் சக்கரத்தின் AI விளக்கம்",
    verdict: { excellent: "மிக வலுவானது", good: "சாதகமானது", mixed: "கலவை", care: "முயற்சி தேவை", challenging: "பொறுமை தேவை" },
    lord: {
      strong: (p) => `இந்தச் சக்கரத்தின் அதிபதி ${p} வலுவான பாவத்தில் உள்ளது — இந்த வாழ்க்கைப் பகுதியில் உங்களுக்கு இயல்பான ஆதரவு உண்டு.`,
      ok: (p) => `இந்தச் சக்கரத்தின் அதிபதி ${p} சாதாரண பாவத்தில் உள்ளது — தொடர் முயற்சியால் இங்கே பலன்கள் வளரும்.`,
      hard: (p) => `இந்தச் சக்கரத்தின் அதிபதி ${p} கடினமான பாவத்தில் உள்ளது — இப்பகுதி நிலைபெறும் முன் தாமதங்கள் அல்லது கூடுதல் உழைப்பு இருக்கலாம்.`,
    },
    strong: (list) => `இங்கே வலுவான கிரகங்கள்: ${list}. அவற்றின் நல்ல குணங்கள் உங்கள் வாழ்க்கையின் இப்பகுதியில் தெளிவாகத் தெரியும்.`,
    weak: (list) => `இங்கே பலவீனமான கிரகங்கள்: ${list}. இப்பகுதியில் அவற்றோடு தொடர்புடைய விஷயங்களுக்கு அதிகப் பொறுமையும் கவனமும் தேவை.`,
    none: "இங்கே எந்தக் கிரகமும் தனியாக வலுவாகவோ பலவீனமாகவோ இல்லை; இப்பகுதி உங்கள் முக்கிய ஜனன சக்கரத்தைப் பின்பற்றும்.",
    summary: {
      excellent: "மொத்தத்தில்: இது உங்கள் வாழ்க்கையின் வலுவான பகுதிகளில் ஒன்று.",
      good: "மொத்தத்தில்: இப்பகுதி உங்களுக்குச் சாதகமாக உள்ளது.",
      mixed: "மொத்தத்தில்: இப்பகுதியில் எளிமையும் உழைப்பும் கலந்து இருக்கும்.",
      care: "மொத்தத்தில்: இப்பகுதி முயற்சியையும் நல்ல முடிவுகளையும் கேட்கிறது.",
      challenging: "மொத்தத்தில்: இப்பகுதி உங்கள் பொறுமையைச் சோதிக்கும்; முயற்சியால் மெதுவாக ஆனால் உறுதியாக முன்னேற்றம் வரும்.",
    },
  },
};

const GOOD_HOUSES = [1, 4, 5, 7, 9, 10, 11];
const HARD_HOUSES = [6, 8, 12];

export function vargaReading(o: VargaOverview, locale: Locale, names: Names) {
  const c = COPY[locale];
  const lordHouse = o.lagna_lord_house ?? 0;
  let score = 2 * o.exalted.length + o.own_sign.length - 2 * o.debilitated.length;
  const lordKind = GOOD_HOUSES.includes(lordHouse) ? "strong" : HARD_HOUSES.includes(lordHouse) ? "hard" : "ok";
  score += lordKind === "strong" ? 1 : lordKind === "hard" ? -2 : 0;
  const verdict: Verdict = score >= 4 ? "excellent" : score >= 2 ? "good" : score >= 0 ? "mixed" : score >= -2 ? "care" : "challenging";
  const list = (xs: string[]) => xs.map(names.planet).join(", ");
  const lines = [c.lord[lordKind](names.planet(o.lagna_lord))];
  const strong = [...o.exalted, ...o.own_sign];
  if (strong.length) lines.push(c.strong(list(strong)));
  if (o.debilitated.length) lines.push(c.weak(list(o.debilitated)));
  if (!strong.length && !o.debilitated.length) lines.push(c.none);
  lines.push(c.summary[verdict]);
  return { head: c.head, aiHead: c.aiHead, verdict, verdictLabel: c.verdict[verdict], lines };
}
