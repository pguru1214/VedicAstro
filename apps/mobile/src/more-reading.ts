// Plain, personal readings for the "More details" tab: Ashtakavarga, KP cusp sub-lords, Sudarshana Chakra
// and planetary friendships. Each one turns the table into "what this means for you", using traditional
// rules of thumb (stated as tendencies, not certainties).
import type { Locale } from "./api";
import type { PlanetFact } from "./explanation-copy";

type KpRow = { sign_lord: string; star_lord: string; sub_lord: string };
type Ring = { house: number; sign: number; planets: string[] }[];
type Fn = {
  planet: (p: string) => string; sign: (s: number) => string; ord: (n: number) => string; topic: (house: number) => string;
};
export type MoreCopy = {
  whatHead: string; forYou: string;
  ashtakaWhat: string; ashtakaHouse: (n: string) => string; ashtakaStrong: string; ashtakaWeak: string;
  ashtakaLine: (house: string, topic: string, score: number) => string; ashtakaTip: (signs: string) => string; ashtakaNote: string;
  kpWhat: string; kpMatters: Record<"marriage" | "career" | "wealth" | "children", string>;
  kpLine: (matter: string, cusp: string, sub: string, houses: string) => string;
  kpVerdict: Record<"strong" | "mixed" | "blocked" | "neutral", string>; kpNote: string; kpTableHead: string;
  sudWhat: string; sudGood: string; sudHard: string; sudLine: (house: string, topic: string) => string; sudNone: string;
  friendWhat: string; friendIn: (names: string) => string; enemyIn: (names: string) => string; ownIn: (names: string) => string;
  dashaFriends: (a: string, b: string) => string; dashaEnemies: (a: string, b: string) => string; dashaNeutral: (a: string, b: string) => string;
  tableHead: string;
};

const en: MoreCopy = {
  whatHead: "What is this?", forYou: "What it says for you",
  ashtakaWhat: "Ashtakavarga gives every sign a score (out of 56; the average is 28) from how the seven planets and your Lagna support it. Read each sign as one of your houses: a high score means that area of life gets steady support, a low score means it needs more effort. It is also used for timing — slow planets like Saturn and Jupiter give better results while passing high-score signs.",
  ashtakaHouse: (n) => `${n} house`, ashtakaStrong: "✔ Your best-supported areas", ashtakaWeak: "⚠ Areas that need more effort",
  ashtakaLine: (house, topic, score) => `${house} house — ${topic}: ${score} points`,
  ashtakaTip: (signs) => `Timing tip: years when Jupiter or Saturn pass through ${signs} tend to go smoother for you.`,
  ashtakaNote: "28 or more is good (green); below 25 is weak. Total of all twelve is always 337.",
  kpWhat: "KP (Krishnamurti Paddhati) is a precise prediction method. Every planet and house cusp falls in a sign, a nakshatra (star) and a small 'sub' slice of it. The sub lord of a house cusp is said to decide whether that matter will happen: if it is linked to the supporting houses, the matter is promised; if it is linked to the opposing houses, it is delayed or denied.",
  kpMatters: { marriage: "Marriage", career: "Career", wealth: "Wealth", children: "Children" },
  kpLine: (matter, cusp, sub, houses) => `${matter} (${cusp} cusp) — sub lord ${sub}, linked to houses ${houses}`,
  kpVerdict: { strong: "promised and well supported", mixed: "promised, with some hurdles", blocked: "delays or obstacles indicated", neutral: "no strong signal either way" },
  kpNote: "Simplified KP reading: the sub lord's own house and the houses it and its star lord rule or occupy. A KP astrologer also checks ruling planets and dasha timing.",
  kpTableHead: "Full KP table",
  sudWhat: "Sudarshana Chakra reads the chart from three starting points at once — the Lagna (body and life), the Moon (mind) and the Sun (soul). A house that looks good from all three is a reliable strength; one that looks hard from all three needs care.",
  sudGood: "✔ Strong from all three views", sudHard: "⚠ Needs care from all three views",
  sudLine: (house, topic) => `${house} house — ${topic}`, sudNone: "No house stands out strongly either way — your chart is balanced across the three views.",
  friendWhat: "Planets have natural friends and enemies. A planet sitting in a friend's sign works comfortably and gives its results easily; in an enemy's sign it feels uneasy and its results come with friction. Friendship also matters when two planets run a dasha together, and in matching (Graha Maitri).",
  friendIn: (n) => `In a friend's sign (comfortable): ${n}.`, enemyIn: (n) => `In an enemy's sign (some friction in what they rule): ${n}.`, ownIn: (n) => `In their own sign (strong and at home): ${n}.`,
  dashaFriends: (a, b) => `Your current ${a}–${b} period: the two lords are friends, so this period tends to run smoothly.`,
  dashaEnemies: (a, b) => `Your current ${a}–${b} period: the two lords are not friends, so results can be mixed — patience helps.`,
  dashaNeutral: (a, b) => `Your current ${a}–${b} period: the two lords are neutral to each other.`,
  tableHead: "Full table",
};

const te: MoreCopy = {
  whatHead: "ఇది ఏమిటి?", forYou: "ఇది మీకు ఏమి చెబుతోంది",
  ashtakaWhat: "అష్టకవర్గ ప్రతి రాశికి ఒక స్కోరు ఇస్తుంది (56లో; సగటు 28) — ఏడు గ్రహాలు, మీ లగ్నం ఆ రాశికి ఎంత మద్దతు ఇస్తున్నాయో దాని ఆధారంగా. ప్రతి రాశిని మీ ఒక భావంగా చదవండి: ఎక్కువ స్కోరు అంటే ఆ జీవిత రంగానికి స్థిరమైన మద్దతు, తక్కువ స్కోరు అంటే ఎక్కువ కృషి అవసరం. సమయ నిర్ణయానికీ దీన్ని వాడతారు — శని, గురువు వంటి నెమ్మది గ్రహాలు ఎక్కువ స్కోరు రాశుల్లో సంచరించేటప్పుడు మంచి ఫలితాలు ఇస్తాయి.",
  ashtakaHouse: (n) => `${n} భావం`, ashtakaStrong: "✔ మీకు బాగా మద్దతు ఉన్న రంగాలు", ashtakaWeak: "⚠ ఎక్కువ కృషి అవసరమైన రంగాలు",
  ashtakaLine: (house, topic, score) => `${house} భావం — ${topic}: ${score} పాయింట్లు`,
  ashtakaTip: (signs) => `సమయ సూచన: గురువు లేదా శని ${signs} రాశుల్లో సంచరించే సంవత్సరాలు మీకు సులభంగా సాగుతాయి.`,
  ashtakaNote: "28 లేదా ఎక్కువ మంచిది (ఆకుపచ్చ); 25 కంటే తక్కువ బలహీనం. పన్నెండు రాశుల మొత్తం ఎప్పుడూ 337.",
  kpWhat: "KP (కృష్ణమూర్తి పద్ధతి) ఒక సూక్ష్మమైన ఫలిత పద్ధతి. ప్రతి గ్రహం, ప్రతి భావ సంధి ఒక రాశి, ఒక నక్షత్రం, దానిలోని చిన్న 'ఉప' భాగంలో ఉంటుంది. ఒక భావ సంధి ఉపాధిపతి ఆ విషయం జరుగుతుందో లేదో నిర్ణయిస్తాడని చెబుతారు: అనుకూల భావాలతో సంబంధం ఉంటే ఆ విషయం జరుగుతుంది; వ్యతిరేక భావాలతో ఉంటే ఆలస్యం లేదా అడ్డంకి.",
  kpMatters: { marriage: "వివాహం", career: "వృత్తి", wealth: "ధనం", children: "సంతానం" },
  kpLine: (matter, cusp, sub, houses) => `${matter} (${cusp} భావ సంధి) — ఉపాధిపతి ${sub}, సంబంధమున్న భావాలు ${houses}`,
  kpVerdict: { strong: "జరిగే సూచన బలంగా ఉంది", mixed: "జరుగుతుంది, కానీ కొన్ని అడ్డంకులతో", blocked: "ఆలస్యం లేదా అడ్డంకుల సూచన", neutral: "ఏ వైపూ బలమైన సూచన లేదు" },
  kpNote: "సరళీకృత KP విశ్లేషణ: ఉపాధిపతి ఉన్న భావం, అతను, అతని నక్షత్రాధిపతి ఆధిపత్యం వహించే లేదా ఉన్న భావాలు. KP జ్యోతిష్కులు రూలింగ్ గ్రహాలు, దశా సమయం కూడా చూస్తారు.",
  kpTableHead: "పూర్తి KP పట్టిక",
  sudWhat: "సుదర్శన చక్రం జాతకాన్ని ఒకేసారి మూడు ప్రారంభ బిందువుల నుంచి చదువుతుంది — లగ్నం (శరీరం, జీవితం), చంద్రుడు (మనస్సు), సూర్యుడు (ఆత్మ). మూడింటి నుంచీ బాగున్న భావం నమ్మదగిన బలం; మూడింటి నుంచీ కష్టంగా ఉన్నది జాగ్రత్త కోరుతుంది.",
  sudGood: "✔ మూడు దృష్టుల నుంచీ బలంగా ఉన్నవి", sudHard: "⚠ మూడు దృష్టుల నుంచీ జాగ్రత్త అవసరమైనవి",
  sudLine: (house, topic) => `${house} భావం — ${topic}`, sudNone: "ఏ భావమూ ఏ వైపూ బలంగా ప్రత్యేకంగా లేదు — మూడు దృష్టుల నుంచీ మీ జాతకం సమతుల్యంగా ఉంది.",
  friendWhat: "గ్రహాలకు సహజ మిత్రులు, శత్రువులు ఉంటారు. మిత్రుని రాశిలో ఉన్న గ్రహం సౌకర్యంగా పనిచేసి సులభంగా ఫలితాలు ఇస్తుంది; శత్రువు రాశిలో ఉంటే అసౌకర్యంగా ఉండి ఘర్షణతో ఫలితాలు ఇస్తుంది. రెండు గ్రహాలు కలిసి దశ నడిపేటప్పుడు, జాతక పొంతనలో (గ్రహ మైత్రి) కూడా మైత్రి ముఖ్యం.",
  friendIn: (n) => `మిత్ర రాశిలో (సౌకర్యంగా): ${n}.`, enemyIn: (n) => `శత్రు రాశిలో (వారి విషయాల్లో కొంత ఘర్షణ): ${n}.`, ownIn: (n) => `స్వక్షేత్రంలో (బలంగా, సొంత ఇంట్లో): ${n}.`,
  dashaFriends: (a, b) => `మీ ప్రస్తుత ${a}–${b} దశ: ఇద్దరు అధిపతులు మిత్రులు, కాబట్టి ఈ కాలం సాధారణంగా సాఫీగా సాగుతుంది.`,
  dashaEnemies: (a, b) => `మీ ప్రస్తుత ${a}–${b} దశ: ఇద్దరు అధిపతులు మిత్రులు కాదు, కాబట్టి ఫలితాలు మిశ్రమంగా ఉండవచ్చు — ఓర్పు సహాయపడుతుంది.`,
  dashaNeutral: (a, b) => `మీ ప్రస్తుత ${a}–${b} దశ: ఇద్దరు అధిపతులు ఒకరికొకరు సములు.`,
  tableHead: "పూర్తి పట్టిక",
};

const ta: MoreCopy = {
  whatHead: "இது என்ன?", forYou: "இது உங்களுக்கு என்ன சொல்கிறது",
  ashtakaWhat: "அஷ்டகவர்க்கம் ஒவ்வொரு ராசிக்கும் ஒரு மதிப்பெண் தருகிறது (56-இல்; சராசரி 28) — ஏழு கிரகங்களும் உங்கள் லக்னமும் அந்த ராசிக்கு எவ்வளவு ஆதரவு தருகின்றன என்பதைக் கொண்டு. ஒவ்வொரு ராசியையும் உங்கள் ஒரு பாவமாகப் படியுங்கள்: அதிக மதிப்பெண் என்றால் அந்த வாழ்க்கைத் துறைக்கு நிலையான ஆதரவு, குறைந்த மதிப்பெண் என்றால் அதிக முயற்சி தேவை. காலக் கணிப்புக்கும் இது பயன்படும் — சனி, குரு போன்ற மெதுவான கிரகங்கள் அதிக மதிப்பெண் ராசிகளில் சஞ்சரிக்கும்போது நல்ல பலன் தரும்.",
  ashtakaHouse: (n) => `${n} பாவம்`, ashtakaStrong: "✔ உங்களுக்கு நன்கு ஆதரவுள்ள துறைகள்", ashtakaWeak: "⚠ அதிக முயற்சி தேவைப்படும் துறைகள்",
  ashtakaLine: (house, topic, score) => `${house} பாவம் — ${topic}: ${score} புள்ளிகள்`,
  ashtakaTip: (signs) => `கால குறிப்பு: குரு அல்லது சனி ${signs} ராசிகளில் சஞ்சரிக்கும் ஆண்டுகள் உங்களுக்கு எளிதாகச் செல்லும்.`,
  ashtakaNote: "28 அல்லது அதற்கு மேல் நல்லது (பச்சை); 25-க்குக் கீழே பலவீனம். பன்னிரண்டின் கூட்டுத்தொகை எப்போதும் 337.",
  kpWhat: "KP (கிருஷ்ணமூர்த்தி பத்ததி) ஒரு நுட்பமான பலன் முறை. ஒவ்வொரு கிரகமும் பாவ முனையும் ஒரு ராசி, ஒரு நட்சத்திரம், அதன் சிறிய 'உப' பகுதியில் இருக்கும். ஒரு பாவ முனையின் உப அதிபதியே அந்த விஷயம் நடக்குமா என்பதைத் தீர்மானிப்பதாகச் சொல்லப்படுகிறது: ஆதரவு பாவங்களுடன் தொடர்பு இருந்தால் நடக்கும்; எதிர் பாவங்களுடன் இருந்தால் தாமதம் அல்லது தடை.",
  kpMatters: { marriage: "திருமணம்", career: "தொழில்", wealth: "செல்வம்", children: "குழந்தைகள்" },
  kpLine: (matter, cusp, sub, houses) => `${matter} (${cusp} பாவ முனை) — உப அதிபதி ${sub}, தொடர்புள்ள பாவங்கள் ${houses}`,
  kpVerdict: { strong: "நடக்கும் வாய்ப்பு வலுவாக உள்ளது", mixed: "நடக்கும், ஆனால் சில தடைகளுடன்", blocked: "தாமதம் அல்லது தடைக்கான அறிகுறி", neutral: "எந்தப் பக்கமும் வலுவான அறிகுறி இல்லை" },
  kpNote: "எளிமைப்படுத்திய KP வாசிப்பு: உப அதிபதி இருக்கும் பாவம், அவரும் அவரது நட்சத்திர அதிபதியும் ஆளும் அல்லது இருக்கும் பாவங்கள். KP ஜோதிடர்கள் ஆளும் கிரகங்களையும் தசா காலத்தையும் பார்ப்பார்கள்.",
  kpTableHead: "முழு KP அட்டவணை",
  sudWhat: "சுதர்சன சக்கரம் ஜாதகத்தை ஒரே நேரத்தில் மூன்று தொடக்கப் புள்ளிகளிலிருந்து படிக்கிறது — லக்னம் (உடல், வாழ்க்கை), சந்திரன் (மனம்), சூரியன் (ஆன்மா). மூன்றிலிருந்தும் நன்றாக இருக்கும் பாவம் நம்பகமான பலம்; மூன்றிலிருந்தும் கடினமாக இருப்பது கவனம் கோரும்.",
  sudGood: "✔ மூன்று பார்வைகளிலிருந்தும் வலுவானவை", sudHard: "⚠ மூன்று பார்வைகளிலிருந்தும் கவனம் தேவைப்படுபவை",
  sudLine: (house, topic) => `${house} பாவம் — ${topic}`, sudNone: "எந்தப் பாவமும் எந்தப் பக்கமும் வலுவாகத் தனித்து நிற்கவில்லை — மூன்று பார்வைகளிலும் உங்கள் ஜாதகம் சமநிலையில் உள்ளது.",
  friendWhat: "கிரகங்களுக்கு இயல்பான நண்பர்களும் பகைவர்களும் உண்டு. நண்பரின் ராசியில் இருக்கும் கிரகம் வசதியாகச் செயல்பட்டு எளிதாகப் பலன் தரும்; பகைவரின் ராசியில் இருந்தால் சங்கடத்துடன் உரசலோடு பலன் தரும். இரண்டு கிரகங்கள் சேர்ந்து தசை நடத்தும்போதும், பொருத்தத்திலும் (கிரக மைத்ரி) நட்பு முக்கியம்.",
  friendIn: (n) => `நண்பர் ராசியில் (வசதியாக): ${n}.`, enemyIn: (n) => `பகை ராசியில் (அவர்களின் விஷயங்களில் சிறிது உரசல்): ${n}.`, ownIn: (n) => `சொந்த ராசியில் (வலுவாக, சொந்த வீட்டில்): ${n}.`,
  dashaFriends: (a, b) => `உங்கள் தற்போதைய ${a}–${b} காலம்: இரு அதிபதிகளும் நண்பர்கள், எனவே இந்தக் காலம் பொதுவாகச் சீராகச் செல்லும்.`,
  dashaEnemies: (a, b) => `உங்கள் தற்போதைய ${a}–${b} காலம்: இரு அதிபதிகளும் நண்பர்கள் அல்ல, எனவே பலன்கள் கலவையாக இருக்கலாம் — பொறுமை உதவும்.`,
  dashaNeutral: (a, b) => `உங்கள் தற்போதைய ${a}–${b} காலம்: இரு அதிபதிகளும் ஒருவருக்கொருவர் சமம்.`,
  tableHead: "முழு அட்டவணை",
};

const COPY: Record<Locale, MoreCopy> = { en, te, ta };
export const moreCopy = (locale: Locale) => COPY[locale];

// ---------- Ashtakavarga ----------
export function ashtakaReading(sarva: number[], lagna: number, fn: Fn, c: MoreCopy) {
  const rows = Array.from({ length: 12 }, (_, i) => { const sign = (lagna + i) % 12; return { house: i + 1, sign, score: sarva[sign] }; });
  const sorted = [...rows].sort((a, b) => b.score - a.score);
  const line = (r: { house: number; score: number }) => c.ashtakaLine(fn.ord(r.house), fn.topic(r.house), r.score);
  const strong = sorted.filter((r) => r.score >= 28).slice(0, 3).map(line);
  const weak = sorted.filter((r) => r.score < 25).slice(-3).reverse().map(line);
  const best = rows.filter((r) => r.score >= 30).map((r) => fn.sign(r.sign));
  return { strong, weak, tip: best.length ? c.ashtakaTip(best.join(", ")) : null, houseOf: (sign: number) => ((sign - lagna + 12) % 12) + 1 };
}

// ---------- KP: what the sub lord of four key cusps says (simplified significators) ----------
const KP_RULES: [keyof MoreCopy["kpMatters"], number, number[], number[]][] = [
  ["marriage", 7, [2, 7, 11], [1, 6, 10]], ["career", 10, [2, 6, 10, 11], [5, 8, 12]],
  ["wealth", 2, [2, 6, 11], [5, 8, 12]], ["children", 5, [2, 5, 11], [1, 4, 10]],
];
export function kpReading(cusps: (KpRow & { cusp: number })[] | null, planets: PlanetFact[], fn: Fn, c: MoreCopy) {
  if (!cusps) return [];
  const fact = (p: string) => planets.find((x) => x.planet === p);
  const houses = (p: string, depth = 0): number[] => {
    const f = fact(p);
    if (!f) return [];
    const own = [f.house, ...(f.owns_houses ?? [])];
    // Rahu and Ketu act for the lord of the sign they sit in.
    const agent = (p === "rahu" || p === "ketu") && depth === 0 ? houses(f.sign_lord, 1) : [];
    return [...own, ...agent];
  };
  return KP_RULES.map(([matter, cusp, good, bad]) => {
    const row = cusps.find((r) => r.cusp === cusp);
    if (!row) return null;
    const linked = [...new Set([...houses(row.sub_lord), ...houses(row.star_lord)])].filter((h) => h > 0).sort((a, b) => a - b);
    const g = linked.filter((h) => good.includes(h)).length, b = linked.filter((h) => bad.includes(h)).length;
    const verdict = g > 0 && b === 0 ? "strong" : g > 0 && b > 0 ? (g >= b ? "mixed" : "blocked") : b > 0 ? "blocked" : "neutral";
    return { text: c.kpLine(c.kpMatters[matter], fn.ord(cusp), fn.planet(row.sub_lord), linked.join(", ")), verdict: verdict as keyof MoreCopy["kpVerdict"] };
  }).filter((x): x is { text: string; verdict: keyof MoreCopy["kpVerdict"] } => x !== null);
}

// ---------- Sudarshana Chakra: houses that agree from Lagna, Moon and Sun ----------
const BENEFIC = new Set(["jupiter", "venus", "mercury", "moon"]);
const MALEFIC = new Set(["saturn", "mars", "rahu", "ketu", "sun"]);
const UPACHAYA = new Set([3, 6, 10, 11]);
export function sudarshanaReading(rings: Ring[], fn: Fn, c: MoreCopy) {
  const score = Array.from({ length: 12 }, (_, i) => rings.reduce((sum, ring) => {
    const cell = ring[i];
    // Malefics are good in the upachaya houses (3, 6, 10, 11): they help you overcome and grow there.
    return sum + (cell?.planets ?? []).reduce((s, p) => s + (BENEFIC.has(p) ? 1 : MALEFIC.has(p) ? (UPACHAYA.has(i + 1) ? 1 : -1) : 0), 0);
  }, 0));
  const ranked = score.map((v, i) => ({ house: i + 1, v })).sort((a, b) => b.v - a.v);
  const line = (r: { house: number }) => c.sudLine(fn.ord(r.house), fn.topic(r.house));
  return { good: ranked.filter((r) => r.v >= 2).slice(0, 3).map(line), hard: ranked.filter((r) => r.v <= -2).slice(-3).reverse().map(line) };
}

// ---------- Natural friendship (Parashara) ----------
const REL: Record<string, { f: string[]; e: string[] }> = {
  sun: { f: ["moon", "mars", "jupiter"], e: ["venus", "saturn"] }, moon: { f: ["sun", "mercury"], e: [] },
  mars: { f: ["sun", "moon", "jupiter"], e: ["mercury"] }, mercury: { f: ["sun", "venus"], e: ["moon"] },
  jupiter: { f: ["sun", "moon", "mars"], e: ["mercury", "venus"] }, venus: { f: ["mercury", "saturn"], e: ["sun", "moon"] },
  saturn: { f: ["mercury", "venus"], e: ["sun", "moon", "mars"] },
};
const rel = (a: string, b: string) => (REL[a]?.f.includes(b) ? 1 : REL[a]?.e.includes(b) ? -1 : 0);
export function friendshipReading(planets: PlanetFact[], dasha: string[] | null, fn: Fn, c: MoreCopy) {
  const seven = planets.filter((p) => REL[p.planet]);
  const own = seven.filter((p) => p.sign_lord === p.planet).map((p) => fn.planet(p.planet));
  const friend = seven.filter((p) => p.sign_lord !== p.planet && rel(p.planet, p.sign_lord) === 1).map((p) => fn.planet(p.planet));
  const enemy = seven.filter((p) => p.sign_lord !== p.planet && rel(p.planet, p.sign_lord) === -1).map((p) => fn.planet(p.planet));
  const lines = [own.length ? c.ownIn(own.join(", ")) : "", friend.length ? c.friendIn(friend.join(", ")) : "", enemy.length ? c.enemyIn(enemy.join(", ")) : ""].filter(Boolean);
  if (dasha && dasha.length >= 2 && dasha[0] !== dasha[1] && REL[dasha[0]] && REL[dasha[1]]) {
    const r = rel(dasha[0], dasha[1]) + rel(dasha[1], dasha[0]);
    const [a, b] = [fn.planet(dasha[0]), fn.planet(dasha[1])];
    lines.push(r >= 1 ? c.dashaFriends(a, b) : r <= -1 ? c.dashaEnemies(a, b) : c.dashaNeutral(a, b));
  }
  return lines;
}
